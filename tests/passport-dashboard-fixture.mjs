// Exercised after the original Passport events suite in its isolated PGlite DB.
// All identities, opponents, readings and dates below are synthetic.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const migration = name => readFileSync(new URL('../supabase/migrations/' + name, import.meta.url),'utf8');

export async function testDashboard({db,a,b,get,brief}) {
 await db.exec(`
  create role service_role;
  create schema nova_scout_private;
  create table nova_scout_private.profile_readings(uid text,server int,stats jsonb,observed_at timestamptz,received_at timestamptz,fingerprint text);
  create table nova_scout_private.player_stat_history(uid text,metric text,value bigint,observed_at timestamptz,received_at timestamptz,fingerprint text);
  create table vs_opponents(week date primary key,server int,tag text,roster jsonb);
  create table vs_daily_finals(game_date date,server text,alliance text,score bigint);
  alter table passenger_trips add column rider_count integer default 2;
  alter table meteorite_results add column server text;
  create table passport_lineups(mode text primary key,week_start date,version uuid default gen_random_uuid(),slots jsonb);
  -- A one-team, starter-only preview fixture with the Hub's published format.
  create function lineup_preview(e jsonb,players jsonb) returns jsonb language sql as $$
   select jsonb_build_array(jsonb_build_object('mode',e->>'mode','date',e->>'date','team','A','time','10:00',
    'finished',false,'published',true,'provisional',false,'signups',(
      select jsonb_agg(jsonb_build_object('name',players->uid->>'name','seat','starter') order by i)
      from jsonb_array_elements_text(e->'teams'->'A'->'start') with ordinality team(uid,i))))
  $$;
  create or replace function is_current_nvsp(jsonb) returns boolean language sql as $$ select $1->>'alliance'='NvSP' $$;
  update transfer_private.portal_records set payload=payload||'{"alliance":"NvSP"}';
  update transfer_private.portal_records set payload=payload||
    '{"power":123.456789,"gamePower":201,"profession":73,"hqLevel":31,"memberIntake":{"profession":"War Leader","private":"hidden"},
      "fieldSources":{"kills":{"observedAt":"invalid date"}},"kills":999}' where key='p';
  insert into nova_scout_private.profile_readings values
   ('100',1616,'{"power":1001,"giftLevel":17,"professionType":101,"likes":55}',now()-interval '2 day',now(),'a'),
   ('100',1616,'{"power":1000,"kills":0}',now()-interval '1 day',now(),'b'),
   ('100',1616,'{"giftLevel":88}',now()+interval '1 day',now(),'c'),
   ('100',27,'{"giftLevel":99}',now(),now(),'d'),
   ('200',1616,'{"power":990,"giftLevel":12,"professionType":101,"professionLevel":81,"hq":33}',now(),now(),'e');
  insert into nova_scout_private.player_stat_history values ('100','total_power',900,now()-interval '1 hour',now(),'f');
 `);
 const sql=migration('20261220190000_passport_dashboard.sql');
 await db.exec(sql);
 await db.exec(sql);
 const home=await brief();
 assert.deepEqual(home.profile,{name:'Oak',totalHeroPower:123456789,individualPower:900,professionLevel:73,
  profession:'War Leader',kills:0,hqLevel:31,giftLevel:17});
 const second=(await get(b)).performance;
 assert.deepEqual(second.profile,{name:'Oak',totalHeroPower:null,individualPower:990,professionLevel:81,
  profession:'Engineer',kills:null,hqLevel:33,giftLevel:12});
 assert(!home.reports && !home.trainLog && !home.trainRides && !home.meteoriteStandings);
 for (const verify of [testAccess,testWeekly,testEvents,testTrips,testLegend]) {
  await verify({db,a,b,get,brief});
 }
 const {testBossReports}=await import('./passport-bosses-fixture.mjs');
 await testBossReports({db,a,b,get,brief});
 console.log('Dashboard profiles, grants, VS finals, signups, releases, history, passenger privacy and legend passed.');
}

