import assert from 'node:assert/strict';
import test from 'node:test';
import {languages} from '../public/passport-language.js';
import {eventLabels} from '../public/member-events-copy.js';
import {eventArchive,eventSelection,filterEventRows,missingPlaces,myResult,ownAlliance,requestConfirmed,scoreValue} from '../public/member-events-model.js';

const day = '2026-12-17';
const older = '2026-12-10';
const next = '2026-12-24';
const mine = {rank:3,score:'3.10M',mine:true,name:'Willow',tag:'NvSP',server:'1616'};
const other = {...mine,mine:false,tag:'RIV',server:'1610',alliance:'Rival Team',score:'456K',rank:1};

test('all recorded Meteorite boards remain distinct by date, round, source and type',() => {
  const reports = [
    {day:older,scope:'round1',kind:'meteorite',rows:[other]},
    {day,scope:'round1',kind:'meteorite',rows:[mine]},
    {day,scope:'listed',time:'19:30',kind:'meteorite',rows:[{...mine,mvp:true}]}
  ];
  const meteoriteStandings = [
    {...mine,board:'player',date:day,round:1},
    {...other,board:'player',date:day,round:1},
    {...other,board:'player',date:day,round:2},
    {...other,board:'alliance',date:day,round:2},
    {...other,board:'alliance',date:older,round:1},
  ];
  const boards = eventArchive({reports,meteoriteStandings},'meteorite');
  assert.equal(boards.round1.length,2);
  assert.equal(boards.round1[0].rows.length,2);
  assert.equal(boards.round1[0].rows[0].score,'3.10M');
  assert.equal(boards.round1[1].alliances.length,1);
  assert.equal(boards.round1[1].rows[0],other);
  assert.equal(boards.round2[0].alliances.length,1);
  assert.equal(boards.listed[0].rows[0].mvp,true);
  assert.equal(eventSelection(boards,{},day).selected.scope,'round1');
  assert.equal(eventSelection(boards,{day:older,scope:'round1'},day).selected.day,older);
  assert.equal(eventSelection(boards,{scope:'listed'},day).selected.time,'19:30');
  assert.equal(myResult(boards.round2[0].rows),undefined);
  assert.equal(myResult([{...mine,mine:'true'},other]),undefined);
  assert.equal(ownAlliance({...mine,server:'1610'}),false);
});

test('filters preserve original ranks, precise reported values and shared row order',() => {
  const rows = [mine,other,{name:'Una',score:null,rank:601}];
  for (const query of ['[RIV]','#1610','Ｒｉｖａｌ team']) {
    assert.deepEqual(filterEventRows(rows,{query},'en'),[other]);
  }
  assert.deepEqual(filterEventRows(rows,{home:true},'en'),[mine]);
  assert.deepEqual(filterEventRows(rows,{sort:'rank'},'en').map(r => r.rank),[1,3,601]);
  assert.deepEqual(filterEventRows(rows,{sort:'score'},'en').map(r => r.score),['3.10M','456K',null]);
  assert.equal(rows[0],mine);
  assert.deepEqual(missingPlaces(rows),[[2,2],[4,600]]);
  assert.equal(scoreValue('3.10M'),3100000);
  assert.equal(scoreValue(0),0);
  assert.equal(scoreValue(''),null);
  assert.equal(scoreValue(null),null);
  assert.equal(scoreValue('unknown'),null);
});

test('only published Storm seats appear and a signup never implies a confirmed seat',() => {
  const team = {mode:'desert',date:day,time:'18:00',team:'A',published:true,signups:[{name:'Willow',seat:'starter'}]};
  const storms = [team,{...team,team:'B',time:'21:00',signups:[{name:'Willow',seat:'sub',mine:true},{name:'Unknown'}]},
    {...team,date:older},{...team,date:next,published:false},{...team,date:next,provisional:true},
    {...team,mode:'canyon'},{...team,published:undefined}];
  const signup = {kind:'desert',day:next,scope:'signup',rows:[{name:'Willow',mine:true}]};
  const boards = eventArchive({storms,reports:[signup]},'desert');
  assert.equal(boards.lineup.length,2);
  assert.equal(boards.lineup[0].rows.length,2);
  const seat = myResult(boards.lineup[0].rows);
  assert.deepEqual(seat,{name:'Willow',mine:true,seat:'sub',team:'B',time:'21:00'});
  assert.deepEqual(filterEventRows(boards.lineup[0].rows,{seat:'sub',team:'B'},'en'),[seat]);
  assert.equal(myResult(boards.lineup[1].rows),undefined);
  assert.equal(eventSelection(boards,{},day).selected.scope,'lineup');
  assert.deepEqual(eventSelection(boards,{scope:'signup'},day).selected,signup);
  assert.deepEqual(eventSelection(boards,{},next).selected,signup);
  assert.equal(eventArchive({storms:[]},'canyon').lineup.length,0);
});

