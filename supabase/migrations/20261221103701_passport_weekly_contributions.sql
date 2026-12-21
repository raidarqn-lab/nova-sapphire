-- Restrict the Passport read model. The underlying evidence and staff reports stay intact.
begin;
set local lock_timeout='2s';
set local statement_timeout='12s';
do $guard$
declare f record;
begin
 for f in select * from (values
  ('passport_scoreboards(text,date)','8a803d91c7d36a770be4a600350df61d'),
  ('passport_dashboard_weeks(text,date,boolean)','40036732325e85c67741f4d2001bacea'),
  ('passport_briefing(date,uuid,text)','10d1b5c88edd6bc30ed20e8fe813e18d'),
  ('passport_performance(uuid,text,boolean)','7bec6d083a845fdb0073ec4d3ead0e96'),
  ('train_member_rows(jsonb)','5821692ea1e3722f783ecb84a8e05f29'),
  ('nova_score_store_before_bonus(text,jsonb)','9bef44a92622a3e1eb987c200c90b377')
 ) t(signature,revision) loop
  if (select md5(prosrc) from pg_proc where oid=('nova_evidence_private.'||f.signature)::regprocedure) is distinct from f.revision then
   raise exception 'Review current definition before replacing %',f.signature;
  end if;
 end loop;
end $guard$;

-- Weekly submissions take precedence. A reconstructed shared total needs every
-- day of the metric. No fragments or stable player identifiers leave this function.
create or replace function nova_evidence_private.passport_scoreboards(k text,today date)
returns jsonb language sql stable security invoker set search_path='' as $$
 with latest as (
  select distinct on(s.player_key,s.metric,s.period_type,s.period_start)
   s.player_key,s.metric,s.period_type,s.score,s.player_name,
   date_trunc('week',s.period_start::timestamp)::date as monday
  from nova_evidence_private.published_scores s join nova_evidence_private.batches b on b.id=s.batch_id
  where s.metric in ('vs','donations') and s.alliance='NvSP' and s.server='1616' and nullif(s.player_key,'') is not null
   and s.period_start<=today
   and ((s.period_type='week' and extract(isodow from s.period_start)=1)
    or (s.period_type='day' and (s.metric='donations' or extract(isodow from s.period_start)<=6)))
   and (b.state='approved' or (b.state='pending_review' and b.notes->>'autoScoreSync'='1'))
  order by s.player_key,s.metric,s.period_type,s.period_start,s.published_at desc,s.id desc
 ), weekly as (
  select player_key,metric,monday,
   coalesce(max(score) filter(where period_type='week'),
    case when count(score) filter(where period_type='day' and score>=0)=case metric when 'vs' then 6 else 7 end
     then sum(score) filter(where period_type='day') end) as points,
   max(nullif(player_name,'')) filter(where period_type='week') as label
  from latest group by player_key,metric,monday
 ), paired as (
  select monday,player_key,max(label) label,
   max(points) filter(where metric='vs') vs,max(points) filter(where metric='donations') donations
  from weekly where points>=0 group by monday,player_key
 ), named as (
  select s.*,coalesce(nullif(p.payload->>'name',''),s.label) as player
  from paired s left join transfer_private.portal_records p on p.kind='players' and p.key=s.player_key
 ), reports as (
  select monday,jsonb_agg(jsonb_build_object('name',player,'vs',vs,'donations',donations,
   'mine',coalesce(player_key=k,false)) order by player,player_key) entries
  from named where player is not null group by monday
 )
 select coalesce(jsonb_agg(jsonb_build_object('kind','contributions','day',monday,'scope','week','rows',entries)
  order by monday desc),'[]'::jsonb) from reports
$$;

