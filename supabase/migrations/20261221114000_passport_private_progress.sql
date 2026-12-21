-- Private Passport comparisons only. No new public RPC, query parameter,
-- background worker or write to score, Train or strategy records.
begin;
set local lock_timeout='2s';
set local statement_timeout='12s';

-- One partial-index read of the current alliance, then at most one indexed
-- baseline per recently updated Passport. Squad 1 power is in raw units.
-- Compare the same members on both sides of the 30-day cutoff. Never assume
-- unchanged power for a missing update or put a small cohort on display.
create or replace function nova_evidence_private.passport_squad_context(k text)
returns jsonb language sql stable security invoker set search_path='' as $$
 with roster as materialized (
  select key,case when jsonb_typeof(payload->'hqLevel')='number' then (payload->>'hqLevel')::numeric end hq,
   payload#>>'{memberIntake,squads,0,type}' squad_type,
   case when jsonb_typeof(payload#>'{memberIntake,squads,0,power}')='number'
    then (payload#>>'{memberIntake,squads,0,power}')::numeric end power,
   case when pg_input_is_valid(payload#>>'{memberIntake,updatedAt}','timestamptz')
    then (payload#>>'{memberIntake,updatedAt}')::timestamptz end updated,
   count(*) over (partition by coalesce(nullif(payload->>'sourceUid',''),key)) copies
  from transfer_private.portal_records
  where kind='players' and nova_evidence_private.is_current_nvsp(payload)
 ), peers as (
  select r.hq,r.power,r.key from roster r join roster viewer on viewer.key=k and viewer.hq=r.hq
  where r.copies=1 and viewer.copies=1 and r.power>0 and r.hq>0
 ), pairs as (
  select r.power,case when jsonb_typeof(h.squad->'power')='number' then (h.squad->>'power')::numeric end previous
  from roster r cross join lateral (
   select history.data#>'{squads,0}' squad
   from nova_evidence_private.member_intake_history history
   where history.player_key=r.key and history.saved_at<=now()-interval '30 days'
   order by history.saved_at desc,history.revision desc limit 1
  ) h
  where r.copies=1 and r.power>0 and r.updated>now()-interval '30 days' and r.updated<=now()
   and r.squad_type in ('Tank','Aircraft','Missile','Mixed') and h.squad->>'type'=r.squad_type
 )
 select jsonb_build_object(
  'squads',(select jsonb_build_object('hq',hq,'score',max(power) filter(where key=k),
   'median',percentile_cont(0.5) within group(order by power),'count',count(*))
   from peers group by hq having count(*)>=5),
  'growth',(select jsonb_build_object('days',30,'count',count(*),'before',sum(previous),'after',sum(power))
   from pairs where previous>0 having count(*)>=5))
$$;

-- Use all recorded NvSP contributions in six closed server weeks, independently
-- for each metric. Exactly one accepted publication per player/metric/period.
-- Do not sample the briefing leaders, match display names or use a current
-- roster filter for historical contributions. A full weekly reading wins over
-- daily reconstruction. Missing observations never become zero.
create or replace function nova_evidence_private.passport_private_progress(k text,w date,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with mondays as (
  select w-7*i as monday from generate_series(1,6) i
 ), latest as materialized (
  select distinct on(s.player_key,s.metric,s.period_type,s.period_start)
   s.player_key,s.metric,s.period_type,s.period_start,s.score,
   date_trunc('week',s.period_start::timestamp)::date as monday
  from nova_evidence_private.published_scores s
  join nova_evidence_private.batches b on b.id=s.batch_id
  where s.metric in ('vs','donations') and s.period_type in ('week','day')
   and s.period_start between w-42 and today
   and (s.period_start<w or (s.player_key=k and s.metric='vs' and s.period_type='day'))
   and s.server='1616' and s.alliance='NvSP' and nullif(s.player_key,'') is not null
   and ((s.period_type='week' and extract(isodow from s.period_start)=1)
    or (s.period_type='day' and (s.metric='donations' or extract(isodow from s.period_start)<=6)))
   and (b.state='approved' or (b.state='pending_review' and b.notes->>'autoScoreSync'='1'))
  order by s.player_key,s.metric,s.period_type,s.period_start,s.published_at desc,s.id desc
 ), weekly as (
  select player_key,metric,monday,
   coalesce(max(score) filter(where period_type='week'),
    case when count(score) filter(where period_type='day' and score>=0)=case metric when 'vs' then 6 else 7 end
     then sum(score) filter(where period_type='day') end) points
  from latest where monday<w group by player_key,metric,monday
 ), aggregates as (
  select monday,metric,jsonb_build_object('score',max(points) filter(where player_key=k),'count',count(*),
   'median',case when count(*)>=3 then percentile_cont(0.5) within group(order by points) end,
   'total',case when count(*)>=3 then sum(points) end) summary
  from weekly where points>=0 group by monday,metric
 ), weeks as (
  select monday,jsonb_object_agg(metric,summary) metrics from aggregates group by monday
 ), plans as materialized (
  -- week-save commits a confirmed revision. No client drafts, future plans,
  -- private notes, minimums, Win limits or fallback/default caps are projected.
  select week as monday,mode,case when mode='hold' then limits->'hold' end caps
  from nova_evidence_private.duel_week_strategy
  where week between w-42 and w and extract(isodow from week)=1 and mode in ('hold','win')
   and revision>0 and updated_at<=now() and nullif(updated_by,'') is not null
   and nova_evidence_private.valid_duel_limits(limits)
 ), holds as (
  select p.monday,jsonb_build_object('days',jsonb_agg(jsonb_build_object('day',p.monday+i,
   'score',s.score,'max',p.caps->i->'max') order by i)) details
  from plans p cross join lateral generate_series(0,least(5,today-p.monday)) i
  left join latest s on s.player_key=k and s.metric='vs' and s.period_type='day'
   and s.period_start=p.monday+i and s.score>=0
  where p.mode='hold' group by p.monday
 ), matchups as (
  -- Only paired, completed alliance finals. No opposing roster or provisional
  -- running totals. Both sides must have all six days for the same matchup.
  select m.monday,jsonb_build_object('tag',r.tag,'server',r.server::text,
   'alliance',sum(a.score),'opponent',sum(b.score),
   'days',jsonb_agg(jsonb_build_object('day',a.game_date,'alliance',a.score,'opponent',b.score)
    order by a.game_date)) result
  from mondays m join nova_evidence_private.vs_opponents r on r.week=m.monday
  join nova_evidence_private.vs_daily_finals a on a.game_date between m.monday and m.monday+5
   and a.alliance='NvSP' and a.server='1616' and a.score>=0
  join nova_evidence_private.vs_daily_finals b on b.game_date=a.game_date
   and b.alliance=r.tag and b.server=r.server::text and b.score>=0
  where (r.server<>1616 or r.tag<>'NvSP') and nullif(r.tag,'') is not null
  group by m.monday,r.tag,r.server having count(*)=6
 )
 select nova_evidence_private.passport_squad_context(k)||jsonb_build_object(
  'weeks',(select jsonb_agg(jsonb_build_object('week',m.monday,
   'vs',s.metrics->'vs','donations',s.metrics->'donations','mode',p.mode,
   'hold',h.details,'matchup',r.result) order by m.monday desc)
   from mondays m left join weeks s using(monday) left join plans p using(monday)
   left join holds h using(monday) left join matchups r using(monday)),
  'hold',(select jsonb_build_object('week',w)||details from holds where monday=w))
$$;

revoke all on function nova_evidence_private.passport_squad_context(text),
 nova_evidence_private.passport_private_progress(text,date,date) from public,anon,authenticated,service_role;

-- The existing session dispatcher derives the account and exactly one active
-- player key. Stay inside its current-membership check. Staff handoffs and the
-- shared weekly scoreboard never receive personal comparison or Hold data.
do $patch$
declare
 fn regprocedure:='nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure;
 src text:=pg_get_functiondef(fn);
 anchor text:=$anchor$  if expanded then
   response:=response||nova_evidence_private.passport_dashboard_trains(k,uid,today)$anchor$;
begin
 if strpos(src,'-- passport-private-progress-v1')>0 then return;end if;
 if (select md5(prosrc) from pg_proc where oid=fn) is distinct from '96bcc23824b61b0eaa280997bb301b72'
   or array_length(string_to_array(src,anchor),1)<>2 then
  raise exception 'Review Passport account and current membership checks before adding private progress';
 end if;
 execute replace(src,anchor,$body$  -- passport-private-progress-v1
  if account is not null and staff is null and uid is not null then
   response:=response||jsonb_build_object('progress',nova_evidence_private.passport_private_progress(k,w,today));
   if expanded and to_regprocedure('nova_evidence_private.passport_season_context(text,text)') is not null then
    response:=response||jsonb_build_object('season',nova_evidence_private.passport_season_context(k,uid));
   end if;
  end if;
$body$||anchor);
end $patch$;
commit;
