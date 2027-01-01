import test from 'node:test';
import assert from 'node:assert/strict';
import {pulseWeeks,pulseSelection,holdRange,pulseIndex,pulsePosition} from '../public/weekly-pulse-model.js';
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
 assert.equal(completed.length,3);
 assert.equal(completed[0].week,'2026-11-23');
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
 assert.equal(pulseWeeks({progress:{weeks:[{week:last,mode:'win',hold,vs:{score:0}}]}}).completed[0].hold,null);
});

test('invalid and conflicting dates stay out of the comparison',()=>{
 const w=row(last,73000000);
 const payload={weeks:[row('not a date',52),row('2026-12-16',4),w,w]};
 assert.deepEqual(pulseWeeks({progress:payload}),{completed:[],running:null});
 const daily={day:monday,score:120,max:140};
 assert.equal(pulseWeeks({progress:{hold:{week:monday,days:[daily,daily]}}}).running,null);
});

test('Monday shows both real dates over the full width and keeps the current Hold separate',()=>{
 const today='2026-12-21';
 const weeks=Array.from({length:6},(_,i)=>({
  week:new Date(Date.parse(today)-(i+1)*604800000).toISOString().slice(0,10),
  mode:i===0?'hold':'win',vs:i<2?{score:80000000,median:79000000,count:86}:null,
  donations:i<2?{score:33550,median:25000,count:87}:null
 }));
 weeks[0].hold={days:[{day:monday,score:10000000,max:cap}]};
 const progress={weeks,hold:{week:today,days:[{day:today,score:0,max:cap}]}};
 const {completed,running}=pulseWeeks({today,progress,weeks:[{week:today,vs:{score:0},donations:{score:250}}]});
 assert.deepEqual(completed.map(w=>w.week),[last,monday]);
 assert.equal(completed[1].hold[0].score,10000000);
 assert.equal(running.hold[0].score,0);
 assert.equal(running.donations,250);
 assert.equal(running.week,today);
 assert.ok(pulsePosition(1,2)-pulsePosition(0,2)>80);
 for(let n=1;n<=6;n++){
  for(let i=0;i<n;i++)assert.equal(pulseIndex(pulsePosition(i,n)/100,n),i);
  assert.equal(pulseIndex(-1,n),0);
  assert.equal(pulseIndex(2,n),n-1);
 }
});

test('an incomplete metric leaves the other reading intact and does not turn an old week into the current one',()=>{
 const past={week:last,vs:{score:30000000},donations:{score:15000,partial:true}};
 for(const progress of [undefined,{weeks:[]},{weeks:[{week:last,vs:null,donations:null}]}]){
  const {completed,running}=pulseWeeks({today:monday,progress,weeks:[past]});
  assert.equal(completed.length,1);
  assert.equal(completed[0].vs.score,30000000);
  assert.equal(completed[0].donations.score,null);
  assert.deepEqual(running,{week:monday,vs:null,donations:null,hold:null});
 }
 const only=pulseWeeks({today:monday,weeks:[{week:monday,donations:{score:0}}]});
 assert.deepEqual(only.completed,[]);
 assert.equal(only.running.donations,0);
});

test('an explicitly partial comparison cannot be replaced with a stale complete amount',()=>{
 const own={week:last,vs:{score:51000000},donations:{score:0}};
 const progress={weeks:[{week:last,vs:{score:6000,partial:true},donations:{score:null,median:13000,count:90}}]};
 const {completed}=pulseWeeks({today:monday,progress,weeks:[own]});
 assert.equal(completed[0].vs.score,null);
 assert.deepEqual(completed[0].donations,{score:0,median:13000,count:90});
});

test('the selected server week starts empty on Monday and remains current on Sunday',()=>{
 const history=[row(last,99000000)];
 for(const today of [monday,'2026-12-20']){
  const calendar=pulseWeeks({today,weeks:history});
  const current=pulseSelection(calendar);
  assert.equal(current.week,monday);
  assert.equal(current.current,true);
  assert.equal(current.vs.score,null);
  assert.equal(current.vs.median,null);
  assert.equal(current.donations.score,null);
  assert.equal(current.next,null);
  const previous=pulseSelection(calendar,current.previous);
  assert.equal(previous.week,last);
  assert.equal(previous.vs.score,99000000);
  assert.equal(previous.previous,null);
  assert.deepEqual(pulseSelection(calendar,previous.next),current);
 }
 assert.equal(pulseSelection(pulseWeeks(null)),null);
});

