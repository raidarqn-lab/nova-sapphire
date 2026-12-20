// Synthetic fixtures inside the offline Passport suite. The Code Boss tests run
// before creating any Scout Rampage objects to exercise the optional boundary.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const rampageSQL=readFileSync(new URL('../supabase/optional/20261220190200_passport_rampage.sql',import.meta.url),'utf8');

export async function testBossReports({db,a,b,get,brief}) {
 const reports=async(id,kind)=>(await get(id)).performance.reports.filter(r=>r.kind===kind);
 await db.exec(`begin;
  delete from event_standings;
  insert into event_standings
   select id,'boss',(t at time zone 'Etc/GMT+2')::date,t,meta::jsonb,entries::jsonb
   from (values
    ('good',now()-interval '8 s','{"code":39,"source":"tool","scope":"server","listed":99,"notes":"private"}',
       '[{"uid":"100","tag":"NvSP","name":"Oak","score":99,"rank":42},{"uid":"200","name":"hidden","score":77,"rank":43,"tag":"NvSP"}]'),
    ('mail',now()-interval '7 s','{"code":"64"}','[{"uid":"100","name":"Oak","score":12,"rank":3}]'),
    ('unknown',now()-interval '6 s','{"code":87}','[{"uid":"100","name":"Oak","score":0}]'),
    ('dup',now()-interval '5 s','{"code":39,"source":"tool","scope":"server"}',
       '[{"uid":"100","tag":"NvSP","score":1,"rank":2},{"uid":"100","tag":"NvSP","score":45,"rank":1}]'),
    ('rank',now()-interval '4 s','{"code":39,"source":"tool","scope":"server"}',
       '[{"uid":"100","tag":"NvSP","score":17,"rank":1},{"uid":"200","tag":"NvSP","score":12,"rank":1}]'),
    ('wrong',now()-interval '3 s','{"code":"175"}','[{"uid":"100","score":10,"rank":3}]'),
    ('other',now()-interval '2 s','{"source":"tool","code":"39","scope":"server"}','[{"uid":"100","tag":"Other","score":10,"rank":3}]'),
    ('later',now()+interval '10 min','{"code":"64"}','[{"uid":"100","score":5,"rank":1}]')
   ) r(id,t,meta,entries)`);
 const codes=await reports(a,'boss');
 assert.equal(codes.length,4);
 assert.equal(codes.every(x=>x.rows.length===1 && x.rows[0].mine && /^\d\d:\d\d:\d\d$/.test(x.time)),true);
 assert.equal(codes.find(x=>x.scope==='87').rows[0].score,0);
 assert.equal(codes.find(x=>x.scope==='87').rows[0].rank,undefined);
 assert.equal(codes.find(x=>x.scope==='64').source,'mail');
 assert.equal(codes.find(x=>x.rows[0].score===17).rows[0].rank,undefined);
 assert.equal(codes.find(x=>x.rows[0].score===99).source,'tool');
 assert.equal(codes.find(x=>x.rows[0].score===99).rows[0].rank,42);
 assert.doesNotMatch(JSON.stringify(codes),/hidden|private|uid|notes|listed/);
 assert.equal((await reports(b,'boss')).length,2);
 assert.deepEqual(await reports(a,'rampage'),[]);
 await db.exec('rollback');

 await db.exec(`create table nova_scout_private.rampage_snapshots (
  event_day date,period text,boss text,observed bigint,entries jsonb,device_id bigint,
  primary key(event_day,period,boss,observed));`);
 await db.exec(rampageSQL);
 await db.exec(rampageSQL);
 await assert.rejects(get(undefined),/Access denied/);
 await db.exec(`begin;
  update transfer_private.portal_records set payload=payload||
   jsonb_build_object('server','1616','sourceUid',case when key='p' then '120001' else '120002' end)`);
 const base=Math.floor(Date.now()/1000)-3600;
 const row={uid:'120001',rank:2,score:140000000022,name:'Private',tag:'NvSP',power:495};
 const other={uid:'120002',rank:1,score:140000000123,name:'Private',tag:'Other'};
 const one='9212345678987654321',two='8812345678987654321';
 const insert=(period,boss,t,entries=[other,row])=>db.query(`
   insert into nova_scout_private.rampage_snapshots values
   ((to_timestamp($3::bigint) at time zone 'Etc/GMT+2')::date,$1,$2,$3::bigint,$4,110)`,
  [period,boss,t,JSON.stringify(entries)]);
 await insert('player','',base);
 await insert('player','0',base);
 await insert('player',one,base);
 await insert('player',one,base+1,[other,{...row,score:140000000088}]);
 await insert('player',two,base);
 await insert('alliance',one,base);
 await insert('rewards',one,base);
 await insert('detail',one,base);
 await insert('player','1',base,[other]);
 await insert('player','2',base,[other,{...row,self:true}]);
 await insert('player','3',base,[{...row,rank:1},row]);
 await insert('player','4',base,[other,{...row,rank:1}]);
 await insert('player','5',base,[other,{...row,server:22}]);
 await insert('player','6',base+7200);
 const snapshots=await reports(a,'rampage');
 assert.equal(snapshots.length,5);
 assert.equal(new Set(snapshots.map(x=>x.series)).size,4);
 assert.equal(snapshots.filter(x=>x.bossLabel==='654321').length,3);
 assert.equal(snapshots.find(x=>x.series==='zero').bossLabel,'0');
 assert.equal(snapshots.find(x=>x.series==='event').scope,'event');
 assert.equal(snapshots.find(x=>x.series==='event').bossLabel,undefined);
 assert.equal(snapshots[0].observed,base+1);
 assert.deepEqual(snapshots[0].rows,[{mine:true,rank:2,score:140000000088}]);
 assert.equal(snapshots.filter(x=>x.series===snapshots[0].series).length,2);
 assert.equal(snapshots.every(x=>Date.parse(x.day+'T'+x.time+'-02:00')===x.observed*1000),true);
 assert.doesNotMatch(JSON.stringify(snapshots),/Private|NvSP|Other|uid|device|120001|120002|9212345678|8812345678|power|name|tag/);
 assert.equal((await reports(b,'rampage')).find(x=>x.series==='event').rows[0].rank,1);
 assert(!('reports' in await brief()));
 for(const role of ['anon','authenticated','service_role']) {
  const result=await db.query(`select has_function_privilege($1::name,'nova_evidence_private.passport_dashboard_rampage(text,date)','execute') as allowed`,[role]);
  assert.equal(result.rows[0].allowed,false);
 }
 await db.exec("update transfer_private.portal_records set payload=payload||'{\"server\":\"22\"}' where key='p'");
 assert.deepEqual(await reports(a,'rampage'),[]);
 await db.exec(`update transfer_private.portal_records set payload=payload||'{"server":"1616"}' where key='p';
  insert into transfer_private.portal_records values('r','players','{"sourceUid":"120001","alliance":"Other"}')`);
 assert.deepEqual(await reports(a,'rampage'),[]);
 await db.exec('rollback');
 console.log('Code Boss scope, duplicate ranks, personal Rampage snapshots, collisions and grants passed.');
}
