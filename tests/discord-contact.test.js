import test from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../public/intake-i18n.js';
import {cleanUsername} from '../public/discord-contact.js';
import {contactCopy} from '../public/discord-contact-copy.js';
test('every Passport locale has separate mobile and desktop Discord help',()=>{
 assert.deepEqual(Object.keys(contactCopy).sort(),Object.keys(languages).sort());
 for(const copy of Object.values(contactCopy)){
  assert.equal(copy.length,10);
  assert.ok(copy.every(str=>str.trim()));
  assert.notEqual(copy[4],copy[5]);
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
