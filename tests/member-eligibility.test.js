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
test('rotation and award records preserve public reason labels without exposing raw codes',()=>{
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

const week='2026-12-28';
const ev=[
 {week,date:week,reason:'vs-over',strategy:'hold',score:18400000,limit:15000000,secret:'PRIVATE NOTE'},
 {week,date:'2026-12-29',reason:'vs-under',strategy:'hold',score:0,limit:7200000},
 {week,date:'2027-01-03',reason:'donations-under',strategy:null,score:25000,limit:35000}
];
const evidenceRow=()=>({...row,award:'all',reason:'performance',evidence:ev,private:'PRIVATE NOTE',daily:[987654321]});
test('render verified evidence in twelve languages without another read, deduplicate reviews and clear on denial',async t=>{
 const initial={document:global.document,window:global.window,sessionStorage:global.sessionStorage};
 t.after(()=>Object.assign(global,initial));
 global.document=Object.assign(new EventTarget(),{createElement:tag=>new NodeStub(tag),body:new NodeStub('body')});
 global.window=new EventTarget();
 let token='one',reads=0,writes=[],mode='ready',lang='en';
 global.sessionStorage={getItem:()=>JSON.stringify({token})};
 const host=new NodeStub('div');
 const call=async(action,args)=>{
  if(action==='member-eligibility-list'){
   reads++;
   if(mode==='deny')throw Object.assign(Error(),{status:403});
   return {...list(evidenceRow()),today:'2027-01-04'};
  }
  writes.push({action,...args});
  return {...list({...evidenceRow(),version:5,reviewStatus:'pending'}),today:'2027-01-04'};
 };
 const activate=mountEligibility(host,{call,locale:()=> lang,token});
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 activate();activate();await settle();assert.equal(reads,1);
 host.querySelector('.eligibility-toggle').onclick();
 const translations=new Set();
 for(lang of ['en','pl','de','fr','es','pt','ko','vi','id','ar','zh-CN','zh-TW']){
  activate();await settle();
  const rendered=host.querySelectorAll('*').map(el=>el.textContent).filter(x=>x!=null).join(' ');
  assert.doesNotMatch(rendered,/PRIVATE NOTE|987654321|undefined|NaN|Invalid Date/);
  for(const n of [18400000,15000000,7200000,25000,35000,3400000,10000])assert.ok(rendered.includes(n.toLocaleString(lang)),String(n));
  translations.add(rendered.replace(/[\d\s.,]/gu,''));
 }
 assert.equal(translations.size,12);
 assert.equal(reads,1);
 host.querySelector('[data-key="review-'+row.id+'"]').onclick();
 const field=host.querySelector('textarea');
 field.value='Check my assignment';field.oninput();
 const form=host.querySelector('form');
 form.onsubmit({preventDefault(){}});form.onsubmit({preventDefault(){}});await settle();
 assert.deepEqual(writes,[{action:'member-eligibility-review',id:row.id,version:4,message:'Check my assignment'}]);
 mode='deny';await host.querySelector('.eligibility-refresh').onclick();
 assert.equal(host.querySelector('article'),undefined);
});
test('remove unexpected fields, mismatched event details and invalid score evidence',()=>{
 const proj=(evidence=ev,extra={})=>restrictions({...list({...evidenceRow(),evidence,...extra}),today:'2027-01-04'})[0];
 const st=proj(ev,{category:'desert',reason:'no-show',award:null,storm:{team:'B',role:'sub',mode:'desert',note:'PRIVATE NOTE'}});
 assert.equal(st.evidence,undefined);assert.deepEqual(st.storm,{team:'B',role:'sub'});
 assert.equal(proj(ev,{category:'canyon',reason:'no-show',award:null,storm:{team:'B',role:'sub',mode:'desert'}}).storm,undefined);
 const bad=proj([null,false,{},...ev,...ev]);assert.equal(bad.evidence.length,3);
 assert.doesNotMatch(JSON.stringify(bad),/PRIVATE NOTE|987654321/);
 for(const patch of [{date:'2026-12-32'},{week:'2026-12-29'},{score:-1},{score:'20000000'},{score:1},{strategy:'win'},{date:'2027-01-02'},{reason:'bad'}])assert.equal(proj([{...ev[0],...patch}]).evidence,undefined);
});

test('warnings are separate from suspensions and open the correct train and Storm chapters',async t=>{
 const initial={document:global.document,window:global.window,sessionStorage:global.sessionStorage};
 t.after(()=>Object.assign(global,initial));
 global.document=Object.assign(new EventTarget(),{createElement:tag=>new NodeStub(tag),body:new NodeStub('body')});
 global.window=new EventTarget();
 global.sessionStorage={getItem:()=>JSON.stringify({token:'member'})};
 const host=new NodeStub('div'),warning={...row,category:'warning',award:null,eligibleOn:'2027-01-25',evidence:[ev[0]]};
 let entries=[warning],lang='en';
 const call=async()=>({...list(...entries),today:'2027-01-04'});
 const activate=mountEligibility(host,{call,locale:()=>lang,token:'member'});
 activate();await new Promise(resolve=>setImmediate(resolve));
 host.querySelector('.eligibility-toggle').onclick();
 const summary=()=>host.querySelector('.eligibility-toggle').querySelectorAll('span').at(-1).textContent;
 assert.equal(summary(),'Train warning · 1');
 assert.deepEqual(host.querySelectorAll('a').map(a=>a.href),['#rules-train-7']);
 assert.equal(host.querySelector('.eligibility-date').querySelector('span').textContent,'Expires');
 assert.equal(host.querySelector('.eligibility-evidence').querySelectorAll('p').length,1);
 const translations=new Set();
 for(lang of ['en','pl','de','fr','es','pt','ko','vi','id','ar','zh-CN','zh-TW']){
  activate();
  const info=host.querySelector('.eligibility-guides');
  assert.equal(info.querySelector('p'),undefined);
  assert.equal(info.querySelector('strong'),undefined);
  translations.add(info.querySelector('a').textContent);
 }
 assert.ok(translations.size>1);
 lang='en';
 entries=[{...row,category:'canyon',award:null,reason:'no-show',incidentOn:'2026-12-30'}];
 await host.querySelector('.eligibility-refresh').onclick();
 assert.deepEqual(host.querySelectorAll('a').map(a=>a.href),['#rules-train-7','#rules-pvp-6']);
 assert.equal(host.querySelector('article').querySelector('h3').textContent,'Canyon Storm');
 entries=[];
 await host.querySelector('.eligibility-refresh').onclick();
 assert.equal(summary(),'No active restrictions');
 assert.deepEqual(host.querySelectorAll('a').map(a=>a.href),['#rules-train-7']);
 const award={...row,id:'32345678-1111-4000-a000-000000000000',award:'all',reviewRequired:true};
 entries=[award,{...warning,reviewStatus:'upheld'}];
 await host.querySelector('.eligibility-refresh').onclick();
 assert.equal(summary(),'Active restrictions · 1 / Train warning · 1');
 const labels=host.querySelectorAll('.eligibility-review').map(e=>e.textContent);
 assert.deepEqual(labels,['Leadership review required','Warning upheld']);
 assert.throws(()=>restrictions(list({...warning,award:'all'})));
});

test('a member can read a dated warning, verify the numbers and request a review in Passport',async t=>{
 const {warningCopy,evidenceCopy}=await import('../public/eligibility-copy.js');
 const initial={document:global.document,window:global.window,sessionStorage:global.sessionStorage};
 t.after(()=>Object.assign(global,initial));
 global.document=Object.assign(new EventTarget(),{createElement:tag=>new NodeStub(tag),body:new NodeStub('body')});
 global.window=new EventTarget();
 const token='own-warning';
 global.sessionStorage={getItem:()=>JSON.stringify({token})};
 const host=new NodeStub('div'),writes=[];
 let lang='en',incident=ev[0],reads=0,older=false;
 const call=async(action,args)=>{
  if(action==='member-eligibility-list')reads++;
  else writes.push({action,...args});
  const result=list({...row,category:'warning',award:null,eligibleOn:'2027-01-25',
   reason:incident?.strategy===null?'donations-under':'vs-strategy',
   evidence:incident?[incident]:undefined,reviewStatus:writes.length?'pending':null});
  return {...result,today:older?'2027-01-11':incident?.strategy===null?'2027-01-04':'2026-12-31'};
 };
 const activate=mountEligibility(host,{call,locale:()=>lang,token});
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 const refresh=()=>host.querySelector('.eligibility-refresh').onclick();
 const content=()=>host.querySelector('article').querySelectorAll('*').map(n=>n.textContent).filter(Boolean).join(' ');
 activate();await settle();
 host.querySelector('.eligibility-toggle').onclick();
 const messages=new Set();
 for(const [index,item] of [...ev,null].entries()){
  incident=item;
  if(index)await refresh();
  for(lang of ['en','pl','de','fr','es','pt','ko','vi','id','ar','zh-CN','zh-TW']){
   activate();await settle();
   const text=content(),w=warningCopy(lang),labels=evidenceCopy(lang);
   assert.doesNotMatch(text,/PRIVATE NOTE|undefined|NaN|Invalid Date|\{date\}|\{strategy\}/);
   assert.ok(host.querySelector('[data-key="review-'+row.id+'"]'));
   if(!item){
    assert.ok(text.includes(w[6])&&text.includes(w[8]),lang);
    assert.equal(host.querySelector('.eligibility-evidence'),undefined);
    continue;
   }
   const date=value=>new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value));
   const when=item.strategy?date(item.date):date(item.week)+' – '+date(item.date);
   const sentence=w[index].replace('{date}',when).replace('{strategy}',labels[0]);
   assert.ok(text.includes(sentence),lang+' '+sentence+' in '+text);
   for(const n of [item.score,item.limit,Math.abs(item.score-item.limit)])assert.ok(text.includes(n.toLocaleString(lang)),lang+' '+n);
   for(const value of [w[item.strategy?3:4],w[8],labels[index===0?5:6],labels[index===0?7:8]])assert.ok(text.includes(value),lang+' '+value);
   if(!index)messages.add(sentence);
   const consequence=index===2?w[9].replace('{date}',date('2027-01-10')):w[5];
   for(const value of [consequence,w[7]])assert.ok(text.includes(value),lang+' '+value);
  }
 }
 global.sessionStorage={getItem:()=>JSON.stringify({token,master:true})};
 await refresh();
 const previewButton=host.querySelector('[data-key="review-'+row.id+'"]');
 assert.equal(previewButton.textContent,eligibilityCopy(lang)[8]);
 assert.equal(previewButton.disabled,true);
 assert.equal(previewButton.onclick,null);
 assert.equal(host.querySelector('textarea'),undefined);
 assert.equal(writes.length,0);
 assert.ok(content().includes(warningCopy(lang)[11]));
 assert.ok(!content().includes(warningCopy(lang)[6]));
 global.sessionStorage={getItem:()=>JSON.stringify({token})};
 older=true;incident=ev[0];await refresh();
 assert.ok(content().includes(warningCopy(lang)[10]));
 assert.ok(!content().includes(warningCopy(lang)[5]));
 assert.equal(messages.size,12);
 assert.equal(reads,6);
 lang='en';activate();await settle();
 assert.equal(host.querySelector('[data-key="review-'+row.id+'"]').disabled,false);
 host.querySelector('[data-key="review-'+row.id+'"]').onclick();
 const input=host.querySelector('textarea');
 input.value='Please verify the date';input.oninput();
 host.querySelector('form').onsubmit({preventDefault(){}});await settle();
 assert.deepEqual(writes,[{action:'member-eligibility-review',id:row.id,version:4,message:'Please verify the date'}]);
 assert.equal(host.querySelector('.eligibility-review').textContent,'Review requested');
});
