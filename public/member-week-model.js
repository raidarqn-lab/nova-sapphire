// All scores are in whole points. Zero is a result. Missing totals stay blank.
const number=value=>Number.isFinite(value)?value:null;
export function profileStats(record,performance){
 const saved=record?.current||{},live=performance?.profile||{};
 const stats={};
 for(const key of ['totalHeroPower','individualPower','kills','hqLevel','professionLevel','giftLevel']){
  stats[key]=number(live[key])??number(saved[key]);
 }
 stats.profession=live.profession||saved.profession||null;
 return stats;
}
export function homeWeek(home){
 const snapshot=home?.performance?.weeks?.find(w=>[w.vs,w.donations,w.opponent].some(t=>Number.isFinite(t?.total)||Number.isFinite(t?.score)));
 const week=snapshot?.week??home?.week;
 return {week,vs:snapshot?snapshot.vs:home?.personal?.vs,donations:snapshot?snapshot.donations:home?.personal?.donations,opponent:snapshot?.opponent};
}
export const shareOf=({score,total}={})=>Number.isFinite(score)&&total>0&&score<=total?score/total:null;
export const teamLabel=opponent=>[opponent?.tag,opponent?.server?'#'+opponent.server:''].filter(Boolean).join(' ');
export function weekList(data,kind){
 const snapshots=new Map();
 for(const week of data.weeks||[]){
  const metrics=kind==='vs'?[week.vs,week.opponent]:[week.donations];
  if(metrics.some(row=>Number.isFinite(row?.total)||Number.isFinite(row?.score)))snapshots.set(week.week,week);
 }
 // Legacy boards contain personal results but no authoritative opponent total.
 for(const report of data.reports||[]){
  if(report.kind!==kind||report.scope!=='week'||snapshots.get(report.day)?.[kind])continue;
  const mine=report.rows.filter(row=>row.mine===true);
  snapshots.set(report.day,{...snapshots.get(report.day),week:report.day,[kind]:mine.length===1?mine[0]:{}});
 }
 return Array.from(snapshots.values()).filter(w=>w[kind]||kind==='vs'&&w.opponent)
  .sort((a,b)=>b.week.localeCompare(a.week));
}
export function filterWeeks(weeks,kind,{query='',order='newest',days=0,today,lang='en'}){
 const since=days?Date.parse(today)-(days-1)*86400000:-Infinity;
 const normalize=text=>text.normalize('NFKC').toLocaleLowerCase(lang);
 const term=normalize(query.trim());
 return weeks.filter(w=>Date.parse(w.week)+6*86400000>=since&&
  (!term||normalize([w.week,weekDate(w.week,lang),kind==='vs'?teamLabel(w.opponent):''].join(' ')).includes(term)))
  .sort((a,b)=>{
   if(order==='oldest')return a.week.localeCompare(b.week);
   if(order==='score'||order==='rank'){
    const x=number(a[kind]?.[order]),y=number(b[kind]?.[order]);
    if(x==null||y==null)return x==null?y==null?0:1:-1;
    return order==='rank'?x-y:y-x;
   }
   return b.week.localeCompare(a.week);
  });
}
export const weekDate=(day,lang)=>new Date(day+'T12:00Z').toLocaleDateString(lang,{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
export function homeStorms(home){
 const list=home?.performance?.storms??home?.storms??[];
 const today=Date.parse(home?.performance?.today);
 const monday=Number.isFinite(today)?today-((new Date(today).getUTCDay()+6)%7)*86400000:Date.parse(home?.week);
 return list.filter(s=>s.published===true&&!s.provisional&&Date.parse(s.date)>=monday&&Date.parse(s.date)<monday+7*86400000);
}
export function stormSeat(home,kind){
 const team=homeStorms(home).find(s=>s.mode===kind&&s.published===true&&!s.provisional&&
  s.signups?.some(row=>row.mine===true&&['starter','sub'].includes(row.seat)));
 if(!team)return null;
 const row=team.signups.find(row=>row.mine===true&&['starter','sub'].includes(row.seat));
 return {team:team.team,time:team.time,seat:row.seat,date:team.date};
}
