import {test} from 'node:test';
import assert from 'node:assert/strict';
import {restrictions} from '../public/eligibility-model.js';
import {eligibilityCopy} from '../public/eligibility-copy.js';
import {mountEligibility} from '../public/member-eligibility.js';

const row={id:'12345678-1111-4000-a000-000000000000',category:'awards',version:4,award:'top-vs',
 reason:'vs-strategy',eligibleOn:'2027-01-06',incidentOn:'2026-12-29',position:null,reviewStatus:null};
const list=(...entries)=>({today:'2026-12-31',allowed:true,entries});

test('project only supported member fields and fail closed on malformed or stale responses',()=>{
 assert.deepEqual(restrictions(list()),[]);
 for(const position of [null,84]){
  const [rotation]=restrictions(list({...row,category:'rotation',award:null,position,eligibleOn:null,incidentOn:null}));
  assert.equal(rotation.position,position);assert.equal(rotation.eligibleOn,null);
 }
 assert.equal(restrictions(list({...row,category:'canyon',award:null,reason:'repeated-withdrawal'}))[0].reasonIndex,27);
 const [entry]=restrictions(list({...row,note:'secret',daily:[7],reviewMessage:'not for display'}));
 assert.deepEqual(Object.keys(entry),['id','version','category','reasonIndex','topVS','incidentOn','eligibleOn','position','startsOn','upcoming','reviewStatus']);
 assert.equal(entry.topVS,true);assert.equal(entry.incidentOn,null);
 for(const invalid of [{allowed:false},null,{},list(row,row),...[
  {reason:'private text'},{category:'other'},{award:'unknown'},{version:0},{position:1},
  {eligibleOn:'2026-12-31'},{eligibleOn:'2027-02-30'},{reviewStatus:'revoked'},{incidentOn:'2027-01-02'}
 ].map(patch=>list({...row,...patch}))])assert.throws(()=>restrictions(invalid));
});
test('repeat rotations and all-award blocks show only broad member reasons',()=>{
 for(const [reason,index] of [['vs-over',19],['vs-under',19],['vs-strategy',19],['donations-under',30],['donations',30],['performance',31]]){
  const [all]=restrictions(list({...row,award:'all',reason}));
  assert.equal(all.topVS,false);assert.equal(all.reasonIndex,index);
  assert.equal(all.incidentOn,null);assert.equal('reason' in all,false);
  const rotation={...row,category:'rotation',reason,award:null,position:84,eligibleOn:null};
  assert.equal(restrictions(list(rotation))[0].position,84);
  assert.equal(restrictions(list({...row,startsOn:'2027-01-04'}))[0].upcoming,true);
  assert.equal(restrictions(list({...row,startsOn:'2026-12-28'}))[0].upcoming,false);
 }
 assert.throws(()=>restrictions(list({...row,startsOn:'2027-01-07'})));
});
test('all Passport locales include heading, statuses, reason codes, dates and review instructions',()=>{
 const titles=new Set();
 for(const locale of ['en','pl','de','fr','es','pt','ko','vi','id','ar','zh-CN','zh-TW']){
  const labels=eligibilityCopy(locale);
  titles.add(labels[0]);assert.equal(labels.length,34);assert.ok(labels.every(Boolean));
 }
 assert.equal(titles.size,12);
});

// Exercise the mounted controls and real member read queue without any network or browser dependency.
class NodeStub{
 constructor(tag){this.tag=tag;this.dataset={};this.children=[];this.classList={toggle(){}}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(key,value){this[key]=value}
 focus(){document.activeElement=this}
 closest(){return null}
 contains(node){return node===this||this.children.some(n=>n.contains(node))}
 querySelectorAll(selector){
  const nodes=this.children.flatMap(n=>[n,...n.querySelectorAll('*')]);
  if(selector==='*')return nodes;
  return nodes.filter(n=>selector.split(',').includes(n.tag)||selector==='.'+n.className||selector==='[data-key="'+n.dataset.key+'"]');
 }
 querySelector(s){return this.querySelectorAll(s)[0]}
}
test('shared activation, double click, lost reply, pending review, refusal and session switch',async t=>{
 const initial={document:global.document,window:global.window,sessionStorage:global.sessionStorage};
 t.after(()=>Object.assign(global,initial));
 global.document=Object.assign(new EventTarget(),{createElement:tag=>new NodeStub(tag),body:new NodeStub('body')});
 global.window=new EventTarget();
 let token='one',reads=0,writes=[],mode='ready',release;
 global.sessionStorage={getItem:()=>JSON.stringify({token})};
 const host=new NodeStub('div');
 const call=async(action,args)=>{
  if(action==='member-eligibility-list'){
   reads++;
   if(mode==='deny')throw Object.assign(Error(),{status:403});
   if(mode==='slow')await new Promise(r=>release=r);
   return list({...row,reviewStatus:mode==='approved'?'upheld':mode==='ready'&&writes.length?'pending':null});
  }
  writes.push({action,...args});
  if(mode==='success')return list({...row,version:5,reviewStatus:'pending'});
  throw TypeError('Lost connection');
 };
 const activate=mountEligibility(host,{call,locale:()=> 'en',token});
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 activate();activate();await settle();assert.equal(reads,1);
 host.querySelector('.eligibility-toggle').onclick();
 host.querySelector('[data-key="review-'+row.id+'"]').onclick();
 const field=host.querySelector('textarea');
 field.value='Check my assignment';field.oninput();
 const form=host.querySelector('form');
 form.onsubmit({preventDefault(){}});form.onsubmit({preventDefault(){}});await settle();
 assert.deepEqual(writes,[{action:'member-eligibility-review',id:row.id,version:4,message:'Check my assignment'}]);
 assert.equal(host.querySelector('article'),undefined);
 const refresh=()=>host.querySelector('.eligibility-refresh').onclick();
 await refresh();assert.equal(host.querySelector('.eligibility-review').textContent,'Review requested');
 mode='deny';await refresh();assert.equal(reads,3);assert.equal(host.querySelector('article'),undefined);
 mode='success';await refresh();
 host.querySelector('[data-key="review-'+row.id+'"]').onclick();
 host.querySelector('form').onsubmit({preventDefault(){}});await settle();
 assert.equal(host.querySelector('.eligibility-review').textContent,'Review requested');
 mode='approved';await refresh();
 assert.match(host.querySelector('.eligibility-review').textContent,/restriction upheld/);
 mode='slow';const result=refresh();token='two';release();await result;
 assert.equal(host.querySelector('article'),undefined);
});
