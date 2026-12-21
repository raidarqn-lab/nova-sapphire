// Run after scripts/build-pages.js. Set QA_PREVIEW to capture both themes.
// This fixture is a returning member with readable announcements, never a real session.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve('dist');
const today='2026-12-17',week='2026-12-14',playerName='Juniper Sky';
const profile={name:playerName,totalHeroPower:182345120,individualPower:342986551,kills:3478129,
 hqLevel:35,profession:'Engineer',professionLevel:91,giftLevel:27};
const rows=['Aspen','Orion','Quill',playerName,'Harbor','Iris'].map((name,index)=>({
 name,score:90500000-index*3100000,rank:index+1,ref:'ref'+index,mine:name===playerName,tag:'NvSP'
}));
const weeks=[9950000,81200000,87900000,85700000,72100000,83400000,76300000].map((score,index)=>({
 week:new Date(Date.parse(week)-index*7*86400000).toISOString().slice(0,10),
 vs:{score,rank:index+3,total:3746829934-index*200057,count:98,partial:index===0},
 donations:{score:36600-index*300,rank:index+9,total:2134930-index*2000,count:97,partial:index===0},
 opponent:{tag:index%2?'SOL':'HALO',server:1617,total:3234004123+index*127000000,count:96,partial:index===0}
}));
// Only this linked member's private response carries daily values. The
// rejected legacy payload below deliberately has different amounts.
const readings=(monday,amounts)=>amounts.map((score,i)=>({
 day:new Date(Date.parse(monday)+i*86400000).toISOString().slice(0,10),score,max:i<4?12000000:null
}));
const progress={
 weeks:weeks.slice(1).map((w,i)=>({
  week:w.week,mode:i===0?'hold':i===1?'win':null,
  vs:{score:w.vs.score,median:[74300000,77100000,68800000,75200000,68400000,73100000][i],count:92,total:7030000000-i*38000000},
  donations:{score:w.donations.score,median:28100+i*330,count:96,total:3059000-i*15000},
  hold:i===0?{days:readings(w.week,[11100000,10300000,11700000,9900000,20400000,17800000])}:null
 })),
 hold:{week,days:readings(week,[null,0,4350000,5600000])},
 squads:{hq:35,score:22000000,median:20120000,count:39},
 growth:{days:30,count:75,before:18700000,after:20600000}
};
const storms=['canyon','desert'].map((mode,i)=>({mode,date:i?'2026-12-18':today,team:i?'B':'A',
 published:true,provisional:false,time:'18:00',signups:rows.map(r=>({...r,seat:r.mine&&i?'sub':'starter'}))}));
// Older payloads contain private daily scores, standings and strategy fields.
// They must never produce member-facing controls, alerts or hidden disclosures.
const latestBoss={kind:'boss',day:'2026-12-13',time:'02:00:00',scope:'39',top100:43,top50:20};
const shared={latestBoss,profile,today,storms,settings:{vs:true,donations:true,topVS:true,topDonations:true},trains:[],signups:[],
 hold:{firstDay:'2026-12-15',day:'2026-12-16',cap:7654321,firstScore:12345678,score:23456789},
 results:[{kind:'donations',day:today,scope:'day',rank:1,score:43327}]};
const currentRows=rows.map(r=>r.mine?{...r,score:weeks[0].vs.score,rank:3}:
 r.rank===3?{...r,rank:4}:r).sort((a,b)=>a.rank-b.rank);
const donations=currentRows.map((r,i)=>({...r,score:r.mine?36600:42000-i*2000}));
// The latest full table must reconcile to the same aggregate shown on Home.
const peers=Array.from({length:90},(_,i)=>({name:'Scout '+(i+1),ref:'s'+i,mine:false}));
const fullVS=[...rows,...peers.slice(0,86).map((r,i)=>({...r,score:74300000+(39.5-i)*200000}))];
const fullDonations=[...donations.map(r=>({...r,score:r.score-300})),
 ...peers.map((r,i)=>({...r,score:28100+(41.5-i)*200}))];
const latest=progress.weeks[0];
for(const [metric,entries] of [[latest.vs,fullVS],[latest.donations,fullDonations]]){
 const scores=entries.map(e=>e.score).sort((a,b)=>a-b);
 assert.equal(scores.length,metric.count);
 assert.equal((scores[scores.length/2-1]+scores[scores.length/2])/2,metric.median);
 metric.total=scores.reduce((sum,n)=>sum+n,0);
}
const duel=latest.hold.days.map(({day},i)=>({day,alliance:1050000000+i*50000000,opponent:1125000000}));
latest.matchup={tag:'RID',server:1631,days:duel,
 alliance:duel.reduce((sum,d)=>sum+d.alliance,0),opponent:duel.reduce((sum,d)=>sum+d.opponent,0)};
