import {arrive} from './content-flow.js?v=1';
import {readLabels,lastUpdate} from './brief-status.js';
import {loadError} from './weekly-pulse-copy.js';
import {dayTip} from './passport-day.js';
import {renderWeeklyPulse} from './weekly-pulse.js';
import {insightCopy} from './passport-insights-copy.js';
import {recorded,peers,savedSquads,verifiedDuel} from './passport-progress-model.js';
import {trainDataset} from './member-trains-model.js';
import {t} from './intake-i18n.js?v=stacked-2';
import {thpCopy} from './thp-copy.js';
import {copy} from './performance-copy.js';
import {posterText,memberPoster,posterRange} from './night-express.mjs?v=swaps-1';
import {stormLabels,seatLabels} from './passport-storms.js?v=dashboard-1';
import {sectionFor,sectionNames,activityNames} from './member-sections.js';
import {eventLabels} from './member-events-copy.js';
import {bossLabels} from './member-bosses-copy.js';
import {homeCopy} from './passport-home-copy.js?v=1';
import {dashboardCopy,totalKills} from './member-copy-dashboard.js';
import {el,button,icon,format} from './member-ui.js';
import {profileStats,homeStorms,stormSeat} from './member-week-model.js';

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
export function mountOverview({weekly,summary,side,greeting,profile,open,navigate,refresh}){
 const growth=button(null,()=>navigate('journal'),'nv-growth');
 const alliance=button(null,()=>navigate('alliance'),'nv-club');
 const journey=button(null,()=>navigate('journey'),'nv-records');
 side.append(growth,alliance,journey);
 const metric=(label,value)=>{
  const item=el('span','nv-stat');item.append(el('span','',label),el('bdi','',value));return item;
 };
 const title=(node,text,sub)=>{
  const h=el('span','nv-item-title');
  h.append(el('strong','',text),icon('arrow'));node.replaceChildren(h);
  if(sub)node.append(el('small','',sub));
 };
 const panel=el('div','md-profile'),stats=el('dl','md-stats');
 greeting.before(panel);panel.append(greeting,stats);
 return function draw(lang,board,titles,selected,staleAt){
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
  const perf=board?.performance,progress=perf?.progress,d=insightCopy(lang);
  const loading=board===null?el('div','nv-loading',readLabels(lang)[0]):null;
  loading?.setAttribute('role','status');
  renderWeeklyPulse(summary,{performance:perf||null,lang,selected,loading,openWeek:(week,kind)=>open(kind,'week',week)});
  if(board)arrive('weekly',summary.querySelector('.wp-values'));
  const squads=savedSquads(member),peer=peers(progress);
  const first=squads.find(s=>s.slot===1);
  title(growth,homeCopy(lang)[2],first?d.firstPower+' · '+t(first.type):null);
  const power=first?.power??snapshot.totalHeroPower;
  growth.hidden=!Number.isFinite(power);
  if(!growth.hidden){
   growth.append(metric(first?p[13]:fields.totalHeroPower,format(power,lang)));
   if(first&&peer&&peer.score===power&&snapshot.hqLevel===peer.hq)
    growth.append(metric('HQ '+peer.hq+' · '+d.comparison+' ('+peer.count+')',format(peer.median,lang)));
   else if(first&&squads[1])growth.append(metric(t('squad',{n:squads[1].slot})+' · '+t(squads[1].type),format(squads[1].power,lang)));
  }
  const latest=recorded(progress)[0];
  const duel=verifiedDuel(latest);
  title(alliance,d.alliance+' · NvSP',latest?posterRange(latest.week,lang):null);
  if(duel)alliance.append(metric(d.days+' · NvSP / '+duel.tag,duel.won+' – '+duel.lost));
  if(latest)for(const [i,k] of ['vs','donations'].entries()){
   const value=latest[k];
   if(value?.count>=3&&Number.isFinite(value.total))alliance.append(metric(titles[6+i]+' ('+value.count+')',format(value.total,lang)));
  }
  alliance.hidden=!latest;
  title(journey,d.journey);journey.append(el('small','',d.records+' · '+d.season+' · '+p[2]));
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
  const storms=['canyon','desert'].map((kind,i)=>{
   const slot=stormSeat(board,kind),signup=board?.performance?.signups?.find(row=>row.kind===kind&&row.mine===true);
   const team=homeStorms(board).find(row=>row.mode===kind&&row.published===true&&!row.provisional);
   if(!slot&&!signup)return null;
   if(slot&&(slot.date<serverDay||slot.date===serverDay&&slot.time&&Date.parse(slot.date+'T'+slot.time+':00-02:00')<Date.now()))return null;
   const eventDate=slot&&new Date(slot.date+'T12:00Z').toLocaleDateString(lang,{timeZone:'UTC',weekday:'short',day:'numeric'});
   const lines=slot?[s[3]+' '+slot.team+' · '+seatLabels(lang)[slot.seat==='starter'?1:2],local(slot.date,slot.time)||eventDate+' · '+s[8]]:
    [!board?'…':signup?c.signed:p[3],team?s[0]:s[11]];
   return eventCard(kind,s[1+i],lines,()=>open(kind,slot||team?'lineup':'signup'));
  });
  weekly.replaceChildren(...[plan,train,...storms].filter(Boolean));
  if(board)arrive('assignments',train,...storms,alliance);
  if(hadFocus)topic.focus({preventScroll:true});
 };
}
