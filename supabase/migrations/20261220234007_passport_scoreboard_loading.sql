-- Avoid running the Awards Train query and building its daily JSON for every
-- historical week. Preserve the signed-in projection and its eligibility check.
begin;
set local lock_timeout='3s';
do $guard$
declare src text;
begin
 select md5(prosrc) into src from pg_proc
 where oid='nova_evidence_private.passport_scoreboards(text,date)'::regprocedure;
 -- Only replace the reviewed projection. Permit reapplying this exact migration.
 if src not in ('ee63e309636008e67041b1b81c49483c','8a803d91c7d36a770be4a600350df61d') then
  raise exception 'Review the current scoreboard projection before updating it';
 end if;
end $guard$;

create or replace function nova_evidence_private.passport_scoreboards(k text,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with readings as materialized (
  select distinct on(s.player_key,s.metric,s.period_type,s.period_start)
   s.player_key,s.metric,s.period_type,s.period_start,s.score,s.player_name,
   date_trunc('week',s.period_start::timestamp)::date as monday
  from nova_evidence_private.published_scores s join nova_evidence_private.batches b on b.id=s.batch_id
  where s.metric in ('vs','donations') and s.period_type in ('week','day') and s.alliance='NvSP' and s.server='1616'
   and s.period_start<=date_trunc('week',today::timestamp)::date+6
   and (b.state='approved' or (b.state='pending_review' and b.notes->>'autoScoreSync'='1'))
  order by s.player_key,s.metric,s.period_type,s.period_start,s.published_at desc,s.id desc
 ), weekly as (
  -- Match train_previous_scores(monday+7): prefer the weekly submission.
  -- Otherwise require Mon-Sat for VS or Mon-Sun for donations.
  select player_key,metric,monday,
   coalesce(max(score) filter(where period_type='week'),
    case when count(*) filter(where period_type='day')=case metric when 'vs' then 6 else 7 end
     then sum(score) filter(where period_type='day') end) as score,
   max(player_name) filter(where period_type='week') as player_name
  from readings
  where (period_type='week' and period_start=monday)
     or (period_type='day' and (metric='donations' or period_start<monday+6))
  group by player_key,metric,monday
 ), combined as (
  select player_key,metric,period_type,period_start as d,score,player_name
  from readings where period_type='day' and period_start<=today
  union all
  select player_key,metric,'week',monday,score,player_name
  from weekly where score is not null and monday in (select monday from readings where period_start<=today)
 ), ranked as (
  select c.*,coalesce(nullif(p.payload->>'name',''),nullif(c.player_name,'')) as label,
   rank() over(partition by c.metric,c.period_type,c.d order by c.score desc) place
  from combined c left join transfer_private.portal_records p on p.key=c.player_key and p.kind='players'
  where c.score>=0 and coalesce(nullif(p.payload->>'name',''),nullif(c.player_name,'')) is not null
 ), reports as (
  select metric,d,period_type,jsonb_agg(jsonb_build_object('ref',md5('passport-score:'||player_key),
    'eligible',nova_evidence_private.score_in_service(player_key,d,metric,score::bigint),
    'name',label,'score',score,'rank',place,'mine',player_key=k) order by place,label) entries
  from ranked group by metric,d,period_type
 )
 select coalesce(jsonb_agg(jsonb_build_object('kind',metric,'day',d,'scope',period_type,'rows',entries)
 order by d desc,period_type,metric),'[]'::jsonb) from reports
$$;
revoke all on function nova_evidence_private.passport_scoreboards(text,date) from public,anon,authenticated;
commit;
