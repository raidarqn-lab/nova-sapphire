// Run after scripts/build-pages.js. Set QA_PREVIEW to capture both themes.
// This fixture is a returning member with readable announcements, never a real session.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve('dist');
const token='a'.repeat(64);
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
const shared={profile,today,storms,settings:{},trains:[],signups:[]};
const home={week:weeks[1].week,vs:rows.slice(0,5),donations:rows.filter(r=>!r.mine).map((r,i)=>({...r,rank:i+1,score:45250-i*1200})),
 personal:{vs:weeks[1].vs,donations:weeks[1].donations},meteorite:[],storms,meteoriteStandings:[],
 performance:{...shared,weeks:weeks.slice(0,2)}};
const currentRows=rows.map(r=>r.mine?{...r,score:weeks[0].vs.score,rank:3}:
 r.rank===3?{...r,rank:4}:r).sort((a,b)=>a.rank-b.rank);
const reports=[
 {kind:'vs',scope:'week',day:week,rows:currentRows},
 {kind:'vs',scope:'week',day:weeks[1].week,rows},
 ...[203,278,192,178].map((value,i)=>({kind:'vs',scope:'day',day:'2026-12-'+(17-i),
  rows:currentRows.map(r=>({...r,score:Math.round(r.score*value/851)}))})),
 {kind:'vs',scope:'day',day:'2026-12-10',rows:rows.map(r=>({...r,score:r.score/5}))}
];
const performance={...shared,weeks,reports,trainLog:[],meteoriteStandings:[]};
const posts=['Please check your shields before reset.','Check your team and arrival time for Desert Storm.']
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

async function run(browser,width,theme){
 const label=theme+'-'+width;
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
  assert.match(await at('.md-stats').innerText(),/182,345,120/);
  assert.match(await at('.md-score-vs').innerText(),/3,234,004,123/);
  assert.match(await at('.md-event-desert').innerText(),/Sub/);
  assert.match(await at('.chat-row').first().innerText(),/shields before reset/);
  assert.equal(await at('.md-score-donations .nv-ring').count(),1);
  const progress=at('.md-score-donations .nv-ring circle:last-child');
  const [portion,gap]=(await progress.getAttribute('stroke-dasharray')).split(' ').map(Number);
  assert.equal(portion,weeks[0].donations.score/weeks[0].donations.total);
  assert(gap>=1,'A short dash gap wraps the arc around the ring during its reveal');
  assert.equal(await at('.md-score-vs .nv-trend i').count(),home.performance.weeks.length);
  assert.equal(await at('#home .nv-wait,#home .nv-play').count(),0);
  await check('review');
  const start=await page.evaluate(()=>window.performance.now());
  await at('.md-score-vs').click();
  await at('#performance .md-bars').waitFor();
  const weeklyMs=Math.round(await ready()-start);
  assert.deepEqual(views,['passport-home','passport-events']);
  assert.equal(await at('.md-bars button').count(),weeks.length);
  await check('weekly');
  const points=at('#performance .perf-point');
  assert.equal(await points.count(),weeks.length);
  assert.equal(await at('#performance .perf-draw,#performance .perf-wait').count(),0,'Motion preference ignored');
  await points.first().press('Enter');
  assert.equal(await points.first().getAttribute('aria-pressed'),'true');
  assert.equal(await points.first().evaluate(e=>e===document.activeElement),true);
  assert.match(await at('#performance .perf-chart-detail').innerText(),/83,400,000/);
  assert.match(await at('#performance .md-value').innerText(),/83,400,000/);
  assert.match(await at('.md-bars [aria-pressed=true]').innerText(),/83,400,000/);
  await at('.md-toolbar input').fill('HALO');
  assert.equal(await points.count(),3);
  await at('.md-toolbar .perf-reset').click();
  assert.equal(await points.count(),weeks.length);
  await at('.md-section button:last-child').click();
  const scope=at('.perf-scopes button[aria-pressed=true]');
  assert.equal(await scope.innerText(),'Weekly');
  assert.match(await at('.perf-row.mine').innerText(),/85,100,000/);
  await at('.perf-scopes button:first-child').press('Space');
  assert.equal(await scope.innerText(),'Daily');
  assert.equal(await scope.evaluate(e=>e===document.activeElement),true);
  assert.match(await at('.perf-row.mine').innerText(),/20,300,000/);
  assert.match(await at('.perf-row.mine').innerText(),/\+4,060,000/);
  assert.match(await at('#performance .perf-chart-detail').innerText(),/20,300,000/);
  assert.equal(await points.count(),5);
  await check('daily');
  await at('.view-tabs [data-view=home]').click();
  const fold=at('.nv-fold'),stats=at('#nv-stats');
  const expanded=width===1440;
  assert.equal(await stats.isVisible(),expanded);
  await fold.press('Enter');
  assert.equal(await stats.isVisible(),!expanded);
  assert.equal(await fold.getAttribute('aria-expanded'),String(!expanded));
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
  await at('#performance [data-kind=donations][aria-pressed=true]').waitFor();
  if(width===390)assert.equal(await at('.brief-menu').getAttribute('aria-expanded'),'false');
  assert.deepEqual(views,['passport-home','passport-events']);
  if(width===1440){
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.goto('https://passport.test/intake.html?lang=en');
   await at('#nova-entry').waitFor({state:'hidden'});
   await at('.md-summary').scrollIntoViewIfNeeded();
   const checkAnimation=async(selector,name)=>{
    const item=at(selector).first();
    await item.waitFor();
    const animation=await item.evaluate(node=>{
     const css=getComputedStyle(node);
     return [css.animationName,css.animationIterationCount,parseFloat(css.animationDuration)];
    });
    assert.equal(animation[0],name);
    assert.equal(animation[1],'1');
    assert(animation[2]>0&&animation[2]<=1.2);
   };
   await checkAnimation('.md-score-vs .nv-pair-bars.nv-play i','nv-grow');
   await checkAnimation('.nv-ring.nv-play circle:last-child','nv-sweep');
   await checkAnimation('.md-track.nv-play span','nv-grow');
   await at('.md-summary .md-switch button:last-child').click();
   await at('.md-summary .md-switch button:first-child').click();
   await ready();
   assert.equal(await at('#home .nv-wait,#home .nv-play').count(),0,'Charts replayed on view change');
   await at('.brief-ticket').hover();
   await checkAnimation('.nv-pulse','nv-pulse');
   await at('.md-score-vs').click();
   await checkAnimation('#performance .perf-draw .perf-plot svg','perf-draw');
  }
  assert.deepEqual(errors,[]);
  if(width===390)await at('.brief-menu').click();
  await at('#nv-nav [data-view=journal]').click();
  await ready();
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
