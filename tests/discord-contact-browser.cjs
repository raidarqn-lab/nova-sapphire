const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
 const page=await browser.newPage();
 page.setDefaultTimeout(3800);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'test-only'})));
 let discord,fail=false,dig=null;
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.hostname==='passport.test'){
   const file=path.resolve('dist','.'+url.pathname);
   if(!file.startsWith(path.resolve('dist')+'/')||!fs.existsSync(file))return route.abort();
   return route.fulfill({path:file});
  }
  if(req.method()!=='POST')return route.abort();
  const {action,data,revision}=req.postDataJSON();
  if(action==='member-intake-save'&&data.digAlerts===false){
   dig={enabled:false,pending:true};
   return route.fulfill({json:{dig}});
  }
  if(action==='member-intake-save'){
   if(fail)return route.fulfill({status:409,json:{code:'record_changed'}});
   assert.deepEqual(Object.keys(data),['discordUsername']);
   assert.equal(revision,discord.revision);
   discord={asked:true,username:data.discordUsername||null,revision:revision+1};
   return route.fulfill({json:{ok:true,discord}});
  }
  const replies={'member-intake-get':{playerName:'Sage',current:null,discord,dig},'member-win-win-get':{matches:[]},
   'member-trains':[],'member-absence-list':{records:[]},'member-leaderboards':{home:{week:'2026-12-07',vs:[],donations:[],storms:[],meteorite:[]}}};
  return route.fulfill({json:replies[action]||{}});
 });
 const at=s=>page.locator(s);
 const dialog=at('.discord-prompt'),input=dialog.locator('input'),save=dialog.locator('button[type=submit]');
 for(const lang of ['ar','de','es','fr','id','ko','pt','vi','zh-CN','zh-TW','en']){
  discord={asked:false,username:null,revision:0};
  const width=lang==='fr'?1440:lang==='ar'?320:390;
  await page.setViewportSize({width,height:780});
  await page.goto('https://passport.test/intake.html?lang='+lang);
  await dialog.waitFor();
  await dialog.locator('summary').click();
  assert.equal(await dialog.locator('li').count(),2);
  assert.equal(await dialog.locator('mark').innerText(),'nova.sage');
  assert.equal(await at('#details-form').count(),0);
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(lang!=='en'){
   assert.notEqual(await dialog.locator('h2').innerText(),'Add your Discord username');
   await dialog.locator('button[type=button]').click();
   await dialog.waitFor({state:'hidden'});
   assert.deepEqual(discord,{asked:true,username:null,revision:1});
  }
 }
 await input.fill('Sage#1234');await save.click();
 assert.equal(discord.asked,false);
 await input.fill('@Nova.Sage');fail=true;await save.click();
 await dialog.locator('[role=status]').filter({hasText:/changed/i}).waitFor();
 fail=false;await save.click();await dialog.waitFor({state:'hidden'});
 assert.equal(discord.username,'nova.sage');
 await page.reload();await at('#nova-entry').waitFor({state:'hidden'});
 assert.equal(await dialog.count(),0);
 await at('.brief-nav button:nth-child(4)').click();
 const field=at('#discord-info input');
 assert.equal(await field.inputValue(),'nova.sage');
 await field.fill('');await at('#discord-info button').click();
 await at('#discord-info [role=status]').filter({hasText:/saved/i}).waitFor();
 assert.equal(discord.username,null);
 assert.equal(await at('#dig-alerts').count(),0);
 dig={enabled:true,pending:false};
 await page.reload();await at('#nova-entry').waitFor({state:'hidden'});
 await at('.brief-nav button:nth-child(4)').click();
 const toggle=at('#dig-alerts input');
 await toggle.waitFor();
 assert(await toggle.isChecked());
 await toggle.click();
 await at('#dig-alerts [role=status]').filter({hasText:/minute/}).waitFor();
 assert(!await toggle.isChecked());
 assert.equal(dig.enabled,false);
 assert.deepEqual(errors,[]);
 console.log('11 localized prompts, illustration, skip, invalid, conflict, save, no repeat, edit and clear passed');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
