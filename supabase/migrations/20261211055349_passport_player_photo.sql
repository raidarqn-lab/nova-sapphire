-- Add the existing roster photo to the authenticated Passport response.
-- Preserve the current function, access checks, and grants; no records change.
do $migration$
declare
 definition text := pg_get_functiondef('nova_evidence_private.member_intake_action(text,jsonb)'::regprocedure);
 old_fragment text := $old$'playerName',p->>'name','preferredLanguage',p->>'preferredLanguage','current',p->'memberIntake'$old$;
 new_fragment text := $new$'playerName',p->>'name','avatarUrl',p->>'avatarUrl','preferredLanguage',p->>'preferredLanguage','current',p->'memberIntake'$new$;
begin
 if strpos(definition,new_fragment)>0 then return;end if;
 if (length(definition)-length(replace(definition,old_fragment,'')))/length(old_fragment)<>1 then
  raise exception 'Passport response changed; review photo migration before applying';
 end if;
 execute replace(definition,old_fragment,new_fragment);
end $migration$;
