import {discordCopy,discordInvite} from '../public/passport-discord.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {guideUI} from '../public/alliance-guide-copy.js';
import {splitRuleSections,ruleRoute,ruleSearchEntries,quickPlan,stormPlan,activitySection,discordSection} from '../public/alliance-rules.js';
import {searchCopy,searchEntries} from '../public/passport-search.js';
const guides=JSON.parse(await readFile(new URL('member-guides.fixture.json',import.meta.url),'utf8')).translations;
const langs=['ar','de','en','es','fr','id','ko','pl','pt','vi','zh-CN','zh-TW'];
const general=JSON.parse(await readFile(new URL('../public/alliance-general.json',import.meta.url),'utf8'));
Object.assign(general.translations,JSON.parse(await readFile(new URL('general-zh.fixture.json',import.meta.url),'utf8')));
general.translations.id=JSON.parse(await readFile(new URL('general-id.fixture.json',import.meta.url),'utf8'));
test('all guide sections and navigation are available in all Passport languages',()=>{
 assert.deepEqual(Object.keys(guides).sort(),langs);
 for(const lang of langs){assert.equal(guideUI[lang].length,16,lang);assert.equal(searchCopy[lang].length,8,lang);for(const topic of ['train','pvp']){const sections=splitRuleSections(guides[lang][topic]);assert.equal(sections.length,topic==='train'?7:6,lang+topic);assert.ok(sections.every(s=>s.title&&s.lines.length));if(lang!=='en')assert.notEqual(guides[lang][topic],guides.en[topic]);}assert.equal((guides[lang].train.match(/^\|/gm)||[]).length,7);assert.equal((guides[lang].pvp.match(/^\|/gm)||[]).length,3);}
});
test('general rule anchors and cross-language destinations remain stable',()=>{
 const expected=ruleSearchEntries(general,'en',guides).map(e=>e.target);
 for(const lang of langs){const items=ruleSearchEntries(general,lang,guides);assert.deepEqual(items.map(e=>e.target),expected,lang);assert.equal(new Set(items.map(e=>e.target)).size,items.length);for(const item of items)assert.ok(ruleRoute(item.target));}
 assert.equal(ruleRoute('#unrelated'),null);assert.equal(ruleRoute('#rules-unknown-1'),null);assert.deepEqual(ruleRoute('#rules-pvp-6'),{topic:'pvp',section:6});
});
test('search finds translated rule text and ranks title matches first',()=>{
 const queries={pl:'obecność','zh-CN':'优先','zh-TW':'優先',en:'priority',fr:'priorité',de:'Priorität',es:'prioridad',pt:'prioridade',id:'prioritas',vi:'ưu tiên',ko:'우선순위',ar:'الأولوية'};
 for(const lang of langs){const hits=searchEntries(ruleSearchEntries(general,lang,guides),queries[lang]);assert.ok(hits.length,lang);assert.ok(hits.some(e=>e.target.startsWith('#rules-pvp-')),lang);}
 assert.equal(searchEntries([{title:'Coupon balance',text:'Store',target:'a'},{title:'Other',text:'Coupon',target:'b'}],'coupon')[0].target,'a');
 assert.equal(searchEntries([{title:'Éligibilité',text:'Récompenses'}],'eligibilite').length,1);
 assert.deepEqual(searchEntries([{title:'Train',text:'Rules'}],'  '),[]);
 assert.deepEqual(searchEntries([{title:'Train',text:'Rules'}],'train missing'),[]);
});
test('policy essentials remain explicit in the revised English guide',()=>{
 for(const text of ['{cooldownDays} days','one weekday award per week','7.2M daily Monday–Saturday','VIP','does not restart','Golden Hammer Award','Tuesday–Sunday','one Awards Train from Monday through Sunday','at most once per week','R1–R5','21 days','7 days','14 days','Approved exemptions override penalties','never start or block'])assert.ok(guides.en.train.includes(text),text);
 for(const text of ['Seated','30 places: 20 starters and 10 substitutes','first-squad power','last 4 weeks','60 days','14-day ban','not a guaranteed place'])assert.ok(guides.en.pvp.includes(text),text);
 assert.ok(!guides.en.pvp.includes('Seeded'));
});

