// Exercise the built Pages entry. Gate each reply and capture real Web Animations.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('dist');
const performanceData={today:'2026-12-17',reports:[],trains:[],storms:[],weeks:[
 {week:'2026-12-14',vs:{score:0,partial:true},donations:{score:null,partial:true}},
 {week:'2026-12-07',vs:{score:43421000},donations:{score:12500}},
 {week:'2026-11-30',vs:{score:35800000},donations:{score:24680}}
]};
async function verify(browser,width,reduced){
 const touch=width<500;
 const page=await browser.newPage({viewport:{width,height:touch?844:960},isMobile:touch,hasTouch:touch,
  colorScheme:touch?'dark':'light',serviceWorkers:'block',reducedMotion:reduced?'reduce':'no-preference'});
 let early;
 const errors=[],events=Promise.withResolvers(),news=Promise.withResolvers(),train=Promise.withResolvers();
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(6000);
 await page.clock.setFixedTime(new Date('2026-12-17T07:18:00Z'));
 await page.addInitScript(()=>{
  sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'test-only'}));
  window.entrances=[];window.transitions=[];window.pendingPlots=[];
  new MutationObserver(()=>{
   const plot=document.querySelector('.wp-line[data-motion]');
   if(plot)window.pendingPlots.push(getComputedStyle(plot).opacity);
  }).observe(document,{subtree:true,childList:true});
  const animate=Element.prototype.animate;
  Element.prototype.animate=function(frames,options){
   const animation=animate.call(this,frames,options);
   if(animation.id.startsWith('nova-page-')){
    if(frames.some(f=>f.translate))throw Error('Page moved');
    window.transitions.push(animation.id);
   }
   if(animation.id.startsWith('nova-enter-')){
    if(document.documentElement.hasAttribute('data-nova-pending'))throw Error('Entrance behind sign-in');
    if(animation.id==='nova-enter-brief'&&!options.delay){
     requestAnimationFrame(()=>{
      window.handoff=[getComputedStyle(document.getElementById('nova-entry')).visibility,
       ...['.nv-today','.nv-news','.nv-main-row'].map(s=>Number(getComputedStyle(document.querySelector(s)).opacity))];
     });
    }
    const controls='a,button,input,select,textarea,summary,[tabindex]';
    if((this.matches(controls)||this.querySelector(controls))&&frames.some(f=>f.translate))throw Error('Moving control');
    window.entrances.push([animation.id,options.delay,options.duration]);
   }
   return animation;
  };
 });
 await page.routeWebSocket('**/*',socket=>{errors.push('Unexpected socket');return socket.close()});
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin==='https://brief.test'){
   if(url.pathname==='/member-events.js')await events.promise;
   const file=path.resolve(root,'.'+url.pathname);
   if(file.startsWith(root+path.sep)&&fs.existsSync(file))return route.fulfill({path:file});
  }
  if(url.hostname!=='dycbjythqwumyzseskfh.supabase.co'||req.method()!=='POST')return route.abort();
  const {action,kind,view}=req.postDataJSON();
  let json;
  if(action==='member-intake-get')json={playerName:'Juniper Sky',current:{profession:'Engineer',hqLevel:34,professionLevel:100,giftLevel:29,individualPower:345890012,kills:6527112,totalHeroPower:104308721,updatedAt:'2026-12-16T01:00:00Z',squads:[]}};
  else if(action==='member-trains'){await train.promise;json=[{week:'2026-12-14',rows:[{day:3,slot:2,playerKey:"member",currentName:'Sage'}]}]}
  else if(action==='member-leaderboards'){
   await new Promise(resolve=>setTimeout(resolve,touch?5:180));
   if(early){
    await early.promise;
    json={home:{performance:reduced?{today:performanceData.today,weeks:performanceData.weeks.slice(0,1)}:{...performanceData,
     progress:{hold:{week:'2026-12-14',days:[{day:'2026-12-14',score:0,max:14000000}]}},
     latestBoss:{kind:'boss',day:'2026-12-16',scope:'39',time:'02:00',top100:39,top50:18}}}};
   }else json=view==='passport-home'?{home:{week:'2026-12-14',performance:performanceData}}:{performance:performanceData};
  }else if(action==='member-win-win-get')json={matches:[],pair:null};
  else if(action==='member-content'&&kind)json={allowed:true,canManage:false,posts:[],pins:[],labels:[],more:false};
  else if(action==='member-content'){
   await news.promise;
   json=[{id:'post',kind:'announcement',title:'Weekly train assignments',body:'Please review the train schedule.',status:'published'}];
  }else return route.fulfill({status:403,json:{error:'Guide unavailable'}});
  return route.fulfill({json});
 });
 const at=s=>page.locator(s),openView=name=>at(touch?'[data-destination='+name+']':'#nv-nav [data-view='+name+']');
 const activate=async target=>touch?target.tap():target.press('Enter');
 const history=()=>page.evaluate(()=>window.entrances);
 const bounds=()=>page.evaluate(()=>Object.fromEntries(['.nv-today','.nv-news','.nv-pulse-host','.nv-side','.site-foot'].map(s=>{
  const r=document.querySelector(s).getBoundingClientRect();return [s,[Math.round(r.top+scrollY),Math.round(r.height)]];
 })));
 try{
  await page.goto('https://brief.test/index.html?lang=en');
  await at('#nova-entry').waitFor({state:'hidden'});
  await page.evaluate(()=>document.fonts.ready);
  const waiting=await bounds();
  const schedule=at('.nv-today .brief-ticket:not(.nv-announce)');
  const preview=await schedule.innerText();
  assert.match(preview,/Train schedule/i);assert.doesNotMatch(preview,/loading/i);
  train.resolve();
  await at('.train-lanes').waitFor({state:'attached'});
  await schedule.getByText('Sage',{exact:true}).waitFor();
  assert.match(await schedule.innerText(),/06:00/);
  await at('.wp-mine').waitFor();
  const plot=at('.wp-line').first();
  await plot.scrollIntoViewIfNeeded();
  if(!reduced){
   await at('.wp-line.play').first().waitFor();
   const {pendingPlots,handoff}=await page.evaluate(()=>({pendingPlots,handoff}));
   assert(pendingPlots.length&&pendingPlots.every(opacity=>opacity==='0'),'Plot was fully visible before its trace');
   assert.equal(handoff[0],'hidden');
   assert(handoff.slice(1).every(n=>n>0&&n<.4),JSON.stringify({handoff}));
  }else assert.equal(await plot.evaluate(node=>getComputedStyle(node).opacity),'1');
  if(!touch){
   // A stalled announcement source cannot suppress the next known departure.
   await schedule.locator('.ticket-copy.scheduled').waitFor({timeout:3000});
   assert.match(await schedule.innerText(),/06:00/);
  }
  await schedule.focus();
  await at('.match-overview button[aria-busy=false]').waitFor();
  news.resolve();
  await at('#nv-nav .nv-has-news').waitFor({state:'attached'});
  assert(await schedule.evaluate(node=>node===document.activeElement&&!node.hidden),'A late announcement replaced the focused schedule');
  await at('.nv-schedule').focus();
  await at('.nv-news .nv-announce').getByText('Weekly train assignments').waitFor();
  assert.equal(await at('.nv-today .nv-announce,.nv-growth,.nv-club,.nv-records').count(),0);
  assert.match(await schedule.innerText(),/Sage/);
  assert.match(await at('.wp-when').innerText(),/Dec 14/);
  assert.equal(await at('.wp-mine').innerText(),'0');
  assert.equal(await at('.wp-next').getAttribute('aria-disabled'),'true');
  await page.waitForTimeout(340);
  const ready=await bounds();
  for(const item of ['.nv-news','.nv-pulse-host'])assert(Math.abs(waiting[item][0]-ready[item][0])<=2,JSON.stringify({waiting,ready}));
  assert(Math.abs(waiting['.nv-side'][0]-ready['.nv-side'][0])<36,JSON.stringify({waiting,ready}));
  if(!reduced){
   const initial=await history();
   assert.deepEqual(initial.filter(([name])=>name==='nova-enter-brief').map(([,delay,duration])=>[delay,duration]),[[0,410],[72,410],[144,410]]);
   assert.equal(initial.filter(([name])=>name==='nova-enter-weekly').length,1);
  }
  const shown=await history();
  await activate(at('.wp-pick [data-kind=donations]').first());
  assert.equal(await at('.wp-mine').innerText(),'—');
  await activate(at('.wp-prev'));
  assert.match(await at('.wp-when').innerText(),/Dec 7/);
  assert.equal(await at('.wp-mine').innerText(),'12,500');
  assert.deepEqual(await history(),shown);
  await activate(openView('weekly'));
  await at('#performance[data-section=weekly] .nv-contributions').waitFor();
  await activate(at('#nv-nav [data-view=home]'));
  await at('.wp-mine').waitFor();
  assert.equal(await at('#home').evaluate(node=>getComputedStyle(node).animationName),'none');
  assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.id.startsWith('nova-enter-report-')).length),0);
  assert.equal(await at('.wp-mine').innerText(),'12,500');
  assert.deepEqual((await history()).filter(([name])=>!name.startsWith('nova-enter-report-')),shown);
  await activate(openView('weekly'));
  await at('.nv-contributions').waitFor();
  assert.deepEqual(await page.evaluate(()=>window.transitions),reduced?[]:['nova-page-weekly','nova-page-home','nova-page-weekly']);
  assert.equal((await history()).filter(([name])=>name==='nova-enter-report-weekly').length,reduced?0:1);
  await activate(at('#nv-nav [data-view=home]'));
  await activate(openView('performance'));
  await at('.perf-card .nv-waiting[role=status]').waitFor();
  events.resolve();
  await at('.perf-card .nv-waiting').waitFor({state:'detached'});
  for(const kind of ['desert','canyon','canyon']){
   await activate(at('.perf-kinds [data-kind='+kind+']'));
   await at('.perf-kinds [data-kind='+kind+'][aria-pressed=true]').waitFor();
   await at('.perf-card .nv-waiting').waitFor({state:'detached'});
  }
  const canyon=(await history()).filter(([name])=>name==='nova-enter-report-canyon');
  const returns=await page.evaluate(()=>window.transitions.filter(name=>name==='nova-page-report-canyon'));
  assert.equal(canyon.length,reduced?0:1);
  assert.equal(returns.length,reduced?0:1);
  if(reduced)assert.deepEqual(await history(),[]);
  else assert((await history()).some(([id])=>id==='nova-enter-report-weekly'));
  if(touch){
   // The member can reach Storm before the taller private Hold graph arrives.
   early=Promise.withResolvers();await page.goto('https://brief.test/index.html?lang=en&early');
   await at('#nova-entry').waitFor({state:'hidden'});
   const tab=at('[data-storm=desert]');
   await tab.waitFor();await page.evaluate(()=>document.fonts.ready);
   await tab.evaluate(n=>window.scrollBy({top:n.getBoundingClientRect().top-150,behavior:'instant'}));
   await tab.tap();await page.waitForTimeout(550);
   assert(await at('.wp-pending').isVisible());
   const y=(await tab.boundingBox()).y;
   early.resolve();await at(reduced?'.wp-mine':'.wp-days').waitFor();
   assert.equal(await tab.getAttribute('aria-pressed'),'true');
   assert(Math.abs((await tab.boundingBox()).y-y)<2,'Weekly response moved the Storm switch');
   if(reduced)assert(await at('.nv-boss-card').isHidden());
   else{
    await at('.nv-boss-card').tap();
    assert.match(await at('.be-extra').innerText(),/18/);
   }
  }
  assert.deepEqual(errors,[]);
  console.log(width,reduced?'reduced':'standard',JSON.stringify({waiting,ready,entries:await history()}));
 }finally{early?.resolve();train.resolve();events.resolve();news.resolve();await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--disable-sync','--disable-component-update']});
 try{
  for(const [width,reduced] of [[390,false],[1440,false],[390,true]])await verify(browser,width,reduced);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