test('calendar steps cross unpublished weeks without inventing a zero or a peer comparison',()=>{
 const live={week:monday,vs:{score:0,partial:true},donations:null};
 const weeks=[row('2026-11-23',30900000)];
 const calendar=pulseWeeks({today:monday,weeks:[live],progress:{weeks}});
 const now=pulseSelection(calendar);
 assert.equal(now.vs.score,0);
 assert.equal(now.donations.score,null);
 assert.equal(now.vs.median,null);
 assert.equal(now.index,-1);
 const gap=pulseSelection(calendar,now.previous);
 assert.equal(gap.week,last);
 assert.equal(gap.vs.score,null);
 assert.equal(gap.previous,'2026-11-30');
 const older=pulseSelection(calendar,'2026-11-23');
 assert.equal(older.index,0);
 assert.equal(older.vs.median,62500000);
 assert.equal(older.next,'2026-11-30');
 assert.equal(pulseSelection(calendar,'2030-01-01').week,monday);
});

test('a selected Hold graph belongs to its own week and cannot come from legacy rows',()=>{
 const own={day:monday,score:0,max:cap};
 const weeks=[{week:monday,hold:{days:[own]},mode:'hold'},row(last,22000000)];
 const progress={hold:{week:last,days:[own]},weeks:[{week:last,mode:'hold',hold:{days:[{...own,day:last,max:12000000}]}}]};
 const calendar=pulseWeeks({today:monday,weeks,progress});
 assert.equal(pulseSelection(calendar).hold,null);
 assert.equal(pulseSelection(calendar,last).hold[0].max,12000000);
 const current=pulseWeeks({today:monday,weeks,progress:{...progress,hold:{week:monday,days:[own]}}});
 assert.equal(pulseSelection(current).hold[0].max,cap);
 assert.equal(pulseSelection(current,last).hold[0].max,12000000);
});

test('the panel is localized in every supported dashboard language',()=>{
 for(const lang of dashboardLanguages){
  const c=pulseCopy(lang);
  assert.ok(Object.values(c).every(Boolean),lang);
  assert.match(c.recorded,/\{n\}/);
  assert.match(c.limit,/\{n\}/);
  assert.notEqual(c.previous,c.next);
  if(lang!=='en')for(const key of ['previous','next','history','partial','empty']){
   assert.notEqual(c[key],pulseCopy('en')[key],lang+' '+key);
  }
 }
});

const vsMonday='2026-12-28';
const privateWeek=(mode,days)=>pulseWeeks({
 today:'2027-01-02',progress:{hold:{week:vsMonday,mode,days:days.map((d,i)=>({
  day:new Date(Date.parse(vsMonday)+86400000*i).toISOString().slice(0,10),...d
 }))}}
}).running.hold;

test('daily VS compares against the exact recorded plan, including both boundaries and uncapped days',()=>{
 for(const [mode,max] of [['hold',15000000],['conserve',30000000]]){
  const min=7200000;
  const days=privateWeek(mode,[min-1,min,max,max+1,120000000,0].map((score,i)=>({
   score,min,max:i<4?max:null,complete:true
  })));
  assert.deepEqual(days.map(d=>d.status),['low','good','good','high','good','low']);
  assert.deepEqual(days.map(d=>d.max),[max,max,max,max,null,null]);
  assert.equal(days[5].score,0);
  assert.equal(days[5].min,7200000);
 }
 const push=privateWeek('win',[{min:7200000,max:null,score:80500000,complete:true}]);
 assert.equal(push[0].status,'good');
 assert.equal(push[0].max,null);
});

test('daily VS distinguishes an open day from a missed minimum, absent readings and unverified limits',()=>{
 const base={min:7200000,max:15000000,complete:false};
 const days=privateWeek('hold',[
  {...base,score:0},{...base,score:15000001},{...base,score:null,complete:true},
  {score:7500000,complete:true},{score:9000000,max:null,complete:true},
  {...base,score:0,max:null,complete:true}
 ]);
 assert.deepEqual(days.map(d=>d.status),['live','high','missing','unknown','unknown','low']);
 assert.equal(days[0].complete,false);
 assert.equal(days[2].score,null);
 assert.equal(days[5].complete,true);
});

test('a changed or unconfirmed daily plan never inherits the week’s ceiling',()=>{
 const base={min:7200000,score:20000000,complete:true};
 const days=privateWeek('hold',[
  {...base,mode:'hold',max:15000000},{...base,mode:'conserve',max:30000000},
  {...base,mode:'win',max:null},{...base,mode:null,max:15000000},
  {...base,mode:'hold',max:5000000}
 ]);
 assert.deepEqual(days.map(d=>d.status),['high','good','good','unknown','unknown','missing']);
 for(const d of days.slice(3,5))assert.deepEqual([d.min,d.max,d.warning],[null,null,null]);
});

test('all twelve dashboard locales label the daily target and status key',()=>{
 assert.equal(dashboardLanguages.length,12);
 for(const lang of dashboardLanguages){
  const copy=pulseCopy(lang);
  for(const field of ['good','above','below','live','unverified','missingDay','uncapped','minimum','limit']){
   assert.ok(copy[field]?.trim(),lang+' '+field);
  }
  assert.match(copy.minimum,/\{n\}/);
  assert.equal(new Set([copy.good,copy.above,copy.below,copy.live,copy.unverified]).size,5);
 }
});
