create function public.sapphire_scout_live(op text,args jsonb) returns jsonb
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
   and (e->>'created')::bigint between (e->>'seen')::bigint-45000 and (e->>'seen')::bigint+1000
   and length(e->>'owner')<=96,false)
 or not exists(select from nova_evidence_private.dig_config where client_id='1581889073814044714')
 or not exists(select from nova_evidence_private.dig_subscriptions where wanted and not pending)
 or exists(select from nova_scout_private.reward_lists where ref=id_ and
    (snapshot->'claims' <> '[]'::jsonb or exists(select from jsonb_array_elements(snapshot->'digTraces') t where t?'endMs')))
 then return '{}';end if;
 insert into nova_evidence_private.scout_dig_posts(ref,lease,reserved_at) values(id_,token,now())
 on conflict do nothing;
 if not found then return '{}';end if;
 return jsonb_build_object('lease',token,'ref',id_,'label',case when e->>'kind'='drone' then 'Drone dig' else 'Regular dig' end,
  'owner',e->>'owner','observed',(e->>'seen')::bigint/1000);
end $$;
revoke all on function public.sapphire_scout_live(text,jsonb) from public,anon,authenticated;
grant execute on function public.sapphire_scout_live(text,jsonb) to service_role;