const home={week,vs:currentRows.slice(0,5),donations:donations.slice(0,5),
 personal:{vs:weeks[0].vs,donations:weeks[0].donations},meteorite:[],storms,meteoriteStandings:[],
 performance:{...shared,weeks}};
const reports=[
 {kind:'vs',scope:'week',day:week,rows:currentRows,strategy:{mode:'hold',target:6543210,cap:7654321}},
 {kind:'donations',scope:'week',day:week,rows:[...donations].reverse()},
 {kind:'vs',scope:'week',day:weeks[1].week,rows:fullVS},
 {kind:'donations',scope:'week',day:weeks[1].week,rows:fullDonations},
 {kind:'canyon',scope:'alliance',day:'2026-12-03',time:'18:00',team:'A',won:true,
  rows:[{name:'Aspen',score:1234056},{name:playerName,mine:true,score:608102}]},
 {kind:'canyon',scope:'alliance',day:'2026-12-10',time:'18:00',team:'A',won:false,
  rows:[{name:playerName,mine:true,score:578512}]},
 ...['39','64','87'].flatMap((scope,i)=>[16,9].map(day=>({
  kind:'boss',scope,day:'2026-12-'+String(day).padStart(2,'0'),time:'18:00',source:'tool',
  rows:[{score:1503204278+3231000*i-day*12000,rank:3+i,mine:true}]
 }))),
 ...[203,278,192,178].map((value,i)=>({kind:'vs',scope:'day',day:'2026-12-'+(17-i),
  rows:currentRows.map(r=>({...r,score:r.name==='Aspen'?value*100000:Math.round(r.score*value/851)}))})),
 {kind:'vs',scope:'day',day:'2026-12-10',rows:rows.map(r=>({...r,score:r.score/5}))},
 {kind:'donations',scope:'day',day:today,rows:[{name:'DayOnly',score:43327,rank:1,mine:true}]}
];
const performance={...shared,weeks,reports,trainLog:[],meteoriteStandings:[]};
const season=[{season:5,date:'2026-12-11',scores:{mutualAssistance:1825,conquest:34810,defeat:0,cleanUp:975}}];
const posts=['Please check your shields before reset.','Check your team and arrival time for Desert Storm.','The train schedule has been posted.']
 .map((text,i)=>({ref:String(i+1),name:i?'Moss':'Lark',sent:Date.UTC(2026,11,16,19-i),text,
  labels:i?['CS/DS']:[],pinned:false,photos:0}));

// At Monday reset, only two of the six completed weeks have readings.
// The private projection is independent of the old leader and Meteorite arrays.
function mondayHome(onlyProgress){
 const completed=weeks.slice(0,6).map(({week},i)=>({
  week,mode:i===0?'hold':i===1?'win':null,
  vs:i===0?{score:81200000,median:74300000,count:92,total:6834700000}:
    i===1?{score:87900000,median:77100000,count:93,total:7085000000}:null,
  donations:i<2?{score:36300-i*300,median:28100+i*330,count:96,total:2693800-i*20000}:null,
  hold:i===0?{days:readings(week,[11100000,10300000,11700000,9900000,20400000,17800000])}:null,
  matchup:null
 }));
 const personal=completed.slice(0,2).map(({week,vs,donations})=>({
  week,vs:{score:vs.score,partial:false},donations:{score:donations.score,partial:false}
 }));
 personal.unshift({week:'2026-12-21',vs:{score:1423000,partial:true},donations:{score:0,partial:true}});
 const progress={weeks:completed,hold:null,growth:null,squads:null};
 if(onlyProgress)return {home:{performance:{today:'2026-12-21',progress}}};
 return {home:{week:'2026-12-14',performance:{today:'2026-12-21',trains:[],storms:[],signups:[],weeks:personal,progress}}};
}

