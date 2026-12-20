import assert from 'node:assert/strict';
import test from 'node:test';
import {bossSeries,bossHistory,selectBoss,personalBests} from '../public/member-bosses-model.js';
import {bossLabels} from '../public/member-bosses.js';
import {languages} from '../public/passport-language.js';

const day='2026-12-20';
const row = (score,rank) => ({mine:true,score,rank});
const code = {kind:'boss',scope:'64',day,time:'08:00',source:'mail',rows:[row(0)]};
const event = {kind:'rampage',scope:'event',series:'event',day,time:'16:00:01',observed:1797789601,rows:[row(30402001234,30)]};
const boss = {...event,scope:'boss',series:'a',bossLabel:'123456',rows:[row(1234,2)]};

test('Code Boss keeps 39, 64 and 87 distinct and excludes unsupported or ambiguous results',() => {
  const boards = bossSeries([code,{...code,scope:'39',time:'14:00:00',rows:[row(2000,3)]},
    {...code,scope:'87',rows:[row(1),row(2)]},{...code,scope:'99'},
    {...code,rows:[{mine:'true',score:10}]},{...code,rows:[{mine:false,score:9}]},
    {...code,rows:[row(null)]},boss],'boss');
  assert.deepEqual(boards.map(g => [g.key,g.rows.length]),[['39',1],['64',1],['87',0]]);
  assert.equal(selectBoss(boards).key,'39');
  const saved = selectBoss(boards,'64').rows[0];
  assert.equal(saved.score,0);
  assert.equal(saved.rank,null);
  assert.equal(saved.source,'mail');
  assert.equal(selectBoss(bossSeries([], 'boss')),undefined);
});

test('Rampage event, explicit Boss #0, equal display suffixes and same-second captures stay separate',() => {
  const zero = {...boss,series:'zero',bossLabel:'0',rows:[row(12345,3)]};
  const second = {...boss,series:'b',rows:[row(6789,17)]};
  const previous = {...boss,time:'16:00:00',observed:boss.observed-1,rows:[row(6023,5)]};
  const groups = bossSeries([second,boss,previous,zero,event,{...boss,series:undefined},
    {...event,series:'zero'},{...boss,scope:'unknown'},code],'rampage');
  assert.equal(groups.length,4);
  assert.equal(selectBoss(groups).rows[0].score,30402001234);
  assert.equal(selectBoss(groups,'zero').label,'0');
  assert.equal(selectBoss(groups,'a').label,'123456 (1)');
  assert.equal(selectBoss(groups,'b').label,'123456 (2)');
  assert.equal(selectBoss(groups,'b').rows[0].score,6789);
  const {best,latest} = personalBests(selectBoss(groups,'a').rows);
  assert.equal(best.score,6023);
  assert.equal(latest.score,1234);
  assert.equal(selectBoss(groups,'a').rows.length,2);
});

test('filters respect server dates, rank, score and zero without mutating the selected series',() => {
  const day2='2026-12-19';
  const groups = bossSeries([code,{...code,day:day2,source:'tool',rows:[row(10000,5)]},
    {...code,time:'06:00',rows:[row(6500,1)]}],'boss');
  const {rows} = selectBoss(groups,'64');
  assert.equal(bossHistory(rows,{date:day2})[0].source,'tool');
  assert.equal(bossHistory(rows,{query:'10,000'})[0].rank,5);
  assert.equal(bossHistory(rows,{query:'#1'})[0].score,6500);
  assert.deepEqual(bossHistory(rows,{order:'rank'}).map(r => r.rank),[1,5,null]);
  assert.deepEqual(bossHistory(rows,{order:'score'}).map(r => r.score),[10000,6500,0]);
  assert.deepEqual(rows.map(r => r.score),[0,6500,10000]);
});

test('boss labels cover every Passport locale',() => {
  for (const key of Object.keys(languages)) {
    const c=bossLabels(key);
    for (const value of Object.values(c)) assert.ok(value,key);
    assert.notEqual(c.event,c.target);
    if (key !== 'en') assert.notEqual(c.rampage,bossLabels('en').rampage);
  }
});
