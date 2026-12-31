const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
 const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});page.setDefaultTimeout(6000);
 const errors=[],guide=Promise.withResolvers();page.on('pageerror',e=>errors.push(e.message));
 await page.routeWebSocket('**/*',socket=>socket.close());
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.hostname==='passport.test'){
   const file=path.resolve('public','.'+url.pathname);
   return file.startsWith(path.resolve('public')+'/')&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  }
  if(url.pathname.endsWith('/member-guides.json'))await guide.promise;
  if(url.pathname.endsWith('/member-guides.json'))return route.fulfill({path:path.resolve('tests/member-guides.fixture.json')});
  if(request.method()!=='POST')return route.abort();
  const {action}=request.postDataJSON();
  const responses={login:{token:'b'.repeat(64),expiresAt:'2099-01-01',user:{id:'test',username:'sample',playerName:'Mira'}},
   'member-intake-get':{playerName:'Mira'},'member-trains':[],'member-absence-list':{records:[]},
   'member-leaderboards':{home:{week:'2026-12-14',vs:[],donations:[],storms:[],meteorite:[]}}};
  return route.fulfill({json:responses[action]||{cooldownDays:14}});
 });
 await page.goto('https://passport.test/intake.html?lang=es#rules-pvp-6');
 await page.locator('[name=username]').fill('sample');
 assert.match(page.url(),/login.html\?lang=es#rules-pvp-6$/);
 await page.locator('[name=password]').fill('test-only-000');
 await page.locator('#submit').click();
 await page.locator('#rules .nv-waiting').waitFor();
 assert.equal(await page.locator('.site-foot').isVisible(),false,'The footer flashed before the linked chapter arrived');
 guide.resolve();
 await page.locator('#rules:not([hidden]) #rules-pvp-6').waitFor();
 await page.locator('.site-foot').waitFor();
 await page.waitForFunction(()=>{
  const chapter=document.getElementById('rules-pvp-6'),top=chapter?.getBoundingClientRect().top;
  return chapter?.contains(document.activeElement)&&top>=0&&top<innerHeight;
 });
 assert.match(page.url(),/intake.html\?lang=es#rules-pvp-6$/);
 assert.deepEqual(errors,[]);
 // The guide used pale print colours behind Sapphire text. Check the rendered
 // foreground against the nearest painted surface, including inherited text.
 for(const theme of ['light','dark']){
  if(theme==='dark')await page.locator('.md-theme').evaluate(button=>button.click());
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:844});
   for(const [topic,selectors] of [
    ['pvp',['.guide-week h2','.guide-week dt','.guide-week>p:last-child']],
    ['train',['.rotation-monday h3','.rotation-track li','.rotation-hold','.guide-schedule-jump']]
   ]){
    await page.locator('.guide-tab[href="#rules-'+topic+'"]').click();
    await page.locator('#rules '+selectors[0]).first().waitFor();
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
    for(const selector of selectors){
     const ratio=await page.locator('#rules '+selector).first().evaluate(element=>{
      function luminance(rgb){
       const channels=rgb.match(/[\d.]+/g).slice(0,3).map(value=>{
        const c=Number(value)/255;
        return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;
       });
       return 0.2126*channels[0]+0.7152*channels[1]+0.0722*channels[2];
      }
      let surface=element;
      while(getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)')surface=surface.parentElement;
      const fg=luminance(getComputedStyle(element).color),bg=luminance(getComputedStyle(surface).backgroundColor);
      return (Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
     });
     assert.ok(ratio>=4.5,`${theme} ${width}px ${selector} has contrast ${ratio}`);
    }
   }
  }
 }
 assert.deepEqual(errors,[]);
 console.log('PASS Passport keeps the rules section and language through sign-in');
 }finally{await browser.close();}
})();
