import test from 'node:test';
import assert from 'node:assert/strict';
import {peers,recorded,savedSquads,squadChange,stormRecord,privateBests,verifiedDuel} from '../public/passport-progress-model.js';
import {dayTip} from '../public/passport-day.js';
import {dashboardLanguages} from '../public/member-copy-dashboard.js';

test('alliance finals require the exact six days, with zero and ties preserved',()=>{
 const days=Array.from({length:6},(_,i)=>({day:'2026-12-'+(14+i),alliance:i,opponent:1}));
 const check=days=>verifiedDuel({week:'2026-12-14',matchup:{days}});
 assert.equal(check(days).won,4);
 assert.equal(check(days).lost,1);
 assert.equal(check(days.slice(1)),null);
 assert.equal(check([days[1],...days.slice(1)]),null);
 assert.equal(check([{...days[0],opponent:null},...days.slice(1)]),null);
});
test('small cohorts and incomplete totals remain unavailable',()=>{
 const group={median:10,hq:32,count:5};
 assert.equal(peers({squads:{...group,count:4}}),null);
 assert.equal(peers({squads:group}),group);
 const row={week:'2026-12-07',vs:{count:3,total:0}};
 assert.deepEqual(recorded({weeks:[{week:'2026-12-14',vs:{count:2,total:100}},row]}),[row]);
});
test('first squad uses dated comparable readings and preserves missing slots',()=>{
 const make=(power,type='tank')=>({type,power});
 const record={current:{updatedAt:'2026-12-14',squads:[make(500),null,make(300)]},
  history:[{savedAt:'2026-11-14',data:{squads:[make(420)]}},{savedAt:'2026-12-10',data:{squads:[make(450)]}}]};
 assert.deepEqual(savedSquads(record).map(x=>x.slot),[1,3]);
 assert.equal(squadChange(record).change,80);
 record.history[1].data.squads=[make(100,'air')];
 assert.equal(squadChange(record),null);
 record.history.shift();
 assert.equal(squadChange(record),null);
});
test('no inferred wins, seats or personal best from incomplete or duplicated reports',()=>{
 const today='2026-12-18',kind='canyon',row={mine:true,score:10};
 const report={kind,scope:'alliance',day:today,rows:[row,{mine:false,score:900}]};
 const past={...report,day:'2026-12-11',won:true,rows:[{mine:true,score:0}]};
 const future={...report,day:'2026-12-25',won:false};
 const slot={mode:kind,date:today,published:true,signups:[{mine:true,seat:'starter'}]};
 const data={today,reports:[past,report,future],storms:[slot,{...slot,provisional:true},{...slot,published:false}]};
 const {teams,assignments}=stormRecord(data,kind);
 assert.equal(teams.length,1);
 assert.deepEqual([teams[0].wins,teams[0].losses,assignments],[1,0,['starter']]);
 assert.equal(privateBests(data)[0].score,10);
 data.reports.push({...report,won:true});
 assert.equal(privateBests(data)[0].score,0);
 assert.equal(stormRecord(data,kind).teams[0].wins,1);
 data.reports=[{...report,rows:[row,row]},{...report,kind:'vs',scope:'day'}];
 assert.deepEqual(privateBests(data),[]);
});
test('each server day has a distinct tip in each supported language',()=>{
 assert.equal(dashboardLanguages.length,11);
 for(const lang of dashboardLanguages){
  const tips=Array.from({length:7},(_,i)=>dayTip(lang,i));
  assert.equal(new Set(tips).size,7);assert(tips.every(Boolean));
  if(lang!=='en')assert.notEqual(tips[0],dayTip('en',0));
 }
});
