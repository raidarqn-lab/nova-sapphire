// Offline PGlite only. Synthetic accounts, confirmed plans, scores and profiles.
import {setupProgress} from './passport-progress-fixture.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite(),a='00000000-0000-0000-0000-000000000001',b='00000000-0000-0000-0000-000000000002';
const read=file=>readFileSync(new URL('../supabase/migrations/'+file,import.meta.url),'utf8');
const prior=read('20261221103701_passport_weekly_contributions.sql');
const sql=read('20261221114000_passport_private_progress.sql');
const verifiedSql=read('20261221120500_passport_verified_self.sql');
const get=async expression=>(await db.query('select '+expression+' as result')).rows[0].result;
const home=(account=a,expanded=false)=>get(`passport_performance('${account}',null,${expanded})`);
const progress=(key='p',day='2026-12-23')=>get(`passport_private_progress('${key}','2026-12-21','${day}')`);
const timezoneClock=`(now() at time zone 'Etc/GMT+2')::date`;
const freezeDay=async()=>db.exec(`do $test$
 declare src text:=pg_get_functiondef('nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure);
 begin execute replace(src,$old$${timezoneClock}$old$,$new$date '2026-12-23'$new$);end $test$;`);
const caps=[12,15,null,18,20,null];
function plan(limits){
 const values=days=>days.map(max=>({min:1,max}));
 return JSON.stringify({hold:values(limits),win:values(Array(6).fill(87654321))});
}

try{
 await setupProgress(db,a,b,prior);
 await freezeDay();
 await assert.rejects(db.exec(sql),/Review Passport account/);
 await db.exec('rollback');
 assert.equal(await get("to_regprocedure('passport_squad_context(text)')"),null);
 const performanceSql=prior.slice(prior.indexOf('create or replace function nova_evidence_private.passport_performance'),prior.indexOf('-- Award copy'));
 await db.exec(performanceSql);
 await assert.rejects(db.exec(verifiedSql),/Review Passport self access/);
 await db.exec('rollback');
 assert.equal(await get("to_regprocedure('passport_verified_leader(text,text)')"),null);
 await db.exec(sql);
 await db.exec(sql);
 await db.exec(verifiedSql);
 await db.exec(verifiedSql);
 await freezeDay();
 const idle=await home();
 assert.equal(idle.progress.weeks.length,6);
 assert.deepEqual(idle.progress.weeks.map(x=>x.week),['2026-12-14','2026-12-07','2026-11-30','2026-11-23','2026-11-16','2026-11-09']);
 assert.ok(idle.progress.weeks.every(x=>Object.values(x).filter(v=>v!==null).length===1));
 assert.equal(idle.progress.hold,null);
 assert.equal(idle.progress.squads,null);
 assert.equal(idle.progress.growth,null);
 assert.ok(!('season' in await home(a,true)));
 await testAccess();
 await testWeekly();
 const bounds=read('20261222090200_private_vs_bounds.sql');
 await db.exec(bounds);await db.exec(bounds);
 const current=(await progress()).hold;
 assert.equal(current.mode,'win');
 assert.deepEqual(current.days.map(d=>d.complete),[true,true,false]);
 assert.equal(current.days[0].min,1);
 assert.equal(current.days[0].max,87654321);
 await db.exec("update duel_week_strategy set mode='conserve',limits=limits||jsonb_build_object('conserve',limits->'hold') where week='2026-12-21'");
 const own=await home(a,true);
 assert.equal(own.progress.hold.mode,'conserve');
 assert.equal(own.progress.hold.days[0].max,50);
 assert.doesNotMatch(JSON.stringify(own.reports),/complete|conserve|staff-only|882222/);
 await db.exec('create table train_completed_plan(game_day date primary key,mode text not null,limits jsonb)');
 const dailySql=read('20270101080000_passport_daily_limits.sql');
 await db.exec(dailySql);await db.exec(dailySql);
 const graph=(await home()).progress.hold;
 assert.deepEqual(graph.days.map(d=>d.score),[0,null,20,null,null,null]);
 assert.deepEqual(graph.days.map(d=>d.complete),[true,true,false,false,false,false]);
 assert.deepEqual(graph.days.map(d=>d.max),[50,null,60,70,80,90]);
 assert.ok(graph.days.every(d=>d.mode==='conserve'));
 assert.equal((await home()).progress.weeks.find(d=>d.week==='2026-11-30').hold,null);
 await db.exec(`begin;
  insert into train_completed_plan values ('2026-12-21','hold','${plan(caps)}'),('2026-12-22','unset',null);`);
 const mixed=(await home()).progress.hold;
 assert.deepEqual(mixed.days[0],{day:'2026-12-21',mode:'hold',min:1,max:12,score:0,complete:true});
 assert.deepEqual(mixed.days[1],{day:'2026-12-22',mode:null,score:null,complete:true});
 assert.deepEqual(mixed.days.slice(2),graph.days.slice(2));
 await db.exec("update duel_week_strategy set mode='unset' where week='2026-12-21'");
 const frozen=(await home()).progress.hold;
 assert.equal(frozen.mode,null);
 assert.deepEqual(frozen.days[0],mixed.days[0]);
 assert.equal(frozen.days[2].score,20);
 assert.ok(frozen.days.slice(1).every(d=>d.mode===null&&!('max' in d)&&!('min' in d)));
 await db.exec('rollback');
 assert.deepEqual((await home()).progress.hold,graph);
 await testVerifiedSelf();
 await testContext();
 await testBudget(performanceSql);
 console.log('Private Passport, closed weeks, daily Hold, shared protections, squads, finals and bounded reads passed.');
} finally {await db.close()}

