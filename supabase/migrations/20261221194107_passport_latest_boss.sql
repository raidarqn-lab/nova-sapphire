-- An aggregate from the newest complete server player board, independent of
-- the signed-in member's participation. Do not combine snapshots or use mail.
begin;
set local lock_timeout='3s';
create or replace function nova_evidence_private.passport_latest_boss(today date)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
 stamp timestamptz;
 code text;
 snapshot jsonb;
 ramp record;
 result jsonb;
 first50 integer;
 first100 integer;
begin
 -- Both lookups use the existing date/received indexes. Only expand the
 -- winning board. Code Boss stores the NvSP subset of a verified 100.
 select e.received,e.meta->>'code',e.rows into stamp,code,snapshot
 from nova_evidence_private.event_standings e
 where e.kind='boss' and e.received>=((today-27)::timestamp at time zone 'Etc/GMT+2')
  and e.received<=now() and e.day=(e.received at time zone 'Etc/GMT+2')::date and e.day<=today
  and e.meta->>'source'='tool' and e.meta->>'scope'='server'
  and coalesce(e.meta->>'server','1616')='1616' and e.meta->>'listed'='100'
  and e.meta->>'code' in ('39','64','87') and jsonb_array_length(e.rows) between 1 and 100
 order by e.received desc limit 1;
 if stamp is not null then result:=jsonb_build_object('kind','boss','scope',code);end if;

 -- The separate Scout installation can be absent. Its player board contains
 -- server 1616 only. Observation time is distinct from the time of import.
 if to_regclass('nova_scout_private.rampage_snapshots') is not null then
  select s.observed,s.entries,s.boss into ramp
  from nova_scout_private.rampage_snapshots s
  where s.event_day between today-27 and today and s.period='player'
   and s.observed<=extract(epoch from now())
   and s.event_day=(to_timestamp(s.observed) at time zone 'Etc/GMT+2')::date
   and jsonb_array_length(s.entries)=100
  order by s.event_day desc,s.observed desc,s.boss limit 1;
  if found and (stamp is null or to_timestamp(ramp.observed)>stamp) then
   stamp:=to_timestamp(ramp.observed);snapshot:=ramp.entries;
   result:=jsonb_strip_nulls(jsonb_build_object('kind','rampage',
     'scope',case when ramp.boss='' then 'event' else 'boss' end,
     'bossLabel',right(nullif(ramp.boss,''),6)));
  end if;
 end if;
 if stamp is null then return null;end if;

 -- Never infer a rank from row order or count a duplicate. Suppress small
 -- cohorts, including a small group revealed by subtracting the two counts.
 select count(*) filter(where r->>'tag'='NvSP' and r->>'rank' ~ '^([1-9]|[1-4][0-9]|50)$'),
        count(*) filter(where r->>'tag'='NvSP') into first50,first100
 from jsonb_array_elements(snapshot) r
 having bool_and(coalesce(r->>'rank' ~ '^([1-9][0-9]?|100)$',false))
   and count(distinct r->>'rank')=count(*) and count(distinct nullif(r->>'uid',''))=count(*);
 if first100 is null or first100 between 1 and 2 then return null;end if;
 return result||jsonb_build_object('day',(stamp at time zone 'Etc/GMT+2')::date,
   'time',to_char(stamp at time zone 'Etc/GMT+2','HH24:MI:SS'),'top100',first100,
   'top50',case when first50 not between 1 and 2 and first100-first50 not between 1 and 2 then first50 end);
end $$;
revoke all on function nova_evidence_private.passport_latest_boss(date) from public,anon,authenticated,service_role;

-- Stay within the existing verified member/leader branch. The compact view
-- never calls the personal event archive to populate the ranking card.
do $patch$
declare
 src text:=pg_get_functiondef('nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure);
 marker text:=$old$response:=response||jsonb_build_object('progress',nova_evidence_private.passport_private_progress(k,w,today));$old$;
begin
 if strpos(src,'-- passport-latest-boss-v1')>0 then return;end if;
 if cardinality(string_to_array(src,marker))<>2 or strpos(src,'-- passport-verified-self-v1')=0
  or strpos(src,'-- passport-bounded-reads-v1')=0 or strpos(src,'account_id=account and active')=0
  or strpos(src,'passport_verified_leader(staff,k)')=0 then
  raise exception 'Review Passport account resolution and report access before updating the brief';
 end if;
 execute replace(src,marker,marker||$new$
   -- passport-latest-boss-v1
   -- A verified leadership handoff receives the expanded view on Home.
   if not expanded or staff is not null then
    response:=response||jsonb_build_object('latestBoss',nova_evidence_private.passport_latest_boss(today));
   end if;$new$);
end $patch$;
commit;
