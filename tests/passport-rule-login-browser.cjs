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
 console.log('PASS Passport keeps the rules section and language through sign-in');
 }finally{await browser.close();}
})();