async function testAccess(){
 await db.exec(`create table season_contributions(alliance text,player_key text,uid text,
  season int,roster_date date,scores jsonb);
 insert into season_contributions values
  ('NvSP','p','100',4,current_date-1,'{"conquest":0,"defeat":12,"notes":98888}'),
  ('NvSP','p','200',3,current_date-1,'{"defeat":40001}'),
  ('NvSP','q','100',3,current_date-1,'{"defeat":40002}'),
  ('NvSP','p','100',5,current_date+1,'{"defeat":40003}'),
  ('Other','p','100',3,current_date-1,'{"defeat":40004}')`);
 await db.exec(read('20261221113000_passport_season_context.sql'));
 const privs=(await db.query(`select proname from pg_proc
  where pronamespace='nova_evidence_private'::regnamespace
  and proname in ('passport_private_progress','passport_squad_context','passport_performance','passport_season_context','passport_verified_leader')
  and (prosecdef or has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute')
   or has_function_privilege('service_role',oid,'execute') or provolatile<>'s' or proconfig is null)`)).rows;
 assert.deepEqual(privs,[]);
 const season=(await home(a,true)).season;
 assert.equal(season.length,1);
 assert.deepEqual(season[0].scores,{conquest:0,defeat:12});
 assert.deepEqual((await home(b,true)).season,[]);
 assert.ok(!('season' in await home()));
 for(const expanded of [true,false]){
  for(const args of ["null,'lead@test.invalid'","null,null",`'${a}','lead@test.invalid'`,"'00000000-0000-0000-0000-000000000003',null"]){
   const result=await get(`passport_performance(${args},${expanded})`);
   assert.ok(!('progress' in result || 'season' in result));
  }
 }
 for(const mutation of [
  `update member_links set active=false where account_id='${a}'`,
  `insert into member_links values('${a}','q',true)`,
  `update transfer_private.portal_records set payload=payload||'{"alliance":"Other"}' where key='p'`,
  `update transfer_private.portal_records set payload=payload||'{"deleted":true}' where key='p'`,
  `update transfer_private.portal_records set payload=payload||'{"sourceUid":"100"}' where key='q'`
 ]){
  await db.exec('begin;'+mutation);
  const result=await home(a,true);
  assert.ok(!('progress' in result || 'season' in result),mutation);
  await db.exec('rollback');
 }
}

