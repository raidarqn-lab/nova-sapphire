-- Timetable Monday departs on server Tuesday. Passenger timestamps are actuals.
do $patch$
declare f regprocedure; src text;
begin
 foreach f in array array[
 'nova_evidence_private.passport_dashboard_trains(text,text,date)'::regprocedure,
 'nova_evidence_private.passport_my_trains(text,text,date,boolean)'::regprocedure
 ] loop
  src:=pg_get_functiondef(f);
  if strpos(src,'week+1+i/2 as day')>0 then continue; end if;
  if strpos(src,'week+i/2 as day')=0 or strpos(src,'train_effective(t.published,t.week,today)')=0 then
   raise exception 'Review train timestamps in %',f;
  end if;
  src:=replace(src,'week+i/2 as day','week+1+i/2 as day');
  src:=replace(src,'train_effective(t.published,t.week,today)','train_effective(t.published,t.week,today-1)');
  execute replace(src,'week between today-7 and today+7','week between today-8 and today+6');
 end loop;
end $patch$;
