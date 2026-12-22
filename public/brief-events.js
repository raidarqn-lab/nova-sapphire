import {arrive} from './content-flow.js?v=1';
import {el,button,icon} from './member-ui.js';
import {eventLabels} from './member-events-copy.js';
import {bossLabels} from './member-bosses-copy.js';
import {readLabels,lastUpdate} from './brief-status.js';
import {homeStorms} from './member-week-model.js';
import {codes} from './member-bosses-model.js';
import {briefEventLabels} from './brief-events-copy.js';

const list=value=>Array.isArray(value)?value:[];
const dayOK=day=>/^20\d\d-\d\d-\d\d$/.test(day)&&Number.isFinite(Date.parse(day))&&
 new Date(day).toISOString().slice(0,10)===day;
const calendar=(day,lang)=>new Date(day+'T12:00Z').toLocaleDateString(lang,{dateStyle:'medium',timeZone:'UTC'});

// Both the registration and the seat must refer to the displayed event.
// A teammate, an unpublished draft or a duplicate match cannot establish a role.
export function briefStorm(board,kind){
 const perf=board?.performance;
 const today=dayOK(perf?.today)?perf.today:board?.week;
 if(!dayOK(today))return {};
 const monday=Date.parse(today)-(new Date(today).getUTCDay()+6)%7*86400000;
 const signups=list(perf?.signups).filter(r=>r?.kind===kind&&dayOK(r.day)&&
  Date.parse(r.day)>=monday&&Date.parse(r.day)<monday+7*86400000);
 const storms=list(perf?.storms??board?.storms).filter(s=>s?.mode===kind&&dayOK(s.date)&&
  ['A','B'].includes(s.team)&&list(s.signups).some(r=>['starter','sub'].includes(r?.seat)));
 const slots=homeStorms({performance:{today,storms}});
 const dates=slots.map(s=>s.date);
 if(!dates.some(day=>day>=today))dates.push(...signups.map(r=>r.day));
 dates.sort();
 const day=dates.find(d=>d>=today)||dates.at(-1);
 const published=slots.filter(s=>s.date===day);
 const seats=published.flatMap(s=>s.signups.filter(r=>r?.mine===true&&['starter','sub'].includes(r.seat))
  .map(r=>({team:s.team,seat:r.seat,time:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.time)?s.time:null})));
 const matching=signups.filter(r=>r.day===day);
 let registration=null;
 if(matching.length===1&&typeof matching[0].mine==='boolean')registration=matching[0].mine;
 const unknown=published.length && !seats.length && published.some(s=>s.signups.some(r=>r?.mine!==false));
 return {...(unknown||seats.length>1?{seatUnknown:true}:{}),day,published:published.length>0,registration,assignment:seats.length===1?seats[0]:null};
}

// The home projection has already verified alliance membership and server scope.
// Never derive counts from a personal report, a rank or the length of an array.
const publicCount=(n,limit)=>Number.isInteger(n)&&(n===0||n>=3&&n<=limit);
export function briefBoss(board){
 const perf=board?.performance,row=perf?.latestBoss;
 const today=dayOK(perf?.today)?perf.today:new Date(Date.now()-7200000).toISOString().slice(0,10);
 if(!row||!dayOK(row.day)||row.day>today)return null;
 const {kind,day,scope,bossLabel,time,top100,top50}=row;
 if(!publicCount(top100,100))return null;
 let label='';
 if(kind==='boss'&&codes.includes(scope))label=scope;
 else if(kind==='rampage'&&scope==='boss'&&/^\d{1,6}$/.test(bossLabel))label='#'+bossLabel;
 else if(kind!=='rampage'||scope!=='event')return null;
 return {kind,day,label,top100,
  top50:publicCount(top50,Math.min(50,top100))&&publicCount(top100-top50,50)?top50:null,
  time:/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(time)?time:null};
}

const scenes={canyon:'canyon-storm-small.webp',desert:'desert-storm-small.webp',boss:'code-boss-small.webp',rampage:'rampage.svg'};
function illustration(kind){
 const img=el('img');
 img.alt='';img.src='./assets/frontier/events/'+scenes[kind];img.width=img.height=52;
 return img;
}
function link(label){
 const line=el('span','be-action');line.append(el('span','',label),icon('arrow'));return line;
}

