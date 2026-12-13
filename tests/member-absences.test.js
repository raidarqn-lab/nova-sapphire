import test from 'node:test';
import assert from 'node:assert/strict';
import {absenceStatus} from '../public/member-absences.js';

test('absence badges include both server dates and keep cancelled records distinct',()=>{
 const away={start:'2026-12-25',end:'2026-12-31'};
 assert.equal(absenceStatus(away,'2026-12-24'),'absenceUpcoming');
 assert.equal(absenceStatus(away,away.start),'absenceAway');
 assert.equal(absenceStatus(away,away.end),'absenceAway');
 assert.equal(absenceStatus(away,'2027-01-01'),'absencePast');
 assert.equal(absenceStatus({...away,cancelled:true},away.start),'absenceCancelledLabel');
});
