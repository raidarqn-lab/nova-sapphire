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
 let state='paired',prof='Engineer';
 const pairs=()=>({matches:[{engineer:'Pine',leader:'Willow',mine:false},{engineer:'Sage',leader:'Juniper',mine:state==='paired'}],pair:state==='paired'?{buddyName:'Juniper',buddyKey:'w2',role:prof}:null,canChoose:state!=='locked',candidates:[{key:'w1',name:'Willow',partnerName:'Pine'},{key:'w2',name:'Juniper',partnerName:'Sage'},{key:'w3',name:'Third',partnerName:null}]});
 await page.route('**/*',async r=>{
 const req=r.request(),url=new URL(req.url());
 if(url.hostname==='passport.test'){
  const file=path.resolve('dist','.'+url.pathname);
  if(!file.startsWith(path.resolve('dist')+'/')||!fs.existsSync(file))return r.abort();
  return r.fulfill({path:file});
 }
 if(url.hostname==='dycbjythqwumyzseskfh.supabase.co'&&req.method()==='POST'){
  const {action,view,kind}=req.postDataJSON();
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
   if(state==='sparse'){
    const previous='2026-11-30';
    json.home.week=previous;
    json.home.performance={today:'2026-12-12',weeks:[
     {week:'2026-12-07',vs:{score:null},donations:{score:2000,partial:true}},
     {week:previous,vs:{score:52400000},donations:{score:23650}}
    ],trains:[],settings:{}};
   }
  }
  if(action==='member-trains')json=state==='empty'?[]:[{week:'2026-12-07',rows:[{day:5,slot:2,playerKey:'a',currentName:'Willow'}]}];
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
 assert(await page.evaluate(()=>{
  const before=document.querySelector('.ticket-copy');
  window.dispatchEvent(new Event('focus'));
  document.dispatchEvent(new Event('visibilitychange'));
  return !!before&&before===document.querySelector('.ticket-copy');
 }));
 await page.evaluate(()=>document.fonts.ready);
 const at=selector=>page.locator(selector),click=async selector=>at(selector).click();
 const back=at('[aria-controls=dashboard-weekly]'),stats=at('.md-stats'),fold=at('.nv-fold'),growth=at('.brief-heading>button');
 async function showStats(){
  if(await fold.getAttribute('aria-expanded')==='false')await fold.press('Enter');
  assert.equal(await fold.getAttribute('aria-expanded'),'true');
  assert(await stats.isVisible());
  assert(await growth.isVisible());
 }
 for(const width of [390,1250,320,801]){
  await page.setViewportSize({width,height:width>800?790:810});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await at('.brief-nav').isVisible(),width<=800);
  assert.equal(await at('#home .war-opening,#home .brief-event,#home .member-notices:visible').count(),0);
  if(process.env.PD_PREVIEW)await page.screenshot({path:process.env.PD_PREVIEW+'-home'+width+'.png'});
  assert.match(await at('.brief-ticket').innerText(),/Willow/);
  assert(await at('.md-event-desert').isVisible());
  assert(await at('.md-event-canyon').isVisible());
  assert.equal(await at('.home-boards .score-board:visible').count(),1);
  assert.match(await at('.md-score-vs').innerText(),/52,400,000/);
  assert.match(await at('.md-score-donations').innerText(),/23,650/);
  assert.doesNotMatch(await at('.md-summary').textContent(),/#\d|%|rank/i);
  assert.equal(await at('#dashboard-weekly .place,#home .brief-rank,#home .perf-toast:visible').count(),0);
  assert.equal(await root.count(),0);
  assert(await at('.brief-ticket').evaluate(n=>n.getBoundingClientRect().bottom<innerHeight-54));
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
  const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.md-stats *,.md-cards *,.nv-assignments *,.leader-tools *,.brief-nav *,header.top *')].filter(x=>x.clientWidth>0 && x.scrollWidth>x.clientWidth+2).map(x=>x.className));
  assert.deepEqual(overflow,[],lang);
  assert(await at('.nv-lineups').isVisible());
  assert(await at('.brief-ticket').isVisible());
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
 await click('[data-select-metric=donations]');
 assert.equal(await at('#weekly-donations .scores li').count(),5);
 assert(await at('#weekly-donations').isVisible());
 assert(!await at('#weekly-vs').isVisible());
 for(const key of ['vs','donations']){
  await click('.md-score-'+key);await at('#performance[data-section=weekly]').waitFor();
  assert.equal(await at('#performance .perf-scopes,#performance .md-section').count(),0);
  await click('.view-tabs [data-view=home]');
 }
 for(const [trigger,key] of [['.brief-ticket','trains'],['.nv-lineups','storms']]){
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
 await click('.brief-ticket');assert.equal(await at('.rail-days button[aria-pressed=true] bdi').innerText(),'12');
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
 await click('[data-select-metric=vs]');
 assert.match(await at('#weekly-vs .scores').innerText(),/75,000,000/);
 assert.doesNotMatch(await at('#dashboard-weekly').textContent(),/#\d|%|rank/i);
 state='notice';await page.reload();
 await at('#home .member-notices .notice-toggle').waitFor();
 assert.equal(await at('#home .notice-headline').textContent(),'New train schedule');
 await click('#home .member-notices .notice-toggle');
 assert.match(await at('#home .notice-story').innerText(),/Check the weekly schedule/);
 // A partial current week must not borrow last week's VS or hide real donations.
 state='sparse';await page.reload();
 await at('#nova-entry').waitFor({state:'hidden'});
 await at('.md-score-donations').filter({hasText:'2,000'}).waitFor();
 assert.equal(await at('.md-score-vs').count(),0);
 assert.match(await at('.md-summary .nv-missing').innerText(),/VS/);
 assert.match(await at('.md-summary .md-period span').innerText(),/Dec 7.*13/);
 assert.doesNotMatch(await at('.md-summary').textContent(),/52,400,000|23,650|#\d|%/);
 assert.equal(await at('#home .brief-event,#home .war-opening,#home .member-notices:visible').count(),0);
 assert.equal(await at('.md-summary .nv-trend').count(),0);
 assert.match(await at('#weekly-vs .scores').innerText(),/75,000,000/);
 if(process.env.PD_PREVIEW)await page.screenshot({path:process.env.PD_PREVIEW+'-sparse.png'});
 if(process.env.QA_PREVIEW){
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:process.env.QA_PREVIEW+'/sparse-390.png',animations:'disabled'});
  await page.setViewportSize({width:1440,height:950});
  await page.screenshot({path:process.env.QA_PREVIEW+'/sparse-1440.png',animations:'disabled'});
  await page.setViewportSize({width:390,height:844});
 }
 state='empty';await page.reload();await at('.brief-ticket').getByText('No published trains yet').waitFor();
 assert.equal(await at('.brief-rank').count(),0);
 assert.equal(await at('.md-summary').isVisible(),false);
 assert.equal(await at('#home .brief-event,#home .member-notices:visible').count(),0);
 assert.doesNotMatch(await at('.md-summary').textContent(),/52,400,000|23,650/);
 assert.equal(await at('.ticket-next').innerText(),'');
 state='failed';await page.reload();await at('.match-overview button').getByText('Try again').waitFor();
 state='paired';await click('.match-overview button');await at('.match-overview button').getByText('Juniper').waitFor();
 assert.deepEqual(errors,[]);console.log('Mobile navigation and summaries passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
