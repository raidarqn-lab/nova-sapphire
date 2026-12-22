-- Project only the verified player's selected plan, inside private progress.
begin;
set local lock_timeout='3s';
do $patch$
declare src text:=pg_get_functiondef('nova_evidence_private.passport_private_progress(text,date,date)'::regprocedure);
 pair text[];
begin
 if strpos(src,'-- private-vs-bounds')>0 then return;end if;
 foreach pair slice 1 in array array[
 [$a$-- private notes, minimums, Win limits or fallback/default caps are projected.$a$,$a$-- private-vs-bounds: no notes or unselected plans are projected.$a$],
 [$a$case when mode='hold' then limits->'hold' end caps$a$,$a$limits->mode caps$a$],
 [$a$mode in ('hold','win')$a$,$a$mode in ('hold','win','conserve') and limits ? mode$a$],
 [$a$p.monday,jsonb_build_object('days',$a$,$a$p.monday,jsonb_build_object('mode',p.mode,'days',$a$],
 [$a$'score',s.score,'max',p.caps$a$,$a$'score',s.score,'complete',p.monday+i<today,'min',p.caps->i->'min','max',p.caps$a$],
 [$a$where p.mode='hold' group by p.monday$a$,$a$group by p.monday,p.mode$a$]
 ] loop
  if array_length(string_to_array(src,pair[1]),1)<>2 then raise exception 'Review private progress projection %',pair[1];end if;
  src:=replace(src,pair[1],pair[2]);
 end loop;
 execute src;
end $patch$;
commit;
