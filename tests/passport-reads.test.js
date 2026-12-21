import test from 'node:test';
import assert from 'node:assert/strict';
import {memberRead,checked,transient} from '../public/passport-reads.js';
import {languages} from '../public/passport-language.js';
import {readLabels} from '../public/brief-status.js';

test('retry only transport failures and temporary responses',()=>{
 for(const status of [400,401,403,404,409,422,429])assert.equal(transient({status}),false);
 for(const status of [408,500,502,503,504])assert.throws(()=>checked({status}),transient);
 assert(transient(new TypeError('fetch')));
 assert(!transient(new SyntaxError()));
 assert(!transient(new DOMException('cancelled','AbortError')));
 for(const lang of Object.keys(languages)){
  assert.equal(readLabels(lang).length,4);
  if(lang!=='en')assert.notDeepEqual(readLabels(lang),readLabels('en'));
 }
});

test('at most two reads, active report first, bounded retries and no cross-account reply',async t=>{
 let token='first';
 const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:()=>JSON.stringify({token})}});
 t.after(()=>{if(original)Object.defineProperty(globalThis,'sessionStorage',original);else delete globalThis.sessionStorage});
 const order=[],gate=Promise.withResolvers();
 const run=(name,priority)=>memberRead(token,async()=>{order.push(name);await gate.promise;return name},{priority});
 const all=[run('scores',1),run('train',1),run('rules',0),run('weekly',2)];
 assert.deepEqual(order,['scores','train']);
 gate.resolve();await Promise.all(all);
 assert.deepEqual(order,['scores','train','weekly','rules']);
 for(const status of [403,503]){
  let attempts=0;
  await assert.rejects(memberRead(token,()=>{attempts++;checked({status})}),{status});
  assert.equal(attempts,status===503?2:1);
 }
 const deferred=Promise.withResolvers();
 const reply=memberRead(token,()=>deferred.promise);
 token='second';deferred.resolve('private');
 await assert.rejects(reply,{status:401});
 assert.equal(await memberRead(token,()=>2),2);
});
