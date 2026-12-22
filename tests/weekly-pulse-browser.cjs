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
  assert.equal(await at('.wp-warning').count(),0,'Legacy readings without a confirmed minimum');
  const data=structuredClone(fixture);
  data.today='2026-12-26';
  data.weeks[0].vs.score=86600000;
  const days=[15600000,6800000,null,15000000,49200000,0].map((score,i)=>({
   day:'2026-12-'+(21+i),min:7200000,max:i<4?15000000:null,score,complete:i<5
  }));
  data.progress.hold={week:today,mode:'hold',days};
  await page.evaluate(data=>draw(data),data);
  assert.equal(await at('.wp-warning').count(),2,'Skip missing, at cap, uncapped high and unfinished low');
  assert(await at('.wp-warning.is-high[data-day="2026-12-21"]').isVisible());
  assert(await at('.wp-warning.is-low[data-day="2026-12-22"]').isVisible());
  assert(await at('.wp-penalty').isVisible());
  if(lang==='en'){
   assert.match(await at('.wp-penalty').innerText(),/train.*rank/is);
   if(process.env.VS_OUT)await at('.nv-pulse-host').screenshot({path:process.env.VS_OUT+'/member-'+width+'-'+theme+'.png',animations:'disabled'});
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await go(at('[data-kind=donations]'));
  assert.equal(await at('.wp-warning:visible').count(),0);
  await go(at('[data-kind=vs]'));
  assert.equal(await at('.wp-warning:visible').count(),2);
  await page.evaluate(data=>draw(data),fixture);
  assert.equal(await at('.wp-warning').count(),0);
  const trace=await at('.wp-line').elementHandle();
  await go(prev);
  assert.equal(await mine.innerText(),number(62000000));
  assert.equal(await at('.wp-median').innerText(),number(55000000));
  assert.equal(await at('.wp-days [data-day="'+last+'"] .wp-cap').count(),1);
  assert.equal(await at(".wp-warning,.wp-penalty").count(),0,"Keep waived weeks free of penalty notices");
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
  for(const args of [[1100,'en','light'],[1100,'en','dark'],[390,'en','light'],[390,'en','dark'],[390,'ar','dark'],[320,'de','light']])await check(browser,...args);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
