// Runs against static Pages output with only intercepted, in-memory requests.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('dist');
const week='2026-12-14',today='2026-12-17';
const playerName='Juniper Sky';
const people=['Aspen','Orion','Cedar','Juniper Sky','Quill','Harbor','Iris',playerName,'Solstice','Willow','Pine','Fern','Ember','Azure'];
const rows=people.map((name,i)=>({name,score:90400000-i*3012100,rank:i+1,ref:'ref'+i,mine:i===7,tag:'NvSP'}));
const weeks=Array.from({length:12},(_,i)=>({
 week:new Date(Date.parse(week)-i*7*86400000).toISOString().slice(0,10),
 vs:{score:rows[7].score-i*1130000+(i%3)*4200000},
 donations:{score:36600-i*300+(i%3)*700}
}));
// Paired member rows retain missing readings, an explicit zero and duplicate
// names without exposing any underlying player IDs or strategy fields.
function contributions(w){
 return rows.map(({name,mine,score},i)=>({name,mine,
  vs:mine?w.vs.score:i===rows.length-1?null:score,
  donations:mine?w.donations.score:i===0?null:i===1?0:43000-i*200}));
}
const storms=['canyon','desert'].map((mode,i)=>({mode,date:i?'2026-12-18':today,team:i?'B':'A',published:true,provisional:false,time:'18:00',
 signups:rows.map(r=>({name:r.name,mine:r.mine,seat:r.rank===8&&i?'sub':'starter'}))}));
const meteoriteStandings=['2026-12-16','2026-12-09'].flatMap(date=>[1,2].flatMap(round=>[
 ...rows.map((r,i)=>({...r,date,round,rank:round===1?r.rank:rows.length-i,board:'player',alliance:'Nova Sapphire',server:'1616',score:(3.7-i*.08+round*.07).toFixed(2)+'M'})),
 {date,round,board:'alliance',tag:'NvSP',server:'1616',name:'Nova Sapphire',rank:1,score:'23480123'}
]));
const profile={totalHeroPower:182345120,individualPower:342986551,kills:3478129,hqLevel:35,profession:'Engineer',professionLevel:91,giftLevel:27};
const latestBoss={kind:'boss',day:'2026-12-13',time:'02:00:00',scope:'39',top100:43,top50:20};
const shared={latestBoss,today,storms,profile,settings:{},trains:[],signups:[{kind:'desert',day:'2026-12-18',mine:true},{kind:'canyon',day:today,mine:true}]};
const performance={...shared,weeks,meteoriteStandings,reports:[
 ...weeks.flatMap((w,i)=>['39','64','87'].map((scope,j)=>({kind:'boss',scope,day:w.week,time:'18:00',source:'tool',
   rows:[{score:1523040802-i*4132211+j*3243221,rank:i+2,mine:true}]}))),
 ...weeks.map((w,i)=>({kind:'rampage',day:w.week,time:'21:00',scope:'event',series:'event',observed:Date.parse(w.week+'T23:00Z')/1000,
   rows:[{score:2508123400-i*3182441,rank:i+3,mine:true}]})),
 ...weeks.map(w=>({kind:'contributions',scope:'week',day:w.week,rows:contributions(w)})),
 ...['desert','canyon'].flatMap(kind=>['signup','alliance'].map(scope=>({kind,scope,day:scope==='signup'?today:'2026-12-11',rows})))
],trainLog:[{role:'vip',date:'2026-12-18',time:'06:00',upcoming:true,trainType:'rotation',name:playerName,mine:true},
 {role:'conductor',date:'2026-12-18',time:'06:00',upcoming:true,trainType:'rotation',name:'Cedar',mine:false},
 {role:'passenger',date:'2026-12-13',time:'06:00',carriage:3,upcoming:false,mine:true}]};
