import test from 'node:test';
import assert from 'node:assert/strict';
import {copy} from '../public/performance-copy.js';
import {personal,alertsFor,seriesFor,trend,trainHistory} from '../public/performance-model.js';
test('compare personal records only, never turn a missing report into zero',()=>{
 const r=[8,null,5,0].map((n,i)=>({kind:'vs',scope:'day',day:'2026-12-0'+(5-i),rows:[{name:'Oak',score:90},{name:'Oak',mine:n!=null,score:n}]}));
 assert.equal(personal(r[1]),undefined);assert.equal(trend(r).change,3);
 assert.equal(trend(r).points.length,3);assert.equal(trend(r).best,8);
 assert.equal(seriesFor(r,'vs','day',2,'2026-12-05').length,2);
 assert.deepEqual(seriesFor(r,'vs','week',0,'2026-12-05'),[]);
});
test('upcoming assignments and passenger history are distinct, reminders obey settings',()=>{
 const train={date:'2026-12-15',time:'06:00',role:'vip',upcoming:true},now=Date.parse('2026-12-15T07:00Z');
 const p={trains:[train,{date:'2026-12-10',role:'passenger'}],settings:{soon:true},reviewDue:true,hold:{firstDay:'2026-12-14',firstScore:15000000,day:'2026-12-15',score:16000000,cap:14000000},results:[{kind:'siege'}]};
 const home={performance:p,personal:{vs:{rank:1,score:20},donations:{rank:5,score:20}}};
 assert.deepEqual(trainHistory(p.trains,'',0,'2026-12-15').map(r=>r.role),['passenger']);
 assert.match(alertsFor(home,now)[0].id,/soon/);
 assert.deepEqual(alertsFor(home,now).map(a=>a.kind),['trains','vs','details','donations']);
 p.settings={vip:false,hold:false,review:false,topDonations:false,siege:true};
 assert.deepEqual(alertsFor(home,now).map(a=>a.kind),['siege']);
 p.settings.vip=true;
 assert.ok(!alertsFor(home,now+3600000).some(a=>a.train));
 assert.ok(!alertsFor(home,now-49*3600000).some(a=>a.train));
});
test('complete member labels in each supported language',()=>{
 for(const l of ['en','fr','es','de','pt','vi','id','ko','ar','zh-CN','zh-TW'])assert.equal(copy(l).length,45,l);
});

test('a Hold alert requires two distinct over-cap dates and respects its toggle',()=>{
 const h={firstDay:'2026-12-14',firstScore:14000001,day:'2026-12-17',score:14000002,cap:14000000};
 const reminders=(hold,enabled=true)=>alertsFor({performance:{hold,settings:{hold:enabled}}});
 assert.equal(reminders(h).length,1);
 for(const change of [{firstDay:undefined},{firstDay:h.day},{score:h.cap},{firstScore:h.cap}])
  assert.deepEqual(reminders({...h,...change}),[]);
 assert.deepEqual(reminders(h,false),[]);
});

