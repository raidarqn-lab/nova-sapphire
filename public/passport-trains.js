import {memberFetch} from './member-session.js?v=manual-20261023';
import {trainDate} from './train-calendar.js';
import {memberRead,checked} from './passport-reads.js';
import {getMemberToken} from './member-session.js?v=manual-20261023';
import {bountyConnection} from './nova-bounty-config.js';
import {languages} from './passport-language.js?v=zh-1';

export function serverMonday(now=new Date()){
 const day=new Date(trainDate(now));
 day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
 return day.toISOString().slice(0,10);
}
// Home, the timetable and the train report share one document-local read.
// An account change or week rollover cannot inherit another schedule.
let schedule;
export function forgetMemberTrains(token){
 if(schedule?.token===token)schedule=null;
}
export async function readMemberTrains(token,force=false){
 if(!token||token!==getMemberToken())throw Error();
 const week=serverMonday();
 if(schedule?.token===token&&schedule.week===week){
  if(schedule.pending||(!force&&Date.now()-schedule.loaded<45000))return schedule.promise;
 }
 const entry=schedule={token,week,pending:true};
 entry.promise=memberRead(token,async()=>{
   const response=await memberFetch(bountyConnection.endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:bountyConnection.anonKey,'X-Nova-Session':'Bearer '+token},body:JSON.stringify({action:'member-trains'}),signal:AbortSignal.timeout(18000),cache:'no-store'});
   checked(response);
   const rows=await response.json();
   if(token!==getMemberToken()||week!==serverMonday()||!Array.isArray(rows))throw Error();
   entry.loaded=Date.now();entry.pending=false;
   return rows;
 },{priority:force?3:1,current:()=>week===serverMonday()}).catch(error=>{if(schedule===entry)schedule=null;throw error;});
 return entry.promise;
}

export function publishedWeeks(records){
 if(!Array.isArray(records))throw Error();
 return records.filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r?.week)&&Array.isArray(r.rows)&&new Date(r.week+'T00:00Z').getUTCDay()===1).sort((a,b)=>b.week.localeCompare(a.week));
}
export function chooseWeek(weeks,current,selected){
 return weeks.find(w=>w.week===selected)||weeks.find(w=>w.week===current)||weeks.filter(w=>w.week>current).at(-1)||weeks[0];
}
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
// Render the schedule as responsive text on all member screens.
function memberSchedule({head,rows,mixed,times,variable},renderer){
 const table=el('div');table.className='train-mobile';table.dir='ltr';
 const line=(tag,left,right)=>{
  const pair=el('div');
  for(const [name,note,time] of [left,right]){
   const lane=el('div'),title=el(tag,name),reason=el('span',note);
   title.dir=reason.dir='auto';
   if(time){const clock=el('b',time);clock.dir='ltr';lane.append(clock,el('br'));}
   lane.append(title,reason);pair.append(lane);
  }
  table.append(pair);
 };
 table.append(el('strong',head[1]));
 if(!variable)line('b',['00:00',mixed?head[3]:head[0]+' · '+head[3]],['06:00',mixed?'':head[2]]);
 for(const [i,[a,day,r]] of rows.entries()){
  const label=el('strong',day[0]+' · '+day[1]);label.dir='auto';
  const lane=(cell,column)=>[cell[0],renderer.trainCaption(variable&&!mixed?[...cell,head[column*2]]:cell,mixed||variable),variable&&times[i*2+column]];
  table.append(label);line('bdi',lane(a,0),lane(r,1));
 }
 return table;
}

export function mountPassportTrains(host){
 let owner='',loading=false,records=null,selected='',lang='en',renderer,failed=false,previous='',lastWeek='';
 const visible=()=>!document.hidden&&!host.closest('[hidden]');
 const today=()=>serverMonday();
 async function refresh(force=false){
  if(!visible()||loading)return;
  const token=getMemberToken();
  if(!token||owner!==token){host.replaceChildren();previous='';records=null;selected='';owner=token;}
  if(!token)return;
  loading=true;
  try{
   renderer=await import('./night-express.mjs?v=swaps-1');
   if(!records)host.textContent='…';
   const result=publishedWeeks(await readMemberTrains(token,force));
   if(token!==getMemberToken())throw Error();
   records=result;failed=false;
   if(lastWeek!==today())selected='';
   lastWeek=today();
  }catch{records=null;failed=true;}
  finally{loading=false;paint();}
 }
 function paint(){
  if(!visible())return;
  const labels=renderer?.posterLabels(lang);
  if(failed){
   const retry=el('button',labels?.[9]||'↻');retry.type='button';retry.onclick=()=>refresh(true);
   host.replaceChildren(retry);previous='';return;
  }
  if(!records||!renderer)return;
  const week=chooseWeek(records,today(),selected);
  if(!week){host.textContent=labels[8];previous='';return;}
  const key=JSON.stringify([lang,records.map(w=>w.week),week]);
  if(key===previous)return;
  const toolbar=el('div'),title=el('h3',labels[6]),pick=el('select');
  pick.setAttribute('aria-label',labels[6]);
  for(const w of records){
   const option=el('option',renderer.posterRange(w.week,lang));option.value=w.week;pick.append(option);
  }
  pick.value=week.week;pick.onchange=()=>{selected=pick.value;paint();host.querySelector('select')?.focus({preventScroll:true});};
  const promo=renderer.memberPoster(week.week,week.rows,lang);
  toolbar.append(title,pick);
  host.lang=lang;host.dir=lang==='ar'?'rtl':'ltr';host.replaceChildren(toolbar,memberSchedule(renderer.posterText(promo),renderer));previous=key;
 }
 const check=()=>{if(visible())refresh();};
 window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);
 setInterval(check,60000);
 return (active,language)=>{
  host.hidden=!active;
  lang=Object.hasOwn(languages,language)?language:'en';
  if(active)check();
 };
}
