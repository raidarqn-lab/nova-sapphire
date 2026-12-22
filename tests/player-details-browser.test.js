// Offline member flow. Run with PLAYWRIGHT_MODULE and CHROME_BIN set.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {languages} from '../public/passport-language.js';
import {homeCopy} from '../public/passport-home-copy.js';

const options={skip:!process.env.PLAYWRIGHT_MODULE&&'Optional offline Playwright suite'};
const site='https://passport.test',root=path.resolve('public');
const profile=()=>({
 revision:7,updatedAt:new Date().toISOString(),profession:'Engineer',preferredLanguage:'en',winWinUnlocked:true,
 totalHeroPower:162800000,coupons:0,hqLevel:35,professionLevel:90,kills:2500001,
 squads:['Tank','Aircraft','Missile'].map((type,i)=>({type,power:52753456-i*2000000})),
 planning:{isMainAccount:true,hasAlts:false,alts:[],timezone:'Asia/Seoul',hours:[],hasGifts:'no'}
});
async function fixture(t,width=1440){
 const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,
  args:['--disable-background-networking','--disable-sync','--host-resolver-rules=MAP * ~NOTFOUND']});
 t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width,height:844},hasTouch:width<600,isMobile:width<600,
  serviceWorkers:'block',reducedMotion:width<600?'reduce':'no-preference',colorScheme:'light'});
 const errors=[],writes=[],calls=[];
 const state={current:profile(),playerName:'Juniper Sky',canChangePassword:true,sharedStatsSupported:true,baseCollectionSupported:true};
 const control={};
 page.setDefaultTimeout(5500);
 page.on('pageerror',e=>errors.push(e.message));
 await page.routeWebSocket('**/*',socket=>{errors.push('Unexpected socket');return socket.close()});
 await page.addInitScript(()=>{
  localStorage.setItem('nvsp-theme','dark');
  if(!location.search.includes('signin'))sessionStorage.setItem('nova-member-session-v1',JSON.stringify({token:'fixture'}));
 });
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin===site){
   if(url.pathname==='/passport-details.html'){
    if(control.failMarkup){control.failMarkup=false;return route.fulfill({status:503,body:''})}
    await control.markup?.promise;
   }
   const file=path.resolve(root,'.'+url.pathname);
   if(file.startsWith(root+path.sep)&&existsSync(file))return route.fulfill({path:file});
  }
  if(url.origin!=='https://dycbjythqwumyzseskfh.supabase.co'||req.method()!=='POST')return route.abort();
  const body=req.postDataJSON(),{action}=body;
  calls.push(action);
  const reply=json=>route.fulfill({json}),fail=(status,code)=>route.fulfill({status,json:{code}});
  if(action==='login')return reply({token:'c'.repeat(64),expiresAt:'2099-01-01',user:{id:'sample',username:'sample'}});
  if(action==='member-intake-get'){
   await control.refresh?.promise;
   if(control.denyRead)return fail(403,'not_member');
   if(control.failRead)return fail(400,'unavailable');
   return reply(state);
  }
  if(action==='member-win-win-get'){
   const first=calls.filter(key=>key===action).length===1;
   if(first)await control.firstPartner?.promise;
   if(control.noPartner)return reply({pair:null,matches:[]});
   return reply({pair:{buddyName:first?'Willow':'Pine',role:'Engineer'},matches:[]});
  }
  if(action==='member-intake-save'){
   writes.push(body);
   await control.save?.promise;
   if(control.denyWrite)return fail(403,'not_member');
   if(body.revision!==state.current.revision)return fail(409,'record_changed');
   state.current={...state.current,...body.data,revision:body.revision+1};
   return reply({current:state.current});
  }
  if(action==='member-trains')return reply([]);
  if(action==='member-leaderboards')return reply({home:{performance:{today:'2026-12-21',weeks:[]}}});
  if(action==='member-content')return reply(body.kind?{allowed:true,posts:[],pins:[],labels:[]}:[]);
  return reply({});
 });
 const at=selector=>page.locator(selector);
 let launch=0;
 const go=async (hash='#details',lang='en')=>{
  await page.goto(site+'/intake.html?launch='+(++launch)+'&lang='+lang+hash);
  await at('#nova-entry').waitFor({state:'hidden'});
 };
 return {at,go,page,state,control,calls,writes,errors};
}

