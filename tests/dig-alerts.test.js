import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from '../supabase/functions/sapphire-dig/index.js';
import {setLocale,languages} from '../public/passport-language.js?v=zh-1';
import {digLabel} from '../public/dig-alerts.js';

const guild='1459979477693239328',role='100000000000000001',id='100000000000000002';
const state='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const env={DISCORD_CLIENT_ID:'100000000000000003',DISCORD_CLIENT_SECRET:'example',DISCORD_BOT_TOKEN:'test-only',DISCORD_DIG_ROLE_ID:role,
 SUPABASE_URL:'https://example.test',SUPABASE_SERVICE_ROLE_KEY:'simulated'};
const run=(handler,payload)=>handler(new Request('https://example.test/',{method:'POST',headers:{origin:'https://nova.join1616.com'},body:JSON.stringify(payload)}));
test('all eleven locales have a dig alert switch',()=>{
 const labels=Object.keys(languages).map(lang=>{setLocale(lang);return digLabel();});
 assert.equal(labels.length,11);assert.ok(labels.every(Boolean));
 setLocale('en');
});
test('account linking uses the OAuth profile and checks Nova Family membership',async()=>{
 const calls=[];
 const handler=createHandler(env,async(url,options)=>{
  calls.push(url);
  if(url.startsWith(env.SUPABASE_URL)){
   const {op,args}=JSON.parse(options.body);
   if(op==='verify')return Response.json({valid:args.state===state});
   return Response.json({ok:op==='link'&&args.id===id});
  }
  if(url.endsWith('/oauth2/token'))return Response.json({access_token:'simulated'});
  if(url.endsWith('/users/@me'))return Response.json({id});
  return new Response(null,{status:url.endsWith('/guilds/'+guild+'/members/'+id)?200:404});
 });
 assert.equal((await run(handler,{code:'abc',state:'bogus'})).ok,false);
 assert.equal(calls.length,0);
 assert((await run(handler,{code:'abc',state,id:'wrong'})).ok);
 assert.equal(calls.length,5);
});
test('one role only, no edits on bad tickets, permission changes or failed Discord writes',async()=>{
 const edits=[],acks=[];
 let permissions='8',status=204;
 const handler=createHandler(env,async(url,options)=>{
  if(url.startsWith(env.SUPABASE_URL)){
   const {op,args}=JSON.parse(options.body);
   if(op==='claim')return Response.json({jobs:args.ticket===state?[{id,add:true,lease:state},{id,add:false,lease:state}]:[]});
   if(op==='ack')acks.push(args);
   return Response.json({ok:true});
  }
  if(url.endsWith('/roles'))return Response.json([{id:role,name:'dig',permissions}]);
  edits.push([url,options.method]);
  return new Response(null,{status});
 });
 assert.equal((await run(handler,{ticket:'invalid'})).ok,false);
 assert.equal((await run(handler,{ticket:state})).ok,false);
 assert.equal(edits.length,0);
 permissions='0';
 await run(handler,{ticket:state,role:'wrong',guild:'wrong'});
 assert.deepEqual(edits,['PUT','DELETE'].map(method=>['https://discord.com/api/v10/guilds/'+guild+'/members/'+id+'/roles/'+role,method]));
 assert.equal(acks.length,2);
 status=429;await run(handler,{ticket:state});
 assert.equal(acks.length,2);
 assert.equal(edits.length,3);
});