const home={week,vs:rows.slice(0,5).map(({name,score,mine})=>({name,score,mine})),donations:[],personal:{vs:weeks[0].vs,donations:weeks[0].donations},meteorite:[],storms,
 meteoriteStandings:meteoriteStandings.filter(r=>r.date==='2026-12-16'),
 // Legacy reads may lack a current-week partial flag. A past incomplete donation
 // must not suppress the completed VS result from the same calendar week.
 performance:{...shared,weeks:weeks.slice(0,5).map((w,i)=>i===2?{...w,donations:{score:11000,partial:true}}:w)}};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:1040},reducedMotion:'reduce',serviceWorkers:'block',colorScheme:'light'});
 const errors=[],logs=[],scripts=[];
 const at=s=>page.locator(s),click=s=>at(s).click(),preview=async name=>{
  if(process.env.PD_PREVIEW)await page.screenshot({path:path.join(process.env.PD_PREVIEW,name+'.png')});
 };
 page.setDefaultTimeout(4000);
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 await page.clock.setFixedTime(new Date('2026-12-17T07:18:00Z'));
 await page.routeWebSocket('**/*',socket=>{errors.push('Unexpected socket');return socket.close()});
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin==='https://passport.test'){
   if(req.isNavigationRequest())scripts.length=0;
   if(req.resourceType()==='script')scripts.push(url.pathname);
   const file=path.resolve(root,'.'+url.pathname);
   if(!file.startsWith(root+'/')||!fs.existsSync(file))return route.abort();
   if(file.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync(file,'utf8').replace(/@import[^;]*?url\([^)]*\);/g,'')});
   return route.fulfill({path:file});
  }
  if(url.hostname!=='dycbjythqwumyzseskfh.supabase.co'||req.method()!=='POST')return route.abort();
  const {action,view,portraitWeek}=req.postDataJSON();logs.push({action,view,portraitWeek});
  const json={
   login:{token:'a'.repeat(64),user:{id:'synthetic',username:'test',playerName},expiresAt:'2027-01-20T07:00:00Z'},
   'member-intake-get':{playerName,current:{...profile,updatedAt:'2026-12-16T01:00:00Z',squads:[]}},
   'member-leaderboards':view==='passport-events'?{performance}:{home},
   'member-win-win-get':{pair:{buddyName:'Pine',role:'Engineer'},matches:[]},
   'member-absence-list':{records:[]},'member-trains':portraitWeek?{week:portraitWeek,rows:[]}:[{week,rows:[{day:3,slot:2,playerKey:'p',currentName:'Cedar'}]}],
   'member-content':[]
  }[action];
  return json?route.fulfill({json}):route.abort();
 });
 let appDownloads=0;
 page.on('request',req=>{if(new URL(req.url()).pathname==='/intake.js')appDownloads++});
 await page.goto('https://passport.test/index.html?lang=en');
 await at('#submit').waitFor();
 assert.equal(appDownloads,0);
 assert.equal(await at('.md-profile').count(),0);
 await click('.md-theme');await preview('login-dark');await click('.md-theme');
 await at('[name=username]').fill('test');await at('[name=password]').fill('example1234');
 await click('#submit');
 await at('#nova-entry').waitFor({state:'hidden'});await at('.weekly-pulse .wp-mine').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 assert(!logs.some(r=>r.view==='passport-events'));
 assert.equal(appDownloads,1);
 assert(scripts.includes('/intake.js'));
 assert.deepEqual(scripts.filter((file,i)=>scripts.indexOf(file)!==i),[]);
 assert(!scripts.some(file=>['/member-events.js','/member-trains.js','/member-bosses.js'].includes(file)));
 assert.equal(await at('.nv-fold').getAttribute('aria-expanded'),'false');
 assert.equal(await at('.md-stats').isVisible(),false);
 await click('.nv-fold');
 assert(await at('.md-stats').isVisible());
 assert.match(await at('.md-stats').innerText(),/182,345,120/);
 await click('.nv-fold');
 assert.equal(await at('.wp-mine').innerText(),weeks[0].vs.score.toLocaleString('en'));
 assert.match(await at('.wp-when').innerText(),/Dec 14.*20/);
 assert.equal(await at('.wp-next').getAttribute('aria-disabled'),'true');
 assert.equal(await at('.wp-weeks [data-week="'+week+'"]').count(),0);
 assert.equal(await at('.wp-weeks [aria-pressed=true]').count(),0);
 assert.equal(await at('.wp-dot.score').count(),4);
 assert.equal(await at('.weekly-pulse .wp-median').isVisible(),false);
 await click('.wp-pick [data-kind=donations]');
 assert.equal(await at('.wp-mine').innerText(),'36,600');
 await click('.wp-prev');
 assert.equal(await at('.wp-mine').innerText(),weeks[1].donations.score.toLocaleString('en'));
 assert.equal(await at('.wp-dot.score').count(),3);
 assert.equal(await at('.wp-line path[stroke]').count(),1,'A missing week must break the trend');
 await click('.wp-weeks [data-week="'+weeks[2].week+'"]');
 assert.equal(await at('.wp-mine').innerText(),'—');
 await click('.wp-pick [data-kind=vs]');
 assert.equal(await at('.wp-mine').innerText(),weeks[2].vs.score.toLocaleString('en'));
 await click('.wp-weeks [data-week="'+weeks[1].week+'"]');
 assert.equal(await at('#home .brief-event,#home .war-opening,#home .member-notices:visible').count(),0);
 assert(await at('.nv-lineups').isVisible());
 assert(await at('.nv-schedule').isVisible());
 assert.equal(await at('#home .nv-growth,#home .nv-club').count(),0);
 assert(await at('.nv-storm-card').isVisible());
 assert.equal(await at('.nv-storm-card .be-note').innerText(),'Enlisted');
 assert.match(await at('.nv-storm-card .be-open').innerText(),/Team A · Starter/);
 assert(await at('.nv-boss-card').isVisible());
 assert.equal(await at('.nv-boss-card .be-total bdi').innerText(),'43');
 await click('.nv-boss-card .be-total');
 assert.equal(await at('.nv-boss-card').getAttribute('aria-expanded'),'true');
 assert.deepEqual(await at('.nv-boss-card .be-extra bdi').allTextContents(),[latestBoss.time,String(latestBoss.top50)]);
 await click('.nv-boss-card');
 assert.equal(await at('.nv-boss-card .be-extra').isVisible(),false);
 await click('.nv-storm-card [data-storm=desert]');
 assert.equal(await at('.nv-storm-card .be-note').innerText(),'Enlisted');
 assert.match(await at('.nv-storm-card .be-open').innerText(),/Sub/);
 const screen=async width=>{
  await page.setViewportSize({width,height:width<600?900:1040});
  await page.evaluate(()=>new Promise(resolve=>{window.scrollTo(0,0);requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))}));
 };
 const viewOnly=async selector=>{
  assert.equal(await at('[download],.md-export,.md-export-list').count(),0);
  assert.equal(await at(selector).isVisible(),true);
  await page.emulateMedia({media:'print'});
  assert.equal(await at(selector).isVisible(),false);
  await page.emulateMedia({media:'screen'});
 };
 page.on('download',()=>errors.push('Unexpected member download'));
 assert.equal(fs.existsSync(path.join(root,'member-report.js')),false);
 const fits=async label=>{
  const size=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  assert(size[0]<=size[1],label+' '+size.join(' / '));
 };
 for(const theme of ['light','dark']){
  if(theme==='dark')await click('.md-theme');
  for(const width of [1440,1060,820,390,320]){
   await screen(width);await preview('home-'+theme+'-'+width);await fits('home-'+theme+'-'+width);
  }
  await screen(1440);
 }
 const back=at('[aria-controls=dashboard-weekly]');
 assert.equal(await back.isVisible(),false);
 await click('.nv-lineups');
 assert.equal(await at('.signup-list .storm-mine').count(),2);
 await at('#dashboard-storms').scrollIntoViewIfNeeded();
 await click('.storm-choices [data-role=mine]');
 assert.equal(await at('.signup-list li').count(),2);
 await preview('lineups-dark');
 await click('.canyon .storm-link');
 await at('[data-kind=canyon][aria-pressed=true]').waitFor();
 await click('.view-tabs [data-view=home]');
 if(await at('#dashboard-storms').isVisible())await back.click();
 assert.equal(await back.isVisible(),false);
 assert.equal(await at('.weekly-pulse .md-switch,.weekly-pulse table,.weekly-pulse .md-teams').count(),0);
 await viewOnly('#home');
 assert.equal(await at('[aria-controls=dashboard-meteor],.md-event-meteorite').count(),0);
 await click('.weekly-pulse .wp-open');
 assert.equal(await at('.view-tabs [aria-pressed=true]').getAttribute('data-view'),'weekly');
 assert.equal(await at('[data-kind=meteorite],[data-kind=boss]').count(),0);
 const table=at('.nv-contributions');
 await table.locator('tbody tr.mine').waitFor();await preview('vs-dark');
 assert.equal(await at('.view-tabs [data-view=home]').innerText(),'Home');
 assert.equal(await at('#performance :is(select.nv-period,.nv-period select) option').count(),weeks.length);
 assert.equal(await at('#performance select.nv-period').inputValue(),weeks[1].week);
 await at('#performance select.nv-period').selectOption(week);
 const cells=async selector=>table.locator('tbody tr').filter({hasText:selector}).locator('td,th').allTextContents();
 assert.deepEqual(await cells('Aspen'),['Aspen','90,400,000','—']);
 assert.deepEqual(await cells('Orion'),['Orion','87,387,900','0']);
 assert.deepEqual(await cells('Azure'),['Azure','—','40,400']);
 const filter=at('#performance :is(input.nv-query,.nv-query input)');
 await filter.fill('Juniper');
 assert.equal(await table.locator('tbody tr').count(),2);
 const mine=table.locator('tbody tr.mine');
 assert.equal(await mine.locator('bdi').first().innerText(),playerName);
 assert.deepEqual((await mine.locator('td,th').allTextContents()).slice(1),
  [weeks[0].vs.score.toLocaleString('en'),'36,600']);
 await filter.fill('');
 assert.equal(await table.locator('tbody tr').count(),rows.length);
 await viewOnly('#performance');
 await click('.view-tabs [data-view=performance]');
 await at('[data-kind=canyon]').waitFor();
 assert.equal(await at('#performance [data-kind=donations],#performance [data-kind=vs]').count(),0);
 for(const kind of ['boss','rampage']){
  await click('[data-kind='+kind+']');await at('.mb-stats').waitFor();await preview(kind+'-dark');
  await screen(320);await fits(kind);await screen(1440);
 }
 await click('[data-kind=meteorite]');await at('.me-board').waitFor();await preview('meteorite-dark');
 await click('[data-kind=canyon]');await at('.me-board').waitFor();
 await click('.view-tabs [data-view=journey]');
 await at('#journey [data-topic=trains] button').filter({hasText:/passenger/i}).click();
 await at('.mt-stats [data-role=passenger][aria-pressed=true]').waitFor();
 assert.match(await at('.mt-results').innerText(),/Carriage.*3/i);
 await click('.mt-clear');
 assert.equal(await at('.mt-stats [data-role=passenger]').getAttribute('aria-pressed'),'false');
 await click('.view-tabs [data-view=trains]');await at('.mt-ticket').waitFor();await preview('trains-dark');
 await click('.mt-stats [data-role=passenger]');
 assert.match(await at('.mt-results').innerText(),/Carriage.*3/i);
 await click('.mt-links button');await at('.whole-week').waitFor();await preview('schedule-dark');
 assert.equal(await at('.whole-week h3').count(),7);
 await page.evaluate(()=>document.fonts.ready);
 assert(await at('.whole-week h3').first().evaluate(el=>getComputedStyle(el).color!==getComputedStyle(el.closest('.home-trains')).backgroundColor));
 await back.click();await click('.md-theme');
 await click('.nv-storm-card [data-storm=desert]');
 await click('.nv-storm-card .be-open');
 await at('[data-kind=desert][aria-pressed=true]').waitFor();
 await at('.me-board').waitFor();await preview('desert-light');
 await screen(390);await preview('desert-mobile');await fits('desert');
 await click('.view-tabs [data-view=home]');
 await screen(320);
 for(const lang of ['ar','de','id','es','fr','pt','vi','ko','zh-CN','zh-TW','en']){
  await click('.brief-menu');await page.selectOption('#language',lang);await click('.brief-menu');
  await fits('mobile '+lang);
  if(lang==='ar')await preview('home-ar');
 }
 await screen(1440);
 await at('#passport-search').fill('Meteorite');
 await at('.search-result').filter({hasText:'Meteorite'}).first().click();await at('.me-board').waitFor();
 await viewOnly('#performance');
 await click('.view-tabs [data-view=trains]');await at('.mt-ticket').waitFor();
 await viewOnly('#performance');
 await click('.mt-links a');
 await at('.passport-trains .train-mobile').waitFor();
 await viewOnly('.passport-trains');
 assert.equal(await at('.passport-trains canvas').count(),0);
 assert.equal(logs.filter(r=>r.action==='member-trains'&&!r.portraitWeek).length,1);
 assert.deepEqual(logs.filter(r=>r.portraitWeek).map(r=>r.portraitWeek),[week]);
 assert.equal(logs.filter(r=>r.view==='passport-events').length,1);
 for(const [hash,section,content] of [['#weekly','weekly','.nv-contributions'],['#events','performance','.me-board'],['#trains','trains','.mt-ticket']]){
  await page.goto('https://passport.test/index.html?lang=en'+hash);
  await at('#performance[data-section='+section+'] '+content).first().waitFor();
  assert.equal(await at('.view-tabs [aria-pressed=true]').getAttribute('data-view'),section);
  assert.equal(await at('[download],.md-export').count(),0);
 }
 for(const name of ['announcements','journey','alliance']){
  await page.goto('https://passport.test/index.html?lang=en#'+name);
  await at('#'+name).waitFor();
  assert.equal(await at('.view-tabs [aria-pressed=true]').getAttribute('data-view'),name);
  assert.equal(await at('#home').isVisible(),false);
  assert.equal(await at('[download],.md-export').count(),0);
  await fits('deep link '+name);
 }
 // A verified omission is distinct from an unavailable identity mapping.
 const mySeat=storms[0].signups.find(r=>r.mine);
 for(const [mine,label] of [[false,'Not Enlisted'],[null,'Lineup status unavailable']]){
  mySeat.mine=mine;
  await page.goto('https://passport.test/intake.html?lang=en');
  await at('.nv-storm-card .be-note').waitFor();
  assert.equal(await at('.nv-storm-card .be-copy strong').innerText(),label);
 }
 mySeat.mine=true;
 // Reopen Home before a lineup has been released. A draft is never a place.
 storms[0].provisional=true;
 const request=shared.signups.find(r=>r.kind==='canyon');
 request.mine=false;
 await page.goto('https://passport.test/intake.html?lang=en');
 await at('.nv-storm-card .be-note').waitFor();
 assert.equal(await at('.nv-storm-card .be-note').innerText(),'Request to battle');
 request.mine=true;
 await page.goto('https://passport.test/intake.html?lang=en');
 await at('.nv-storm-card .be-note').waitFor();
 assert.equal(await at('.nv-storm-card .be-note').innerText(),'Requested');
 assert.equal(await at('.nv-storm-card .be-copy strong').innerText(),'Lineup pending');
 await at('.nv-storm-card .be-open').press('Enter');
 await at('.me-board').waitFor();
 assert.equal(await at('.me [data-event-key=signup]').getAttribute('aria-pressed'),'true');
 assert.equal(await at('.me tr[data-me] .me-status').innerText(),'Requested');
 assert.doesNotMatch(await at('.me').innerText(),/Enlisted|Signed up|✓/);
 // Old Home responses can still include a personal result for an enabled event.
 const listed={kind:'meteorite',scope:'listed',day:'2026-12-16',rank:18,score:942520};
 home.performance.settings={meteorite:true};
 home.performance.results=[listed];
 performance.reports.push({kind:listed.kind,scope:listed.scope,day:listed.day,rank:1,total:53896230,
   rows:[{name:playerName,mine:true,rank:listed.rank,score:listed.score}]});
 await page.goto('https://passport.test/intake.html?lang=en');
 const reminder=at('#home .perf-toast button').first();
 await reminder.waitFor();
 assert.match(await reminder.innerText(),/#18 in NvSP · 942,520/);
 await reminder.click();
 await at('[data-event-key=listed][aria-pressed=true]').waitFor();
 assert.equal(await at('[data-event-key=listed] strong').innerText(),'You · #18 in NvSP · 942,520');
 assert.equal(await at('.me-board th.me-rank').innerText(),'NvSP rank');
 assert.deepEqual(errors,[]);console.log('Member Passport integration checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