test('Player Details keeps the requested panel, selection, draft and revision across late replies',options,async t=>{
 const {at,go,page,state,control,calls,writes,errors}=await fixture(t);
 control.firstPartner=Promise.withResolvers();
 control.failMarkup=true;
 await go('');
 await at('#passport-search').fill('Coupon Store');
 await at('.search-result').filter({hasText:'Coupons & Premium Gifts'}).first().press('Enter');
 await at('#details button').click();
 const coupon=at('#details-form [name=coupons]');
 await coupon.waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'details-coupons');
 assert.equal(await at('#cover-coupons').innerText(),'0');
 await at('#edit-power .pd-edit').click();
 assert.equal(await page.evaluate(()=>document.activeElement.name),'totalHeroPower');
 await at('#details-squads summary').press('Enter');
 assert.equal(await at('#squads').isVisible(),false);
 await at('#details-squads summary').press('Space');
 await at('#fourth').check();
 await at('[name=type4]').selectOption('Mixed');
 await at('[name=power4]').fill('32.75');
 await at('#details-hours summary').click();
 const slot=at('.availability-block').first();
 await slot.click();await slot.click();
 assert.equal(await slot.getAttribute('data-state'),'sometimes');
 const y=await page.evaluate(()=>scrollY);
 await at('#nv-nav [data-view=home]').click();
 await at('#nv-nav [data-view=details]').click();
 assert.equal(await page.evaluate(()=>scrollY),y);
 assert.equal(await slot.getAttribute('data-state'),'sometimes');
 await coupon.fill('91');
 control.save=Promise.withResolvers();control.refresh=Promise.withResolvers();
 const sent=page.waitForRequest(r=>r.postData()?.includes('member-intake-save'));
 await at('#save').click();await sent;
 assert.equal(await at('#save').isDisabled(),true);
 await coupon.fill('92');
 control.save.resolve();
 await at('#cover-coupons').filter({hasText:'91'}).waitFor();
 state.current={...state.current,revision:9,coupons:112};
 control.refresh.resolve();
 await at('#save:enabled').waitFor();
 await at('#buddy-name').filter({hasText:'Pine'}).waitFor();
 control.firstPartner.resolve();
 await page.waitForLoadState('networkidle');
 assert.equal(await at('#buddy-name').innerText(),'Pine');
 assert.equal(await coupon.inputValue(),'92');
 assert.equal(await at('#cover-coupons').innerText(),'112');
 assert.equal(writes.length,1);
 assert.equal(writes[0].data.squads[0].power,52753456);
 assert.equal(writes[0].data.squads[3].power,32750000);
 assert.equal(writes[0].data.planning.blocks[0].slots[0],2);
 assert.equal(writes[0].data.kills,2500001);
 await at('#save').click();
 await at('#dirty.error').waitFor();
 assert.equal(writes[1].revision,8);
 assert.equal(state.current.coupons,112);
 assert.equal(calls.filter(x=>x==='member-intake-save').length,2);
 assert.deepEqual(errors,[]);
});

test('Saved changes survive an unavailable refresh. Denied access clears the editor',options,async t=>{
 const {at,go,page,control,writes,errors}=await fixture(t,390);
 await go();
 await at('#edit-coupons strong').tap();
 const coupon=at('[name=coupons]');
 await coupon.fill('18');
 control.failRead=true;
 await at('#save').tap();
 await at('#dirty').filter({hasText:'All changes saved'}).waitFor();
 await at('#save:enabled').waitFor();
 assert.equal(await at('#cover-coupons').innerText(),'18');
 assert.equal(writes.length,1);
 control.denyRead=true;
 await coupon.fill('27');await at('#save').tap();
 await page.waitForURL('**/login.html*');
 assert.equal(await at('#details').count(),0);
 assert.equal(writes.length,2);
 assert.deepEqual(errors,[]);
});

