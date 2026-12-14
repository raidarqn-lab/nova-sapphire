import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {languages,translations} from '../public/intake-i18n.js';
test('matches the nine Passport languages and translates every member key',()=>{
 assert.deepEqual(Object.keys(languages).sort(),['ar','de','en','es','fr','id','ko','pt','vi','zh-CN','zh-TW']);
 const keys=Object.keys(translations.en).sort();
 for(const [lang,copy] of Object.entries(translations)){
  assert.deepEqual(Object.keys(copy).sort(),keys,lang);
  for(const key of keys){assert.ok(copy[key].trim(),`${lang}:${key}`);assert.deepEqual(copy[key].match(/\{\w+\}/g),translations.en[key].match(/\{\w+\}/g),`${lang}:${key} placeholders`);}
 }
});
test('member pages use translated keys with stable backend option values',async()=>{
 const intake=await readFile(new URL('../public/intake.html',import.meta.url),'utf8');
 const details=await readFile(new URL('../public/passport-details.html',import.meta.url),'utf8');
 assert.ok(!intake.includes('id="details-form"'));
 const login=await readFile(new URL('../public/login.html',import.meta.url),'utf8');
 for(const [,key] of (intake+details+login).matchAll(/data-i18n="([^"]+)"/g))assert.ok(translations.en[key],key);
 for(const profession of ['Engineer','War Leader'])assert.ok(details.includes(`value="${profession}"`));
 assert.ok(intake.includes('id="language"'));
 assert.ok(login.includes('id="language"'));
});

test('Indonesian covers the separate controls, interpolation, and saved values',async()=>{
 const {copy,helpText}=await import('../public/passport-help-copy.js');
 const {baseLanguages,baseText}=await import('../public/base-collection-i18n.js');
 const {couponActionCopy}=await import('../public/passport-summary.js');
 const {setLocale}=await import('../public/passport-language.js?v=zh-1');
 const {t,errorText}=await import('../public/intake-i18n.js');
 assert.equal(languages.id,'Bahasa Indonesia');
 assert.equal(setLocale('id'),true);
 try{
  assert.equal(t('preferredLanguage'),'Bahasa pilihan');
  assert.equal(t('squad',{n:4}),'Skuad 4');
  assert.equal(t('War Leader'),'Pemimpin Perang');
  assert.equal(t('Missile'),'Rudal');
  assert.equal(t('Sick'),'Sakit');
  assert.match(errorText({code:'invalid_details'}),/kolom wajib/);
  assert.equal(copy.id.length,copy.en.length);
  for(const [index,line] of copy.id.entries()){
   assert.ok(line.trim());
   assert.deepEqual(line.match(/\{\w+\}/g),copy.en[index].match(/\{\w+\}/g));
  }
  assert.equal(helpText('id',9),'Pilih pasangan saya');
  assert.equal(couponActionCopy.id,'Perbarui saldo');
  assert.ok(baseLanguages.includes('id'));
  assert.equal(baseText('id','selected',{n:3}),'3 dipilih');
  assert.equal(baseText('id','question'),'Apakah kamu punya markas Mobil Hias Kalkun?');
 }finally{setLocale('en');}
});
