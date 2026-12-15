-- Suppress only the VS congratulations. The board can show the previous week,
-- including on the first morning after a Hold. Do not change the admin setting.
begin;
create or replace function nova_evidence_private.passport_reminder_policy(briefing jsonb)
returns jsonb language sql stable security invoker set search_path='' as $$
 select case when exists (
  select from nova_evidence_private.duel_week_strategy s
  where s.mode='hold' and s.week in (
   date_trunc('week',(briefing#>>'{performance,today}')::date::timestamp)::date,
   (briefing->>'week')::date
  )
 ) then jsonb_set(briefing,'{performance,settings,topVS}','false'::jsonb)
 else briefing end
$$;
revoke all on function nova_evidence_private.passport_reminder_policy(jsonb) from public,anon,authenticated;

-- Apply after the existing member check in both Home response paths.
do $patch$
declare
 src text:=pg_get_functiondef('nova_evidence_private.nova_score_store_before_bonus(text,jsonb)'::regprocedure);
 part text:=$old$nova_evidence_private.passport_briefing(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date,(args->>'accountId')::uuid,args->>'staffEmail') || jsonb_build_object('performance',
  nova_evidence_private.passport_performance((args->>'accountId')::uuid,args->>'staffEmail',args->>'staffEmail' is not null))$old$;
 wrap text:='nova_evidence_private.passport_reminder_policy(';
begin
 if strpos(src,wrap)>0 then return;end if;
 if array_length(string_to_array(src,part),1)<>3 then raise exception 'Unexpected Passport Home response';end if;
 execute replace(src,part,wrap||part||')');
end $patch$;
commit;
