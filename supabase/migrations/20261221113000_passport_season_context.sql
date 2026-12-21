-- The caller resolves the current member and unique UID. Do not include the
-- imported roster, profile, internal identifiers or reviewer's evidence.
create or replace function nova_evidence_private.passport_season_context(k text, member_uid text)
returns jsonb language sql stable strict security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
  'season',s.season,'date',s.roster_date,'scores',(
   select jsonb_object_agg(a.key,a.value)
   from jsonb_each(s.scores) a
   where a.key in ('mutualAssistance','conquest','defeat','cleanUp')
    and jsonb_typeof(a.value)='number' and a.value::text ~ '^[0-9]{1,16}$'
  )) order by s.season desc),'[]'::jsonb)
 from (select season,roster_date,scores from nova_evidence_private.season_contributions
       where alliance='NvSP' and player_key=k and uid=member_uid
        and roster_date<=(now() at time zone 'Etc/GMT+2')::date
       order by season desc limit 12) s;
$$;
revoke all on function nova_evidence_private.passport_season_context(text,text) from public, anon, authenticated, service_role;
