// Never infer identity from display names, which can change or collide.
export const personal=board=>board?.rows?.find(row=>row.mine===true);
export function seriesFor(reports,kind,scope,days,today) {
 const since=days?Date.parse(today)-(days-1)*86400000:-Infinity;
 return reports.filter(r=>r.kind===kind&&r.scope===scope&&Date.parse(r.day)>=since)
  .sort((a,b)=>(b.day+(b.time||'')).localeCompare(a.day+(a.time||'')));
}
export function trend(reports) {
 const points=reports.map(report=>({report,row:personal(report)})).filter(p=>Number.isFinite(p.row?.score));
 const values=points.map(x=>x.row.score);
 return {points,latest:values[0],best:values.length?Math.max(...values):null,
  change:values.length>1?values[0]-values[1]:null,
  average:values.length?values.reduce((a,b)=>a+b,0)/values.length:null};
}
export function trainHistory(rows,role,days,today){
 const since=days?Date.parse(today)-(days-1)*86400000:-Infinity;
 return rows.filter(r=>!r.upcoming&&Date.parse(r.date)>=since&&(!role||role===r.role))
  .sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
}
export function alertsFor(home,now=Date.now()){
 const p=home?.performance;if(!p)return [];
 const alerts=[],settings=p.settings||{};
 const enabled=(key,initial=true)=>settings[key]??initial;
 const trains=(p.trains||[]).filter(r=>r.upcoming).map(r=>({...r,at:Date.parse(r.date+'T'+r.time+':00-02:00')}))
  .filter(r=>r.at>now&&r.at<=now+48*3600000&&enabled(r.role)).sort((a,b)=>a.at-b.at);
 for(const train of trains){
  const soon=enabled('soon',false)&&train.at-now<=6*3600000;
  alerts.push({id:['train',train.role,train.at,soon?'soon':'next'].join('-'),kind:'trains',train});
 }
 // Ignore stale single-day alerts while a previous Home response is cached.
 const h=p.hold;
 if(enabled('hold')&&h&&h.firstDay<h.day&&h.firstScore>h.cap&&h.score>h.cap)
  alerts.push({id:'hold-two-'+h.day,kind:'vs',hold:h});
 if(enabled('review')&&p.reviewDue)alerts.push({id:'review-'+p.today,kind:'details'});
 for(const kind of ['vs','donations']){
  const row=home.personal?.[kind];
  if(enabled(kind==='vs'?'topVS':'topDonations')&&row?.rank>0&&row.rank<=5&&row.score>0&&!(kind==='vs'&&p.hold))
   alerts.push({id:['top',home.week,kind].join('-'),kind,row});
 }
 for(const r of p.results||[])if(enabled(r.kind,false))alerts.push({...r,id:r.kind+'-'+r.day+'-'+r.scope});
 return alerts;
}

