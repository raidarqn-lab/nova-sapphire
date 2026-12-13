import test from 'node:test';
import assert from 'node:assert/strict';
import {clockFormats} from '../public/passport-clocks.js';

test('the game stays on UTC−2 across DST and the local date can differ',()=>{
 const [game,local]=clockFormats('en','America/Vancouver');
 for(const [month,hour] of [['01','18'],['07','19']]){
  const now=new Date('2025-'+month+'-06T02:00:00Z');
  assert.equal(game.time.format(now),'00:00:00');
  assert.equal(local.time.format(now),hour+':00:00');
  assert.notEqual(game.date.format(now),local.date.format(now));
 }
});

test('both clocks have distinct labels in all Passport languages',()=>{
 for(const lang of ['en','fr','de','es','pt','vi','ar','ko','id','zh-CN','zh-TW']){
  const [game,local]=clockFormats(lang);
  assert.notEqual(game.label,local.label);
  if(lang!=='en'){
   assert.notEqual(game.label,'Server time');
   assert.notEqual(local.label,'Local time');
  }
 }
});
