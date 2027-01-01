// Only explicitly private responses may supply Hold readings. Never infer a
// plan from a dip in the trend, an announcement or a missing limit.
const day=86400000;
const iso=at=>new Date(at).toISOString().slice(0,10);
const score=n=>Number.isFinite(n)&&n>=0?n:null;
const metrics=['vs','donations'];
function monday(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const date=new Date(s);
 return date.getUTCDay()===1&&iso(date)===s;
}
function unique(list,key){
 const map=new Map();
 for(const item of Array.isArray(list)?list:[]){
  if(item?.[key])map.set(item[key],map.has(item[key])?null:item);
 }
 return map;
}
const planModes=['hold','conserve','win'];
function holdDays(week,plan,mode=plan?.mode){
 if(mode!=null&&(!planModes.includes(mode)||mode!=='hold'&&mode!==plan?.mode))return null;
 if(plan?.mode!=null&&mode!==plan.mode)return null;
 if(!Array.isArray(plan?.days)||plan.week&&plan.week!==week)return null;
 const rows=unique(plan.days,'day');
 const days=Array.from({length:6},(_,i)=>{
  const dayKey=iso(Date.parse(week)+i*day),row=rows.get(dayKey);
  const value=score(row?.score),min=score(row?.min),max=score(row?.max);
  const dailyMode=row&&Object.hasOwn(row,'mode')?row.mode:mode;
  const confirmed=dailyMode===undefined||planModes.includes(dailyMode);
  const known=confirmed&&(row?.max===null||max!==null)&&(min===null||max===null||min<=max);
  const complete=row?.complete===true;
  // A partial score can cross a ceiling. Only a closed day can miss a minimum.
  let warning=null;
  if(week>='2026-12-21'&&value!==null&&known&&min!==null&&(max===null||min<=max)){
   if(max!==null&&value>max)warning='high';
   else if(row.complete===true&&value<min)warning='low';
  }
  const status=value===null?'missing':!known||min===null?'unknown':
   max!==null&&value>max?'high':!complete?'live':value<min?'low':'good';
  return {day:dayKey,score:value,max:known?max:null,min:confirmed&&(max===null||known)?min:null,
   mode:planModes.includes(dailyMode)?dailyMode:null,known,warning,status,complete};
 });
 return days.some(d=>d.min!==null||d.max!==null||d.score!==null)?days:null;
}
function reading(report,own){
 const count=Number.isSafeInteger(report?.count)&&report.count>0?report.count:null;
 // Only verified progress carries a median. Never pull another player's
 // results, counts or limits from personal summaries or older reports.
 const fallback=own?.partial?null:score(own?.score);
 return {score:report?.partial?null:score(report?.score)??fallback,
  count,median:count>=3?score(report.median):null};
}

function serverMonday(today){
 const d=new Date(today);
 if(!Number.isFinite(+d)||iso(d)!==today)return null;
 return iso(+d-(d.getUTCDay()+6)%7*day);
}
export function pulseWeeks(performance){
 const {progress,weeks=[],today}=performance||{};
 const personal=unique(weeks,'week'),published=unique(progress?.weeks,'week');
 const dates=[...new Set([...personal.keys(),...published.keys()])].filter(monday).sort();
 // The server day is authoritative. Older snapshots can instead supply an
 // explicit current Hold or a partial flag on their newest personal week.
 const newest=dates.at(-1),live=progress?.hold;
 const serverWeek=serverMonday(today);
 const current=serverWeek??(monday(live?.week)?live.week:
  metrics.some(k=>personal.get(newest)?.[k]?.partial===true)?newest:null);
 let running=null;
 if(current){
  const row=personal.get(current);
  const vs=score(row?.vs?.score),donations=score(row?.donations?.score);
  const hold=live?.week===current?holdDays(current,live):null;
  // A new server week is a valid selection before its first recorded total.
  if(serverWeek||vs!==null||donations!==null||hold)running={week:current,vs,donations,hold,...(hold?{mode:live.mode===undefined?'hold':live.mode}:{})};
 }
 // Keep calendar gaps between observations but don't spend four of six
 // positions on the empty Mondays before the first publication.
 const end=current?Date.parse(current)-7*day:Date.parse(newest);
 const completed=[];
 for(let i=5;i>=0&&Number.isFinite(end);i--){
  const week=iso(end-i*7*day),w=published.get(week),own=personal.get(week);
  const vs=reading(w?.vs,own?.vs),donations=reading(w?.donations,own?.donations);
  const hold=holdDays(week,w?.hold,w?.mode);
  const mode=planModes.includes(w?.mode)?w.mode:hold&&w.hold.mode===undefined?'hold':null;
  completed.push({week,vs,donations,hold,mode});
 }
 const measured=w=>metrics.some(key=>w[key].score!==null||w[key].median!==null)||w.hold?.some(d=>d.score!==null);
 const first=completed.findIndex(measured);
 if(first<0)return {completed:completed.filter(w=>w.hold),running};
 const last=completed.findLastIndex(w=>measured(w)||w.hold);
 return {completed:completed.slice(first,last+1),running};
}

// Navigation advances one calendar week, even over a gap in the chart.
// Leave the partial week out of the completed trend and its median.
export function pulseSelection({completed,running},requested){
 const latest=running?.week??completed.at(-1)?.week;
 if(!latest)return null;
 const earliest=completed[0]?.week??latest;
 const week=monday(requested)&&requested>=earliest&&requested<=latest?requested:latest;
 const index=completed.findIndex(item=>item.week===week);
 const current=week===running?.week;
 const item=completed[index];
 const value=key=>item?.[key]??{score:current?running[key]:null,count:null,median:null};
 return {
  week,current,index,vs:value('vs'),donations:value('donations'),
  hold:current?running.hold:item?.hold??null,
  previous:week>earliest?iso(Date.parse(week)-7*day):null,
  next:week<latest?iso(Date.parse(week)+7*day):null
 };
}

// The two endpoints line up with the first and last possible labels, whether
// two Mondays or all six have been published. Treat a single date separately.
export const pulsePosition=(i,n)=>n===1?50:100*(1+10*i/(n-1))/12;
export function pulseIndex(fraction,n){
 if(n<2)return 0;
 return Math.max(0,Math.min(n-1,Math.round((fraction*12-1)*(n-1)/10)));
}

export function holdRange(days){
 const caps=days.map((d,i)=>i).filter(i=>days[i].max!==null);
 if(!caps.length)return null;
 const first=caps[0],last=caps.at(-1),max=days[first].max;
 if(last-first+1!==caps.length||!caps.every(i=>days[i].max===max))return null;
 return {first,last,max};
}
