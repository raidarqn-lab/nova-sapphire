-- Optional. Install only after the Scout Rampage snapshot schema and the
-- Passport dashboard. No change to the private Scout writer or Hub reader.
begin;
set local lock_timeout='3s';

-- This table's writer accepts server 1616 only. The regular player ranking
-- excludes the observer's separate self result. Never merge observations,
-- other periods, an omitted scope, explicit zero or two different boss IDs.
create or replace function nova_evidence_private.passport_dashboard_rampage(viewer_uid text,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with matches as (
  select s.event_day,s.boss,s.observed,r
  from nova_scout_private.rampage_snapshots s
  cross join lateral jsonb_array_elements(s.entries) with ordinality t(r,pos)
  where viewer_uid~'^[1-9][0-9]{5,19}$' and s.period='player' and s.event_day<=today
    and s.observed<=extract(epoch from now())
    and s.event_day=(to_timestamp(s.observed) at time zone 'Etc/GMT+2')::date
    and r->'uid'=to_jsonb(viewer_uid)
    and r-array['rank','score','tag','uid','name','allianceId','power','professionLevel','professionType']='{}'::jsonb
    and pos between 1 and 100 and r->'rank'=to_jsonb(pos)
    and jsonb_typeof(r->'score')='number' and (r->>'score')~'^[1-9][0-9]{0,15}$'
    and (r->'score')<='9007199254740991'::jsonb
    and (select count(*) from jsonb_array_elements(s.entries) x
      where x->>'uid'=viewer_uid or x->>'rank'=r->>'rank')=1
 )
 select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
   'kind','rampage','scope',case when boss='' then 'event' else 'boss' end,
   'day',event_day,'time',to_char(to_timestamp(observed) at time zone 'Etc/GMT+2','HH24:MI:SS'),
   'observed',observed,'bossLabel',right(nullif(boss,''),6),
   'series',case boss when '' then 'event' when '0' then 'zero'
      else encode(sha256(convert_to('passport-rampage:'||boss,'UTF8')),'hex') end,
   'rows',jsonb_build_array(jsonb_build_object('mine',true,'rank',r->'rank','score',r->'score'))
  )) order by observed desc,boss),'[]'::jsonb)
 from matches
$$;
revoke all on function nova_evidence_private.passport_dashboard_rampage(text,date)
 from public,anon,authenticated,service_role;

-- Keep the caller's current-member and unique UID checks in front of the
-- projection. No new public action, no IDs in the request, no new alert.
do $rampage$
declare
 src text:=pg_get_functiondef('nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure);
 marker text:=$old$||jsonb_build_object('meteoriteStandings',nova_evidence_private.passport_dashboard_meteorite(k,today));$old$;
begin
 if strpos(src,'-- passport-rampage-v1')>0 then return;end if;
 if cardinality(string_to_array(src,marker))<>2
   or strpos(src,'-- passport-dashboard-v1')=0
   or strpos(src,'account_id=account and active')=0
   or strpos(src,'having count(*)=1')=0
   or strpos(src,'p2.payload->>''sourceUid''=p.payload->>''sourceUid''')=0
   or strpos(src,'if expanded then')=0
 then raise exception 'Review Passport access and dashboard projections before enabling Rampage';end if;
 execute replace(src,marker,marker||$new$
   -- passport-rampage-v1
   if uid is not null and exists(select from transfer_private.portal_records p
    where p.kind='players' and p.key=k and p.payload->'sourceUid'=to_jsonb(uid)
      and p.payload->>'server'='1616' and coalesce(p.payload->>'status','')<>'retired') then
    response:=jsonb_set(response,'{reports}',(response->'reports')||
      nova_evidence_private.passport_dashboard_rampage(uid,today));
   end if;$new$);
end $rampage$;
commit;