async function testAccess({db,a,b,get}) {
 await assert.rejects(get(undefined),/Access denied/);
 const rights = await db.query(`select proname from pg_proc
 where pronamespace='nova_evidence_private'::regnamespace
 and (proname like 'passport_dashboard_%' or proname='passport_capture_publication')
 and (prosecdef or has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute')
  or has_function_privilege('service_role',oid,'execute'))`);
 assert.deepEqual(rights.rows,[]);
 const unknown = (await get('00000000-0000-0000-0000-000000000003')).performance;
 assert(!unknown.profile && !unknown.trainLog && !unknown.weeks);
 await db.exec(`begin;
  insert into admin_identities values ('leader@example.invalid','p');
  update transfer_private.portal_records set payload=payload||
   '{"fieldSources":{"gamePower":{"observedAt":"2100-01-01T12:00:00Z"},"kills":{"observedAt":"2100-01-01T12:00:00Z"}}}' where key='p'`);
 const staff = (await db.query(`select nova_score_store_before_bonus('member-leaderboards',
  '{"staffEmail":"Leader@example.invalid","view":"passport-home","playerKey":"q"}') as response`)).rows[0].response.home.performance;
 assert.equal(staff.profile.individualPower,201);
 assert.equal(staff.profile.kills,999);
 assert.equal(staff.profile.giftLevel,17);
 assert(Array.isArray(staff.reports));
 await db.exec(`insert into member_links values ('${a}','q',true)`);
 assert.equal((await get(a)).performance.profile,undefined);
 await db.exec(`update member_links set active=false where account_id='${a}' and player_key='q';
  insert into transfer_private.portal_records values ('r','players','{"sourceUid":"100","alliance":"other"}')`);
 const ambiguous=(await get(a)).performance;
 assert.equal(ambiguous.profile.giftLevel,null);
 assert(!ambiguous.trainLog.some(r=>r.role==='passenger'));
 assert(!ambiguous.reports.some(r=>r.kind==='boss'));
 assert.equal((await get(b)).performance.profile.giftLevel,12);
 await db.exec(`update transfer_private.portal_records set payload=payload||'{"alliance":"other"}' where key='p'`);
 assert.equal((await get(a)).performance.profile,undefined);
 await db.exec('rollback');
}

async function testWeekly({db,a,b,get,brief}) {
 await db.exec(`begin;
  delete from published_scores;
  create temporary table dates as select date_trunc('week',now() at time zone 'Etc/GMT+2')::date-7 as w;
  insert into batches values ('reject','pending_review','{}'),('auto','pending_review','{"autoScoreSync":"1"}');
  insert into vs_opponents select w,77,'Opp','{"members":[{"name":"private opponent"}]}' from dates;
  insert into published_scores
  select id,batch,player,'private opponent',metric,period,w+delta,points,tag,server,now()
  from dates cross join (values
   (1,'a','p','vs','day',0,100,'NvSP','1616'),
   (2,'a','p','vs','day',0,10,'NvSP','1616'),
   (3,'a','p','vs','week',0,90,'NvSP','1616'),
   (4,'auto','q','vs','day',0,80,'NvSP','1616'),
   (5,'a','q','vs','day',1,10,'NvSP','1616'),
   (6,'a','q','vs','day',6,999,'NvSP','1616'),
   (7,'reject','p','vs','week',0,999,'NvSP','1616'),
   (8,'a','p','donations','week',0,0,'NvSP','1616'),
   (9,'a','q','donations','week',0,11,'NvSP','1616'),
   (10,'a','other','vs','day',0,20,'Opp','77'),
   (11,'a','other','vs','week',0,117,'Opp','77'),
   (12,'a','stranger','vs','week',0,101,'Opp','78'),
   (13,'a','stranger','vs','week',0,102,'opp','77'),
   (14,'a','stranger','vs','week',0,103,'Other','77'),
   (15,'a','p','vs','week',-21,71,'NvSP','1616'),
   (16,'a','p','vs','week',14,72,'NvSP','1616')
  ) x(id,batch,player,metric,period,delta,points,tag,server);
 `);
 const [week]=(await brief()).weeks;
 assert.equal((await brief()).weeks.length,1);
 assert.deepEqual(week.vs,{score:90,rank:1,total:180,count:2,partial:true});
 assert.deepEqual(week.donations,{score:0,rank:2,total:11,count:2,partial:false});
 assert.deepEqual(week.opponent,{server:'77',tag:'Opp',total:117,count:1,partial:false});
 assert.equal((await get(b)).performance.weeks[0].vs.rank,1);
 const weeks=(await get(a)).performance.weeks;
 assert.equal(weeks.length,2);
 assert.equal(weeks[1].vs.total,71);
 assert.equal(weeks[1].donations.total,null);
 assert.equal(weeks[1].opponent,null);
 assert.doesNotMatch(JSON.stringify(weeks),/private opponent|playerKey|uid/);
 await db.exec(`insert into vs_daily_finals
  select w+n,server,tag,score from dates cross join (values
   (0,'1616','NvSP',101),(0,'77','Opp',0),(0,'78','Opp',900),(1,'77','Opp',null)
  ) x(n,server,tag,score)`);
 const [adjusted]=(await get(a)).performance.weeks;
 assert.equal(adjusted.vs.total,111);
 assert.equal(adjusted.vs.score,90);
 assert.equal(adjusted.opponent.total,0);
 assert.equal(adjusted.opponent.partial,true);
 await db.exec('rollback');
}

