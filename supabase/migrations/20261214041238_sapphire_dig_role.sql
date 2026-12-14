-- One optional, verified Discord identity per current Sapphire member.
-- Never derive a Discord snowflake or a subscription from a typed username.
create table nova_evidence_private.dig_config (
 singleton boolean primary key default true check(singleton),
 client_id text check(client_id ~ '^[0-9]{17,20}$'),
 job_token uuid, job_expires timestamptz
);
insert into nova_evidence_private.dig_config default values;
create table nova_evidence_private.dig_subscriptions (
 player_key text primary key,
 discord_id text unique check(discord_id ~ '^[0-9]{17,20}$'),
 nonce uuid unique, expires_at timestamptz,
 wanted boolean not null default false,
 pending boolean not null default false,
 lease uuid, lease_until timestamptz, checked_at timestamptz,
 check(not wanted or discord_id is not null)
);
alter table nova_evidence_private.dig_config enable row level security;
alter table nova_evidence_private.dig_subscriptions enable row level security;
revoke all on nova_evidence_private.dig_config,nova_evidence_private.dig_subscriptions from public,anon,authenticated;

create function nova_evidence_private.dig_status(k text)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('enabled',coalesce(s.wanted,false),'pending',coalesce(s.pending,false))
 from nova_evidence_private.dig_config c left join nova_evidence_private.dig_subscriptions s on s.player_key=k
 where c.client_id is not null
$$;
revoke all on function nova_evidence_private.dig_status(text) from public,anon,authenticated;

create function nova_evidence_private.dig_request(k text, change jsonb)
returns jsonb language plpgsql set search_path='' as $$
declare client text; token uuid:=gen_random_uuid();
begin
 select client_id into client from nova_evidence_private.dig_config;
 if client is null or change-'digAlerts'<>'{}'::jsonb or jsonb_typeof(change->'digAlerts') is distinct from 'boolean' then
  return '{"error":"invalid_details"}';
 end if;
 if change->'digAlerts'='true' then
  insert into nova_evidence_private.dig_subscriptions(player_key,nonce,expires_at)
   values(k,token,now()+interval '5 minutes')
   on conflict(player_key) do update set nonce=excluded.nonce,expires_at=excluded.expires_at
   where dig_subscriptions.discord_id is null;
  if not found then return '{"error":"record_changed"}';end if;
  return jsonb_build_object('client',client,'state',token);
 end if;
 update nova_evidence_private.dig_subscriptions set wanted=false,pending=discord_id is not null,nonce=null,expires_at=null where player_key=k;
 return jsonb_build_object('dig',nova_evidence_private.dig_status(k));
end $$;
revoke all on function nova_evidence_private.dig_request(text,jsonb) from public,anon,authenticated;

do $migration$
declare
 definition text:=pg_get_functiondef('nova_evidence_private.member_intake_action(text,jsonb)'::regprocedure);
 get_marker text:=$old$'discord',case when action='member-intake-get' then nova_evidence_private.passport_discord_info(player) end$old$;
 save_marker text:='-- passport-discord-contact-v1';
begin
 if array_length(string_to_array(definition,get_marker),1) is distinct from 2
    or array_length(string_to_array(definition,save_marker),1) is distinct from 2 then
  raise exception 'Review Passport contract before enabling dig notifications';
 end if;
 definition:=replace(definition,get_marker,get_marker||$new$,'dig',case when action='member-intake-get' then nova_evidence_private.dig_status(player) end$new$);
 definition:=replace(definition,save_marker,$new$if action='member-intake-save' and (args->'data') ? 'digAlerts' then
  if p is null or not nova_evidence_private.is_current_nvsp(p) then return '{"error":"not_member"}';end if;
  return nova_evidence_private.dig_request(player,args->'data');
 end if;
 $new$||save_marker);
 execute definition;
end $migration$;

-- Clear consent on departure even when someone rejoins before the next sync.
create function nova_evidence_private.dig_departure()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.kind='players' and (tg_op='DELETE' or new.kind is distinct from old.kind or new.key is distinct from old.key
    or not nova_evidence_private.is_current_nvsp(new.payload)) then
  update nova_evidence_private.dig_subscriptions set wanted=false,nonce=null,expires_at=null,pending=discord_id is not null
   where player_key=old.key and (wanted or nonce is not null);
 end if;
 return null;
end $$;
revoke all on function nova_evidence_private.dig_departure() from public,anon,authenticated;
create trigger sapphire_dig_departure after update or delete on transfer_private.portal_records
 for each row when(old.kind='players') execute function nova_evidence_private.dig_departure();