test('Deep link through sign-in, first entry, stale interruption and local account validation',options,async t=>{
 const {at,go,page,control,state,calls,errors}=await fixture(t,390);
 await page.goto(site+'/intake.html?lang=en&signin=1#details');
 await at('#submit').waitFor();
 assert.equal(new URL(page.url()).hash,'#details');
 await at('[name=username]').fill('sample');
 await at('[name=password]').fill('sample-passphrase');
 await at('#submit').click();
 await at('#details-form').waitFor();
 assert.equal(new URL(page.url()).hash,'#details');
 assert.equal(calls.includes('member-leaderboards'),false);
 await at('#details-account summary').tap();
 await at('#password-form [name=current]').fill('sample-current');
 await at('#password-form [name=next]').fill('sample-password');
 await at('#password-form [name=confirm]').fill('incorrect-password');
 await at('#password-form button').tap();
 assert.equal(await page.evaluate(()=>document.activeElement.name),'confirm');
 assert.equal(calls.includes('member-password-change'),false);
 state.current.updatedAt='2020-01-01T00:00:00Z';
 control.markup=Promise.withResolvers();
 await go('');
 await at('#details[aria-busy=true]').waitFor();
 await at('#nv-nav [data-view=home]').tap();
 control.markup.resolve();
 await at('#details-form').waitFor({state:'attached'});
 assert.equal(await at('dialog.stale-reminder[open]').count(),0);
 assert.equal(await at('#home').isVisible(),true);
 state.current=null;state.prefill={coupons:0};control.noPartner=true;
 await go();
 await at('#details-form').waitFor();
 assert.equal(await at('#cover-thp').innerText(),'—');
 assert.equal(await at('#cover-coupons').innerText(),'0');
 await at('#buddy-name').filter({hasText:'No partner assigned yet'}).waitFor();
 await at('#save').tap();
 assert.equal(await page.evaluate(()=>document.activeElement.name),'type1');
 assert.deepEqual(errors,[]);
});

test('Player Details is usable with long translations and an opposite saved theme',options,async t=>{
 const {at,go,page,state,errors}=await fixture(t,320);
 state.playerName='Avery Winterfell del Valle · Nord';
 for(const lang of Object.keys(languages)){
  await go('#details',lang);
  await at('#details-name').waitFor();
  assert.equal(await at('#details-title').innerText().then(x=>x.toLowerCase()),homeCopy(lang)[1].toLowerCase());
  assert.equal(await at('html').getAttribute('data-theme'),'dark');
  assert.equal(await at('html').getAttribute('dir'),lang==='ar'?'rtl':'ltr');
  const metrics=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect();
   return {width:document.documentElement.scrollWidth,header:rect('#details .passport-cover').bottom,
    next:rect('.pd-stats').top,nav:rect('#nv-nav').height,lock:rect('#details-account .pd-symbol').width,
    motion:document.getAnimations().filter(a=>a.id.includes('nova-enter-details')).length};
  });
  assert.equal(metrics.width,320,lang);assert(metrics.next>metrics.header,lang);
  assert(metrics.lock<=36&&metrics.nav<80,lang);
  assert.equal(metrics.motion,0);
  await at('#edit-power').tap();
  assert.equal(await page.evaluate(()=>document.activeElement.name),'totalHeroPower');
  await at('#details-profession summary').tap();
  assert.equal(await at('[name=profession]').inputValue(),'Engineer');
 }
 assert.deepEqual(errors,[]);
});

test('A stale Passport opens the review, preserves checked skins and warns before writing',options,async t=>{
 const {at,go,page,control,state,writes,errors}=await fixture(t,390);
 state.current.updatedAt='2020-01-01T00:00:00Z';
 state.powerReference={firstSquad:52753456,thp:162800000};
 await go('');
 await at('.stale-reminder-actions .primary').tap();
 assert.equal(await at('.folio.needs-update').count(),3);
 await at('#base-collection summary').tap();
 await at('.base-search').fill('Fungus');
 const skin=at('.base-card:visible').first();
 const id=await skin.locator('input').inputValue();
 await skin.locator('.base-name').tap();
 assert(await skin.locator('input').isChecked());
 await at('.base-search').fill('absent-skin');
 assert.equal(await at('.base-card:visible').count(),0);
 await at('.base-search').fill('');
 await at('#base-collection summary').tap();
 await at('#edit-power').tap();
 await at('[name=totalHeroPower]').fill('192,345,678');
 await at('#save').tap();
 assert.equal(writes.length,0);
 assert.equal(await page.evaluate(()=>document.activeElement.name),'totalHeroPower');
 assert(await at('#save-check').isVisible());
 control.denyWrite=true;
 await at('#save').tap();
 await page.waitForURL('**/login.html*');
 assert.equal(writes.length,1);
 assert.equal(writes[0].data.totalHeroPower,192345678);
 assert(writes[0].data.baseCollection.owned.includes(id));
 assert.deepEqual(errors,[]);
});
