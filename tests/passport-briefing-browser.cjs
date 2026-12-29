// Run after node scripts/build-pages.js with Playwright installed.
// All data and requests are isolated, including member authentication.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 page.setDefaultTimeout(3600);
 const errors=[];
 page.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
 await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'test-only'})));
 let state='paired',prof='Engineer',batches=0;
 const pairs=()=>({matches:[{engineer:'Pine',leader:'Willow',mine:false},{engineer:'Sage',leader:'Juniper',mine:state==='paired'}],pair:state==='paired'?{buddyName:'Juniper',buddyKey:'w2',role:prof}:null,canChoose:state!=='locked',candidates:[{key:'w1',name:'Willow',partnerName:'Pine'},{key:'w2',name:'Juniper',partnerName:'Sage'},{key:'w3',name:'Third',partnerName:null}]});
 await page.routeWebSocket('**/*',socket=>{errors.push('Unexpected socket');return socket.close()});
 await page.route('**/*',async r=>{
 const req=r.request(),url=new URL(req.url());
 if(url.hostname==='passport.test'){
  const file=path.resolve('dist','.'+url.pathname);
  if(!file.startsWith(path.resolve('dist')+'/')||!fs.existsSync(file))return r.abort();
  return r.fulfill({path:file});
 }
 if(url.hostname==='dycbjythqwumyzseskfh.supabase.co'&&req.method()==='POST'){
  const {action,view,kind,portraitWeek}=req.postDataJSON();
  if(view==='passport-events')return r.fulfill({json:{performance:{today:'2026-12-12',trains:[],reports:[]}}});
  let json={};
  if(action==='member-content')json=kind==='nvsp-announcements'?
   {allowed:true,canManage:false,total:0,posts:[],pins:[],labels:[],more:false}:[];
  if(state==='notice'&&action==='member-content'&&!kind)json=[
   {id:'ann-1',kind:'announcement',title:'New train schedule',status:'published',body:'Check the weekly schedule.',payload:{announcementCategory:'trains'}}];
  if(action==='member-intake-get')json={playerName:'Sage',current:{profession:prof,totalHeroPower:130000000,coupons:85,winWinUnlocked:state!=='locked',squads:[],updatedAt:new Date().toISOString()}};
  if(action==='member-win-win-get'){
   if(state==='failed')return r.fulfill({status:503,json:{error:'unavailable'}});
   json=pairs();
  }
  if(action==='member-win-win-save')json={...pairs(),pair:{buddyName:'Willow',buddyKey:'w1',role:prof}};
  if(action==='member-leaderboards'&&state==='offline')return r.fulfill({status:503,json:{error:'Unavailable'}});
  if(action==='member-leaderboards'&&state==='empty')json={home:{week:'2026-12-07',vs:[],donations:[],storms:[],meteorite:[]}};
  else if(action==='member-leaderboards'){
   const rows=[1,2].flatMap(round=>Array.from({length:100},(_,i)=>({
    date:'2026-12-12',round,board:'player',rank:i+1,name:i===91||i===4?'Sage':'Player '+(i+1),
    alliance:i%2?'Nova Sapphire':'Forest Alliance',tag:i%2?'NvSP':'FRST',server:i%2?'1616':'1601',
    mine:i===(round===1?91:33),score:'3.10M'
   })).concat([{date:'2026-12-12',board:'alliance',name:'Nova Sapphire',tag:'NvSP',server:'1616',rank:3,round,score:'12345678'},
    {date:'2026-12-12',board:'alliance',name:'Longer Alliance Name',tag:'ALNG',server:null,rank:6,round,score:'9876543'}]));
   json={home:{week:'2026-12-07',vs:Array.from({length:5},(_,i)=>({name:'Player '+i,score:75000000-i,rank:i+1})),donations:Array.from({length:5},(_,i)=>({name:'Player '+i,score:53000-i,rank:i+1})),personal:{vs:{rank:8,score:52400000},donations:{rank:12,score:23650}},meteorite:[],meteoriteStandings:rows,storms:[
    {mode:'canyon',date:'2026-12-11',time:'18:00',team:'B',provisional:true,signups:[{name:'PrivateDraft',seat:'starter'}]},
    {mode:'desert',date:'2026-12-13',time:'20:00',team:'A',published:true,signups:[{name:'Moon',seat:'starter'},{name:'Star',seat:'sub'}]}
   ]}};
   json.home.performance={today:'2026-12-12',weeks:[{week:'2026-11-30',vs:{score:52400000},donations:{score:23650}}],trains:[],settings:{}};
   if(state==='first-day'){
    json.home.performance={today:'2026-12-07',weeks:[{week:'2026-12-07',vs:null,donations:{score:0,partial:true}}]};
   }
   if(state==='sparse'){
    const previous='2026-11-30';
    json.home.week=previous;
    json.home.performance={today:'2026-12-12',weeks:[
     {week:'2026-12-07',vs:{score:null},donations:{score:2000,partial:true}},
     {week:previous,vs:{score:52400000},donations:{score:23650}}
    ],trains:[],settings:{}};
   }
  }
  if(action==='member-trains'){
   const row={day:4,slot:2,departureTime:'06:47',playerKey:'a',currentName:'Willow',vipPlayerKey:'b',vipName:'Pine'};
   if(portraitWeek){
    assert.equal(portraitWeek,'2026-12-07');batches++;
    const photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P4//8/AwAI/AL+KDvZAAAAAElFTkSuQmCC';
    json={week:portraitWeek,rows:[{...row,portrait:photo,vipPortrait:photo}]};
   }else json=state==='empty'?[]:[{week:'2026-12-07',rows:[row]}];
  }
  if(action==='member-absence-list')json={records:[]};
  return r.fulfill({json});
 }
 return r.abort();
 });
 await page.clock.setFixedTime(new Date('2026-12-12T07:18:00Z'));
 await page.goto('https://passport.test/intake.html?lang=en');
 const root=page.locator('[aria-controls=dashboard-meteor]');
 await page.locator('#nova-entry').waitFor({state:'hidden'});
 assert.equal(await root.count(),0);
 assert.equal(await page.locator('.home-storms').count(),0);
 await page.locator('.wp-mine').waitFor();
 assert.equal(await page.locator('.md-event-desert,.md-event-canyon').count(),0,'No assignment may be inferred from an unlinked signup');
 assert(await page.evaluate(()=>{
  const before=document.querySelector('.nv-today .brief-ticket:where(:not([hidden])) .ticket-copy');
  window.dispatchEvent(new Event('focus'));
  document.dispatchEvent(new Event('visibilitychange'));
  return !!before&&before===document.querySelector('.nv-today .brief-ticket:where(:not([hidden])) .ticket-copy');
 }));
 await page.evaluate(()=>document.fonts.ready);
 const at=selector=>page.locator(selector),click=async selector=>at(selector).click();
 const back=at('[aria-controls=dashboard-weekly]'),stats=at('.md-stats'),fold=at('.nv-fold'),growth=at('.brief-heading button');
 async function showStats(){
  if(await fold.getAttribute('aria-expanded')==='false')await fold.press('Enter');
  assert.equal(await fold.getAttribute('aria-expanded'),'true');
  assert(await stats.isVisible());
  assert(await growth.isVisible());
 }
 await at('.wp-mine').waitFor();
 assert.equal(await at('.wp-mine').innerText(),'—');
 assert.match(await at('.wp-when').innerText(),/Dec 7/);
 await at('.wp-prev').press('Enter');
 for(const width of [390,1250,320,801]){
  await page.setViewportSize({width,height:width>800?790:810});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await at('.brief-nav').isVisible(),width<=800);
  assert.equal(await at('#home .war-opening,#home .brief-event,#home .member-notices:visible').count(),0);
  if(process.env.PD_PREVIEW)await page.screenshot({path:process.env.PD_PREVIEW+'-home'+width+'.png'});
  assert.match(await at('.nv-today').innerText(),/Willow/);
  assert.match(await at('.nv-today').innerText(),/06:47/);
  assert(await at('.nv-lineups').isVisible());
  assert(await at('.nv-schedule').isVisible());
  assert.equal(await at('.home-boards .score-board,#weekly-vs,#weekly-donations').count(),0);
  assert.equal(await at('.wp-mine').innerText(),'52,400,000');
  await click('.wp-pick [data-kind=donations]');
  assert.equal(await at('.wp-mine').innerText(),'23,650');
  await click('.wp-pick [data-kind=vs]');
  assert.doesNotMatch(await at('.weekly-pulse').innerText(),/#\d|%|rank|median|hold|daily/i);
  assert.equal(await at('#dashboard-weekly .place,#home .brief-rank,#home .perf-toast:visible').count(),0);
  assert.equal(await root.count(),0);
  assert(await at('.nv-today').evaluate(n=>n.getBoundingClientRect().top<innerHeight-54));
  assert(await at('.nv-title').evaluate(n=>n.offsetHeight<=parseFloat(getComputedStyle(n).lineHeight)*2+1));
  assert.equal(await stats.isVisible(),false);
  assert.equal(await growth.isVisible(),false);
  assert.equal(await fold.getAttribute('aria-expanded'),'false');
  await showStats();
  assert.match(await stats.innerText(),/130,000,000/);
  await fold.press('Enter');
  assert.equal(await back.isVisible(),false);
  assert(await at('#dashboard-weekly').isVisible());
 }
 await page.setViewportSize({width:320,height:800});
 for(const lang of ['fr','vi','zh-CN','ko','de','es','pt','id','ar','zh-TW','en']){
  if(!await at('#language').isVisible())await click('.brief-menu');
  await page.selectOption('#language',lang);
  assert.equal(await at('#home .war-opening,#home .brief-event,#home .member-notices:visible').count(),0);
  if(await at('#language').isVisible())await click('.brief-menu');
  const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.md-stats *,.weekly-pulse *,.nv-assignments *,.nv-shortcuts *,.brief-nav *,header.top *')].filter(x=>x.clientWidth>0 && x.scrollWidth>x.clientWidth+2).map(x=>x.className));
  assert.deepEqual(overflow,[],lang);
  assert(await at('.nv-lineups').isVisible());
  assert(await at('.nv-schedule').isVisible());
  assert.equal(await back.isVisible(),false);
 }
 await at('.nv-lineups').press('Enter');
 assert(await at('.home-storms').isVisible());
 assert.equal(await at('.home-storms h2').innerText(),'This week’s lineups');
 assert.deepEqual(await at('.signup-list li bdi').allTextContents(),['Moon','Star']);
 assert.deepEqual(await at('.storm-badge').allTextContents(),['Starter','Sub']);
 assert.equal(await at('.canyon .storm-end').innerText(),'Lineup pending');
 await at('.storm-search').fill('star');
 assert.deepEqual(await at('.signup-list li bdi').allTextContents(),['Star']);
 await back.click();
 assert.equal(await back.isVisible(),false);
 for(const key of ['vs','donations']){
  await click('.wp-pick [data-kind='+key+']');
  await click('.wp-open');await at('#performance[data-section=weekly]').waitFor();
  assert.equal(await at('#performance .perf-scopes,#performance .md-section').count(),0);
  await click('.view-tabs [data-view=home]');
 }
 assert.equal(batches,0);
 assert.equal(await at('.site-foot details,.nv-updates').count(),0);
 assert.match(await at('.site-foot').innerText(),/LWVibeCodeCrew/);
 for(const [trigger,key] of [['.nv-schedule','trains'],['.nv-lineups','storms']]){
  await click(trigger);
  assert(await at('#dashboard-'+key).isVisible());
  assert.equal(await at('#dashboard-weekly').isVisible(),false);
  await back.click();
  assert(await at('#dashboard-weekly').isVisible());
  assert.equal(await back.isVisible(),false);
 }
 await click('.match-overview button');await at('#buddy').waitFor();await click('.view-tabs [data-view=home]');
 await click('.brief-nav button:first-child');
 await click('.home-matches summary');await at('.match-list input').fill('Juniper');
 assert.equal(await at('.match-list tbody tr').count(),1);
 await click('.home-matches summary');
 await click('.nv-today .brief-ticket:visible');
 assert.equal(await at('.whole-week .rail-pair').count(),7);
 assert.equal(await at('.whole-week .rail-seat').count(),14);
 assert.equal(await at('.rail-next .rail-time bdi').innerText(),'06:47');
 assert.deepEqual(await at('.rail-next .rail-name').allTextContents(),['Willow','Pine']);
 for(const role of ['conductor','vip']){
  const face=at('.rail-next [data-portrait-role='+role+']');
  await face.locator('img.ready').waitFor({state:'attached'});
  assert(await face.evaluate((el,role)=>getComputedStyle(el,'::after').backgroundImage.includes('/'+role+'.svg'),role));
 }
 await at('.rail-single').press('Enter');
 assert.equal(await at('.rail-days button[aria-pressed=true] bdi').innerText(),'11');
 assert.equal(await at('.rail-seat').count(),2);
 await at('.rail-days button').first().press('Space');
 assert.equal(await at('.rail-date time').getAttribute('datetime'),'2026-12-07');
 assert.equal(await at('.rail-days button:focus').getAttribute('aria-pressed'),'true');
 await click('.rail-full');assert.equal(await at('.rail-pair').count(),7);
 assert.equal(batches,1);
 await back.click();
 await click('.brief-nav button:first-child');
 await click('.brief-nav [data-destination=performance]');await click('[data-kind=meteorite]');
 await at('.me-board').waitFor();
 assert.equal(await at('.me-board tbody tr').count(),100);
 assert.equal(await at('.me-board [data-me]').count(),1);
 await click('.view-tabs [data-view=home]');
 await click('.brief-nav [data-destination=trains]');await at('#performance[data-section=trains]').waitFor();await click('.view-tabs [data-view=home]');
 await showStats();await click('button.md-edit');await at('#details').waitFor();await click('.view-tabs [data-view=home]');
 await showStats();await growth.click();await at('#journal').waitFor();
 await click('.view-tabs [data-view=home]');
 await click('.brief-nav button:last-child');await at('#passport-search').waitFor();
 await click('.brief-menu');
 assert.equal(await at('#home .nv-announce').isVisible(),false);
 state='notice';await page.reload();
 await at('#home .nv-announce').waitFor();
 assert.match(await at('#home .nv-announce').innerText(),/New train schedule/);
 assert.equal(await at('.nv-today .brief-ticket:visible').count(),1);
 await click('#home .nv-announce');
 await at('#announcements .notice-story').waitFor();
 assert.match(await at('#announcements .notice-story').innerText(),/Check the weekly schedule/);
 await click('.view-tabs [data-view=home]');
 // A partial current week must not borrow last week's VS or hide real donations.
 state='sparse';await page.reload();
 await at('#nova-entry').waitFor({state:'hidden'});
 const current=at('.weekly-pulse');
 await at('.wp-current').waitFor();
 assert.match(await at('.wp-when').innerText(),/Dec 7.*13/);
 assert.equal(await at('.wp-mine').innerText(),'—');
 await click('.wp-pick [data-kind=donations]');
 assert.equal(await at('.wp-mine').innerText(),'2,000');
 await click('.wp-pick [data-kind=vs]');
 await click('.wp-prev');
 assert.equal(await at('.wp-mine').innerText(),'52,400,000');
 assert.match(await at('.wp-when').innerText(),/Nov 30/);
 assert.equal(await at('#home .brief-event,#home .war-opening,#home .member-notices,#home .nv-announce:visible').count(),0);
 // The first frame of a bar growing from its baseline has zero height.
 await at('.wp-chart.wp-single .wp-stick.score').waitFor();
 assert.equal(await at('.wp-chart.wp-single .wp-stick.score:visible').count(),1);
 assert.equal(await at('.wp-chart path[stroke]').count(),0,'One week cannot form a trend');
 if(process.env.PD_PREVIEW)await page.screenshot({path:process.env.PD_PREVIEW+'-sparse.png'});
 if(process.env.QA_PREVIEW){
  for(const width of [390,1440]){
   await page.setViewportSize({width,height:width===390?844:950});
   await page.evaluate(async()=>{
    await document.fonts.ready;
    document.activeElement?.blur();
    window.scrollTo({top:0,behavior:'instant'});
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   });
   await page.screenshot({path:process.env.QA_PREVIEW+'/sparse-'+width+'.png',animations:'disabled'});
  }
  await page.setViewportSize({width:390,height:844});
 }
 state='first-day';await page.reload();
 await current.locator('.wp-values').waitFor();
 assert.equal(await at('.wp-mine').innerText(),'—');
 await click('.wp-pick [data-kind=donations]');
 assert.equal(await at('.wp-mine').innerText(),'0');
 assert.equal(await at('.wp-chart:visible,.wp-weeks:visible').count(),0);
 assert.equal(await at('.wp-prev').getAttribute('aria-disabled'),'true');
 state='empty';await page.reload();await at('.nv-schedule').waitFor();
 assert.equal(await at('.brief-rank').count(),0);
 assert.equal(await at('.weekly-pulse').isVisible(),false);
 assert.equal(await at('#home .brief-event,#home .member-notices,#home .nv-announce:visible').count(),0);
 assert.doesNotMatch(await at('#home').textContent(),/52,400,000|23,650/);
 await click('.nv-schedule');
 await at('#dashboard-trains').getByText('No published trains yet').waitFor();
 await back.click();
 state='offline';await page.reload();await at('.nv-retry').waitFor();
 assert.equal(await at('.weekly-pulse .wp-card').count(),0);
 assert(await at('.weekly-pulse .nv-retry').isVisible());
 state='paired';await at('.nv-retry').press('Enter');
 await at('.wp-mine').waitFor();
 assert.equal(await at('.nv-retry').count(),0);
 state='failed';await page.reload();await at('.match-overview button').getByText('Try again').waitFor();
 state='paired';await click('.match-overview button');await at('.match-overview button').getByText('Juniper').waitFor();
 assert.deepEqual(errors,[]);console.log('Mobile navigation and summaries passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
