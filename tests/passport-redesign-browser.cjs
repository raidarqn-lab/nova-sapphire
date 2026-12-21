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
const weeks=[85100000,81200000,87900000,85700000,72100000,83400000].map((score,index)=>({
 week:new Date(Date.parse(week)-index*7*86400000).toISOString().slice(0,10),
 vs:{score,rank:index+3,total:3746829934-index*200057,count:98,partial:index===0},
 donations:{score:36600-index*300,rank:index+9,total:2134930-index*2000,count:97,partial:index===0},
 opponent:{tag:index%2?'SOL':'HALO',server:1617,total:3234004123+index*127000000,count:96,partial:index===0}
}));
const storms=['canyon','desert'].map((mode,i)=>({mode,date:i?'2026-12-18':today,team:i?'B':'A',
 published:true,provisional:false,time:'18:00',signups:rows.map(r=>({...r,seat:r.mine&&i?'sub':'starter'}))}));
// Older payloads contain private daily scores, standings and strategy fields.
// They must never produce member-facing controls, alerts or hidden disclosures.
const shared={profile,today,storms,settings:{vs:true,donations:true,topVS:true,topDonations:true},trains:[],signups:[],
 hold:{firstDay:'2026-12-15',day:'2026-12-16',cap:7654321,firstScore:12345678,score:23456789},
 results:[{kind:'donations',day:today,scope:'day',rank:1,score:43327}]};
const currentRows=rows.map(r=>r.mine?{...r,score:weeks[0].vs.score,rank:3}:
 r.rank===3?{...r,rank:4}:r).sort((a,b)=>a.rank-b.rank);
const donations=currentRows.map((r,i)=>({...r,score:r.mine?36600:42000-i*2000}));
const home={week,vs:currentRows.slice(0,5),donations:donations.slice(0,5),
 personal:{vs:weeks[0].vs,donations:weeks[0].donations},meteorite:[],storms,meteoriteStandings:[],
 performance:{...shared,weeks}};
const reports=[
 {kind:'vs',scope:'week',day:week,rows:currentRows,strategy:{mode:'hold',target:6543210,cap:7654321}},
 {kind:'donations',scope:'week',day:week,rows:[...donations].reverse()},
 {kind:'vs',scope:'week',day:weeks[1].week,rows},
 {kind:'donations',scope:'week',day:weeks[1].week,rows:donations.map(r=>({...r,score:r.score-300}))},
 ...[203,278,192,178].map((value,i)=>({kind:'vs',scope:'day',day:'2026-12-'+(17-i),
  rows:currentRows.map(r=>({...r,score:Math.round(r.score*value/851)}))})),
 {kind:'vs',scope:'day',day:'2026-12-10',rows:rows.map(r=>({...r,score:r.score/5}))},
 {kind:'donations',scope:'day',day:today,rows:[{name:'DayOnly',score:43327,rank:1,mine:true}]}
];
const performance={...shared,weeks,reports,trainLog:[],meteoriteStandings:[]};
const posts=['Please check your shields before reset.','Check your team and arrival time for Desert Storm.','The train schedule has been posted.']
 .map((text,i)=>({ref:String(i+1),name:i?'Moss':'Lark',sent:Date.UTC(2026,11,16,19-i),text,
  labels:i?['CS/DS']:[],pinned:false,photos:0}));

function response({action,view,kind}){
 switch(action){
  case 'member-intake-get':return {playerName,
   current:{...profile,updatedAt:'2026-12-16T01:00:00Z',squads:[{type:'Tank',power:22000000}]},
   history:[15000000,null,19000000,22000000].map((power,i)=>({
    revision:i+1,savedAt:'2026-12-'+(13+i)+'T01:00:00Z',
    data:{...profile,squads:power==null?[]:[{type:'Tank',power}]}
   }))
  };
  case 'member-leaderboards':return view==='passport-events'?{performance}:view==='passport-home'?{home}:undefined;
  case 'member-content':return kind==='nvsp-announcements'?
   {allowed:true,canManage:false,total:posts.length,labels:['CS/DS'],pins:[],posts,more:false}:[];
  case 'member-win-win-get':return {pair:{buddyName:'Pine',role:'Engineer'},matches:[]};
  case 'member-absence-list':return {records:[]};
  case 'member-trains':return [{week,rows:[{day:3,slot:2,playerKey:'p',currentName:'Cedar'}]}];
 }
}

