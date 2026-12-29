-- Keep the next-day calendar and actual passenger timestamps. Change only
-- the published assignment clock, preserving the existing access grants.
do $patch$
declare
 f regprocedure;
 src text;
 previous constant text := $old$case when i%2=0 then '00:00' else '06:00' end tm$old$;
 updated constant text := $new$case when r->>'departureTime' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
     then r->>'departureTime' when i%2=0 then '00:00' else '06:00' end tm$new$;
begin
 foreach f in array array[
  'nova_evidence_private.passport_dashboard_trains(text,text,date)'::regprocedure,
  'nova_evidence_private.passport_my_trains(text,text,date,boolean)'::regprocedure
 ] loop
  src:=pg_get_functiondef(f);
  if strpos(src,updated)>0 then continue; end if;
  if strpos(src,'week+1+i/2 as day,'||previous)=0 or
     strpos(src,'train_effective(t.published,t.week,today-1)')=0 then
   raise exception 'Review published timetable clock in %',f;
  end if;
  execute replace(src,previous,updated);
 end loop;
end $patch$;
