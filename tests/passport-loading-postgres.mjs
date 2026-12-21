// In-memory PostgreSQL only. Compare both released response paths with the same
// synthetic rows and instrument archive calls separately from elapsed time.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setupProgress} from './passport-progress-fixture.mjs';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
const a='00000000-0000-0000-0000-000000000001',b='00000000-0000-0000-0000-000000000002';
const read=name=>readFileSync(new URL('../supabase/migrations/'+name+'.sql',import.meta.url),'utf8');
const migration=read('20261221173815_passport_bounded_reads');
const get=async sql=>(await db.query('select '+sql+' as result')).rows[0].result;
const call=(who,expanded=false)=>get(`passport_performance(${who},${expanded})`);
const member=`'${a}',null`,second=`'${b}',null`,leader="null,'lead@test.invalid'";
const clock="(now() at time zone 'Etc/GMT+2')::date";
const w="date_trunc('week',"+clock+"::timestamp)::date";
const measure=async (who,expanded=false)=>{
 const values=[];
 for(let i=0;i<4;i++){
  const start=performance.now();
  await call(who,expanded);
  if(i)values.push(performance.now()-start);
 }
 return Math.round(values.sort((a,b)=>a-b)[1]);
};
const snapshot=async()=>Promise.all([call(member),call(second),call(leader,true),call(member,true),call('null,null')]);
const definitions=async()=>(await db.query(`
 select pg_get_functiondef(oid) as ddl,oid::regprocedure::text as signature,md5(prosrc) as revision
 from pg_proc where pronamespace='nova_evidence_private'::regnamespace
 and proname in ('passport_event_boards','passport_dashboard_codes','passport_performance',
  'passport_private_progress','passport_dashboard_weeks','passport_scoreboards') order by oid`)).rows;
