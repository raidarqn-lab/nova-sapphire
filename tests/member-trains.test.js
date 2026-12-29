import test from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../public/passport-language.js';
import {trainLabels} from '../public/member-trains-copy.js';
import {trainDataset, filterTrains, trainTable} from '../public/member-trains-model.js';

const now = Date.parse('2026-12-20T02:01:00Z');
const labels = trainLabels('en');
const future = {date:'2026-12-20', time:'06:00', trainType:'rotation', upcoming:true};
const past = {date:'2026-12-19', time:'00:00', trainType:'awards', upcoming:false};
const fixture = {
  trainLog: [
    {...future, date:'2026-12-21', role:'conductor', name:'Iris', mine:true},
    {...future, role:'conductor', name:'Iris', mine:false},
    {...future, role:'vip', name:'Iris', mine:true},
    {...past, role:'vip', name:'Cedar', mine:false},
    {...past, role:'conductor', name:'Iris', mine:true},
    {...past, date:'2026-12-09', role:'vip', name:'Iris', mine:true},
    {...past, time:'00:08', role:'passenger', carriage:3, mine:true},
    {...past, time:'00:08', role:'passenger', carriage:4, name:'Private', mine:false},
    {...past, role:'backup', name:'Backup', mine:true},
    {...past, role:'conductor', name:'Draft', published:false},
    {...future, role:'vip', name:'Draft', draft:true}
  ],
  trainRides: [{date:'2026-12-19', time:'00:08', passengerCount:43, riders:[{name:'Private'}]}],
  trains: [{...past, role:'passenger', carriage:3}]
};

test('Upcoming published rotations pair roles, distinguish namesakes and keep the soonest personal assignment', () => {
  const data = trainDataset(fixture, now);
  assert.equal(data.next.role, 'vip');
  assert.equal(data.rotations.length, 2);
  assert.equal(data.rotations[0].vip.mine, true);
  assert.equal(data.rotations[0].conductor.mine, false);
  assert.deepEqual(data.counts, {conductor:1, vip:1, passenger:1});
  assert.equal(data.mine.length, 3);
  assert.equal(data.alliance.length, 4);
  assert.doesNotMatch(JSON.stringify(data), /Private|Backup|Draft/);
});

test('Alliance passenger counts stay separate from personal carriages, including in tables', () => {
  const data = trainDataset(fixture, now);
  const alliance = filterTrains(data, {scope:'alliance', role:'passenger'}, labels);
  const aggregate = trainTable(alliance, 'alliance', labels);
  assert.deepEqual(aggregate.mine, []);
  assert.deepEqual(aggregate.rows, [['2026-12-19','00:08','Passengers','—','—',43]]);
  const mine = filterTrains(data, {scope:'mine', role:'passenger'}, labels);
  const personal = trainTable(mine, 'mine', labels);
  assert.deepEqual(personal.mine, [0]);
  assert.deepEqual(personal.rows, [['2026-12-19','00:08','Passenger','—',3]]);
  assert.doesNotMatch(JSON.stringify(aggregate), /carriage|Iris|Private/i);
  assert.equal(filterTrains(data, {scope:'alliance', query:'Private'}, labels).length, 0);
});

test('Role, period, localized date, Unicode search, sort and table agree', () => {
  const data = trainDataset(fixture, now);
  const old = filterTrains(data, {scope:'alliance', sort:'oldest', query:' ＩＲＩＳ '}, labels);
  assert.deepEqual(old.map(row => row.role), ['vip', 'conductor']);
  const recent = filterTrains(data, {scope:'alliance', sort:'name', days:7}, labels);
  assert.deepEqual(recent.map(row => row.name), ['Cedar', 'Iris', undefined]);
  assert.deepEqual(trainTable(recent, 'alliance', labels).mine, [1]);
  const ko = trainLabels('ko');
  assert.equal(filterTrains(data, {scope:'mine', query:ko.date(past.date), role:'conductor'}, ko).length, 1);
  const rotations = filterTrains(data, {scope:'rotations', type:'rotation', sort:'oldest'}, labels);
  assert.deepEqual(trainTable(rotations, 'rotations', labels).rows[0], ['2026-12-20','06:00','Alliance rotation','Iris','Iris · You']);
  assert.equal(filterTrains(data, {scope:'rotations', type:'awards'}, labels).length, 0);
});

