import test from 'node:test';
import assert from 'node:assert/strict';
import {BASE_SKINS,TURKEY_ID,baseName,matchesBaseName} from '../public/base-catalog.js';
import {languages} from '../public/passport-language.js';

test('every base, including the featured one, has a label in every Passport language',()=>{
 const ids=new Set(BASE_SKINS.map(s=>s.id));
 assert.equal(ids.size,BASE_SKINS.length);
 assert.ok(ids.has(TURKEY_ID));
 for(const skin of BASE_SKINS){
  assert.equal(baseName(skin,'en'),skin.name);
  assert.equal(baseName(skin,'unknown'),skin.name);
  for(const lang of Object.keys(languages)){
   const name=baseName(skin,lang);
   assert.ok(name.trim());
   if(lang!=='en')assert.notEqual(name,skin.name,skin.id+' '+lang);
   assert.ok(matchesBaseName(skin,name));
  }
 }
});

test('base search works across languages, accents, case and punctuation without changing IDs',()=>{
 const find=q=>BASE_SKINS.filter(s=>matchesBaseName(s,q)).map(s=>s.id);
 assert.deepEqual(find('  '),BASE_SKINS.map(s=>s.id));
 for(const term of ['Enchanted Fungus','JAMUR AJAIB','Champignon enchante','마법의 버섯','الفطر المسحور']){
  assert.deepEqual(find(term),['10007'],term);
 }
 for(const term of ['Meowlody','Melodi Meong'])assert.deepEqual(find(term),['10016']);
 assert.deepEqual(find('Den Mat Troi'),['15007']);
 assert.deepEqual(find('Kalkun'),[TURKEY_ID]);
 assert.deepEqual(find('nonexistent'),[]);
 assert.equal(baseName({name:'Future skin'},'id'),'Future skin');
});
