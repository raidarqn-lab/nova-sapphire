-- Resolve only the published week requested by the authenticated timetable.
-- Keep the ordinary Home schedule and all leadership calls unchanged.
begin;
set local lock_timeout='3s';

create or replace function nova_evidence_private.train_member_portraits(w date, today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with document as (
  select nova_evidence_private.train_member_rows(
   nova_evidence_private.train_effective(published,week,today)->'rows') as seats
  from nova_evidence_private.train_weeks
  where week=w and extract(isodow from w)=1 and published is not null
   and jsonb_typeof(published->'rows')='array' and jsonb_array_length(published->'rows')<=14
 ), departures as (
  -- The member projection above substitutes the recipient of a gift. Keep
  -- original day/slot as the identity even when the departure was moved.
  select (r->>'day')::int as day,coalesce((r->>'slot')::int,1) as slot,
   (r->>'departureIndex')::int as position,
   nullif(r->>'playerKey','') as conductor,nullif(r->>'vipPlayerKey','') as vip
  from document cross join lateral jsonb_array_elements(seats) r
  where r->>'day' ~ '^[0-6]$' and coalesce(r->>'slot','1') in ('1','2')
   and (r->>'departureIndex' is null or r->>'departureIndex' ~ '^([0-9]|1[0-3])$')
   and r->>'trainType' is distinct from 'purchased'
   and r->>'draft' is distinct from 'true' and r->>'published' is distinct from 'false'
   and coalesce(r->>'status','scheduled') in ('scheduled','completed','recorded')
 ), seats as (
  select * from departures where (day,slot) in
   (select day,slot from departures group by day,slot having count(*)=1)
 ), copies as (
  -- No name joins, stale account links, private history or original URLs.
  select p.key,a.id from (select conductor as key from seats union select vip from seats) k
  join transfer_private.portal_records p on p.kind='players' and p.key=k.key
  join nova_photos_private.timeline t on t.player_key=p.key and t.uid=p.payload->>'sourceUid'
    and t.current_photo and t.slot=1
  join nova_photos_private.assets a on (a.uid,a.id)=(t.uid,t.asset)
    and a.archived_at is not null and a.url=nova_photos_private.game_url(p.payload)
  where nova_evidence_private.is_current_nvsp(p.payload)
 )
 select jsonb_build_object('week',w,'rows',coalesce(jsonb_agg(jsonb_build_object(
  'day',s.day,'slot',s.slot,'departureIndex',s.position,
  'playerKey',s.conductor,'vipPlayerKey',s.vip,'portraitAsset',c.id,'vipPortraitAsset',v.id
 ) order by s.day,s.slot),'[]'::jsonb))
 from seats s left join copies c on c.key=s.conductor left join copies v on v.key=s.vip
$$;
revoke all on function nova_evidence_private.train_member_portraits(date,date) from public,anon,authenticated;

-- This internal action is never in the browser action list. Enter through
-- precisely the existing member-trains access check, including handoffs.
do $install$
declare
 src text:=pg_get_functiondef('public.nova_train_store(text,jsonb)'::regprocedure);
 guard text:=$existing$if action='member-trains' then
  if not can_edit and not exists(select 1 from nova_evidence_private.member_links where account_id=(args->>'accountId')::uuid and active) then raise exception 'Access denied';end if;$existing$;
begin
 if has_function_privilege('anon','public.nova_train_store(text,jsonb)','execute')
    or has_function_privilege('authenticated','public.nova_train_store(text,jsonb)','execute')
 then raise exception 'Review train store permissions';end if;
 if strpos(src,'-- member-train-portraits-v1')>0 then return;end if;
 if array_length(string_to_array(src,guard),1) is distinct from 2 then raise exception 'Review train member access';end if;
 execute replace(src,guard,replace(guard,$tag$action='member-trains'$tag$,
   $tag$action in ('member-trains','member-train-portraits')$tag$)||$branch$
  -- member-train-portraits-v1
  if action='member-train-portraits' then
   return nova_evidence_private.train_member_portraits((args->>'week')::date,today);
  end if;$branch$);
end $install$;
commit;