const shiftedDay=(day,days)=>new Date(Date.parse(day+'T12:00Z')+days*86400000).toISOString().slice(0,10);
const weekStart=day=>shiftedDay(day,-((new Date(day+'T12:00Z').getUTCDay()+6)%7));
// Compare the same report scope and calendar day last week, never an arbitrary
// older upload, and never match mutable or duplicate display names.
export function previousWeekReport(report,reports){
 const day=shiftedDay(report.day,-7);
 return reports.filter(r=>r.kind===report.kind&&r.scope===report.scope&&r.day===day)
  .sort((a,b)=>String(b.time||'').localeCompare(String(a.time||'')))[0]||null;
}
export function rowMovement(row,previous){
 if(!row.ref)return {delta:null,percent:null,rankChange:null};
 const matches=(previous?.rows||[]).filter(r=>r.ref===row.ref);
 const before=matches.length===1?matches[0]:null;
 if(!before||!Number.isFinite(before.score)||!Number.isFinite(row.score))return {delta:null,percent:null,rankChange:null};
 const delta=row.score-before.score;
 return {delta,percent:before.score>0?100*delta/before.score:null,
  rankChange:Number.isFinite(before.rank)&&Number.isFinite(row.rank)?before.rank-row.rank:null};
}
export function holdStanding(row,report,reports,today){
 const rule=report.strategy;
 if(report.kind!=='vs'||rule?.mode!=='hold')return {status:'none',excess:null,days:[]};
 const start=weekStart(report.day),dates=Array.from({length:report.scope==='week'?6:1},(_,i)=>report.scope==='week'?shiftedDay(start,i):report.day).filter(d=>d<=today);
 const days=dates.map(day=>{
  const reading=report.scope==='day'?row:reports.find(r=>r.kind==='vs'&&r.scope==='day'&&r.day===day)?.rows.find(r=>row.ref&&r.ref===row.ref);
  const score=reading?.score,capApplies=(Date.parse(day)-Date.parse(start))/86400000<4;
  return {day,score,status:!Number.isFinite(score)||reading?.eligible===false?'missing':capApplies&&score>rule.cap?'over':score<rule.target?'below':'on'};
 });
 const status=days.some(d=>d.status==='over')?'over':!days.length||days.some(d=>d.status==='missing')?'missing':days.some(d=>d.status==='below')?'below':'on';
 return {status,days,excess:status==='on'?days.reduce((sum,d)=>sum+d.score-rule.target,0):null};
}
export function performanceRows(report,reports,today){
 const dayCount=report.kind==='donations'?7:6;
 const partial=report.scope==='week'&&report.day===weekStart(today)&&today<=shiftedDay(report.day,dayCount-1);
 const days=partial?Array.from({length:dayCount},(_,i)=>shiftedDay(report.day,i)).filter(day=>day<=today):[];
 const sumDays=(row,offset)=>{
  if(!row.ref)return null;
  const values=days.map(day=>{
   const readings=reports.filter(r=>r.kind===report.kind&&r.scope==='day'&&r.day===shiftedDay(day,offset));
   const matches=readings.flatMap(r=>r.rows.filter(x=>x.ref===row.ref));
   return matches.length===1&&Number.isFinite(matches[0].score)&&matches[0].eligible!==false?matches[0].score:null;
  });
  return values.length&&values.every(value=>value!==null)?values.reduce((sum,value)=>sum+value,0):null;
 };
 const previous=previousWeekReport(report,reports);
 const rows=report.rows.map(row=>{
  let movement=rowMovement(row,previous);
  if(partial){
   const currentScore=sumDays(row,0),previousScore=sumDays(row,-7);
   const delta=currentScore!==null&&previousScore!==null?currentScore-previousScore:null;
   movement={delta,percent:delta!==null&&previousScore>0?100*delta/previousScore:null,rankChange:null,currentScore,previousScore};
  }
  return {...row,movement,hold:holdStanding(row,report,reports,today)};
 });
 const eligible=rows.filter(r=>r.hold.excess!==null).sort((a,b)=>a.hold.excess-b.hold.excess);
 let prior=null,rank=0;
 eligible.forEach((row,i)=>{if(row.hold.excess!==prior)rank=i+1;row.strategyRank=rank;prior=row.hold.excess;});
 return {rows,previous,partial,comparisonStart:partial?shiftedDay(report.day,-7):previous?.day,
  comparisonEnd:partial?shiftedDay(today,-7):previous?.day};
}
export function filterPerformanceRows(rows,{query='',sort='rank',rank='all',alliance='',status='all',group='none'}={}){
 const q=query.trim().normalize('NFKC').toLocaleLowerCase();
 const result=rows.filter(r=>(!q||[r.name,r.tag].some(v=>String(v||'').normalize('NFKC').toLocaleLowerCase().includes(q)))&&
  (rank==='all'||Number.isFinite(r.rank)&&r.rank<=Number(rank))&&(!alliance||(r.tag||'NvSP')===alliance)&&
  (status==='all'||r.hold.status===status));
 const value=(r,k)=>k==='name'?r.name:k==='delta'?r.movement.delta:k==='strategy'?r.hold.excess:r[k];
 result.sort((a,b)=>{
  const av=value(a,sort),bv=value(b,sort);
  if(av==null)return bv==null?String(a.name).localeCompare(String(b.name)):1;if(bv==null)return -1;
  return (sort==='name'?String(av).localeCompare(String(bv),undefined,{numeric:true}):(sort==='score'||sort==='delta'?bv-av:av-bv))||String(a.name).localeCompare(String(b.name));
 });
 const groupKey=r=>group==='alliance'?(r.tag||'NvSP'):group==='status'?r.hold.status:group==='movement'?(r.movement.delta==null?'unknown':r.movement.delta>0?'up':r.movement.delta<0?'down':'unchanged'):'';
 if(group!=='none')result.sort((a,b)=>groupKey(a).localeCompare(groupKey(b)));
 return result.map(r=>({...r,groupKey:groupKey(r)}));
}