async function setup(){
 await setupProgress(db,a,b,read('20261221103701_passport_weekly_contributions'));
 await db.exec(read('20261221114000_passport_private_progress'));
 await db.exec(read('20261221120500_passport_verified_self'));
 const events=read('20261215110000_passport_events');
 const comparisons=read('20261215153000_passport_event_comparisons');
 const dashboard=read('20261220190000_passport_dashboard');
 // Replay exactly the event helpers and event-only patches. The unrelated
 // score and identity definitions already reflect the newer privacy changes.
 await db.exec(`
 set work_mem='3500kB';
 create table event_mail(mail text primary key,kind text,day date,received timestamptz);
 create table event_mail_rows(mail text,player_name text,player_uid text,source_rank int,wave int,damage bigint,attacks int,mvp int);
 create index event_mail_by_uid on event_mail_rows(player_uid,mail);
 create table event_standings(mail text primary key,kind text,day date,received timestamptz,meta jsonb,rows jsonb);
 create table meteorite_results(event_day date,round_no int,board text,place int,tag text,label text,score bigint,player_key text);
 drop function passport_event_boards(text,text,date);
 ${events.slice(events.indexOf('create or replace function nova_evidence_private.passport_event_boards'),events.indexOf('create or replace function nova_evidence_private.passport_signups'))}
 do $patch$ declare src text; begin
 ${comparisons.slice(comparisons.indexOf(" src:=pg_get_functiondef('nova_evidence_private.passport_event_boards"),comparisons.indexOf('end $patch$;'))}
 end $patch$;
 ${dashboard.slice(dashboard.indexOf('create or replace function nova_evidence_private.passport_dashboard_codes'),dashboard.indexOf('end $reports$;')+'end $reports$;'.length)}
 revoke all on function passport_dashboard_codes(text,date),passport_scoreboards(text,date),passport_dashboard_weeks(text,date,boolean)
  from public,anon,authenticated,service_role;
 insert into hub_staff values('lead@test.invalid','master','active','{}');
 update portal_reminders set settings=settings||'{"mg":true,"canyon":true,"street":true,"boss":true,"meteorite":true}'::jsonb;
 insert into event_mail select 'mail'||n,'mg',${clock}-n,now()-interval '1 day'*n from generate_series(2,60)n;
 insert into event_mail_rows select mail,'member'||i,(i+99)::text,i,null,1000-i,3,1 from event_mail cross join generate_series(1,100)i;
 insert into event_standings select 'cs'||n,'canyon',${clock}-n,now()-interval '1 day'*n,'{}',
  jsonb_agg(jsonb_build_object('uid',(i+99)::text,'name','member'||i,'tag','NvSP','score',case when i=2 then 1 else i end))
  from generate_series(0,55)n cross join generate_series(1,100)i group by n;
 insert into event_standings values
  ('boss','boss',${clock},now(),'{"code":"64"}','[{"name":"Oak","uid":"100","rank":2,"score":88}]'),
  ('far','boss',${clock}-3,now(),'{"code":"64"}','[{"name":"Oak","uid":"200","rank":1,"score":99}]'),
  ('future','street',${clock}+1,now(),'{}','[{"name":"Oak","uid":"100","score":6,"tag":"NvSP"}]'),
  ('server','server',${clock},now(),'{}','[{"name":"Oak","uid":"100","score":6,"tag":"NvSP"}]');
 insert into meteorite_results values(${clock}-1,1,'player',3,'NvSP','Oak',123,'p');
 insert into duel_week_strategy(week,mode,limits) select ${w}-7,'hold',
  jsonb_build_object('hold',jsonb_agg(jsonb_build_object('max',d)),'win',jsonb_agg(d)) from generate_series(1,6)d;
 insert into submissions
  select 'a',case when i=1 then 'p' when i=2 then 'q' else 'member'||i end,
   case when d=6 then 'donations' else 'vs' end,case when d=6 then 'week' else 'day' end,
   ${w}-7*n+case when d=6 then 0 else d end,i,'NvSP','1616',now()
  from generate_series(1,100)i cross join generate_series(1,58)n cross join generate_series(0,6)d;
 update published_scores set player_name='member'||player_key;
 insert into submissions values
  ('c','p','vs','week',${w}-7,100,'NvSP','1616',now()),
  ('b','q','vs','week',${w}-7,123456789,'NvSP','1616',now()),
  ('a','p','donations','day',${w},0,'NvSP','1616',now()),
  ('d','p','vs','day',${w},88888888,'NvSP','1616',now()),
  ('a','q','vs','day',${w},99999999,'NvSP','1616',now());
 analyze published_scores;analyze batches;analyze event_mail;analyze event_mail_rows;analyze event_standings;
 `);
}
async function explain(expression){
 const result=(await db.query('explain (analyze,buffers,format json) select '+expression)).rows[0]['QUERY PLAN'][0].Plan;
 return {hits:result['Shared Hit Blocks'],temp:result['Temp Written Blocks']};
}
async function budget(){
 const homeMs=await measure(member),archiveMs=await measure(leader,true);
 const archive=await explain(`passport_performance(${leader},true)`);
 const board=await explain(`passport_scoreboards('p',${clock})`);
 const start=performance.now();
 const burst=await Promise.all([call(member),call(second),call(member),call(second)]);
 assert.deepEqual(burst.map(x=>x.progress.weeks[0].vs.score),[100,12,100,12]);
 return {homeMs,archiveMs,archive,board,burstMs:Math.round(performance.now()-start)};
}
try{
 await setup();
 await db.exec(`drop index published_scores_player_period;
  create unique index published_scores_player_period on published_scores(player_key,metric,period_type,period_start)`);
 const baseline=await budget();
 console.log('Released',baseline);
 const expected=await snapshot();
 const [home,other,lead]=expected;
 const original=await definitions();
 assert.equal(original.length,6);
 assert.equal(home.progress.weeks[0].vs.count,100);
 assert.equal(home.progress.weeks[0].hold.days[0].score,1);
 assert.equal(other.progress.weeks[0].hold.days[0].score,2);
 assert.equal(home.weeks[0].donations.score,0);
 assert.equal(home.weeks[0].vs,undefined);
 assert.equal(home.results.find(e=>e.kind==='canyon').rank,99);
 assert.equal(home.results.find(e=>e.kind==='mg').score,999);
 assert.equal(home.results.find(e=>e.kind==='boss').score,88);
 assert.equal(home.results.find(e=>e.kind==='meteorite').score,123);
 assert.ok(!home.results.some(e=>e.kind==='street'));
 assert.ok(!other.results.some(e=>e.kind==='boss'));
 assert.equal(home.reports,undefined);
 assert.ok(lead.reports.length>160);
 assert.doesNotMatch(JSON.stringify(home),/88888888|99999999|123456789|staff-only/);
 // A missing invariant must leave every existing definition intact.
 await db.exec('drop index published_scores_player_period');
 await assert.rejects(db.exec(migration),/unique score periods/);
 await db.exec(`rollback;create unique index published_scores_player_period on published_scores(player_key,metric,period_type,period_start)`);
 await db.exec(`begin;create or replace function passport_event_boards(k text,uid text,today date)
  returns jsonb language sql stable as $$select '[]'::jsonb$$;`);
 await assert.rejects(db.exec(migration),/Review current definition/);
 await db.exec('rollback');
 assert.deepEqual(await definitions(),original);
 await db.exec(migration);
 await db.exec(migration);
 assert.equal((await definitions()).length,8);
 const revised=await budget();
 console.log('Revised',revised);
 assert.deepEqual(await snapshot(),expected);
 assert.ok(revised.board.temp<baseline.board.temp,'the weekly archive should eliminate sort spills');
 assert.ok(revised.archive.temp<baseline.archive.temp,'the full archive should write fewer temporary blocks');
 // Timing is diagnostic. Assert the actual data-access behavior even on slow machines.
 await db.exec(`begin;create sequence archive_calls;
  create or replace function passport_event_boards(k text,uid text,today date)
   returns jsonb language plpgsql volatile set search_path='' as $$
    begin perform nextval('nova_evidence_private.archive_calls');
    return nova_evidence_private.passport_event_boards(k,uid,today,false);end$$;`);
 assert.deepEqual(await call(member),home);
 assert.equal(await get('(select is_called from archive_calls)'),false);
 assert.deepEqual(await call(leader,true),lead);
 assert.equal(await get('(select last_value::int from archive_calls)'),1);
 const recent=await get(`passport_event_boards('p','100',${clock},true)`);
 assert.ok(recent.length>0&&recent.every(e=>e.rows.length===1&&e.rows[0].mine));
 await db.exec(`update portal_reminders set settings='{}';
  create or replace function passport_event_boards(k text,uid text,today date,recent_only boolean)
   returns jsonb language plpgsql stable as $$begin raise exception 'unexpected read';end$$;`);
 assert.equal((await call(member)).results,undefined);
 await db.exec('rollback');
 await assert.rejects(db.exec(`insert into submissions values ('a','p','vs','day',${w}-7,66,'NvSP','1616',now())`),/unique constraint/);
 await db.exec(`begin;update published_scores set score=0 where player_key='p' and period_start=${w}-7 and metric='vs' and period_type='week'`);
 assert.equal((await call(member)).progress.weeks[0].vs.score,0);
 await db.exec('rollback');
 assert.deepEqual(await call(member),home);
 await db.exec(`begin;update member_links set active=false where account_id='${a}'`);
 assert.equal((await call(member)).progress,undefined);
 assert.deepEqual(await call(second),other);
 await db.exec('rollback');
 assert.deepEqual((await db.query(`select proname from pg_proc where pronamespace='nova_evidence_private'::regnamespace
  and proname in ('passport_event_boards','passport_dashboard_codes','passport_performance','passport_private_progress',
   'passport_dashboard_weeks','passport_scoreboards')
  and (prosecdef or has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute')
   or has_function_privilege('service_role',oid,'execute') or provolatile<>'s' or proconfig is null)`)).rows,[]);
 // The home ranking is an alliance count, unrelated to the member's mail.
 const latest=read('20261221194107_passport_latest_boss');
 const beforeBoss=await definitions();
 await db.exec(latest);await db.exec(latest);
 assert.deepEqual(await call(member),{...home,latestBoss:null});
 assert.deepEqual(await call(leader,true),{...lead,latestBoss:null});
 for(const role of ['anon','authenticated','service_role'])
  assert.equal(await get("has_function_privilege('"+role+"','passport_latest_boss(date)','execute')"),false);
 const summary=()=>get('passport_latest_boss('+clock+')');
 await db.exec(`insert into event_standings select 'code','boss',${clock}-2,now()-interval '2 days',
  '{"source":"tool","scope":"server","code":"39","listed":100}',
  jsonb_agg(jsonb_build_object('rank',n,'uid','member-'||n,'tag','NvSP','score',98765)) from generate_series(45,55) n`);
 const code=await summary();
 assert.equal(code.scope,'39');assert.equal(code.top100,11);assert.equal(code.top50,6);
 assert.deepEqual((await call(second)).latestBoss,code);
 await db.exec(`create schema nova_scout_private;
 create table nova_scout_private.rampage_snapshots(event_day date,period text,boss text,observed bigint,entries jsonb,
  primary key(event_day,period,boss,observed));
 insert into nova_scout_private.rampage_snapshots
  select ${clock}-1,'player','0',floor(extract(epoch from now()-interval '1 day')),
    jsonb_agg(jsonb_build_object('rank',n,'tag',case when n between 32 and 67 then 'NvSP' else 'Other' end,
      'name','unpublished','uid','u'||n,'score',8000+n)) from generate_series(1,100)n;
 insert into nova_scout_private.rampage_snapshots
  select ${clock},period_name,'5',floor(extract(epoch from now())),entries from nova_scout_private.rampage_snapshots,
  lateral (values('alliance'),('detail')) kinds(period_name);`);
 const newest=await summary();
 assert.deepEqual(Object.keys(newest).sort(),['bossLabel','day','kind','scope','time','top100','top50']);
 assert.equal(newest.kind,'rampage');assert.equal(newest.bossLabel,'0');
 assert.equal(newest.top100,36);assert.equal(newest.top50,19);
 assert.deepEqual((await call(member)).latestBoss,newest);
 assert.deepEqual((await call(leader)).latestBoss,newest);
 assert.deepEqual(await call(leader,true),{...lead,latestBoss:newest});
 assert.equal((await call(member,true)).latestBoss,undefined);
 assert.equal((await call("null,null")).latestBoss,undefined);
 await db.exec(`begin;update member_links set active=false where account_id='${a}'`);
 assert.equal((await call(member)).latestBoss,undefined);
 await db.exec('rollback');
 for(const [start,end,total,fifty] of [[33,51,19,null],[50,59,10,null],[53,56,4,0],[1,0,0,0],[1,2,null,null]]){
  await db.exec(`begin;update nova_scout_private.rampage_snapshots set entries=(select jsonb_agg(
    jsonb_build_object('rank',n,'uid','p'||n,'tag',case when n between ${start} and ${end} then 'NvSP' else 'Other' end))
    from generate_series(1,100)n) where period='player'`);
  const result=await summary();
  if(total===null)assert.equal(result,null);else{assert.equal(result.top100,total);assert.equal(result.top50,fifty)}
  await db.exec('rollback');
 }
 await db.exec(`begin;update nova_scout_private.rampage_snapshots set entries=jsonb_set(entries,'{0,rank}','2')`);
 assert.equal(await summary(),null);
 await db.exec('rollback');
 await db.exec("begin;update nova_scout_private.rampage_snapshots set entries=entries-0");
 assert.deepEqual(await summary(),code);
 await db.exec('rollback');
 await db.exec("begin;update nova_scout_private.rampage_snapshots set boss=''");
 assert.equal((await summary()).scope,'event');
 await db.exec('rollback');
 await db.exec("begin;update event_standings set day="+clock+",received=now() where mail='code'");
 assert.equal((await summary()).kind,'boss');
 await db.exec("update event_standings set meta=meta||jsonb_build_object('listed',99) where mail='code'");
 assert.equal((await summary()).kind,'rampage');
 await db.exec('rollback');
 console.log('Daily brief with ranking',await budget());
 await db.exec(`begin;${beforeBoss.find(x=>x.ddl.includes('passport_performance(')).ddl};
  drop function passport_latest_boss(date);
  delete from event_standings where mail='code';commit;`);
 assert.deepEqual(await definitions(),beforeBoss);
 assert.deepEqual(await call(member),home);
 const rollback=`begin;
 ${original.map(x=>x.ddl+';').join('\n')}
 drop function nova_evidence_private.passport_event_boards(text,text,date,boolean);
 drop function nova_evidence_private.passport_dashboard_codes(text,date,boolean);
 commit;`;
 await db.exec(rollback);
 assert.deepEqual(await definitions(),original);
 assert.deepEqual(await snapshot(),expected);
 console.log('Home, expanded archive, private progress, event reminders, replays, grants and rollback passed.');
}finally{await db.close()}
