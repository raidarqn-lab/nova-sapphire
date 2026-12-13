import test from 'node:test';
import assert from 'node:assert/strict';
import {ruleLanguages} from '../public/member-rule-source.js';
import {absenceStatus,absenceGreeting,absenceDay,canChangeAbsence} from '../public/member-absences.js';

test('absence badges include both server dates and keep cancelled records distinct',()=>{
 const away={start:'2026-12-25',end:'2026-12-31'};
 assert.equal(absenceStatus(away,'2026-12-24'),'absenceUpcoming');
 assert.equal(absenceStatus(away,away.start),'absenceAway');
 assert.equal(absenceStatus(away,away.end),'absenceAway');
 assert.equal(absenceStatus(away,'2027-01-01'),'absencePast');
 assert.equal(absenceStatus({...away,cancelled:true},away.start),'absenceCancelledLabel');
});

test('the postcard greeting follows every Passport language and falls back to English',()=>{
 const english=absenceGreeting('en');
 assert.ok(english);
 assert.equal(absenceGreeting('unknown'),english);
 for(const language of ruleLanguages){
  if(language!=='en')assert.notEqual(absenceGreeting(language),english,language);
 }
});

test('member actions close at the server reset after the last day, even for stale permissions',()=>{
 const entry={start:'2026-12-25',end:'2026-12-31',memberReported:true,canEdit:true,cancelled:false};
 const finalDay=absenceDay(Date.parse('2027-01-01T01:59:59.999Z'));
 const nextDay=absenceDay(Date.parse('2027-01-01T02:00:00Z'));
 assert.equal(canChangeAbsence(entry,'2026-12-20'),true);
 assert.equal(canChangeAbsence(entry,finalDay),true);
 assert.equal(canChangeAbsence(entry,nextDay),false);
 for(const flags of [{memberReported:false},{canEdit:false},{cancelled:true}]){
  assert.equal(canChangeAbsence({...entry,...flags},finalDay),false);
 }
});
