// Exercise the exact reviewed shared handler with no network in its VM.
// Pass the private v45 source as the only argument, never a token or secret.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {withTrainPortraits} from '../supabase/member-train-portraits/build.mjs';
const source=readFileSync(process.argv[2],'utf8');
assert.throws(()=>withTrainPortraits(source+' '),/Review/);
const code=withTrainPortraits(source);
const host='https://fixture.invalid',origin='https://nova.join1616.com';
const fakeEnv={FIREBASE_PROJECT_ID:'fixture',FIREBASE_API_KEY:'fixture',SUPABASE_URL:host,SUPABASE_SECRET_KEYS:JSON.stringify({default:'sb_secret_offline'})};
const bucket='/storage/v1/object/sign/nova-player-photos',train='/rest/v1/rpc/nova_train_store';
const week='2026-12-21',actor='00000000-0000-0000-0000-000000000001';
const a='00000000-0000-0000-0000-000000000002',b='00000000-0000-0000-0000-000000000003';
const rows=[
 {day:0,slot:1,departureIndex:3,playerKey:'a',vipPlayerKey:'b',portraitAsset:a,vipPortraitAsset:b,notes:'private'},
 {day:1,slot:2,departureIndex:0,playerKey:'b',vipPlayerKey:null,portraitAsset:b,vipPortraitAsset:'../../untrusted'}
];
let serve,mode='',calls=[],unexpected=0;
const fetch=async(url,init)=>{
 const {origin:to,pathname}=new URL(url);
 const args=JSON.parse(init.body);
 calls.push({pathname,args});
 if(to===host&&pathname==='/functions/v1/nova-auth'){
  return mode==='expired'?Response.json({}, {status:401}):Response.json({user:{id:actor}});
 }
 if(to===host&&init.method==='POST'&&init.headers.apikey===fakeKey){
  if(pathname==='/rest/v1/rpc/nova_member_handoff'&&args.action==='session')return Response.json({id:actor,leaderEmail:'lead@test.invalid'});
  if(pathname==='/rest/v1/rpc/nova_bounty_store'&&args.action==='access')return Response.json({ok:true});
  if(pathname===train){
   if(mode==='denied')return Response.json({code:'P0001',message:'Access denied'},{status:400});
   if(mode==='failed')return Response.json({message:'internal failure'},{status:500});
   if(args.action==='member-trains')return Response.json([{week,rows:[]}]);
   if(args.action==='member-train-portraits')return Response.json({week,rows:mode==='empty'?[]:rows});
  }
  if(pathname===bucket){
   if(mode==='storage')return Response.json({},{status:503});
   return Response.json(args.paths.map(path=>({path,signedURL:mode==='wrong-copy'?'/object/sign/other/'+path+'?token=bad':
    '/object/sign/nova-player-photos/'+path+'?token=test.token-1'})).reverse());
  }
 }
 unexpected++;
 throw Error('Unexpected request blocked');
};
const fakeKey=JSON.parse(fakeEnv.SUPABASE_SECRET_KEYS).default;
runInNewContext(code.replace(/^export /gm,''),{
 Deno:{serve:f=>{serve=f},env:{get:k=>fakeEnv[k]}},fetch,Response,Request,Headers,URL,TextDecoder,TextEncoder,AbortSignal
});
const request=async(body={},status=200,token='a'.repeat(64))=>{
 calls=[];
 const result=await serve(new Request(host,{method:'POST',headers:{origin,'Content-Type':'application/json','X-Nova-Session':'Bearer '+token},
  body:JSON.stringify({action:'member-trains',...body})}));
 assert.equal(result.status,status,calls.map(c=>c.pathname).join(","));
 assert.equal(result.headers.get('cache-control'),'no-store');
 return result.json();
};
const input={portraitWeek:week};
assert.deepEqual(await request(),[{week,rows:[]}]);
assert.equal(calls.length,3);
assert.equal(calls[2].args.action,'member-trains');
const result=await request({...input,accountId:'fake',staffEmail:'fake',leaderEmail:'fake',playerKey:'fake',portraitAsset:'fake'});
assert.equal(calls.length,4);
assert.deepEqual(calls[2].args,{action:'member-train-portraits',args:{accountId:actor,week}});
assert.deepEqual(calls[3].args,{paths:['game/'+a,'game/'+b],expiresIn:900});
assert.equal(result.rows[0].portrait,host+bucket+'/game/'+a+'?token=test.token-1');
assert.equal(result.rows[0].vipPortrait,host+bucket+'/game/'+b+'?token=test.token-1');
assert.equal(result.rows[1].portrait,result.rows[0].vipPortrait);
assert.equal(result.rows[1].vipPortrait,null);
assert.doesNotMatch(JSON.stringify(result),/Asset|private|untrusted|fake/);
await request(input,200,'lm_'+'a'.repeat(64));
assert.deepEqual(calls[1].args,{action:'member-train-portraits',args:{staffEmail:'lead@test.invalid',week}});
for(const portraitWeek of [null,[],{week},'2026-12-22','2026-02-30','2026-02-29','2026-12-21T00:00Z']){
 await request({portraitWeek},400);
 assert.equal(calls.length,2);
}
await request({action:'member-train-portraits'},403);
assert.equal(calls.length,1);
for(const [scenario,status] of [['expired',401],['denied',403],['failed',503],['empty',200]]){
 mode=scenario;
 const answer=await request(input,status);
 if(mode==='empty')assert.deepEqual(answer,{week,rows:[]});
 assert.ok(calls.every(c=>c.pathname!==bucket));
}
for(mode of ['storage','wrong-copy']){
 const {rows}=await request(input);
 assert.ok(rows.every(row=>row.portrait===null&&row.vipPortrait===null));
}
assert.equal(unexpected,0);
console.log('Bundled handler passed verified sessions, published week, one signed batch, denied requests, recovery and unchanged Home calls.');