import {controlsCopy} from '../public/performance-controls-copy.js';
import {previousWeekReport,rowMovement,performanceRows,filterPerformanceRows} from '../public/performance-model.js';
test('weekly changes use stable identities and exactly the prior calendar week',()=>{
 const current={kind:'street',scope:'server',day:'2026-12-15',rows:[]};
 const older={...current,day:'2026-12-01',rows:[{ref:'a',name:'Old name',score:10,rank:4}]};
 const previous={...older,day:'2026-12-08'};
 assert.equal(previousWeekReport(current,[older,previous]),previous);
 assert.equal(previousWeekReport(current,[older]),null);
 assert.deepEqual(rowMovement({ref:'a',name:'New name',score:15,rank:2},previous),{delta:5,percent:50,rankChange:2});
 assert.equal(rowMovement({name:'Old name',score:15,rank:2},previous).delta,null);
 assert.equal(rowMovement({ref:'b',name:'Old name',score:15},previous).delta,null);
 assert.equal(rowMovement({ref:'a',score:0,rank:4},{rows:[{ref:'a',score:0,rank:4}]}).percent,null);
 assert.equal(rowMovement({ref:'a',score:10},{rows:[{ref:'a',score:3},{ref:'a',score:7}]}).delta,null);
});
test('hold ranks use a common elapsed period, reject missing/under/over, and allow Friday above the Mon–Thu cap',()=>{
 const strategy={mode:'hold',target:7200000,cap:14000000};
 const names=['exact','close','tie','over','low','missing','excused'];
 const values=[[7200000,7200000],[7300000,7400000],[7400000,7300000],[14000001,7200000],[7100000,7200000],[7200000,null],[7200000,7200000]];
 const reports=['2026-12-14','2026-12-15'].map((day,i)=>({kind:'vs',scope:'day',day,strategy,rows:names.map((ref,j)=>({ref,name:ref,score:values[j][i],rank:j+1,eligible:ref!=='excused'}))}));
 const week={kind:'vs',scope:'week',day:'2026-12-14',strategy,rows:names.map(ref=>({ref,name:ref,score:20000000,rank:1}))};
 const {rows}=performanceRows(week,reports,'2026-12-15');
 assert.deepEqual(rows.map(r=>r.strategyRank),[1,2,2,undefined,undefined,undefined,undefined]);
 assert.equal(rows.find(r=>r.ref==='over').hold.days[0].status,'over');
 assert.equal(rows.find(r=>r.ref==='missing').hold.status,'missing');
 const friday={...reports[0],day:'2026-12-18',rows:[{ref:'a',score:20000000}]};
 assert.equal(performanceRows(friday,[],'2026-12-18').rows[0].hold.status,'on');
 const future={...friday,day:'2026-12-19'};
 assert.equal(performanceRows(future,[],'2026-12-18').rows[0].strategyRank,undefined);
});
test('filters search names and tags, keep missing comparisons last, and group without changing source rows',()=>{
 const rows=[{name:'Beta',tag:'B',rank:2,score:20,movement:{delta:null},hold:{status:'over',excess:null}},
 {name:'Alpha',tag:'A',rank:1,score:10,movement:{delta:5},hold:{status:'on',excess:2}}];
 assert.deepEqual(filterPerformanceRows(rows,{sort:'delta'}).map(r=>r.name),['Alpha','Beta']);
 assert.deepEqual(filterPerformanceRows(rows,{query:'B',alliance:'B',status:'over',rank:'10'}).map(r=>r.name),['Beta']);
 assert.equal(filterPerformanceRows(rows,{group:'movement'})[0].groupKey,'unknown');
 assert.equal(rows[0].groupKey,undefined);
 for(const lang of ['en','fr','es','de','pt','vi','id','ko','ar','zh-CN','zh-TW'])assert.equal(controlsCopy(lang).length,33,lang);
});

test('week-to-date changes compare the same elapsed daily readings, never a full prior week',()=>{
 const row={ref:'a',name:'Oak',score:14400000,rank:5};
 const current={kind:'vs',scope:'week',day:'2026-12-14',rows:[row]};
 const previous={...current,day:'2026-12-07',rows:[{...row,score:50000000,rank:1}]};
 const daily=['2026-12-07','2026-12-08','2026-12-14','2026-12-15'].map(day=>({...current,scope:'day',day,rows:[{...row,score:7200000}]}));
 const result=performanceRows(current,[current,previous,...daily],'2026-12-15');
 assert.equal(result.partial,true);assert.equal(result.rows[0].movement.delta,0);assert.equal(result.rows[0].movement.percent,0);
 assert.equal(result.rows[0].movement.rankChange,null);assert.equal(result.comparisonEnd,'2026-12-08');
 assert.equal(performanceRows(current,[current,previous,...daily.slice(1)],'2026-12-15').rows[0].movement.delta,null);
 assert.equal(performanceRows(current,[current,previous,...daily.slice(0,-1)],'2026-12-15').rows[0].movement.delta,null);
 assert.equal(performanceRows(current,[current,...daily],'2026-12-15').rows[0].movement.delta,0);
 const completed=performanceRows(current,[current,previous,...daily],'2026-12-20');
 assert.equal(completed.partial,false);assert.equal(completed.rows[0].movement.delta,-35600000);assert.equal(completed.rows[0].movement.rankChange,-4);
});
