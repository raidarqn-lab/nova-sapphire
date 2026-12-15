-- Sapphire member performance
begin;
-- Keep a review clock separate from profile edits and automated stat updates.
create table if not exists nova_evidence_private.passport_reviews(
 player_key text primary key, reviewed_at timestamptz not null);
alter table nova_evidence_private.passport_reviews enable row level security;
revoke all on nova_evidence_private.passport_reviews from public,anon,authenticated;
do $patch$
declare def text:=pg_get_functiondef('nova_evidence_private.member_intake_action(text,jsonb)'::regprocedure);
 marker text:=$m$if old-'revision'-'updatedAt'-'updatedByRole'=d then$m$;
begin
 if strpos(def,'-- passport-review-clock')>0 then return;end if;
 if strpos(def,'if expected is distinct from rev then')=0 or strpos(def,'if expected is distinct from rev then')>strpos(def,marker)
 or array_length(string_to_array(def,marker),1)<>2 then raise exception 'Review member save check';end if;
 execute replace(def,marker,$b$-- passport-review-clock
 if action='member-intake-save' then
  insert into nova_evidence_private.passport_reviews(player_key,reviewed_at)
  values(player,clock_timestamp()) on conflict(player_key) do update set reviewed_at=excluded.reviewed_at;
 end if;
 $b$||marker);
end $patch$;

-- Read only the effective published assignment. The member never supplies the key.
create or replace function nova_evidence_private.passport_my_trains(k text, uid text, today date, full_history boolean)
returns jsonb language sql stable security invoker set search_path='' as $$
 with assignments as (
  select week, r,coalesce((r->>'departureIndex')::int,(r->>'day')::int*2+coalesce((r->>'slot')::int,1)-1) i
  from nova_evidence_private.train_weeks t
  cross join lateral jsonb_array_elements(nova_evidence_private.train_effective(t.published,t.week,today)->'rows') r
  where published is not null and (full_history or week between today-7 and today+7)
   and coalesce(r->>'status','scheduled') in ('completed','recorded','scheduled')
   and k in (coalesce(nullif(r->>'giftPlayerKey',''),r->>'playerKey'),r->>'vipPlayerKey')
 ), journeys as (
  select week+i/2 as day,case when i%2=0 then '00:00' else '06:00' end tm,
   case when r->>'vipPlayerKey'=k then 'vip' else 'conductor' end as job,
   null::int carriage,coalesce(r->>'status','scheduled')='scheduled' planned
  from assignments where i between 0 and 13
  union all
  select (t.sent_at at time zone 'Etc/GMT+2')::date,to_char(t.sent_at at time zone 'Etc/GMT+2','HH24:MI'),
   'passenger',r.carriage,false
  from nova_evidence_private.passenger_rides r join nova_evidence_private.passenger_trips t using(train_id)
  where full_history and r.player_uid=uid and t.sent_at<=now()
 ), departures as (
  select *, (day+tm::time) at time zone 'Etc/GMT+2' at_time from journeys
 )
 select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('date',day,'time',tm,'role',job,
  'carriage',carriage,'upcoming',planned)) order by at_time desc),'[]'::jsonb)
 from departures where (planned and at_time>now() and at_time<=now()+interval '7 days')
 or (full_history and not planned and at_time<=now())
$$;
revoke all on function nova_evidence_private.passport_my_trains(text,text,date,boolean) from public,anon,authenticated;

