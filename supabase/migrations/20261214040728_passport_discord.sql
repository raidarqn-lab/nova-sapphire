-- Store self-reported contact details outside public rosters and stat history.
create table if not exists nova_evidence_private.passport_discord (
 player_key text primary key,
 username text check (username ~ '^[a-z0-9_.]{2,32}$' and position('..' in username)=0),
 revision bigint not null default 1,
 updated_at timestamptz not null default now()
);
alter table nova_evidence_private.passport_discord enable row level security;
revoke all on nova_evidence_private.passport_discord from public,anon,authenticated;

create or replace function nova_evidence_private.passport_discord_info(k text)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('username',d.username,'asked',d.player_key is not null,'revision',coalesce(d.revision,0))
 from (select 1) singleton left join nova_evidence_private.passport_discord d on d.player_key=k
$$;
revoke all on function nova_evidence_private.passport_discord_info(text) from public,anon,authenticated;

create or replace function nova_evidence_private.save_passport_discord(k text, change jsonb, expected bigint)
returns jsonb language plpgsql set search_path='' as $$
declare handle text; saved bigint;
begin
 if jsonb_typeof(change) is distinct from 'object' or change-'discordUsername'<>'{}'::jsonb
    or jsonb_typeof(change->'discordUsername') is distinct from 'string' then
  return '{"error":"invalid_details"}';
 end if;
 handle:=nullif(lower(regexp_replace(trim(change->>'discordUsername'),'^@','')),'');
 if handle is not null and (handle !~ '^[a-z0-9_.]{2,32}$' or position('..' in handle)>0) then
  return '{"error":"invalid_details"}';
 end if;
 if expected=0 then
  insert into nova_evidence_private.passport_discord(player_key,username)
   values(k,handle) on conflict do nothing returning revision into saved;
 else
  update nova_evidence_private.passport_discord set username=handle,revision=revision+1,updated_at=now()
   where player_key=k and revision=expected returning revision into saved;
 end if;
 if saved is null then return '{"error":"record_changed"}';end if;
 return jsonb_build_object('ok',true,'discord',nova_evidence_private.passport_discord_info(k));
end $$;
revoke all on function nova_evidence_private.save_passport_discord(text,jsonb,bigint) from public,anon,authenticated;

-- Preserve the existing member session, handoff and alliance checks. Older clients
-- continue reading and saving the complete stats form without touching Discord.
do $migration$
declare
 definition text:=pg_get_functiondef('nova_evidence_private.member_intake_action(text,jsonb)'::regprocedure);
 marker text:=$old$'playerName',p->>'name','avatarUrl',p->>'avatarUrl'$old$;
 save_marker text:=$old$ d:=args->'data';squads:=d->'squads';$old$;
begin
 if position('-- passport-discord-contact-v1' in definition)>0 then return;end if;
 if array_length(string_to_array(definition,marker),1)<>2
    or array_length(string_to_array(definition,save_marker),1)<>2
    or position('not nova_evidence_private.is_current_nvsp(p)' in definition)=0 then
  raise exception 'Review the deployed Passport contract before updating';
 end if;
 definition:=replace(definition,marker,marker||$new$,'discord',case when action='member-intake-get' then nova_evidence_private.passport_discord_info(player) end$new$);
 definition:=replace(definition,save_marker,$new$ -- passport-discord-contact-v1
 if action='member-intake-save' and (args->'data') ? 'discordUsername' then
  if p is null or not nova_evidence_private.is_current_nvsp(p) then return '{"error":"not_member"}';end if;
  return nova_evidence_private.save_passport_discord(player,args->'data',(args->>'revision')::bigint);
 end if;
$new$||save_marker);
 execute definition;
end $migration$;
