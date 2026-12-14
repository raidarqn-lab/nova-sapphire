import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
try{
 const migrate=async name=>db.exec(await readFile(new URL('../supabase/migrations/'+name+'.sql',import.meta.url),'utf8'));
 await db.exec(`
 create role anon; create role authenticated; create role service_role;
 create schema nova_evidence_private;create schema transfer_private;create schema cron;create schema net;
 create function cron.schedule(text,text,text) returns int language sql as $$select 1$$;
 create function net.http_post(url text,body jsonb,timeout_milliseconds int) returns int language sql as $$select 1$$;
 create table transfer_private.portal_records(kind text,key text,payload jsonb);
 insert into transfer_private.portal_records values ('players','a','{"alliance":"NvSP"}'),('players','b','{"alliance":"NvSP"}');
 create function nova_evidence_private.is_current_nvsp(p jsonb) returns boolean language sql as $$select coalesce(p->>'alliance'='NvSP',false)$$;
 create function nova_evidence_private.member_intake_action(action text,args jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
 declare player text:=args->>'sessionPlayer'; p jsonb;d jsonb;squads jsonb;
 begin
 select payload into p from transfer_private.portal_records where kind='players' and key=player;
 if not nova_evidence_private.is_current_nvsp(p) then return '{"error":"not_member"}';end if;
 if action in ('member-intake-get','hub-squad-history') then
  return jsonb_build_object('playerName',p->>'name','avatarUrl',p->>'avatarUrl');
 end if;
 d:=args->'data';squads:=d->'squads';
 return jsonb_build_object('squads',squads);
 end $$;`);
 await migrate('20261214040728_passport_discord');
 await migrate('20261214041238_sapphire_dig_role');
 const query=async(sql,...params)=>(await db.query(sql,params)).rows[0].result;
 const member=(data,k='a')=>query('select nova_evidence_private.member_intake_action($1,$2) as result',
  data?'member-intake-save':'member-intake-get',JSON.stringify({sessionPlayer:k,data}));
 const api=(op,args)=>query('select public.sapphire_dig_service($1,$2) as result',op,JSON.stringify(args));
 const id='123456789123456789';
 const request=async(key='a')=>(await member({digAlerts:true},key)).state;
 const claim=async()=>{
  await db.exec('select nova_evidence_private.dispatch_dig_sync()');
  const ticket=await query('select job_token as result from nova_evidence_private.dig_config');
  const jobs=(await api('claim',{ticket})).jobs;
  assert.deepEqual((await api('claim',{ticket})).jobs,[]);
  return jobs;
 };
 assert.equal((await member()).dig,null);
 assert.equal(await request(),undefined);
 await db.exec("update nova_evidence_private.dig_config set client_id='123456789123456780'");
 assert.equal((await member()).dig.enabled,false);
 assert.equal((await member({digAlerts:true,discordUsername:'sage'})).error,'invalid_details');
 const old=await request(),state=await request();
 assert.equal((await api('verify',{state:old})).valid,false);
 assert((await api('link',{state,id})).ok);
 assert.equal((await api('link',{state,id})).ok,false);
 assert.equal((await api('link',{state:await request('b'),id})).ok,false);
 const [job]=await claim();
 assert(job.add&&job.id===id);
 await member({digAlerts:false});
 await api('ack',job);
 assert.deepEqual((await member()).dig,{enabled:false,pending:true});
 const [undo]=await claim();assert.equal(undo.add,false);
 await api('ack',undo);
 assert.equal((await member()).dig.pending,false);
 assert((await api('link',{state:await request(),id})).ok);
 await api('ack',(await claim())[0]);
 await db.exec("update transfer_private.portal_records set payload='{}' where key='a'");
 assert.equal((await member()).error,'not_member');
 await db.exec("update transfer_private.portal_records set payload='{\"alliance\":\"NvSP\"}' where key='a'");
 const [remove]=await claim();
 assert.equal(remove.add,false);
 await api('ack',remove);
 assert.equal((await member()).dig.enabled,false);
 const late=await request();
 await db.exec("delete from transfer_private.portal_records where key='a'");
 assert.equal((await api('link',{state:late,id})).ok,false);
 for(const role of ['anon','authenticated','service_role']){
  assert.equal(await query("select has_function_privilege($1,'public.sapphire_dig_service(text,jsonb)','execute') as result",role),role==='service_role');
 }
 console.log('Disabled setup, one-time state, identity uniqueness, retries, removal races, departures, rejoin and service permissions passed');
}finally{await db.close();}