test('withdrawing a lineup keeps its request and an older place stays on its own date',() => {
  const slot = {mode:'canyon',date:day,team:'B',published:true,signups:[{...mine,seat:'sub'}]};
  const request = {kind:'canyon',scope:'signup',day:next,rows:[{...mine,seat:'starter'},other]};
  const boards = eventArchive({today:day,storms:[slot],reports:[request]},'canyon');
  const pending = eventSelection(boards,{scope:'lineup',day:next},day);
  assert.equal(pending.selected,boards.signup[0]);
  assert.deepEqual(pending.selected.rows,[{name:'Willow',mine:true}]);
  assert.equal(pending.choices.lineup,undefined);
  assert.equal(pending.alternate,boards.lineup[0]);
  const previous = eventSelection(boards,{scope:'signup',day},day);
  assert.equal(previous.selected,boards.lineup[0]);
  assert.equal(previous.choices.signup,undefined);
  assert.equal(previous.alternate,boards.signup[0]);
  const conflicting = eventArchive({storms:[slot,{...slot,team:'A'}]},'canyon');
  assert.equal(myResult(conflicting.lineup[0].rows),undefined);
  assert.equal(slot.signups[0].mine,true);
});

test('Canyon history keeps individual results separate from match totals and same-day reports',() => {
  const early = {kind:'canyon',scope:'alliance',day,time:'06:00',home:0,away:8,won:false,
    rows:[{name:'Pine',mine:true,rank:2,battle:0,cooperation:0,tactics:0,score:0}]};
  const late = {...early,time:'18:00',home:10,won:true,rows:[other]};
  const boards = eventArchive({reports:[early,late,{...early,kind:'desert'}]},'canyon');
  assert.equal(boards.alliance.length,2);
  assert.equal(eventSelection(boards,{},day).selected,late);
  const match = eventSelection(boards,{scope:'alliance',day,time:'06:00'},day).selected;
  assert.equal(match.won,false);
  assert.equal(myResult(match.rows).score,0);
  assert.equal(filterEventRows([...match.rows,{name:'Zed',battle:4}],{sort:'battle'},'en')[0].name,'Zed');
  const second = {...late,home:42};
  const duplicate = eventArchive({reports:[late,second]},'canyon');
  assert.equal(eventSelection(duplicate,{scope:'alliance',day,time:'18:00',eventIndex:1},day).selected,second);
});

test('only a unique request and a matching published personal place confirm a request row',() => {
  const request = {kind:'canyon',scope:'signup',day,rows:[mine]};
  const slot = {mode:'canyon',date:day,team:'A',published:true,signups:[{...mine,seat:'starter'}]};
  function confirmed(storms,reports=[request]) {
    const boards = eventArchive({today:day,storms,reports},'canyon');
    return requestConfirmed(boards,boards.signup[0]);
  }
  assert.equal(confirmed([slot]),true);
  assert.equal(confirmed([slot],[request,request]),false);
  assert.equal(confirmed([slot],[{...request,rows:[mine,mine]}]),false);
  assert.equal(confirmed([slot,{...slot,team:'B'}]),false);
  for (const change of [{mode:'desert'},{date:older},{published:false},{provisional:true},{team:'?'},
    {signups:[{...mine,mine:false,seat:'starter'}]}]) {
    assert.equal(confirmed([{...slot,...change}]),false);
  }
});

test('all Passport languages have localized event names, controls and guidance',() => {
  for (const lang of Object.keys(languages)) {
    const labels = eventLabels(lang);
    for (const [key,value] of Object.entries(labels)) assert.ok(value,lang+' · '+key);
    if (lang !== 'en') assert.notEqual(labels.guide,eventLabels('en').guide,lang);
  }
  assert.equal(eventLabels('ko').meteorite,'운철 쟁탈전');
  assert.equal(eventLabels('fr').desert,'Tempête du Désert');
});

test('Meteorite ranks identify NvSP and incomplete results have personal guidance in every language',() => {
  for (const lang of Object.keys(languages)) {
    const c = eventLabels(lang);
    assert.match(c.inNvSP,/NvSP/,lang);
    assert.equal(c.inNvSP.split('{rank}').length,2,lang);
    assert.match(c.nvspRank,/NvSP/,lang);
    assert.notEqual(c.nvspRank,c.rank,lang);
    if (lang !== 'en') {
      assert.notEqual(c.missingResult,eventLabels('en').missingResult,lang);
      assert.notEqual(c.unrecorded,eventLabels('en').unrecorded,lang);
    }
  }
});

test('Storm requests and confirmed places use distinct terms in every member dictionary',() => {
  const en = eventLabels('en');
  assert.equal(en.requestAction,'Request to battle');
  assert.equal(en.noSeat,'Not Enlisted');
  assert.equal(en.signup,'Battle requests');
  assert.equal(en.requested,'Requested');
  assert.equal(en.confirmed,'Enlisted');
  assert.equal(en.lineup,'Lineup');
  for (const lang of Object.keys(languages)) {
    const c = eventLabels(lang);
    const states = ['requestAction','seatUnknown','requested','noSignup','pending','confirmed','noSeat','noLineup','requestUnknown'];
    assert.equal(new Set(states.map(key => c[key])).size,states.length,lang);
    for (const key of [...states,'visibility','signup','guide']) {
      assert.ok(c[key],lang+' '+key);
      if (lang !== 'en') assert.notEqual(c[key],en[key],lang+' '+key);
    }
  }
});
