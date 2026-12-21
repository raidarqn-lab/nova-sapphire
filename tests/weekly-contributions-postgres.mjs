// Local PGlite only. All identities, score submissions and event data are synthetic.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
const sql=fs.readFileSync(new URL('../supabase/migrations/20261221103701_passport_weekly_contributions.sql',import.meta.url),'utf8');
const repair=fs.readFileSync(new URL('../supabase/migrations/20261221120000_passport_week_order.sql',import.meta.url),'utf8');
const account='00000000-0000-0000-0000-000000000001';
const get=async q=>(await db.query('select '+q+' as result')).rows[0].result;
try {
 await db.exec(`
 create schema nova_evidence_private;
 create schema transfer_private;
 set search_path=nova_evidence_private,public;
 create table transfer_private.portal_records(key text,kind text,payload jsonb);
 insert into transfer_private.portal_records values
  ('p','players','{"name":"Oak","sourceUid":"100"}'),('q','players','{"name":"Oak","sourceUid":"200"}');
 create table portal_reminders(singleton boolean,settings jsonb);
 insert into portal_reminders values(true,'{"mg":true,"topVS":true,"topDonations":true,"hold":true}');
 create table member_links(account_id uuid,player_key text,active boolean);
 insert into member_links values ('${account}','p',true);
 create table admin_identities(email text,player_key text);
 create table member_intake_history(player_key text,actor text,saved_at timestamptz);
 create table passport_reviews(player_key text,reviewed_at timestamptz);
 create table batches(id text,state text,notes jsonb);
 insert into batches values ('a','approved','{}'),('b','pending_review','{}'),('c','pending_review','{"autoScoreSync":"1"}');
 create table published_scores(id int generated always as identity,batch_id text,player_key text,player_name text,
  metric text,period_type text,period_start date,score bigint,alliance text,server text,published_at timestamptz);
 create view submissions as select batch_id,player_key,player_name,metric,period_type,period_start,score,alliance,server,published_at from published_scores;
 create function is_current_nvsp(jsonb) returns boolean language sql as $$select true$$;
 create function passport_my_trains(text,text,date,boolean) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_signups(text) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_event_boards(text,text,date) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_dashboard_profile(text,text) returns jsonb language sql as $$select '{}'::jsonb$$;
 create function passport_dashboard_storms(text,date,boolean) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_dashboard_trains(text,text,date) returns jsonb language sql as $$select '{}'::jsonb$$;
 create function passport_dashboard_meteorite(text,date) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_weekly(date) returns jsonb language sql as $$
  select '{"week":"2026-12-14","vs":[{"name":"Oak","score":80,"rank":1,"extra":"secret"}],"donations":[],"storms":[]}'::jsonb$$;
 create function train_previous_scores(date) returns table(player_key text,vs numeric,donations numeric) language sql as $$select 'p'::text,80::numeric,0::numeric$$;
 create table review_drafts(id integer);
 create table hub_staff(email text,status text,role text,alliances jsonb);
 insert into hub_staff values ('lead@example.invalid','active','leader','["NvSP"]');
 insert into admin_identities values ('lead@example.invalid','p');
 create function nova_score_store_before_bonus(action text,args jsonb) returns jsonb language plpgsql security definer as $$
 declare result jsonb; d nova_evidence_private.review_drafts;
 begin
  if not exists(select from member_links where account_id=(args->>'accountId')::uuid and active)
     and not exists(select from hub_staff where email=lower(args->>'staffEmail') and status='active' and (role='master' or alliances ? 'NvSP')) then raise exception 'Access denied';end if;
  select jsonb_build_object('alliance','NvSP','periods',coalesce(jsonb_agg(period_row),'[]')) into result from (select null as period_row limit 160) periods;
  if args->>'staffEmail' is not null then
   result:=result||jsonb_build_object('home',passport_briefing('2026-12-21',null,args->>'staffEmail')||
    jsonb_build_object('performance',passport_performance(null,args->>'staffEmail',true)));
  end if;
  return result;
 end $$;
 `);
 // The live revision check must fail against stubs. Omit just that check for the local fixture.
 await assert.rejects(db.exec(sql),/does not exist|Review current definition/);
 await db.exec('rollback');
 await db.exec(sql.replace(/do \$guard\$[\s\S]*?end \$guard\$;/,''));
 const boards=()=>get("passport_scoreboards('p','2026-12-21')");
 const weeks=()=>get("passport_dashboard_weeks('p','2026-12-21',false)");
 await db.exec(`
 insert into submissions values
  ('a','p','Oak','donations','day','2026-12-21',2000,'NvSP','1616',now()),
  ('b','p','Oak','vs','week','2026-12-21',1000,'NvSP','1616',now()),
  ('a','p','Oak','vs','week','2026-12-21',900,'Other','1616',now()),
  ('a','p','Oak','vs','week','2026-12-21',800,'NvSP','1111',now()),
  ('a','p','Oak','vs','week','2026-12-28',700,'NvSP','1616',now());
 `);
 assert.deepEqual(await weeks(),[{week:'2026-12-21',donations:{score:2000,partial:true}}]);
 assert.deepEqual(await boards(),[]);
 await db.exec(`
 insert into submissions select 'a','p','Oak',m,'day',date '2026-12-14'+d,10,'NvSP','1616',now()
  from generate_series(0,5) d cross join (values ('vs'),('donations')) metrics(m);
 insert into submissions values
  ('a','p','Oak','vs','day','2026-12-20',999,'NvSP','1616',now()),
  ('a','p','Oak','vs','day','2026-12-14',20,'NvSP','1616',now()),
  ('c','q','Oak','donations','week','2026-12-14',0,'NvSP','1616',now());
 `);
 assert.deepEqual(await boards(),[{kind:'contributions',day:'2026-12-14',scope:'week',rows:[
  {name:'Oak',mine:true,vs:70,donations:null},{name:'Oak',mine:false,vs:null,donations:0}]}]);
 await db.exec(`insert into submissions values
  ('a','p','Oak','vs','week','2026-12-14',80,'NvSP','1616',now()),
  ('a','p','Oak','donations','day','2026-12-20',10,'NvSP','1616',now())`);
 assert.deepEqual((await boards())[0].rows[0],{name:'Oak',mine:true,vs:80,donations:70});
 assert.equal((await weeks())[1].vs.partial,false);
 const home=await get(`passport_briefing('2026-12-21','${account}',null)`);
 assert.deepEqual(home,{week:'2026-12-14',vs:[{name:'Oak',score:80}],donations:[],storms:[],personal:{vs:{score:80},donations:{score:0}}});
 for(const expanded of [true,false]){
  const result=await get(`passport_performance('${account}',null,${expanded})`);
  assert.deepEqual(result.settings,{mg:true});
  assert.equal('reports' in result,expanded);
  assert.ok(!/eligible|overage|strategy|topVS|daily|hold|rank/i.test(JSON.stringify(result)));
 }
 const trains=await get(`train_member_rows('[{"award":"Top VS Score","name":"Pine","giftPlayerKey":"q","giftName":"Oak","reason":"Save Week VS · 6/6 · 999 above","translations":{"fr":"999"}},{"reason":"Team support"}]')`);
 assert.equal(trains[0].reason,'Gift from Pine · VS performance');
 assert.equal(trains[1].reason,'Team support');
 assert.ok(!/999|6\/6|translations/.test(JSON.stringify(trains)));
 await assert.rejects(get("nova_score_store_before_bonus('member-leaderboards','{}')"),/Access denied/);
 await db.exec(`insert into submissions values ('a','p','Oak','vs','week',date_trunc('week',current_date)::date-7,40,'NvSP','1616',now())`);
 // Leadership sign-in loses the view argument before reaching the dispatcher.
 // Exercise the no-view branch with the same local variable as production.
 const handoff=()=>get(`nova_score_store_before_bonus('member-leaderboards','{"staffEmail":"lead@example.invalid"}')`);
 await assert.rejects(handoff(),err=>err.code==='42702'&&/column reference "d" is ambiguous/.test(err.message));
 await assert.rejects(db.exec(repair),/Review score dispatcher/);
 await db.exec('rollback');
 const fixtureRevision=await get("(select md5(prosrc) from pg_proc where oid='nova_score_store_before_bonus(text,jsonb)'::regprocedure)");
 const patch=repair.replace('a73061d76b256ba1a37f0aa4a6becc2a',fixtureRevision);
 await db.exec(patch);await db.exec(patch);
 const expanded=await handoff();
 assert.ok(expanded.home.performance.weeks.length);
 assert.ok(expanded.home.performance.reports.length);
 await assert.rejects(get(`nova_score_store_before_bonus('member-leaderboards','{"staffEmail":"nobody@example.invalid"}')`),/Access denied/);
 const legacy=await get(`nova_score_store_before_bonus('member-leaderboards','{"accountId":"${account}"}')`);
 assert.ok(legacy.periods.length);
 assert.deepEqual(expanded.periods,legacy.periods);
 for(const period of legacy.periods){
  assert.equal(period.periodType,'week');
  for(const row of period.rows)assert.deepEqual(Object.keys(row).sort(),['name','score']);
 }
 console.log('Weekly contributions, partial and missing scores, identities, access, legacy response and train gifts passed.');
} finally {await db.close();}
