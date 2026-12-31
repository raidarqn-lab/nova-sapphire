// Use an isolated origin with the built Pages files and simulated member data.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'});
  page.setDefaultTimeout(3500);
  const files=[],errors=[],writes=[];
  let release,fail=width===1440;
  const pending=new Promise(resolve=>release=resolve);
  let current={revision:7,updatedAt:new Date().toISOString(),profession:'Engineer',preferredLanguage:width===390?'pl':null,
   totalHeroPower:130000000,coupons:85,winWinUnlocked:true,
   squads:['Tank','Aircraft','Missile'].map(type=>({type,power:11000000})),
   planning:{isMainAccount:true,hasAlts:false,alts:[],timezone:'Asia/Seoul',hours:[],hasGifts:'no'}};
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'test-only'})));
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.hostname==='passport.test'){
    files.push(url.pathname);
    if(url.pathname==='/passport-details.html'){
     if(fail){fail=false;return route.fulfill({status:503,body:''});}
     await pending;
    }
    const file=path.resolve('dist','.'+url.pathname);
    if(!file.startsWith(path.resolve('dist')+'/')||!fs.existsSync(file))return route.abort();
    return route.fulfill({path:file});
   }
   if(req.method()!=='POST')return route.abort();
   const body=req.postDataJSON();
   if(body.action==='member-intake-save'){
    writes.push(body);
    current={...current,...body.data,revision:8};
   }
   const responses={'member-intake-get':{playerName:'Sage',current},'member-intake-save':{current},
    'member-trains':[],'member-win-win-get':{matches:[],pair:{buddyName:'Juniper',role:'Engineer'}},
    'member-absence-list':{records:[]},'member-leaderboards':{home:{week:'2026-12-07',vs:[],donations:[],storms:[],meteorite:[]}}};
   return route.fulfill({json:responses[body.action]||{}});
  });
  const at=s=>page.locator(s);
  await page.goto('https://passport.test/intake.html?lang=en');
  await at('#nova-entry').waitFor({state:'hidden'});
  if(!await at('#passport-search').isVisible())await at('.brief-menu').click();
  await at('#passport-search').fill('Coupon Store');
  const result=at('.search-result').filter({hasText:'Coupons & Premium Gifts'}).first();
  await result.waitFor();
  assert.equal(await at('#details-form').count(),0);
  assert.deepEqual(files.filter(f=>/^\/(passport-details\.|member-planning|base-catalog|weekly-availability|thp-field|member-pair-choice)/.test(f)),[]);
  await result.click();
  if(width===1440)await at('#details button').click();
  await at('#details[aria-busy=true]').waitFor();
  const home=at('.view-tabs [data-view=home]'),edit=at('button.md-edit:visible, #home-edit:visible, .view-tabs [data-view=details]:visible, .brief-edit:visible').first();
  if(width===1440){await home.click();await edit.click();}
  release();
  const coupons=at('#details-form [name=coupons]');
  if(width===1440){
   await at('#details-form').waitFor();
   assert.equal(await coupons.isVisible(),false,'An abandoned search must not reopen the editor');
   await at('#edit-coupons strong').click();
   assert.equal(await coupons.evaluate(el=>document.activeElement===el),true);
  }
  await coupons.waitFor();
  if(width===390)assert.equal(await page.evaluate(()=>document.activeElement.id),'details-coupons');
  const language=at('#preferred-language');
  assert.equal(await language.evaluate(el=>el.readOnly),true);
  assert.equal(await language.inputValue(),width===390?'Polski':'—');
  assert.equal(await coupons.inputValue(),'85');
  await coupons.fill('92');
  await home.click();
  await edit.click();
  if(width===390)await at('.brief-menu').click();
  await at('#language').selectOption('fr');
  assert.equal(await coupons.inputValue(),'92');
  assert.equal(await language.inputValue(),width===390?'Polski':'—');
  assert.equal(await at('#buddy-name').textContent(),'Juniper');
  await at('#save').click();
  await page.waitForFunction(()=>document.querySelector('#cover-coupons').textContent==='92');
  assert.equal(writes.length,1);
  assert(!Object.hasOwn(writes[0].data,'preferredLanguage'));
  assert.equal(writes[0].revision,7);
  assert.equal(writes[0].data.totalHeroPower,130000000);
  assert.equal(writes[0].data.planning.timezone,'Asia/Seoul');
  assert.equal(writes[0].data.squads[0].power,11000000);
  assert.equal(files.filter(f=>f==='/passport-details.html').length,width===1440?2:1);
  assert.equal(await at('#details-form').count(),1);
  assert.equal(await at('.view-tabs [data-view=password]').count(),0);
  assert.equal(await at('#details #details-account #password-form').count(),1);
  assert.ok((await at('#details-account-title').textContent()).trim());
  assert.equal(await at('#details-coupons #details-gifts').count(),1);
  for(const selector of ['#details-form','#details-form .squad-row']){
   const expected=selector==='#details-form .squad-row'?3:1;
   const layouts=await at(selector).evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).map(n=>getComputedStyle(n).gridTemplateColumns));
   for(const value of layouts)assert.equal(value.split(' ').length,expected,selector);
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log(width+'px lazy editor passed');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