async function testEvents({db,a,b,get,brief}) {
 await db.exec(`begin;
  create temporary table dates as select date_trunc('week',now() at time zone 'Etc/GMT+2')::date as w;
  insert into meteorite_results values
   (current_date-10,1,'player',1,'Same','Oak',70,'p','1616'),
   (current_date-10,1,'alliance',3,'Same','Older',500,null,''),
   (current_date-10,2,'player',2,'Same','Oak',35,'q','1616'),
   (current_date-3,1,'player',4,'Same','Oak',15,'q','25'),
   (current_date-3,2,'alliance',3,'Same','Recent',700,null,null),
   (current_date+4,2,'alliance',3,'Same','Future',900,null,null);
  insert into event_standings values
   ('mail-a','meteorite',current_date-10,now()-interval '10 days','{"rank":6,"total":190,"notes":"hidden"}',
    '[{"uid":"100","name":"Oak","score":75,"mvp":1,"tag":"NvSP","rank":2}]'),
   ('mail-b','desert',current_date-11,now()-interval '11 days','{"home":110,"away":95,"won":true}',
    '[{"uid":"100","name":"Oak","score":55,"tag":"NvSP","rank":1}]');
  update event_standings set meta='{"home":150,"away":200,"won":false,"notes":"hidden"}',
   rows=jsonb_set(rows,'{0}',(rows->0)||'{"battle":15,"cooperation":5,"tactics":10,"message":"hidden"}') where kind='canyon';
  update pvp_workspace set players=players||'{"300":{"name":"hidden"}}',events=jsonb_build_object('event1',
    jsonb_build_object('date',w+2,'mode','canyon','status','planning',
      'registrations','{"100":null,"300":"A"}'::jsonb,'teams','{"A":{"start":["200","100"]}}'::jsonb),
    'event2',jsonb_build_object('date',w+4,'mode','desert','status','locked',
      'registrations','{"100":"A"}'::jsonb,'absences','{"100":{"kind":"withdrew"}}'::jsonb))
  from dates;
 `);
 const x=(await get(a)).performance;
 assert.equal(x.storms.length,0);
 assert.equal(x.meteoriteStandings.length,5);
 assert.equal(x.meteoriteStandings.filter(r=>r.mine).length,1);
 assert.equal(x.meteoriteStandings.find(r=>r.mine).alliance,'Older');
 assert.equal(x.meteoriteStandings.find(r=>r.name==='Recent').server,'25');
 assert.equal(x.meteoriteStandings.find(r=>r.name==='Older').server,'1616');
 const canyon=x.reports.find(r=>r.kind==='canyon' && r.scope==='alliance');
 assert.deepEqual([canyon.home,canyon.away,canyon.won],[150,200,false]);
 assert.deepEqual([canyon.rows[0].battle,canyon.rows[0].cooperation,canyon.rows[0].tactics],[15,5,10]);
 const meteor=x.reports.find(r=>r.scope==='listed' && r.kind==='meteorite');
 assert.deepEqual([meteor.rank,meteor.total,meteor.rows[0].mvp],[6,190,true]);
 assert.equal(x.reports.find(r=>r.kind==='desert' && r.scope==='alliance').won,true);
 assert.deepEqual(x.signups.map(r=>r.mine),[true,false]);
 assert.deepEqual((await brief()).signups,x.signups);
 assert.doesNotMatch(JSON.stringify(x),/hidden|playerKey|owner_uid|sourceUid|"uid"|mail-a/);
 const publish=`insert into passport_lineups(mode,week_start,slots)
   select 'canyon',w,lineup_preview(events->'event1',players) from pvp_workspace,dates
   on conflict(mode) do update set version=excluded.version,slots=excluded.slots`;
 await db.exec(publish);
 assert.deepEqual((await brief()).storms[0].signups.map(x=>x.mine),[false,true]);
 assert.deepEqual((await get(b)).performance.storms[0].signups.map(x=>x.mine),[true,false]);
 await db.exec(`update pvp_workspace set events=jsonb_set(events,'{event1,teams,A,start}','["100","200"]')`);
 // Same display names, changed draft. Publication must remain stable.
 assert.deepEqual((await brief()).storms[0].signups.map(x=>x.mine),[false,true]);
 await db.exec(publish);
 assert.deepEqual((await brief()).storms[0].signups.map(x=>x.mine),[true,false]);
 const history=(await db.query(`select passport_dashboard_storms('100',w+7,true) history,
  passport_dashboard_storms('100',w+7,false) current from dates`)).rows[0];
 assert.equal(history.history.length,1);
 assert.equal(history.current.length,0);
 await db.exec('delete from passport_lineups');
 assert.equal((await get(a)).performance.storms.length,0);
 await db.exec('rollback');
}