-- The signed-in member can see their own running weekly amounts. Mark incomplete
-- periods and keep zero distinct from missing. No opponent or other player data.
create or replace function nova_evidence_private.passport_dashboard_weeks(k text,today date,expanded boolean)
returns jsonb language sql stable security invoker set search_path='' as $$
 with latest as (
  select distinct on(s.metric,s.period_type,s.period_start)
   s.metric,s.period_type,s.score,date_trunc('week',s.period_start::timestamp)::date as monday
  from nova_evidence_private.published_scores s join nova_evidence_private.batches b on b.id=s.batch_id
  where s.player_key=k and s.server='1616' and s.alliance='NvSP' and s.metric in ('vs','donations')
   and s.period_start<=today and (expanded or s.period_start>=date_trunc('week',today::timestamp)::date-42)
   and ((s.period_type='week' and extract(isodow from s.period_start)=1)
    or (s.period_type='day' and (s.metric='donations' or extract(isodow from s.period_start)<=6)))
   and (b.state='approved' or b.state='pending_review' and b.notes->>'autoScoreSync'='1')
  order by s.metric,s.period_type,s.period_start,s.published_at desc,s.id desc
 ), totals as (
  select monday,metric,coalesce(max(score) filter(where period_type='week'),sum(score) filter(where period_type='day')) as points,
   case when metric='vs' then 6 else 7 end as days,bool_or(period_type='week') as submitted,count(*) as readings
  from latest where score>=0 group by monday,metric
 ), per_week as (
  select monday,jsonb_object_agg(metric,jsonb_build_object('score',points,
   'partial',today<monday+days or (not submitted and readings<days))) amounts from totals group by monday
 )
 select coalesce(jsonb_agg(jsonb_build_object('week',monday)||amounts order by monday desc),'[]'::jsonb) from per_week
$$;

-- Keep the established previous-week boundary, storms and Meteorite entries.
create or replace function nova_evidence_private.passport_briefing(today date,viewer_account uuid,viewer_email text)
returns jsonb language sql stable security invoker set search_path='' as $$
 with summary as materialized (select nova_evidence_private.passport_weekly(today) as home),
 viewer as (
  select player_key from nova_evidence_private.member_links
   where viewer_account is not null and account_id=viewer_account and active
  union select player_key from nova_evidence_private.admin_identities
   where viewer_account is null and email=lower(viewer_email)
 ), personal as (
  select m.metric,m.score from summary
  cross join lateral nova_evidence_private.train_previous_scores((home->>'week')::date+7) s
  cross join lateral (values ('vs',s.vs),('donations',s.donations)) m(metric,score)
  where s.player_key=(select min(player_key) from viewer having count(*)=1) and m.score>=0
 )
 select home || jsonb_build_object('personal',coalesce((select jsonb_object_agg(metric,jsonb_build_object('score',score)) from personal),'{}'),
  'vs',(select coalesce(jsonb_agg(jsonb_build_object('name',r->'name','score',r->'score') order by i),'[]')
   from jsonb_array_elements(home->'vs') with ordinality t(r,i)),
  'donations',(select coalesce(jsonb_agg(jsonb_build_object('name',r->'name','score',r->'score') order by i),'[]')
   from jsonb_array_elements(home->'donations') with ordinality t(r,i))) from summary
$$;

-- Do not compute daily target alerts or annotate member reports with strategy.
create or replace function nova_evidence_private.passport_performance(account uuid,staff text,expanded boolean)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare k text; uid text; today date:=(now() at time zone 'Etc/GMT+2')::date;
 w date:=date_trunc('week',today::timestamp)::date; response jsonb; checked timestamptz;
