// Run after scripts/build-pages.js. No external requests may pass through.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
 for(const width of [1270,390,800,320]){
  const page=await browser.newPage({viewport:{width,height:960},hasTouch:width===320,serviceWorkers:'block',reducedMotion:'reduce',colorScheme:'light'});
  const errors=[],unexpected=[],reads=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  const session=width===390?'lm_'+'7'.repeat(64):'8'.repeat(64);
  let delayed,mode=width===390?'denied':'ready';
  await page.addInitScript(token=>{
   sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token}));
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t;}}});
  },session);
  const posts=Array.from({length:41},(_,i)=>({ref:String(i),name:i%2?'Summer Rain':'Moss',sent:Date.UTC(2026,11,20,14)-i*7200000,
   text:i===0?'A quick reminder for tonight 🌙\nPlease check your shields before reset.':i===1?'See you at the rally point!':'<b>Text</b> '+('M'.repeat(500)),
   labels:i===2?['CS/DS']:[],pinned:i===1||i===4,photos:i===1?1:0}));
  // Keep the real announcement and reference out of test fixtures.
  posts[0].ref='a'.repeat(64);
  posts[6]={...posts[0],ref:'b'.repeat(64),sent:posts[6].sent};
  const digest=require('node:crypto').createHash('sha256').update('academy:'+posts[0].ref).digest('hex');
  await page.routeWebSocket('**/*',socket=>{unexpected.push('socket');return socket.close()});
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.origin==='https://passport.test'){
    const file=path.resolve('dist',url.pathname==='/'?'index.html':'.'+url.pathname);
    if(!file.startsWith(path.resolve('dist')+path.sep)||!fs.existsSync(file))return route.abort();
    if(file.endsWith('/alliance-chat.js')){
     const source=fs.readFileSync(file,'utf8');
     return route.fulfill({contentType:'text/javascript',body:source.replace(/const factoryMatch='[a-f0-9]{64}'/,"const factoryMatch='"+digest+"'")});
    }
    return route.fulfill({path:file});
   }
   if(url.hostname==='portal.join1616.com'||url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com')return route.abort();
   if(url.hostname!=='dycbjythqwumyzseskfh.supabase.co'){unexpected.push(url.hostname);return route.abort();}
   if(req.method()!=='POST')return route.fulfill({json:{}});
   const {action,kind,pinned,label,before}=req.postDataJSON();
   let json={};
   if(action==='member-intake-get')json={playerName:'Sage',current:{profession:'Engineer',totalHeroPower:130000000,squads:[],updatedAt:new Date().toISOString()}};
   if(action==='member-leaderboards')json={home:{week:'2026-12-07',vs:[],donations:[],personal:{},storms:[],meteorite:[]}};
   if(action==='member-content'||action==='member-trains')json=[];
   if(action==='member-absence-list')json={records:[]};
   if(kind==='nvsp-announcements'){
    reads.push({pinned,label,before});
    assert.equal(action,'member-content');assert.equal(req.headers()['x-nova-session'],'Bearer '+session);
    if(mode==='denied')return route.fulfill({json:{allowed:false}});
    if(mode==='failure')return route.fulfill({status:503,json:{error:'Unavailable'}});
    if(mode==='wrong-feed')return route.fulfill({json:[]});
    if(mode==='private')return route.fulfill({json:{allowed:true,canManage:false,posts:[{...posts[0],private:true}]}});
    if(delayed)await delayed.promise;
    const source=mode==='empty'?[]:mode==='single'?posts.slice(0,1):posts;
    const matching=source.filter(p=>(!pinned||p.pinned)&&(!label||p.labels.includes(label)));
    const from=before?matching.findIndex(p=>p.ref===before)+1:0;
    json={allowed:true,canManage:false,total:source.length,labels:['CS/DS'],pins:source.filter(p=>p.pinned).map(p=>p.ref),posts:matching.slice(from,from+25),more:from+25<matching.length};
   }
   return route.fulfill({json});
  });
  try{
   await page.goto(width===1270?'https://passport.test/intake.html':'https://passport.test/');
   const box=page.locator('#announcements .alliance-chat'),rows=box.locator('.chat-row');
   const previews=page.locator('#home .nv-announce'),preview=previews.first();
   await page.locator('#nova-entry').waitFor({state:'hidden'});
   assert.equal(await page.locator('#home .alliance-chat').count(),0);
   if(width===390){
    assert.equal(await preview.isVisible(),false);
    await page.locator('.brief-menu').click();
    await page.locator('#nv-nav [data-view=announcements]').click();
    const retry=box.locator('.chat-feed>button');
    await box.getByText(/active NvSP/).waitFor();
    const deniedReads=reads.length;
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForTimeout(100);
    assert.equal(reads.length,deniedReads,'A denial must wait for an explicit retry');
    assert.equal(await rows.count(),0);
    for(const step of ['failure','wrong-feed','private','ready']){
     mode=step;await retry.click();
     if(step!=='ready')await box.getByText('Could not load announcements').waitFor();
    }
   }else{
    await preview.waitFor();
    assert.match(await preview.innerText(),/rally point/i,'The pinned post takes priority over the newer post');
    const beforeOpen=reads.length;
    assert.equal(await previews.count(),25,'All recent messages should be reachable from Home');
    const list=page.locator('#home .nv-messages');
    assert(await list.evaluate(n=>n.scrollHeight>n.clientHeight&&n.scrollWidth===n.clientWidth));
    assert.equal(await page.locator('.nv-news-count').innerText(),'25');
    const heading=page.locator('.nv-news-title'),initial=await heading.boundingBox();
    if(width===320){
     const finger=await page.context().newCDPSession(page);
     const {x,y}=await list.boundingBox();
     const touch=(type,offset)=>finger.send('Input.dispatchTouchEvent',{type,touchPoints:offset?[{x:x+60,y:y+offset}]:[]});
     await touch('touchStart',135);
     for(const offset of [110,85,60,35,10])await touch('touchMove',offset);
     await page.waitForFunction(()=>document.querySelector('.nv-messages').scrollTop>0);
     await touch('touchEnd');
     assert.deepEqual(await heading.boundingBox(),initial);
    }
    await preview.focus();
    await page.keyboard.press('End');
    assert(await previews.last().evaluate(e=>e===document.activeElement&&e.tabIndex===0));
    assert.equal(await list.locator('button[tabindex="0"]').count(),1);
    assert(await list.evaluate(n=>n.scrollTop>0));
    assert.deepEqual(await heading.boundingBox(),initial);
    await page.keyboard.press('ArrowUp');
    assert(await previews.nth(23).evaluate(e=>e===document.activeElement));
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await box.waitFor();
    assert.equal(reads.length,beforeOpen,'Navigating from the preview must reuse the same feed');
   }
   await rows.nth(24).waitFor();
   assert.equal(await page.locator('.view-tabs .season-prep').getAttribute('href'),'https://join1616.com/S5');
   const guide=rows.first().locator('.chat-guide');
   assert.equal(await box.locator('.chat-guide').count(),1);
   assert.equal(await guide.getAttribute('href'),'https://join1616.com/S5/coffee-factories/?lang=en');
   assert.match(await guide.getAttribute('rel'),/noreferrer/);
   assert.equal(await rows.first().locator('.chat-text').textContent(),posts[0].text);
   const expand=box.locator('.chat-expand'),reader=box.locator('#alliance-reader');
   assert.equal(await expand.getAttribute('aria-expanded'),'true');
   if(width!==390)assert.equal(await rows.nth(1).evaluate(e=>e===document.activeElement),true);
   await expand.press('Enter');await rows.nth(2).waitFor({state:'detached'});
   assert.equal(await rows.count(),2);
   assert.equal(await expand.getAttribute('aria-expanded'),'false');
   assert.equal(await expand.getAttribute('aria-controls'),'alliance-reader');
   assert.equal(await reader.isVisible(),false);
   assert.equal(await box.locator('.chat-bubble,.chat-avatar,.chat-copy').count(),0);
   assert.match(await rows.first().innerText(),/shields before reset/);
   const scene=()=>box.evaluate(el=>{
    const style=getComputedStyle(el);
    return [style.backgroundImage,style.backgroundColor,style.color];
   });
   const toggle=()=>page.locator('button.md-theme').evaluate(el=>el.click());
   // Restore the original feed colours on the second theme switch.
   const light=await scene();
   assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
   await toggle();
   assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
   assert.notDeepEqual(await scene(),light);
   await toggle();
   assert.deepEqual(await scene(),light);
   const shot=async name=>{
    if(process.env.NOTICE_SHOTS)await box.screenshot({path:path.join(process.env.NOTICE_SHOTS,name+'-'+width+'.png')});
   };
   await shot('members');
   await toggle();await shot('members-dark');await toggle();
   const beforeOpen=reads.length;
   await expand.press('Enter');await rows.nth(24).waitFor();
   assert.equal(await expand.getAttribute('aria-expanded'),'true');
   assert.equal(await reader.isVisible(),true);
   assert.equal(await expand.evaluate(e=>e===document.activeElement),true);
   await page.keyboard.press('Tab');
   const activeFilter=box.locator('.chat-filter button[aria-pressed=true]');
   assert(await activeFilter.evaluate(e=>{
    const css=getComputedStyle(e);
    return e.matches(':focus-visible')&&css.outlineStyle!=='none'&&css.outlineColor!==css.backgroundColor;
   }),'Keyboard focus must remain visible on the selected filter');
   await page.keyboard.press('Escape');await rows.nth(2).waitFor({state:'detached'});
   assert.equal(await expand.evaluate(e=>e===document.activeElement),true);
   await rows.nth(1).press('Space');await rows.nth(24).waitFor();
   assert.equal(await rows.nth(1).evaluate(e=>e===document.activeElement),true);
   assert.equal(reads.length,beforeOpen,'Expanding previews must reuse the existing response');
   await shot('reader');
   const feed=box.locator('.chat-feed'),search=box.locator('.chat-search');
   assert.equal(await feed.getAttribute('tabindex'),'0');
   assert.equal(await rows.first().locator('.chat-day').innerText(),'Dec 20, 2026');
   assert.equal(await rows.first().locator('time').innerText(),'12:00');
   assert.equal(await rows.nth(6).locator('.chat-day').isVisible(),false);
   assert.equal(await rows.nth(7).locator('.chat-day').innerText(),'Dec 19, 2026');
   assert.match(await feed.evaluate(n=>getComputedStyle(n).backgroundImage),/conversation.svg/);
   const height=await feed.evaluate(n=>n.clientHeight);
   await search.fill('rally point');
   assert.equal(await box.locator('.chat-day:visible').count(),1);
   assert(await rows.nth(1).locator('.chat-day').isVisible());
   await search.fill('no-match');
   assert.equal(await feed.evaluate(n=>n.clientHeight),height);
   assert.match(await feed.innerText(),/No matches/);
   await search.press('Escape');
   assert.equal(await rows.nth(1).locator('.chat-day').isVisible(),false);
   assert.equal(await box.locator('select').evaluate(n=>n.clientHeight<48),true);
   await feed.focus();await page.keyboard.press('PageDown');
   await page.waitForFunction(()=>document.querySelector('.chat-feed').scrollTop>0);
   await rows.first().locator('.chat-copy').click();assert.equal(await page.evaluate(()=>window.copied),posts[0].text);
   const long=rows.nth(2).locator('button[aria-expanded]');
   await long.press('Space');assert.equal(await long.getAttribute('aria-expanded'),'true');
   await long.press('Space');assert.equal(await long.getAttribute('aria-expanded'),'false');
   await box.locator('.chat-filter button').last().click();await rows.first().getByText(posts[1].name).waitFor();
   assert.equal(await rows.count(),2);
   await box.locator('select').selectOption('CS/DS');
   await box.getByText('No messages here yet').waitFor();
   assert.equal(await box.isVisible(),true,'Empty filtered lists keep their controls');
   await expand.press('Space');await expand.press('Space');
   assert.equal(await box.locator('select').inputValue(),'CS/DS');
   await box.locator('select').selectOption('');await rows.nth(1).waitFor();
   await box.locator('.chat-filter button').first().click();await rows.nth(24).waitFor();
   const beforeMore=reads.length;
   await box.locator('.chat-more').click();await rows.nth(40).waitFor();
   assert.equal(reads.length,beforeMore+1);assert.equal(reads.at(-1).before,posts[24].ref);
   await box.locator('select').selectOption('CS/DS');await rows.nth(1).waitFor({state:'detached'});
   assert.equal(await rows.count(),1);assert.equal(await rows.locator('.chat-text b').count(),0);
   assert.equal(await box.evaluate(node=>node.scrollWidth<=node.clientWidth+1),true);
   if(width===1270){
    // A second choice while the archive is clearing its filter wins.
    const home=page.locator('#nv-nav [data-view=home]');
    await home.click();
    delayed=Promise.withResolvers();
    const initialReads=reads.length;
    await previews.nth(8).click();
    await home.click();
    await previews.nth(12).click();
    delayed.resolve();delayed=null;
    await rows.nth(24).waitFor();
    assert.equal(reads.length,initialReads+1);
    const selected=rows.nth(12);
    assert(await selected.evaluate(e=>e===document.activeElement));
    assert.equal(await selected.locator('[aria-expanded]').getAttribute('aria-expanded'),'true');
    assert(await selected.evaluate(e=>{
     const r=e.getBoundingClientRect(),feed=e.parentElement.getBoundingClientRect();
     return r.y>=feed.y-1&&r.y<feed.bottom&&r.y<innerHeight;
    }));
    // An incoming post cannot collapse or redirect the message being read.
    posts.unshift({...posts[1],ref:'new',text:'New arrival'});
    await page.clock.setFixedTime(new Date(Date.now()+62000));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await rows.first().getByText('New arrival').waitFor();
    assert(await rows.nth(13).evaluate(e=>e===document.activeElement));
    assert.equal(await rows.nth(13).locator('[aria-expanded]').getAttribute('aria-expanded'),'true');
    await home.click();
    assert(await page.locator('.nv-messages').evaluate(n=>n.scrollTop>0));
    // Refresh while the archive is hidden and verify text is measured when visible.
    posts[1]={...posts[1],text:'Refresh while away. '+'Long text '.repeat(80)};
    await page.clock.setFixedTime(new Date(Date.now()+124000));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.locator('#home .nv-announce').filter({hasText:'Refresh while away'}).waitFor();
    await page.locator('.nv-news-title').click();
    const refreshed=rows.nth(1).locator('button[aria-expanded]');
    await refreshed.waitFor();await refreshed.click();
    assert.equal(await refreshed.getAttribute('aria-expanded'),'true');
    await page.setViewportSize({width:320,height:844});
    await page.waitForFunction(()=>[...document.querySelectorAll('.chat-text.clamp')].every(n=>
      n.scrollHeight<=n.clientHeight+1||n.closest('article').querySelector('button[aria-expanded]')));
    assert.equal(await refreshed.getAttribute('aria-expanded'),'true');
    await page.setViewportSize({width,height:960});
    mode='single';await page.reload();await rows.first().waitFor();
    assert.equal(await rows.count(),1);
    assert(await reader.isVisible());
    await expand.click();await reader.waitFor({state:'hidden'});
    await expand.click();await reader.waitFor();
    assert.equal(await rows.count(),1);
    mode='empty';
    const finished=page.waitForResponse(response=>response.request().method()==='POST'&&response.request().postData()?.includes('nvsp-announcements'));
    await page.reload();await finished;
    await page.locator('#nova-entry').waitFor({state:'hidden'});
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    assert.equal(await box.isVisible(),false);assert.equal(await rows.count(),0);
    await page.locator('.view-tabs [data-view=home]').click();
    assert.equal(await preview.isVisible(),false);
   }
   assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
   console.log('Announcement strip, permissions, keyboard, filters, empty states and 41 posts passed at',width);
  }catch(e){console.log(errors,unexpected);throw e;}
  finally{await page.close();}
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
