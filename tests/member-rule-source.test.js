import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {shareLabels,trainRulesURL} from '../public/train-share.js';
import {ruleLanguages,loadPublishedRules,guideCopy,guideURL,validateGeneral,validateGuides,validateSettings} from '../public/member-rule-source.js';
import {ruleSearchEntries,splitRuleSections} from '../public/alliance-rules.js';
const bundle=JSON.parse(await readFile(new URL('member-guides.fixture.json',import.meta.url),'utf8'));
const general=JSON.parse(await readFile(new URL('../public/alliance-general.json',import.meta.url),'utf8'));
Object.assign(general.translations,JSON.parse(await readFile(new URL('general-zh.fixture.json',import.meta.url),'utf8')));
general.translations.id=JSON.parse(await readFile(new URL('general-id.fixture.json',import.meta.url),'utf8'));
const publication={alliance:'NvSP',published:general,draft:{translations:{en:{guidelines:'PRIVATE_DRAFT'}}}};
function server({cooldown=14,rules=publication,guides=bundle,failed=[]}={}){return async(url,options)=>{
 assert.equal(options.cache,'no-store');assert.equal(options.credentials,'omit');
 const key=url===guideURL?'guides':url.endsWith('published_alliance_rules')?'general':'settings';
 if(key==='general')assert.deepEqual(JSON.parse(options.body),{alliance_tag:'NvSP'});
 return {ok:!failed.includes(key),json:async()=>key==='guides'?guides:key==='general'?rules:{cooldownDays:cooldown}};
 };}
test('members read the current publication, never drafts or bundled copies',async()=>{
 const before=await loadPublishedRules(server());assert.deepEqual(before.general,{translations:{...general.translations,pl:general.translations.en}});assert.ok(!JSON.stringify(before).includes('PRIVATE_DRAFT'));
 const changed=structuredClone(publication);changed.published.translations.en.guidelines='## Newly published rule\n- Current guidance.';
 const after=await loadPublishedRules(server({rules:changed,cooldown:21}));
 assert.match(after.general.translations.en.guidelines,/Newly published/);
 const copy=guideCopy(after.guides,after.settings);assert.match(copy.en.train,/21 days/);
 assert.ok(ruleSearchEntries(after.general,'en',copy).some(x=>x.title==='Newly published rule'));
});
test('cooldown updates reach every language and zero is supported',async()=>{
 const current=await loadPublishedRules(server({cooldown:0}));const copy=guideCopy(current.guides,current.settings);
 for(const [lang,guide] of Object.entries(copy)){assert.ok(!guide.train.includes('{cooldownDays}'),lang);assert.ok(guide.train.includes('0'),lang);}
});
test('failures do not replace published guidance with stale bundled rules',async()=>{
 const partial=await loadPublishedRules(server({failed:['general','settings']}));assert.equal(partial.general,null);assert.equal(partial.settings,null);
 const copy=guideCopy(partial.guides,partial.settings);assert.equal(copy.en.train,'');assert.match(copy.en.pvp,/Seated/);
 const missing=await loadPublishedRules(server({failed:['guides']}));assert.equal(guideCopy(missing.guides,missing.settings),null);
});
test('incomplete translations, drafts and invalid settings are rejected',()=>{
 assert.throws(()=>validateGeneral({alliance:'NvSP',translations:general.translations}));
 const incomplete=structuredClone(publication);delete incomplete.published.translations.ar;assert.throws(()=>validateGeneral(incomplete));
 const missing=structuredClone(bundle);delete missing.translations.ko.pvp;assert.throws(()=>validateGuides(missing));
 for(const cooldownDays of [-1,366,'14',null])assert.throws(()=>validateSettings({cooldownDays}));
});

test('newly published plain paragraphs remain visible with a translated section label',()=>{
 assert.deepEqual(splitRuleSections('First rule.\nSecond rule.','Général'),[{title:'Général',lines:['First rule.','Second rule.']}]);
});

test('sharing sends a clean public URL, without Passport state or a forced language',()=>{
 assert.equal(trainRulesURL('https://nova.join1616.com/intake.html?lang=de&session=private#rules-train-2'),
  'https://nova.join1616.com/train-rules.html');
 for(const lang of ruleLanguages){
  assert.equal(shareLabels[lang].length,4);
  assert.ok(shareLabels[lang].every(Boolean));
 }
});
test('the public chart uses only published guides and settings and picks up changes',async()=>{
 const requests=[];
 async function read(cooldown,guides){
  const fetcher=server({cooldown,guides});
  const data=await loadPublishedRules((url,options)=>{
   requests.push(url);
   assert.ok(url===guideURL||url.endsWith('/rpc/published_member_rule_settings'));
   assert.ok(!options.headers?.['X-Nova-Session']);
   return fetcher(url,options);
  },{trainOnly:true});
  assert.equal(data.general,null);
  return guideCopy(data.guides,data.settings).en.train;
 }
 assert.match(await read(9,bundle),/9 days/);
 const changed=structuredClone(bundle);
 changed.translations.en.train+='\n- Newly published train rule.';
 assert.match(await read(5,changed),/5 days[\s\S]*Newly published train rule/);
 assert.equal(requests.length,4);
});

test('Polish rules follow published changes independently of drafts',()=>{
 const rules=structuredClone(publication);
 const pl={introduction:'Witaj',guidelines:'## Zasady'};
 rules.draft.translations.pl=pl;
 assert.deepEqual(validateGeneral(rules).translations.pl,general.translations.en);
 rules.published.translations.pl=pl;
 assert.deepEqual(validateGeneral(rules).translations.pl,pl);
 const guides=structuredClone(bundle);
 guides.translations.pl={train:'## Pociągi\nPrzerwa wynosi {cooldownDays} dni.',pvp:'## Zapisy'};
 assert.match(guideCopy(validateGuides(guides),{cooldownDays:21}).pl.train,/21 dni/);
});