begin
 select min(player_key) into k from (
  select player_key from nova_evidence_private.member_links where account is not null and account_id=account and active
  union select player_key from nova_evidence_private.admin_identities where account is null and email=lower(staff)
 ) who having count(*)=1;
 if k is not null then
  select nullif(p.payload->>'sourceUid','') into uid from transfer_private.portal_records p
  where p.kind='players' and p.key=k and nova_evidence_private.is_current_nvsp(p.payload)
   and not exists(select from transfer_private.portal_records p2 where p2.kind='players' and p2.key<>k
    and p2.payload->>'sourceUid'=p.payload->>'sourceUid' and coalesce(p2.payload->>'deleted','false')<>'true'
     and coalesce(p2.payload->>'status','')<>'deleted' and nullif(p2.payload->>'mergedInto','') is null);
  select greatest((select reviewed_at from nova_evidence_private.passport_reviews where player_key=k),
   (select max(saved_at) from nova_evidence_private.member_intake_history where player_key=k and actor like 'member:%')) into checked;
 end if;
 response:=jsonb_build_object('reviewDue',k is not null and (checked is null or checked<=now()-interval '30 days'),
  'reviewedAt',checked,'today',today,
  'trains',nova_evidence_private.passport_my_trains(k,uid,today,expanded));
 response:=response||jsonb_build_object('settings',(select settings-'hold'-'topVS'-'topDonations' from nova_evidence_private.portal_reminders where singleton));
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
 -- passport-dashboard-v1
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
 return response;
end
$$;

-- Award copy has also carried daily target calculations. Redact before the gift
-- attribution is built. Leave non-score reasons and train assignments intact.
create or replace function nova_evidence_private.train_member_rows(rows_in jsonb)
returns jsonb language sql immutable security invoker set search_path='' as $$
 with cleaned as (
  select i,case when row_data->>'selectionSource' in ('previous-week-vs','previous-week-donations')
    or concat_ws(' ',row_data->>'award',row_data->>'reason') ~* '\m(VS|donations?|save week|hard save)\M'
   then (row_data-'translations'-'selectionSource'-'award'-'reason') ||
    case when row_data->>'selectionSource'='previous-week-donations' or concat_ws(' ',row_data->>'award',row_data->>'reason') ~* '\mdonations?\M'
     then '{"award":"Top Donations","reason":"Alliance donations"}'::jsonb
     else '{"award":"Top VS Score","reason":"VS performance"}'::jsonb end
   else row_data end r
  from jsonb_array_elements(rows_in) with ordinality t(row_data,i)
 )
 select coalesce(jsonb_agg(case when nullif(r->>'giftPlayerKey','') is null then r
  else (r-'giftPlayerKey'-'giftName')||jsonb_build_object(
   'playerKey',r->>'giftPlayerKey','name',r->>'giftName','giftedByName',r->>'name',
   'reason',concat_ws(' · ','Gift from '||(r->>'name'),nullif(r->>'reason',''))) end order by i),'[]')
 from cleaned
$$;

-- Replace only the no-view member query in the existing authenticated dispatcher.
-- Preserve its access checks, staff handoff, grants and all leadership branches.
do $legacy$
declare src text:=pg_get_functiondef('nova_evidence_private.nova_score_store_before_bonus(text,jsonb)'::regprocedure);
 a int:=strpos(src,$tag$select jsonb_build_object('alliance','NvSP','periods',coalesce(jsonb_agg(period_row$tag$);
 b int:=strpos(src,$tag$limit 160) periods;$tag$);
begin
 if a=0 or b<=a then raise exception 'Missing member period query';end if;
 src:=left(src,a-1)||$replacement$
  select jsonb_build_object('alliance','NvSP','periods',coalesce(jsonb_agg(entry order by d desc,metric),'[]'::jsonb))
  into result from (
   select report->>'day' d,metric,jsonb_build_object('periodType','week','periodStart',report->>'day','metric',metric,
    'rows',jsonb_agg(jsonb_build_object('name',person->'name','score',person->metric)
     order by (person->>metric)::numeric desc,person->>'name')) entry
   from jsonb_array_elements(nova_evidence_private.passport_scoreboards(null,current_date)) report
   cross join lateral jsonb_array_elements(report->'rows') person
   cross join (values ('vs'),('donations')) kinds(metric)
   where (report->>'day')::date>=current_date-interval '370 days' and person->>metric is not null
   group by report->>'day',metric
  ) member_weeks;
 $replacement$||substr(src,b+length('limit 160) periods;'));
 execute src;
end $legacy$;
commit;