async function checkMonday(page,views,slowTrain){
 const pulse=page.locator('#home .weekly-pulse'),again=page.locator('#home .nv-retry');
 if(slowTrain){
  await again.waitFor();
  assert.equal(await pulse.locator('.wp-card').count(),0);
  assert.equal(await pulse.isVisible(),true,'Keep the column for recovery');
  // The unrelated timetable has not replied. One retry should suffice.
  try{await again.press('Enter')}finally{slowTrain.resolve()}
 }
 await pulse.locator('.wp-line').waitFor();
 assert.equal(await again.count(),0);
 assert.match(await pulse.locator('.wp-when').innerText(),/Dec 21.*27/);
 assert.equal(await pulse.locator('.wp-mine').innerText(),slowTrain?'—':'1,423,000');
 assert.equal(await pulse.locator('.wp-current span').isVisible(),!!slowTrain);
 assert.equal(await pulse.locator('.wp-median').isVisible(),false);
 assert.equal(await pulse.locator('.wp-hold .wp-col').count(),0);
 await pulse.locator('.wp-pick [data-kind=donations]').press('Enter');
 assert.equal(await pulse.locator('.wp-mine').innerText(),slowTrain?'—':'0');
 await pulse.locator('.wp-prev').press('Enter');
 assert.equal(await pulse.locator('.wp-pick [data-kind=donations]').getAttribute('aria-pressed'),'true');
 await pulse.locator('.wp-pick [data-kind=vs]').press('Enter');
 assert.equal(await pulse.locator('.wp-mine').innerText(),'81,200,000');
 assert.equal(await pulse.locator('.wp-median').innerText(),'74,300,000');
 const dates=pulse.locator('.wp-weeks button');
 assert.deepEqual(await dates.evaluateAll(buttons=>buttons.map(b=>b.dataset.week)),['2026-12-07','2026-12-14']);
 assert.equal(await dates.last().getAttribute('aria-pressed'),'true');
 assert.match(await dates.last().innerText(),/Hold/);
 assert.match(await dates.first().innerText(),/Win/);
 for(const kind of ['score','median']){
  const points=pulse.locator('.wp-line .wp-dot.'+kind);
  const x=await points.evaluateAll(nodes=>nodes.map(n=>parseFloat(n.style.left)));
  assert(x.length===2&&x[0]<15&&x[1]>85,'Two real weeks should span the chart');
 }
 assert.equal(await pulse.locator('.wp-hold .wp-col').count(),6);
 assert.equal(await pulse.locator('.wp-hold .wp-bar').count(),6);
 assert.equal(await pulse.locator('.wp-hold .wp-cap').count(),4);
 await dates.first().press('Enter');
 assert.equal(await pulse.locator('.wp-mine').innerText(),'87,900,000');
 assert.equal(await pulse.locator('.wp-hold:visible').count(),0);
 await dates.last().press('Enter');
 assert.equal(await pulse.locator('.wp-hold .wp-col:visible').count(),6);
 assert.deepEqual(views,Array(slowTrain?3:1).fill('passport-home'));
 await weeklyOnly(page);
}

function response({action,view,kind},linked){
 switch(action){
  case 'member-intake-get':return {playerName,
   current:{...profile,updatedAt:'2026-12-16T01:00:00Z',squads:[{type:'Tank',power:22000000}]},
   history:[15000000,null,19000000,22000000].map((power,i)=>({
    revision:i+1,savedAt:'2026-12-'+(13+i)+'T01:00:00Z',
    data:{...profile,squads:power==null?[]:[{type:'Tank',power}]}
   }))
  };
  case 'member-leaderboards':{
   const access=data=>linked?{...data,progress}:data;
   return view==='passport-events'?{performance:access(linked?{...performance,season}:performance)}:
    view==='passport-home'?{home:{...home,performance:access(home.performance)}}:undefined;
  }
  case 'member-content':return kind==='nvsp-announcements'?
   {allowed:true,canManage:false,total:posts.length,labels:['CS/DS'],pins:[],posts,more:false}:[];
  case 'member-win-win-get':return {pair:{buddyName:'Pine',role:'Engineer'},matches:[]};
  case 'member-absence-list':return {records:[]};
  case 'member-trains':return [{week,rows:[{day:3,slot:2,playerKey:'p',currentName:'Cedar'}]}];
 }
}