-- Only the Edge Function can exchange an OAuth state or acknowledge Discord writes.
create function public.sapphire_dig_service(op text, args jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s nova_evidence_private.dig_subscriptions; jobs jsonb; new_id text:=args->>'id';
begin
 if op='verify' then
  return jsonb_build_object('valid',exists(select from nova_evidence_private.dig_subscriptions
   where nonce=(args->>'state')::uuid and expires_at>now() and discord_id is null));
 elsif op='link' then
  if new_id is null or new_id !~ '^[0-9]{17,20}$' then return '{"ok":false}';end if;
  update nova_evidence_private.dig_subscriptions d set discord_id=new_id,wanted=true,pending=true,nonce=null,expires_at=null
   where nonce=(args->>'state')::uuid and expires_at>now() and discord_id is null
    and exists(select from transfer_private.portal_records r where r.kind='players' and r.key=d.player_key
       and nova_evidence_private.is_current_nvsp(r.payload));
  return jsonb_build_object('ok',found);
 elsif op='claim' then
  update nova_evidence_private.dig_config set job_token=null,job_expires=null
    where job_token=(args->>'ticket')::uuid and job_expires>now();
  if not found then return '{"jobs":[]}';end if;
  -- Recheck the current roster on every job and periodically repair role drift.
  with due as (
   select d.player_key,d.wanted and coalesce(nova_evidence_private.is_current_nvsp(r.payload),false) as eligible
   from nova_evidence_private.dig_subscriptions d left join transfer_private.portal_records r on r.kind='players' and r.key=d.player_key
   where d.discord_id is not null and (d.lease_until is null or d.lease_until<now())
    and (d.pending or d.checked_at is null or d.checked_at<now()-interval '6 hours' or not coalesce(nova_evidence_private.is_current_nvsp(r.payload),false))
   order by d.wanted,d.pending desc,d.checked_at nulls first limit 5 for update of d skip locked
  ), claimed as (
   update nova_evidence_private.dig_subscriptions d set wanted=due.eligible,lease=gen_random_uuid(),lease_until=now()+interval '2 minutes'
   from due where d.player_key=due.player_key returning d.discord_id,d.wanted,d.lease
  ) select jsonb_agg(jsonb_build_object('id',discord_id,'add',wanted,'lease',lease)) into jobs from claimed;
  return jsonb_build_object('jobs',coalesce(jobs,'[]'::jsonb));
 elsif op='ack' then
  select * into s from nova_evidence_private.dig_subscriptions where lease=(args->>'lease')::uuid for update;
  if not found then return '{"ok":false}';end if;
  if args->>'missing'='true' or (not s.wanted and args->>'add'='false') then
   delete from nova_evidence_private.dig_subscriptions where player_key=s.player_key;
  else
   update nova_evidence_private.dig_subscriptions set pending=(s.wanted is distinct from (args->>'add')::boolean),
    lease=null,lease_until=null,checked_at=now() where player_key=s.player_key;
  end if;
  return '{"ok":true}';
 end if;
 return '{"ok":false}';
exception when unique_violation then return '{"ok":false}';
end $$;
revoke all on function public.sapphire_dig_service(text,jsonb) from public,anon,authenticated;
grant execute on function public.sapphire_dig_service(text,jsonb) to service_role;

-- The scheduler issues a short-lived, single-use ticket. No persistent secret in cron or pg_net.
create function nova_evidence_private.dispatch_dig_sync()
returns void language plpgsql security definer set search_path='' as $$
declare ticket uuid:=gen_random_uuid();
begin
 if not exists(select from nova_evidence_private.dig_config where client_id is not null) then return;end if;
 delete from nova_evidence_private.dig_subscriptions where discord_id is null and (expires_at is null or expires_at<now());
 if not exists(select from nova_evidence_private.dig_subscriptions where discord_id is not null and
    (pending or checked_at is null or checked_at<now()-interval '6 hours')) then return;end if;
 update nova_evidence_private.dig_config set job_token=ticket,job_expires=now()+interval '50 seconds';
 perform net.http_post(url:='https://dycbjythqwumyzseskfh.supabase.co/functions/v1/sapphire-dig',
   body:=jsonb_build_object('ticket',ticket),timeout_milliseconds:=45000);
end $$;
revoke all on function nova_evidence_private.dispatch_dig_sync() from public,anon,authenticated;
select cron.schedule('sapphire-dig-sync','* * * * *','select nova_evidence_private.dispatch_dig_sync()');
