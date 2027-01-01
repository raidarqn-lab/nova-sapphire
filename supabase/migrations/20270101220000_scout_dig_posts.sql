create table nova_evidence_private.scout_dig_posts(
 ref text primary key, lease uuid not null, reserved_at timestamptz not null,
 posted_id text, sent_at timestamptz
);
alter table nova_evidence_private.scout_dig_posts enable row level security;
revoke all on nova_evidence_private.scout_dig_posts from public, anon, authenticated;
create function public.sapphire_scout_post(op text,args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare item record; token uuid; stamp bigint:=floor(extract(epoch from now()));
begin
 if op='sent' and args->>'posted' ~ '^[0-9]{17,20}$' then
  update nova_evidence_private.scout_dig_posts set posted_id=args->>'posted',sent_at=now()
   where ref=args->>'ref' and lease=(args->>'lease')::uuid and posted_id is null;
  return jsonb_build_object('ok',found);
 end if;
 if op <> 'next' or op is null or not exists(select from nova_evidence_private.dig_subscriptions where wanted and not pending) then return '{}'; end if;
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