async function testWeekly(){
 await db.exec(`
 insert into duel_week_strategy(week,mode,limits) values
  ('2026-12-28','hold','${plan([99,99,99,99,99,99])}'),
  ('2026-12-21','hold','${plan([50,null,60,70,80,90])}'),
  ('2026-12-14','hold','${plan(caps)}'),
  ('2026-12-07','win','${plan(caps)}'),
  ('2026-11-30','unset','${plan(caps)}'),
  ('2026-11-23','hold','{"hold":[]}'),
  ('2026-11-16','hold','${plan(caps)}');
 update duel_week_strategy set revision=0 where week='2026-11-16';
 insert into submissions select 'a',k,'vs','day',date '2026-12-14'+d,v,'NvSP','1616',now()
  from (values('p',10,5),('q',992222,5),('incomplete',12,4),('other',0,5)) t(k,v,n)
   cross join lateral generate_series(0,n) d;
 insert into submissions select 'a',k,'donations','day',date '2026-12-14'+d,13,'NvSP','1616',now()
  from (values('p',6),('incomplete',5)) t(k,n) cross join lateral generate_series(0,n) d;
 insert into submissions values
  ('a','p','vs','day','2026-12-14',22,'NvSP','1616',now()),
  ('a','p','vs','day','2026-12-15',0,'NvSP','1616',now()),
  ('a','p','vs','day','2026-12-15',9999,'NvSP','1616',now()-interval '1 day'),
  ('a','p','vs','day','2026-12-20',9999,'NvSP','1616',now()),
  ('a','p','vs','day','2026-12-14',9999,'OTHER','1616',now()),
  ('a','p','vs','day','2026-12-14',9999,'NvSP','3333',now()),
  ('a','p','vs','week','2026-12-15',9999,'NvSP','1616',now()),
  ('a','q','vs','week','2026-12-14',77,'NvSP','1616',now()),
  ('c','r','vs','week','2026-12-14',1,'NvSP','1616',now()),
  ('b','s','vs','week','2026-12-14',44444,'NvSP','1616',now()),
  ('d','p','vs','week','2026-12-14',33333,'NvSP','1616',now()),
  ('a','x','vs','week','2026-12-14',-1,'NvSP','1616',now()),
  ('a',null,'vs','week','2026-12-14',99111,'NvSP','1616',now()),
  ('a','p','donations','week','2026-12-14',0,'NvSP','1616',now()),
  ('a','q','donations','week','2026-12-14',16,'NvSP','1616',now()),
  ('a','r','donations','week','2026-12-14',83,'NvSP','1616',now()),
  ('a','p','vs','week','2026-12-07',200,'NvSP','1616',now()),
  ('a','p','vs','day','2026-12-07',77777,'NvSP','1616',now()),
  ('a','s','donations','week','2026-11-09',99888,'NvSP','1616',now()),
  ('a','p','vs','week','2026-11-02',99999,'NvSP','1616',now()),
  ('a','p','vs','day','2026-12-21',0,'NvSP','1616',now()),
  ('a','p','vs','day','2026-12-23',20,'NvSP','1616',now()),
  ('a','q','vs','day','2026-12-22',882222,'NvSP','1616',now()),
  ('a','p','vs','day','2026-12-24',77111,'NvSP','1616',now()),
  ('a','p','vs','week','2026-12-21',66111,'NvSP','1616',now());
 `);
 const p=await progress(),q=await progress('q');
 assert.deepEqual(p,(await home()).progress);
 assert.deepEqual(p,(await home(a,true)).progress);
 assert.deepEqual(q,(await home(b,true)).progress);
 assert.deepEqual(p.weeks[0].vs,{score:62,count:4,median:31.5,total:140});
 assert.deepEqual(p.weeks[0].donations,{score:0,count:3,median:16,total:99});
 assert.deepEqual(p.weeks[1].vs,{score:200,count:1,median:null,total:null});
 assert.deepEqual(p.weeks.at(-1).donations,{score:null,count:1,median:null,total:null});
 assert.deepEqual(p.hold,{week:'2026-12-21',days:[
  {day:'2026-12-21',score:0,max:50},{day:'2026-12-22',score:null,max:null},{day:'2026-12-23',score:20,max:60}
 ]});
 assert.equal((await progress('p','2026-12-27')).hold.days.length,6);
 assert.equal(q.hold.days[1].score,882222);
 assert.deepEqual(q.weeks[0].vs,{...p.weeks[0].vs,score:77});
 assert.deepEqual(p.weeks[0].hold.days.map(d=>d.score),[22,0,10,10,10,10]);
 assert.deepEqual(p.weeks[0].hold.days.map(d=>d.max),caps);
 assert.deepEqual(p.weeks.map(w=>w.mode),['hold','win',null,null,null,null]);
 assert.ok(p.weeks.slice(1).every(w=>w.hold===null));
 assert.doesNotMatch(JSON.stringify(p),/992222|882222|staff-only|@test|77111|66111|77777|99888|99999|87654321|uid|player_key|incomplete|name|rank|minimum|target|eligible/i);
 const reports=(await home(a,true)).reports;
 assert.ok(reports.length>0);
 for(const r of reports){
  assert.equal(r.kind,'contributions');assert.equal(r.scope,'week');
  for(const row of r.rows)assert.deepEqual(Object.keys(row).sort(),['donations','mine','name','vs']);
 }
 assert.doesNotMatch(JSON.stringify(reports),/992222|882222|hold|strategy|daily|target|eligible|metadata/i);
 await db.exec(`update duel_week_strategy set mode='win' where week='2026-12-21'`);
 assert.equal((await progress()).hold,null);
 await db.exec(`insert into submissions select 'a','p','donations','day',date '2026-11-30'+d,
   100,'NvSP','1616',now() from generate_series(0,6) d`);
 assert.equal((await progress()).weeks[2].donations.score,700);
}

