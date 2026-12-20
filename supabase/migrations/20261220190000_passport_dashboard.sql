-- Read-only Passport projections. All calls remain inside the existing
-- member-leaderboards session check, including the leader handoff.
begin;
set local lock_timeout='3s';

-- The linked directory record supplies shared Passport fields. A missing field
-- can be filled by an exact-UID observation. A newer manual correction to a
-- counter takes priority over the corresponding dated Scout observation.
create or replace function nova_evidence_private.passport_dashboard_profile(k text, viewer_uid text)
returns jsonb language sql stable security invoker set search_path='' as $$
 with member as (
  select payload p from transfer_private.portal_records
  where kind='players' and key=k and nova_evidence_private.is_current_nvsp(payload)
 ), readings as (
  select kv.field,kv.value,r.observed_at,r.received_at,r.fingerprint
  from nova_scout_private.profile_readings r
  cross join lateral jsonb_each(r.stats) kv(field,value)
  where r.uid=viewer_uid and r.server=1616 and r.observed_at<=now()
   and kv.field in ('giftLevel','power','kills','hq','professionLevel','professionType')
   and jsonb_typeof(kv.value)='number'
  union all
  select case when metric='total_power' then 'power' else 'kills' end,
   to_jsonb(value),observed_at,received_at,fingerprint
  from nova_scout_private.player_stat_history
  where uid=viewer_uid and metric in ('total_power','kills') and observed_at<=now()
 ), latest as (
  select distinct on(field) field,value,observed_at from readings
  order by field,observed_at desc,received_at desc,fingerprint desc
 ), scout as (
  select jsonb_object_agg(field,value) stats from latest,member
  where case when field in ('power','kills') then
    case when pg_input_is_valid(p#>>array['fieldSources',case field when 'power' then 'gamePower' else 'kills' end,'observedAt'],'timestamptz')
     then observed_at>(p#>>array['fieldSources',case field when 'power' then 'gamePower' else 'kills' end,'observedAt'])::timestamptz
     else true end
    else true end
 )
 select jsonb_build_object(
  'name',p->>'name',
  'totalHeroPower',case when jsonb_typeof(p->'power')='number' then round((p->>'power')::numeric*1000000) end,
  'individualPower',coalesce(stats->'power',case when jsonb_typeof(p->'gamePower')='number' then p->'gamePower' end),
  'kills',coalesce(stats->'kills',case when jsonb_typeof(p->'kills')='number' then p->'kills' end),
  'hqLevel',coalesce(case when jsonb_typeof(p->'hqLevel')='number' then p->'hqLevel' end,stats->'hq'),
  'professionLevel',coalesce(case when jsonb_typeof(p->'profession')='number' then p->'profession' end,stats->'professionLevel'),
  'profession',case when p#>>'{memberIntake,profession}' in ('Engineer','War Leader') then p#>>'{memberIntake,profession}'
    when p->>'professionType' in ('Engineer','War Leader') then p->>'professionType'
    when stats->>'professionType'='101' then 'Engineer' when stats->>'professionType'='102' then 'War Leader' end,
  'giftLevel',case when (stats->>'giftLevel')::numeric between 1 and 1000 then stats->'giftLevel' end)
 from member,scout
$$;

-- Match the Hub comparison. One latest accepted reading per day or week.
-- Weekly readings supersede daily sums for that player. If leadership has
-- supplied daily alliance finals, use those days and known daily sums for the
-- rest. Finals never replace a person's points. Missing scores stay null.
create or replace function nova_evidence_private.passport_dashboard_weeks(k text,today date,expanded boolean)
returns jsonb language sql stable security invoker set search_path='' as $$
 with window_start as (
  select case when not expanded then date_trunc('week',today::timestamp)::date-7 else '-infinity'::date end as d
 ), rivals as (
  select week,server::text server,tag from nova_evidence_private.vs_opponents
  where week between (select d from window_start) and today
 ), latest as (
  select distinct on (s.server,s.alliance,s.player_key,s.metric,s.period_type,s.period_start)
   s.player_key,s.metric,s.period_type,s.period_start,s.score,
   date_trunc('week',s.period_start::timestamp)::date as week,
   case when s.server='1616' and s.alliance='NvSP' then s.metric else 'opponent' end category
  from nova_evidence_private.published_scores s join nova_evidence_private.batches b on b.id=s.batch_id
  where s.period_start between (select d from window_start) and today
   and (s.period_type='day' and (s.metric='donations' or extract(isodow from s.period_start)<=6)
    or s.period_type='week' and extract(isodow from s.period_start)=1)
   and (s.metric in ('vs','donations') and s.server='1616' and s.alliance='NvSP'
    or s.metric='vs' and exists(select from rivals r where r.tag=s.alliance and r.server=s.server
     and s.period_start between r.week and r.week+5))
   and (b.state='approved' or b.state='pending_review' and b.notes->>'autoScoreSync'='1')
  order by s.server,s.alliance,s.player_key,s.metric,s.period_type,s.period_start,s.published_at desc,s.id desc
 ), readings as materialized (
  select * from latest where score>=0
 ), players as (
  select week,category,player_key,
   coalesce(max(score) filter(where period_type='week'),sum(score) filter(where period_type='day')) points,
   not bool_or(period_type='week') and count(*)<case when category='donations' then 7 else 6 end partial
  from readings group by week,category,player_key
 ), ranked as (
  select *,rank() over(partition by week,category order by points desc) place from players
 ), totals as (
  select week,category,sum(points) points,count(*) members,bool_or(partial) partial,
   max(points) filter(where player_key=k) mine,max(place) filter(where player_key=k) place
  from ranked group by week,category
 ), finals as (
  select f.game_date d,date_trunc('week',f.game_date::timestamp)::date week,f.score,
   case when f.server='1616' and f.alliance='NvSP' then 'vs' else 'opponent' end category
  from nova_evidence_private.vs_daily_finals f
  where f.game_date between (select d from window_start) and today and f.score is not null
   and extract(isodow from f.game_date)<=6 and (f.server='1616' and f.alliance='NvSP' or exists(
    select from rivals r where r.tag=f.alliance and r.server=f.server and f.game_date between r.week and r.week+5))
 ), daily as (
  select week,category,period_start d,sum(score) score from readings
  where period_type='day' and metric='vs' group by week,category,period_start
 ), adjusted as (
  select week,category,sum(coalesce(f.score,daily.score)) points,count(*)<6 partial
  from daily full join finals f using(week,category,d)
  group by week,category having count(f.score)>0
 ), weeks as (
  select week from totals union select week from finals union select week from rivals
 ), summaries as (
  select w.week,r.tag,r.server,jsonb_object_agg(c.category,
   jsonb_build_object('total',coalesce(a.points,t.points),'count',coalesce(t.members,0),
    'partial',coalesce(a.partial,t.partial,true) or today<w.week+case when c.category='donations' then 7 else 6 end)
   ||case when c.category='opponent' then '{}'::jsonb else jsonb_build_object('score',t.mine,'rank',t.place) end) metrics
  from weeks w cross join (values ('vs'),('donations'),('opponent')) c(category)
  left join rivals r using(week)
  left join totals t using(week,category) left join adjusted a using(week,category)
  group by w.week,r.tag,r.server
 )
 select coalesce(jsonb_agg(jsonb_build_object('week',week,'vs',metrics->'vs','donations',metrics->'donations',
  'opponent',case when tag is not null then metrics->'opponent'||jsonb_build_object('tag',tag,'server',server) end)
  order by week desc),'[]'::jsonb) from summaries
$$;

-- Only the signed-in rider's carriage is private to them. All other passengers
-- are counted, never identified. Conductor/VIP seats come from reviewed public
-- departures with gifts and swaps applied, never from the leadership manifest.
create or replace function nova_evidence_private.passport_dashboard_trains(k text,viewer_uid text,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with assignments as (
  select week,r,coalesce((r->>'departureIndex')::int,(r->>'day')::int*2+coalesce((r->>'slot')::int,1)-1) i
  from nova_evidence_private.train_weeks t
  cross join lateral jsonb_array_elements(nova_evidence_private.train_effective(t.published,t.week,today)->'rows') r
  where published is not null and coalesce(r->>'status','scheduled') in ('completed','recorded','scheduled')
   and coalesce(r->>'trainType','')<>'purchased' and coalesce(r->>'slot','1') in ('1','2')
   and coalesce(r->>'attendanceSource','')<>'week-end assumption'
 ), seats as (
  select week+i/2 as day,case when i%2=0 then '00:00' else '06:00' end tm,
   coalesce(r->>'status','scheduled')='scheduled' planned,
   case when r->>'slot'='2' then 'rotation' else 'awards' end train_type,
   job,person,label
  from assignments cross join lateral (values
    ('conductor',coalesce(nullif(r->>'giftPlayerKey',''),r->>'playerKey'),
     case when nullif(r->>'giftPlayerKey','') is not null then r->>'giftName' else r->>'name' end),
    ('vip',r->>'vipPlayerKey',r->>'vipName')
   ) s(job,person,label)
  where i between 0 and 13 and nullif(person,'') is not null and (nullif(btrim(label),'') is not null or person=k)
 ), trips as (
  select train_id,(sent_at at time zone 'Etc/GMT+2')::date as day,to_char(sent_at at time zone 'Etc/GMT+2','HH24:MI') tm,rider_count
  from nova_evidence_private.passenger_trips where sent_at<=now()
 ), log as (
  select day,tm,job,jsonb_build_object('date',day,'time',tm,'role',job,'trainType',train_type,
    'upcoming',planned,'name',label,'mine',coalesce(person=k,false)) entry
  from seats where planned=((day+tm::time) at time zone 'Etc/GMT+2'>now())
  union all
  select day,tm,'passenger',jsonb_build_object('date',day,'time',tm,'role','passenger','mine',true,
    'upcoming',false,'carriage',r.carriage)
  from trips join nova_evidence_private.passenger_rides r using(train_id) where r.player_uid=viewer_uid
 )
 select jsonb_build_object(
  'trainLog',coalesce((select jsonb_agg(entry order by day desc,tm desc,job) from log),'[]'),
  'trainRides',coalesce((select jsonb_agg(jsonb_build_object('date',day,'time',tm,'passengerCount',rider_count)
    order by day desc,tm desc,train_id) from trips),'[]'))
$$;

-- A tag can mean different alliances on different dates. Only infer its name
-- or server within one event, and only when all known readings agree.
create or replace function nova_evidence_private.passport_dashboard_meteorite(k text,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with results as (
  select event_day,round_no,board,place,tag,label,score,server,player_key
  from nova_evidence_private.meteorite_results
  where event_day<=today and round_no in (1,2) and board in ('player','alliance') and place>0
 ), tags as (
  select event_day,tag,
   case when count(distinct nullif(server,''))=1 then max(nullif(server,'')) end as server,
   case when count(distinct nullif(server,''))<=1 and count(distinct label) filter(where board='alliance')=1
    then max(label) filter(where board='alliance') end as alliance
  from results where nullif(tag,'') is not null group by event_day,tag
 )
 select coalesce(jsonb_agg(jsonb_build_object('date',r.event_day,'round',r.round_no,'board',r.board,
  'rank',r.place,'name',r.label,'tag',r.tag,'score',r.score,'server',coalesce(nullif(r.server,''),t.server),
  'alliance',case when r.board='alliance' then r.label else t.alliance end,
  'mine',r.board='player' and coalesce(r.player_key=k,false))
  order by r.event_day desc,r.round_no,r.board,r.place,r.label),'[]'::jsonb)
 from results r left join tags t using(event_day,tag)
$$;

-- The Hub retains only the latest published week for each Storm. Preserve a
-- released week on rollover and replace it on re-publication. A withdrawal
-- removes that release. Do not backfill viewer identities from display names.
create table if not exists nova_evidence_private.passport_published_teams(
 mode text not null,week_start date not null,version uuid not null,slots jsonb not null,
 members jsonb,primary key(mode,week_start)
);
alter table nova_evidence_private.passport_published_teams enable row level security;
revoke all on table nova_evidence_private.passport_published_teams from public,anon,authenticated,service_role;

create or replace function nova_evidence_private.passport_capture_publication()
returns trigger language plpgsql security invoker set search_path='' as $$
declare seats jsonb;
begin
 if tg_op='DELETE' then
  delete from nova_evidence_private.passport_published_teams
   where mode=old.mode and week_start=old.week_start and version=old.version;
  return old;
 end if;
 -- The publisher locks the workspace during review. Reuse its exact, ordered
 -- seat projection, substituting keys for names only in this private mapping.
 -- Two indistinguishable drafts cannot establish who owns a published seat.
 with matched as (
  select e,p.players
  from nova_evidence_private.pvp_workspace p cross join lateral jsonb_each(p.events) ev(id,e)
  where p.alliance='NvSP' and e->>'mode'=new.mode and e->>'status' in ('planning','locked')
   and e->>'date' between new.week_start::text and (new.week_start+6)::text
   and coalesce(e->>'excluded','false')<>'true' and coalesce(e->>'demo','false')<>'true'
   and nova_evidence_private.lineup_preview(e,p.players)=new.slots
 )
 select nova_evidence_private.lineup_preview(e,(
   select jsonb_object_agg(id,jsonb_build_object('name',id)) from jsonb_each(players) v(id,player)
   where jsonb_typeof(player->'name')='string' and nullif(btrim(player->>'name'),'') is not null
    and coalesce(player->>'demo','false')<>'true'
  )) into seats from matched where (select count(*) from matched)=1;

 insert into nova_evidence_private.passport_published_teams(mode,week_start,version,slots,members)
 values(new.mode,new.week_start,new.version,new.slots,seats)
 on conflict(mode,week_start) do update set version=excluded.version,slots=excluded.slots,members=excluded.members;
 return new;
end $$;
create or replace trigger passport_capture_publication after insert or update or delete
 on nova_evidence_private.passport_lineups for each row execute function nova_evidence_private.passport_capture_publication();

insert into nova_evidence_private.passport_published_teams(mode,week_start,version,slots)
select mode,week_start,version,slots from nova_evidence_private.passport_lineups
on conflict(mode,week_start) do nothing;

create or replace function nova_evidence_private.passport_dashboard_storms(viewer_uid text,w date,expanded boolean)
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
  'mode',p.mode,'date',slot->>'date','team',slot->>'team','time',slot->>'time',
  'published',true,'provisional',false,'finished',p.week_start<w or slot->>'finished'='true',
  'signups',(select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('name',seat->>'name',
    'seat',seat->>'seat','mine',p.members->(i::int-1)->'signups'->(j::int-1)->>'name'=viewer_uid)) order by j),'[]')
    from jsonb_array_elements(slot->'signups') with ordinality items(seat,j)
    where seat->>'seat' in ('starter','sub') and jsonb_typeof(seat->'name')='string'))
  order by p.week_start desc,p.mode,i),'[]'::jsonb)
 from nova_evidence_private.passport_published_teams p
 cross join lateral jsonb_array_elements(p.slots) with ordinality entries(slot,i)
 where (p.week_start=w or expanded and p.week_start<w)
  and slot->>'published'='true' and slot->>'provisional'='false'
  and slot->>'mode'=p.mode and slot->>'team' in ('A','B')
