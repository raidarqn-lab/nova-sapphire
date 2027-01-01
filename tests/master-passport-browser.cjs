// Run after scripts/build-pages.js. The opener is a synthetic Hub on a separate origin.
// The browser must not make any external request, even when authorization fails.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const hub='https://portal.join1616.com',site='https://nova.join1616.com';
async function verify(browser,width,theme){
 const phone=width<700;
 const context=await browser.newContext({viewport:{width,height:phone?844:940},hasTouch:phone,
  colorScheme:theme,reducedMotion:phone?'reduce':'no-preference',serviceWorkers:'block'});
 const errors=[],outside=[];
 try{
  context.setDefaultTimeout(5500);
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await context.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.origin===hub&&url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<button>Open Passport</button>'});
   if((url.origin===hub&&url.pathname==='/member-guides.json')||
      (url.hostname.endsWith('.supabase.co')&&/^\/rest\/v1\/rpc\/published_(alliance_rules|member_rule_settings)$/.test(url.pathname))){
    assert.ok(!req.headers()['x-nova-session']);
    return route.fulfill({status:403,json:{error:'Guide unavailable'}});
   }
   if(url.origin===site&&req.method()==='GET'){
    const file=path.resolve('dist','.'+url.pathname);
    if(file.startsWith(path.resolve('dist')+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file});
   }
   if(req.method()!=='GET'||!['image','font'].includes(req.resourceType()))outside.push(req.method()+' '+url.pathname);
   return route.abort();
  });
  const parent=await context.newPage();
  await parent.goto(hub);
  await parent.evaluate(site=>{
   const nonce=crypto.randomUUID();
   let child;
   window.actions=[];
   document.querySelector('button').onclick=()=>{child=window.open(site+'/intake.html?master='+nonce+'&lang=en','_blank')};
   addEventListener('message',event=>{
    const {type,nonce:key,id,action,body}=event.data||{};
    if(type!=='nova-master-request'||key!==nonce||event.origin!==site||event.source!==child)return;
    actions.push(action);
    const replies={
     check:{playerRef:'fixture'},open:{playerName:'Juniper',playerRef:'fixture',expiresAt:new Date(Date.now()+300000).toISOString()},
     'member-intake-get':{playerName:'Juniper',current:{profession:'Engineer',updatedAt:new Date().toISOString(),hqLevel:35,squads:[]}},
     'member-eligibility-list':{today:'2026-12-31',entries:[],allowed:true},
     'member-content':body.kind?{allowed:true,canManage:false,posts:[],pins:[],labels:[],more:false}:[],
     'member-trains':[],'member-absence-list':{records:[]},'member-win-win-get':{matches:[]},
     'member-leaderboards':{home:{week:'2026-12-07',vs:[],donations:[],storms:[],meteorite:[]}}
    };
    const reply={type:'nova-master-response',nonce,id,status:200,data:replies[action]||{}};
    if(action==='open')child.postMessage({...reply,nonce:'invalid',data:{...reply.data,playerName:'Wrong player'}},site);
    child.postMessage(reply,site);
   });
  },site);
  const popup=parent.waitForEvent('popup');
  await parent.getByRole('button').click();
  const child=await popup;
  await child.locator('#workspace').waitFor();
  const exit=child.locator('#master-passport button:last-child');
  await exit.waitFor();
  const check=async()=>{
   assert.equal(new URL(child.url()).origin,site);
   assert.equal(await child.evaluate(()=>sessionStorage.getItem('nova-member-session-v1')),null);
   assert.match(await child.locator('body').innerText(),/Juniper/);
   assert.doesNotMatch(await child.locator('body').innerText(),/Wrong player/);
   assert.ok(await child.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.ok(await exit.evaluate(e=>e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().bottom<=innerHeight));
  };
  await check();
  if(process.env.QA_DIR)await child.screenshot({path:path.join(process.env.QA_DIR,'master-'+theme+'-'+width+'.png')});
  for(const view of ['details','home']){
   if(phone&&!(await child.locator('#nv-nav').isVisible()))await child.locator('.brief-menu:visible').first().tap();
   const tab=child.locator('button[data-view="'+view+'"]:visible').first();
   if(phone)await tab.tap();else await tab.press('Enter');
   await child.locator('#workspace[data-view="'+view+'"]').waitFor();
   await check();
  }
  await child.reload();
  await child.locator('#workspace').waitFor();
  await check();
  await exit.click();
  await parent.waitForFunction(()=>actions.includes('exit'));
  const actions=await parent.evaluate(()=>window.actions);
  assert.ok(actions.includes('member-intake-get'));
  assert.equal(actions.filter(x=>x==='exit').length,1);
  assert.deepEqual(outside,[]);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--disable-sync','--disable-component-update']});
 try{for(const width of [1440,390])for(const theme of ['light','dark'])await verify(browser,width,theme)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