test('Legacy published schedules preserve swaps, gifted conductors, privacy and the UTC−2 cutoff', () => {
  const raw = {day:0, slot:1, playerKey:'old', name:'Owner', status:'scheduled'};
  const schedules = [{week:'2026-12-14', rows:[
    {...raw, departureIndex:13, giftPlayerKey:'new', giftName:'Cedar', vipPlayerKey:'other', vipName:'Iris'},
    {...raw, status:'recorded', day:2, currentName:'Iris'},
    {...raw, status:'completed', day:3, attendanceSource:'week-end assumption'},
    {...raw, day:6},
    {...raw, status:'excused'}, {...raw, status:'no-show'}, {...raw, trainType:'purchased'},
    {...raw, playerKey:'', backupName:'Backup', status:'recorded'}
  ]}, {week:'2026-12-21', published:false, rows:[raw]}];
  const data = trainDataset({schedules, trains:fixture.trains}, Date.parse('2026-12-21T02:01:00Z'));
  assert.equal(data.today, '2026-12-21');
  assert.equal(data.rotations.length, 1);
  const [trip] = data.rotations;
  assert.equal(trip.date, '2026-12-21');
  assert.equal(trip.time, '06:00');
  assert.equal(trip.conductor.name, 'Cedar');
  assert.equal(trip.vip.name, 'Iris');
  assert.equal(trip.trainType, 'awards');
  assert.equal(data.alliance.length, 1);
  assert.equal(data.alliance[0].mine, false);
  assert.equal(data.mine.length, 1);
  assert.doesNotMatch(JSON.stringify(data), /Owner|Backup/);
});

test('Malformed, stale, pending or unconfirmed data never becomes history', () => {
  const row = {...future, role:'vip', mine:true};
  const data = trainDataset({trainLog:[
    {...row, date:'2026-02-30'}, {...row, time:'25:00'}, {...row, upcoming:false}, {...row, time:'00:00'},
    {...row, status:'no-show'}, {...row, status:'excused'}, {...row, status:'draft'},
    {...row, mine:'true'}, {...row, role:'passenger'}, null
  ], trainRides:[{...future,passengerCount:50},{...past,passengerCount:-1},null]}, now);
  assert.deepEqual([data.rotations, data.mine, data.alliance], [[], [], []]);
  assert.equal(data.next, undefined);
});

test('Every Passport locale has train controls, date, roles, guide and table headings', () => {
  for (const lang of Object.keys(languages)) {
    const copy = trainLabels(lang);
    assert.equal(copy.lang, lang);
    for (const label of Object.values(copy).flatMap(value => typeof value==='object' ? Object.values(value) : [value])) {
      assert.ok(label, lang);
    }
    for (const scope of Object.keys(copy.scopes)) {
      const table = trainTable(trainDataset(fixture, now)[scope], scope, copy);
      assert.ok(table.columns.every(Boolean), lang);
      assert.ok(table.rows.every(row => row.length === table.columns.length && row.every(cell => cell != null)), lang);
    }
  }
});

test('published seats and exports use custom departure time before cutoff',()=>{
 const data={schedules:[{week:'2026-12-14',rows:[
  {day:5,slot:1,departureTime:'01:45',playerKey:'z',name:'Pine',vipPlayerKey:'a',vipName:'Cedar'}]}]};
 const {rotations}=trainDataset(data,now);
 assert.equal(rotations.length,1);
 assert.equal(rotations[0].vip.time,'01:45');
 assert.equal(trainTable(rotations,'rotations',labels).rows[0][1],'01:45');
 assert.equal(trainDataset(data,Date.parse('2026-12-20T03:45Z')).rotations.length,0);
});
