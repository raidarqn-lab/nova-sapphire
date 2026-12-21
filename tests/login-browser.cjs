// Uses the real sign-in UI with a local-only fixture for the member service.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

const root=path.resolve('public');
const origin='https://passport.test';
const shots=process.env.LOGIN_PREVIEW;
if(shots)fs.mkdirSync(shots,{recursive:true});

(async()=>{
 const browser=await chromium.launch({
  executablePath:process.env.CHROME_BIN,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']
 });
 try{
  const page=await browser.newPage({serviceWorkers:'block',colorScheme:'light',reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[];
  const requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const request=route.request(),url=new URL(request.url());
   if(url.origin!==origin){errors.push('unexpected destination');return route.abort()}
   if(url.pathname==='/manual-auth-config.js')return route.fulfill({
    contentType:'text/javascript',
    body:'export const manualAuth={endpoint:"/fixture",anonKey:"fixture"};'
   });
   if(url.pathname==='/fixture'&&request.method()==='POST'){
    const {action,username}=request.postDataJSON();
    requests.push({action,username});
    if(requests.length===1)return route.fulfill({status:401,json:{code:'invalid_credentials'}});
    return route.fulfill({json:{token:'b'.repeat(64),expiresAt:'2099-01-01',user:{id:'test',username:'sample',playerName:'Mira'}}});
   }
   if(url.pathname==='/intake.html')return route.fulfill({contentType:'text/html',body:'<p>Member area</p>'});
   const file=path.resolve(root,'.'+url.pathname);
   if(file.startsWith(root+path.sep)&&fs.existsSync(file))return route.fulfill({path:file});
   errors.push(url.pathname);
   return route.abort();
  });
  const get=selector=>page.locator(selector);
  await page.goto(origin+'/login.html?lang=en#rules-pvp-6');
  assert.equal(await get('#password').getAttribute('type'),'password');
  const motion=()=>get('#submit svg').evaluate(icon=>getComputedStyle(icon).animationName);
  await get('#submit').hover();
  assert.equal(await motion(),'none');
  await page.mouse.move(0,0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await get('#reveal').focus();
  await page.keyboard.press('Tab');
  assert.equal(await motion(),'ticket-pulse');
  await page.emulateMedia({reducedMotion:'reduce'});
  const languages=await get('#language option').evaluateAll(list=>list.map(option=>option.value));
  assert.ok(languages.includes('ar')&&languages.includes('en'));
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width===1440?900:844});
   for(const theme of ['light','dark']){
    if(await get('html').getAttribute('data-theme')!==theme)await get('.md-theme').click();
    await page.mouse.move(0,0);
    assert.equal(await get('html').getAttribute('data-theme'),theme);
    for(const language of languages){
     await get('#language').selectOption(language);
     assert.equal(await get('html').getAttribute('lang'),language);
     assert.equal(await get('html').getAttribute('dir'),language==='ar'?'rtl':'ltr');
     assert.ok(await get('#help-label').textContent());
     assert.ok(await get('#reveal').getAttribute('aria-label'));
     await page.evaluate(()=>document.fonts.ready);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,[theme,width,language].join(' '));
     if(shots&&language==='en'&&width>320)await page.screenshot({path:path.join(shots,'login-'+theme+'-'+width+'.png'),fullPage:true});
    }
   }
  }
  await get('#language').selectOption('es');
  await get('#help summary').focus();
  await page.keyboard.press('Enter');
  assert.equal(await get('#help p').isVisible(),true);
  await page.keyboard.press('Space');
  assert.equal(await get('#help p').isVisible(),false);
  await get('#username').fill('Sample');
  await get('#password').fill('test-only-000');
  await get('#reveal').click();
  assert.equal(await get('#password').getAttribute('type'),'text');
  await get('#submit').click();
  await get('#status.error').waitFor();
  assert.equal(await get('#password').getAttribute('type'),'password');
  assert.equal(await get('#password').inputValue(),'');
  assert.equal(await get('#help p').isVisible(),true);
  await get('#password').fill('test-only-000');
  await get('#submit').click();
  await page.waitForURL(origin+'/intake.html?lang=es#rules-pvp-6');
  assert.deepEqual(requests,Array(2).fill({action:'login',username:'sample'}));
  for(const flag of ['passwordChanged','usernameChanged']){
   await page.goto(origin+'/login.html?lang=fr&'+flag+'=1');
   assert.ok(await get('#status').textContent());
  }
  assert.deepEqual(errors,[]);
  console.log('PASS sign-in, recovery and rule link in both themes, '+languages.length+' languages');
 }finally{await browser.close()}
})();
