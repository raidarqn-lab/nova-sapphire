import {createHandler} from '../supabase/functions/sapphire-dig/index.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
await db.exec(`create role service_role;create role anon;create role authenticated;
create schema nova_scout_private;create schema nova_evidence_private;
create table nova_evidence_private.dig_subscriptions(wanted boolean,pending boolean);
create table nova_scout_private.reward_lists(ref text primary key,category text,observed bigint,snapshot jsonb);
create index reward_by_category on nova_scout_private.reward_lists(category,observed desc,ref desc);`);
await db.exec(await readFile(new URL('../supabase/migrations/20270101220000_scout_dig_posts.sql',import.meta.url),'utf8'));
const rpc=async(op,args={})=>(await db.query('select public.sapphire_scout_post($1,$2) result',[op,args])).rows[0].result;
const channel='1581894205918285894',role='1581888866619498557',posts=[];
const now=Date.now(),trace={mapMs:now};
async function add(key,fields={},age=0){
 await db.query("insert into nova_scout_private.reward_lists values($1,'dig',$2,$3)",[key.repeat(64),Math.floor(now/1000)-age,
 {label:'Regular dig',senderUid:'123',sender:'Mei @everyone',claims:[],digTraces:[trace,trace],...fields}]);
}
await add('a');assert.deepEqual(await rpc('next'),{});
await db.exec('insert into nova_evidence_private.dig_subscriptions values(true,false)');
await add('b',{},80);await add('c',{claims:[{}]});await add('d',{digTraces:[trace,{...trace,endMs:now}]});
await add('e',{label:'Drone dig',senderUid:undefined,sharedBy:'Wrong',digTraces:[{shares:[{atMs:now}]}]});
const handler=createHandler({DISCORD_CLIENT_ID:'1581889073814044714',DISCORD_DIG_ROLE_ID:role,DISCORD_CLIENT_SECRET:'mock',DISCORD_BOT_TOKEN:'mock',SUPABASE_URL:'https://mock'},async(url,opts)=>{
 if(url.endsWith('/sapphire_dig_alert'))return Response.json({ok:true});
 if(url.endsWith('/sapphire_scout_live')){const {op,args}=JSON.parse(opts.body);return Response.json((await db.query('select public.sapphire_scout_live($1,$2) result',[op,args])).rows[0].result);}
 if(url.endsWith('/sapphire_scout_wake')){const {op,args}=JSON.parse(opts.body);return Response.json((await db.query('select public.sapphire_scout_wake($1,$2) result',[op,args])).rows[0].result);}
 if(url.endsWith('/sapphire_scout_post')){const {op,args}=JSON.parse(opts.body);return Response.json(await rpc(op,args));}
 if(url.endsWith('/messages?limit=30'))return Response.json([]);
 assert.ok(url.endsWith('/channels/'+channel+'/messages'));
 posts.push(JSON.parse(opts.body));
 return posts.length===1?new Response(null,{status:503}):Response.json({channel_id:channel,id:'100000000000000001'});
});
const poll=()=>handler(new Request('https://mock',{method:'POST',body:JSON.stringify({poll:'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'})}));
await poll();await poll();await poll();assert.equal(posts.length,2);
await db.exec("update nova_evidence_private.scout_dig_posts set reserved_at=now()-interval '16 seconds'");
await poll();await poll();assert.equal(posts.length,3);assert.equal(posts[0].nonce,posts[2].nonce);
assert.match(posts.find(p=>p.content.includes('🚁')).content,/Drone dig/);
assert.ok(posts.some(p=>p.content.includes('Mei')));
for(const p of posts){assert.deepEqual(p.allowed_mentions,{parse:[],roles:[role]});assert.doesNotMatch(p.content,/Wrong|@everyone/);}
await db.exec(`create schema net; create table net.messages(body jsonb);
create function net.http_post(url text,body jsonb,timeout_milliseconds int) returns void language sql as $$insert into net.messages values($2)$$;
create table nova_evidence_private.dig_config(client_id text);insert into nova_evidence_private.dig_config values('1581889073814044714');`);
await db.exec(await readFile(new URL('../supabase/migrations/20270101220100_scout_dig_wake.sql',import.meta.url),'utf8'));
await add('f');
await db.exec("update nova_scout_private.reward_lists set snapshot=snapshot where ref like 'f%'");
const messages=(await db.query('select body from net.messages')).rows;
assert.equal(messages.length,1);
const wake=()=>handler(new Request('https://mock',{method:'POST',body:JSON.stringify(messages[0].body)}));
assert.equal((await wake()).status,200);assert.equal(posts.length,4);
assert.equal((await wake()).status,400);assert.equal(posts.length,4);
await db.exec(`create table nova_scout_private.devices(id int,enabled boolean,fingerprint text);
create table nova_scout_private.stats_publishers(device_id int,enabled boolean);
create table nova_scout_private.leader_sessions(actor text,challenge text,approved_at timestamptz,ended_at timestamptz,expires_at timestamptz);
create table nova_evidence_private.hub_staff(email text,status text,role text,alliances jsonb);
insert into nova_evidence_private.hub_staff values('test','active','master','[]');
insert into nova_scout_private.stats_publishers values(1,true);`);
await db.exec(await readFile(new URL('../supabase/migrations/20270101222500_scout_live.sql',import.meta.url),'utf8'));
const {createHash}=await import('node:crypto');
const hash=v=>createHash('sha256').update(v).digest('hex');
await db.query('insert into nova_scout_private.devices values(1,true,$1)',[hash('1'.repeat(64))]);
await db.query("insert into nova_scout_private.leader_sessions values('test',$1,now(),null,now()+interval '1 hour')",[hash('2'.repeat(64))]);
await db.exec(await readFile(new URL('../supabase/migrations/20270101224500_scout_open_rewards.sql',import.meta.url),'utf8'));
const direct=(key,age=31000,auth='1',extra={})=>handler(new Request('https://mock',{method:'POST',
 headers:{authorization:'Bearer '+auth.repeat(64)+'.'+'2'.repeat(64)},
 body:JSON.stringify({live:{ref:key.repeat(64),owner:'Scout Owner',kind:'drone',seen:now,created:now-age,...extra}})}));
assert.equal((await direct('1',31000,'0')).status,400);
await direct('2',46000,'1',{activeUntil:now-1000});await direct('c');await direct('d');await direct('f');
assert.equal(posts.length,4);
assert.equal((await direct('1')).status,200);await direct('1');await add('1');await poll();
assert.equal(posts.length,5);assert.match(posts.at(-1).content,/Drone dig.*Scout Owner/);
await direct('3',112100,'1',{tile:448493,activeUntil:now+23000});
assert.match(posts.at(-1).content,/X492 Y448/);
await direct('4',360000,'1',{tile:448493,claimed:20,activeUntil:now+60000});assert.equal(posts.length,6);
await direct('c',360000,'1',{tile:448493,claimed:1,activeUntil:now+60000});assert.equal(posts.length,7);
assert.match(posts.at(-1).content,/unclaimed/);
await add('5',{claims:[{}]});
await db.query('insert into nova_evidence_private.dig_rechecks(ref,tile,claimed) values($1,448493,1)',['5'.repeat(64)]);
await poll();await poll();assert.equal(posts.length,8);
await db.close();console.log('Scout alerts passed');
