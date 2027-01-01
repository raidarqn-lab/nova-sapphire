import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {splitRuleSections} from '../public/alliance-rules.js';
import {overviewPlan} from '../public/train-overview.js';
import {rotationDiagramPlan} from '../public/train-rotation-diagram.js';
const source=JSON.parse(await readFile(process.env.PUBLISHED_GUIDES_FILE||new URL('./member-guides.fixture.json',import.meta.url),'utf8'));
const clean=line=>line.replace(/^- /,'').replaceAll('**','').trim();
function verify(sections,lang){
 const diagram=rotationDiagramPlan(sections,lang),overview=overviewPlan(sections,lang);
 assert.ok(diagram,lang+' queue');
 assert.ok(overview,lang+' overview');
 const bullets=i=>sections[i].lines.filter(l=>l.startsWith('- ')).map(clean);
 const queue=bullets(4),vs=bullets(2);
 assert.deepEqual(overview.rows[0].awardRules.slice(0,vs.length),vs);
 assert.deepEqual(diagram.regular,[queue[2],queue.at(-1),queue.at(-3),queue[3]]);
 assert.deepEqual(diagram.monday,queue.slice(0,2));
 assert.equal(diagram.separate,queue.at(-4));
 assert.equal(diagram.attendance,queue.at(-2));
 const eligibility=bullets(3);
 const penalties=queue.slice(4,-4);
 if(eligibility.length===5)penalties.push(eligibility[2]);
 assert.deepEqual(diagram.penalties,penalties);
 for(const row of overview.rows)assert.ok(row.awardRules.includes(eligibility[2])||eligibility.length===3);
 for(const row of overview.rows.slice(1))assert.deepEqual(row.rotationRules,[queue[2],queue.at(-4),...queue.slice(4,-4),eligibility.at(-1)]);
}
test('all published VS and queue rules survive in each language',()=>{
 for(const [lang,guide] of Object.entries(source.translations))verify(splitRuleSections(guide.train),lang);
});
test('legacy, Hold and Conserve guides keep penalties separate from queue mechanics',()=>{
 for(const [vsCount,extra] of [[3,0],[3,1],[4,3],[6,4]]){
  const sections=splitRuleSections(source.translations.en.train);
  sections[2].lines=Array.from({length:vsCount},(_,i)=>'- **VS** '+i);
  const queue=sections[4].lines.filter(l=>l.startsWith('- '));
  sections[4].lines=[...queue.slice(0,4),...['Which days count','Hold','Win (Conserve)','Excused days'].slice(0,extra).map(s=>'- '+s),...queue.slice(-4)];
  verify(sections,'en');
 }
});
