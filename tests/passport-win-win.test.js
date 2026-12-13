import test from 'node:test';
import assert from 'node:assert/strict';
import {matchRows,filterMatches,matchLabels} from '../public/passport-win-win.js';
import {languages} from '../public/passport-language.js';

const data={matches:[
 {engineer:'Ana',leader:'Mira',mine:false},
 {engineer:'Zed',leader:'Mira',mine:true}
]};
test('own match comes first even with duplicate names, without changing the response',()=>{
 assert.deepEqual(matchRows(data),[data.matches[1],data.matches[0]]);
});
test('members without partner selection privileges can browse current pairs',()=>{
 const rows=matchRows({pair:null,canChoose:false,candidates:[],matches:[
  {engineer:'B',leader:'C',mine:false},{engineer:'A',leader:'D',mine:false}
 ]});
 assert.deepEqual(rows.map(row=>row.engineer),['A','B']);
 assert.deepEqual(matchRows({matches:[]}),[]);
});
test('legacy and missing responses never substitute the partner picker for the match list',()=>{
 for(const response of [null,{pair:null},{canChoose:true,candidates:[{name:'A',partnerName:'B'}]}]){
  assert.equal(matchRows(response),null);
 }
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
