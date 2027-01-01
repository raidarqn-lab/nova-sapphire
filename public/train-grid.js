import {memberFetch} from './member-session.js?v=manual-20261023';
import {memberRead,checked} from './passport-reads.js';
import {bountyConnection} from './nova-bounty-config.js';
import {el,button} from './member-ui.js';
import {homeCopy} from './passport-home-copy.js?v=1';
import {trainLabels} from './member-trains-copy.js';
import {memberPoster,posterText} from './night-express.mjs?v=swaps-1';
import {trainPortrait,trainPhotoSource,setTrainPhoto} from './train-portrait.js?v=rail-1';

const messages={pl:"Brak przydziału|Ten tydzień",

 en:'Not assigned|This week',fr:'Non attribué|Cette semaine',es:'Sin asignar|Esta semana',
 pt:'Não atribuído|Esta semana',de:'Nicht vergeben|Diese Woche',id:'Belum ditugaskan|Minggu ini',
 vi:'Chưa phân công|Tuần này',ko:'미배정|이번 주',ar:'غير معيّن|هذا الأسبوع',
 'zh-CN':'未分配|本周','zh-TW':'未指派|本週'
};
const clock=['00:00','06:00'];
const value=s=>typeof s==='string'?s.trim():'';

// Keep the published seat and both of its occupants together. The poster
// validates swaps and localizes the train type before moving a departure.
export function trainGridData(item,lang){
 const entries=Array(14).fill(null);
 for(const row of item.rows){
  const slot=Number(row?.slot??1);
  if(!Number.isInteger(row?.day)||row.day<0||row.day>6||![1,2].includes(slot)||
     row.trainType==='purchased'||row.draft===true||row.published===false||
     !['scheduled','completed','recorded'].includes(row.status??'scheduled'))continue;
  const source=row.day*2+slot-1;
  if(entries[source]!==null){entries[source]=false;continue;}
  const gift=!!row.giftPlayerKey,key=gift?row.giftPlayerKey:row.playerKey;
  const name=value(gift?row.giftName:row.currentName||row.name);
  const vip=value(row.vipName);
  // Never forward custom notes, scores or staff evaluations to this view.
  const caption=[row.award,row.reason].join(' ');
  const donations=row.selectionSource==='previous-week-donations'||/\bdonations?\b/i.test(caption);
  const vs=row.selectionSource==='previous-week-vs'||/\b(vs|save week|hard save)\b/i.test(caption);
  const reason=donations?'Alliance donations':vs?'VS performance':
   ['Desert Storm','DS','Canyon Storm','CS','Desert Storm performance','Canyon Storm performance','Star of Desert Storm','Alliance Champion','Alliance Sponsor'].includes(row.reason)?row.reason:'';
  entries[source]={
   day:row.day,slot,departureIndex:row.departureIndex,departureTime:row.departureTime,reason,
   playerKey:key,name,
   conductor:key&&name?{name,key,photo:gift?row.giftPortrait:row.portrait}:null,
   vip:row.vipPlayerKey&&vip?{name:vip,key:row.vipPlayerKey,photo:row.vipPortrait}:null
  };
 }
 const poster=memberPoster(item.week,entries.filter(Boolean),lang);
 const {head,range,rows,mixed,times,variable}=posterText(poster);
 const order=poster.departures;
 const valid=order?.length===14&&new Set(order).size===14&&order.every(n=>Number.isInteger(n)&&n>=0&&n<14);
 return {head,range,mixed,variable,days:poster.days.map(({date},index)=>({
  date,game:rows[index][1][1],
  trips:times.slice(index*2,index*2+2).map((time,col)=>{
   const dest=index*2+col,source=valid?order.indexOf(dest):dest;
   const row=entries[source],cell=rows[index][col*2];
   return {time,source,dest,type:cell[3]||head[col*2],conductor:row?.conductor||null,vip:row?.vip||null,
    reason:row?.conductor?cell[1]:''};
  })
 }))};
}

// Portraits are optional. Schedule data renders immediately and never waits
// for a signed URL. Each cache entry belongs to one verified published week.
const photos=new WeakMap();
export async function readTrainPhotos(item,token,current){
 const old=photos.get(item);
 if(old?.token===token&&old.expires>Date.now())return old.promise;
 const entry={token,expires:Date.now()+12*60000};
 entry.promise=memberRead(token,async()=>{
  const response=await memberFetch(bountyConnection.endpoint,{method:'POST',cache:'no-store',
   headers:{'Content-Type':'application/json',apikey:bountyConnection.anonKey,'X-Nova-Session':'Bearer '+token},
   body:JSON.stringify({action:'member-trains',portraitWeek:item.week}),signal:AbortSignal.timeout(12000)});
  const data=await checked(response).json();
  return data?.week===item.week&&Array.isArray(data.rows)&&data.rows.length<=14?data.rows:[];
 },{priority:-1,current}).catch(error=>{
  if(photos.get(item)===entry)photos.delete(item);
  throw error;
 });
 photos.set(item,entry);
 return entry.promise;
}

