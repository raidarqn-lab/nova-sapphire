import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../public/', import.meta.url);
const credit = 'A project led and developed by RaidARQN and SunnyHarry';
const pages = [
  'event-icons-preview.html',
  'intake.html',
  'login.html',
  'member-access.html',
  'train-rules.html',
  'war-planning-lead.html',
];

test('the project credit stays in the page flow in small type', () => {
  const css = readFileSync(new URL('project-credit.css', root), 'utf8');
  assert.match(css, /font: [^;]*10px/);
  assert.doesNotMatch(css, /position:\s*(fixed|sticky|absolute)/);
});

for (const file of pages) {
  test(file + ' includes the project credit', () => {
    const page = new URL(file, root);
    const html = readFileSync(page, 'utf8');
    const link = html.match(/href="([^"]*project-credit\.css)"/);
    assert.ok(link);
    assert.equal(new URL(link[1], page).href, new URL('project-credit.css', root).href);
    assert.equal(html.split(credit).length - 1, 1);
    assert.ok(html.includes('translate="no">' + credit + '</small>'));
    if (file === 'login.html' || file === 'intake.html') {
      assert.doesNotMatch(html, /<footer[^>]+data-i18n=/);
    }
  });
}

test('member Passport omits the translated footer slogan',()=>{
 const html=readFileSync(new URL('intake.html',root),'utf8');
 assert.doesNotMatch(html,/data-i18n="footer"|Built around the people behind the player names/i);
});
