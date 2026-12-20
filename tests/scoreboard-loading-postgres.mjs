// Compare both private projections on the same synthetic records. No network.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
const sql=file=>readFileSync(new URL('../supabase/migrations/'+file+'.sql',import.meta.url),'utf8');
const baseline=sql('20261215110000_passport_events').match(/create or replace function nova_evidence_private\.passport_scoreboards[\s\S]*?\$\$;/)[0];
const projection=baseline.replace("jsonb_build_object('name',label", "jsonb_build_object('ref',md5('passport-score:'||player_key),'eligible',nova_evidence_private.score_in_service(player_key,d,metric,score::bigint),'name',label");
const update=sql('20261220234007_passport_scoreboard_loading');
try{
 await db.exec(`
 create role anon;create role authenticated;
 create schema nova_evidence_private;create schema transfer_private;
 set search_path=nova_evidence_private,public;
 create table transfer_private.portal_records(kind text,key text,payload jsonb,primary key(kind,key));
 create table published_scores(id int generated always as identity,batch_id text,player_key text,player_name text,
  metric text,period_type text,period_start date,score bigint,alliance text default 'NvSP',server text default '1616',published_at timestamptz default now());
 create table batches(id text primary key,state text,notes jsonb);
 insert into batches values('a','approved','{}'),('b','pending_review','{"autoScoreSync":"1"}'),('x','pending_review','{}');
 create table avr_service(player_key text,started date,ended date);
 ${readFileSync(new URL('./fixtures/scoreboard-functions.sql',import.meta.url),'utf8')}
 ${projection}
 ${projection.replace('passport_scoreboards(', 'original_scores(')}
 `);
 await db.exec(update);await db.exec(update);
 const check=async(day)=>{
  const times=[];
  for(const fn of ['original_scores','passport_scoreboards']){
   const start=performance.now();
   await db.query('create temp table '+fn+' as select '+fn+"('p1', $1::date) as value",[day]);
   times.push(Math.round(performance.now()-start));
  }
  // The old query left two metrics with the same day and scope unordered.
  // Compare each complete report, including the exact order of ranked rows.
  const [{same,total}]=(await db.query(`
   with a as (select jsonb_array_elements(value) x from original_scores),
        b as (select jsonb_array_elements(value) x from passport_scoreboards)
   select not exists((select x from a except all select x from b)
    union all (select x from b except all select x from a)) same,(select count(*)::int from b) total`)).rows;
  await db.exec('drop table original_scores,passport_scoreboards');
  assert.equal(same,true,day);
  console.log({day,total,beforeMs:times[0],afterMs:times[1]});
 };
 await check('2026-11-01');
 await db.exec(`
  insert into transfer_private.portal_records select 'players','p'||i,jsonb_build_object('name','Player '||i) from generate_series(1,100) i;
  insert into avr_service select 'p'||i,date '2026-12-12',null from generate_series(1,99) i;
  update avr_service set started=date '2026-12-15' where player_key='p1';
  update avr_service set ended=date '2026-12-17' where player_key='p2';
  insert into avr_service values('p2','2026-12-19',null);
  insert into published_scores(batch_id,player_key,player_name,metric,period_type,period_start,score)
   select 'a','p'||i,'Old '||i,metric,'day','2026-10-26'::date+d,1000*(i%11)+d
   from generate_series(1,100) i,generate_series(0,55) d, (values('vs'),('donations')) as m(metric)
   where i<>3 or d%7<>5;
  insert into published_scores(batch_id,player_key,player_name,metric,period_type,period_start,score) values
   ('a','p1','Old','vs','week','2026-12-14',77777),('b','p1','Old','vs','day','2026-12-15',0),
   ('x','p1','Old','vs','day','2026-12-15',999999),('a','p2','Old','donations','week','2026-12-14',12345),
   ('a','unknown','New','donations','week','2026-12-14',111),('a','p1','Old','vs','day','2026-12-22',13);
  analyze;
 `);
 await check('2026-10-27');await check('2026-12-20');
 assert.equal((await db.query("select has_function_privilege('anon','passport_scoreboards(text,date)','execute') ok")).rows[0].ok,false);
}finally{await db.close()}
