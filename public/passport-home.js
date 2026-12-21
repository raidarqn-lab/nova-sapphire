import {mountAllianceChat} from './alliance-chat.js?v=weekly-1';
import {mountAnnouncements} from './passport-announcements.js?v=board-1';
import {mountBriefing,briefCopy} from './passport-briefing.js?v=dashboard-1';
import {copy as performanceText} from './performance-copy.js';
import {discordLink} from './passport-discord.js?v=1';
import {stormSection,stormLabels} from './passport-storms.js?v=dashboard-1';
import {getMemberToken} from './member-session.js?v=manual-20261023';
import {bountyConnection} from './nova-bounty-config.js';
import {serverMonday,publishedWeeks,readMemberTrains} from './passport-trains.js?v=loading-1';
import {memberPoster,posterText,posterLabels,posterRange} from './night-express.mjs?v=swaps-1';
import {homeCopy} from './passport-home-copy.js?v=1';

const shift=(date,n)=>new Date(Date.parse(date+'T00:00Z')+86400000*n).toISOString().slice(0,10);
export function serverDate(now=new Date()){
 const local=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'numeric',hourCycle:'h23'});
 const d=Object.fromEntries(local.formatToParts(now).map(part=>[part.type,part.value]));
 return shift(d.year+'-'+d.month+'-'+d.day,+d.hour>=19?1:0);
}
export function homeWeeks(rows,week){
 return publishedWeeks(rows).filter(w=>w.week===week||w.week===shift(week,7)).reverse();
}
const el=(tag,cls,text)=>{
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!=null)n.textContent=text;
 return n;
};
const button=(cls,text,action)=>{
 const b=el('button',cls,text);b.type='button';b.onclick=action;return b;
};
const art=(src,cls)=>{
 const img=el('img',cls);img.alt='';img.src='./assets/frontier/'+src;return img;
};
const localized=(date,lang,options)=>new Intl.DateTimeFormat(lang,{...options,timeZone:'UTC'}).format(new Date(date+'T00:00Z'));