$$;

-- Extend the existing member reports in place, keeping opaque row references
-- and the scopes for personal-only reports. Never expose raw mail or metadata.
-- The tool stores only NvSP rows from a server ranking. Filtering to one person
-- before ranking would manufacture first place. A missing or contested place
-- stays unknown, and two records for one UID cannot establish a personal score.
create or replace function nova_evidence_private.passport_dashboard_codes(viewer_uid text,today date)
returns table(kind text,day date,tm text,scope text,entries jsonb,details jsonb)
language sql stable security invoker set search_path='' as $$
 select 'boss',e.day,to_char(e.received at time zone 'Etc/GMT+2','HH24:MI:SS'),e.meta->>'code',
  jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('name',r->>'name','mine',true,
   'ref',md5('passport-event:'||viewer_uid),'score',(r->>'score')::bigint,
   'rank',case when r->>'rank'~'^[1-9][0-9]{0,8}$'
     and (select count(*) from jsonb_array_elements(e.rows) a where a->>'rank'=r->>'rank')=1
    then (r->>'rank')::int end))),
  jsonb_build_object('source',case when e.meta->>'source'='tool' then 'tool' else 'mail' end)
 from nova_evidence_private.event_standings e cross join lateral jsonb_array_elements(e.rows) r
 where e.kind='boss' and e.received<=now() and e.day<=today
  and e.meta->>'code' in ('39','64','87') and coalesce(e.meta->>'server','1616')='1616'
  and (e.meta->>'source'='tool' and e.meta->>'scope'='server' and r->>'tag'='NvSP'
   or coalesce(e.meta->>'source','mail')='mail' and jsonb_array_length(e.rows)=1)
  and r->'uid'=to_jsonb(viewer_uid) and r->>'score'~'^[0-9]{1,15}$'
  and (select count(*) from jsonb_array_elements(e.rows) a where a->>'uid'=viewer_uid)=1
