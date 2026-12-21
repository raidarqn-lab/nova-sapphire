// Run with Playwright from the repository root. All requests use local fixtures.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
  for(const scenario of ['normal','error','deep','slow']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:scenario==='deep'?'reduce':'no-preference'});
   page.setDefaultTimeout(5000);
   const documents=[],calls=[],errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const scripts=Promise.withResolvers(),access=Promise.withResolvers(),content=Promise.withResolvers();
   const requested=Promise.withResolvers(),loading=Promise.withResolvers();
   const system=scenario==='deep'||scenario==='slow'?'dark':'light';
   const saved=scenario==='normal'?'dark':scenario==='deep'?'light':null;
   await page.emulateMedia({colorScheme:system});
   if(saved)await page.addInitScript(theme=>localStorage.setItem('nvsp-theme',theme),saved);
   await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'test-only'})));
   const root=path.resolve('dist');
   await page.routeWebSocket('**/*',socket=>{errors.push('Unexpected socket');return socket.close()});
   await page.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url());
    if(req.isNavigationRequest())documents.push(url.pathname);
    if(url.hostname==='portal.test'){
     const file=path.resolve(root,'.'+url.pathname);
     if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
     if(url.pathname==='/intake.js')await scripts.promise;
     return route.fulfill({path:file});
    }
    if(url.hostname!=='dycbjythqwumyzseskfh.supabase.co'||req.method()!=='POST')return route.abort();
    const {action,kind}=req.postDataJSON();
    calls.push(action);
    if(action==='member-intake-get'){
     requested.resolve();
     await access.promise;
     if(scenario==='error')return route.fulfill({status:403,json:{error:'Access denied'}});
     return route.fulfill({json:{playerName:'Sage',current:null}});
    }
    if(action==='member-trains'){
     loading.resolve();
     await content.promise;
    }
    return route.fulfill({json:action==='member-trains'?[]:{records:[],matches:[]}});
   });
   const screen=page.locator('#nova-entry'),hidden=page.locator('.welcome');
   const target='/intake.html';
   await page.goto('https://portal.test'+target+(scenario==='deep'?'#absences':''),{waitUntil:'commit'});
   await screen.waitFor();
   // Keep intake.js blocked. The very first frame already needs the user's
   // theme, including when it differs from the device's preference.
   const surface=()=>screen.evaluate(n=>getComputedStyle(n).backgroundColor);
   const firstColor=await surface();
   assert.equal(await page.locator('html').getAttribute('data-theme'),saved||system);
   assert.equal(firstColor,await page.locator('html').evaluate(n=>getComputedStyle(n).backgroundColor));
   const label=screen.getByRole('status');
   assert(await label.isVisible());
   assert.equal(await label.innerText(),'Loading…');
   await page.waitForSelector('.welcome',{state:'attached'});
   assert.equal(await hidden.isVisible(),false);
   assert.equal(await page.locator('#nova-entry a').isVisible(),false);
   if(scenario==='slow'){
    const retry=page.locator('#nova-entry a');
    await retry.evaluate(el=>el.getAnimations().forEach(anim=>anim.finish()));
    assert(await retry.isVisible());
   }
   scripts.resolve();
   await Promise.race([requested.promise,page.waitForTimeout(5000).then(()=>{throw Error('No access request');})]);
   assert(await screen.isVisible());
   assert.equal(await surface(),firstColor,'splash changed color while the session was checked');
   assert.equal(await hidden.isVisible(),false);
   access.resolve();
   if(scenario==='normal'||scenario==='slow'){
    await Promise.race([loading.promise,page.waitForTimeout(5000).then(()=>{throw Error('No content request');})]);
    // The secondary request is still blocked. Navigation must work now.
    await screen.waitFor({state:'hidden',timeout:1200});
    assert.equal(calls.includes('member-absence-list'),false);
    if(scenario==='slow'){
     await page.locator('.brief-menu').click();
     await page.locator('.view-tabs [data-view=absences]').click();
     await page.locator('#absences').waitFor();
     await page.locator('.view-tabs [data-view=home]').click();
    }
   }
   if(scenario!=='slow')content.resolve();
   await screen.waitFor({state:'hidden'});
   if(scenario==='slow')content.resolve();
   assert.equal(await page.locator('#nova-entry a').isVisible(),false);
   await page.locator(scenario==='error'?'#status.error':scenario==='deep'?'#absences':'#home .nv-schedule').waitFor();
   const concealed=scenario==='error'?page.locator('#workspace'):hidden;
   assert.equal(await concealed.isVisible(),false);
   assert.deepEqual(documents,[target]);
   assert.equal(calls.filter(c=>c==='member-intake-get').length,1);
   if(scenario==='slow')assert.equal(calls.filter(c=>c==='member-trains').length,1);
   assert.deepEqual(errors,[]);
   console.log(scenario,'passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