-- All published daily readings and complete weekly totals. Prefer explicit weekly totals
-- and apply the same completeness rules as the home summary. Never add weeks to days.
create or replace function nova_evidence_private.passport_scoreboards(k text,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with readings as materialized (
  select distinct on(s.player_key,s.metric,s.period_type,s.period_start)
   s.player_key,s.metric,s.period_type,s.period_start,s.score,s.player_name
  from nova_evidence_private.published_scores s join nova_evidence_private.batches b on b.id=s.batch_id
  where s.metric in ('vs','donations') and s.period_type in ('week','day') and s.alliance='NvSP' and s.server='1616'
   and s.period_start<=today and (b.state='approved' or (b.state='pending_review' and b.notes->>'autoScoreSync'='1'))
  order by s.player_key,s.metric,s.period_type,s.period_start,s.published_at desc,s.id desc
 ), weeks as (
  select distinct date_trunc('week',period_start::timestamp)::date d from readings
 ), combined as (
  select player_key,metric,period_type,period_start as d,score,player_name from readings where period_type='day'
  union all
  select s.player_key,m.metric,'week',w.d,m.score,r.player_name from weeks w
  cross join lateral nova_evidence_private.train_previous_scores(w.d+7) s
  cross join lateral (values ('vs',s.vs),('donations',s.donations)) m(metric,score)
  left join readings r on r.player_key=s.player_key and r.metric=m.metric and r.period_start=w.d and r.period_type='week'
  where m.score is not null
 ), ranked as (
  select c.*,coalesce(nullif(p.payload->>'name',''),nullif(c.player_name,'')) as label,
   rank() over(partition by c.metric,c.period_type,c.d order by c.score desc) place
  from combined c left join transfer_private.portal_records p on p.key=c.player_key and p.kind='players'
  where c.score>=0 and coalesce(nullif(p.payload->>'name',''),nullif(c.player_name,'')) is not null
 ), reports as (
  select metric,d,period_type,jsonb_agg(jsonb_build_object('name',label,'score',score,'rank',place,
    'mine',player_key=k) order by place,label) entries from ranked group by metric,d,period_type
 )
 select coalesce(jsonb_agg(jsonb_build_object('kind',metric,'day',d,'scope',period_type,'rows',entries)
 order by d desc,period_type),'[]'::jsonb) from reports
$$;
revoke all on function nova_evidence_private.passport_scoreboards(text,date) from public,anon,authenticated;

-- Project only public game display fields. Full mail, identifiers, personal reports
-- from other players, roster flags and private staff annotations never leave SQL.
create or replace function nova_evidence_private.passport_event_boards(k text, uid text,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with main as (
  select h.kind,h.day,to_char(h.received at time zone 'Etc/GMT+2','HH24:MI') tm,'alliance' scope,
   jsonb_agg(jsonb_strip_nulls(jsonb_build_object('name',r.player_name,'rank',r.source_rank,
     'score',coalesce(r.damage,r.wave),'attacks',r.attacks,'mvp',r.mvp=1,'mine',r.player_uid=uid))
     order by r.source_rank) entries
  from nova_evidence_private.event_mail h join nova_evidence_private.event_mail_rows r using(mail)
  where h.received<=now() group by h.mail
 ), extra as (
  select e.kind,e.day,e.received,e.mail,e.meta->>'code' code,r,
   rank() over(partition by e.mail order by (r->>'score')::bigint desc) place
  from nova_evidence_private.event_standings e cross join lateral jsonb_array_elements(e.rows) r
  where e.received<=now() and ((e.kind in ('street','meteorite','desert','canyon') and r->>'tag'='NvSP')
    or e.kind='server' or (e.kind='boss' and r->>'uid'=uid))
 ), other as (
  select case when kind='server' then 'street' else kind end,day,to_char(received at time zone 'Etc/GMT+2','HH24:MI'),
   case when kind='server' then 'server' when kind='boss' then code when kind='meteorite' then 'listed' else 'alliance' end,
   jsonb_agg(jsonb_strip_nulls(jsonb_build_object('name',r->>'name','rank',coalesce((r->>'rank')::int,place),
    'score',(r->>'score')::bigint,'mine',r->>'uid'=uid,'tag',case when kind='server' then r->>'tag' end))
    order by coalesce((r->>'rank')::int,place),r->>'name')
  from extra group by kind,day,received,code,mail
 ), meteor as (
  select 'meteorite',event_day,null::text,'round'||round_no,
   jsonb_agg(jsonb_build_object('name',label,'rank',place,'score',score,'mine',player_key=k,'tag',tag) order by place,label)
  from nova_evidence_private.meteorite_results where event_day<=today and board='player' and round_no in(1,2) and place>0
  group by event_day,round_no
 ), boards as (select * from main union all select * from other union all select * from meteor)
 select coalesce(jsonb_agg(jsonb_build_object('kind',kind,'day',day,'time',tm,'scope',scope,'rows',entries)
   order by day desc,tm desc,scope),'[]'::jsonb) from boards
$$;
revoke all on function nova_evidence_private.passport_event_boards(text,text,date) from public,anon,authenticated;

create or replace function nova_evidence_private.passport_signups(uid text)
returns jsonb language sql stable security invoker set search_path='' as $$
 with games as (
  select id,e,players from nova_evidence_private.pvp_workspace w cross join lateral jsonb_each(w.events) x(id,e)
  where w.alliance='NvSP' and e->>'mode' in ('desert','canyon') and e->>'status' in ('planning','locked','done')
   and e->>'date' ~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$'
   and coalesce(e->>'excluded','false')<>'true' and coalesce(e->>'demo','false')<>'true'
 )
 select coalesce(jsonb_agg(jsonb_build_object('kind',e->>'mode','day',e->>'date','scope','signup',
   'rows',(select coalesce(jsonb_agg(jsonb_build_object('name',players->r.id->>'name','mine',r.id=uid)
     order by lower(players->r.id->>'name')),'[]'::jsonb)
    from jsonb_object_keys(case when jsonb_typeof(e->'registrations')='object' then e->'registrations' else '{}' end) r(id)
    where (e->>'status'='done' or r.id=uid) and nullif(btrim(players->r.id->>'name'),'') is not null and coalesce(players->r.id->>'demo','false')<>'true'
    and coalesce(e->'absences'->r.id->>'kind','')<>'withdrew'))
    order by e->>'date' desc),'[]'::jsonb) from games
$$;
revoke all on function nova_evidence_private.passport_signups(text) from public,anon,authenticated;

create or replace function nova_evidence_private.passport_performance(account uuid, staff text, expanded boolean)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare k text; uid text; today date:=(now() at time zone 'Etc/GMT+2')::date;
 w date:=date_trunc('week',today::timestamp)::date; response jsonb; overage jsonb; checked timestamptz;
begin
 select min(player_key) into k from (
  select player_key from nova_evidence_private.member_links where account is not null and account_id=account and active
  union select player_key from nova_evidence_private.admin_identities where account is null and email=lower(staff)
 ) who having count(*)=1;
 if k is not null then
  select nullif(p.payload->>'sourceUid','') into uid from transfer_private.portal_records p
  where p.kind='players' and p.key=k and nova_evidence_private.is_current_nvsp(p.payload)
   and not exists(select from transfer_private.portal_records p2 where p2.kind='players' and p2.key<>k
    and p2.payload->>'sourceUid'=p.payload->>'sourceUid' and nova_evidence_private.is_current_nvsp(p2.payload));
  select greatest((select reviewed_at from nova_evidence_private.passport_reviews where player_key=k),
   (select max(saved_at) from nova_evidence_private.member_intake_history where player_key=k and actor like 'member:%')) into checked;
  if exists(select from nova_evidence_private.duel_week_strategy where week=w and mode='hold') then
   with readings as (
    select distinct on(s.period_start) s.period_start,s.score
    from nova_evidence_private.published_scores s join nova_evidence_private.batches b on b.id=s.batch_id
    where s.player_key=k and s.period_type='day' and s.metric='vs' and s.alliance='NvSP' and s.server='1616'
    and s.period_start between w and least(w+3,today)
    and (b.state='approved' or (b.state='pending_review' and b.notes->>'autoScoreSync'='1'))
    order by s.period_start,s.published_at desc,s.id desc
   ) select jsonb_build_object('day',period_start,'score',score,'cap',14000000) into overage
    from readings where score>14000000 and nova_evidence_private.score_in_service(k,period_start,'vs',score)
    order by period_start desc limit 1;
  end if;
 end if;
 response:=jsonb_build_object('reviewDue',k is not null and (checked is null or checked<=now()-interval '30 days'),
  'reviewedAt',checked,'hold',overage,'today',today,
  'trains',nova_evidence_private.passport_my_trains(k,uid,today,expanded));
 response:=response||jsonb_build_object('settings',(select settings from nova_evidence_private.portal_reminders where singleton));
 if uid is not null and exists(
  select from jsonb_each(response->'settings') kv where key in ('mg','siege','street','meteorite','desert','canyon','boss') and value='true'
 ) then
  response:=response||jsonb_build_object('results',(
   select coalesce(jsonb_agg(r order by r->>'day' desc),'[]') from (
    select distinct on (e->>'kind') jsonb_build_object('kind',e->>'kind','day',e->>'day','scope',e->>'scope',
      'rank',x->'rank','score',x->'score') r
    from jsonb_array_elements(nova_evidence_private.passport_event_boards(k,uid,today)) e
    cross join lateral jsonb_array_elements(e->'rows') x
    where x->>'mine'='true' and (e->>'day')::date between today-2 and today
     and e->>'scope'<>'server' and response->'settings'->(e->>'kind')='true'::jsonb
    order by e->>'kind',e->>'day' desc,e->>'time' desc,e->>'scope' desc
   ) fresh));
 end if;
 if expanded then
  response:=response||jsonb_build_object('reports',nova_evidence_private.passport_event_boards(k,uid,today)
    ||nova_evidence_private.passport_signups(uid)||nova_evidence_private.passport_scoreboards(k,today));
 end if;
 return response;
end $$;
revoke all on function nova_evidence_private.passport_performance(uuid,text,boolean) from public,anon,authenticated;

-- Preserve both existing authorization paths. The leader handoff drops the view
-- parameter, so its response carries the boards alongside the regular summary.
do $patch$
declare def text:=pg_get_functiondef('nova_evidence_private.nova_score_store_before_bonus(text,jsonb)'::regprocedure);
 guard text:=$q$if not member_ok then raise exception 'Access denied';end if;$q$;
 marker text:=$q$if args->>'view'='passport-home' then$q$;
 orig text:=$q$nova_evidence_private.passport_briefing(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date,(args->>'accountId')::uuid,args->>'staffEmail')$q$;
begin
 if strpos(def,'-- passport-performance-v1')>0 then return;end if;
 if strpos(def,guard)=0 or strpos(def,guard)>=strpos(def,marker) or strpos(def,guard)>=strpos(def,orig)
   or array_length(string_to_array(def,marker),1)<>2 or array_length(string_to_array(def,orig),1)<>3
 then raise exception 'Review leaderboard authorization';end if;
 def:=replace(def,orig,orig||$q$ || jsonb_build_object('performance',
  nova_evidence_private.passport_performance((args->>'accountId')::uuid,args->>'staffEmail',args->>'staffEmail' is not null))$q$);
 execute replace(def,marker,$q$-- passport-performance-v1
 if args->>'view'='passport-events' then return jsonb_build_object('performance',
  nova_evidence_private.passport_performance((args->>'accountId')::uuid,args->>'staffEmail',true));end if;
 $q$||marker);
end $patch$;
commit;