async function testContext(){
 await db.exec(`
 insert into vs_opponents values ('2026-12-14',2000,'West','{"private":"do not share"}');
 insert into vs_daily_finals select date '2026-12-14'+d,t.server,t.tag,d*n
  from (values('1616','NvSP',3),('2000','West',2),('3333','West',99)) t(server,tag,n)
   cross join generate_series(0,4) d;
 insert into vs_daily_finals values ('2026-12-19','1616','NvSP',15),('2026-12-19','3333','West',123);
 insert into transfer_private.portal_records select 'r'||i,'players',jsonb_build_object(
  'sourceUid',i::text,'name','Oak','alliance','NvSP','server','1616') from generate_series(1,4) i;
 update transfer_private.portal_records set payload=payload||jsonb_build_object(
  'hqLevel',case when key='r4' then 29 else 30 end,
  'memberIntake',jsonb_build_object('updatedAt',now()-interval '1 day','squads',
    jsonb_build_array(jsonb_build_object('type','Tank','power',(payload->>'sourceUid')::int*100),jsonb_build_object('power',11111111))));
 insert into member_intake_history select key,'member',now()-interval '35 days',1,'{"squads":[{"type":"Tank","power":250}]}'
  from transfer_private.portal_records;
 insert into member_intake_history select key,'member',now()-interval '50 days',0,'{"squads":[{"power":100}]}'
  from transfer_private.portal_records;
 insert into member_intake_history select key,'member',now()-interval '5 days',2,'{"squads":[{"power":1250}]}'
  from transfer_private.portal_records;
 `);
 const p=await progress();
 assert.equal(p.weeks[0].matchup,null);
 assert.deepEqual(p.squads,{hq:30,count:5,score:10000,median:300});
 assert.deepEqual(p.growth,{days:30,count:6,before:1500,after:31000});
 assert.equal((await progress('r4')).squads,null);
 await db.exec(`update member_intake_history set data=jsonb_set(data,'{squads,0,type}','"Mixed"')
  where player_key='q' and revision=1`);
 assert.deepEqual((await progress()).growth,{days:30,count:5,before:1250,after:11000});
 await db.exec(`
  insert into vs_daily_finals values ('2026-12-19','2000','West',10);
  update transfer_private.portal_records set payload=jsonb_set(payload,'{memberIntake,updatedAt}','"unknown"') where key='q';
  update transfer_private.portal_records set payload=jsonb_set(payload,'{memberIntake,updatedAt}',to_jsonb(now()-interval '40 days')) where key='r2';
  update transfer_private.portal_records set payload=payload||'{"status":"deleted"}' where key='r3';`);
 const changed=await progress();
 assert.equal(changed.squads,null);assert.equal(changed.growth,null);
 assert.deepEqual(changed.weeks[0].matchup,{tag:'West',server:'2000',alliance:45,opponent:30,
  days:Array.from({length:6},(_,i)=>({day:'2026-12-'+(14+i),alliance:3*i,opponent:2*i}))});
}

