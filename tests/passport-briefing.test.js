import test from 'node:test';
import assert from 'node:assert/strict';
import {briefCopy,briefMessages,personalScore,nextTrain} from '../public/passport-briefing.js';
import {languages} from '../public/passport-language.js';

test('daily briefing labels cover all Passport locales',()=>{
 for(const lang of Object.keys(languages)){
  const words=briefCopy(lang);
  assert.equal(words.length,13);
  assert.ok(words.every(Boolean));
  if(lang!=='en')assert.notDeepEqual(words,briefCopy('en'));
 }
});
test('featured train runs Monday seats on Tuesday and Sunday seats on the following Monday across week boundaries and gaps',()=>{
 const first={week:'2026-12-07'},second={week:'2026-12-14'};
 const at=time=>nextTrain([second,first],new Date(time));
 assert.deepEqual(at('2026-12-14T07:18Z'),{item:first,slot:1,day:6,minutes:42,at:Date.parse('2026-12-14T08:00Z')});
 assert.deepEqual(at('2026-12-14T08:00Z'),{item:second,slot:0,day:0,minutes:1080,at:Date.parse('2026-12-15T02:00Z')});
 assert.equal(at('2026-12-15T01:59:59Z').minutes,1);
 assert.deepEqual(at('2026-12-15T02:00Z'),{item:second,slot:1,day:0,minutes:360,at:Date.parse('2026-12-15T08:00Z')});
 assert.deepEqual(at('2026-12-15T08:00Z'),{item:second,slot:0,day:1,minutes:1080,at:Date.parse('2026-12-16T02:00Z')});
 assert.equal(nextTrain([first],new Date('2026-12-14T10:30Z')),null);
 for(const weeks of [null,false,[]])assert.equal(nextTrain(weeks),null);
});
test('weekly scores require a server-provided personal rank, including outside the top five',()=>{
 const board={vs:[{name:'Sage',rank:1,score:100}],personal:{vs:{rank:12,score:45}}};
 assert.deepEqual(personalScore(board,'vs'),{rank:12,score:45});
 for(const value of [null,{},false,{vs:board.vs},{personal:{vs:{score:80,rank:0}}}]){
  assert.equal(personalScore(value,'vs'),null);
 }
 assert.equal(personalScore(board,'donations'),null);
});

test('Frontier Express selects upcoming teams by server date and time without mutating the lineup',async()=>{
 const {nextStorm}=await import('../public/passport-briefing.js');
 const now=new Date('2026-12-14T01:12Z');
 const team={date:'2026-12-13',time:'23:45',mode:'desert',team:'B'};
 const slots=Object.freeze([{...team,date:'2026-12-14',time:'00:01'}, {...team,time:'23:00'},
  {...team,time:'23:20',finished:true}, {...team,time:null},team]);
 assert.equal(nextStorm(slots,now),team);
 assert.equal(nextStorm(slots,new Date('2026-12-14T02:00Z')),slots[0]);
 assert.equal(nextStorm([slots[3]],now),slots[3]);
 assert.equal(nextStorm([],now),undefined);
 assert.equal(nextStorm([slots[2]],now),undefined);
});

test('Home includes both announcement sources and keeps a reader in place during a late reply',()=>{
 const chat=[{ref:'1'},{ref:'2'},{ref:'3'}],notices=[{id:'1'},{id:'2'},{id:'2'}];
 const first=briefMessages([],chat,new Map(),false);
 assert.deepEqual([...first.values()],chat);
 const ready=briefMessages(notices,chat,first,false);
 assert.deepEqual([...ready.values()],[chat[0],chat[1],notices[0],notices[1],chat[2]]);
 const reading=briefMessages(notices,chat,first,true);
 assert.deepEqual([...reading.values()],[...chat,notices[0],notices[1]]);
 const revised={id:'2',title:'Revised'};
 assert.deepEqual([...briefMessages([revised],[],reading,true).values()],[revised]);
});

test('next train compares actual departure minutes even for reversed slots and late Sunday',()=>{
 const week={week:'2026-12-07',rows:[
  {day:0,slot:1,departureTime:'09:30'},{day:0,slot:2,departureTime:'08:15'},
  {day:6,slot:2,departureTime:'23:59'}]};
 const at=time=>nextTrain([week],new Date(time));
 assert.equal(at('2026-12-08T10:14:00Z').minutes,1);
 assert.equal(at('2026-12-08T10:15:00Z').slot,0);
 assert.equal(at('2026-12-08T10:15:00Z').minutes,75);
 assert.equal(at('2026-12-15T01:58:00Z').minutes,1);
 assert.equal(at('2026-12-15T01:59:00Z'),null);
});
