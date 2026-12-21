import test from 'node:test';
import assert from 'node:assert/strict';
import {trainPortraitReply} from '../supabase/member-train-portraits/handler.mjs';

const week='2026-12-21',actor={accountId:'member'};
const reply=(status,data)=>({status,data});
const unexpected=()=>assert.fail('Unexpected operation');

test('train portrait reply only signs verified occupants, in one batch, with no private metadata',async()=>{
 let batches=0;
 const api=async(path,method,body)=>{
  assert.equal(path,'/rest/v1/rpc/nova_train_store');
  assert.equal(method,'POST');
  assert.deepEqual(body,{action:'member-train-portraits',args:{accountId:'member',week}});
  return {week,rows:[
   {day:0,slot:1,departureIndex:2,playerKey:'recipient',vipPlayerKey:'vip',portraitAsset:'first',vipPortraitAsset:'second',backupKey:'private'},
   {day:1,slot:1,departureIndex:0,playerKey:'vip',vipPlayerKey:null,portraitAsset:'second',vipPortraitAsset:null,portrait:'private'}
  ]};
 };
 const sign=async({posts})=>{
  batches++;
  assert.deepEqual(posts.map(p=>p.portraitAsset),['first','second','second',null]);
  return {posts:posts.map(p=>({portrait:p.portraitAsset?'copy-'+p.portraitAsset:null}))};
 };
 const {status,data}=await trainPortraitReply(week,actor,api,null,sign,reply);
 assert.equal(batches,1);
 assert.equal(status,200);
 assert.deepEqual(data,{week,rows:[
  {day:0,slot:1,departureIndex:2,playerKey:'recipient',vipPlayerKey:'vip',portrait:'copy-first',vipPortrait:'copy-second'},
  {day:1,slot:1,departureIndex:0,playerKey:'vip',vipPlayerKey:null,portrait:'copy-second',vipPortrait:null}
 ]});
});

test('invalid date, mismatched week, excessive results and storage-independent failures never sign',async()=>{
 const check=async(date,api,expected)=>{
  const result=await trainPortraitReply(date,actor,api,null,unexpected,reply);
  assert.equal(result.status,expected);
 };
 for(const date of [null,'2026-02-30','2026-12-20','2026-12-21Z',[]])await check(date,unexpected,400);
 await check(week,async()=>({week:'2026-12-28',rows:[]}),503);
 await check(week,async()=>({week,rows:Array(15).fill({})}),503);
 await check(week,async()=>{throw Error('unavailable')},503);
 await check(week,async()=>{throw Object.assign(Error('Access denied'),{memberSafe:true})},403);
});
