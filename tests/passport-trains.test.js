import test from 'node:test';
import assert from 'node:assert/strict';
import {serverMonday,chooseWeek,publishedWeeks} from '../public/passport-trains.js';
import {posterLanguages,memberPoster,posterText} from '../public/night-express.mjs';
import {languages} from '../public/passport-language.js';
test('rolls to Monday on Tuesday at 02:00 UTC and prefers the current published week',()=>{
 assert.equal(serverMonday(new Date('2026-12-15T01:59Z')),'2026-12-07');
 assert.equal(serverMonday(new Date('2026-12-15T02:00Z')),'2026-12-14');
 assert.equal(serverMonday(new Date('2026-07-07T01:59:59Z')),'2026-06-29');
 assert.equal(serverMonday(new Date('2026-07-07T02:00Z')),'2026-07-06');
 const weeks=publishedWeeks([{week:'2026-12-07',rows:[]},{week:'2026-12-14',rows:[]},{week:'2026-12-21',draft:{rows:[]}}]);
 assert.equal(chooseWeek(weeks,'2026-12-07').week,'2026-12-07');
 assert.equal(chooseWeek(weeks,'2026-12-07','2026-12-14').week,'2026-12-14');
 assert.equal(chooseWeek(weeks,'2026-12-01').week,'2026-12-07');
 assert.equal(chooseWeek([], '2026-12-14'),undefined);
});
test('all member languages retain conductor names and exclude private and unassigned fields',()=>{
 const rows=[{day:2,slot:1,playerKey:'key',name:'旧名',currentName:'김 Nova',award:'Alliance Standout',reason:'Meteorite · #6 · Round 2 · 2026-12-12',backupName:'private',vipName:'private'},
  {day:2,slot:2,playerKey:'paid',name:'private',trainType:'purchased'},{day:0,name:'private'}];
 for(const lang of Object.keys(languages)){
  assert.ok(posterLanguages[lang]);
  const data=posterText(memberPoster('2026-12-14',rows,lang));
  assert.equal(data.lang,lang);assert.equal(data.rows[2][0][0],'김 Nova');assert.match(data.rows[2][0][1],/#6/);
  assert.doesNotMatch(JSON.stringify(data),/private|旧名/);
 }
});
test('Night Express moves the whole recognition across days and train types in every language',()=>{
 const base=[{day:0,slot:1,name:'Nova',playerKey:'one',reason:'123,456 VS points',award:'Top VS Score'},
  {day:3,slot:2,name:'Sapphire',playerKey:'two',reason:'Alliance member rotation.'}];
 for(const lang of Object.keys(posterLanguages)){
  const before=posterText(memberPoster('2026-12-14',base,lang));
  const result=posterText(memberPoster('2026-12-14',base.map((r,i)=>({...r,departureIndex:i?0:7})),lang));
  assert.ok(result.mixed);
  assert.doesNotMatch(JSON.stringify(result),/123,456|123456|VS points/);
  assert.deepEqual(result.rows[3][2],[...before.rows[0][0],before.head[0]]);
  assert.deepEqual(result.rows[0][0],[...before.rows[3][2],before.head[2]]);
  assert.deepEqual(result.rows.map(r=>r[1]),before.rows.map(r=>r[1]));
 }
});
test('one train read per active member, with explicit refresh, failure recovery and account changes',async t=>{
 const {readMemberTrains}=await import('../public/passport-trains.js');
 let token='alpha',calls=0,fail=false;
 const storage=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:()=>JSON.stringify({token})}});
 t.after(()=>{if(storage)Object.defineProperty(globalThis,'sessionStorage',storage);else delete globalThis.sessionStorage;});
 t.mock.method(globalThis,'fetch',async()=>{
  const version=++calls;
  return {ok:!fail,json:async()=>[version]};
 });
 assert.deepEqual(await Promise.all([readMemberTrains(token),readMemberTrains(token)]),[[1],[1]]);
 assert.deepEqual(await readMemberTrains(token),[1]);
 assert.deepEqual(await readMemberTrains(token,true),[2]);
 fail=true;
 await assert.rejects(readMemberTrains(token,true));
 fail=false;
 assert.deepEqual(await readMemberTrains(token),[4]);
 const pending=readMemberTrains(token,true);
 token='beta';
 await assert.rejects(pending);
 await assert.rejects(readMemberTrains('alpha'));
 assert.deepEqual(await readMemberTrains(token),[6]);
});

test('server times stay with published destinations across swaps, invalid input and reset',()=>{
 const rows=[{day:0,slot:1,departureIndex:7,departureTime:'23:59',playerKey:'a',name:'Pine'},
             {day:3,slot:2,departureIndex:0,departureTime:'01:30',playerKey:'b',name:'Sage'},
             {day:0,slot:2,departureTime:'24:00'},
             {day:1,slot:1,departureTime:'12:45',trainType:'purchased'}];
 for(const lang of Object.keys(posterLanguages)){
  const data=posterText(memberPoster('2026-12-14',rows,lang));
  assert.deepEqual(data.times.slice(0,3),['01:30','06:00','00:00']);
  assert.equal(data.times[7],'23:59');
  assert.equal(data.rows[3][2][0],'Pine');
  assert.equal(data.rows[0][0][0],'Sage');
 }
 assert.equal(memberPoster('2026-12-14',rows.map(({departureTime,...row})=>row),'en').times,undefined);
});
