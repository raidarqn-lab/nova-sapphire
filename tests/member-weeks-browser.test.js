// Synthetic member session. No request leaves the browser, including fonts or account checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import path from 'node:path';
import {existsSync} from 'node:fs';
import {weekLabels} from '../public/member-weeks-copy.js';
import {languages} from '../public/passport-language.js';

test('Weekly has a complete set of labels for each member language',()=>{
 for(const lang of Object.keys(languages)){
  const labels=weekLabels(lang);
  assert.ok(Object.values(labels).every(Boolean),lang);
  if(lang!=='en')assert.notEqual(labels.chart,weekLabels('en').chart,lang);
 }
});

const start='2026-12-14',prior='2026-12-07',old='2026-08-10';
function fixture(){
 const week=(day,score)=>({week:day,vs:{score},donations:{score:0}});
 const rows=Array.from({length:40},(_,i)=>({name:'Pine '+i,vs:85000000+i,donations:3000-i}));
 const report=(day,vs)=>({kind:'contributions',scope:'week',day,
  rows:[...rows,{name:'Pine',mine:true,vs,donations:null,rank:91,target:987654,notes:'private note'}]});
 return {today:'2026-12-17',trains:[],storms:[],weeks:[week(start,100),week(prior,500)],
  progress:{weeks:[],hold:{week:start,mode:'hold',days:[{day:start,score:100,min:90,max:95,complete:true}]}},
  reports:[report(start,100),report(prior,500),report(old,0),
   {kind:'vs',scope:'day',day:start,rows:[{name:'DayOnly',score:123,mine:true}]}]};
}