$$;

do $reports$
declare
 src text:=pg_get_functiondef('nova_evidence_private.passport_event_boards(text,text,date)'::regprocedure);
 pair text[];
begin
 if strpos(src,'-- passport-match-points')>0 then return;end if;
 if strpos(src,'passport-event:')=0 or strpos(src,'r->>''uid''=uid')=0 then
  raise exception 'Review the current member event projections';end if;
 foreach pair slice 1 in array array[
  [$a$ or (e.kind='boss' and r->>'uid'=uid)$a$,''],
  [$a$e.meta->>'code' code,r,$a$,$b$e.meta->>'code' code,e.meta,r, -- passport-match-points$b$],
  [$a$'score',(r->>'score')::bigint,$a$,$b$'score',(r->>'score')::bigint,
    'battle',case when kind='canyon' and jsonb_typeof(r->'battle')='number' then r->'battle' end,
    'cooperation',case when kind='canyon' and jsonb_typeof(r->'cooperation')='number' then r->'cooperation' end,
    'tactics',case when kind='canyon' and jsonb_typeof(r->'tactics')='number' then r->'tactics' end,
    'mvp',case when kind='meteorite' and r->>'mvp' in ('0','1') then r->>'mvp'='1' end,$b$],
  [$a$from extra group by kind,day,received,code,mail$a$,$b$,
   jsonb_strip_nulls(jsonb_build_object(
    'home',case when kind in ('canyon','desert') and jsonb_typeof(meta->'home')='number' then meta->'home' end,
    'away',case when kind in ('canyon','desert') and jsonb_typeof(meta->'away')='number' then meta->'away' end,
    'won',case when kind in ('canyon','desert') and jsonb_typeof(meta->'won')='boolean' then meta->'won' end,
    'total',case when kind='meteorite' and jsonb_typeof(meta->'total')='number' then meta->'total' end,
    'rank',case when kind='meteorite' and jsonb_typeof(meta->'rank')='number' then meta->'rank' end))
  from extra group by kind,day,received,code,mail,meta$b$],
  [$a$select * from main union all select * from other union all select * from meteor$a$,
   $b$select main.*,'{}'::jsonb details from main union all select * from other union all select meteor.*,'{}'::jsonb from meteor
    union all select * from nova_evidence_private.passport_dashboard_codes(uid,today)$b$],
  [$a$'rows',entries)$a$,$b$'rows',entries)||details$b$]
 ] loop
  if cardinality(string_to_array(src,pair[1]))<>2 then raise exception 'Review the current event board before adding match points';end if;
  src:=replace(src,pair[1],pair[2]);
 end loop;
 execute src;
