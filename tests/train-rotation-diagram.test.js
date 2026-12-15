import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {splitRuleSections} from '../public/alliance-rules.js';
import {overviewPlan} from '../public/train-overview.js';
import {rotationDiagramPlan} from '../public/train-rotation-diagram.js';
const source=JSON.parse(await readFile(process.env.PUBLISHED_GUIDES_FILE||new URL('./member-guides.fixture.json',import.meta.url),'utf8'));
test('train diagram and overview preserve published queue text with and without Hold rules',()=>{
 for(const [lang,guide] of Object.entries(source.translations)){
  const sections=splitRuleSections(guide.train);
  assert.ok(rotationDiagramPlan(sections,lang),lang+' current source');
  assert.ok(overviewPlan(sections,lang),lang+' current overview');
  if(sections[4].lines.length===9)sections[4].lines.splice(4,1);
  for(const hold of [false,true]){
   const current=structuredClone(sections),line='- **Hold weeks.** Current published hold rule.';
   if(hold)current[4].lines.splice(4,0,line);
   const diagram=rotationDiagramPlan(current,lang),overview=overviewPlan(current,lang);
   assert.ok(diagram,lang);assert.ok(overview,lang);
   assert.equal(diagram.regular[1],current[4].lines.at(-1).replace(/^- /,'').replaceAll('**',''));
   assert.equal(diagram.hold,hold?'Hold weeks. Current published hold rule.':null);
   assert.match(diagram.separate,new RegExp(current[4].lines[hold?5:4].replace(/^- /,'').replaceAll('**','').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  }
 }
});