test('quick reference uses published labels and keeps rule destinations when sections move',()=>{
 const en=splitRuleSections(general.translations.en.introduction+'\n'+general.translations.en.guidelines);
 const original=quickPlan(en,en);
 assert.deepEqual(original.cards.map(c=>c.target),[2,3,10,9]);
 const moved=[{title:'New guideline',lines:['Text']},...en];
 const translated=structuredClone(moved);
 translated[2].lines[1]='- **35 000 points par semaine** — une règle publiée.';
 const updated=quickPlan(translated,moved);
 assert.equal(updated.index,2);
 assert.deepEqual(updated.cards[1],{label:'35 000 points par semaine',note:'une règle publiée.',target:4});
 translated[2].lines.push('Extra published condition');
 assert.equal(quickPlan(translated,moved),null);
 assert.equal(quickPlan([],[]),null);
});

test('Storm reference preserves all three days and seasonal exceptions in every language',()=>{
 for(const lang of langs){
  const sections=splitRuleSections(guides[lang].pvp);
  const plan=stormPlan(sections);
  assert.equal(plan.index,4);
  assert.equal(plan.days.length,3);
  assert.deepEqual(plan.notes,sections[4].lines.filter(l=>!l.startsWith('|')));
  assert.ok(plan.notes.length>0);
  sections[4].lines[0]='| Invalid |';
  assert.equal(stormPlan(sections),null);
 }
});

test('both level cards follow the shared minimums section in every language',()=>{
 const english=splitRuleSections('## Quick reference\n- **HQ level 35+**\n- **Profession level 100+**\n### Other\nBody\n### HQ and profession levels\nRequirements');
 const translated=splitRuleSections('## 规则速览\n- **总部至少 35 级**\n- **职业至少 100 级**\n### 其他\n内容\n### 总部和职业等级\n要求');
 assert.deepEqual(quickPlan(translated,english,'zh-CN').cards,[
  {label:'总部至少 35 级',note:'总部必须达到的最低等级。',target:2},
  {label:'职业至少 100 级',note:'工程师和战争统领均适用。',target:2}
 ]);
 assert.ok(quickPlan(english.slice(0,2),english.slice(0,2)).cards.every(c=>c.target===-1));
});

test('level cards lead the reference without changing section links or published notes',()=>{
 const en=splitRuleSections('## Quick reference\n- **VS score** — existing note\n- **HQ level 35+**\n- **Profession level 100+**\n### Alliance Duel\nVS\n### HQ and profession levels\nLevels');
 const captions=new Set();
 for(const lang of langs){
  const {cards}=quickPlan(en,en,lang);
  assert.deepEqual(cards.map(c=>c.label),['HQ level 35+','Profession level 100+','VS score']);
  assert.deepEqual(cards.map(c=>c.target),[2,2,1]);
  assert.ok(cards.every(c=>c.note));
  captions.add(cards[0].note+cards[1].note);
 }
 assert.equal(captions.size,langs.length);
 en[0].lines[1]='- **HQ level 36+** — updated by leadership';
 assert.deepEqual(quickPlan(en,en).cards[0],{label:'HQ level 36+',note:'updated by leadership',target:2});
});

test('the absence shortcut follows the activity rule and never an unrelated section',()=>{
 const en=splitRuleSections(general.translations.en.introduction+'\n'+general.translations.en.guidelines);
 for(const source of [en,[{title:'Another policy',lines:[]},...en]]){
  const activity=activitySection(source);
  assert.ok(activity>=0);
  assert.equal(quickPlan(source,source).cards.find(c=>/inactive/i.test(c.label)).target,activity);
  assert.equal(activitySection(source.filter((_,i)=>i!==activity)),-1);
 }
});

test('the dashboard and the named Discord rule share one localized invitation',()=>{
 assert.equal(discordInvite,'https://discord.gg/xausNMeWU');
 assert.equal(new Set(langs.map(lang=>discordCopy(lang)[0])).size,langs.length);
 for(const lang of langs)assert.ok(discordCopy(lang).every(Boolean));
 const en=splitRuleSections(general.translations.en.introduction+'\n'+general.translations.en.guidelines);
 const index=discordSection(en);
 assert.ok(index>=0);
 assert.match(en[index].title,/Discord/);
 const intro={title:'Introduction',lines:['Join Discord']};
 assert.equal(discordSection([intro,...en]),index+1);
 assert.equal(discordSection([intro]),-1);
});
