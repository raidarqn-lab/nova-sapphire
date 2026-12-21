-- The live dispatcher also declares d as a review draft. Qualify output
-- columns to resolve the legacy member branch under variable_conflict=error.
begin;
set local lock_timeout='2s';
set local statement_timeout='10s';
do $repair$
declare
 fn regprocedure:='nova_evidence_private.nova_score_store_before_bonus(text,jsonb)'::regprocedure;
 src text:=pg_get_functiondef(fn);
 old_order text:='jsonb_agg(entry order by d desc,metric)';
 new_order text:='jsonb_agg(member_weeks.entry order by member_weeks.d desc,member_weeks.metric)';
begin
 if strpos(src,new_order)>0 then return;end if;
 if (select md5(prosrc) from pg_proc where oid=fn) is distinct from 'a73061d76b256ba1a37f0aa4a6becc2a'
    or array_length(string_to_array(src,old_order),1)<>2 or strpos(src,') member_weeks;')=0 then
  raise exception 'Review score dispatcher before repairing member weeks';
 end if;
 execute replace(src,old_order,new_order);
end $repair$;
commit;
