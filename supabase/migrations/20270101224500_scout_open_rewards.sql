create or replace function public.sapphire_scout_live(op text,args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 e jsonb:=args->'live'; id_ text:=e->>'ref'; token uuid:=gen_random_uuid();
 stamp bigint:=floor(extract(epoch from clock_timestamp())*1000);
begin
 if op is distinct from 'live' or not exists(
  select 1 from nova_scout_private.devices d join nova_scout_private.stats_publishers g on g.device_id=d.id
  where d.fingerprint=args->>'device' and d.enabled and g.enabled for share of d,g)
 or not exists(
  select 1 from nova_scout_private.leader_sessions s join nova_evidence_private.hub_staff h on s.actor=h.email
  where s.challenge=args->>'leader' and s.ended_at is null and s.approved_at<=now() and s.expires_at>now()
  and h.status='active' and (h.role='master' or (h.role in ('r4','alliance_admin') and h.alliances @> '["NvSP"]'::jsonb))
  for share of s,h)
 then return '{"denied":true}'; end if;
 if not coalesce(id_~'^[0-9a-f]{64}$' and e->>'kind' in ('dig','drone')
   and (e->>'seen')::bigint between stamp-15000 and stamp+3000
   and (e->>'created')::bigint between 1500000000000 and (e->>'seen')::bigint+1000
   and (not e?'tile' or (e->>'tile')::int between 1 and 1000000)
   and (not e?'activeUntil' or (e->>'activeUntil')::bigint between stamp+1000 and stamp+86403000)
   and (not e?'claimed' or (e?'tile' and e?'activeUntil' and (e->>'claimed')::int between 0 and 19))
   and length(e->>'owner')<=96,false)
 or not exists(select from nova_evidence_private.dig_config where client_id='1581889073814044714')
 or not exists(select from nova_evidence_private.dig_subscriptions where wanted and not pending)
 or exists(select from nova_scout_private.reward_lists where ref=id_ and
    case when e?'claimed' then jsonb_array_length(snapshot->'claims')>=20 else
    (snapshot->'claims' <> '[]'::jsonb or exists(select from jsonb_array_elements(snapshot->'digTraces') t where t?'endMs')) end)
 then return '{}';end if;
 insert into nova_evidence_private.scout_dig_posts(ref,lease,reserved_at) values(id_,token,now())
 on conflict do nothing;
 if not found then return '{}';end if;
 return jsonb_build_object('lease',token,'ref',id_,'label',case when e->>'kind'='drone' then 'Drone dig' else 'Regular dig' end,
  'tile',e->'tile','claimed',e->'claimed','owner',e->>'owner','observed',(e->>'seen')::bigint/1000);
end $$;
revoke all on function public.sapphire_scout_live(text,jsonb) from public,anon,authenticated;
grant execute on function public.sapphire_scout_live(text,jsonb) to service_role;

create table nova_evidence_private.dig_rechecks(
 ref text primary key, tile integer not null check(tile between 1 and 1000000),
 confirmed_at timestamptz not null default now(), claimed integer not null check(claimed between 0 and 19)
);
alter table nova_evidence_private.dig_rechecks enable row level security;
revoke all on nova_evidence_private.dig_rechecks from public,anon,authenticated;
create or replace function public.sapphire_scout_post(op text,args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare item record; token uuid; stamp bigint:=floor(extract(epoch from now()));
begin
 if op='sent' and args->>'posted' ~ '^[0-9]{17,20}$' then
  update nova_evidence_private.scout_dig_posts set posted_id=args->>'posted',sent_at=now()
   where ref=args->>'ref' and lease=(args->>'lease')::uuid and posted_id is null;
  return jsonb_build_object('ok',found);
 end if;
 if op <> 'next' or op is null or not exists(select from nova_evidence_private.dig_subscriptions where wanted and not pending) then return '{}'; end if;
 -- A current, confirmed map observation for an existing partial list.
 select d.ref,d.tile,d.claimed,r.snapshot s,d.confirmed_at into item
 from nova_evidence_private.dig_rechecks d join nova_scout_private.reward_lists r using(ref)
 where d.confirmed_at>now()-interval '30 seconds' and r.category='dig'
 and jsonb_array_length(r.snapshot->'claims')=d.claimed
 and not exists(select from nova_evidence_private.scout_dig_posts p where p.ref=d.ref)
 order by d.confirmed_at desc limit 1;
 if found then
  token:=gen_random_uuid();
  insert into nova_evidence_private.scout_dig_posts(ref,lease,reserved_at) values(item.ref,token,now()) on conflict do nothing;
  if found then return jsonb_build_object('lease',token,'ref',item.ref,'label',item.s->>'label',
   'owner',item.s->>'sender','tile',item.tile,'claimed',item.claimed,'observed',floor(extract(epoch from item.confirmed_at)));end if;
 end if;
 for item in
  select r.ref,r.snapshot s,r.observed from (
   select ref,snapshot,observed from nova_scout_private.reward_lists
   where category='dig' and observed between stamp-35 and stamp order by observed desc,ref desc limit 12
  ) r where r.snapshot->>'label' in ('Regular dig','Drone dig')
   and coalesce(r.snapshot->'claims','[]')='[]'::jsonb
   and not exists(select from jsonb_array_elements(r.snapshot->'digTraces') t where t?'endMs')
   and exists(select from jsonb_array_elements(r.snapshot->'digTraces') t
    where coalesce((t->>'mapMs')::bigint,(t->'shares'->0->>'atMs')::bigint) between (stamp-35)*1000 and (stamp+1)*1000)
   and not exists(select from nova_evidence_private.scout_dig_posts p where p.ref=r.ref and
    (p.posted_id is not null or p.reserved_at>now()-interval '15 seconds'))
 loop
  token:=gen_random_uuid();
  insert into nova_evidence_private.scout_dig_posts as p(ref,lease,reserved_at) values(item.ref,token,now())
  on conflict(ref) do update set lease=excluded.lease,reserved_at=now()
   where p.posted_id is null and p.reserved_at<=now()-interval '15 seconds';
  if found then return jsonb_build_object('lease',token,'ref',item.ref,'label',item.s->>'label',
   'owner',case when item.s?'senderUid' then item.s->>'sender' end,'observed',item.observed); end if;
 end loop;
 return '{}';
end $$;
revoke all on function public.sapphire_scout_post(text,jsonb) from public,anon,authenticated;
grant execute on function public.sapphire_scout_post(text,jsonb) to service_role;

