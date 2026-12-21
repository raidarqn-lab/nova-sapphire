// Run after node scripts/build-pages.js with Playwright installed.
// All data and requests are isolated, including member authentication.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 page.setDefaultTimeout(3600);
 const errors=[];
 page.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
 await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'test-only'})));
 let tries=0,withChat=false;
 await page.routeWebSocket('**/*',socket=>{errors.push('Unexpected socket');return socket.close()});
 await page.route('**/*',async r=>{
 const req=r.request(),url=new URL(req.url());
 if(url.hostname==='passport.test'){
  const file=path.resolve('dist','.'+url.pathname);
  if(!file.startsWith(path.resolve('dist')+'/')||!fs.existsSync(file))return r.abort();
  return r.fulfill({path:file});
 }
 if(url.hostname==='dycbjythqwumyzseskfh.supabase.co'&&req.method()==='POST'){
  const {action,kind}=req.postDataJSON();
  let json={};
  if(action==='member-intake-get')json={playerName:'Sage',current:{profession:'Engineer',totalHeroPower:130000000,squads:[],updatedAt:new Date().toISOString()}};
  if(action==='member-leaderboards')json={home:{week:'2026-12-07',vs:[],donations:[],personal:{},storms:[],meteorite:[]}};
  // Chat previews and portal notices are independent consumers of member-content.
  if(action==='member-content'&&kind==='nvsp-announcements')return r.fulfill({json:withChat?
   {allowed:true,canManage:false,labels:[],pins:[],more:false,posts:[{ref:'sky',sent:Date.now(),name:'Sky',labels:[],text:'The train is ready.'}]}:
   {allowed:false}});
  if(action==='member-content' && ++tries<=2)return r.fulfill({status:503,json:{error:'Unavailable'}});
  if(action==='member-content')json=[
    {id:'2',kind:'announcement',title:'Weekly awards',body:'Look at this week’s winners.',payload:{announcementCategory:'rewards'},status:'published'},
    {id:'1',kind:'announcement',title:'Train schedule for Sunday',status:'published',updatedAt:'2026-12-10T23:15:00Z',body:'Check the conductor list before reset.\nIf you’re away, update your availability in Player Details.',endsAt:'2026-12-12T07:19:00Z',payload:{announcementCategory:'trains',priority:'urgent',imageUrl:'https://passport.test/assets/frontier/train.webp'}},
    {kind:'announcement',title:'Secret test',status:'draft'}];
  if(action==='member-trains')json=[];
  if(action==='member-absence-list')json={records:[]};
  return r.fulfill({json});
 }
 return r.abort();
 });
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.clock.install({time:new Date('2026-12-12T07:17:55Z')});
 await page.clock.pauseAt(new Date('2026-12-12T07:18:00Z'));
 const failed=page.waitForResponse(r=>r.status()===503);
 await page.goto('https://passport.test/announcements.html');

 const box=page.locator('#announcements .member-notices');
 await page.waitForURL('**/intake.html#announcements');
 await page.locator('#announcements').waitFor();
 assert.equal(await page.locator('#home .member-notices').count(),0);
 // Keep the temporary failure through one bounded automatic retry.
 await failed;
 await page.waitForTimeout(100);
 await page.clock.fastForward(1500);
 await box.locator('.notice-status button').click();
 await box.locator('.notice-toggle').waitFor();
 assert.equal(tries,3);
 assert.equal(await box.locator('.notice-post').count(),2);
 assert.equal(await box.locator('.notice-heading .notice-topic svg').count(),2);
 assert.deepEqual(await box.locator('.notice-heading .notice-topic').allTextContents(),['Trains','Rewards']);
 assert.equal(await box.locator('.notice-headline').textContent(),'Train schedule for Sunday');
 assert(await box.locator('.notice-message').first().isVisible());
 await box.locator('.notice-toggle').click();
 if(process.env.NOTICE_SHOTS)await box.screenshot({path:path.join(process.env.NOTICE_SHOTS,'teaser.png')});
 assert(!await box.locator('.notice-message').first().isVisible());
 await box.locator('.notice-toggle').click();
 await box.locator('.notice-message').first().waitFor();
 await box.locator('.notice-heading').last().click();
 assert(await box.locator('.notice-message').last().isVisible());
 assert.equal(await box.locator('.notice-message h3').textContent(),'Weekly awards');
 await box.locator('[data-filter=trains]').click();
 assert.equal(await box.locator('.notice-heading').count(),0);
 assert.equal(await box.locator('.notice-message h3').textContent(),'Train schedule for Sunday');
 await page.locator('.view-tabs [data-view=home]').click();
 const messages=page.locator('#home .nv-announce');
 assert.equal(await messages.count(),2);
 await messages.last().click();
 assert.equal(await box.locator('.notice-story h3').textContent(),'Weekly awards');
 assert.equal(await box.locator('.notice-heading').count(),2);
 await box.locator('.notice-heading').first().click();
 for(const width of [390,320,1280]){
  await page.setViewportSize({width,height:850});
  await page.evaluate(()=>document.fonts.ready);
  await box.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  if(process.env.NOTICE_SHOTS)await page.screenshot({path:path.join(process.env.NOTICE_SHOTS,'reader-'+width+'.png')});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 assert.match(await box.locator('.notice-expiry time').textContent(),/05:19/);
 assert(await box.locator('.notice-message img').isVisible());
 await page.clock.fastForward(61000);
 assert.equal(await box.locator('.notice-story h3').textContent(),'Weekly awards');
 assert.equal(await box.locator('.notice-post').count(),0);
 assert.equal(await box.locator('.notice-headline').textContent(),'Weekly awards');
 await page.locator('.view-tabs [data-view=home]').click();
 const preview=page.locator('#home .nv-announce');
 assert.match(await preview.innerText(),/Weekly awards/);
 assert.doesNotMatch(await preview.innerText(),/Secret test|Train schedule/);
 await preview.press('Enter');
 await box.waitFor();
 assert.equal(tries,3,'Reopening announcements must reuse the existing read');
 withChat=true;await page.reload();
 await page.locator('#announcements .chat-text').waitFor();
 await box.locator('.notice-toggle').waitFor();
 assert.equal(await box.locator('.notice-story').isVisible(),false);
 assert.match(await page.locator('#nv-nav .nv-brand').textContent(),/NOVASAPPHIRE/);
 await box.locator('.notice-toggle').press('Enter');
 await box.locator('.notice-story').waitFor();
 await page.locator('.view-tabs [data-view=home]').click();
 await page.locator('.nv-news-title').click();
 assert(await box.locator('.notice-story').isVisible());
 assert.deepEqual(errors,[]);
 console.log('Reader passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