export function mountBriefEvents(side,{open}){
 const storm=el('section','nv-storm-card'),toggle=el('div','be-toggle');
 const details=button(null,null,'be-open'),boss=button(null,null,'nv-boss-card');
 toggle.setAttribute('role','group');
 storm.append(toggle,details);side.prepend(storm,boss);
 let current,kind='canyon',lastBoss;
 for(const key of ['canyon','desert']){
  const tab=button(null,()=>{kind=key;drawStorm()});
  tab.dataset.storm=key;
  toggle.append(tab);
 }
 function drawStorm(){
  const {lang,board,loading,staleAt,e,c}=current;
  for(const tab of toggle.children){
   tab.textContent=e[tab.dataset.storm];
   tab.setAttribute('aria-pressed',String(tab.dataset.storm===kind));
  }
  const {day,published,seatUnknown,registration,assignment}=briefStorm(board,kind);
  const copy=el('span','be-copy');
  const request=registration===true?e.requested:registration===false?(day>=board?.performance?.today?e.requestAction:e.noSignup):e.requestUnknown;
  const seat=assignment?e.team+' '+assignment.team+' · '+e[assignment.seat]:published?(seatUnknown?e.seatUnknown:e.noSeat):
   day<board?.performance?.today?e.noLineup:e.pending;
  if(loading)copy.textContent=readLabels(lang)[1];
  else if(!board)copy.textContent=c.unavailable;
  else copy.append(el('span','be-note',assignment?e.confirmed:published?e.lineup:request),el('strong','',seat));
  const time=assignment?.time?' · '+assignment.time+' '+e.serverTime:'';
  const date=el('span','be-date',day?calendar(day,lang)+time:'');
  const foot=link(published?c.lineup:c.event);
  foot.prepend(date);
  details.replaceChildren(illustration(kind),copy,foot);
  details.setAttribute('aria-busy',String(loading));
  if(staleAt)details.append(el('span','be-stale',lastUpdate(lang,staleAt)));
  details.disabled=loading;
  details.onclick=()=>open(kind,published?'lineup':'signup',undefined,{day});
 }
 return function update({lang,board,loading=board===null,staleAt}){
  const e=eventLabels(lang),b=bossLabels(lang),c=briefEventLabels(lang);
  current={lang,board,loading,staleAt,e,c};
  toggle.setAttribute('aria-label',e.lineup);
  drawStorm();
  const result=briefBoss(board);
  const key=result&&[result.kind,result.day,result.time,result.label].join('|');
  const expanded=key===lastBoss&&boss.getAttribute('aria-expanded')==='true';
  lastBoss=key;
  if(!loading&&!result&&boss.matches(':focus'))toggle.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  boss.hidden=!loading&&!result;
  boss.replaceChildren();
  boss.setAttribute('aria-busy',String(loading));
  boss.removeAttribute('aria-expanded');
  boss.disabled=loading||!(result?.time||result?.top50!=null);boss.onclick=null;
  const title=el('span','be-copy');
  if(loading){
   title.textContent=readLabels(lang)[1];
   boss.append(el('span','be-picture'),title,el('span','be-total'));
  }else if(result){
   const {kind,label,day,top100,top50,time}=result;
   title.append(el('strong','',[b[kind],label].filter(Boolean).join(' ')),el('span','be-date',calendar(day,lang)));
   const total=el('span','be-total',c.top(100));
   total.append(el('bdi','',top100.toLocaleString(lang)));
   boss.append(illustration(kind),title,total);
   if(time||top50!=null){
    const extra=el('span','be-extra');
    if(time)extra.append(el('span','',e.serverTime),el('bdi','',time));
    if(top50!=null)extra.append(el('span','',c.top(50)),el('bdi','',top50.toLocaleString(lang)));
    boss.append(extra);
    function expand(show){extra.hidden=!show;boss.setAttribute('aria-expanded',String(show))}
    expand(expanded);boss.onclick=()=>expand(extra.hidden);
   }
  }
  if(!loading&&board)arrive('brief-events',details.querySelector('.be-copy'),title);
 };
}
