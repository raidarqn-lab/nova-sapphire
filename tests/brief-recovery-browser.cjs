// Run against the Pages build. All requests, including fonts and API calls, stay offline.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve('dist');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const scores={home:{performance:{today:'2026-12-21',weeks:[
 {week:'2026-12-14',vs:{score:43421000},donations:{score:12500}},
 {week:'2026-12-21',vs:{score:0,partial:true},donations:{score:null,partial:true}}
]}}};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-networking','--disable-sync','--disable-component-update']});
 try{
 const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
 const errors=[],calls=[];
 let active=0,peak=0,mode='slow',pair=Promise.withResolvers(),trainFail=false;
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(6500);
 await page.clock.setFixedTime(new Date('2026-12-21T12:00:00Z'));
 await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'fixture'})));
 await page.routeWebSocket('**/*',s=>{errors.push('socket');return s.close()});
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin==='https://brief.test'){
   const file=path.resolve(root,'.'+url.pathname);
   if(file.startsWith(root+path.sep)&&fs.existsSync(file))return route.fulfill({path:file});
  }
  if(url.pathname.startsWith('/rest/v1/rpc/published_')||url.pathname==='/member-guides.json'){
   return route.fulfill({status:401,json:{error:'Guide unavailable'}});
  }
  if(url.origin!=='https://dycbjythqwumyzseskfh.supabase.co'||!url.pathname.startsWith('/functions/v1/')||req.method()!=='POST')return route.abort();
  const {action,kind,view}=req.postDataJSON();
  if(req.headers()['x-nova-session']!=='Bearer fixture')errors.push('wrong session');
  const key=kind||action;
  calls.push(key);
  const n=calls.filter(k=>k===key).length;
  peak=Math.max(peak,++active);
  let status=200,json;
  try{
   await wait(110);
   if(action==='member-intake-get'){
    json={playerName:'Juniper',current:null};
    if(mode==='restart'&&n===1)return await route.fulfill({status:503,contentType:'text/html',body:'<h1>Unavailable</h1>'});
    if(mode==='outage')status=503;
    if(mode==='denied')status=403;
   }else if(action==='member-win-win-get'){
    if(mode==='slow'&&n<=2)status=503;
    if(mode==='slow'&&n===3)await pair.promise;
    json={pair:null,matches:[]};
   }else if(action==='member-leaderboards'){
    if(!['passport-home','passport-events'].includes(view))errors.push('bad scope');
    if(mode==='stale'||(mode==='slow'&&n===1))status=503;
    if(mode==='deniedScore')status=403;
    json=structuredClone(scores);
    if(mode==='updated')json.home.performance.weeks[0].donations.score=24680;
   }else if(action==='member-trains'){if(trainFail)status=502;json=[]}
   else if(action==='member-content')json=kind?{allowed:true,canManage:false,posts:[],pins:[],labels:[],more:false}:[];
   else errors.push('unexpected '+action);
   await route.fulfill({status,json:status===200?json:{error:'Unavailable'}});
  }finally{active--}
 });
 const at=s=>page.locator(s), count=k=>calls.filter(x=>x===k).length;
 const open=async()=>{calls.length=0;await page.goto('https://brief.test/intake.html')};
 await open();
 await at('.brief-info').waitFor();
 await page.waitForTimeout(700);
 console.log('First load',JSON.stringify(calls),'peak',peak);
 assert(peak<=2,'More than two simultaneous Daily brief reads');
 await at('.wp-mine').filter({hasText:/^0$/}).waitFor();
 await at('.wp-prev').tap();
 await page.getByText('43,421,000',{exact:true}).first().waitFor();
 assert.equal(count('member-leaderboards'),2);
 const partner=at('.match-overview button');
 await partner.getByText('Try again').waitFor();
 await partner.press('Enter');
 await page.waitForTimeout(200);
 assert(await partner.isVisible());
 assert(await partner.evaluate(el=>el===document.activeElement));
 pair.resolve();
 await partner.getByText('No partner assigned yet').waitFor();
 assert.equal(count('member-win-win-get'),3);
 await at('.wp-pick [data-kind=donations]').first().tap();
 await page.getByText('12,500',{exact:true}).first().waitFor();
 const refresh=async n=>{
  await page.clock.setFixedTime(new Date('2026-12-21T12:'+n+':00Z'));
  await page.evaluate(()=>{window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'))});
 };
 mode='stale';await refresh(10);
 await at('.nv-retry').waitFor();
 assert(await page.getByText('12,500',{exact:true}).first().isVisible());
 assert.equal(count('member-leaderboards'),4);
 mode='updated';await at('.nv-retry').tap();
 await page.getByText('24,680',{exact:true}).first().waitFor();
 assert.equal(count('member-trains'),2);
 mode='deniedScore';await refresh(15);
 await at('.weekly-pulse .wp-card').first().waitFor({state:'hidden'});
 assert(!await page.getByText('24,680',{exact:true}).count());
 assert.equal(count('member-leaderboards'),6);
 mode='restart';await open();await at('.brief-info').waitFor();
 assert.equal(count('member-intake-get'),2);
 await partner.getByText('No partner assigned yet').waitFor();
 mode='outage';await open();await at('#entry-retry').waitFor();
 assert.equal(count('member-intake-get'),2);
 mode='updated';await at('#entry-retry').tap();await at('.brief-info').waitFor();
 await at('.wp-mine').filter({hasText:/^0$/}).waitFor();
 await at('.wp-prev').tap();
 await page.getByText('43,421,000',{exact:true}).first().waitFor();
 await partner.getByText('No partner assigned yet').waitFor();
 trainFail=true;await refresh(25);
 const trainRetry=at('.nv-assignments .brief-update button');
 await trainRetry.waitFor();
 assert.equal(count('member-trains'),3);
 const beforeRetry=count('member-leaderboards');
 trainFail=false;await trainRetry.tap();
 await trainRetry.waitFor({state:'hidden'});
 assert.equal(count('member-leaderboards'),beforeRetry);
 assert.equal(count('member-trains'),4);
 assert.match(page.url(),/intake.html/);
 mode='denied';await open();await at('#status.error').waitFor();
 assert.equal(count('member-intake-get'),1);
 assert.equal(calls.length,1);
 assert.equal(await at('#workspace').isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('Automatic recovery, focus, touch, selection, fresh sign-in and denial passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
