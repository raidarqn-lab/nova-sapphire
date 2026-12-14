// Run in isolation with PGLITE_MODULE pointing at PGlite.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
try{
 const sql=await readFile(new URL('../supabase/migrations/20261213225825_passport_meteorite_standings.sql',import.meta.url),'utf8');
 const id='00000000-0000-0000-0000-000000000001';
 await db.exec(`
 create role anon; create role authenticated;
 create schema nova_evidence_private;
 create table nova_evidence_private.admin_identities(email text,player_key text);
 create table nova_evidence_private.member_links(account_id uuid,player_key text,active boolean);
 insert into nova_evidence_private.admin_identities values ('lead@example.test','p2');
 insert into nova_evidence_private.member_links values ('${id}','p1',true),('${id}','p2',false);
 create table nova_evidence_private.meteorite_results(event_day date,round_no int,board text,place int,tag text,label text,score text,server text,player_key text);
 create function nova_evidence_private.passport_weekly(date) returns jsonb language sql as $$select '{"vs":[],"storms":[],"meteoriteRounds":[]}'::jsonb$$;
 create function nova_evidence_private.nova_score_store_before_bonus(action text,args jsonb) returns jsonb language plpgsql as $$
 declare member_ok boolean:=args ? 'valid'; result jsonb:='{}';
 begin
 if not member_ok then raise exception 'Access denied';end if;
 if args->>'view'='passport-home' then return jsonb_build_object('home',nova_evidence_private.passport_weekly(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date));end if;
 if args->>'staffEmail' is not null then result:=result||jsonb_build_object('home',nova_evidence_private.passport_weekly(((now() at time zone 'America/Los_Angeles')+interval '5 hours')::date));end if;
 return result;end $$;`);
 await db.exec(sql);await db.exec(sql);
 const read=async args=>(await db.query("select nova_evidence_private.nova_score_store_before_bonus('member-leaderboards',$1::jsonb) as r",[JSON.stringify(args)])).rows[0].r;
 const member={valid:true,view:'passport-home',accountId:id};
 await assert.rejects(read({view:'passport-home'}),/Access denied/);
 assert.deepEqual((await read(member)).home.meteoriteStandings,[]);
 await db.exec(`insert into nova_evidence_private.meteorite_results values
 ('2026-12-01',1,'player',1,'NvSP','Older','5M','1616','p1'),
 ('2026-12-12',1,'player',4,'NvSP','Star','3.10M','1616','p1'),
 ('2026-12-12',2,'player',98,'NvSP','Star','975K','1616','p1'),
 ('2026-12-12',1,'player',5,'Blue','Star','3M','1601','p2'),
 ('2026-12-12',2,'player',1,'Blue','River','7M','1578',null),
 ('2026-12-12',1,'alliance',1,'NvSP','Nova Sapphire','12000000',null,null),
 ('2026-12-12',1,'alliance',2,'Blue','Blue Team','11000000',null,null),
 ('2026-12-12',2,'alliance',8,'Other','Outside','125000',null,null)`);
 const {meteoriteStandings:rows,...legacy}=(await read(member)).home;
 assert.deepEqual(legacy,{vs:[],storms:[],meteoriteRounds:[]});
 assert.equal(rows.length,7);
 assert.deepEqual(rows.filter(r=>r.mine).map(r=>r.rank),[4,98]);
 assert.equal(rows.find(r=>r.rank===98).alliance,'Nova Sapphire');
 assert.equal(rows[0].server,'1616');
 assert.equal(rows[1].server,null);
 assert.equal(rows.find(r=>r.name==='River').alliance,null);
 assert.deepEqual(Object.keys(rows[0]).sort(),['alliance','board','date','mine','name','rank','round','score','server','tag']);
 const leader=(await read({staffEmail:'LEAD@example.test',valid:true})).home.meteoriteStandings;
 assert.deepEqual(leader.filter(r=>r.mine).map(r=>r.rank),[5]);
 for(const role of ['anon','authenticated']){
  const result=await db.query("select has_function_privilege($1,'nova_evidence_private.passport_meteorite(uuid,text)','execute') ok",[role]);
  assert.equal(result.rows[0].ok,false);
 }
 // Apply the actual follow-up migration to both forms of the gated RPC.
 const briefing=await readFile(new URL('../supabase/migrations/20261214011920_passport_daily_briefing.sql',import.meta.url),'utf8');
 await db.exec(`
  create schema transfer_private;
  create table transfer_private.portal_records(kind text,key text,payload jsonb);
  insert into transfer_private.portal_records select 'players','p'||i,'{"name":"Star"}' from generate_series(1,9) i;
  create or replace function nova_evidence_private.passport_weekly(date) returns jsonb language sql as
   $$select '{"week":"2026-12-07","vs":[],"donations":[],"storms":[]}'::jsonb$$;
  create function nova_evidence_private.train_previous_scores(date) returns table(player_key text,vs int,donations int)
   language sql as $$select 'p'||i,i*10,case when i<=2 then 200 else 0 end from generate_series(1,10) i where $1='2026-12-14'$$;
 `);
 await db.exec(briefing);await db.exec(briefing);
 await assert.rejects(read({view:'passport-home',accountId:id}),/Access denied/);
 const result=(await read(member)).home;
 assert.deepEqual(result.personal,{vs:{rank:9,score:10},donations:{rank:1,score:200}});
 assert.deepEqual(result.meteoriteStandings,rows);
 assert.deepEqual(result.vs,[]);
 assert.deepEqual((await read({...member,accountId:null})).home.personal,{});
 assert.equal((await read({staffEmail:'LEAD@example.test',valid:true})).home.personal.vs.rank,8);
 await db.exec(`update nova_evidence_private.member_links set active=true`);
 assert.deepEqual((await read(member)).home.personal,{});
 for(const role of ['anon','authenticated']){
  const result=await db.query("select has_function_privilege($1,'nova_evidence_private.passport_briefing(date,uuid,text)','execute') ok",[role]);
  assert.equal(result.rows[0].ok,false);
 }
 console.log('Briefing week, private ranks, ties, duplicate names, access and grants passed');
 console.log('Meteorite RPC membership, handoff, fields, grants, gaps and round checks passed');
}finally{await db.close();}
