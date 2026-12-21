import test from 'node:test';
import assert from 'node:assert/strict';
import {copy} from '../public/performance-copy.js';
import {personal,alertsFor,seriesFor,trend,trainHistory,contributionWeeks,contributionRows} from '../public/performance-model.js';
test('compare personal records only, never turn a missing report into zero',()=>{
 const r=[8,null,5,0].map((n,i)=>({kind:'siege',scope:'alliance',day:'2026-12-0'+(5-i),rows:[{name:'Oak',score:90},{name:'Oak',mine:n!=null,score:n}]}));
 assert.equal(personal(r[1]),undefined);assert.equal(trend(r).change,3);
 assert.equal(trend(r).points.length,3);assert.equal(trend(r).best,8);
 assert.equal(seriesFor(r,'siege','alliance',2,'2026-12-05').length,2);
 assert.deepEqual(seriesFor(r,'siege','server',0,'2026-12-05'),[]);
});
test('upcoming assignments and passenger history are distinct, reminders obey settings',()=>{
 const train={date:'2026-12-15',time:'06:00',role:'vip',upcoming:true},now=Date.parse('2026-12-15T07:00Z');
 const p={trains:[train,{date:'2026-12-10',role:'passenger'}],settings:{soon:true},reviewDue:true,hold:{firstDay:'2026-12-14',firstScore:15000000,day:'2026-12-15',score:16000000,cap:14000000},results:[{kind:'siege'}]};
 const home={performance:p,personal:{vs:{rank:1,score:20},donations:{rank:5,score:20}}};
 assert.deepEqual(trainHistory(p.trains,'',0,'2026-12-15').map(r=>r.role),['passenger']);
 assert.match(alertsFor(home,now)[0].id,/soon/);
 assert.deepEqual(alertsFor(home,now).map(a=>a.kind),['trains','details']);
 p.settings={vip:false,hold:false,review:false,topDonations:false,siege:true};
 assert.deepEqual(alertsFor(home,now).map(a=>a.kind),['siege']);
 p.settings.vip=true;
 assert.ok(!alertsFor(home,now+3600000).some(a=>a.train));
 assert.ok(!alertsFor(home,now-49*3600000).some(a=>a.train));
});
test('complete member labels in each supported language',()=>{
 for(const l of ['en','fr','es','de','pt','vi','id','ko','ar','zh-CN','zh-TW'])assert.equal(copy(l).length,45,l);
});

