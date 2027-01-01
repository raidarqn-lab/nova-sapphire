-- Only the existing verified-self private graph changes. No new grants or RPCs.
-- Requires train_accountability. Revert with the pre-release function definition.
begin;
set local lock_timeout='2s';
set local statement_timeout='12s';
do $patch$
declare
 fn regprocedure:='nova_evidence_private.passport_private_progress(text,date,date)'::regprocedure;
 src text:=pg_get_functiondef(fn);
 old text:=$old$holds as (
  select p.monday,jsonb_build_object('mode',p.mode,'days',jsonb_agg(jsonb_build_object('day',p.monday+i,
   'score',s.score,'complete',p.monday+i<today,'min',p.caps->i->'min','max',p.caps->i->'max') order by i)) details
  from plans p cross join lateral generate_series(0,least(5,today-p.monday)) i
  left join latest s on s.player_key=k and s.metric='vs' and s.period_type='day'
   and s.period_start=p.monday+i and s.score>=0
  group by p.monday,p.mode
 ), $old$;
begin
 if strpos(src,'-- passport-day-limits-v2')>0 then return;end if;
 if cardinality(string_to_array(src,old))<>2 or strpos(src,'-- private-vs-bounds')=0
  or has_function_privilege('anon',fn,'execute') or has_function_privilege('authenticated',fn,'execute')
  or has_function_privilege('service_role',fn,'execute')
 then raise exception 'Review verified private graph guard and projection';end if;
 execute replace(src,old,$new$daily_plans as materialized (
  -- passport-day-limits-v2: 7 weeks x 6 days, even before the first score.
  -- A frozen day takes precedence, including explicitly unconfirmed days.
  select cal.monday,p.mode week_mode,i,
   case when h.game_day is null then p.mode
    when h.mode in ('hold','conserve','win') and h.limits ? h.mode
     and nova_evidence_private.valid_duel_limits(h.limits) then h.mode end day_mode,
   case when h.game_day is null then p.caps->i else h.limits->h.mode->i end bounds
  from (select monday from mondays union all select w) cal
  cross join generate_series(0,5) i
  left join plans p on p.monday=cal.monday
  left join nova_evidence_private.train_completed_plan h on h.game_day=cal.monday+i and h.game_day<today
 ), holds as (
  select d.monday,jsonb_build_object('mode',d.week_mode,'days',jsonb_agg(
   jsonb_build_object('day',d.monday+d.i,'score',s.score,'complete',d.monday+d.i<today,'mode',d.day_mode)
   ||case when d.day_mode is null then '{}'::jsonb else
    jsonb_build_object('min',d.bounds->'min','max',d.bounds->'max') end
   order by d.i)) details
  from daily_plans d
  left join latest s on s.player_key=k and s.metric='vs' and s.period_type='day'
   and s.period_start=d.monday+d.i and s.period_start<=today and s.score>=0
  group by d.monday,d.week_mode having count(d.day_mode)>0
 ), $new$);
end $patch$;
commit;
