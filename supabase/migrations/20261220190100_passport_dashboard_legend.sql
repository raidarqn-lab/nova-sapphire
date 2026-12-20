-- Update only the existing admin legend. Ship descriptions without player,
-- message, mailbox or roster data. Do not replace newer reviewed mappings.
begin;
set local lock_timeout='3s';
do $legend$
declare
 old_data jsonb;
 updated jsonb;
 mapped jsonb;
 added jsonb;
 target text:='nova_evidence_private.event_standings.';
 evidence text:='Nova Scout · mail_reports.py 67–132 and 202–240 · 20261220074118_nova_scout_mail_reports.sql 72–135';
 tracker text:='NOVA Tracker export · 20261215230000_tool_event_auto_import.sql 18–33 and 73–99';
begin
 select payload into strict old_data from nova_evidence_private.lw_field_legend where singleton for update;
 if jsonb_typeof(old_data->'fields') is distinct from 'array' or jsonb_typeof(old_data->'meta') is distinct from 'object'
  then raise exception 'Review the private LW Fields Legend format';end if;
 with mappings(path,scout,storage,notes) as (values
  ('ranks[].score','rows[].score','rows[].score',
   'Player points in Desert Storm (109) or Canyon Storm (181). A Canyon result must equal battle, cooperation and tactics points combined.'),
  ('ranks[].battleScore','rows[].battle','rows[].battle',
   'Canyon Storm (181) battle points. These points are included in the player score.'),
  ('ranks[].cooperationScore','rows[].cooperation','rows[].cooperation',
   'Canyon Storm (181) cooperation points. These points are included in the player score.'),
  ('ranks[].tacticsScore','rows[].tactics','rows[].tactics',
   'Canyon Storm (181) tactics points. These points are included in the player score.'),
  ('alliances[].score','meta.home / meta.away','meta.home / meta.away',
   'Desert Storm (109) alliance points. The importer checks NvSP on server 1616 against its alliance ID. That row is home and the other row is away.'),
  ('result','meta.won','meta.won',
   'Desert Storm (109) outcome for NvSP. The importer converts 1 to true and 0 to false.'),
  ('role','meta.role','meta.role',
   'Canyon Storm (181) side for NvSP. The importer checks the alliance role before assigning the two totals. Role 1 selects landlord and role 2 selects farmer.'),
  ('landlord.score','meta.home / meta.away','meta.home / meta.away',
   'Canyon Storm (181) alliance points. This side is home for role 1 and away for role 2.'),
  ('farmer.score','meta.home / meta.away','meta.home / meta.away',
   'Canyon Storm (181) alliance points. This side is home for role 2 and away for role 1.'),
  ('isWin','meta.won','meta.won',
   'Canyon Storm (181) outcome for NvSP. The importer verifies this flag against the alliance side selected by role.'),
  ('rankList[].score','rows[].score','rows[].score',
   'Meteorite Iron War (167) mail lists player points for the highest-ranked match. Use the separate round standings for full player and alliance results.'),
  ('rankList[].mvp','rows[].mvp','rows[].mvp (167) / nova_evidence_private.event_mail_rows.mvp (115)',
   'The validated MVP flag is 1 for yes and 0 for no. Meteorite (167) and Alliance Exercise (115) use different storage tables.')
 )
 select jsonb_agg(case when m.path is null then entry else entry||jsonb_build_object(
   'scout',m.scout,'storage',target||m.storage,'route','Supabase','source','Scout reader','confidence','Verified',
   'notes',concat_ws(' ',nullif(entry->>'notes',''),m.notes),
   'reference',concat_ws(' • ',nullif(entry->>'reference',''),evidence)) end order by position)
 into mapped from jsonb_array_elements(old_data->'fields') with ordinality f(entry,position)
 left join mappings m on entry->>'path'='MailData.contents.obj.'||m.path and entry->>'area'='Event reports'
  and entry->>'route'='Config only' and coalesce(entry->>'storage','')='' and coalesce(entry->>'scout','')='';
 if mapped is null then raise exception 'Load the private LW Fields Legend before applying this update';end if;
 -- These are verified Tracker export paths. They cannot establish the names
 -- of game protocol fields. Keep them separate from the Scout mail reader.
 with code_fields(context,field,meaning,datatype,storage,notes) as (values
  ('context','boss_code','Code Boss ranking number','text or integer','meta.code',
   'The export kind selects 39, 64 or 87. An optional boss_code must agree. A newer server list replaces the earlier one for that code and server day.'),
  ('context','server_id','Ranking server','text or integer','',
   'When supplied, the NOVA Tracker import requires server 1616. The stored result has no separate server column.'),
  ('records[]','alliance_tag','Alliance in the server ranking','text','rows[].tag',
   'The importer retains NvSP rows only. The recorded positions still refer to the full server ranking.'),
  ('records[]','uid','Ranked player ID','decimal digits','rows[].uid',
   'The member report requires exactly one matching row. It never identifies a player by name.'),
  ('records[]','score','Personal Code Boss damage','whole points','rows[].score',
   'A ranking is one observation. Never add these points to a separate personal mail result.'),
  ('records[]','rank','Player placement on the server','integer','rows[].rank',
   'Preserve the recorded server position. A missing, zero or duplicated place cannot establish first place for the member.')
 )
 select coalesce(jsonb_agg(jsonb_build_object(
    'area','Code Boss','context','NOVA Tracker export · '||c.context,
    'field',c.field,'path',c.context||'.'||c.field,'meaning',c.meaning,'datatype',c.datatype,
    'source','NOVA Tracker export','scout','','confidence','Verified','reference',tracker,'notes',c.notes,
    'route',case when c.storage='' then 'Check only' else 'Supabase' end,
    'storage',case when c.storage='' then '' else target||c.storage end,
    'occurrences','Importer contract','keywords','Code Boss 39 64 87') order by c.context,c.field),'[]')
 into added from code_fields c where not exists(select from jsonb_array_elements(mapped) x
  where x->>'area'='Code Boss' and x->>'path'=c.context||'.'||c.field);
 mapped:=mapped||added;
 if mapped=old_data->'fields' then return;end if;
 updated:=jsonb_set(old_data,'{fields}',mapped);
 updated:=jsonb_set(updated,'{meta}',(updated->'meta')||jsonb_build_object(
  'unique',(select count(distinct entry->>'field') from jsonb_array_elements(mapped) entry),
  'contexts',jsonb_array_length(mapped),
  'routes',(select jsonb_object_agg(label,n) from (select entry->>'route' label,count(*) n
     from jsonb_array_elements(mapped) entry where entry->>'route' is not null group by 1) counts),
  'confidence',(select jsonb_object_agg(label,n) from (select entry->>'confidence' label,count(*) n
     from jsonb_array_elements(mapped) entry where entry->>'confidence' is not null group by 1) counts)));
 update nova_evidence_private.lw_field_legend set payload=updated,updated_at=clock_timestamp() where singleton;
end $legend$;
commit;
