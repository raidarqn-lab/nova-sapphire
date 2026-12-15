-- Hold reminders require two distinct over-cap days. Keep the first two when more arrive.
-- Refuse to replace an unreviewed version of this function.
begin;
do $check$
declare digest text;
begin
 select md5(prosrc) into strict digest from pg_proc where oid='nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure;
 if digest not in ('a1952124de3d20a56b049c09eea7d7df','866a84c95abc97181a51a5fe9e01c255') then
  raise exception 'The deployed passport_performance(uuid,text,boolean) has changed. Review it before replacing it.';
 end if;
end $check$;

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
   ), eligible_days as (
    select period_start,score,
     lag(period_start) over by_day as first_day,lag(score) over by_day as first_score
    from readings where score>14000000 and nova_evidence_private.score_in_service(k,period_start,'vs',score)
    window by_day as (order by period_start)
   )
   select jsonb_build_object('day',period_start,'score',score,'cap',14000000,
     'firstDay',first_day,'firstScore',first_score) into overage
   from eligible_days order by period_start limit 1 offset 1;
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

commit;
