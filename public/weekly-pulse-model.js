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
function holdDays(week,plan){
 if(!Array.isArray(plan?.days)||plan.week&&plan.week!==week)return null;
 const rows=unique(plan.days,'day');
 const days=Array.from({length:6},(_,i)=>{
  const dayKey=iso(Date.parse(week)+i*day),row=rows.get(dayKey);
  return {day:dayKey,score:score(row?.score),max:score(row?.max),known:row?.max===null||score(row?.max)!==null};
 });
 return days.some(d=>d.max!==null||d.score!==null)?days:null;
}
function reading(metric,comparison){
 const count=comparison&&Number.isSafeInteger(metric?.count)&&metric.count>0?metric.count:null;
 return {score:metric?.partial?null:score(metric?.score),count,median:count>=3?score(metric.median):null};
}
export function pulseWeeks(performance){
 const {progress,weeks=[]}=performance||{};
 const personal=[...unique(weeks,'week').values()].filter(w=>monday(w?.week))
  .sort((a,b)=>b.week.localeCompare(a.week));
 const current=personal[0];
 const partial=current&&metrics.some(key=>current[key]?.partial===true);
 const compare=Array.isArray(progress?.weeks);
 const records=new Map();
 for(const w of compare?unique(progress.weeks,'week').values():personal){
  if(!monday(w?.week)||(!compare&&metrics.some(key=>w[key]?.partial)))continue;
  const vs=reading(w.vs,compare),donations=reading(w.donations,compare);
  const hold=compare&&w.mode!=='win'?holdDays(w.week,w.hold):null;
  const mode=hold?'hold':compare&&['hold','win'].includes(w.mode)?w.mode:null;
  records.set(w.week,{week:w.week,vs,donations,hold,mode});
 }
 const dates=[...records.keys()].sort(),latest=dates.at(-1);
 // Calendar positions stay fixed across switches. No interpolated values
 // across missing dates or empty samples.
 const completed=[];
 for(let i=0;latest&&i<6;i++){
  const week=iso(Date.parse(latest)-i*day*7);
  if(week<dates[0])break;
  completed.unshift(records.get(week)||{week,vs:reading(),donations:reading()});
 }
 const active=current&&performance?.today>=current.week&&performance.today<iso(Date.parse(current.week)+day*7);
 const runningWeek=monday(progress?.hold?.week)?progress.hold.week:partial||active?current.week:null;
 let running=null;
 if(runningWeek&&(!latest||runningWeek>latest)){
  const row=current?.week===runningWeek?current:null;
  const vs=score(row?.vs?.score),donations=score(row?.donations?.score),hold=holdDays(runningWeek,progress?.hold);
  if(vs!==null||donations!==null||hold)running={week:runningWeek,vs,donations,hold};
 }
 return {completed,running};
}

export function holdRange(days){
 const caps=days.map((d,i)=>i).filter(i=>days[i].max!==null);
 if(!caps.length)return null;
 const first=caps[0],last=caps.at(-1),max=days[first].max;
 if(last-first+1!==caps.length||!caps.every(i=>days[i].max===max))return null;
 return {first,last,max};
}
