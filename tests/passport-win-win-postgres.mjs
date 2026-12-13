// Run in an isolated PostgreSQL instance with PGLITE_MODULE pointing at PGlite.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
try{
 const migration=await readFile(new URL('../supabase/migrations/20261213224116_passport_win_win_matches.sql',import.meta.url),'utf8');
 await db.exec(`
 create schema nova_evidence_private;
 create schema transfer_private;
 create table transfer_private.portal_records(kind text,key text,payload jsonb);
 create table nova_evidence_private.win_win_pairs(id int,engineer_key text,war_leader_key text,ended_at date);
 create function nova_evidence_private.is_current_nvsp(p jsonb) returns boolean language sql as
 $$select p->>'alliance'='NvSP'$$;
 insert into transfer_private.portal_records values
 ('players','e','{"name":"Oak","alliance":"NvSP"}'),
 ('players','w','{"name":"Ash","alliance":"NvSP"}'),
 ('players','other','{"name":"Pine","alliance":"NvSP"}'),
 ('players','out','{"name":"Former","alliance":"Other"}');
 insert into nova_evidence_private.win_win_pairs values
 (1,'e','w',null),(2,'e','other',current_date),(3,'out','other',null),(4,'other','missing',null);
 create function nova_evidence_private.win_win_action(action text,args jsonb) returns jsonb
 language plpgsql security definer set search_path='' as $$
 declare player text:=args->>'fixture'; result jsonb; candidates jsonb:='[]';
 begin
 if player is null or not exists(select 1 from transfer_private.portal_records where kind='players' and key=player and nova_evidence_private.is_current_nvsp(payload)) then return '{"error":"not_member"}';end if;
 return jsonb_build_object('pair',result,'candidates',candidates,'canChoose',false);
 end $$;
 `);
 await db.exec(migration);
 await db.exec(migration);
 const read=async fixture=>(await db.query("select nova_evidence_private.win_win_action('member-win-win-get',$1::jsonb) as data",[JSON.stringify({fixture})])).rows[0].data;
 for(const key of [undefined,'out','unknown'])assert.deepEqual(await read(key),{error:'not_member'});
 for(const key of ['e','w','other'])assert.deepEqual(await read(key),{
  pair:null,candidates:[],canChoose:false,matches:[{engineer:'Oak',leader:'Ash',mine:key!=='other'}]
 });
 await db.exec('update nova_evidence_private.win_win_pairs set ended_at=current_date');
 assert.deepEqual((await read('other')).matches,[]);
 console.log('Win Win migration, access and response checks passed');
}finally{await db.close();}