// A reassignment can occur between reading the timetable and signing copies.
// Match each role independently. Never pair by name or display position.
export function photoForSeat(rows,source,dest,role,key){
 const matches=rows.filter(row=>row?.day===Math.floor(source/2)&&row.slot===source%2+1);
 if(matches.length!==1||(matches[0].departureIndex??source)!==dest)return '';
 const row=matches[0],vip=role==='vip';
 if(!key||key!==(vip?row.vipPlayerKey:row.playerKey))return '';
 return trainPhotoSource(vip?row.vipPortrait:row.portrait);
}

function crew(role,person,roleName,empty,reason,bind){
 const seat=el('div','rail-'+role+(person?'':' rail-empty')),copy=el('div','rail-identity');
 const name=el('bdi','rail-name',person?.name||empty);
 if(person)name.translate=false;
 copy.append(el('span','rail-accessible',roleName+' '),name);
 if(reason)copy.append(el('span','rail-reason',reason));
 const face=trainPortrait({...person,role});
 if(person&&!trainPhotoSource(person.photo))bind(face,role,person.key);
 seat.append(face,copy);
 return seat;
}
function departureTime(time,type){
 const heading=el('div','rail-time');
 heading.append(el('bdi',null,time),el('span',null,type));
 return heading;
}
export function trainGrid({item,lang,day,full,today,current,alternative,next,upNext,change}){
 const {head,range,days,mixed,variable}=trainGridData(item,lang);
 const c=homeCopy(lang),labels=trainLabels(lang),[empty,thisWeek]=(messages[lang]||messages.en).split('|');
 const dateText=(date,options)=>new Intl.DateTimeFormat(lang,{timeZone:'UTC',...options}).format(new Date(date+'T00:00Z'));
 const out=document.createDocumentFragment(),faces=[];
 const bar=el('div','rail-toolbar'),title=el('div','rail-title'),legend=el('div','rail-legend');
 title.append(el('h2',null,labels.schedule),el('div',null,range+' · '+head[1]));
 for(const role of ['conductor','vip'])legend.append(el('span','rail-key-'+role,labels.role[role]));
 const tools=el('div','rail-tools'),modes=el('div','rail-modes');
 if(alternative)tools.append(button(current?c[14]:thisWeek,()=>change({week:alternative.week},'.change-week'),'change-week'));
 else if(!current)tools.append(el('strong',null,c[14]));
 for(const weekMode of [true,false]){
  const selector=weekMode?'rail-full':'rail-single';
  const b=button(weekMode?c[6]:c[7],()=>{if(full!==weekMode)change({full:weekMode},'.'+selector)},selector);
  b.setAttribute('aria-pressed',String(full===weekMode));
  modes.append(b);
 }
 tools.append(modes);bar.append(title,legend,tools);out.append(bar);
 if(!full){
  const rail=el('div','rail-days');
  days.forEach(({date,game},i)=>{
   const b=button(null,()=>change({day:i},'.rail-days [aria-pressed=true]'));
   b.append(el('span',null,dateText(date,{weekday:'short'})),el('bdi',null,dateText(date,{day:'numeric'})));
   b.setAttribute('aria-pressed',String(day===i));b.setAttribute('aria-label',dateText(date,{dateStyle:'full'})+' · '+game);
   if(date===today)b.setAttribute('aria-current','date');
   rail.append(b);
  });
  out.append(rail);
 }
 const grid=el('div','train-lanes'+(full?' whole-week':'')+(mixed?' rail-mixed':'')+(variable?' rail-variable':''));
 const columns=el('div','rail-columns');
 columns.setAttribute('aria-hidden','true');
 columns.append(el('span',null,labels.day),...clock.map((time,i)=>departureTime(time,mixed?'':head[i*2])));
 if(!variable)grid.append(columns);
 days.forEach(({date,game,trips},i)=>{
  if(!full&&day!==i)return;
  const line=el('section','rail-pair'),heading=el('h3','rail-date');
  const when=el('time',null,dateText(date,{month:'short',day:'numeric'}));when.dateTime=date;
  heading.append(el('strong',null,dateText(date,{weekday:'long'})),when,el('small',null,game));
  if(date===today){
   heading.setAttribute('aria-current','date');
   heading.append(el('span','rail-today',c[15]));
  }
  line.append(heading);
  trips.forEach(({time,type,conductor,vip,reason,source,dest},slot)=>{
   const bind=(face,role,key)=>faces.push({face,role,key,source,dest});
   const trip=el('div','rail-seat'),pair=el('div','rail-crew');
   if(next?.day===i&&next.slot===slot){
    trip.classList.add('rail-next');
    pair.append(el('span','rail-upcoming',upNext));
   }
   pair.append(crew('conductor',conductor,labels.role.conductor,empty,reason,bind),
    crew('vip',vip,labels.role.vip,empty,null,bind));
   trip.append(departureTime(time,type),pair);
   line.append(trip);
  });
  grid.append(line);
 });
 out.append(grid);
 return {out,fill:faces.length?rows=>{
  for(const {face,role,key,source,dest} of faces)setTrainPhoto(face,photoForSeat(rows,source,dest,role,key));
 }:null};
}
