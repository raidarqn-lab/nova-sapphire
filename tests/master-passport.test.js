import test from 'node:test';
import assert from 'node:assert/strict';
import {connect} from '../public/master-passport.js';

function fixture(t){
 const portal='https://portal.join1616.com';
 const messages=[],listeners=new Map();
 const element=()=>({dataset:{},removeAttribute(){},setAttribute(){},append(){},replaceChildren(...children){this.children=children},prepend(strip){this.strip=strip}});
 const source={postMessage(message,target){assert.equal(target,portal);messages.push(message)},focus(){}};
 const win={opener:source,addEventListener:(event,fn)=>listeners.set(event,fn),removeEventListener:event=>listeners.delete(event),close(){}};
 win.top=win.self=win;
 const doc={body:element(),documentElement:element(),createElement:element,getElementById:element,addEventListener(){}};
 globalThis.window=win;globalThis.document=doc;
 t.after(()=>{delete globalThis.window;delete globalThis.document});
 function reply(data,status=200,overrides={}){
  const {id,nonce}=messages.at(-1);
  listeners.get('message')({source,origin:portal,data:{type:'nova-master-response',nonce,id,status,data},...overrides});
 }
 const identity={playerRef:'player-1',playerName:'Juniper',expiresAt:new Date(Date.now()+120000).toISOString()};
 return {messages,reply,identity,doc,source};
}

test('only the paired Hub tab can open a Passport, and only permitted fields leave the form',async t=>{
 const {messages,reply,identity}=fixture(t);
 const opening=connect('test-correlation');
 assert.equal(messages[0].action,'open');
 reply({},403,{source:{}});reply({},403,{origin:'https://example.invalid'});
 reply({},403,{data:{type:'nova-master-ended',nonce:'another'}});
 reply(identity);
 const bridge=await opening;
 t.after(()=>bridge.end());
 assert.equal(bridge.current().playerName,'Juniper');
 await assert.rejects(bridge.request('member-password-change'),{status:405});
 assert.equal(messages.length,1);
 const saving=bridge.request('member-intake-save',{revision:7,playerKey:'wrong',data:{hqLevel:35,planning:{},password:'never',coupons:0}});
 assert.deepEqual(messages[1].body,{revision:7,data:{hqLevel:35,coupons:0}});
 reply({},409);
 await assert.rejects(saving,{status:409});
 assert.equal(bridge.current().playerRef,'player-1');
 const read=bridge.request('member-intake-get');
 const other=bridge.request('member-win-win-get');
 reply({},403);
 await Promise.all([assert.rejects(read,{status:403}),assert.rejects(other,{status:403})]);
 assert.equal(bridge.current(),null);
 await assert.rejects(bridge.request('member-intake-get'),{status:401});
 assert.equal(messages.length,4);
});

test('closed Hub and missing opener terminate access without using a stored member session',async t=>{
 const {source,identity,reply,doc}=fixture(t);
 const opening=connect('fixture');
 reply(identity);
 const bridge=await opening;
 t.after(()=>bridge.end());
 source.closed=true;
 await assert.rejects(bridge.request('member-trains'),{status:401});
 assert.equal(bridge.current(),null);
 assert.match(doc.body.children[0].textContent,/Session ended/);
 window.opener=null;
 assert.equal((await connect('another')).current(),null);
});

test('master announcement filters stay in the opener bridge and never use ordinary credentials',async t=>{
 const {messages,reply,identity,source}=fixture(t);
 const keepLocation=globalThis.location;
 globalThis.location={search:'?master=launch'};
 t.after(()=>{if(keepLocation)globalThis.location=keepLocation;else delete globalThis.location});
 const post=source.postMessage;
 source.postMessage=(message,origin)=>{
  post(message,origin);
  if(message.action==='open')queueMicrotask(()=>reply(identity));
 };
 const {memberFetch,getMemberSession}=await import('../public/member-session.js?master-fixture');
 assert.equal(getMemberSession().playerName,'Juniper');
 const query={kind:'nvsp-announcements',pinned:true,label:'events',before:'fixture'};
 const read=memberFetch('https://example.invalid',{body:JSON.stringify({action:'member-content',...query})});
 assert.deepEqual(messages.at(-1).body,query);
 const expected={posts:[],allowed:true,canManage:false};
 reply(expected);
 assert.deepEqual(await (await read).json(),expected);
 const denial=memberFetch('https://example.invalid',{body:JSON.stringify({action:'member-content'})});
 reply({},403);
 await assert.rejects(denial,{status:403});
 assert.equal(getMemberSession(),null);
});