test('Weekly entry, chart round trip, publication gaps, refresh and revocation',{
 skip:!process.env.PLAYWRIGHT_MODULE&&'Optional offline Playwright suite'
},async t=>{
 const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 t.after(()=>browser.close());
 const root=path.resolve(process.env.WEEKLY_SITE||'public'),errors=[];
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(6000);
 page.on('pageerror',error=>errors.push(error.message));
 await page.routeWebSocket('**/*',s=>{errors.push('socket');return s.close()});
 await page.clock.setFixedTime(new Date('2026-12-17T07:18:00Z'));
 await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'fixture'})));
 let data=fixture(),gate=Promise.withResolvers(),status=200,reads=0;
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin==='https://weekly.test'){
   const file=path.resolve(root,'.'+url.pathname);
   if(file.startsWith(root+path.sep)&&existsSync(file))return route.fulfill({path:file});
  }
  if(url.pathname.startsWith('/rest/v1/rpc/published_')||url.pathname==='/member-guides.json')
   return route.fulfill({json:{}});
  if(url.origin!=='https://dycbjythqwumyzseskfh.supabase.co'||req.method()!=='POST')return route.abort();
  const {action,kind,view}=req.postDataJSON();
  if(req.headers()['x-nova-session']!=='Bearer fixture')errors.push('session');
  if(action==='member-leaderboards'){
   if(view==='passport-home')return route.fulfill({json:{home:{week:start,performance:{...data,reports:undefined}}}});
   assert.equal(view,'passport-events');
   reads++;await gate.promise;
   return route.fulfill({status,json:status===200?{performance:data}:{error:'Unavailable'}});
  }
  const json={'member-intake-get':{playerName:'Pine',current:null},'member-win-win-get':{pair:null,matches:[]},
   'member-content':kind?{allowed:true,posts:[],pins:[],labels:[],more:false}:[],'member-trains':[]}[action];
  if(!json){errors.push(action);return route.abort()}
  return route.fulfill({json});
 });
 const at=s=>page.locator(s),query=at('.nv-query'),period=at('.nv-period'),mine=at('.nv-week-scroll .mine');
 const focus=async node=>assert(await node.evaluate(n=>n===document.activeElement));
 const refresh=async time=>{
  await page.clock.setFixedTime(new Date('2026-12-'+time+'Z'));
  await page.evaluate(()=>{window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'))});
 };
 const open=()=>page.goto('https://weekly.test/intake.html?lang=en#weekly',{waitUntil:'domcontentloaded'});
 await open();
 await at('.nv-week-pending').waitFor();
 await at('#nv-nav [data-view=performance]').tap();
 gate.resolve();
 await at('.perf-kinds').waitFor();
 assert.equal(await at('.nv-contributions').count(),0);
 await at('#nv-nav [data-view=weekly]').tap();
 await mine.waitFor();
 assert.equal(await period.inputValue(),start);
 assert.equal(await at('.nv-total-donations bdi').innerText(),'0');
 assert.deepEqual(await mine.locator('td').allTextContents(),['100','—']);
 assert.doesNotMatch(await at('#performance').innerHTML(),/DayOnly|private note|987654|rank/i);
 const daily=at('#performance .nv-week-days');
 await daily.locator('.is-high[data-day]').tap();
 assert.match(await daily.locator('.wp-reading').innerText(),/5 above maximum/);
 const previous=at('.nv-earlier'),height=async()=>Math.round((await query.boundingBox()).y);

 await previous.tap();assert.equal(await period.inputValue(),prior);
 assert.equal(await daily.isVisible(),false);
 const first=await height();
 await previous.tap();assert.equal(await period.inputValue(),old);
 assert.equal(await at('.nv-your-week').isVisible(),false);
 assert.equal(await height(),first);
 await at('.nv-later').press('Enter');
 await at('.nv-sort[data-kind=donations]').press('Enter');
 await at('.nv-sort[data-kind=name]').press('Space');
 await query.fill('pine');
 await at('.nv-week-scroll').evaluate(n=>{n.scrollTop=120});
 await page.waitForFunction(()=>document.querySelector('.nv-week-scroll').scrollTop===120);
 await at('.nv-your-week').press('Enter');
 await at('.wp-pick [data-kind=donations][aria-pressed=true]').waitFor();
 assert.equal(await at('.wp-mine').innerText(),'0');
 await at('.wp-open').press('Enter');
 await mine.waitFor();await focus(at('.nv-your-week'));
 assert.equal(await period.inputValue(),prior);
 assert.equal(await query.inputValue(),'pine');
 assert.equal(await at('.nv-week-scroll').evaluate(n=>n.scrollTop),120);
 assert.equal(await at('[aria-sort] button').getAttribute('data-kind'),'name');
 await query.fill('absent');assert.equal(await at('.nv-week-scroll tbody tr').count(),0);
 await at('.nv-jump').tap();await focus(mine);
 assert.equal(await query.inputValue(),'');
 assert.equal(reads,1);
 await period.selectOption(start);
 status=503;await refresh('17T07:23:00');
 const retry=at('#performance .brief-update button');
 await retry.waitFor();assert.equal(reads,3);
 assert.equal(await at('.nv-total-vs bdi').innerText(),'100');
 status=200;data.reports[0].rows.at(-1).vs=200;
 await retry.press('Enter');await retry.waitFor({state:'detached'});
 assert.equal(await at('.nv-total-vs bdi').innerText(),'200');
 await focus(period);
 data={...data,today:'2026-12-21'};
 await refresh('21T02:01:00');
 await at('.nv-contributions .perf-note').waitFor();
 assert.equal(await period.inputValue(),'2026-12-21');
 assert.equal(await at('.nv-total-vs bdi').innerText(),'—');
 await period.selectOption(prior);await query.fill('pine 3');
 data.today='2026-12-28';await refresh('28T02:10:00');
 await mine.waitFor({state:'hidden'});
 await at('.nv-contributions tbody tr').first().waitFor();
 assert.equal(await period.inputValue(),prior);assert.equal(await query.inputValue(),'pine 3');
 status=403;const before=reads;await refresh('28T02:15:00');
 await at('#performance>.perf-note').waitFor();assert.equal(reads,before+1);
 assert.equal(await at('.nv-week-scroll,.nv-week-summary').count(),0);
 status=503;const firstFailure=reads;
 await page.reload();await at('.nv-report-retry').waitFor();assert.equal(reads,firstFailure+2);
 status=200;data={today:'2026-12-28',reports:[],trains:[],weeks:[]};
 gate=Promise.withResolvers();
 await at('.nv-report-retry').press('Enter');await at('.nv-week-pending').waitFor();
 gate.resolve();await at('.nv-contributions .perf-note').waitFor();await focus(period);
 assert.equal(reads,firstFailure+3);
 await page.reload();await at('.nv-contributions .perf-note').waitFor();
 assert.equal(await at('.nv-your-week').isVisible(),false);
 assert.equal(await query.inputValue(),'');assert.deepEqual(errors,[]);
});
