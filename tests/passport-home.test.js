import test from 'node:test';
import assert from 'node:assert/strict';
import {homeCopy} from '../public/passport-home-copy.js';
import {serverDate,homeWeeks} from '../public/passport-home.js';
import {overviewPlan} from '../public/train-overview.js';
import {ruleLanguages} from '../public/member-rule-source.js';

test('home train date changes at 02:00 UTC the following day in winter and summer',()=>{
 assert.equal(serverDate(new Date('2026-12-15T01:59:59Z')),'2026-12-13');
 assert.equal(serverDate(new Date('2026-12-15T02:00:00Z')),'2026-12-14');
 assert.equal(serverDate(new Date('2026-07-07T01:59:59Z')),'2026-07-05');
 assert.equal(serverDate(new Date('2026-07-07T02:00:00Z')),'2026-07-06');
 const weeks=['2026-12-21','2026-12-07','2026-12-14'].map(week=>({week,rows:[]}));
 assert.deepEqual(homeWeeks(weeks,'2026-12-07').map(x=>x.week),['2026-12-07','2026-12-14']);
 assert.deepEqual(homeWeeks(weeks,'2026-12-28'),[]);
});

test('every language has both train categories and daily explanations tied to the published rules',()=>{
 const bullets=(key,size)=>({lines:Array.from({length:size},(_,i)=>'- **'+key+i+'**')});
 const guide=[{}, {lines:Array.from({length:7},(_,i)=>'| Day '+i+' | Award '+i+' |')},bullets('VS',3),bullets('Cooldown',3),bullets('Queue',8)];
 for(const code of ruleLanguages){
  assert.equal(homeCopy(code).length,16);
  assert.ok(homeCopy(code).every(Boolean));
  const {c,rows}=overviewPlan(guide,code);
  assert.equal(c.length,11);assert.ok(c.every(Boolean));
  assert.equal(rows.length,7);assert.equal(rows[0].rotation,c[7]);
  assert.deepEqual(rows[0].rotationRules,[c[9],'Queue0','Queue1','Queue2','Cooldown2']);
  assert.deepEqual(rows[0].awardRules,['VS0','VS1','VS2','Cooldown0','Cooldown1']);
  assert.equal(rows[4].awards,rows[2].awards);
  assert.equal(rows[5].awards,rows[6].awards);
  assert.doesNotMatch(rows[5].awards,/R4/);
  if(code==='en')assert.equal(rows[5].awards,'Leadership Rotation');
  assert.equal(rows[6].awardRules[0],'Award 5');
  assert.ok(rows.slice(1).every(row=>row.rotation===c[8]));
 }
 assert.equal(overviewPlan(guide.slice(0,4),'en'),null);
});

import {roundEntries} from '../public/passport-home.js';
test('Meteorite keeps both finishes, game places and precision without renumbering',()=>{
 const first={name:'A',rank:4,score:'3.10M',date:'2026-12-12',round:1};
 const second={...first,round:2,rank:98,score:'402K'};
 const next={...first,name:'B',rank:100};
 const board={meteorite:[first,next],meteoriteRounds:[next,second,first]};
 assert.deepEqual(roundEntries(board,1),[first,next]);
 assert.deepEqual(roundEntries(board,2),[second]);
 assert.deepEqual(roundEntries({meteorite:[first]},2),[]);
 assert.equal(board.meteoriteRounds[0],next);
});

import {stormLabels,searchSignups} from '../public/passport-storms.js';
test('Storm group filters keep original names for assigned players',()=>{
 const rows=[{name:'Ｒ io',seat:'sub'},{name:'Gio',seat:'starter'}];
 assert.deepEqual(searchSignups(rows,'rio'),rows.slice(0,1));
 assert.deepEqual(searchSignups(rows,''),rows);
 assert.deepEqual(searchSignups(rows,'other'),[]);
});
test('both Standout slots have examples in all Passport languages',()=>{
 const section=n=>({lines:Array(n).fill('- rule')});
 const guide=[{},{lines:Array(7).fill('| Day | Choice |')},section(3),section(3),section(8)];
 const examples=new Set();
 for(const lang of ruleLanguages){
  const {rows}=overviewPlan(guide,lang);
  assert.equal(stormLabels(lang).length,12);assert.ok(stormLabels(lang).every(Boolean));
  assert.equal(rows[2].awardRules[1],rows[4].awardRules[1]);
  assert.match(rows[4].awardRules[1],/100/);
  assert.equal(rows[3].awardRules.length,3);
  examples.add(rows[2].awardRules[1]);
 }
 assert.equal(examples.size,ruleLanguages.length);
});

import {seatLabels} from '../public/passport-storms.js';
test('role filters combine with player search and never infer a seat from a signup',()=>{
 const players=[{name:'Emi',seat:'starter'},{name:'EMI Two',seat:'sub',flexible:true},
  {name:'Sam',seat:'sub'},{name:'Emi Three',flexible:true},{name:'Kai',seat:'registered'}];
 assert.deepEqual(searchSignups(players,'emi','starter'),players.slice(0,1));
 assert.deepEqual(searchSignups(players,'emi','sub'),players.slice(1,2));
 assert.deepEqual(searchSignups(players,'','registered'),[]);
 assert.deepEqual(searchSignups(players,'','all'),players.slice(0,3));
 for(const lang of ruleLanguages){
  const labels=seatLabels(lang);
  assert.equal(new Set(labels).size,4);
  assert.ok(labels.every(Boolean));
  if(lang!=='en')assert.notDeepEqual(labels,seatLabels('en'));
 }
});
