// Never infer identity from display names, which can change or collide.
export const personal=board=>board?.rows?.find(row=>row.mine===true);
export function seriesFor(reports,kind,scope,days,today) {
 if(isContribution(kind))return [];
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
 if(enabled('review')&&p.reviewDue)alerts.push({id:'review-'+p.today,kind:'details'});
 // An older Home response may still carry score-specific notices.
 for(const r of p.results||[])if(!isContribution(r.kind)&&enabled(r.kind,false))
  alerts.push({kind:r.kind,day:r.day,rank:r.rank,scope:r.scope,score:r.score,id:r.kind+'-'+r.day+'-'+r.scope});
 return alerts;
}

const isContribution=kind=>['vs','donations','contributions'].includes(kind);
const amount=n=>Number.isFinite(n)&&n>=0?n:null;
const contribution=row=>({
 name:row.name,vs:amount(row.vs),donations:amount(row.donations),mine:row.mine===true
});

// Old responses have one report per metric. Pair only unique opaque references
// in the same week. A display name (or a position in a sorted list) is not an ID.
function joinLegacy(week){
 const seen=new Map(),ambiguous=new Set();
 for(const kind of ['vs','donations']){
  const refs=new Set();
  for(const {ref} of week[kind]){
   if(refs.has(ref))ambiguous.add(ref);
   refs.add(ref);
  }
 }
 const rows=[];
 for(const kind of ['vs','donations']){
  for(const {name,score,ref,mine} of week[kind]){
   const paired=typeof ref==='string'&&ref.trim()&&!ambiguous.has(ref);
   let row=paired&&seen.get(ref);
   if(!row){
    row=contribution({name,mine});
    rows.push(row);
    if(paired)seen.set(ref,row);
   }
   row[kind]=amount(score);
   if(mine===true)row.mine=true;
  }
 }
 return rows;
}

function isMonday(day){
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const date=new Date(day+'T00:00Z');
 return date.getUTCDay()===1&&date.toISOString().slice(0,10)===day;
}

export function contributionWeeks(reports=[],requestedWeek,currentWeek){
 const weeks=new Map();
 // A personal Home total can precede publication of the shared weekly list.
 // Keep that week selected and show the empty state until totals are available.
 for(const day of [currentWeek,requestedWeek]){
  if(isMonday(day))weeks.set(day,{day,vs:[],donations:[]});
 }
 for(const report of reports){
  const {day,kind,scope,rows}=report;
  if(scope!=='week'||!isContribution(kind)||!Array.isArray(rows))continue;
  if(!isMonday(day))continue;
  if(!weeks.has(day))weeks.set(day,{day,vs:[],donations:[]});
  const week=weeks.get(day);
  if(kind==='contributions')week.contributions=rows.map(contribution);
  else week[kind].push(...rows);
 }
 return Array.from(weeks.values(),week=>{
  const rows=(week.contributions??joinLegacy(week)).filter(r=>typeof r.name==='string'&&r.name.trim()&&(r.vs!==null||r.donations!==null));
  // Conflicting legacy identities must never become a personal total or jump target.
  if(rows.filter(r=>r.mine).length>1)for(const row of rows)row.mine=false;
  return {day:week.day,rows};
 }).sort((a,b)=>b.day.localeCompare(a.day));
}

export function contributionRows(rows,{sort='vs',descending=true,query=''},lang){
 const normalize=s=>s.trim().normalize('NFKC').toLocaleLowerCase(lang);
 const q=normalize(query),collator=new Intl.Collator(lang,{numeric:true,sensitivity:'base'});
 const byName=(a,b)=>collator.compare(a.name,b.name);
 return rows.filter(row=>!q||normalize(row.name).includes(q)).sort((a,b)=>{
  if(sort==='name')return descending?byName(b,a):byName(a,b);
  if(a[sort]===b[sort])return byName(a,b);
  if(a[sort]===null)return 1;
  if(b[sort]===null)return -1;
  return descending?b[sort]-a[sort]:a[sort]-b[sort];
 });
}

const shiftedDay=(day,days)=>new Date(Date.parse(day+'T12:00Z')+days*86400000).toISOString().slice(0,10);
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
// Only unrelated event reports support comparisons. Weekly contributions
// use a separate, explicitly projected shape with no row-level comparisons.
export function performanceRows(report,reports){
 if(isContribution(report.kind))return {rows:[],previous:null};
 const previous=previousWeekReport(report,reports);
 return {rows:report.rows.map(row=>({...row,movement:rowMovement(row,previous)})),previous};
}
export function filterPerformanceRows(rows,{query='',sort='rank',rank='all',alliance='',group='none'}={}){
 const q=query.trim().normalize('NFKC').toLocaleLowerCase();
 const result=rows.filter(r=>(!q||[r.name,r.tag].some(v=>String(v||'').normalize('NFKC').toLocaleLowerCase().includes(q)))&&
  (rank==='all'||Number.isFinite(r.rank)&&r.rank<=Number(rank))&&(!alliance||(r.tag||'NvSP')===alliance));
 const value=(r,k)=>k==='name'?r.name:k==='delta'?r.movement.delta:r[k];
 result.sort((a,b)=>{
  const av=value(a,sort),bv=value(b,sort);
  if(av==null)return bv==null?String(a.name).localeCompare(String(b.name)):1;if(bv==null)return -1;
  return (sort==='name'?String(av).localeCompare(String(bv),undefined,{numeric:true}):(sort==='score'||sort==='delta'?bv-av:av-bv))||String(a.name).localeCompare(String(b.name));
 });
 const groupKey=r=>group==='alliance'?(r.tag||'NvSP'):group==='movement'?(r.movement.delta==null?'unknown':r.movement.delta>0?'up':r.movement.delta<0?'down':'unchanged'):'';
 if(group!=='none')result.sort((a,b)=>groupKey(a).localeCompare(groupKey(b)));
 return result.map(r=>({...r,groupKey:groupKey(r)}));
}
