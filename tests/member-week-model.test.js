import test from 'node:test';
import assert from 'node:assert/strict';
import {searchSignups} from '../public/passport-storms.js';
import {activityNames,sectionNames,sectionRoute,sectionFor,sections} from '../public/member-sections.js';
import {languages} from '../public/passport-language.js';
import {dashboardLanguages,dashboardCopy,totalKills,partialWeek} from '../public/member-copy-dashboard.js';
import {profileStats,homeWeek,weekList,filterWeeks,shareOf,stormSeat} from '../public/member-week-model.js';

test('all supported locales include the personalized dashboard and usage instructions',()=>{
 assert.deepEqual([...dashboardLanguages].sort(),Object.keys(languages).sort());
 for(const lang of Object.keys(languages)){
  const words=dashboardCopy(lang);
  assert.ok(Object.values(words).every(Boolean)&&totalKills[lang]&&partialWeek[lang],lang);
  if(lang!=='en')assert.notEqual(words.help,dashboardCopy('en').help);
 }
});
test('profile keeps whole THP, individual power and profession separate and preserves zero',()=>{
 const legacy={current:{profession:'Engineer',totalHeroPower:179254151,kills:381}};
 const row=profileStats(legacy,{profile:{individualPower:501007022,kills:0,professionLevel:77}});
 assert.deepEqual(row,{profession:'Engineer',professionLevel:77,totalHeroPower:179254151,individualPower:501007022,kills:0,giftLevel:null,hqLevel:null});
 assert.equal(profileStats(legacy).individualPower,null);
 assert.equal(shareOf({score:0,total:200}),0);
 assert.equal(shareOf({score:null,total:200}),null);
 assert.equal(shareOf({score:23,total:0}),null);
});
test('the current matchup never picks up the personal donation from a previous week',()=>{
 const prior={week:'2026-12-07',personal:{donations:{score:21}}};
 const latest={week:'2026-12-14',vs:{total:1},opponent:{tag:'SUN',total:0}};
 const current=homeWeek({...prior,performance:{weeks:[latest]}});
 assert.equal(current.week,latest.week);
 assert.equal(current.donations,undefined);
 assert.equal(current.opponent.total,0);
 assert.equal(homeWeek(prior).donations.score,21);
});
test('a confirmed Storm seat requires an explicit personal match in the current release',()=>{
 const team={mode:'desert',published:true,team:'A',time:'10:00',date:'2026-12-18',signups:[{mine:true,seat:'sub'}]};
 const find=change=>stormSeat({week:'2026-12-07',performance:{today:'2026-12-17',storms:[{...team,...change}]}},'desert');
 assert.equal(find({}).seat,'sub');
 for(const change of [{provisional:true},{published:false},{date:'2026-12-11'},{signups:[{seat:'starter',name:'Sage'}]}])assert.equal(find(change),null);
});
test('weekly history ignores top-five samples, unrelated empty weeks and duplicate personal flags',()=>{
 const data={weeks:[{week:'2026-12-14',donations:{score:0,total:2},vs:{total:null}},{week:'2026-12-07',vs:{score:9,total:300},opponent:{tag:'Snow'}}],
  reports:[{kind:'vs',scope:'week',day:'2026-11-30',rows:[{score:7,mine:true},{score:8,mine:true}]}]};
 const source=weekList(data,'vs');
 assert.equal(source.length,2);
 assert.equal(source[1].vs.score,undefined);
 assert.equal(source[1].vs.total,undefined);
 assert.equal(filterWeeks(source,'vs',{query:'ＳＮＯＷ'}).length,1);
 assert.equal(filterWeeks(source,'vs',{order:'score'})[0].vs.score,9);
 assert.equal(filterWeeks(source,'vs',{days:7,today:'2026-12-21'}).length,0);
 assert.equal(weekList(data,'donations')[0].donations.score,0);
});

test('the personal lineup filter requires an explicit member flag and a confirmed seat',()=>{
 const sameName={name:'Sage',seat:'starter'};
 const mine={...sameName,mine:true};
 assert.deepEqual(searchSignups([sameName,mine,{...mine,seat:'reserve'},{...mine,mine:'true'}],'','mine'),[mine]);
});
test('reports have one navigation destination in every Passport language',()=>{
 const kinds=Object.values(sections).flatMap(s=>s.kinds);
 assert.equal(new Set(kinds).size,kinds.length);
 for(const [key,section] of Object.entries(sections))assert.equal(sectionRoute(section.hash),key);
 assert.equal(sectionFor('meteorite'),'performance');
 assert.deepEqual(sections.weekly.kinds,['vs','donations']);
 for(const lang of Object.keys(languages)){
  assert.ok(Object.values(activityNames(lang)).every(Boolean));
  assert.ok(Object.values(sectionNames(lang)).every(Boolean));
 }
});
