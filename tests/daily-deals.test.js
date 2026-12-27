import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyDeals,withCalendar} from '../public/daily-deals.js';
test('Hot Deals snapshot uses server reset and expires',()=>{
 const now=Date.parse('2026-12-27T01:59:59.999Z');
 const rows=withCalendar([],now);
 assert.equal(rows.length,12);
 assert.equal(withCalendar([],now+1).length,10);
 assert.equal(withCalendar([],Date.parse('2027-01-04T02:00Z')).length,0);
 const page=dailyDeals(rows,'2026-12-26','en');
 assert.equal(page.match(/<details>/g).length,12);
 assert.match(page,/23:59/);
 assert.equal(dailyDeals(rows,'2026-12-29','en').match(/<details>/g).length,2);
 const input={...rows[0],body:'<unsafe>'};
 const merged=withCalendar([input],now);
 assert.equal(merged.length,12);
 assert.match(dailyDeals(merged,'2026-12-26','en'),/&lt;unsafe&gt;/);
});
