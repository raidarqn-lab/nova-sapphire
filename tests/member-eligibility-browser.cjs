// Offline integration check against the published Pages layout. Intercept every request.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
 try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:920},serviceWorkers:'block',reducedMotion:'reduce',hasTouch:width<700});
  page.setDefaultTimeout(4500);
  const errors=[],writes=[],reads=[];
  const today='2026-12-31';
  let mode='normal';
  const entries=['canyon','desert','rotation','awards'].map((category,i)=>({
   category,id:'12345678-1111-4000-a000-00000000000'+i,version:1,reviewStatus:null,incidentOn:i<2?'2026-12-30':null,
   reason:['no-show','late-withdrawal','performance','donations'][i],eligibleOn:i===2?null:i===3?'2027-01-18':'2027-01-12',
   position:i===2?84:null,startsOn:i===3?'2027-01-04':null,award:i===3?'all':null,note:'PRIVATE EXTRA',daily:[123456]
  }));
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'test-only'})));
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.origin==='https://passport.test'){
    const file=path.resolve('dist','.'+url.pathname);
    if(!file.startsWith(path.resolve('dist')+'/')||!fs.existsSync(file))return route.abort();
    return route.fulfill({path:file});
   }
   if(req.method()!=='POST')return route.abort();
   const body=req.postDataJSON();
   if(body.action.startsWith('member-eligibility-')){
    assert.equal(req.headers()['x-nova-session'],'Bearer test-only');
    if(body.action==='member-eligibility-list'){
     reads.push(body);assert.deepEqual(Object.keys(body),['action']);
     if(mode==='deny')return route.fulfill({status:403,json:{error:'Forbidden'}});
    }else{
     writes.push(body);
     const row=entries.find(r=>r.id===body.id);
     row.reviewStatus='pending';row.version++;
     if(mode==='lost')return route.abort();
    }
    return route.fulfill({json:{allowed:true,today,entries:mode==='empty'?[]:entries}});
   }
   const responses={'member-intake-get':{playerName:'Sage',current:{profession:'Engineer',updatedAt:new Date().toISOString(),squads:[]}},
    'member-trains':[],'member-win-win-get':{matches:[],pair:{buddyName:'Juniper',role:'Engineer'}},
    'member-absence-list':{records:[]},'member-leaderboards':{home:{week:'2026-12-07',vs:[],donations:[],storms:[],meteorite:[]}}};
   return route.fulfill({json:responses[body.action]||{}});
  });
  const root=page.locator('.eligibility'),toggle=root.locator('.eligibility-toggle'),refresh=root.locator('.eligibility-refresh');
  await page.goto('https://passport.test/intake.html?lang=en');
  await page.locator('#nova-entry').waitFor({state:'hidden'});
  await root.getByText('Current and upcoming restrictions · 4').waitFor();
  assert.equal(reads.length,1);
  if(width<700)await toggle.tap();else await toggle.press('Enter');
  const entry=root.locator('article');
  await entry.first().waitFor();
  assert.match(await root.innerText(),/Queue position · 84/);
  assert.match(await root.innerText(),/Upcoming restriction/);
  assert.match(await root.innerText(),/All Awards Trains/);
  assert.match(await root.innerText(),/VS strategy and weekly donation requirements/);
  assert.doesNotMatch(await root.innerText(),/PRIVATE EXTRA|123456/);
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   if(process.env.QA_DIR)await root.screenshot({path:process.env.QA_DIR+'/eligibility-'+theme+'-'+width+'.png'});
   assert.ok(await root.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth+1));
  }
  await entry.nth(3).getByRole('button').click();
  await root.locator('textarea').fill('Please check this week.');
  await toggle.click();await toggle.click();
  assert.equal(await root.locator('textarea').inputValue(),'Please check this week.');
  await root.locator('[type=submit]').click();
  await entry.nth(3).getByText('Review requested').waitFor();
  assert.deepEqual(writes,[{action:'member-eligibility-review',id:entries[3].id,version:1,message:'Please check this week.'}]);
  mode='lost';
  await entry.first().getByRole('button').click();await root.locator('[type=submit]').click();
  await root.getByText(/Could not confirm/).waitFor();
  await refresh.click();await entry.first().getByText('Review requested').waitFor();
  assert.equal(writes.length,2);
  mode='deny';await refresh.click();await root.getByText('Unavailable').waitFor();
  assert.equal(await entry.count(),0);
  mode='empty';await refresh.click();await root.getByText('No active restrictions').waitFor();
  assert.deepEqual(errors,[]);
  await page.close();
 }
 }finally{await browser.close()}
})();
