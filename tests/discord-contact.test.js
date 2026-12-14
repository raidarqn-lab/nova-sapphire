import test from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../public/intake-i18n.js';
import {cleanUsername} from '../public/discord-contact.js';
import {contactCopy} from '../public/discord-contact-copy.js';
test('every Passport locale has separate mobile and desktop Discord help',()=>{
 assert.deepEqual(Object.keys(contactCopy).sort(),Object.keys(languages).sort());
 for(const copy of Object.values(contactCopy)){
  assert.equal(copy.length,14);
  assert.ok(copy.every(str=>str.trim()));
  assert.notEqual(copy[4],copy[5]);
  assert.match(copy[10],/Discord/);
  assert.notEqual(copy[12],copy[13]);
 }
});
test('Passport asks for the account username and explains both alternatives',()=>{
 const [tip,warning]=contactCopy.en.slice(10);
 assert.match(tip,/main Discord account username/);
 assert.match(warning,/display name or a server nickname/);
 for(const [lang,copy] of Object.entries(contactCopy)){
  if(lang!=='en')assert.notEqual(copy[11],warning);
 }
});
test('accept modern Discord usernames and identify display names or legacy tags',()=>{
 assert.equal(cleanUsername(' @Nova.sage_1 '),'nova.sage_1');
 for(const value of ['','x','a..z','Name#1234','Sage Nova','@@abc','a'.repeat(33)])assert.equal(cleanUsername(value),null);
});

import {guideCopy} from '../public/dig-guide.js';
test('every Passport locale explains the dig group and the exact Discord mention',()=>{
 assert.deepEqual(Object.keys(guideCopy).sort(),Object.keys(languages).sort());
 for(const [lang,[join,send,dismiss,settings]] of Object.entries(guideCopy)){
  assert(join.includes('Nova Family'));
  for(const token of ['#dig-alerts','@dig','11'])assert(send.includes(token));
  assert(dismiss&&settings);
  if(lang!=='en')assert.notEqual(send,guideCopy.en[1]);
 }
});
