import test from 'node:test';
import assert from 'node:assert/strict';
import {squadWarning,thpWarning,staleDetails,formatWhole,parseWhole,twoDecimals} from '../public/power-check.js';
import {powerCheckCopy,powerCheckText} from '../public/power-check-copy.js';
import {languages} from '../public/passport-language.js';

const reference={thp:160000000,firstSquad:55620000};
test('squad power more than 3.5M away from the estimate warns in the right direction',()=>{
 assert.equal(squadWarning([56000000,40000000],reference),null);
 assert.equal(squadWarning([59120000],reference),null);
 assert.deepEqual(squadWarning([59130000,1],reference),{direction:'high',expected:55620000,entered:59130000});
 assert.deepEqual(squadWarning([52110000,30000000],reference),{direction:'low',expected:55620000,entered:52110000});
 // The strongest squad counts, whatever its position.
 assert.equal(squadWarning([30000000,56000000],reference),null);
 assert.equal(squadWarning([60000000],null),null);
 assert.equal(squadWarning([],reference),null);
});
test('Total Hero Power more than 5M away from the observed value warns',()=>{
 assert.equal(thpWarning(165000000,reference),null);
 assert.deepEqual(thpWarning(165000001,reference),{direction:'high',expected:160000000,entered:165000001});
 assert.deepEqual(thpWarning(154000000,reference),{direction:'low',expected:160000000,entered:154000000});
 assert.equal(thpWarning(null,reference),null);
 assert.equal(thpWarning(170000000,{}),null);
});
test('details count as stale after 30 days since the own save',()=>{
 const now=Date.parse('2026-12-17T12:00:00Z');
 assert.equal(staleDetails({current:{updatedAt:'2026-12-16T00:00:00Z'},ownSavedAt:'2026-11-10T00:00:00Z'},now),true);
 assert.equal(staleDetails({current:{updatedAt:'2026-10-01T00:00:00Z'},ownSavedAt:'2026-12-01T00:00:00Z'},now),false);
 assert.equal(staleDetails({current:{updatedAt:'2026-11-01T00:00:00Z'}},now),true);
 assert.equal(staleDetails({current:null},now),false);
});
test('grouped whole numbers round trip in every Passport language',()=>{
 assert.equal(formatWhole(12345678,'de'),'12.345.678');
 assert.equal(formatWhole(12345678,'en'),'12,345,678');
 for(const locale of Object.keys(languages))for(const value of [0,7,1234,999999999,25851669123])assert.equal(parseWhole(formatWhole(value,locale)),value,locale+':'+value);
 for(const input of ['12.345.678','12,345,678','12 345 678','12345678'])assert.equal(parseWhole(input),12345678,input);
 for(const input of ['','1,23','12.3456','-5','1e6','abc'])assert.equal(parseWhole(input),null,input);
 assert.equal(parseWhole('1000',{max:999}),null);
});
test('squad power is shown with at most two decimals',()=>{
 assert.equal(twoDecimals('55.6249'),'55.62');
 assert.equal(twoDecimals('55.625'),'55.63');
 assert.equal(twoDecimals('55'),'55');
});
test('every Passport language has the warning and reminder texts with the same placeholders',()=>{
 assert.deepEqual(Object.keys(powerCheckCopy).sort(),Object.keys(languages).sort());
 const keys=Object.keys(powerCheckCopy.en).sort();
 for(const [lang,copy] of Object.entries(powerCheckCopy)){
  assert.deepEqual(Object.keys(copy).sort(),keys,lang);
  for(const key of keys)assert.deepEqual((copy[key].match(/\{\w+\}/g)||[]).sort(),(powerCheckCopy.en[key].match(/\{\w+\}/g)||[]).sort(),lang+':'+key);
 }
 assert.match(powerCheckText('de','squadHigh',{value:'60,00 M',expected:'55,62 M'}),/60,00 M.*55,62 M.*niedrigere/);
 assert.equal(powerCheckText('xx','later'),'Later');
 assert.match(powerCheckText('de','saveCheck'),/noch einmal auf Speichern/);
});
