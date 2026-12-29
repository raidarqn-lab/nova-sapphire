// Offline PostgreSQL regression. Set PGLITE_MODULE to an installed PGlite entry.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
const sql=name=>readFileSync(new URL('../supabase/migrations/'+name+'.sql',import.meta.url),'utf8');
try {
 await db.exec(`
 create schema nova_evidence_private;
 set search_path=nova_evidence_private;
 create table train_weeks(week date,published jsonb);
 create table passenger_trips(train_id text,sent_at timestamptz,rider_count int);
 create table passenger_rides(train_id text,player_uid text,carriage int);
 create function train_effective(doc jsonb,w date,d date) returns jsonb language sql as $$select doc$$;
 insert into train_weeks values(current_date-9,'{"rows":[
  {"day":0,"slot":2,"departureIndex":0,"departureTime":"23:55","name":"Pine","playerKey":"p","vipPlayerKey":"v","vipName":"Birch","status":"completed"},
  {"day":0,"slot":1,"departureIndex":1,"departureTime":"24:00","name":"Pine","playerKey":"p","status":"completed"}]}'),
  (current_date,'{"rows":[{"day":0,"slot":1,"departureTime":"01:45","name":"Pine","playerKey":"p"}]}');
 `);
 for(const [file,fn] of [['20261220190000_passport_dashboard','passport_dashboard_trains'],['20261215110000_passport_events','passport_my_trains']]){
  const src=sql(file),start=src.indexOf('create or replace function nova_evidence_private.'+fn+'(');
  assert.ok(start>=0);
  await db.exec(src.slice(start,src.indexOf('$$;',start)+3));
 }
 await db.exec(sql('20261222090800_passport_train_departures'));
 for(let retry=0;retry<2;retry++){
  await db.exec(sql('20261228211000_passport_train_times'));
  const [{log,own,expected}]=(await db.query(`select passport_dashboard_trains('p','u',current_date)->'trainLog' log,
   passport_my_trains('p','u',current_date,true) own,(current_date+1)::text expected`)).rows;
  assert.equal(log[0].date,expected);
  assert.deepEqual(own.map(r=>r.time),['01:45','23:55','06:00']);
  assert.deepEqual(log.filter(r=>r.mine),log.filter(r=>r.role==='conductor'));
  assert.equal(log.find(r=>r.role==='vip').time,'23:55');
  assert.deepEqual(log.filter(r=>r.mine).map(r=>r.time),own.map(r=>r.time));
 }
 console.log('Published, personal and VIP times match before and after migration retry.');
} finally {await db.close();}
