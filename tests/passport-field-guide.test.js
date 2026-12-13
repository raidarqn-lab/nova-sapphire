import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {guideUI} from '../public/alliance-guide-copy.js';
import {splitRuleSections,ruleRoute,ruleSearchEntries} from '../public/alliance-rules.js';
import {searchCopy,searchEntries} from '../public/passport-search.js';
const guides=JSON.parse(await readFile(new URL('member-guides.fixture.json',import.meta.url),'utf8')).translations;
const langs=['ar','de','en','es','fr','id','ko','pt','vi','zh-CN','zh-TW'];
const general=JSON.parse(await readFile(new URL('../public/alliance-general.json',import.meta.url),'utf8'));
Object.assign(general.translations,JSON.parse(await readFile(new URL('general-zh.fixture.json',import.meta.url),'utf8')));
general.translations.id=JSON.parse(await readFile(new URL('general-id.fixture.json',import.meta.url),'utf8'));
test('all guide sections and navigation are available in all nine languages',()=>{
 assert.deepEqual(Object.keys(guides).sort(),langs);
 for(const lang of langs){assert.equal(guideUI[lang].length,16,lang);assert.equal(searchCopy[lang].length,8,lang);for(const topic of ['train','pvp']){const sections=splitRuleSections(guides[lang][topic]);assert.equal(sections.length,6,lang+topic);assert.ok(sections.every(s=>s.title&&s.lines.length));if(lang!=='en')assert.notEqual(guides[lang][topic],guides.en[topic]);}assert.equal((guides[lang].train.match(/^\|/gm)||[]).length,7);assert.equal((guides[lang].pvp.match(/^\|/gm)||[]).length,3);}
});
test('general rule anchors and cross-language destinations remain stable',()=>{
 const expected=ruleSearchEntries(general,'en',guides).map(e=>e.target);
 for(const lang of langs){const items=ruleSearchEntries(general,lang,guides);assert.deepEqual(items.map(e=>e.target),expected,lang);assert.equal(new Set(items.map(e=>e.target)).size,items.length);for(const item of items)assert.ok(ruleRoute(item.target));}
 assert.equal(ruleRoute('#unrelated'),null);assert.equal(ruleRoute('#rules-unknown-1'),null);assert.deepEqual(ruleRoute('#rules-pvp-6'),{topic:'pvp',section:6});
});
test('search finds translated rule text and ranks title matches first',()=>{
 const queries={'zh-CN':'优先','zh-TW':'優先',en:'priority',fr:'priorité',de:'Priorität',es:'prioridad',pt:'prioridade',id:'prioritas',vi:'ưu tiên',ko:'우선순위',ar:'الأولوية'};
 for(const lang of langs){const hits=searchEntries(ruleSearchEntries(general,lang,guides),queries[lang]);assert.ok(hits.length,lang);assert.ok(hits.some(e=>e.target.startsWith('#rules-pvp-')),lang);}
 assert.equal(searchEntries([{title:'Coupon balance',text:'Store',target:'a'},{title:'Other',text:'Coupon',target:'b'}],'coupon')[0].target,'a');
 assert.equal(searchEntries([{title:'Éligibilité',text:'Récompenses'}],'eligibilite').length,1);
 assert.deepEqual(searchEntries([{title:'Train',text:'Rules'}],'  '),[]);
 assert.deepEqual(searchEntries([{title:'Train',text:'Rules'}],'train missing'),[]);
});
test('policy essentials remain explicit in the revised English guide',()=>{
 for(const text of ['{cooldownDays} days','one Awards conductor assignment per week','7.2M on each of all six VS days','VIP','does not restart','Golden Hammer Award','Tuesday–Sunday','even in the same week','never start or block'])assert.ok(guides.en.train.includes(text),text);
 for(const text of ['Seated','30 places: 20 starters and 10 substitutes','first-squad power','last 4 weeks','60 days','14-day ban','not a guaranteed place'])assert.ok(guides.en.pvp.includes(text),text);
 assert.ok(!guides.en.pvp.includes('Seeded'));
});