async function testBudget(performanceSql){
 // Keep the same fixture for baseline and revised response. A year of older
 // scores and thousands of unrelated players must not enter the comparison.
 await db.exec(`
  truncate member_intake_history,published_scores;
  delete from transfer_private.portal_records where key not in ('p','q');
  insert into transfer_private.portal_records select 'other'||i,'players',jsonb_build_object(
   'name','other','sourceUid','other'||i,'alliance','Not NvSP','server','1616')
   from generate_series(1,10000) i;
  insert into transfer_private.portal_records select 'member'||i,'players',jsonb_build_object(
   'name','member','sourceUid','member'||i,'alliance','NvSP','server','1616','hqLevel',30,
   'memberIntake',jsonb_build_object('updatedAt',now()-interval '1 day','squads',
    jsonb_build_array(jsonb_build_object('type','Tank','power',100*i)))) from generate_series(1,98) i;
  insert into member_intake_history
   select 'member'||i,'member',now()-d*interval '2 days',100-d,'{"squads":[{"type":"Tank","power":250}]}'
   from generate_series(1,98) i cross join generate_series(1,50) d;
  insert into submissions
   select 'a',case when i=1 then 'p' when i=2 then 'q' else 'member'||(i-2) end,
    case when d=6 then 'donations' else 'vs' end,case when d=6 then 'week' else 'day' end,
    date '2026-12-21'-7*n+case when d=6 then 0 else d end,i,'NvSP','1616',now()
   from generate_series(1,100) i cross join generate_series(1,58) n cross join generate_series(0,6) d;
  analyze published_scores;analyze batches;analyze member_intake_history;analyze transfer_private.portal_records;
 `);
 const med=times=>Math.round(times.sort((a,b)=>a-b)[Math.floor(times.length/2)]*10)/10;
 const timings=async fn=>{
  await fn();
  const ms=[];
  for(let i=0;i<5;i++){const start=performance.now();await fn();ms.push(performance.now()-start)}
  return med(ms);
 };
 const profile=async(name,signature)=>{
  const source=await get(`(select prosrc from pg_proc where oid='${signature}'::regprocedure)`);
  const query=source.replace(/\bk\b/g,"'p'::text").replace(/\bw\b/g,"date '2026-12-21'").replace(/\btoday\b/g,"date '2026-12-23'");
  const plan=(await db.query('explain (analyze,format json,buffers) '+query)).rows[0]['QUERY PLAN'][0].Plan;
  const reads=[];
  function visit(node){
   if(node['Index Name']||node['Relation Name'])reads.push([node['Index Name']||node['Relation Name'],node['Actual Rows'],node['Actual Loops']]);
   for(const child of node.Plans||[])visit(child);
  }
  visit(plan);
  console.log(name,reads,'temporary blocks written',plan['Temp Written Blocks']);
  return {reads,plan};
 };
 const {reads}=await profile('Progress','passport_private_progress(text,date,date)');
 const peers=await profile('Squads','passport_squad_context(text)');
 assert.ok(reads.some(r=>r[0]==='published_scores_period'));
 assert.ok(peers.reads.some(r=>r[0]==='portal_current_nvsp_name'));
 assert.ok(peers.reads.some(r=>r[0]==='member_intake_history_player'));
 const p=await progress();
 assert.ok(p.weeks.every(w=>w.vs.count===100&&w.donations.count===100));
 assert.deepEqual(p.weeks[0].vs,{score:6,median:303,count:100,total:30300});
 assert.deepEqual(p.weeks[0].donations,{score:1,median:50.5,count:100,total:5050});
 const before=await home();
 await db.exec('begin;'+performanceSql);
 await freezeDay();
 const baselineMs=await timings(()=>home());
 const base=await home();
 await db.exec('rollback');
 const {progress:privateData,...unchanged}=before;
 assert.deepEqual(unchanged,base);
 const homeMs=await timings(()=>home());
 const comparisonMs=await timings(()=>progress());
 const otherMs=await timings(()=>get("passport_performance(null,'lead@test.invalid',false)"));
 const start=performance.now();
 const pages=await Promise.all([home(a),home(b),home(a),home(b)]);
 const burstMs=Math.round(performance.now()-start);
 assert.deepEqual(pages.map(page=>page.progress.weeks[0].vs.score),[6,12,6,12]);
 await db.exec("begin;update published_scores set score=0 where period_start='2026-12-14' and metric='vs' and player_key='p'");
 const corrected=await progress();
 assert.deepEqual(corrected.weeks[0].vs,{score:5,median:303,count:100,total:30299});
 assert.equal(corrected.weeks[0].hold.days[0].score,0);
 assert.deepEqual(corrected.weeks.slice(1),p.weeks.slice(1));
 await db.exec('rollback');
 assert.deepEqual(await progress(),p);
 console.log('PGlite 100 players, 40,600 scores, 10,000 unrelated profiles, 4,900 snapshots',
  {baselineMs,homeMs,comparisonMs,otherMs,burstMs,addedBytes:JSON.stringify(privateData).length});
}

