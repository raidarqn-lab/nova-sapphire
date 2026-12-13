import test from 'node:test';
import assert from 'node:assert/strict';
import {meteorLabels,standings,placed,rankGaps} from '../public/passport-meteorite.js';
import {languages} from '../public/passport-language.js';

const player={name:'Star',tag:'NvSP',server:'1616',alliance:'Nova Sapphire',score:'3.10M',round:1,board:'player',mine:true,rank:92};
const rival={...player,tag:'WWNB',server:'1574',alliance:'We Will Not Behave',mine:false,rank:1};
const second={...player,round:2,rank:53};
const alliance={...player,board:'alliance',name:'Nova Sapphire',rank:3,mine:false,score:'32000000'};
const rows=[second,player,rival,alliance];
test('standings retain event ranks and precision when searching by tag, name or server',()=>{
 assert.deepEqual(standings(rows,1,'player'),[rival,player]);
 for(const term of ['#1616','Ｎｏｖａ sapphire','[nvsp]'])assert.deepEqual(standings(rows,1,'player',term),[player]);
 assert.deepEqual(standings(rows,2,'player','Star'),[second]);
 assert.deepEqual(standings(rows,1,'alliance'),[alliance]);
 assert.equal(standings(rows,1,'player')[1].score,'3.10M');
});
test('personal results use server-confirmed membership and keep both placements',()=>{
 assert.deepEqual(placed(rows),[player,second]);
 assert.deepEqual(placed([rival,{...alliance,mine:true},{...player,mine:'false'}]),[]);
});
test('gaps reflect recorded ranks and do not invent positions after the last entry',()=>{
 assert.deepEqual(rankGaps([{rank:3},{rank:6}]),[1,2,4,5]);
 assert.deepEqual(rankGaps([]),[]);
});
test('Meteorite controls have local copy in every Passport language',()=>{
 for(const lang of Object.keys(languages)){
  const labels=meteorLabels(lang);
  assert.equal(labels.length,7);assert.ok(labels.every(Boolean));
  if(lang!=='en')assert.notDeepEqual(labels,meteorLabels('en'));
 }
});
