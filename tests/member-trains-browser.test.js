// Set PLAYWRIGHT_MODULE to the local Playwright package and, if needed,
// CHROME_BIN to an installed browser. No server or account is required.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {languages} from '../public/passport-language.js';

const root = new URL('../public/', import.meta.url);
const pageFixture = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/intake.css"><link rel="stylesheet" href="/passport-home.css">
<link rel="stylesheet" href="/passport-briefing.css"><link rel="stylesheet" href="/passport-performance.css">
<link rel="stylesheet" href="/member-dashboard.css"><link rel="stylesheet" href="/member-trains.css">
</head><body class="passport-page"><main><section id="performance" class="md"><div class="perf-card md-detail"></div></section></main>
<script type="module">
  import {drawMemberTrains} from '/member-trains.js';
  const pair = {date:'2026-12-21', time:'06:00', trainType:'rotation', upcoming:true};
  const past = {date:'2026-12-19', time:'00:00', trainType:'awards', upcoming:false};
  const data = {
    trainLog:[
      {...pair, role:'conductor', name:'Cedar', mine:false},
      {...pair, role:'vip', name:'Juniper', mine:true},
      {...pair, time:'00:00', role:'conductor', name:'Star', trainType:'awards', mine:false},
      {...past, role:'passenger', time:'00:08', carriage:3, mine:true},
      {...past, role:'conductor', name:'Juniper', mine:true},
      {...past, role:'vip', name:'Cedar', mine:false},
      ...Array.from({length:18}, (_,i) => ({...past, date:'2026-11-'+(10+i), role:'vip', name:'Iris', mine:i===2}))
    ],
    trainRides:[{date:'2026-12-19',time:'00:08',passengerCount:43}]
  };
  window.renderTrains = (lang='en', theme='light', scope='rotations', view='visual', records=data) => {
    Object.assign(document.documentElement,{lang,dir:lang==='ar'?'rtl':'ltr'});
    document.documentElement.dataset.theme = theme;
    drawMemberTrains(document.querySelector('.md-detail'), records, lang, {trains:{scope},view}, {
      openSchedule: () => window.scheduleOpened = true
    });
  };
  window.renderTrains();
</script></body></html>`;

test('Train UI with local fixtures across themes, sizes and languages', {
  skip: !process.env.PLAYWRIGHT_MODULE && 'Optional offline Playwright suite'
}, async t => {
  const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN, headless:true,
    args:['--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND']});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:1120,height:840},serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://passport.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({contentType:'text/html', body:pageFixture});
    const file = new URL('.' + url.pathname, root);
    if (!file.href.startsWith(root.href) || !existsSync(file)) return route.abort();
    // No external font imports, regardless of the browser font cache.
    if (file.pathname.endsWith('.css')) {
      const css = readFileSync(file,'utf8').replace(/@import[^;]*?url\([^)]*\);/g, '');
      return route.fulfill({contentType:'text/css',body:css});
    }
    return route.fulfill({path:fileURLToPath(file)});
  });
  await page.clock.setFixedTime(new Date('2026-12-20T07:00:00Z'));
  await page.goto('https://passport.test/');
  const at = selector => page.locator('.mt ' + selector);
  await at('.mt-ticket').waitFor();
  assert.match(await at('.mt-ticket').innerText(), /VIP/);
  assert.equal(await at('.mt-card').count(), 2);
  assert.equal(await at('.mt-you').count(), 1);
  assert.equal(await at('.mt-links a').getAttribute('href'), '#rules-train');
  await at('.mt-links button').click();
  assert.ok(await page.evaluate(() => window.scheduleOpened));
  await at('.mt-filters input').fill('cedar');
  assert.equal(await at('.mt-card').count(), 1);
  await at('.md-switch button').last().click();
  assert.equal(await at('tbody tr').count(), 1);
  await at('[data-role=passenger]').click();
  assert.match(await at('tbody tr').first().innerText(),/3/);
  await at('[data-scope=alliance]').click();
  assert.equal(await at('tbody tr').count(), 12);
  assert.match(await at('[role=status]').first().innerText(),/21/);
  await at('.mt-more').click();
  assert.equal(await at('tbody tr').count(), 21);
  await at('select').first().selectOption('passenger');
  assert.match(await at('tbody tr').first().innerText(),/43/);
  await at('.mt-clear').click();
  assert.match(await at('[role=status]').first().innerText(),/21/);
  for (const width of [320,390,768,1120]) {
    await page.setViewportSize({width,height:840});
    for (const lang of Object.keys(languages)) {
      for (const scope of ['rotations', 'mine', 'alliance']) {
        for (const view of ['table','visual']) {
          const fits = await page.evaluate(({lang,scope,view}) => {
            window.renderTrains(lang, view==='table'?'light':'dark', scope, view);
            return document.documentElement.scrollWidth <= innerWidth &&
              Array.from(document.querySelectorAll('.mt button:not([hidden]), .mt-card, .mt th, .mt td'))
                .every(node => node.scrollWidth <= node.clientWidth+1);
          }, {lang,scope,view});
          assert.ok(fits, [width,lang,scope,view].join(' '));
        }
      }
    }
    if (process.env.TRAIN_PREVIEW) {
      for (const theme of ['light','dark']) {
        await page.evaluate(theme => window.renderTrains('en', theme), theme);
        await page.screenshot({path:process.env.TRAIN_PREVIEW+'-'+width+'-'+theme+'.png',fullPage:true});
      }
      await page.evaluate(() => window.renderTrains('ar', 'dark', 'alliance'));
      await page.screenshot({path:process.env.TRAIN_PREVIEW+'-'+width+'-rtl.png',fullPage:true});
      await page.evaluate(() => window.renderTrains('de', 'light', 'mine', 'table'));
      await page.screenshot({path:process.env.TRAIN_PREVIEW+'-'+width+'-table.png',fullPage:true});
    }
  }
  await page.evaluate(() => window.renderTrains('en','light','rotations','visual',{}));
  assert.match(await at('.mt-empty').innerText(), /No confirmed/);
  assert.equal(await at('[download],.mt-card').count(), 0);
  assert.deepEqual(errors, []);
});
