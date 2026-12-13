-- New display-only data alongside the legacy NvSP weekly summaries. Use the
-- latest imported event independently of the weekly VS and donation rollover.
create or replace function nova_evidence_private.passport_meteorite(viewer_account uuid, viewer_email text)
returns jsonb language sql stable security invoker set search_path='' as $$
 with viewer as (
  select player_key from nova_evidence_private.member_links
   where viewer_account is not null and account_id=viewer_account and active
  union
  select player_key from nova_evidence_private.admin_identities
   where viewer_account is null and email=lower(viewer_email)
 ), event_rows as (
  select event_day,round_no,board,place,tag,label,score,server,player_key
  from nova_evidence_private.meteorite_results
  where event_day=(select max(event_day) from nova_evidence_private.meteorite_results)
   and board in ('alliance','player') and round_no in (1,2) and place>0
 ), tags as (
  -- Alliance screenshots do not always include a server. Only carry across
  -- unambiguous associations from the same event, including the other round.
  select tag,
   case when count(distinct nullif(server,''))=1 then max(nullif(server,'')) end as server,
   case when count(distinct nullif(server,''))<=1 and count(distinct label) filter(where board='alliance')=1
        then max(label) filter(where board='alliance') end as alliance
  from event_rows where nullif(tag,'') is not null group by tag
 )
 select coalesce(jsonb_agg(jsonb_build_object(
  'date',r.event_day,'round',r.round_no,'board',r.board,'rank',r.place,
  'name',r.label,'tag',r.tag,'score',r.score,'server',coalesce(nullif(r.server,''),t.server),
  'alliance',case when r.board='alliance' then r.label else t.alliance end,
  'mine',r.board='player' and exists(select 1 from viewer where player_key=r.player_key)
 ) order by r.round_no,r.board,r.place,r.label),'[]'::jsonb)
 from event_rows r left join tags t on t.tag=r.tag
$$;
revoke all on function nova_evidence_private.passport_meteorite(uuid,text) from public,anon,authenticated;

-- Both the member response and leader handoff execute after the existing
-- access check. The gateway supplies the account or staff identity.
do $migration$
declare
 definition text:=pg_get_functiondef('nova_evidence_private.nova_score_store_before_bonus(text,jsonb)'::regprocedure);
 guard text:=$gate$if not member_ok then raise exception 'Access denied';end if;$gate$;
 original text:=$old$nova_evidence_private.passport_weekly(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date)$old$;
 extended text:='('||original||$new$ || jsonb_build_object('meteoriteStandings',
    nova_evidence_private.passport_meteorite((args->>'accountId')::uuid,args->>'staffEmail')))$new$;
begin
 if strpos(definition,extended)>0 then return;end if;
 if strpos(definition,guard)=0 or strpos(definition,guard)>=strpos(definition,original)
    or array_length(string_to_array(definition,original),1)<>3
    or strpos(definition,'''meteoriteStandings''')>0 then
  raise exception 'Unexpected Passport leaderboard access or summary. Review before applying.';
 end if;
 execute replace(definition,original,extended);
end $migration$;
