import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {languages,translations} from '../public/intake-i18n.js';
test('matches the eight Join1616 languages and translates every member key',()=>{
 assert.deepEqual(Object.keys(languages).sort(),['ar','de','en','es','fr','ko','pt','vi']);
 const keys=Object.keys(translations.en).sort();
 for(const [lang,copy] of Object.entries(translations)){
  assert.deepEqual(Object.keys(copy).sort(),keys,lang);
  for(const key of keys){assert.ok(copy[key].trim(),`${lang}:${key}`);assert.deepEqual(copy[key].match(/\{\w+\}/g),translations.en[key].match(/\{\w+\}/g),`${lang}:${key} placeholders`);}
 }
});
test('member pages use translated keys with stable backend option values',async()=>{
 const intake=await readFile(new URL('../public/intake.html',import.meta.url),'utf8');
 const login=await readFile(new URL('../public/login.html',import.meta.url),'utf8');
 for(const [,key] of (intake+login).matchAll(/data-i18n="([^"]+)"/g))assert.ok(translations.en[key],key);
 for(const profession of ['Engineer','War Leader'])assert.ok(intake.includes(`value="${profession}"`));
 assert.ok(intake.includes('id="language"'));
 assert.ok(login.includes('id="language"'));
});