async function testVerifiedSelf(){
 // The real handoff discards accountId and view. It invokes the expanded
 // projection with the verified email alone. Do not use supplied player IDs.
 const lead='lead@test.invalid',owner='owner@test.invalid',direct='dual@test.invalid';
 const roster='roster-'+a+'@members.join1616.invalid';
 const asLeader=(email,expanded=true)=>get(`passport_performance(null,'${email}',${expanded})`);
 const denied=async(email,reason)=>{
  const page=await asLeader(email);
  assert.ok(!('progress' in page || 'season' in page),reason);
 };
 const check=async(email,mutation)=>{
  await db.exec('savepoint bad_link;'+mutation);
  await denied(email,mutation);
  await db.exec('rollback to bad_link;release savepoint bad_link');
 };
 await db.exec(`begin;
  update duel_week_strategy set mode='hold' where week='2026-12-21';
  insert into hub_staff values ('${lead}','r4','active','["NvSP"]'),('${owner}','master','active','[]'),
   ('${roster}','r4','active','["NvSP"]'),('${direct}','r4','active','["NvSP"]'),
   ('generic@test.invalid','master','active','[]'),('unlinked@test.invalid','r4','active','["NvSP"]');
  insert into admin_identities values ('${owner}','q'),('${roster}','p'),('${direct}','q'),
   ('generic@test.invalid',null);`);
 const p=await home(a,true),q=await home(b,true);
 await denied('generic@test.invalid','Generic principal');
 await denied('unlinked@test.invalid','Missing identity');
 await denied(roster,'Unmapped generated principal');
 const first=await asLeader(lead);
 assert.deepEqual(first.progress,p.progress);
 assert.deepEqual(first.season,p.season);
 assert.deepEqual(first.reports,p.reports);
 assert.equal(first.progress.hold.days[1].score,null);
 assert.doesNotMatch(JSON.stringify(first),/992222|882222|staff-only|@test/);
 const second=await asLeader(owner);
 assert.deepEqual(second.progress,q.progress);
 assert.deepEqual(second.season,q.season);
 assert.equal(second.progress.hold.days[1].score,882222);
 assert.equal((await asLeader(lead,false)).season,undefined);
 for(const id of [a,b]){
  const mixed=await get(`passport_performance('${id}','${lead}',true)`);
  assert.ok(!('progress' in mixed || 'season' in mixed));
 }
 for(const statement of [
  `update hub_staff set status='revoked' where email='${lead}'`,
  `update hub_staff set alliances='["Other"]' where email='${lead}'`,
  `insert into hub_staff values(upper('${lead}'),'master','active','[]')`,
  `insert into admin_identities values('${lead}','q')`,
  `insert into admin_identities values(upper('${lead}'),'p')`,
  `delete from admin_identities where email='${lead}'`,
  `update transfer_private.portal_records set payload=payload||'{"alliance":"Other"}' where key='p'`,
  `update transfer_private.portal_records set payload=payload-'sourceUid' where key='p'`,
  `update transfer_private.portal_records set payload=payload||'{"sourceUid":"100"}' where key='q'`
 ])await check(lead,statement);
 await db.exec(`
  insert into manual_accounts values ('${a}','p',null,'standard',true),('${b}','q','${direct}','standard',true);
  insert into roster_leadership_access values ('${a}','p','${roster}',true);
  insert into roster_eligible_fixture values ('${a}');`);
 assert.deepEqual((await asLeader(roster)).progress,p.progress);
 assert.deepEqual((await asLeader(direct)).progress,q.progress);
 // A different account for the same player must not hijack the SSO mapping.
 assert.deepEqual((await asLeader(lead)).progress,p.progress);
 for(const statement of [
  'delete from roster_eligible_fixture',
  'update roster_leadership_access set eligible=false',
  "update roster_leadership_access set player_key='q'",
  "update admin_identities set player_key='q' where email='"+roster+"'",
  `update manual_accounts set active=false where account_id='${a}'`,
  `update manual_accounts set leader_email='${lead}' where account_id='${a}'`,
  `update member_links set player_key='q' where account_id='${a}'`
 ])await check(roster,statement);
 for(const statement of [
  `update manual_accounts set active=false where account_id='${b}'`,
  `update manual_accounts set player_key='p' where account_id='${b}'`,
  `update manual_accounts set player_key=null where account_id='${b}'`,
  `update manual_accounts set account_type='leadership_report' where account_id='${b}'`,
  `update manual_accounts set leader_email='${direct}' where account_id='${a}'`,
  `update member_links set active=false where account_id='${b}'`,
  `insert into member_links values ('${b}','p',true)`,
  `insert into roster_leadership_access values ('${a}','p','${direct}',true)`
 ])await check(direct,statement);
 await db.exec('rollback');
 await denied(lead,'No authorisation cached after rollback');
}
