import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {translations} from '../public/war-planning-copy.js';
import {openings,urgent} from '../public/war-opening.js';
import {languages} from '../public/passport-language.js';
const html=readFileSync(new URL('../public/war-planning-lead.html',import.meta.url),'utf8');
const english=Object.fromEntries([...html.matchAll(/data-t="([^"]+)">([^<]+)/g)].map(([,key,value])=>[key,value]));
test('the urgent role is public with no member session or form submission required',()=>{
 assert.match(html,/<title>URGENT/);
 assert.match(html,/property="og:title" content="URGENT/);
 assert.match(english.welcome,/do not need to be in NvSP/);
 assert.match(english.ai,/AI tools/);
 assert.doesNotMatch(html,/member-session|memberAuth|login\.html/);
});
test('all Passport languages include the urgent role, outside eligibility, Discord and AI preference',()=>{
 for(const code of Object.keys(languages)){
  const copy=code==='en'?english:translations[code];
  assert(urgent[code]);
  assert.equal(copy.title,openings[code]);
  for(const key of Object.keys(english))assert(copy[key]?.trim(),code+' '+key);
  assert(copy.apply.includes('RaidARQN')&&copy.apply.includes('NvSP'));
  assert(copy.welcome.includes('NvSP'));
  assert(copy.skills.includes('Discord'));
  assert.match(copy.ai,/AI|IA|KI|الذكاء الاصطناعي/,code);
  assert(copy.required!==copy.preferred);
 }
});
test('each language explains live coordination, decision authority and an example Discord post',()=>{
 for(const [lang,copy] of Object.entries({en:english,...translations})){
  assert(!Object.hasOwn(copy,'balance'),lang);
  assert.match(copy.coordinate,/Discord/,lang);
  assert.match(copy.authority,/R5/,lang);
  assert.match(copy.sample,/Discord/,lang);
  assert.match(copy.message,/18:50.*18:55/,lang);
  assert.match(copy.plan,/1616/,lang);
  for(const key of ['decisions','example','scenario','recommend','proposal','message','during']){
   assert(copy[key],lang+' '+key);
   if(lang!=='en')assert.notEqual(copy[key],english[key]);
  }
 }
});
