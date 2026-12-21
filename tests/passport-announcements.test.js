import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../public/passport-language.js';
import {announcementLabels, announcementScrollHelp, memberAnnouncements} from '../public/passport-announcements.js';

const post={kind:'announcement',title:'Weekend',status:'published',body:'Line one\nLine two',id:1};
test('Member notices exclude other tools, drafts, leadership, trash and out-of-window messages',()=>{
 const hidden=[{kind:'event'},{kind:'r4-announcements'},{status:'draft'},{status:'archived'},
  {payload:{audience:'r4'}},{payload:{audience:'staff'}},{payload:{audience:'alliance'},alliance:'other'},{payload:{announcementDeletedAt:'today'}},
  {startsAt:'2026-12-15'},{endsAt:'2026-12-14'}];
 const rows=memberAnnouncements([...hidden.map(p=>({...post,...p})),post],'en',Date.parse('2026-12-14'));
 assert.equal(rows.length,1);
 assert.equal(rows[0].body,post.body);
 assert.throws(()=>memberAnnouncements({error:true},'en'));
});
test('Urgency precedes recency and only secure images appear with localized text',()=>{
 const notices=memberAnnouncements([post,{...post,id:2,updatedAt:'2026-12-11',payload:{imageUrl:'javascript:bad'}},
  {...post,id:3,payload:{priority:'urgent',imageUrl:'https://example.org/1.png',translations:{de:{title:'Wochenende',imageAlt:'Wochenplan'}}}}],'de');
 assert.deepEqual(notices.map(x=>x.id),['3','2','1']);
 assert.equal(notices[0].title,'Wochenende');
 assert.equal(notices[0].alt,'Wochenplan');
 assert.equal(notices[0].image,'https://example.org/1.png');
 assert.equal(notices[1].image,'');
});
test('announcement controls cover every member language',()=>{
 for(const lang of Object.keys(languages)){
  const copy=announcementLabels(lang);
  assert.equal(copy.length,6);
  assert.ok(copy.every(Boolean));
  if(lang!=='en'){
   assert.notDeepEqual(copy,announcementLabels('en'));
   assert.notEqual(announcementScrollHelp(lang),announcementScrollHelp('en'));
  }
 }
});

test('expiry is exclusive and also works when only the notice payload is returned',()=>{
 const endsAt='2026-12-14T21:00:00Z',at=Date.parse(endsAt);
 for(const item of [{...post,endsAt},{...post,payload:{announcementExpiresAt:endsAt}}]){
  assert.equal(memberAnnouncements([item],'en',at-1)[0].expires,at);
  assert.deepEqual(memberAnnouncements([item],'en',at),[]);
 }
 assert.equal(memberAnnouncements([post],'en',at)[0].expires,null);
});

import {categoryName} from '../public/passport-announcements.js';
test('all five categories have a distinct label in every Passport language and legacy posts default to General',()=>{
 const keys=['general','events','trains','rewards','reminders'];
 for(const lang of Object.keys(languages)){
  assert.equal(new Set(keys.map(key=>categoryName(key,lang))).size,5);
  assert.ok(keys.every(key=>categoryName(key,lang)));
 }
 assert.equal(memberAnnouncements([post],'en')[0].category,'general');
 assert.equal(memberAnnouncements([{...post,payload:{announcementCategory:'__proto__'}}],'en')[0].category,'general');
});

test('saved order controls the featured story without changing urgency or display dates',()=>{
 const posts=[{...post,id:1,payload:{priority:'urgent',announcementOrder:2}},
  {...post,id:2,payload:{announcementOrder:1,announcementDisplayDate:'2026-12-10'},updatedAt:'2026-12-14'},
  {...post,id:3,payload:{announcementOrder:-1}}];
 const ordered=memberAnnouncements(posts,'en');
 assert.deepEqual(ordered.map(r=>r.id),['2','1','3']);
 assert.equal(ordered[1].priority,2);
 assert.equal(ordered[0].date,Date.parse('2026-12-10'));
 assert.deepEqual(memberAnnouncements(posts.slice(0,1),'en').map(r=>r.id),['1']);
});
