// Optional offline browser QA. Match the other Passport browser suites by using
// PLAYWRIGHT_MODULE and CHROME_BIN to point to an existing local installation.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {languages} from '../public/passport-language.js';

const shell = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/intake.css"><link rel="stylesheet" href="/passport-home.css">
<link rel="stylesheet" href="/passport-briefing.css"><link rel="stylesheet" href="/passport-performance.css">
<link rel="stylesheet" href="/member-dashboard.css"><link rel="stylesheet" href="/member-events.css">
</head><body class="passport-page" data-passport-view="performance"><main>
<section id="performance" class="md"><div class="perf-card md-detail"></div></section>
</main></body></html>`;

test('Member event filters, keyboard focus, visible results and responsive layouts', {
  skip: !process.env.PLAYWRIGHT_MODULE && 'Optional offline Playwright suite'
}, async t => {
  const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,
    args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  const errors = [], root = new URL('../public/',import.meta.url);
  page.on('pageerror',err => errors.push(err.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*',route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://events.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({contentType:'text/html',body:shell});
    const urlFile = new URL('.'+url.pathname,root);
    if (!urlFile.href.startsWith(root.href) || !existsSync(urlFile)) return route.abort();
    return route.fulfill({path:fileURLToPath(urlFile)});
  });
  await page.goto('https://events.test/');
  await page.evaluate(async () => {
    const {drawMemberEvents} = await import('./member-events.js');
    const day = '2026-12-17', earlier = '2026-12-10', next = '2026-12-24';
    const names = ['Luna','Cosmos','Sage','<svg onload="throw 1">','Sage','MidnightRangerOfTheBadlands012345'];
    const players = names.map((name,i) => ({name,rank:i+1,tag:i%2?'RVL':'NvSP',server:i%2?'1555':'1616',
      score:(5-i)+'.10M',mine:i === 4,alliance:i%2?'Rival Team':'Nova Sapphire'}));
    const meteoriteStandings = [day,earlier].flatMap(date => [1,2].flatMap(round => [
      ...players.map(p => ({...p,date,round,board:'player',mine:p.mine && (round === 1 || date === earlier)})),
      {date,round,board:'alliance',tag:'NvSP',server:'1616',score:'3245612',rank:1,name:'Nova Sapphire'}
    ]));
    const data = {today:'2026-12-18',meteoriteStandings,reports:[
      {kind:'meteorite',day,scope:'listed',time:'20:00',rank:2,total:129654,rows:[
        {name:'Luna',rank:1,score:20000,mvp:true},{name:'Sage',rank:18,score:10000,mine:true}]},
      {kind:'meteorite',day:earlier,scope:'listed',time:'19:00',rows:[{name:'Sage',rank:7,score:0,mine:true}]},
      {kind:'canyon',day:next,scope:'signup',rows:[{name:'Sage',mine:true}]},
      {kind:'canyon',day:earlier,scope:'signup',rows:players},
      ...[day,earlier].map(day => ({kind:'canyon',day,time:'19:00',scope:'alliance',home:2405600,away:1953000,won:true,
        rows:players.map(({name,rank,mine},i) => ({name,rank,mine,score:18650-i*1000,battle:17000-i*1000,cooperation:150,tactics:1500}))}))
    ],storms:[
      {mode:'canyon',date:next,team:'A',time:'14:00',published:true,signups:players.slice(0,3).map(r => ({...r,seat:'starter'}))},
      {mode:'canyon',date:next,team:'B',time:'20:00',published:true,signups:players.slice(3).map((r,i) => ({...r,seat:i===1?'sub':'starter'}))},
      {mode:'canyon',date:next,team:'A',time:'20:00',published:false,signups:[{name:'Private Seat',mine:true,seat:'starter'}]}
    ]};
    window.stormData = data;
    window.draw = (kind,scope,lang='en',theme='light',view='visual') => {
      const html = document.documentElement;
      html.lang = lang;
      html.dir = lang === 'ar' ? 'rtl' : 'ltr';
      html.dataset.theme = theme;
      drawMemberEvents(document.querySelector('.md-detail'),data,lang,{kind,scope,view});
    };
    window.draw('meteorite','round1');
  });
  await page.evaluate(() => document.fonts.ready);
  const key = k => page.locator('[data-event-key="'+k+'"]');
  const query = page.locator('.me-tools input');
  const visibleRows = page.locator('.me-board tbody tr');
  const note = page.locator('#me-missing-result');
  assert.equal(await key('listed').locator('strong').innerText(),'You · #18 in NvSP · 10,000');
  assert.equal(await key('listed').locator('small').innerText(),'NvSP · #2 · 129,654');
  assert.equal(await key('round1').locator('strong').innerText(),'You · #5 · 1.10M');
  assert.equal(await key('round2').getAttribute('aria-describedby'),'me-missing-result');
  assert.equal(await key('round2').locator('strong').innerText(),'Your result isn’t listed');
  assert.equal(await key('round1').getAttribute('aria-describedby'),null);
  assert.match(await note.innerText(),/even if you played/);
  assert.equal(await page.locator('th.me-rank').innerText(),'Rank');
  assert.equal(await visibleRows.nth(4).locator('.me-you').count(),1);
  await query.fill('1555');
  assert.equal(await visibleRows.count(),3);
  await key('table').click();
  assert.equal(await query.inputValue(),'1555');
  await key('jump').click();
  assert.equal(await query.inputValue(),'');
  assert.equal(await page.locator('tr[data-me]:focus').count(),1);
  await key('alliance').click();
  assert.equal(await visibleRows.count(),1);
  await key('round2').click();
  await key('player').click();
  assert.equal(await key('jump').count(),0);
  await key('date').selectOption('1');
  assert.match(await key('date').locator('option:checked').innerText(),/10/);
  assert.equal(await note.count(),0);
  assert.equal(await key('listed').locator('strong').innerText(),'You · #7 in NvSP · 0');
  await key('listed').press('Enter');
  await key('date').selectOption('0');
  assert.equal(await note.count(),1);
  assert.equal(await page.locator('th.me-rank').innerText(),'NvSP rank');
  assert.equal(await key('sort').locator('option:checked').innerText(),'NvSP rank');
  assert.match(await page.locator('.me-board').innerText(),/MVP/);
  await key('visual').click();
  assert.match(await key('history0').getAttribute('aria-label'),/#18 in NvSP/);
  await query.fill('Sage');
  assert.equal(await visibleRows.locator('.me-rank').innerText(),'#18');
  assert.equal(await page.locator('th.me-rank').innerText(),'NvSP rank');
  await page.evaluate(() => {
    window.stormData.reports[0].rows[1].mine = false;
    window.draw('meteorite','listed');
  });
  assert.equal(await key('listed').getAttribute('aria-describedby'),'me-missing-result');
  assert.equal(await key('round2').getAttribute('aria-describedby'),'me-missing-result');
  assert.equal(await note.count(),1);
  assert.equal(await key('jump').count(),0);
  assert.equal(await key('listed').locator('small').innerText(),'NvSP · #2 · 129,654');
  await page.evaluate(() => { window.stormData.reports[0].rows[1].mine = true; });
  await page.evaluate(() => window.draw('canyon','lineup','en','dark'));
  assert.equal(await note.count(),0);
  assert.doesNotMatch(await page.locator('body').innerText(),/Private Seat/);
  await key('seat').selectOption('sub');
  assert.equal(await visibleRows.count(),1);
  await key('teamA').click();
  assert.equal(await visibleRows.count(),0);
  await key('clear').click();
  assert.equal(await visibleRows.count(),6);
  await key('signup').click();
  assert.equal(await page.locator('.me-guide').getAttribute('href'),'#rules-pvp');
  assert.equal(await key('signup').locator('strong').innerText(),'Requested to battle');
  assert.match(await key('lineup').innerText(),/Place confirmed/);
  assert.match(await key('lineup').innerText(),/Team B · Sub/);
  assert.equal(await visibleRows.locator('td.me-status').innerText(),'Place confirmed');
  await key('date').selectOption('1');
  assert.doesNotMatch(await page.locator('.me').innerText(),/Place confirmed|Team B · Sub/);
  assert.equal(await visibleRows.first().locator('td.me-status').innerText(),'Requested to battle');
  await key('date').selectOption('0');
  await key('alliance').click();
  assert.match(await page.locator('.me-info').innerText(),/2,405,600/);
  await key('table').click();
  assert.match(await page.locator('.me-board thead').innerText(),/Tactics/);

  // A previous week's seat, a draft and another player's place never confirm this request.
  await page.evaluate(() => {
    const data = window.stormData;
    data.storms.push({...data.storms[1],date:'2026-12-17'});
    data.storms[0].published = false;
    data.storms[1].provisional = true;
    window.draw('canyon','signup');
  });
  assert.equal(await key('signup').locator('strong').innerText(),'Requested to battle');
  assert.equal(await key('lineup').locator('strong').innerText(),'Lineup pending');
  assert.doesNotMatch(await page.locator('.me').innerText(),/✓|Signed up|Place confirmed|Confirmed lineup|Private Seat/);
  assert.match(await page.locator('.me-info').innerText(),/published lineup/);
  await key('table').click();
  assert.equal(await visibleRows.locator('td.me-status').innerText(),'Requested to battle');
  await key('otherDate').press('Enter');
  assert.match(await key('lineup').innerText(),/Dec 17/);
  assert.match(await key('lineup').innerText(),/Team B · Sub/);
  assert.doesNotMatch(await key('signup').innerText(),/Requested to battle/);
  await key('alliance').click();
  assert.doesNotMatch(await key('signup').innerText(),/Requested to battle/);
  await key('otherDate').press('Enter');
  assert.equal(await key('lineup').locator('strong').innerText(),'Lineup pending');
  await page.evaluate(() => {
    window.stormData.storms[0].published = true;
    window.draw('canyon','signup');
  });
  assert.equal(await key('lineup').locator('strong').innerText(),'No confirmed place');
  assert.doesNotMatch(await page.locator('.me').innerText(),/Place confirmed/);
  await page.evaluate(() => {
    window.stormData.storms[1].provisional = false;
    window.stormData.storms.pop();
    window.draw('canyon','lineup');
  });

  for (const width of [320,390,560,900,1350]) {
    await page.setViewportSize({width,height:920});
    const failures = await page.evaluate(langs => {
      const failures = [];
      const pages = [['meteorite','round1'],['meteorite','listed'],['canyon','lineup'],['canyon','signup'],['canyon','alliance'],['desert','signup']];
      for (const lang of langs) for (const [kind,scope] of pages) for (const view of ['visual','table']) {
        window.draw(kind,scope,lang,view === 'table' ? 'light' : 'dark',view);
        const extent = document.querySelector('.me-scroll');
        if (scope === 'listed' && lang === 'id' && view === 'visual') {
          const label = document.querySelector('th.me-rank').firstChild;
          const word = document.createRange();
          word.setStart(label,0);
          word.setEnd(label,'Peringkat'.length);
          if (word.getClientRects().length > 1) failures.push({width:innerWidth,lang,issue:'split rank label'});
        }
        const clipped = [...document.querySelectorAll('.me button,.me th,.me td')].some(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2);
        if (document.documentElement.scrollWidth > innerWidth || clipped ||
            (view === 'visual' && extent && extent.scrollWidth > extent.clientWidth + 2)) {
          failures.push({width:innerWidth,lang,kind,scope,view});
        }
      }
      return failures;
    },Object.keys(languages));
    assert.deepEqual(failures,[]);
  }
  assert.deepEqual(errors,[]);
});
