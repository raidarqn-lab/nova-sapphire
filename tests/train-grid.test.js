import test from 'node:test';
import assert from 'node:assert/strict';
import {trainGridData,photoForSeat,readTrainPhotos} from '../public/train-grid.js';
import {trainPhotoSource} from '../public/train-portrait.js';
import {languages} from '../public/passport-language.js';
import {memberPoster} from '../public/night-express.mjs';
import {homeWeeks} from '../public/passport-home.js';
const week='2026-12-21';
const signed='https://dycbjythqwumyzseskfh.supabase.co/storage/v1/object/sign/nova-player-photos/game/00000000-0000-0000-0000-000000000123?token=fixture.local';
const base={day:0,slot:1,playerKey:'1',name:'June',vipPlayerKey:'2',vipName:'Winter',portrait:signed,
 vipPortrait:signed+'2',reason:'Hard save VS · private target · 136,121,000',backupName:'Private',departureIndex:7};
test('the grid moves both crew and train type together while keeping calendar days and private fields separate',()=>{
 for(const lang of Object.keys(languages)){
  const rows=[base,{day:3,slot:2,playerKey:'3',currentName:'Amber',departureIndex:0}];
  const {days,mixed,head}=trainGridData({week,rows},lang);
  assert.equal(days.length,7);
  assert.ok(mixed);
  assert.equal(days[3].date,'2026-12-24');
  const trip=days[3].trips[1];
  assert.deepEqual([trip.time,trip.type,trip.conductor.name,trip.vip.name,trip.vip.photo],['06:00',head[0],'June','Winter',signed+'2']);
  assert.equal(photoForSeat(rows,trip.source,trip.dest,'vip',trip.vip.key),signed+'2');
  assert.equal(days[0].trips[0].conductor.name,'Amber');
  assert.doesNotMatch(JSON.stringify(days),/private|136,121|hard save/i);
 }
});
test('unpublished, unlinked, conflicting, paid and cancelled seats are never inferred from names',()=>{
 const bad=[{draft:true},{published:false},{status:'cancelled'},{trainType:'purchased'},{playerKey:null,vipPlayerKey:null}];
 for(const rows of [...bad.map(override=>[{...base,...override}]),[base,base]]){
  const {days}=trainGridData({week,rows},'en');
  assert.ok(days.every(day=>day.trips.every(trip=>!trip.conductor&&!trip.vip)));
 }
 assert.deepEqual(homeWeeks([{week,rows:[base],published:false},{week,rows:[base],draft:true}],week),[]);
 const rows=[{...base,departureIndex:0,giftPlayerKey:'3',giftName:'Nova'}];
 const trip=trainGridData({week,rows},'en').days[0].trips[0];
 assert.equal(memberPoster(week,rows,'en').days[0].awards,'Nova');
 assert.equal(trip.conductor.name,'Nova');assert.equal(trip.conductor.photo,undefined);
 assert.equal(trip.vip.name,'Winter');
});
test('a portrait must match the published role, source, departure and exact Nova image origin',()=>{
 assert.equal(photoForSeat([base],0,7,'conductor','1'),signed);
 assert.equal(photoForSeat([base],0,7,'vip','2'),signed+'2');
 for(const args of [[0,7,'vip','1'],[0,7,'conductor','2'],[1,7,'vip','2'],[0,0,'vip','2']])
  assert.equal(photoForSeat([base],...args),'');
 assert.equal(photoForSeat([base,base],0,7,'vip','2'),'');
 for(const url of [signed.replace('.co/','.co.example.org/'),signed.replace('game/','../'),signed+'&other', 'data:image/svg+xml;base64,AA==','https://example.org/p.webp'])
  assert.equal(trainPhotoSource(url),'');
});
test('an optional portrait read shares in-flight work only for this session and published item',async t=>{
 let token='alpha',calls=0;
 const storage=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:()=>JSON.stringify({token})}});
 t.after(()=>{if(storage)Object.defineProperty(globalThis,'sessionStorage',storage);else delete globalThis.sessionStorage});
 const item={week,rows:[base]};
 t.mock.method(globalThis,'fetch',async(_,options)=>{
  calls++;
  assert.deepEqual(JSON.parse(options.body),{action:'member-trains',portraitWeek:week});
  if(token==='denied')return new Response('{}',{status:403});
  return Response.json({week,rows:[base]});
 });
 await Promise.all([readTrainPhotos(item,token),readTrainPhotos(item,token)]);
 assert.equal(calls,1);
 token='beta';await readTrainPhotos(item,token);assert.equal(calls,2);
 token='denied';await assert.rejects(readTrainPhotos(item,token),{status:403});assert.equal(calls,3);
});

test('custom times remain visible with both crew members and never leak rejected rows',()=>{
 const rows=[{...base,departureTime:'23:59'},{day:3,slot:2,departureIndex:0,departureTime:'01:23'},
  {day:0,slot:2,draft:true,departureTime:'05:11'}];
 const {days,variable}=trainGridData({week,rows},'en');
 assert.equal(variable,true);
 assert.equal(days[3].trips[1].time,'23:59');
 assert.equal(days[3].trips[1].vip.name,'Winter');
 assert.deepEqual(days[0].trips.map(t=>t.time),['01:23','06:00']);
});