end $reports$;

-- Resolve the viewer once inside the existing authenticated function. Do not
-- accept identity hints from the request. A duplicate live UID cannot identify
-- a passenger, signup, game profile or leaderboard row by UID.
do $dashboard$
declare
 src text:=pg_get_functiondef('nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure);
 marker text:=' return response;';
 match_uid text:='and nova_evidence_private.is_current_nvsp(p2.payload)';
begin
 if strpos(src,'-- passport-dashboard-v1')>0 then return;end if;
 if strpos(src,'-- passport-event-comparisons')=0 or strpos(src,'account_id=account and active')=0
  or strpos(src,'having count(*)=1')=0 or cardinality(string_to_array(src,marker))<>2
  or cardinality(string_to_array(src,match_uid))<>2 then raise exception 'Review Passport viewer and report gates';end if;
 src:=replace(src,match_uid,$new$and coalesce(p2.payload->>'deleted','false')<>'true'
     and coalesce(p2.payload->>'status','')<>'deleted' and nullif(p2.payload->>'mergedInto','') is null$new$);
 execute replace(src,marker,$new$ -- passport-dashboard-v1
 if k is not null and exists(select from transfer_private.portal_records p
  where p.kind='players' and p.key=k and nova_evidence_private.is_current_nvsp(p.payload)) then
  response:=response||jsonb_build_object(
   'profile',nova_evidence_private.passport_dashboard_profile(k,uid),
   'weeks',nova_evidence_private.passport_dashboard_weeks(k,today,expanded),
   'storms',nova_evidence_private.passport_dashboard_storms(uid,w,expanded),
   'signups',(select coalesce(jsonb_agg(jsonb_build_object('kind',r->>'kind','day',r->>'day',
     'mine',case when uid is not null then (r->'rows') @> '[{"mine":true}]'::jsonb end)
     order by r->>'day'),'[]')
    from jsonb_array_elements(case when expanded then response->'reports'
     else nova_evidence_private.passport_signups(uid) end) r
    where r->>'scope'='signup' and r->>'day' between w::text and (w+6)::text));
  if expanded then
   response:=response||nova_evidence_private.passport_dashboard_trains(k,uid,today)
    ||jsonb_build_object('meteoriteStandings',nova_evidence_private.passport_dashboard_meteorite(k,today));
  end if;
 end if;
 return response;$new$);
end $dashboard$;

revoke all on function
 nova_evidence_private.passport_dashboard_profile(text,text),
 nova_evidence_private.passport_dashboard_weeks(text,date,boolean),
 nova_evidence_private.passport_dashboard_trains(text,text,date),
 nova_evidence_private.passport_dashboard_meteorite(text,date),
 nova_evidence_private.passport_capture_publication(),
 nova_evidence_private.passport_dashboard_storms(text,date,boolean),
 nova_evidence_private.passport_dashboard_codes(text,date)
from public,anon,authenticated,service_role;
commit;
