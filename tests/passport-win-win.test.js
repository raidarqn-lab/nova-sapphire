import test from 'node:test';
import assert from 'node:assert/strict';
import {matchRows,filterMatches,matchLabels} from '../public/passport-win-win.js';
import {languages} from '../public/passport-language.js';

const data={canChoose:true,pair:{buddyKey:'w2',role:'Engineer'},candidates:[
 {key:'w1',name:'Mira',partnerName:'Ana'},
 {key:'w2',name:'Mira',partnerName:'Zed'},
 {key:'w3',name:'Free',partnerName:null}
]};
test('Engineer sees assigned pairs only, with their own first by key, even with duplicate names',()=>{
 assert.deepEqual(matchRows(data,'War Leader'),[
  {engineer:'Zed',leader:'Mira',mine:true},
  {engineer:'Ana',leader:'Mira',mine:false}
 ]);
});
test('unpaired War Leader can browse assigned pairs in Engineer / War Leader order',()=>{
 const rows=matchRows({...data,pair:null},'War Leader');
 assert.deepEqual(rows[0],{engineer:'Mira',leader:'Ana',mine:false});
 assert.equal(rows.length,2);
 assert.deepEqual(matchRows({canChoose:true,candidates:[]},'Engineer'),[]);
});
test('no list for missing or ineligible member responses',()=>{
 for(const response of [null,{pair:null},{...data,canChoose:false},{canChoose:true}]){
  assert.equal(matchRows(response,'Engineer'),null);
 }
 assert.equal(matchRows({...data,pair:null},null),null);
});
test('filter accepts either name, mixed case, spacing and full-width input',()=>{
 const rows=matchRows(data);
 assert.deepEqual(filterMatches(rows,' Ｚ e D '),[rows[0]]);
 assert.deepEqual(filterMatches(rows,'mir'),rows);
 assert.deepEqual(filterMatches(rows,'free'),[]);
});
test('all Passport languages include matches, player search and empty state',()=>{
 for(const lang of Object.keys(languages)){
  const copy=matchLabels(lang);
  assert.equal(copy.length,3);assert.ok(copy.every(Boolean));
  if(lang!=='en')assert.notDeepEqual(copy,matchLabels('en'));
 }
});
