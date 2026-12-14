const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url()),file=path.resolve('dist','.'+url.pathname);
   if(url.hostname!=='nova.join1616.com'||!file.startsWith(path.resolve('dist')+'/')||!fs.existsSync(file)||req.method()!=='GET'){
    errors.push(url.href);return route.abort();
   }
   return route.fulfill({path:file});
  });
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'share',{configurable:true,value:async data=>window.shared=data});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}});
  });
  const url='https://nova.join1616.com/war-planning-lead.html';
  await page.goto(url+'?lang=en&extra=discard#fragment');
  const at=s=>page.locator(s);
  await at('#share').click({timeout:4000});
  assert.equal(await page.evaluate(()=>window.shared.url),url);
  assert.match(await page.title(),/URGENT/);
  await at('#copy').click();
  assert.equal(await page.evaluate(()=>window.copied),'RaidARQN');
  await page.evaluate(()=>{Object.defineProperty(navigator,'share',{value:undefined});});
  await at('#share').click();
  assert.equal(await page.evaluate(()=>window.copied),url);
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')};});
  await at('#share').click();
  assert.equal(await at('dialog input').inputValue(),url);
  await at('dialog button').click();
  await page.evaluate(()=>document.querySelector('[role=status]').textContent='');
  for(const width of [320,390,768,1280]){
   await page.setViewportSize({width,height:850});
   for(const lang of await at('#language option').evaluateAll(els=>els.map(e=>e.value))){
    await page.selectOption('#language',lang);
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await at('html').getAttribute('lang'),lang);
    assert.equal(await at("html").getAttribute("dir"),lang==="ar"?"rtl":"ltr");
    assert.equal(await at("h1").innerText()==="War Planning Lead",lang==="en");
    assert.match(await at(".requirements").innerText(),/Discord/);
    assert.match(await at('.apply').innerText(),/RaidARQN/);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+' '+width);
    assert(await page.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)));
    assert.equal(await at('.duties article').count(),5);
    assert.match(await at('.scope').innerText(),/R5/);
    const summary=at('.example summary'),post=at('.example blockquote');
    assert(!await post.isVisible());
    await summary.click();
    assert.match(await post.innerText(),/18:50.*18:55/s);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+' expanded '+width);
    if(process.env.PD_PREVIEW&&['en','ar','de'].includes(lang))await page.screenshot({path:process.env.PD_PREVIEW+'-'+lang+width+'.png',fullPage:true});
    await summary.click();
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Public role, sharing, copy fallback, translations and responsive layouts passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