async function weeklyOnly(page){
 const scope=page.locator('#home .md-summary,#dashboard-weekly,#home .perf-toast,#performance[data-section=weekly]');
 const markup=(await scope.evaluateAll(nodes=>nodes.map(n=>n.outerHTML))).join(' ');
 assert.doesNotMatch(markup,/HALO|\bSOL\b|DayOnly|3,?234,?004,?123|3,?746,?829,?934|2,?134,?930|20,?300,?000|43,?327|7,?654,?321|6,?543,?210|12,?345,?678|23,?456,?789/i);
 const text=(await scope.allTextContents()).join(' ');
 assert.doesNotMatch(text,/\b(?:daily|rank(?:ings?)?|opponent|hold|strategy|over|under|cap|status|movement|target|average)\b|#\d|your share|personal best|previous week|your progress|great work|(?:^|\s)[+−-]\d|%/i);
 assert.equal(await scope.locator('.nv-ring,.nv-pair-bars,.perf-chart,.perf-scopes,.perf-stats,.md-track,.brief-rank,.perf-plan,.perf-status,.perf-change,.perf-rank-change').count(),0);
 assert.equal(await page.locator('#performance[data-section=weekly] .nv-trend,#dashboard-weekly .nv-trend').count(),0);
 assert.equal(await page.locator('#home .perf-toast:visible').count(),0);
}

async function run(browser,width,theme){
 const label=theme+'-'+width;
 // Member sign-in and a leadership handoff must use the same limited views.
 const token=(theme==='dark'?'lm_':'')+'a'.repeat(64);
 const context=await browser.newContext({viewport:{width,height:width===390?844:1000},
  serviceWorkers:'block',colorScheme:theme,reducedMotion:'reduce',timezoneId:'America/Toronto'});
 const errors=[],views=[];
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
   const json=response(body);
   if(json!==undefined)return route.fulfill({json});
   errors.push('Unexpected action '+body.action+' '+body.view);
  }
  errors.push('Blocked '+url.origin+url.pathname);
  return route.abort();
 });
 const page=await context.newPage(),at=selector=>page.locator(selector);
 page.setDefaultTimeout(5000);
 page.on('pageerror',error=>errors.push(error.message));
 await page.clock.setFixedTime(new Date('2026-12-17T07:18:00Z'));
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
   await page.screenshot({path:file+'.png'});
   await page.screenshot({path:file+'-full.png',fullPage:true});
  }
 };
 try{
  await page.goto('https://passport.test/index.html?lang=en');
  await at('#nova-entry').waitFor({state:'hidden'});
  await at('.chat-row').nth(1).waitFor();
  await at('.md-score-vs').waitFor();
  const homeMs=await ready();
  assert.equal(await at('html').getAttribute('data-theme'),theme);
  assert.deepEqual(views,['passport-home']);
  assert.equal(await at('.md-stats').isVisible(),false);
  assert.equal(await at('.brief-heading>button').isVisible(),false);
  assert.match(await at('.md-score-vs').innerText(),/85,100,000/);
  assert.match(await at('.md-score-donations').innerText(),/36,600/);
  assert.match(await at('.md-event-desert').innerText(),/Sub/);
  for(const key of ['vs','donations']){
   const trend=at('.md-score-'+key+' .nv-trend');
   assert(await trend.isVisible());
   assert.equal(await trend.evaluate(node=>getComputedStyle(node).animationName),'none');
   const expected=weeks.filter(w=>!w[key].partial).reverse().map(w=>{
    const date=new Date(w.week+'T12:00Z').toLocaleDateString('en',{timeZone:'UTC',month:'short',day:'numeric'});
    return date+' · '+w[key].score.toLocaleString('en');
   });
   assert.equal(await trend.getAttribute('aria-label'),expected.join(', '));
   assert.deepEqual(await trend.locator('i').evaluateAll(dots=>dots.map(dot=>dot.title)),expected);
  }
  assert.equal(await at('.nv-trend.nv-wait').count(),0);
  assert.match(await at('.chat-row').first().innerText(),/shields before reset/);
  assert.equal(await at('.chat-row').count(),2);
  assert.equal(await at('.chat-filter').isVisible(),false);
  await weeklyOnly(page);
  assert.equal(await at('#home .brief-event,#home .war-opening,#home .member-notices:visible').count(),0);
  await check('review');
  await at('.chat-expand').press('Enter');
  await at('.chat-row').nth(2).waitFor();
  assert(await at('.chat-filter').isVisible());
  assert.match(await at('.chat-row').last().innerText(),/train schedule/);
  await at('.chat-expand').press('Enter');
  await at('.chat-row').nth(2).waitFor({state:'detached'});
  assert.equal(await at('.chat-filter').isVisible(),false);
  const start=await page.evaluate(()=>window.performance.now());
  await at('.md-score-vs').click();
  const table=at('#performance[data-section=weekly] .nv-contributions');
  const mine=table.locator('tbody tr.mine');
  await mine.waitFor();
  const weeklyMs=Math.round(await ready()-start);
  assert.deepEqual(views,['passport-home','passport-events']);
  assert.equal(await table.locator('thead th').count(),3);
  assert.equal(await table.locator('tbody tr').count(),currentRows.length);
  assert.equal(await mine.locator('bdi').first().innerText(),playerName);
  const amounts=async()=>(await mine.locator('td,th').allTextContents()).slice(1);
  assert.deepEqual(await amounts(),['85,100,000','36,600']);
  await weeklyOnly(page);
  await check('weekly');
  const period=at('#performance select.nv-period');
  const query=at('#performance input.nv-query');
  assert.equal(await period.locator('option').count(),2);
  assert.equal(await period.inputValue(),week);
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
  assert(await at('.brief-heading>button').isVisible());
  assert.equal(await fold.getAttribute('aria-expanded'),'true');
  await fold.press('Space');
  assert.equal(await stats.isVisible(),false);
  if(width===390){
   const menu=at('.brief-menu');
   await menu.click();
   await at('#nv-nav [data-shortcut=vs]').waitFor();
   await page.keyboard.press('Escape');
   assert.equal(await menu.getAttribute('aria-expanded'),'false');
   assert.equal(await menu.evaluate(e=>e===document.activeElement),true);
   await menu.click();
  }
  await at('#nv-nav [data-shortcut=donations]').click();
  await mine.waitFor();
  assert.equal(await sorted.locator('button').getAttribute('data-kind'),'donations');
  await weeklyOnly(page);
  if(width===390)assert.equal(await at('.brief-menu').getAttribute('aria-expanded'),'false');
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
   await at('.md-summary').scrollIntoViewIfNeeded();
   for(const key of ['vs','donations'])await checkAnimation('.md-score-'+key+' .nv-trend.nv-play','nv-trace');
   await at('.brief-ticket').hover();
   await checkAnimation('.nv-pulse','nv-pulse');
   await weeklyOnly(page);
  }
  assert.deepEqual(errors,[]);
  if(width===390)await at('.brief-menu').click();
  await at('#nv-nav [data-view=journal]').click();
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
  if(errors.length)console.error(label,errors);
  await context.close();
 }
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
  for(const theme of ['light','dark'])for(const width of [1440,390])await run(browser,width,theme);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
