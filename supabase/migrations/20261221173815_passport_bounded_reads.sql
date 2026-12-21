-- Keep the authenticated Passport dispatch and response unchanged. Reuse
-- event reports on expanded requests and bound a brief to three server days.
begin;
set local lock_timeout='2s';
set local statement_timeout='12s';

do $bounded$
declare
 f record;
 src text;
 distinct_sql text;
 order_sql text;
 change text[];
begin
 -- These projections all exclude null player/metric/period keys. Production
 -- enforces one publication per exact key, including corrections. A partial,
 -- deferred, invalid or differently keyed index would make sort removal unsafe.
 if not exists(
  select from pg_catalog.pg_index i
  where i.indexrelid=to_regclass('nova_evidence_private.published_scores_player_period')
   and i.indrelid='nova_evidence_private.published_scores'::regclass
   and i.indisvalid and i.indisunique and i.indimmediate and i.indpred is null
   and i.indnkeyatts=4 and i.indexprs is null
   and (select array_agg(a.attname::text order by c.ord)
     from unnest(i.indkey) with ordinality c(num,ord)
     join pg_catalog.pg_attribute a on a.attrelid=i.indrelid and a.attnum=c.num
     where c.ord<=4)=array['player_key','metric','period_type','period_start']
 ) or not exists(
  select from pg_catalog.pg_constraint c join pg_catalog.pg_attribute a
   on a.attrelid=c.conrelid and c.conkey=array[a.attnum]
  where c.conrelid='nova_evidence_private.batches'::regclass and c.contype='p'
   and not c.condeferrable and a.attname='id'
 ) then raise exception 'Passport requires unique score periods and batches';end if;

 if exists(select from pg_catalog.pg_proc where oid='nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure
  and strpos(prosrc,'-- passport-bounded-reads-v1')>0) then return;end if;
 for f in select * from (values
  ('passport_performance(uuid,text,boolean)','f62f5acf7f34df1c516ff644cf2cf847'),
  ('passport_dashboard_codes(text,date)','15c77afb86e7eeede8f68fa68d40fce6'),
  ('passport_event_boards(text,text,date)','81e70828613de0f4218c3b72738c04d7'),
  ('passport_scoreboards(text,date)','b5164b27d5a9b88aeb40479bef093900'),
  ('passport_private_progress(text,date,date)','4024e00606f989891329e2898e60e64a'),
  ('passport_dashboard_weeks(text,date,boolean)','de3a3fe5d8fa12e64e2076d5d0c19810')
 ) t(signature,revision) loop
  if (select md5(prosrc) from pg_catalog.pg_proc
   where oid=('nova_evidence_private.'||f.signature)::regprocedure) is distinct from f.revision then
   raise exception 'Review current definition before replacing %',f.signature;
  end if;
 end loop;

 -- Keep the original interfaces for existing callers. Use the exact same
 -- projection for recent and archived events, including all Code Boss checks.
 select prosrc into src from pg_catalog.pg_proc
  where oid='nova_evidence_private.passport_dashboard_codes(text,date)'::regprocedure;
 src:=replace(src,'and e.day<=today','and e.day<=today and (not recent_only or e.day>=today-2)');
 execute format($sql$
  create function nova_evidence_private.passport_dashboard_codes(viewer_uid text,today date,recent_only boolean)
  returns table(kind text,day date,tm text,scope text,entries jsonb,details jsonb)
  language sql stable security invoker set search_path='' as %L$sql$,src);
 create or replace function nova_evidence_private.passport_dashboard_codes(viewer_uid text,today date)
 returns table(kind text,day date,tm text,scope text,entries jsonb,details jsonb)
 language sql stable security invoker set search_path='' as $fn$
  select * from nova_evidence_private.passport_dashboard_codes(viewer_uid,today,false)
 $fn$;

 select prosrc into src from pg_catalog.pg_proc
  where oid='nova_evidence_private.passport_event_boards(text,text,date)'::regprocedure;
 -- Filter mail before JSON expansion. Apply the viewer filter AFTER the
 -- standings window so ties and positions use all eligible participants.
 foreach change slice 1 in array array[
  ['where h.received<=now()', 'where h.received<=now()
    and (not recent_only or (h.day between today-2 and today and r.player_uid=uid))'],
  ['where e.received<=now()', $new$where e.received<=now()
    and (not recent_only or (e.day between today-2 and today and e.kind<>'server'))$new$],
  ['from extra group by', $new$from extra where not recent_only or r->>'uid'=uid group by$new$],
  ['where event_day<=today', 'where event_day<=today and (not recent_only or (event_day>=today-2 and player_key=k))'],
  ['passport_dashboard_codes(uid,today)', 'passport_dashboard_codes(uid,today,recent_only)']
 ] loop
  if cardinality(string_to_array(src,change[1]))<>2 then raise exception 'Review event board projection';end if;
  src:=replace(src,change[1],change[2]);
 end loop;
 execute format($sql$
  create function nova_evidence_private.passport_event_boards(k text,uid text,today date,recent_only boolean)
  returns jsonb language sql stable security invoker set search_path='' as %L$sql$,src);
 create or replace function nova_evidence_private.passport_event_boards(k text,uid text,today date)
 returns jsonb language sql stable security invoker set search_path='' as $fn$
  select nova_evidence_private.passport_event_boards(k,uid,today,false)
 $fn$;
 revoke all on function nova_evidence_private.passport_dashboard_codes(text,date,boolean),
  nova_evidence_private.passport_event_boards(text,text,date,boolean) from public,anon,authenticated,service_role;

 -- Leave publication eligibility, complete-day counts, partial weeks,
 -- weekly precedence, Hold plans and every privacy predicate in place.
 for f in select * from (values
  ('passport_private_progress(text,date,date)','s.player_key,s.metric,s.period_type,s.period_start'),
  ('passport_scoreboards(text,date)','s.player_key,s.metric,s.period_type,s.period_start'),
  ('passport_dashboard_weeks(text,date,boolean)','s.metric,s.period_type,s.period_start')
 ) t(signature,keys) loop
  src:=pg_get_functiondef(('nova_evidence_private.'||f.signature)::regprocedure);
  distinct_sql:='distinct on('||f.keys||')';
  order_sql:='order by '||f.keys||',s.published_at desc,s.id desc';
  if cardinality(string_to_array(src,distinct_sql))<>2 or cardinality(string_to_array(src,order_sql))<>2 then
   raise exception 'Review publication order in %',f.signature;
  end if;
  execute replace(replace(src,distinct_sql,''),order_sql,'');
 end loop;

 -- Preserve all session and identity checks. Do not store results across
 -- requests. A member without enabled reminders needs no event read at home.
 src:=pg_get_functiondef('nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure);
 foreach change slice 1 in array array[
  ['declare k text;', 'declare event_boards jsonb; k text;'],
  [' if uid is not null and exists(', ' -- passport-bounded-reads-v1
 if expanded then event_boards:=nova_evidence_private.passport_event_boards(k,uid,today);end if;
 if uid is not null and exists('],
  ['jsonb_array_elements(nova_evidence_private.passport_event_boards(k,uid,today)) e',
   'jsonb_array_elements(coalesce(event_boards,nova_evidence_private.passport_event_boards(k,uid,today,true))) e'],
  [$old$'reports',nova_evidence_private.passport_event_boards(k,uid,today)$old$, $new$'reports',event_boards$new$]
 ] loop
  if cardinality(string_to_array(src,change[1]))<>2 then raise exception 'Review Passport data access';end if;
  src:=replace(src,change[1],change[2]);
 end loop;
 execute src;
end $bounded$;
commit;
