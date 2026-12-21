import test from 'node:test';
import assert from 'node:assert/strict';
import {pulseWeeks,holdRange} from '../public/weekly-pulse-model.js';
import {pulseCopy} from '../public/weekly-pulse-copy.js';
import {dashboardLanguages} from '../public/member-copy-dashboard.js';

const monday='2026-12-14',last='2026-12-07';
const cap=14000000;
const row=(week,score)=>({week,vs:{score,median:62500000,count:93}});

test('use the same completed calendar for both metrics, leaving holes where evidence is missing',()=>{
 const records=[row(last,0),row('2026-11-23',77000000),row('2026-09-14',61)];
 const {completed,running}=pulseWeeks({
  progress:{weeks:records},
  weeks:[{week:monday,donations:{score:80,partial:true},vs:{score:0,partial:true}}]
 });
 assert.equal(completed.length,6);
 assert.equal(completed[0].week,'2026-11-02');
 assert.equal(completed.at(-2).week,'2026-11-30');
 assert.equal(completed.at(-2).vs.score,null);
 assert.deepEqual(completed.at(-1).vs,{score:0,median:62500000,count:93});
 assert.deepEqual(running,{week:monday,vs:0,donations:80,hold:null});
 assert.equal(pulseWeeks({weeks:[{week:monday,vs:{score:0,partial:true}}]}).completed.length,0);
});

test('legacy payloads cannot supply a median, VS plan, cap or daily scores',()=>{
 const stale={...row(last,56000000),mode:'hold',hold:{days:[{day:last,score:10,max:20}]}};
 const {completed,running}=pulseWeeks({weeks:[stale],hold:stale.hold,results:[stale],reports:[stale]});
 assert.equal(running,null);
 assert.deepEqual(completed[0],{week:last,mode:null,hold:null,vs:{score:56000000,median:null,count:null},donations:{score:null,median:null,count:null}});
 assert.deepEqual(pulseWeeks(null),{completed:[],running:null});
});

test('a small sample never discloses a private peer through a median',()=>{
 for(const count of [1,2]){
  const {completed}=pulseWeeks({progress:{weeks:[{week:last,vs:{score:83000000,count,median:55550000}}]}});
  assert.deepEqual(completed[0].vs,{score:83000000,count,median:null});
 }
});

test('only explicitly authorized Hold dates and actual daily caps are displayed',()=>{
 const days=[0,null,3100000,11000000,22000000,5000000].map((score,i)=>({
  day:new Date(Date.parse(last)+i*86400000).toISOString().slice(0,10),score,max:i<4?cap:null
 }));
 const hold={days:[...days,{day:monday,score:11111111,max:999}]};
 const {completed,running}=pulseWeeks({progress:{weeks:[{week:last,mode:'hold',hold}],hold:{week:monday,days:[{day:monday,max:10000000}]}}});
 const result=completed[0].hold;
 assert.equal(result.length,6);
 assert.equal(result[0].score,0);
 assert.equal(result[1].score,null);
 assert.equal(result[5].max,null);
 assert.deepEqual(holdRange(result),{first:0,last:3,max:cap});
 assert.equal(holdRange(result.map((d,i)=>i===2?{...d,max:null}:d)),null);
 assert.equal(holdRange(result.map((d,i)=>i===2?{...d,max:9000000}:d)),null);
 assert.deepEqual(holdRange(running.hold),{first:0,last:0,max:10000000});
 assert.equal(running.hold[1].known,false);
 assert.equal(pulseWeeks({progress:{weeks:[{week:last,mode:'win',hold}]}}).completed[0].hold,null);
});

test('invalid and conflicting dates stay out of the comparison',()=>{
 const w=row(last,73000000);
 const payload={weeks:[row('not a date',52),row('2026-12-16',4),w,w]};
 assert.deepEqual(pulseWeeks({progress:payload}),{completed:[],running:null});
 const daily={day:monday,score:120,max:140};
 assert.equal(pulseWeeks({progress:{hold:{week:monday,days:[daily,daily]}}}).running,null);
});

test('the panel is localized in every supported dashboard language',()=>{
 for(const lang of dashboardLanguages){
  const c=pulseCopy(lang);
  assert.ok(Object.values(c).every(Boolean),lang);
  assert.match(c.recorded,/\{n\}/);
  assert.match(c.limit,/\{n\}/);
 }
});
