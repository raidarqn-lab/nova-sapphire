// Run with @electric-sql/pglite. All player records are synthetic.
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../supabase/migrations/20261215110000_passport_events.sql',import.meta.url),'utf8');
const db=new PGlite(), a='00000000-0000-0000-0000-000000000001',b='00000000-0000-0000-0000-000000000002';
try{
await db.exec(`
create role anon; create role authenticated;create schema nova_evidence_private; create schema transfer_private;set search_path=nova_evidence_private,public;
create table transfer_private.portal_records(key text,kind text,payload jsonb);
insert into transfer_private.portal_records values ('p','players','{"name":"Oak","sourceUid":"100"}'),('q','players','{"name":"Oak","sourceUid":"200"}');
create table portal_reminders(singleton boolean,settings jsonb);insert into portal_reminders values(true,'{"mg":true,"topVS":true,"topDonations":true,"hold":false}');
create table member_links(account_id uuid,player_key text,active boolean);
insert into member_links values ('${a}','p',true),('${b}','q',true);
create table admin_identities(email text, player_key text);
create table member_intake_history(player_key text,actor text,saved_at timestamptz);
create table duel_week_strategy(week date,mode text);
create table train_weeks(week date,published jsonb);
insert into train_weeks values(current_date-20,'{"rows":[{"day":1,"slot":1,"playerKey":"p","giftPlayerKey":"q","status":"completed","vipPlayerKey":"p"}]}');
create table passenger_rides(train_id text,player_uid text,carriage int);insert into passenger_rides values('t','100',2);
create table passenger_trips(train_id text,sent_at timestamptz);insert into passenger_trips values('t',now()-interval '1 hour');
create table batches(id text,state text,notes jsonb);insert into batches values('a','approved','{}');
create table published_scores(id int,batch_id text,player_key text,player_name text,metric text,period_type text,period_start date,score bigint,alliance text,server text,published_at timestamptz);
insert into published_scores values(1,'a','p','Oak','vs','day',current_date-7,4,'NvSP','1616',now()),(2,'a','q','Oak','vs','day',current_date-7,6,'NvSP','1616',now());
create table event_mail(mail text primary key,kind text,day date,received timestamptz);
create table event_mail_rows(mail text,player_name text,player_uid text,source_rank int,wave int,damage bigint,attacks int,mvp int);
insert into event_mail values('t','mg',current_date,now());insert into event_mail_rows values('t','Oak','100',1,null,20,3,1);
create table event_standings(mail text,kind text,day date,received timestamptz,meta jsonb,rows jsonb);
insert into event_standings values('j','boss',current_date,now(),'{"code":"64"}','[{"name":"Oak","uid":"100","rank":2,"score":88}]'),
('k','canyon',current_date,now(),'{}','[{"uid":"100","name":"Oak","tag":"NvSP","score":30},{"uid":"200","name":"Oak","tag":"NvSP","score":30}]');
create table meteorite_results(event_day date,round_no int,board text,place int,tag text,label text,score bigint,player_key text);
create table pvp_workspace(alliance text,events jsonb,players jsonb);
insert into pvp_workspace values('NvSP','{"x":{"mode":"desert","date":"2026-11-08","status":"done","registrations":{"100":null,"200":"A"}}}','{"100":{"name":"Oak"},"200":{"name":"Oak"}}');
create function is_current_nvsp(jsonb) returns boolean language sql as $$ select true $$;
create function train_effective(jsonb,date,date) returns jsonb language sql as $$select $1$$;
create function score_in_service(text,date,text,bigint) returns boolean language sql as $$select true$$;
create function train_previous_scores(date) returns table(player_key text,vs numeric,donations numeric) language sql as $$select 'p'::text,11::numeric,12::numeric$$;
create function member_intake_action(action text,args jsonb) returns jsonb language plpgsql as $$
declare player text:='p'; old jsonb:='{}';d jsonb:='{}';expected int:=1;rev int:=1;
begin if expected is distinct from rev then return null; end if; if old-'revision'-'updatedAt'-'updatedByRole'=d then return old;end if;return null;end $$;
create function passport_briefing(date,uuid,text) returns jsonb language sql as $$select '{}'::jsonb$$;
create function nova_score_store_before_bonus(action text,args jsonb) returns jsonb language plpgsql as $$
declare member_ok boolean:=(args ? 'accountId' or args ? 'staffEmail');
begin if not member_ok then raise exception 'Access denied';end if;
if args->>'view'='passport-home' then return jsonb_build_object('home',nova_evidence_private.passport_briefing(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date,(args->>'accountId')::uuid,args->>'staffEmail'));end if;
return jsonb_build_object('home',nova_evidence_private.passport_briefing(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date,(args->>'accountId')::uuid,args->>'staffEmail'));end $$;`);
await db.exec(sql);await db.exec(sql);
const policy=fs.readFileSync(new URL('../supabase/migrations/20261215113000_passport_hold_vs.sql',import.meta.url),'utf8');
await db.exec(policy);await db.exec(policy);
const twoDays=fs.readFileSync(new URL('../supabase/migrations/20261215120100_passport_hold_two_days.sql',import.meta.url),'utf8');
await db.exec(twoDays);await db.exec(twoDays);
const comparisons=fs.readFileSync(new URL('../supabase/migrations/20261215153000_passport_event_comparisons.sql',import.meta.url),'utf8');
await db.exec(comparisons);await db.exec(comparisons);
const get=async(accountId,view='passport-events')=>(await db.query("select nova_score_store_before_bonus('member-leaderboards',$1) j",[JSON.stringify({accountId,view,playerKey:'p'})])).rows[0].j;
await assert.rejects(get(undefined),/Access denied/);
const brief=async(view='passport-home')=>(await get(a,view)).home.performance;
assert.equal((await brief()).settings.topVS,true);
await db.exec("insert into duel_week_strategy values(date_trunc('week',now() at time zone 'Etc/GMT+2')::date,'hold')");
for(const view of ['passport-home','summary']){
 const perf=await brief(view);
 assert.equal(perf.hold,null);
 assert.equal(perf.settings.topVS,false);
 assert.equal(perf.settings.topDonations,true);
}
assert.equal((await db.query("select settings from portal_reminders")).rows[0].settings.topVS,true);
// Fix the server day for this isolated test, regardless of the CI calendar.
await db.exec(`begin;
 do $test$ declare src text:=pg_get_functiondef('nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure);
 begin execute replace(src,$old$(now() at time zone 'Etc/GMT+2')::date$old$,$new$date '2026-12-19'$new$);end $test$;
 delete from published_scores;
 delete from duel_week_strategy;
 insert into duel_week_strategy values ('2026-12-14','hold');
 insert into published_scores values
 (10,'a','p','Oak','vs','day','2026-12-14',15000000,'NvSP','1616',now()),
 (11,'a','p','Oak','vs','day','2026-12-14',15000001,'NvSP','1616',now()),
 (12,'a','p','Oak','vs','day','2026-12-15',14000000,'NvSP','1616',now()),
 (13,'a','p','Oak','vs','day','2026-12-18',19000000,'NvSP','1616',now()),
 (14,'a','p','Oak','vs','day','2026-12-10',18000000,'NvSP','1616',now());`);
assert.equal((await brief()).hold,null);
assert.equal((await brief()).settings.topVS,false);
assert.equal((await get(a)).performance.reports.find(r=>r.kind==='vs'&&r.day==='2026-12-14').strategy.mode,'hold');
await db.exec(`insert into published_scores values
 (15,'a','p','Oak','vs','day','2026-12-16',14000001,'NvSP','1616',now()),
 (16,'a','p','Oak','vs','day','2026-12-17',15000002,'NvSP','1616',now())`);
assert.deepEqual((await brief()).hold,{firstDay:'2026-12-14',firstScore:15000001,day:'2026-12-16',score:14000001,cap:14000000});
assert.equal((await get(b,'passport-home')).home.performance.hold,null);
await db.exec("update published_scores set score=13000000 where id=15");
assert.equal((await brief()).hold.day,'2026-12-17');
await db.exec("update published_scores set score=14000000 where id=16");
assert.equal((await brief()).hold,null);
await db.exec('rollback');
await db.exec("delete from duel_week_strategy; insert into duel_week_strategy values('2026-12-07','hold')");
const topVS=async(week,today,enabled=true)=>(await db.query("select passport_reminder_policy($1) j",[JSON.stringify({week,performance:{today,settings:{topVS:enabled}}})])).rows[0].j.performance.settings.topVS;
assert.equal(await topVS('2026-11-30','2026-12-13'),false);
assert.equal(await topVS('2026-12-07','2026-12-15'),false);
assert.equal(await topVS('2026-12-14','2026-12-20'),true);
assert.equal(await topVS('2026-12-14','2026-12-20',false),false);
await db.exec("delete from duel_week_strategy");
const x=(await get(a)).performance,y=(await get(b)).performance;
assert.match(x.reports.find(r=>r.kind==='vs').rows[0].ref,/^[a-f0-9]{32}$/);
assert.equal(x.reports.find(r=>r.kind==='vs').strategy.mode,'unset');
assert.ok(x.reports.find(r=>r.kind==='canyon').rows.every(r=>/^[a-f0-9]{32}$/.test(r.ref)));
assert.notEqual(x.reports.find(r=>r.kind==='canyon').rows[0].ref,x.reports.find(r=>r.kind==='canyon').rows[1].ref);
assert.equal(x.reviewDue,true);assert.equal(x.results.length,1);assert.equal(y.results.length,0);assert.equal((await get(a,'passport-home')).home.performance.reports,undefined);
assert.deepEqual(x.trains.map(r=>r.role),['passenger','vip']);assert.deepEqual(y.trains.map(r=>r.role),['conductor']);
assert.ok(!y.reports.some(r=>r.kind==='boss'));assert.ok(x.reports.some(r=>r.kind==='boss'));
assert.equal(x.reports.find(r=>r.kind==='vs'&&r.scope==='day').rows.find(r=>r.mine).rank,2);
assert.deepEqual(x.reports.find(r=>r.kind==='canyon').rows.map(r=>r.rank),[1,1]);
assert.equal(y.reports.find(r=>r.kind==='desert').rows.filter(r=>r.mine).length,1);
assert.doesNotMatch(JSON.stringify(x),/playerKey|player_uid|"uid"|registration|notes|sourceUid|penalty/i);
await db.query("select member_intake_action('member-intake-save','{}')");
assert.equal((await get(a)).performance.reviewDue,false);
assert.equal((await get(b)).performance.reviewDue,true);
await db.exec("update passport_reviews set reviewed_at=now()-interval '30 days';");
assert.equal((await get(a)).performance.reviewDue,true);
console.log('Access, private journeys, gifts, signups, personal results, ranking ties and review clock passed.');
const {testDashboard}=await import('./passport-dashboard-fixture.mjs');
await testDashboard({db,a,b,get,brief});
} catch(e){console.error(e.message?.slice(0,250),e.where?.slice(0,180),e.position,e.internalQuery?.slice(0,180));process.exitCode=1}finally{await db.close()}
