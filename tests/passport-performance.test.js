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