export function roundEntries(board,n){
 return (board.meteoriteRounds??board.meteorite).filter(entry=>entry.round===n)
  .sort((a,b)=>b.date.localeCompare(a.date)||a.rank-b.rank);
}
export function mountHome(host,{locale,edit,profile,performancePanel}){
 const trains=el('section','home-trains'),overview=el('div','nv-overview');
 const community=el('div','home-community');
 const panels={weekly:overview,trains,storms:el('section','event-board')};
 const switcher=el('div','board-switch');
 switcher.setAttribute('role','group');

 // Build large off-screen panels on first use.
 const deferred=new Map();
 function openPanel(key){
  const render=deferred.get(key);
  if(!render)return;
  panels[key].replaceChildren(render());
  deferred.delete(key);
 }
 function selectBoard(key,focus=false){
  openPanel(key);
  switcher.hidden=key==='weekly';
  host.dataset.board=key;

  for(const [id,node] of Object.entries(panels)){
   node.hidden=id!==key;
   switcher.querySelector('[aria-controls="'+node.id+'"]').setAttribute('aria-pressed',String(!node.hidden));
  }
  if(focus){
   const node=key==='storms'?panels.storms.querySelector('.home-storms')||panels.storms:panels[key];
   node.tabIndex=-1;node.focus({preventScroll:true});
   if(node.getBoundingClientRect().top>innerHeight*.65||node.getBoundingClientRect().top<0)
    (key==='weekly'?node:switcher).scrollIntoView({block:'start'});
  }
 }
 for(const [id,node] of Object.entries(panels)){
  node.id='dashboard-'+id;
  const b=button('',null,()=>selectBoard(id,true));
  b.setAttribute('aria-controls',node.id);switcher.append(b);
 }
 host.append(switcher,...Object.values(panels));
 selectBoard('weekly');
 const brief=mountBriefing(host,{profile,edit,community,performancePanel,selectBoard,refresh:()=>loadScores(),showTrain:next=>{
  if(next){selected=next.item.week;day=next.day;full=false;drawTrains();}
  selectBoard('trains',true);
 }});
 overview.append(host.querySelector('.brief'));
 const newsroom=document.getElementById('announcements');
 const newsButton=document.querySelector('[data-view=announcements]');
 let portalPost=null,chatPost=null;
 function describeNews(){
  const lead=portalPost||chatPost;
  brief.news(lang,lead,()=>{
   const portal=!!portalPost;
   newsButton.click();
   if(portal)drawNotices.read?.();else chat.read();
  });
  newsButton.classList.toggle('nv-has-news',!!lead);
 }
 const token=getMemberToken();
 let notices=null,noticePending=false,noticeTime=0;
 let offers=[],shopLoader;
 function refreshShop(){
  if(!shopLoader&&!offers.length)return;
  shopLoader??=import('./passport-shop.js?v=planner-1').then(({mountShop})=>mountShop(host.querySelector('.brief')));
  shopLoader.then(draw=>{
   if(token===getMemberToken())draw(offers,lang);
  }).catch(()=>{shopLoader=null;});
 }
 const drawNotices=mountAnnouncements(newsroom,()=>refreshNotices(true),post=>{portalPost=post;describeNews()});
 async function refreshNotices(force=false){
  if(noticePending || !token || token!==getMemberToken())return;
  drawNotices(notices,lang);refreshShop();
  if(!force && Date.now()-noticeTime<90000)return;
  noticePending=true;
  try{
   const data=await read('member-content');
   if(!Array.isArray(data))throw Error();
   notices=data.filter(item=>item?.kind==='announcement');
   offers=data.filter(item=>item?.kind==='event'&&item.payload?.shopEvent===true);
  }catch{notices=false;offers=[];}
  finally{
   noticePending=false;noticeTime=Date.now();
   if(token===getMemberToken()){drawNotices(notices,lang);refreshShop();}
  }
 }
 let lang=locale(),stamp='',week='',day=0,selected='',full=false;
 let schedules=null,board=null,last=0,pending=false,scoreDay,chartRequest;
 const active=()=>!host.hidden&&!host.closest('[hidden]');
 const chat=mountAllianceChat(newsroom,token,()=>active()||!newsroom.hidden,post=>{chatPost=post;describeNews()});
 const refreshClock=()=>{
  const now=new Date(),date=serverDate(now);
  if(date===stamp)return false;
  stamp=date;week=serverMonday(now);selected='';full=false;last=0;
  schedules=board=null;
  return true;
 };
 function drawTrains(){
  const c=homeCopy(lang),labels=posterLabels(lang);
  brief.departure(lang,schedules);
  trains.replaceChildren();
  if(!schedules?.length){
   trains.append(schedules===false?retry():el('p','home-notice',schedules?labels[8]:'…'));
   return;
  }
  const item=schedules.find(w=>w.week===selected)||schedules[0];
  if(item.week!==selected){
   selected=item.week;
   day=Math.max(0,Array.from({length:7},(_,i)=>shift(selected,i)).indexOf(stamp));
  }
  const {head,rows,range}=posterText(memberPoster(selected,item.rows,lang));
  const dayHeading=i=>localized(shift(item.week,i),lang,{weekday:'long',month:'short',day:'numeric'})+' · '+rows[i][1][1];
  const headBox=el('div','departure'),copy=el('div','departure-copy');
  const controls=el('div','train-actions');
  const kicker=el('div','home-kicker',head[1]+'  ·  '+range);
  const title=el('h2',null,full?labels[6]:localized(shift(item.week,day),lang,{weekday:'long',month:'short',day:'numeric'}));
  if(!full)title.append(el('span','game-day',rows[day][1][1]));
  copy.append(kicker,title);
  if(schedules.length>1||item.week!==week){
   const next=button('change-week',item.week===week?c[14]:c[15],()=>{
    selected=schedules.find(w=>w.week!==item.week).week;day=selected===week?Math.round((Date.parse(stamp)-Date.parse(week))/86400000):0;full=false;drawTrains();trains.querySelector('.change-week')?.focus({preventScroll:true});
   });
   if(schedules.length===1)controls.append(el('strong',null,c[14]));
   else controls.append(next);
  }
  const toggle=button('week-toggle',full?c[7]:c[6],()=>{
   full=!full;drawTrains();trains.querySelector('.week-toggle').focus({preventScroll:true});
  });
  toggle.setAttribute('aria-expanded',String(full));
  controls.append(toggle);copy.append(controls);
  headBox.append(copy,art('train.webp','engraving'));trains.append(headBox);
  if(!full){
   const rail=el('div','rail-days');
   for(let i=0;i<7;i++){
    const date=shift(item.week,i);
    const b=button('',null,()=>{
     day=i;drawTrains();trains.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    });
    b.append(el('span',null,localized(date,lang,{weekday:'short'})),el('bdi',null,localized(date,lang,{day:'numeric'})));
    b.setAttribute('aria-pressed',String(day===i));b.setAttribute('aria-label',dayHeading(i));
    if(date===stamp)b.setAttribute('aria-current','date');
    rail.append(b);
   }
   trains.append(rail);
  }
  const lanes=el('div','train-lanes'+(full?' whole-week':''));
  for(const [index,[awards,,rotation]] of rows.entries()){
   if(!full&&index!==day)continue;
   const line=el('div','rail-pair');
   if(full)line.append(el('h3',null,dayHeading(index)));
   for(const [slot,[name,reason]] of [awards,rotation].entries()){
    const side=el('div','rail-seat'),title=el('div','seat-time');
    title.append(el('bdi',null,slot?'06:00':'00:00'),el('span',null,(slot?rotation:awards)[3]||head[slot?2:0]));
    side.append(title,el('bdi','seat-name',name));
    if(reason){const note=el('div','seat-reason',reason);note.dir='auto';side.append(note);}
    line.append(side);
   }
   lanes.append(line);
  }
  trains.append(lanes);
 }
 function retry(){return button('home-retry',posterLabels(lang)[9],()=>{last=0;refresh(true);});}
 function drawScores(){
  const c=homeCopy(lang),labels=posterLabels(lang);
  const selected=active()&&board?chartRequest:null;
  brief.results(lang,board,selected);
  if(selected){
   chartRequest=null;
   const chart=overview.querySelector('.weekly-pulse:not([hidden])');
   if(chart){
    const target=chart.querySelector('.wp-pick [aria-pressed=true]')||chart.querySelector('.wp-toggle');
    target?.focus({preventScroll:true});
    chart.scrollIntoView({block:'start'});
   }
  }
  const dashboard=briefCopy(lang);
  switcher.setAttribute('aria-label',c[0]);
  [c[0],dashboard[2],stormLabels(lang)[0]].forEach((title,i)=>switcher.children[i].textContent=title);
  deferred.clear();panels.storms.replaceChildren();
  if(!board){
   panels.storms.append(board===false?retry():el('p','home-notice','…'));
   return;
  }
  deferred.set('storms',()=>stormSection(board.storms,lang,performanceText(lang)[13],mode=>performancePanel?.open(mode)));
  for(const key of deferred.keys())if(!panels[key].hidden)openPanel(key);
 }
 async function read(action){
  const response=await fetch(bountyConnection.endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:bountyConnection.anonKey,'X-Nova-Session':'Bearer '+token},body:JSON.stringify(action==='member-leaderboards'?{action,view:'passport-home'}:{action}),cache:'no-store',signal:AbortSignal.timeout(18000)});
  if(!response.ok)throw Error();
  return response.json();
 }
 // The timetable and scores can finish in either order. A score retry must
 // work immediately, even when the original schedule request is still running.
 async function loadScores(){
  const requestDay=stamp;
  if(scoreDay===requestDay||!token||token!==getMemberToken())return;
  scoreDay=requestDay;
  const retry=host.querySelector('.nv-retry');
  if(retry)retry.disabled=true;
  let data=false;
  try{
   const {home}=await read('member-leaderboards');
   const perf=home?.performance;
   const legacy=[week,shift(week,-7)].includes(home?.week)&&[home?.vs,home?.donations,home?.meteorite].every(Array.isArray);
   // A modern private response is independent of the discontinued leader
   // strip. Never require unrelated Meteorite data for a valid score chart.
   if(!legacy&&!Array.isArray(perf?.weeks)&&!Array.isArray(perf?.progress?.weeks))throw Error();
   const list=x=>Array.isArray(x)?x:[];
   const published=list(perf?.storms??home.storms);
   const rounds=list(home.meteoriteRounds??home.meteorite);
   const meteoriteStandings=Array.isArray(home.meteoriteStandings)?home.meteoriteStandings:
    [1,2].flatMap(n=>roundEntries({meteorite:rounds},n).map(row=>({...row,board:'player'})));
   data={...home,meteoriteStandings,storms:published.filter(s=>s?.published===true&&!s.provisional)};
  }catch{
   data=false;
  }finally{
   if(scoreDay===requestDay)scoreDay=null;
   if(retry)retry.disabled=false;
  }
  if(token!==getMemberToken()||requestDay!==stamp)return;
  if(JSON.stringify(data)!==JSON.stringify(board)){
   board=data;performancePanel?.notify(data);drawScores();
  }
 }
 async function refresh(force=false){
  if(document.hidden)return;
  if(!token||token!==getMemberToken()){host.replaceChildren();newsroom.replaceChildren();return;}
  if(!newsroom.hidden){chat(lang);refreshNotices();return}
  if(!active())return;
  chat(lang);
  if(pending)return;
  refreshNotices();
  if(refreshClock()){brief.greet(lang,stamp);drawTrains();drawScores();}
  else brief.departure(lang,schedules);
  if(Date.now()-last<90000)return;
  pending=true;
  const requestDay=stamp;
  const valid=()=>token===getMemberToken()&&requestDay===stamp;
  try{await Promise.all([
   readMemberTrains(token,force===true).then(data=>{if(valid())performancePanel?.schedule(data);return homeWeeks(data,week)}).catch(()=>false).then(data=>{
    if(!valid())return;
    if(JSON.stringify(data)!==JSON.stringify(schedules)){schedules=data;drawTrains();}
   }),
   loadScores()
  ]);}
  finally{
   pending=false;
   if(requestDay!==stamp)refresh();
   else last=Date.now();
  }
 }
 window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
 setInterval(refresh,60000);
 document.getElementById('home-edit').onclick=edit;
 function paint(){
  lang=locale();
  const c=homeCopy(lang);
  for(const [i,key] of ['home','details','journal','rules'].entries())document.querySelector('.view-tabs [data-view="'+key+'"] span').textContent=c[i];
  const editButton=document.getElementById('home-edit');
  editButton.title=c[5];editButton.setAttribute('aria-label',c[5]);
  if(community.lang!==lang){
   const discord=discordLink(lang);
   discord.setAttribute('aria-label',discord.querySelector('strong').textContent);
   community.lang=lang;community.replaceChildren(discord);
  }
  if(!newsroom.hidden){
   brief.menuState(false);chat(lang);chat.enter();refreshNotices();return;
  }
  if(!active()){chartRequest=null;brief.menuState(false);return;}
  selectBoard('weekly');describeNews();
  refreshClock();brief.greet(lang,stamp);drawTrains();drawScores();return refresh();
 }
 paint.chooseWeek=(week,kind)=>{chartRequest={week,kind}};
 paint.closeMenu=()=>brief.menuState(false);
 paint.showWeek=()=>{
  full=true;
  drawTrains();
  selectBoard('trains',true);
  trains.scrollIntoView({block:'start'});
 };
 return paint;
}
