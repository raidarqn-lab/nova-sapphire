import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
try{
 const sql=await readFile(new URL('../supabase/migrations/20261214040728_passport_discord.sql',import.meta.url),'utf8');
 await db.exec(`
 create role anon; create role authenticated;
 create schema nova_evidence_private;
 create function nova_evidence_private.is_current_nvsp(p jsonb) returns boolean language sql as $$select p->>'alliance'='NvSP'$$;
 create function nova_evidence_private.member_intake_action(action text,args jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
 declare player text:=args->>'sessionPlayer'; p jsonb:=args->'profile';d jsonb;squads jsonb;
 begin
 if player is null then return '{"error":"invalid_session"}';end if;
 if not nova_evidence_private.is_current_nvsp(p) then return '{"error":"not_member"}';end if;
 if action in ('member-intake-get','hub-squad-history') then
  return jsonb_build_object('playerName',p->>'name','avatarUrl',p->>'avatarUrl');
 end if;
 d:=args->'data';squads:=d->'squads';
 return jsonb_build_object('squads',squads);
 end $$;
 `);
 await db.exec(sql);await db.exec(sql);
 const call=async (action,args={})=>(await db.query('select nova_evidence_private.member_intake_action($1,$2) as result',
  [action,JSON.stringify({profile:{alliance:'NvSP'},sessionPlayer:'a',...args})])).rows[0].result;
 const read=async player=>(await call('member-intake-get',{sessionPlayer:player})).discord;
 const save=(discordUsername,revision,args={})=>call('member-intake-save',{data:{discordUsername},revision,...args});
 assert.deepEqual(await read('a'),{username:null,asked:false,revision:0});
 for(const name of [null,3,'x','bad user','a..b','a#1234','a'.repeat(33)])assert.equal((await save(name,0)).error,'invalid_details');
 assert.equal((await save('name',0,{sessionPlayer:null})).error,'invalid_session');
 assert.equal((await save('name',0,{profile:{alliance:'other'}})).error,'not_member');
 assert.equal((await save('@Nova.Sage',0,{playerKey:'b'})).discord.username,'nova.sage');
 assert.equal((await read('b')).asked,false);
 assert.equal((await save('outdated',0)).error,'record_changed');
 assert.equal((await save('willow_2',1)).discord.username,'willow_2');
 assert.equal((await call('hub-squad-history')).discord,null);
 assert.deepEqual(await call('member-intake-save',{data:{squads:[1]}}),{squads:[1]});
 assert.deepEqual((await save('',2)).discord,{username:null,asked:true,revision:3});
 assert.equal((await save('',0,{sessionPlayer:'b'})).discord.asked,true);
 for(const role of ['anon','authenticated']){
  const r=await db.query(`select has_table_privilege('${role}','nova_evidence_private.passport_discord','select') as allowed,
   has_function_privilege('${role}','nova_evidence_private.save_passport_discord(text,jsonb,bigint)','execute') as write`);
  assert.deepEqual(r.rows[0],{allowed:false,write:false});
 }
 console.log('Private contact updates, skip, clear, stale writes, roster and role checks passed');
}finally{await db.close();}
