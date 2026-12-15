-- Stable opaque comparison references and the saved VS plan; no new public RPC.
begin;
do $patch$
declare src text; old text; replacement text;
begin
 src:=pg_get_functiondef('nova_evidence_private.passport_scoreboards(text,date)'::regprocedure);
 if strpos(src,$ref$'ref'$ref$)=0 then
  old:=$old$jsonb_build_object('name',label,'score',score,'rank',place,$old$;
  replacement:=$new$jsonb_build_object('ref',md5('passport-score:'||player_key),'eligible',nova_evidence_private.score_in_service(player_key,d,metric,score::bigint),'name',label,'score',score,'rank',place,$new$;
  if array_length(string_to_array(src,old),1)<>2 then raise exception 'Review scoreboard projection';end if;
  execute replace(src,old,replacement);
 end if;
 src:=pg_get_functiondef('nova_evidence_private.passport_event_boards(text,text,date)'::regprocedure);
 if strpos(src,$ref$'ref'$ref$)=0 then
  if strpos(src,$old$'name',r.player_name,$old$)=0 or strpos(src,$old$'name',r->>'name',$old$)=0 or strpos(src,$old$'name',label,$old$)=0 then raise exception 'Review event projections';end if;
  src:=replace(src,$old$'name',r.player_name,$old$,$new$'ref',case when nullif(r.player_uid,'') is not null then md5('passport-event:'||r.player_uid) end,'name',r.player_name,$new$);
  src:=replace(src,$old$'name',r->>'name',$old$,$new$'ref',case when nullif(r->>'uid','') is not null then md5('passport-event:'||(r->>'uid')) end,'name',r->>'name',$new$);
  src:=replace(src,$old$'name',label,$old$,$new$'ref',case when nullif(player_key,'') is not null then md5('passport-meteor:'||player_key) end,'name',label,$new$);
  execute src;
 end if;
end $patch$;
create or replace function nova_evidence_private.passport_report_strategy(boards jsonb)
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(case when r->>'kind'='vs' then r||jsonb_build_object('strategy',jsonb_build_object(
 'mode',coalesce((select mode from nova_evidence_private.duel_week_strategy where week=date_trunc('week',(r->>'day')::date::timestamp)::date),'unset'),
 'target',7200000,'cap',14000000,'capDays',4)) else r end order by ord),'[]'::jsonb)
 from jsonb_array_elements(boards) with ordinality rows(r,ord)
$$;
revoke all on function nova_evidence_private.passport_report_strategy(jsonb) from public,anon,authenticated;
do $patch$
declare src text:=pg_get_functiondef('nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure);
 marker text:=' return response;';
begin
 if strpos(src,'-- passport-event-comparisons')>0 then return;end if;
 if array_length(string_to_array(src,marker),1)<>2 then raise exception 'Review passport response';end if;
 execute replace(src,marker,$new$ -- passport-event-comparisons
 if expanded then response:=jsonb_set(response,'{reports}',nova_evidence_private.passport_report_strategy(response->'reports'));end if;
 return response;$new$);
end $patch$;
commit;
