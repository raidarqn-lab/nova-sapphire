// Exercise the weekly control with offline data and no session or service calls.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve('public'),origin='https://weekly.test';
const today='2026-12-21',last='2026-12-14';
const history=[
 {week:'2026-12-07',vs:{score:41000000,median:50000000,count:40}},
 {week:last,vs:{score:62000000,median:55000000,count:51},donations:{score:15300,median:12000,count:51},
  mode:'hold',hold:{days:[{day:last,max:16000000,min:7200000,complete:true,score:17000000}]}}
];
const fixture={today,weeks:[{week:today,vs:{score:0,partial:true}}],progress:{
 weeks:history,hold:{week:today,days:[{day:today,max:11000000,score:0}]}
}};
async function check(browser,width,lang,theme){
 const touch=width<600,rtl=lang==='ar';
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
 page.setDefaultTimeout(4200);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.routeWebSocket('**/*',socket=>socket.close());
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin)return route.abort();
  if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:
   '<!doctype html><html data-theme="'+theme+'" lang="'+lang+'" dir="'+(rtl?'rtl':'ltr')+'">'+
   '<meta name="viewport" content="width=device-width, initial-scale=1">'+
   ['intake','passport-home','member-dashboard','nova-shell','nova-brief','weekly-pulse'].map(s=>'<link rel="stylesheet" href="/'+s+'.css">').join('')+
   '<body class="passport-page" style="margin:0;padding:12px"><section id="home"><div class="nv-pulse-host"></div></section>'});
  const file=path.resolve(root,'.'+url.pathname);
  return file.startsWith(root+path.sep)?route.fulfill({path:file}):route.abort();
 });
 try{
  await page.goto(origin);
  await page.evaluate(async data=>{
   const {renderWeeklyPulse}=await import('./weekly-pulse.js');
   window.draw=performance=>renderWeeklyPulse(document.querySelector('.nv-pulse-host'),{
    performance,lang:document.documentElement.lang,openWeek:(week,kind)=>window.opened=[week,kind]
   });
   draw(data);
  },fixture);
  const at=s=>page.locator(s),mine=at('.wp-mine'),prev=at('.wp-prev'),next=at('.wp-next');
  const go=target=>touch?target.tap():target.press('Enter');
  const number=n=>n.toLocaleString(lang);
  assert.equal(await mine.innerText(),number(0));
  assert.equal(await at('.wp-median').isVisible(),false);
  assert.equal(await at('.wp-days [data-day="'+today+'"] .wp-cap').count(),1);
  assert.equal(await next.getAttribute('aria-disabled'),'true');
  assert.equal(await at('.wp-weeks [aria-pressed=true]').count(),0);
  assert.equal(await at('.wp-col.is-high,.wp-col.is-low').count(),0,'Legacy readings without a confirmed minimum');
  const data=structuredClone(fixture);
  data.today='2026-12-26';
  data.weeks[0].vs.score=86600000;
  const days=[15600000,6800000,null,15000000,49200000,0].map((score,i)=>({
   day:'2026-12-'+(21+i),min:7200000,max:i<4?15000000:null,score,complete:i<5
  }));
  data.progress.hold={week:today,mode:'hold',days};
  await page.evaluate(data=>draw(data),data);
  const columns=at('.wp-days .wp-col');
  assert.equal(await columns.count(),6);
  for(const [i,status] of ['high','low','missing','good','good','live'].entries()){
   const col=columns.nth(i);
   assert.equal(await col.getAttribute('data-day'),days[i].day);
   assert(await col.evaluate((n,s)=>n.classList.contains('is-'+s),status),lang+' day '+i+' '+status);
   assert.equal(await col.locator('.wp-floor').count(),1);
   assert.equal(await col.locator('.wp-cap').count(),i<4?1:0);
   assert.equal(await col.locator('.wp-bar').count(),i===2?0:1);
   assert.ok((await col.locator('.wp-outcome').textContent()).trim());
  }
  for(const key of ['min','max','open'])assert(await at('.wp-targets .wp-'+key+'-key').isVisible());
  for(const key of ['good','high','low','live'])assert(await at('.wp-status-key .is-'+key).isVisible());
  assert.match(await columns.first().locator('.wp-outcome').innerText(),/↑/);
  assert.match(await columns.nth(1).locator('.wp-outcome').innerText(),/↓/);
  assert.match(await columns.nth(3).locator('.wp-outcome').innerText(),/✓/);
  assert.equal(await at('.wp-penalty').count(),0,'No eligibility decision is inferred by the chart');
  assert.equal(await at('.wp-warning').count(),2);
  assert.equal(await at('.wp-warning .wp-signal svg').count(),2);
  for(const edge of ['::before','::after'])
   assert.match(await at('.wp-warning').first().evaluate((node,pseudo)=>getComputedStyle(node,pseudo).backgroundImage,edge),/repeating-linear-gradient/);
  if(lang==='en'){
   assert.match(await at('.wp-warning').first().innerText(),/Dec 21.*Save[\s\S]*600,000 above maximum[\s\S]*15,600,000.*15,000,000/);
   assert.match(await at('.wp-warning').last().innerText(),/Dec 22.*Save[\s\S]*400,000 below minimum[\s\S]*6,800,000.*7,200,000/);
  }
  const positions=await columns.evaluateAll(cols=>cols.slice(0,2).map(col=>['.wp-bar','.wp-floor','.wp-cap'].map(sel=>{
   const style=col.querySelector(sel).style;
   return parseFloat(sel==='.wp-bar'?style.height:style.bottom);
  })));
  const [[above,floor,cap],[below]]=positions;
  assert.ok(above>cap&&cap>floor&&floor>below);
  assert.ok(Math.abs(floor/cap-7200000/15000000)<0.001);
  await go(columns.first());
  const reading=at('.wp-reading');
  for(const n of [15600000,7200000,15000000])assert.ok((await reading.innerText()).includes(number(n)),lang+' '+n);
  await go(columns.nth(1));
  assert.equal(await columns.first().getAttribute('aria-pressed'),'false');
  assert.ok((await reading.innerText()).includes(number(6800000)));
  await go(columns.nth(1));
  assert.equal(await reading.isVisible(),false);
  if(lang==='en'){
   if(process.env.VS_OUT)await at('.nv-pulse-host').screenshot({path:process.env.VS_OUT+'/member-'+width+'-'+theme+'.png',animations:'disabled'});
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await go(at('[data-kind=donations]'));
  assert.equal(await columns.count(),0);
  await go(at('[data-kind=vs]'));
  assert.equal(await at('.wp-col.is-high,.wp-col.is-low').count(),2);
  await page.evaluate(data=>draw(data),fixture);
  assert.equal(await at('.wp-col.is-high,.wp-col.is-low').count(),0);
  assert.equal(await at('.wp-score-alerts').count(),0);
  const trace=await at('.wp-line').elementHandle();
  await go(prev);
  assert.equal(await mine.innerText(),number(62000000));
  assert.equal(await at('.wp-median').innerText(),number(55000000));
  assert.equal(await at('.wp-days [data-day="'+last+'"] .wp-cap').count(),1);
  assert.equal(await at(".wp-warning,.wp-penalty,.wp-score-alerts").count(),0,"Keep waived weeks free of penalty notices");
  assert(await trace.evaluate(n=>n.isConnected),'Changing week must retain the chart');
  await go(at('[data-kind=donations]'));
  assert.equal(await mine.innerText(),number(15300));
  assert.equal(await at('.wp-days').count(),0);
  await go(at('.wp-open'));
  assert.deepEqual(await page.evaluate(()=>window.opened),[last,'donations']);
  await go(prev);
  assert.equal(await prev.getAttribute('aria-disabled'),'true');
  assert.equal(await mine.innerText(),'—');
  await prev.press(rtl?'ArrowLeft':'ArrowRight');
  assert.equal(await mine.innerText(),number(15300));
  await page.evaluate(data=>draw(data),fixture);
  assert.equal(await mine.innerText(),number(15300));
  assert(await prev.evaluate(n=>n===document.activeElement));
  await go(next);
  assert.equal(await mine.innerText(),'—');
  assert(await at('.wp-current span').isVisible());
  await page.evaluate(data=>draw(data),{today,progress:{weeks:history}});
  assert.equal(await mine.innerText(),'—');
  assert.equal(await at('.wp-open').isVisible(),false);
  assert.equal(await at('[data-kind=donations]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  console.log('Weekly panel passed',lang,width);
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
  for(const args of [[1100,'en','light'],[1100,'en','dark'],[390,'en','light'],[390,'en','dark'],[390,'ar','dark'],[320,'de','light'],...['pl','fr','es','pt','id','vi','ko','zh-CN','zh-TW'].map(lang=>[390,lang,'light'])])await check(browser,...args);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
