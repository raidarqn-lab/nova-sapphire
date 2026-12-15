// Run after node scripts/build-pages.js with Playwright installed.
// All data and requests are isolated, including member authentication.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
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
 if(req.method()==='POST'){
  const {action}=req.postDataJSON();
  let json={};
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
  }
  if(action==='member-trains')json=state==='empty'?[]:[{week:'2026-12-07',rows:[{day:5,slot:2,playerKey:'a',currentName:'Willow'}]}];
  if(action==='member-absence-list')json={records:[]};
  return r.fulfill({json});
 }
 return r.abort();
 });
 await page.clock.setFixedTime(new Date('2026-12-12T07:18:00Z'));
 await page.goto('https://passport.test/intake.html?lang=en');
 const root=page.locator('.meteor-results'),list=root.locator('li'),jumps=root.locator('.meteor-personal button');
 await page.locator('#nova-entry').waitFor({state:'hidden'});
 assert.equal(await root.count(),0);
 assert.equal(await page.locator('.home-storms').count(),0);
 assert(await page.evaluate(()=>{
  const before=document.querySelector('.ticket-copy'),event=document.querySelector('.event-copy');
  window.dispatchEvent(new Event('focus'));
  document.dispatchEvent(new Event('visibilitychange'));
  return !!before&&!!event&&before===document.querySelector('.ticket-copy')&&event===document.querySelector('.event-copy');
 }));
 await page.evaluate(()=>document.fonts.ready);
 const at=selector=>page.locator(selector),click=async selector=>at(selector).click();
 for(const width of [390,1250,320,801]){
  await page.setViewportSize({width,height:width>800?790:810});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await at('.brief-nav').isVisible(),width<=800);
  assert.match(await at('.war-opening').innerText(),/URGENT/);
  assert.equal(await at('.war-opening').getAttribute('href'),'./war-planning-lead.html?lang=en');
  if(process.env.PD_PREVIEW)await page.screenshot({path:process.env.PD_PREVIEW+'-home'+width+'.png'});
  assert.match(await at('.brief-ticket').innerText(),/Willow/);
  assert.match(await at('.brief-event').innerText(),/Team A · 20:00/);
  assert.equal(await at('.brief-event').getAttribute('data-mode'),'desert');
  assert.equal(await at('.home-boards .score-board:visible').count(),1);
  assert.match(await at('.brief-tiles').innerText(),/#12/);
  const duel=at('.brief-tiles img.duel-badge');
  assert(await duel.isVisible());
  await duel.evaluate(img=>img.decode());
  assert.equal(await duel.getAttribute('alt'),'');
  assert.match(await at('.brief-meteor').innerText(),/#34/);
  assert((await at('.board-switch').boundingBox()).y<480);
  assert(await at('.home-boards').evaluate(n=>n.getBoundingClientRect().bottom<innerHeight-54));
  assert.equal(await at('#home>section:visible').count(),1);
 }
 await page.setViewportSize({width:320,height:800});
 for(const lang of ['fr','vi','zh-CN','ko','de','es','pt','id','ar','zh-TW','en']){
  if(!await at('#language').isVisible())await click('.brief-menu');
  await page.selectOption('#language',lang);
  assert.equal(await at(".war-opening").getAttribute("href"),"./war-planning-lead.html?lang="+lang);
  if(await at('#language').isVisible())await click('.brief-menu');
  const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.brief *,.brief-side *,.leader-tools *,.brief-nav *,header.top *')].filter(x=>x.clientWidth>0 && x.scrollWidth>x.clientWidth+2).map(x=>x.className));
  assert.deepEqual(overflow,[],lang);
  assert.equal(await at('.board-switch [aria-pressed=true]').count(),1);
 }
 await click('.brief-event');
 assert(await at('.home-storms').isVisible());
 assert.match(await at('.brief-event').innerText(),/This week’s lineups/);
 assert.equal(await at('.home-storms h2').innerText(),'This week’s lineups');
 assert.deepEqual(await at('.signup-list li bdi').allTextContents(),['Moon','Star']);
 assert.deepEqual(await at('.storm-badge').allTextContents(),['Starter','Sub']);
 assert.equal(await at('.canyon .storm-end').innerText(),'Lineup pending');
 await at('.storm-search').fill('star');
 assert.deepEqual(await at('.signup-list li bdi').allTextContents(),['Star']);
 await click('[aria-controls=dashboard-weekly]');
 await click('[data-select-metric=donations]');
 assert.equal(await at('#weekly-donations .scores li').count(),5);
 assert(await at('#weekly-donations').isVisible());
 assert(!await at('#weekly-vs').isVisible());
 await click('.brief-tiles button:first-child');
 assert(await at('#weekly-vs').isVisible());
 await click('.brief-tiles button:nth-child(2)');
 assert(await at('#weekly-donations').isVisible());
 for(const key of ['meteor','trains','storms','weekly']){
  await click('[aria-controls=dashboard-'+key+']');
  assert(await at('#dashboard-'+key).isVisible());
  if(key==='meteor'){
   assert(await root.isVisible());
   assert.equal(await list.count(),100);
   assert.equal(await jumps.count(),2);
  }
  assert.equal(await at('#home>section:visible').count(),1);
 }
 await click('.match-overview button');await at('#buddy').waitFor();await click('.view-tabs [data-view=home]');
 await click('.brief-nav button:first-child');
 await click('.home-matches summary');await at('.match-list input').fill('Juniper');
 assert.equal(await at('.match-list tbody tr').count(),1);
 await click('.home-matches summary');
 await click('.brief-ticket');assert.equal(await at('.rail-days button[aria-pressed=true] bdi').innerText(),'12');
 await click('.brief-nav button:first-child');
 await click('.brief-meteor');assert.equal(await root.locator('.meteor-mine .place').innerText(),'#34');
 await click('.brief-nav button:nth-child(2)');assert(await at('.home-storms').evaluate(x=>document.activeElement===x));
 await click('.brief-nav button:nth-child(4)');await at('#details').waitFor();await click('.view-tabs [data-view=home]');
 await click('.brief-heading button');await at('#journal').waitFor();
 await click('.view-tabs [data-view=home]');
 await click('.brief-nav button:last-child');await at('#passport-search').waitFor();
 await click('.brief-menu');
 await click('.brief-tiles button:first-child');assert.match(await at('[data-metric=vs] .weekly-mine').innerText(),/52,400,000/);
 state='empty';await page.reload();await at('.brief-ticket').getByText('No published trains yet').waitFor();
 assert.equal(await at('.brief-rank').count(),0);
 await at('.brief-event').getByText('Next event pending').waitFor();
 assert.equal(await at('.ticket-next').innerText(),'');
 state='failed';await page.reload();await at('.match-overview button').getByText('Try again').waitFor();
 state='paired';await click('.match-overview button');await at('.match-overview button').getByText('Juniper').waitFor();
 assert.deepEqual(errors,[]);console.log('Mobile navigation and summaries passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
