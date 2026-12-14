-- Keep the published top five unchanged. Rank the viewer against the same
-- roster and score period, even when Sunday falls forward to this week.
create or replace function nova_evidence_private.passport_briefing(today date, viewer_account uuid, viewer_email text)
returns jsonb language sql stable security invoker set search_path='' as $$
 with summary as materialized (
  select nova_evidence_private.passport_weekly(today) as home
 ), viewer as (
  select player_key from nova_evidence_private.member_links
   where viewer_account is not null and account_id=viewer_account and active
  union
  select player_key from nova_evidence_private.admin_identities
   where viewer_account is null and email=lower(viewer_email)
 ), ranked as (
  select s.player_key,m.metric,m.score,rank() over(partition by m.metric order by m.score desc) as place
  from summary
  cross join lateral nova_evidence_private.train_previous_scores((home->>'week')::date+7) s
  join transfer_private.portal_records p on p.kind='players' and p.key=s.player_key
  cross join lateral (values ('vs',s.vs),('donations',s.donations)) m(metric,score)
  where m.score>0 and nullif(p.payload->>'name','') is not null
 )
 select home || jsonb_build_object('personal',coalesce((
  select jsonb_object_agg(metric,jsonb_build_object('rank',place,'score',score))
  from ranked where player_key=(select min(player_key) from viewer having count(*)=1)
 ),'{}'::jsonb)) from summary
$$;
revoke all on function nova_evidence_private.passport_briefing(date,uuid,text) from public,anon,authenticated;

-- Preserve the session gate, existing Meteorite results and both handoff paths.
do $migration$
declare
 definition text:=pg_get_functiondef('nova_evidence_private.nova_score_store_before_bonus(text,jsonb)'::regprocedure);
 guard text:=$gate$if not member_ok then raise exception 'Access denied';end if;$gate$;
 original text:=$old$nova_evidence_private.passport_weekly(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date)$old$;
 replacement text:=$new$nova_evidence_private.passport_briefing(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date,(args->>'accountId')::uuid,args->>'staffEmail')$new$;
begin
 if strpos(definition,replacement)>0 then return;end if;
 if strpos(definition,guard)=0 or strpos(definition,guard)>=strpos(definition,original)
    or array_length(string_to_array(definition,original),1)<>3
    or strpos(definition,'''meteoriteStandings''')=0 then
  raise exception 'Unexpected Passport leaderboard definition. Review the current access gate and result shape.';
 end if;
 execute replace(definition,original,replacement);
end $migration$;
