-- Extend the existing authenticated get/save result. Keep the membership
-- check, partner selection rules, locking, audit trail and grants intact.
do $migration$
declare
 definition text := pg_get_functiondef('nova_evidence_private.win_win_action(text,jsonb)'::regprocedure);
 gate text := $gate$if player is null or not exists(select 1 from transfer_private.portal_records where kind='players' and key=player and nova_evidence_private.is_current_nvsp(payload)) then return '{"error":"not_member"}';end if;$gate$;
 original text := $old$return jsonb_build_object('pair',result,'candidates',candidates,$old$;
 extended text := original || $new$
  'matches',(
   select coalesce(jsonb_agg(jsonb_build_object(
    'engineer',eng.payload->>'name','leader',wl.payload->>'name',
    'mine',player in (q.engineer_key,q.war_leader_key)
   ) order by q.id),'[]'::jsonb)
   from nova_evidence_private.win_win_pairs q
   join transfer_private.portal_records eng on eng.kind='players' and eng.key=q.engineer_key
   join transfer_private.portal_records wl on wl.kind='players' and wl.key=q.war_leader_key
   where q.ended_at is null
    and nova_evidence_private.is_current_nvsp(eng.payload)
    and nova_evidence_private.is_current_nvsp(wl.payload)
  ),$new$;
begin
 if strpos(definition,extended)>0 then return;end if;
 if strpos(definition,gate)=0 or strpos(definition,gate)>=strpos(definition,original)
    or array_length(string_to_array(definition,original),1)<>2 or strpos(definition,'''matches''')>0 then
  raise exception 'Unexpected Win Win response or membership check. Review before applying.';
 end if;
 execute replace(definition,original,extended);
end $migration$;
