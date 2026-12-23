// Use an isolated origin with the built Pages files and simulated member data.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:850}});
  page.setDefaultTimeout(3500);
  const files=[],errors=[],writes=[];
  let release,fail=false,record=null;
  const pending=new Promise(resolve=>release=resolve);
  let current={revision:7,updatedAt:new Date().toISOString(),profession:'Engineer',preferredLanguage:'en',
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
   if(body.action==='member-support-get')return route.fulfill({json:{record}});
   if(body.action==='member-support-save'){
    writes.push(body);
    record={...body,revision:body.revision+1};
    return route.fulfill({json:{record}});
   }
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
  release();
  if(!await at('.view-tabs [data-view=details]').isVisible())await at('.brief-menu').click();
  await at('.view-tabs [data-view=details]').click();
  const panel=at('#member-support'),access=panel.locator('select'),contacts=panel.locator('[name=contacts]');
  await panel.locator('summary').press('Enter');
  await access.waitFor();assert.equal(await contacts.evaluate(e=>e.checkValidity()),false);
  await access.selectOption('named');
  await panel.locator('[name=players]').fill('Rose, Juniper');
  await contacts.fill('River');
  for(const theme of ['dark','light']){
   await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
   if(process.env.QA_DIR)await panel.screenshot({path:process.env.QA_DIR+'/support-'+theme+'-'+width+'.png'});
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }
  await panel.locator('[type=submit]').click();
  await panel.getByText('Saved',{exact:true}).waitFor();
  assert.equal(record.contacts,'River');
  assert.equal(record.players,'Rose, Juniper');
  await access.selectOption('shared');
  assert.ok(await panel.locator('[name=players]').isHidden());
  await panel.locator('[type=submit]').click();
  await panel.getByText('Saved',{exact:true}).waitFor();
  assert.equal(record.players,'');
  assert.equal(record.revision,2);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 }finally{await browser.close()}
})();