test('old individual score alerts never enter the member notice queue',()=>{
 const performance={
  hold:{firstDay:'2026-12-14',firstScore:14000001,day:'2026-12-17',score:14000002,cap:14000000},
  settings:{hold:true,topVS:true,topDonations:true,vs:true,donations:true,contributions:true,mg:true},
  results:['vs','donations','contributions','mg'].map(kind=>({kind,scope:'day',day:'2026-12-14',score:12,rank:1}))
 };
 const personal={vs:{rank:1,score:900},donations:{rank:3,score:700}};
 assert.deepEqual(alertsFor({personal,performance}).map(a=>a.kind),['mg']);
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
test('filters search names and tags, keep missing comparisons last, and group without changing source rows',()=>{
 const rows=[{name:'Beta',tag:'B',rank:2,score:20,movement:{delta:null}},
 {name:'Alpha',tag:'A',rank:1,score:10,movement:{delta:5}}];
 assert.deepEqual(filterPerformanceRows(rows,{sort:'delta'}).map(r=>r.name),['Alpha','Beta']);
 assert.deepEqual(filterPerformanceRows(rows,{query:'B',alliance:'B',rank:'10'}).map(r=>r.name),['Beta']);
 assert.equal(filterPerformanceRows(rows,{group:'movement'})[0].groupKey,'unknown');
 assert.equal(rows[0].groupKey,undefined);
 for(const lang of ['en','fr','es','de','pt','vi','id','ko','ar','zh-CN','zh-TW'])assert.equal(controlsCopy(lang).length,33,lang);
});

const day='2026-12-14';
const report=(kind,rows,scope='week')=>({kind,scope,day,rows});
test('a Home shortcut to an unpublished week stays on the requested date',()=>{
 const reports=[report('contributions',[{name:'Aspen',vs:100}])];
 const weeks=contributionWeeks(reports,'2026-12-21');
 assert.deepEqual(weeks[0],{day:'2026-12-21',rows:[]});
 assert.equal(weeks[1].day,day);
 assert.deepEqual(contributionWeeks([],'2026-02-30'),[]);
 assert.deepEqual(contributionWeeks([],'2026-12-22'),[]);
});
test('weekly totals are a projection, never a personal score report',()=>{
 const combined=report('contributions',[
  {name:'Aspen',vs:0,donations:null,rank:2,eligible:false,ref:'redacted',hold:{over:18}},
  {name:'Iris',vs:null,donations:14500,mine:true},
  {name:'Iris',vs:123456,donations:30000,mine:false},
  {name:'Bad',vs:-3,donations:'500'}
 ]);
 const reports=[combined,report('vs',[{name:'Old',score:20}]),report('vs',[{name:'Daily',score:13}],'day'),
  report('donations',[{name:'Day',score:50}],'day'),report('siege',[{name:'Other',score:2}],'alliance')];
 assert.deepEqual(contributionWeeks(reports),[{day,rows:[
  {name:'Aspen',vs:0,donations:null,mine:false},
  {name:'Iris',vs:null,donations:14500,mine:true},
  {name:'Iris',vs:123456,donations:30000,mine:false}
 ]}]);
 for(const report of reports.slice(0,-1)){
  assert.deepEqual(seriesFor(reports,report.kind,report.scope,0,day),[]);
  assert.deepEqual(performanceRows(report,reports).rows,[]);
 }
 assert.equal(performanceRows(reports.at(-1),reports).rows[0].name,'Other');
});

test('older weekly reports pair only exact opaque identities within a given week',()=>{
 const vs=report('vs',[
  {name:'Oak',ref:'a',score:123,mine:true},
  {name:'Oak',ref:'b',score:89},
  {name:'Ash',score:15}
 ]);
 const donations=report('donations',[
  {name:'Oak',ref:'b',score:0},
  {name:'Old name',ref:'a',score:300},
  {name:'Ash',score:35}
 ]);
 const prev={...donations,day:'2026-12-07'};
 const weeks=contributionWeeks([prev,donations,vs,report('vs',[{ref:'a',score:99}],'day')]);
 assert.deepEqual(weeks.map(w=>w.day),[day,'2026-12-07']);
 assert.deepEqual(weeks[0].rows,[
  {name:'Oak',vs:123,donations:300,mine:true},
  {name:'Oak',vs:89,donations:0,mine:false},
  {name:'Ash',vs:15,donations:null,mine:false},
  {name:'Ash',vs:null,donations:35,mine:false}
 ]);
 assert.ok(weeks[1].rows.every(r=>r.vs===null));
 const duplicate={...vs,rows:[...vs.rows,{name:'Birch',ref:'a',score:200}]};
 assert.ok(contributionWeeks([duplicate,donations])[0].rows.every(r=>r.donations!==300||r.vs===null));
});

test('weekly search normalizes names and sorting keeps zero before unavailable scores',()=>{
 const source=[{name:'Cedar',vs:0,donations:40},{name:'Aspen',vs:null,donations:200},{name:'Iris',vs:85,donations:null}];
 const names=options=>contributionRows(source,options,'en').map(r=>r.name);
 assert.deepEqual(names({}),['Iris','Cedar','Aspen']);
 assert.deepEqual(names({descending:false}),['Cedar','Iris','Aspen']);
 assert.deepEqual(names({sort:'donations'}),['Aspen','Cedar','Iris']);
 assert.deepEqual(names({query:' ＣＥＤ ' }),['Cedar']);
 assert.deepEqual(source.map(r=>r.name),['Cedar','Aspen','Iris']);
});

test('Weekly keeps the current and requested dates, including before publication',()=>{
 const reports=[report('contributions',[{name:'Aspen',vs:100}])];
 const dates=contributionWeeks(reports,'2026-11-30','2026-12-21');
 assert.deepEqual(dates.map(w=>w.day),['2026-12-21',day,'2026-11-30']);
 assert.deepEqual(dates[0].rows,[]);
 assert.deepEqual(dates[2].rows,[]);
});

test('Weekly never labels two conflicting identities as the signed-in player',()=>{
 const duplicate=report('contributions',[{name:'Sky',vs:0,mine:true},{name:'Sky',donations:5,mine:true}]);
 assert.deepEqual(contributionWeeks([duplicate])[0].rows,[
  {name:'Sky',vs:0,donations:null,mine:false},{name:'Sky',vs:null,donations:5,mine:false}
 ]);
});
