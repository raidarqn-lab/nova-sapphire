import {addChart,animateBrief} from './nova-charts.js?v=redesign-1';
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
import {el,button,icon,dataTable,viewSwitch,format} from './member-ui.js';
import {profileStats,homeWeek,homeStorms,stormSeat,teamLabel} from './member-week-model.js';
import {scoreCard} from './member-weeks.js';

export function overviewSearch(lang){
 const p=copy(lang),s=stormLabels(lang),c=dashboardCopy(lang),names=sectionNames(lang),boss=bossLabels(lang);
 return [
  ['vs',homeCopy(lang)[9],'VS · '+c.opponent],['donations',p[1],c.history],
  ['meteorite',eventLabels(lang).meteorite,p[31]+' · '+p[7]],['boss',boss.boss,'Code Boss · 39 · 64 · 87'],['rampage',boss.rampage,'Rampage Boss'],['trains',c.trains,[p[19],'VIP',p[20]].join(' · ')],
  ['canyon',s[1],p[3]+' · '+s[0]],['desert',s[2],p[3]+' · '+s[0]],
  ...Object.entries(activityNames(lang)).map(([key,title])=>[key,title,key==='mg'?'MG · Marshall':activityNames('en')[key]])
 ].map(([target,title,text])=>({target,title,text,context:names[sectionFor(target)],kind:'report'}));
}
function eventCard(key,title,lines,onOpen){
 const b=button(null,onOpen,'md-event md-event-'+key);
 const img=el('img');img.alt='';img.src='./assets/frontier/events/'+key+'-storm-small.webp';
 b.append(img,el('strong','',title),...lines.map(line=>el('span','',line)),icon('arrow'));
 return b;
}
export function mountOverview({weekly,greeting,profile,edit,open,refresh}){
 const panel=el('div','md-profile'),stats=el('dl','md-stats');
 const actions=el('div','md-actions'),change=button(null,edit,'md-edit');
 change.append(icon('edit'));actions.append(change);
 greeting.before(panel);panel.append(greeting,stats);
 greeting.querySelector('.brief-heading').prepend(actions);
 let view='visual';
 try{if(localStorage.getItem('nvsp-overview')==='table')view='table'}catch{}
 const state={view,shown:new Set()};
 return function draw(lang,board,titles){
  const p=copy(lang),c=dashboardCopy(lang),h=homeCopy(lang),s=stormLabels(lang);
  const member=profile(),snapshot=profileStats(member,board?.performance);
  change.title=h[5];change.setAttribute('aria-label',h[5]);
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
  const summary=el('div','md-summary'),head=el('div','md-summary-head'),details=el('div','md-cards');
  const week=homeWeek(board),period=week.week?posterRange(week.week,lang):'';
  const text=el('div','md-period');
  text.append(el('h2','',titles[5]),el('span','',period));
  const help=el('details','md-help'),hint=el('summary');
  hint.append(icon('help'));hint.setAttribute('aria-label',titles[5]);help.append(hint,el('span','',c.help));
   const footnote=([week.vs,week.donations,week.opponent].some(x=>x?.partial&&(x.total!=null||x.score!=null))?partialWeek[lang]+' · ':'')+c.recorded;
  const columns=[c.metric,p[13],eventLabels(lang).rank,'NvSP',teamLabel(week.opponent)||c.opponent];
  const rows=['vs','donations'].map((key,i)=>[titles[6+i],week[key]?.score,week[key]?.rank,week[key]?.total,i===0?week.opponent?.total:null]);
  function paint(){
   details.replaceChildren();
   if(board===false){details.append(button(p[30],refresh,'md-retry'));return}
   if(state.view==='table'){
    details.append(dataTable(columns,rows.map((row,i)=>[button(row[0],()=>open(i?'donations':'vs','week')),...row.slice(1)]),lang));
   }else{
    for(const [i,key] of ['vs','donations'].entries()){
     const card=scoreCard(week,key,titles[6+i],lang,()=>open(key,'week'));
     if(board)addChart(card,week,key,board.performance,lang);
     details.append(card);
    }
    if(board)animateBrief(details,state.shown);
   }
   if(board)details.append(el('span','md-footnote',footnote));
  }
  head.append(text,help,viewSwitch(lang,state,()=>{
   try{localStorage.setItem('nvsp-overview',state.view)}catch{}
   paint();
  }));
  paint();summary.append(head,details);
  const storms=['canyon','desert'].map((kind,i)=>{
   const slot=stormSeat(board,kind),signup=board?.performance?.signups?.find(row=>row.kind===kind&&row.mine===true);
   const team=homeStorms(board).find(row=>row.mode===kind&&row.published===true&&!row.provisional);
   const eventDate=slot&&new Date(slot.date+'T12:00Z').toLocaleDateString(lang,{timeZone:'UTC',weekday:'short',day:'numeric'});
   const lines=slot?[s[3]+' '+slot.team+' · '+seatLabels(lang)[slot.seat==='starter'?1:2],eventDate+' · '+(slot.time||s[8]),s[4]]:
    [!board?'…':signup?c.signed:p[3],team?s[0]:s[11]];
   return eventCard(kind,s[1+i],lines,()=>open(kind,slot||team?'lineup':'signup'));
  });
  weekly.replaceChildren(summary,...storms);
 };
}
