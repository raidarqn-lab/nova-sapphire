import test from 'node:test';
import assert from 'node:assert/strict';
import {homeCopy} from '../public/passport-home-copy.js';
import {serverDate,homeWeeks} from '../public/passport-home.js';
import {overviewPlan} from '../public/train-overview.js';
import {ruleLanguages} from '../public/member-rule-source.js';

test('home and train week switch at the Pacific evening reset, also in summer',()=>{
 assert.equal(serverDate(new Date('2026-12-14T02:59:59Z')),'2026-12-13');
 assert.equal(serverDate(new Date('2026-12-14T03:00:00Z')),'2026-12-14');
 assert.equal(serverDate(new Date('2026-07-06T02:00:00Z')),'2026-07-06');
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
  assert.equal(rows[6].awardRules[0],'Award 5');
  assert.ok(rows.slice(1).every(row=>row.rotation===c[8]));
 }
 assert.equal(overviewPlan(guide.slice(0,4),'en'),null);
});