async function testTrips({db,a,b,get}) {
 const calendar=migration("20261222090800_passport_train_departures.sql");
 await db.exec(calendar);await db.exec(calendar);
 await db.exec(`begin;
  delete from train_weeks;
  alter table train_weeks add column draft jsonb;
  insert into train_weeks values
   (current_date-10,'{"rows":[
    {"day":0,"slot":2,"departureIndex":2,"playerKey":"p","name":"hidden","status":"completed",
     "giftPlayerKey":"q","giftName":"Oak","vipPlayerKey":"p","vipName":"Oak","backupName":"hidden"},
    {"day":1,"slot":2,"playerKey":"p","name":"hidden","status":"completed","attendanceSource":"week-end assumption"},
    {"day":2,"slot":2,"playerKey":"p","name":"hidden","status":"scheduled"},
    {"day":3,"slot":1,"playerKey":"p","name":"hidden","status":"absent"}]}',null),
   (current_date+1,'{"rows":[{"day":1,"slot":2,"name":"Oak","playerKey":"p","status":"scheduled"}]}',
    '{"rows":[{"playerKey":"p","name":"hidden"}]}');
  insert into passenger_trips values ('z',now()-interval '10 days',1),('future',now()+interval '1 hour',99);
  insert into passenger_rides values ('t','200',4),('z','200',1),('future','100',3);
 `);
 const x=(await get(a)).performance, y=(await get(b)).performance;
 assert.equal(x.trainLog.length,4);
 assert.equal(x.trainLog.find(r=>r.role==="vip").date,(await db.query("select (current_date-8)::text as d")).rows[0].d);
 assert.equal(x.trainLog.find(r=>r.role==='conductor'&&!r.upcoming).mine,false);
 assert.equal(x.trainLog.find(r=>r.role==='vip').mine,true);
 assert.equal(x.trainLog.find(r=>r.role==='vip').time,'00:00');
 assert.equal(x.trainLog.find(r=>r.role==='vip').trainType,'rotation');
 assert.equal(x.trainLog.filter(r=>r.upcoming&&r.mine).length,1);
 assert.deepEqual(x.trainLog.filter(r=>r.role==='passenger').map(r=>r.carriage),[2]);
 assert.deepEqual(y.trainLog.filter(r=>r.role==='passenger').map(r=>r.carriage),[4,1]);
 assert.deepEqual(x.trainRides.map(r=>r.passengerCount),[2,1]);
 assert.doesNotMatch(JSON.stringify(x.trainLog),/hidden|playerKey|uid/);
 await db.exec('rollback');
}

async function testLegend({db}) {
 await db.exec(`create table lw_field_legend(singleton boolean,payload jsonb,updated_at timestamptz);
  insert into lw_field_legend values (true,'{"fields":[
   {"path":"MailData.contents.obj.ranks[].score","route":"Config only","area":"Event reports","reference":"reader"},
   {"path":"MailData.contents.obj.ranks[].tacticsScore","route":"Supabase","area":"Event reports","storage":"reviewed"},
   {"path":"other","area":"other","route":"Config only","confidence":"Likely"}],
   "meta":{"codes":77},"codes":[]}',now())`);
 const sql=migration('20261220190100_passport_dashboard_legend.sql');
 const read=async()=> (await db.query("select payload from lw_field_legend where singleton")).rows[0].payload;
 const old=await read();
 await db.exec(sql);
 const updated=await read();
 assert.deepEqual(updated.fields.slice(1,3),old.fields.slice(1));
 assert.equal(updated.fields[0].storage,'nova_evidence_private.event_standings.rows[].score');
 assert.match(updated.fields[0].reference,/reader.*mail_reports.py/);
 const codes=updated.fields.filter(f=>f.area==='Code Boss');
 assert.equal(codes.length,6);
 assert(codes.every(f=>f.source==='NOVA Tracker export' && f.scout===''));
 assert.equal(codes.find(f=>f.field==='rank').storage,'nova_evidence_private.event_standings.rows[].rank');
 assert.equal(updated.meta.contexts,updated.fields.length);
 assert.equal(updated.meta.routes.Supabase,7);
 assert.equal(updated.meta.confidence.Verified,7);
 assert.equal(updated.meta.codes,77);
 await db.exec(sql);
 assert.deepEqual(await read(),updated);
}