async function weeklyOnly(page){
 const scope=page.locator('#home .perf-toast,#performance[data-section=weekly]');
 const html=loc=>loc.evaluateAll(nodes=>nodes.map(n=>n.outerHTML).join(' '));
 const markup=await html(page.locator('#home,#performance[data-section=weekly]'));
 assert.doesNotMatch(markup,/HALO|\bSOL\b|DayOnly|3,?234,?004,?123|3,?746,?829,?934|2,?134,?930|20,?300,?000|43,?327|7,?654,?321|6,?543,?210|12,?345,?678|23,?456,?789/i);
 assert.doesNotMatch(await html(scope),/11,?100,?000|12,?000,?000|74,?300,?000|28,?100|\bmedian\b|wp-hold/i);
 const text=(await scope.allTextContents()).join(' ');
 assert.doesNotMatch(text,/\b(?:daily|rank(?:ings?)?|opponent|hold|strategy|over|under|cap|status|movement|target|average)\b|#\d|your share|personal best|previous week|your progress|great work|(?:^|\s)[+−-]\d|%/i);
 assert.equal(await scope.locator('.nv-ring,.nv-pair-bars,.perf-chart,.perf-scopes,.perf-stats,.md-track,.brief-rank,.perf-plan,.perf-status,.perf-change,.perf-rank-change').count(),0);
 assert.equal(await page.locator('#performance[data-section=weekly] .nv-trend,#dashboard-weekly .nv-trend').count(),0);
 assert.equal(await page.locator('#home .perf-toast:visible').count(),0);
}

async function run(browser,width,theme,{handoff=false,monday=false,retry=false}={}){
 const label=theme+'-'+width;
 const token=(handoff?'lm_':'')+'a'.repeat(64);
 const context=await browser.newContext({viewport:{width,height:width===390?844:1000},hasTouch:width===390,
  serviceWorkers:'block',colorScheme:theme,reducedMotion:'reduce',timezoneId:'America/Toronto'});
 const errors=[],views=[];
 const slowTrain=retry?Promise.withResolvers():null;
 let trainReads=0;
 await context.routeWebSocket('**/*',socket=>{errors.push('Unexpected socket');return socket.close()});
 await context.route('**/*',route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin==='https://passport.test'){
   const file=path.resolve(root,'.'+url.pathname);
   if(file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file});
  }
  if(url.href==='https://portal.join1616.com/member-guides.json'){
   return route.fulfill({path:path.join(__dirname,'member-guides.fixture.json')});
  }
  if(['fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname))return route.abort();
  if(url.origin==='https://dycbjythqwumyzseskfh.supabase.co'&&req.method()==='POST'){
   if(url.pathname==='/rest/v1/rpc/published_member_rule_settings')return route.fulfill({json:{cooldownDays:7}});
   if(url.pathname==='/rest/v1/rpc/published_alliance_rules'){
    const languages=Object.keys(require('./member-guides.fixture.json').translations);
    const translations=Object.fromEntries(languages.map(lang=>[lang,{introduction:'Alliance overview',guidelines:'Be kind.'}]));
    return route.fulfill({json:{alliance:'NvSP',published:{translations}}});
   }
   const body=req.postDataJSON();
   if(req.headers()['x-nova-session']!=='Bearer '+token)errors.push('Session missing on '+body.action);
   if(body.action==='member-leaderboards')views.push(body.view);
   if(body.action==='member-trains'&&slowTrain){
    trainReads++;
    return slowTrain.promise.then(()=>route.fulfill({json:[]}));
   }
   if(monday&&body.action==='member-leaderboards'&&body.view==='passport-home'){
    if(retry&&views.length<=2)return route.fulfill({status:503,json:{error:'Unavailable'}});
    // In this fixture the service has already verified the viewer's identity.
    return route.fulfill({json:mondayHome(retry)});
   }
   const json=response(body,!handoff);
   if(json!==undefined)return route.fulfill({json});
   errors.push('Unexpected action '+body.action+' '+body.view);
  }
  errors.push('Blocked '+url.origin+url.pathname);
  return route.abort();
 });
 const page=await context.newPage(),at=selector=>page.locator(selector);
 page.setDefaultTimeout(5000);
 page.on('pageerror',error=>errors.push(error.message));
 await page.clock.setFixedTime(new Date(monday?'2026-12-21T09:45:00Z':'2026-12-17T07:18:00Z'));
 await page.addInitScript(value=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:value})),token);
 const ready=()=>page.evaluate(async()=>{
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  return Math.round(window.performance.now());
 });
 const check=async view=>{
  assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,label+' '+view);
  if(process.env.QA_PREVIEW){
   const file=path.join(process.env.QA_PREVIEW,view+'-'+label);
   // Keep the pointer off navigation so hover cannot mask the selected page.
   await page.mouse.move(width-1,1);
   await ready();
   if(width===390)await page.waitForTimeout(220); // let the native tap highlight fade
   await page.screenshot({path:file+'.png'});
   await page.screenshot({path:file+'-full.png',fullPage:true});
  }
 };
 try{
  await page.goto('https://passport.test/index.html?lang=en');
  await at('#nova-entry').waitFor({state:'hidden'});
  if(monday){
   await checkMonday(page,views,slowTrain);
   if(retry)assert.equal(trainReads,1,'A graph retry must not reload the timetable');
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await check('monday');
   if(process.env.QA_PREVIEW){
    await at('#home .weekly-pulse').evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));
    await ready();
    await page.screenshot({path:path.join(process.env.QA_PREVIEW,'monday-progress-'+label+'.png')});
   }
   console.log(label,'Monday graph passed',retry?'after retry':'on first read');
   return;
  }
  const pulse=at('#home .weekly-pulse');
  await pulse.locator('.wp-mine').waitFor();
  await at('.nv-news .nv-announce').first().waitFor();
  const homeMs=await ready();
  assert.equal(await at('html').getAttribute('data-theme'),theme);
  assert.deepEqual(views,['passport-home']);
  const activate=item=>width===390?item.tap():item.press('Enter');
  const pick=kind=>pulse.locator('.wp-pick [data-kind='+kind+']');
  const date=i=>pulse.locator('.wp-weeks [data-week="'+weeks[i].week+'"]');
  const hold=pulse.locator('.wp-card>.wp-hold');
  const previous=pulse.locator('.wp-prev'),next=pulse.locator('.wp-next');
  const report=pulse.locator('.wp-open');
  assert.equal(await pulse.locator('.wp-mine').innerText(),'9,950,000');
  assert.match(await pulse.locator('.wp-when').innerText(),/Dec 14.*20/);
  assert.equal(await next.getAttribute('aria-disabled'),'true');
  assert.equal(await pulse.locator('.wp-weeks [aria-pressed=true]').count(),0);
  assert.equal(await at('#home .alliance-chat,#home .member-notices,#home .brief-event,#home .war-opening,.home-boards .score-board').count(),0);
  assert.equal(await at('.md-stats').isVisible(),false);
  assert(await at('.nv-today').isVisible());
  assert.equal(await at('#home .nv-growth,#home .nv-club').count(),0);
  assert(await at('.nv-storm-card').isVisible());
  assert(await at('.nv-boss-card').isVisible());
  assert.match(await at('.nv-storm-card').innerText(),/Team A/);
  const boss=at('.nv-boss-card');
  assert.match(await boss.innerText(),/Code Boss 39/i);
  assert.equal(await boss.locator('.be-total bdi').innerText(),'43');
  assert.equal(await boss.getAttribute('aria-expanded'),'false');
  await activate(boss);
  assert.equal(await boss.getAttribute('aria-expanded'),'true');
  assert.deepEqual(await boss.locator('.be-extra bdi').allTextContents(),[latestBoss.time,String(latestBoss.top50)]);
  await activate(boss);
  assert.equal(await boss.locator('.be-extra').isVisible(),false);
  await weeklyOnly(page);
  if(handoff){
   // A leadership handoff and old server data must never fabricate medians,
   // daily scores or limits from raw reports and strategy fields.
   assert.equal(await pulse.locator('.wp-median:visible,.wp-count:visible,.wp-col').count(),0);
   assert.doesNotMatch(await pulse.innerText(),/hold|cap|median|daily|rank|#\d|%/i);
   await activate(report);
   await at('#performance[data-section=weekly] .nv-contributions tbody tr.mine').waitFor();
   await weeklyOnly(page);
   assert.deepEqual(errors,[]);
   return;
  }
  assert.equal(await hold.locator('.wp-col').count(),6);
  await activate(previous);
  assert.equal(await pulse.locator('.wp-mine').innerText(),'81,200,000');
  assert.equal(await pulse.locator('.wp-median').innerText(),'74,300,000');
  assert.match(await pulse.locator('.wp-count').innerText(),/92/);
  assert.match(await pulse.locator('.wp-when').innerText(),/Dec 7.*13/);
  assert.equal(await pulse.locator('.wp-line .wp-dot.score').count(),6);
  assert.equal(await pulse.locator('.wp-line .wp-dot.median').count(),6);
  assert.equal(await pulse.locator('.waiting,.play').count(),0,'Reduced motion must show finished charts');
  assert.equal(await date(1).getAttribute('aria-pressed'),'true');
  const columns=hold.locator('.wp-col');
  assert.equal(await hold.locator('.wp-toggle').getAttribute('aria-expanded'),'true');
  assert.equal(await columns.count(),6);
  assert.equal(await hold.locator('.wp-bar').count(),6);
  assert.equal(await hold.locator('.wp-cap').count(),4);
  assert.equal(await pulse.locator('.wp-current').isVisible(),false);
  await check('review');
  if(width===390&&process.env.QA_PREVIEW){
   await pulse.evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));
   await ready();
   await page.screenshot({path:path.join(process.env.QA_PREVIEW,'progress-'+label+'.png')});
  }
  await activate(columns.first());
  assert.match(await hold.locator('.wp-reading').innerText(),/11,100,000.*12,000,000/);
  await activate(columns.last());
  assert.match(await hold.locator('.wp-reading').innerText(),/17,800,000.*No cap/);
  await hold.locator('.wp-toggle').press('Space');
  assert.equal(await columns.first().isVisible(),false);
  await activate(next);
  await activate(pick('donations'));
  assert.equal(await pulse.locator('.wp-mine').innerText(),'36,600');
  assert.equal(await hold.locator('.wp-col').count(),0);
  await activate(pick('vs'));
  assert.equal(await pulse.locator('.wp-mine').innerText(),'9,950,000');
  const partial=hold.locator('.wp-col');
  assert.equal(await partial.first().locator('.wp-bar').count(),0,'Missing is not zero');
  assert.match(await partial.first().getAttribute('aria-label'),/—/);
  assert.match(await partial.nth(1).getAttribute('aria-label'),/ 0 /);
  assert.equal(await partial.nth(1).locator('.wp-bar').count(),1);
  await activate(date(2));
  assert.equal(await pulse.locator('.wp-mine').innerText(),'87,900,000');
  assert.equal(await pulse.locator('.wp-median').innerText(),'77,100,000');
  assert.equal(await hold.isVisible(),false);
  await activate(pick('donations'));
  assert.equal(await pick('donations').getAttribute('aria-pressed'),'true');
  assert.equal(await date(2).getAttribute('aria-pressed'),'true');
  assert.equal(await pulse.locator('.wp-mine').innerText(),'36,000');
  assert.equal(await pulse.locator('.wp-median').innerText(),'28,430');
  assert.match(await pulse.locator('.wp-count').innerText(),/96/);
  await activate(date(1));
  assert.equal(await pulse.locator('.wp-mine').innerText(),'36,300');
  assert.equal(await hold.isVisible(),false);
  await activate(pick('vs'));
  assert.equal(await hold.locator('.wp-toggle').getAttribute('aria-expanded'),'false');
  await weeklyOnly(page);
  assert.deepEqual(views,['passport-home'],'Metric and period switches must be local');
  const start=await page.evaluate(()=>window.performance.now());
  await activate(report);
  const table=at('#performance[data-section=weekly] .nv-contributions');
  const mine=table.locator('tbody tr.mine');
  await mine.waitFor();
  const weeklyMs=Math.round(await ready()-start);
  assert.deepEqual(views,['passport-home','passport-events']);
  assert.equal(await table.locator('thead th').count(),3);
  assert.equal(await table.locator('tbody tr').count(),fullDonations.length);
  assert.equal(await mine.locator('bdi').first().innerText(),playerName);
  const amounts=async()=>(await mine.locator('td,th').allTextContents()).slice(1);
  assert.deepEqual(await amounts(),['81,200,000','36,300']);
  await weeklyOnly(page);
  await check('weekly');
  const period=at('#performance select.nv-period');
  const query=at('#performance input.nv-query');
  assert.equal(await period.locator('option').count(),2);
  assert.equal(await period.inputValue(),weeks[1].week);
  await period.selectOption(week);
  assert.deepEqual(await amounts(),['9,950,000','36,600']);
  const sorted=table.locator('thead [aria-sort]');
  assert.equal(await sorted.locator('button').getAttribute('data-kind'),'vs');
  await table.locator('[data-kind=donations]').press('Enter');
  assert.equal(await sorted.locator('button').getAttribute('data-kind'),'donations');
  assert.equal(await sorted.getAttribute('aria-sort'),'descending');
  await table.locator('[data-kind=donations]').press('Space');
  assert.equal(await sorted.getAttribute('aria-sort'),'ascending');
  await query.fill('juniper');
  assert.equal(await table.locator('tbody tr').count(),1);
  await table.locator('.nv-clear').click();
  assert.equal(await sorted.locator('button').getAttribute('data-kind'),'vs');
  assert.equal(await query.inputValue(),'');
  await query.fill('DayOnly');
  assert.equal(await table.locator('tbody tr').count(),0);
  await table.locator('.nv-jump').click();
  assert.equal(await mine.evaluate(n=>n===document.activeElement),true);
  await period.selectOption(weeks[1].week);
  assert.equal(await period.inputValue(),weeks[1].week);
  assert.deepEqual(await amounts(),['81,200,000','36,300']);
  await weeklyOnly(page);
  await at('.view-tabs [data-view=home]').click();
  const fold=at('.nv-fold'),stats=at('#nv-stats');
  assert.equal(await stats.isVisible(),false);
  await fold.press('Enter');
  assert(await stats.isVisible());
  assert.match(await stats.innerText(),/182,345,120/);
  assert.equal(await fold.getAttribute('aria-expanded'),'true');
  await fold.press('Space');
  assert.equal(await stats.isVisible(),false);
  assert.equal(await hold.locator('.wp-toggle').getAttribute('aria-expanded'),'false');
  await activate(pick('donations'));
  await activate(report);
  await mine.waitFor();
  assert.equal(await sorted.locator('button').getAttribute('data-kind'),'donations');
  assert.equal(await period.inputValue(),weeks[1].week);
  await weeklyOnly(page);
  const menu=at('.brief-menu');
  if(width===390){
   await menu.tap();
   await at('#nv-nav [data-view=weekly]').waitFor();
   await page.keyboard.press('Escape');
   assert.equal(await menu.getAttribute('aria-expanded'),'false');
   assert.equal(await menu.evaluate(e=>e===document.activeElement),true);
  }
  const view=async name=>{
   if(width===390)await menu.tap();
   const link=at('#nv-nav [data-view='+name+']');
   await activate(link);
   await at('#'+name).waitFor();
   assert.equal(await link.getAttribute('aria-pressed'),'true');
   if(width===390)assert.equal(await menu.getAttribute('aria-expanded'),'false');
  };
  await view('home');
  const tip=at('#home .nv-theme');
  await activate(tip.locator('summary'));
  assert.match(await tip.locator('p').innerText(),/Hero Advancement/);
  await activate(tip.locator('summary'));
  await activate(date(2));
  if(width===390)await menu.tap();
  const edit=at('#nv-nav .nv-fav-editor');
  await activate(edit.locator('summary'));
  const slots=edit.locator('select');
  await slots.first().selectOption('boss');
  assert.equal(await at('#nv-nav [data-shortcut=boss]').count(),1);
  await slots.nth(1).selectOption('boss');
  assert.equal(await slots.first().inputValue(),'donations');
  await slots.first().selectOption('vs');
  await slots.nth(1).selectOption('donations');
  await activate(edit.locator('summary'));
  for(const [link,kind] of [['[data-shortcut=vs]','vs'],['[data-view=weekly]','donations']]){
   await activate(at('#nv-nav '+link));
   await mine.waitFor();
   if(kind==='vs')assert.equal(await sorted.locator('button').getAttribute('data-kind'),'vs');
   else await activate(table.locator('[data-kind=donations]'));
   await period.selectOption(weeks[1].week);
   await weeklyOnly(page);
   await activate(at('#performance .nv-your-week'));
   await pulse.waitFor();
   await page.waitForFunction(()=>{
    const rect=document.querySelector('#home .wp-chart')?.getBoundingClientRect();
    return rect?.height>0&&rect.top>=0&&rect.bottom<=innerHeight;
   });
   assert.equal(await pick(kind).getAttribute('aria-pressed'),'true');
   assert.equal(await date(1).getAttribute('aria-pressed'),'true');
   assert.equal(await pulse.locator('.wp-mine').innerText(),kind==='vs'?'81,200,000':'36,300');
   if(width===390&&kind==='vs')await menu.tap();
  }
  assert.deepEqual(views,['passport-home','passport-events'],'Returning to the graph must reuse loaded reports');
  const previews=at('.nv-news .nv-announce');
  assert.equal(await previews.count(),3);
  await activate(previews.last());
  const chosen=at('#announcements .chat-feed .chat-row').last();
  await chosen.waitFor();
  assert(await chosen.evaluate(e=>e===document.activeElement));
  assert.match(await chosen.innerText(),/train schedule/);
  assert.equal(new URL(page.url()).hash,'#announcements');
  assert.match(await at('#announcements').innerText(),/shields before reset/);
  await check('announcements');
  const searchPosts=at('#announcements .chat-search');
  await searchPosts.fill('train schedule');
  const hits=at('#announcements .chat-feed .chat-row:visible');
  assert.equal(await hits.count(),1);
  assert.match(await hits.innerText(),/train schedule/);
  await searchPosts.fill('no-match');
  assert.equal(await hits.count(),0);
  assert.equal(await at('.chat-matches').innerText(),'0 / 3');
  await searchPosts.press('Escape');
  assert.equal(await hits.count(),3);
  await searchPosts.fill('Moss');
  await view('home');
  await activate(at('.nv-news .nv-announce').first());
  assert.equal(await searchPosts.inputValue(),'');
  assert.match(await hits.first().innerText(),/shields/);
  for(const name of ['journey','alliance']){
   await view(name);
   const pageRoot=at('#'+name);
   await pageRoot.locator('.nv-sheet').first().waitFor();
   await ready();
   assert.equal(new URL(page.url()).hash,'#'+name);
   const text=await pageRoot.textContent();
   assert.doesNotMatch(text,/undefined|NaN|Infinity|DayOnly|3,746,829,934|7,654,321|23,456,789|11,100,000/);
   if(name==='journey'){
    assert.match(text,/608,102/);
    assert.match(text,/1,503,096,278/,'Best Code Boss result can predate the latest');
    assert.match(text,/20,120,000/);
    assert.doesNotMatch(text,/1,234,056|RID/);
    const season=pageRoot.locator('[data-topic=seasons]');
    assert.deepEqual(await season.locator('bdi').allTextContents(),['1,825','975','34,810','0']);
    const summary=season.locator('summary');
    await activate(summary);
    assert.equal(await season.locator('details[open]').count(),0);
    await activate(summary);
   }else{
    assert.doesNotMatch(text,/1,825|34,810|608,102|Juniper Sky/);
    assert.match(text,/18,700,000/);
    assert.match(text,/20,600,000/);
    const duel=pageRoot.locator('[data-topic=duels] details');
    assert.match(await duel.locator('summary').innerText(),/RID.*4.*2/);
    await activate(duel.locator('summary'));
    assert.equal(await duel.locator('.nv-line').count(),7);
    const totals=pageRoot.locator('[data-topic=totals] details').first();
    await activate(totals.locator('summary'));
    assert.deepEqual(await totals.locator('bdi').allTextContents(),
     [latest.vs.total.toLocaleString('en'),latest.donations.total.toLocaleString('en')]);
   }
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await check(name);
   await page.emulateMedia({media:'print'});
   assert.equal(await pageRoot.isVisible(),false);
   await page.emulateMedia({media:'screen'});
  }
  await activate(at('#alliance [data-topic=totals] details[open] button').last());
  await mine.waitFor();
  assert.equal(await period.inputValue(),weeks[1].week);
  assert.equal(await sorted.locator('button').getAttribute('data-kind'),'donations');
  await weeklyOnly(page);
  await view('alliance');
  await at('#alliance [data-topic=totals] details[open]').waitFor();
  const records=at('#journey [data-topic=records] button');
  await view('journey');
  await activate(records.filter({hasText:'Code Boss 64'}));
  await at('#performance .mb-stats').waitFor();
  assert.equal(await at('.mb-tools select').first().inputValue(),'2026-12-09');
  assert.match(await at('.mb-stats').innerText(),/1,506,327,278/);
  await view('journey');
  await activate(records.filter({hasText:'Canyon Storm'}));
  await at('#performance .me-board').waitFor();
  assert.equal(await at('.me-head select').inputValue(),'1','Best score is on the older date');
  assert.match(await at('.me-board').innerText(),/608,102/);
  assert.deepEqual(views,['passport-home','passport-events']);
  const checkAnimation=async(selector,name)=>{
   const item=at(selector).first();
   await item.waitFor();
   const animation=await item.evaluate(node=>{
    const css=getComputedStyle(node);
    return [css.animationName,css.animationIterationCount,parseFloat(css.animationDuration)];
   });
   assert.equal(animation[0],name);
   assert.equal(animation[1],'1');
   if(name!=='none')assert(animation[2]>0&&animation[2]<=1.2);
  };
  if(width===1440){
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.goto('https://passport.test/intake.html?lang=en');
   await at('#nova-entry').waitFor({state:'hidden'});
   await at('.nv-today .brief-ticket').hover();
   await checkAnimation('.nv-today .brief-ticket .nv-pulse','nv-pulse');
   await pulse.locator('.wp-line').scrollIntoViewIfNeeded();
   await checkAnimation('.wp-line.play','wp-trace');
   await hold.locator('.wp-days').scrollIntoViewIfNeeded();
   // The first recorded day is a genuine zero with no visible bar height.
   await checkAnimation('.wp-card>.wp-hold .wp-days.play [data-day="'+today+'"] .wp-bar','wp-rise');
   await activate(pick('donations'));
   await checkAnimation('.wp-line.play','wp-trace');
   await activate(pick('vs'));
   await pulse.locator('.wp-line').hover();
   await ready();
   await checkAnimation('.wp-line','none');
   assert.equal(await pulse.locator('.wp-line.waiting,.wp-days.play').count(),0);
   await weeklyOnly(page);
  }
  assert.deepEqual(errors,[]);
  await view('journal');
  await ready();
  await checkAnimation('#journal .nv-history-line',width===1440?'nv-trace':'none');
  assert.equal(await at('.growth-scale bdi').count(),5);
  assert.equal(await at('.growth-chart circle').count(),3);
  assert.equal(await at('.growth-chart path[stroke]').count(),1,'Missing squad must break the line');
  assert(!/NaN|Infinity/.test(await at('#journal').innerText()));
  const scale=await at('.growth-scale bdi').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
  assert(scale.every(h=>h>=12),'Tick labels must stay readable at phone width');
  await at('#journal summary').press('Enter');
  assert.equal(await at('#journal details[open] table').isVisible(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.deepEqual(errors,[]);
  console.log(label,{homeMs,weeklyMs});
 }finally{
  slowTrain?.resolve();
  if(errors.length)console.error(label,errors);
  await context.close();
 }
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
  for(const theme of ['light','dark'])for(const width of [1440,390])await run(browser,width,theme);
  await run(browser,390,'dark',{handoff:true});
  for(const theme of ['light','dark'])for(const width of [1440,390]){
   const handoff=theme==='dark';
   await run(browser,width,theme,{monday:true,handoff,retry:width===390});
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
