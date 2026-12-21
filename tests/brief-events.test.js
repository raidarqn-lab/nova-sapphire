import test from 'node:test';
import assert from 'node:assert/strict';
import {briefBoss,briefStorm} from '../public/brief-events.js';
import {briefEventLabels} from '../public/brief-events-copy.js';

const today='2026-12-17',day='2026-12-18';
const entry={mine:true,seat:'starter',name:'Do not repeat',rank:4,score:9001};
const slot={date:day,time:'18:00',team:'A',mode:'canyon',published:true,signups:[entry]};
const signup={kind:'canyon',day,mine:true};
const home=(fields={})=>({performance:{today,storms:[slot],signups:[signup],...fields}});

test('the Storm selection is scoped to the week, event, date and viewer',()=>{
 assert.deepEqual(briefStorm(home(),'canyon'),{day,published:true,registration:true,
  assignment:{team:'A',seat:'starter',time:'18:00'}});
 const desert={...slot,team:'B',mode:'desert',signups:[{mine:true,seat:'sub'}]};
 const res=briefStorm(home({storms:[slot,desert]}),'desert');
 assert.deepEqual(res.assignment,{team:'B',seat:'sub',time:'18:00'});
 assert.equal(res.registration,null);
 for(const change of [{date:'2026-12-11'},{date:'2026-12-25'},{provisional:true},{published:false},
  {published:undefined},{team:'?'},{signups:[{mine:true,seat:'requested'}]}]){
  const state=briefStorm(home({storms:[{...slot,...change}]}),'canyon');
  assert.equal(state.assignment,null);
  assert.equal(state.published,false);
  assert.equal(state.registration,true);
 }
});
test('a confirmed published team does not establish registration or a personal seat',()=>{
 for(const signups of [[{...entry,mine:false}],[entry,entry],[{...entry,mine:'true'}]]){
  const res=briefStorm(home({storms:[{...slot,signups}],signups:[{...signup,day:today}]}),'canyon');
  assert.equal(res.published,true);
  assert.equal(res.assignment,null);
  assert.equal(res.day,day);
  assert.equal(res.registration,null);
 }
});
test('a membership flag must be explicit and a duplicate or missing signup is unknown',()=>{
 for(const signups of [undefined,[signup,signup],[{...signup,mine:null}]]){
  const res=briefStorm(home({signups}),'canyon');
  assert.equal(res.registration,null);
  assert.equal(res.assignment.team,'A');
 }
 const res=briefStorm(home({storms:[{...slot,signups:[{...entry,mine:false}]}]}),'canyon');
 assert.equal(res.published,true);
 assert.equal(res.registration,true);
 assert.equal(res.assignment,null);
});
test('only an explicit negative registration can show no sign-up',()=>{
 for(const signups of [[],[{...signup,day:'2026-12-25'}],[{...signup,mine:'false'}]]){
  assert.equal(briefStorm(home({signups}),'canyon').registration,null);
 }
 assert.equal(briefStorm(home({signups:[{...signup,mine:false}]}),'canyon').registration,false);
});
test('an upcoming request takes precedence over an earlier confirmed place in the week',()=>{
 const board=home({storms:[{...slot,date:'2026-12-15'}]});
 assert.deepEqual(briefStorm(board,'canyon'),{day,published:false,registration:true,assignment:null});
});

const code={kind:'boss',scope:'39',day:today,time:'04:00:00',top100:15,top50:8};
const rampage={kind:'rampage',scope:'boss',bossLabel:'0',day:today,time:'06:00',top100:12,top50:null};
const latest=latestBoss=>briefBoss(home({latestBoss}));
test('only the latest alliance summary can populate the boss card',()=>{
 assert.deepEqual(latest({...code,...entry,rows:[entry]}),
  {kind:'boss',label:'39',day:today,time:'04:00:00',top100:15,top50:8});
 assert.deepEqual(latest(rampage),{kind:'rampage',label:'#0',day:today,time:'06:00',top100:12,top50:null});
 const empty=latest({...rampage,scope:'event',top100:0,top50:0});
 assert.equal(empty.label,'');
 assert.equal(empty.top100,0);
 assert.equal(empty.top50,0);
 for(const change of [{scope:'unknown'},{day},{top100:null},{top100:1},{top100:2},{top100:101},{top100:'4'}]){
  assert.equal(latest({...code,...change}),null);
 }
 for(const top50 of [null,1,2,13,14,16,80,'5'])assert.equal(latest({...code,top50}).top50,null);
 assert.equal(latest({...code,time:'26:00'}).time,null);
 assert.equal(briefBoss(home({reports:[{...code,rows:[entry]}]})),null);
 assert.equal(briefBoss(home({latestBoss:null,reports:[code]})),null);
});
test('every brief action has a translation in all eleven Passport languages',()=>{
 for(const lang of ['en','de','es','pt','fr','ko','ar','vi','id','zh-CN','zh-TW']){
  const labels=briefEventLabels(lang);
  assert(Object.values(labels).every(Boolean));
  for(const group of [50,100])assert(labels.top(group).includes(group.toLocaleString(lang)));
  if(lang!=='en')assert.notEqual(labels.lineup,briefEventLabels('en').lineup);
 }
});
