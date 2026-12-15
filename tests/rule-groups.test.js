import assert from 'node:assert/strict';
import test from 'node:test';
import {ruleGroups} from '../public/rule-groups.js';
import {ruleLanguages} from '../public/member-rule-source.js';
import {searchEntries} from '../public/passport-search.js';
const sample=['Our Purpose','Quick reference','1. Alliance Duel (VS) Requirements','2. Alliance Donations','3. Buster Day & Shield Requirements','4. Hive Formation & Positioning','5. Respect & Inclusion','6. Communication & Leadership','7. Desert Storm Participation','8. Activity Requirements','9. Seasonal Kill Requirements','10. Scheduled Battles & Season Participation','11. Alliance Notifications','12. Discord & Voice Communication','Accountability & Consequences','Recognition & Alliance Culture','Our Standard','Fairness, Flexibility & Individual Circumstances','HQ and profession levels'].map(title=>({title}));
test('all localized groups retain each chapter once and preserve source IDs',()=>{
 for(const lang of ruleLanguages){
  const groups=ruleGroups(sample,1,lang);
  assert.equal(groups.length,4);
  assert.deepEqual(groups[0].indices,[2,3]);
  assert.equal(new Set(groups.map(g=>g.title)).size,4);
  assert.deepEqual(groups.flatMap(g=>g.indices).sort((a,b)=>a-b),sample.map((_,i)=>i).filter(i=>i!==1));
  if(lang!=='en')assert.notEqual(groups[0].title,'Weekly goals');
 }
});
test('reordered and new chapters remain reachable, including a changed quick reference',()=>{
 const groups=ruleGroups([{title:'New rule'},...sample].reverse(),-1,'en');
 assert.deepEqual(groups.at(-1).indices,[17,19]);
 assert.deepEqual(groups[0].indices,[16,15]);
 assert.equal(groups.flatMap(g=>g.indices).length,20);
});
test('local search can find all chapters, including body text and translated categories',()=>{
 const rows=sample.map(s=>({...s,text:'Révision',context:'Objectifs'}));
 assert.equal(searchEntries(rows,'objectifs revision',rows.length).length,rows.length);
});
