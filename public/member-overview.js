import {arrive} from './content-flow.js?v=1';
import {readLabels,lastUpdate} from './brief-status.js';
import {loadError} from './weekly-pulse-copy.js';
import {dayTip} from './passport-day.js';
import {renderWeeklyPulse} from './weekly-pulse.js';
import {insightCopy} from './passport-insights-copy.js';
import {mountBriefEvents} from './brief-events.js';
import {trainDataset} from './member-trains-model.js';
import {t} from './intake-i18n.js?v=stacked-2';
import {thpCopy} from './thp-copy.js';
import {copy} from './performance-copy.js';
import {posterText,memberPoster} from './night-express.mjs?v=swaps-1';
import {stormLabels} from './passport-storms.js?v=dashboard-1';
import {sectionFor,sectionNames,activityNames} from './member-sections.js';
import {eventLabels} from './member-events-copy.js';
import {bossLabels} from './member-bosses-copy.js';
import {homeCopy} from './passport-home-copy.js?v=1';
import {dashboardCopy,totalKills} from './member-copy-dashboard.js';
import {el,button,icon,format} from './member-ui.js';
import {profileStats} from './member-week-model.js';

export function overviewSearch(lang){
 const p=copy(lang),s=stormLabels(lang),c=dashboardCopy(lang),names=sectionNames(lang),boss=bossLabels(lang);
 return [
  ['vs',homeCopy(lang)[9],'VS · '+c.history],['donations',p[1],c.history],
  ['meteorite',eventLabels(lang).meteorite,p[31]+' · '+p[7]],['boss',boss.boss,'Code Boss · 39 · 64 · 87'],['rampage',boss.rampage,'Rampage Boss'],['trains',c.trains,[p[19],'VIP',p[20]].join(' · ')],
  ['canyon',s[1],p[3]+' · '+s[0]],['desert',s[2],p[3]+' · '+s[0]],
  ...Object.entries(activityNames(lang)).map(([key,title])=>[key,title,key==='mg'?'MG · Marshall':activityNames('en')[key]])
 ].map(([target,title,text])=>({target,title,text,context:names[sectionFor(target)],kind:'report'}));
}
export function mountOverview({weekly,summary,side,greeting,profile,open,refresh}){
 const events=mountBriefEvents(side,{open});
 const panel=el('div','md-profile'),stats=el('dl','md-stats');
 greeting.before(panel);panel.append(greeting,stats);
 return function draw(lang,board,selected,staleAt){
  // On a phone the weekly chart sits above Storm. A member may have
  // scrolled past it before a late Hold graph changes its height.
  const stacked=scrollY>0&&!selected&&matchMedia('(max-width:860px)').matches;
  const anchor=stacked&&(side.querySelector(':focus')||side);
  const before=anchor&&anchor.getBoundingClientRect();
  const keep=before&&before.bottom>0&&before.top<innerHeight&&summary.getBoundingClientRect().top<0;
  // Retain the height of the visible stack through this refresh. Otherwise
  // removing an empty boss preview can force the viewport to a new scroll end.
  side.style.minHeight=keep?side.offsetHeight+'px':'';
  const p=copy(lang),c=dashboardCopy(lang);
  const member=profile(),snapshot=profileStats(member,board?.performance);
  const profession=greeting.querySelector('h2 span');
  if(profession)profession.textContent=t(snapshot.profession||'notRecorded');
  const fields={totalHeroPower:thpCopy[lang]?.label||'THP',individualPower:c.power,kills:totalKills[lang],
   hqLevel:t('hqLevel'),professionLevel:t('professionLevel'),giftLevel:c.gift};
  const records=Object.entries(fields);
  stats.replaceChildren(...records.map(([key,label])=>{
   const field=el('div'),dt=el('dt');
   dt.append(icon(key),el('span','',label));field.append(dt,el('dd','',format(snapshot[key],lang)));
   return field;
  }));
  const perf=board?.performance,d=insightCopy(lang);
  const loading=board===null?el('div','nv-loading',readLabels(lang)[0]):null;
  loading?.setAttribute('role','status');
  renderWeeklyPulse(summary,{performance:perf||null,lang,selected,loading,openWeek:(week,kind)=>open(kind,'week',week)});
  if(board)arrive('weekly',summary.querySelector('.wp-values'));
  events({lang,board,loading:board===null,staleAt});
  // Keep the weekly column in place while other sections finish loading.
  if(board===false||staleAt){
   summary.hidden=false;
   const alert=el('div','nv-score-error');
   alert.setAttribute('role','status');
   const message=staleAt?lastUpdate(lang,staleAt):loadError[lang]||loadError.en;
   alert.append(el('span','',message),button(p[30],refresh,'nv-retry'));
   summary.prepend(alert);
  }
  const serverDay=perf?.today||new Date(Date.now()-7200000).toISOString().slice(0,10);
  const day=(new Date(serverDay+'T12:00Z').getUTCDay()+6)%7;
  const monday=new Date(Date.parse(serverDay)-86400000*day).toISOString().slice(0,10);
  const theme=posterText(memberPoster(monday,[],lang)).rows[day][1][1];
  const plan=el('details','nv-theme nv-foldout'),topic=el('summary');
  plan.dataset.date=serverDay;
  plan.open=weekly.querySelector('.nv-theme[open]')?.dataset.date===serverDay;
  const hadFocus=weekly.querySelector('.nv-theme summary')===document.activeElement;
  topic.append(el('b','',(day===6?'NvSP':'VS')+' · '+theme));
  plan.append(topic,el('p','',dayTip(lang,day)));
  const local=(date,time)=>/^\d\d:\d\d$/.test(time||'')?
   new Date(date+'T'+time+':00-02:00').toLocaleString(lang,{weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+' · '+d.local:'';
  const next=trainDataset({trains:perf?.trains}).next;
  const train=next?button(null,()=>open('trains'),'md-event nv-personal-train'):null;
  if(train)train.append(el('strong','',next.role==='vip'?'VIP':p[19]),el('span','',local(next.date,next.time)),icon('arrow'));
  weekly.replaceChildren(plan);
  if(train)weekly.append(train);
  if(board)arrive('assignments',train);
  if(hadFocus)topic.focus({preventScroll:true});
  if(keep&&anchor.isConnected&&anchor.getClientRects().length){
   const delta=anchor.getBoundingClientRect().top-before.top;
   if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
  }
 };
}
