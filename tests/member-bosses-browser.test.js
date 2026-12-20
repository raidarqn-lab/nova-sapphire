import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {languages} from '../public/passport-language.js';

const shell = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/intake.css"><link rel="stylesheet" href="/passport-home.css">
<link rel="stylesheet" href="/passport-performance.css"><link rel="stylesheet" href="/member-dashboard.css">
<link rel="stylesheet" href="/member-bosses.css">
</head><body class="passport-page"><main>
<section id="performance" class="md"><div class="perf-card md-detail"></div></section>
</main></body></html>`;

test('Boss filters, disambiguation, table and chart layouts with fictional results', {
  skip: !process.env.PLAYWRIGHT_MODULE && 'Optional offline Playwright suite'
}, async t => {
  const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,
    args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  const errors = [],root = new URL('../public/',import.meta.url);
  page.on('pageerror',err => errors.push(err.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*',route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://bosses.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({contentType:'text/html',body:shell});
    const urlFile = new URL('.'+url.pathname,root);
    if (!urlFile.href.startsWith(root.href) || !existsSync(urlFile)) return route.abort();
    return route.fulfill({path:fileURLToPath(urlFile)});
  });
  await page.goto('https://bosses.test/');
  await page.evaluate(async () => {
    const {drawMemberBosses} = await import('./member-bosses.js');
    const day = '2026-12-20',time='09:45:16';
    const entries = (score,rank) => [{score,rank,mine:true}];
    const event = {kind:'rampage',scope:'event',day,time,series:'event',observed:1797767116,rows:entries(1987654321007,42)};
    const boss = {...event,scope:'boss',series:'test-a',bossLabel:'555559',rows:entries(47567822233,14)};
    const code = {kind:'boss',day,time,scope:'39',source:'mail',rows:entries(9987654321)};
    const reports = [event,boss,{...boss,series:'test-b',rows:entries(7890,3)},
      {...boss,series:'zero',bossLabel:'0',rows:entries(12000,6)},
      {...event,time:'08:00:52',observed:1797760852,rows:entries(1543212345678,48)},
      {...event,time:'06:00:00',observed:1797753600,rows:entries(854321234567,52)},
      code,{...code,day:'2026-12-19',rows:entries(1001234567893,5456),source:'tool'},
      {...code,scope:'87',day:'2026-12-18',rows:entries(0,75)}];
    window.draw = (kind,lang='en',theme='light',view='visual',extended=false) => {
      const html = document.documentElement;
      html.lang = lang;
      html.dir = lang === 'ar' ? 'rtl' : 'ltr';
      html.dataset.theme = theme;
      const data = {reports:extended ? [...reports,{...boss,series:'test-c',bossLabel:'002178'}] : reports};
      drawMemberBosses(document.querySelector('.md-detail'),data,lang,{kind,view});
    };
    window.draw('rampage','en','dark');
  });
  await page.evaluate(() => document.fonts.ready);
  const visibleRows = page.locator('.mb-chart li,.mb-history tbody tr');
  const damage = () => page.locator('.mb-stats .mb-amount').first().innerText();
  const preview = async name => {
    if (process.env.BOSS_PREVIEW) await page.screenshot({path:process.env.BOSS_PREVIEW+'-'+name+'.png',fullPage:true});
  };
  assert.equal(await page.locator('.mb-head img').evaluate(img => img.naturalWidth > 0),true);
  await preview('rampage-phone');
  assert.equal(await visibleRows.count(),3);
  assert.doesNotMatch(await page.locator('.mb').innerText(),/test-a/);
  await page.getByRole('button',{name:'Boss #0'}).click();
  assert.equal(await damage(),'12,000');
  await page.getByRole('button',{name:'Boss #555559 (2)'}).click();
  assert.equal(await damage(),'7,890');
  await page.setViewportSize({width:1200,height:800});
  await page.evaluate(() => window.draw('boss'));
  await preview('code-wide');
  assert.equal(await page.getByRole('button',{name:'Code Boss 64'}).isDisabled(),true);
  await page.locator('.mb-tools input').fill('2026-12-19');
  assert.equal(await visibleRows.count(),1);
  await page.getByRole('button',{name:'Table'}).click();
  assert.match(await page.locator('.mb tbody').innerText(),/Server ranking/);
  await page.getByRole('button',{name:'Clear filters'}).click();
  assert.equal(await visibleRows.count(),2);
  await page.getByRole('button',{name:'Code Boss 87'}).click();
  assert.equal(await damage(),'0');
  for (const width of [320,390,640,1024]) {
    await page.setViewportSize({width,height:900});
    const issues = await page.evaluate(langs => {
      const problems = [];
      for (const lang of langs) for (const kind of ['boss','rampage']) for (const view of ['visual','table']) {
        window.draw(kind,lang,view === 'table' ? 'light' : 'dark',view,innerWidth === 390);
        const clipped = [...document.querySelectorAll('.mb button,.mb-amount,.mb li')].filter(el =>
          el.clientWidth && el.scrollWidth > el.clientWidth+2);
        if (document.documentElement.scrollWidth > innerWidth || clipped.length) problems.push([innerWidth,lang,kind,view]);
      }
      return problems;
    },Object.keys(languages));
    assert.deepEqual(issues,[]);
  }
  assert.deepEqual(errors,[]);
});
