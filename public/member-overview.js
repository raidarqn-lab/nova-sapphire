import {addChart,animateBrief} from './nova-charts.js?v=weekly-1';
import {t} from './intake-i18n.js?v=stacked-2';
import {thpCopy} from './thp-copy.js';
import {copy} from './performance-copy.js';
import {posterRange} from './night-express.mjs?v=swaps-1';
import {stormLabels,seatLabels} from './passport-storms.js?v=dashboard-1';
import {sectionFor,sectionNames,activityNames} from './member-sections.js';
import {eventLabels} from './member-events-copy.js';
import {bossLabels} from './member-bosses-copy.js';
import {homeCopy} from './passport-home-copy.js?v=1';
import {dashboardCopy,totalKills,partialWeek} from './member-copy-dashboard.js';
import {el,button,icon,format} from './member-ui.js';
import {profileStats,homeWeek,homeStorms,stormSeat} from './member-week-model.js';

export function overviewSearch(lang){
 const p=copy(lang),s=stormLabels(lang),c=dashboardCopy(lang),names=sectionNames(lang),boss=bossLabels(lang);
 return [
  ['vs',homeCopy(lang)[9],'VS · '+c.history],['donations',p[1],c.history],
  ['meteorite',eventLabels(lang).meteorite,p[31]+' · '+p[7]],['boss',boss.boss,'Code Boss · 39 · 64 · 87'],['rampage',boss.rampage,'Rampage Boss'],['trains',c.trains,[p[19],'VIP',p[20]].join(' · ')],
  ['canyon',s[1],p[3]+' · '+s[0]],['desert',s[2],p[3]+' · '+s[0]],
  ...Object.entries(activityNames(lang)).map(([key,title])=>[key,title,key==='mg'?'MG · Marshall':activityNames('en')[key]])
 ].map(([target,title,text])=>({target,title,text,context:names[sectionFor(target)],kind:'report'}));
}
function eventCard(key,title,lines,onOpen){
 const b=button(null,onOpen,'md-event md-event-'+key);
 const img=el('img');img.alt='';img.src='./assets/frontier/events/'+key+'-storm-small.webp';
 const copy=el('span','nv-storm-copy');
 copy.append(el('strong','',title),el('span','',lines.filter(Boolean).join(' · ')));
 b.append(img,copy,icon('arrow'));
 return b;
}
const myWeek={en:'Your contributions',fr:'Vos contributions',es:'Tus contribuciones',pt:'Suas contribuições',
 de:'Deine Beiträge',id:'Kontribusimu',vi:'Đóng góp của bạn',ko:'내 기여도',ar:'مساهماتك','zh-CN':'我的贡献','zh-TW':'我的貢獻'};
export function mountOverview({weekly,summary,greeting,profile,open}){
 const shown=new Set();
 const panel=el('div','md-profile'),stats=el('dl','md-stats');
 greeting.before(panel);panel.append(greeting,stats);
 return function draw(lang,board,titles){
  const p=copy(lang),c=dashboardCopy(lang),s=stormLabels(lang);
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
  const head=el('div','md-summary-head'),details=el('div','md-cards');
  const week=homeWeek(board),period=week.week?posterRange(week.week,lang):'';
  const text=el('div','md-period');
  text.append(el('h2','',myWeek[lang]||titles[5]),el('span','',period));
  const metrics=['vs','donations'];
  const available=metrics.filter(key=>Number.isFinite(week[key]?.score));
  summary.hidden=!available.length;
  head.append(text);
  if(available.some(key=>week[key]?.partial))text.append(el('small','nv-progress-note',partialWeek[lang]));
  for(const [i,key] of metrics.entries()){
   const amount=week[key]?.score;
   if(!Number.isFinite(amount)){
    const missing=el('span','nv-missing');
    missing.append(el('span','md-score-label',titles[6+i]),el('span','nv-unrecorded',t('notRecorded')));
    details.append(missing);
    continue;
   }
   const entry=button(null,()=>open(key,'week',week.week),'md-score md-score-'+key);
   entry.append(el('span','md-score-label',titles[6+i]),el('bdi','md-value',format(amount,lang)),icon('arrow'));
   addChart(entry,week,key,board?.performance,lang);
   details.append(entry);
  }
  summary.replaceChildren(head,details);
  animateBrief(summary,shown);
  const storms=['canyon','desert'].map((kind,i)=>{
   const slot=stormSeat(board,kind),signup=board?.performance?.signups?.find(row=>row.kind===kind&&row.mine===true);
   const team=homeStorms(board).find(row=>row.mode===kind&&row.published===true&&!row.provisional);
   const eventDate=slot&&new Date(slot.date+'T12:00Z').toLocaleDateString(lang,{timeZone:'UTC',weekday:'short',day:'numeric'});
   const lines=slot?[s[3]+' '+slot.team+' · '+seatLabels(lang)[slot.seat==='starter'?1:2],eventDate+' · '+(slot.time||s[8]),s[4]]:
    [!board?'…':signup?c.signed:p[3],team?s[0]:s[11]];
   return eventCard(kind,s[1+i],lines,()=>open(kind,slot||team?'lineup':'signup'));
  });
  weekly.replaceChildren(...storms);
 };
}
