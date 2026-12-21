// Keep identity matching on the server. Never use names, score order or the
// first row of a leaderboard to reconstruct a personal result.
const real=n=>Number.isFinite(n)&&n>=0;
const list=rows=>Array.isArray(rows)?rows:[];
export function peers(progress){
 const group=progress?.squads;
 return group?.count>=5&&real(group.median)&&group.hq>0?group:null;
}
export function recorded(progress){
 return list(progress?.weeks).filter(w=>/^\d{4}-\d\d-\d\d$/.test(w.week)&&
  ['vs','donations'].some(key=>w[key]?.count>=3&&real(w[key].total))).sort((a,b)=>b.week.localeCompare(a.week));
}
export function savedSquads(record){
 return list(record?.current?.squads).flatMap((s,i)=>s?.type&&real(s.power)?[{...s,slot:i+1}]:[]);
}
export function squadChange(record,slot=0){
 const current=record?.current?.squads?.[slot];
 if(!current?.type||!real(current.power))return null;
 const end=Date.parse(record.current.updatedAt);
 const values=list(record.history).filter(h=>Date.parse(h.savedAt)<=end).sort((a,b)=>Date.parse(b.savedAt)-Date.parse(a.savedAt));
 for(const point of values){
  const s=point.data?.squads?.[slot];
  if(!real(s?.power)||current.type!==s.type)return null;
  if(end-Date.parse(point.savedAt)>=30*86400000)return {from:point.savedAt,to:record.current.updatedAt,change:current.power-s.power};
 }
 return null;
}
export function stormRecord(data,kind){
 const rows=list(data.reports).filter(r=>r.kind===kind&&r.scope==='alliance'&&r.day&&r.day<=data.today);
 const record=new Map();
 for(const r of rows){
  const key=[r.day,r.time,r.team].join('/');
  if(record.has(key))record.set(key,null);else record.set(key,r);
 }
 const events=[...record.values()].filter(Boolean).sort((a,b)=>(b.day+(b.time||'')).localeCompare(a.day+(a.time||'')));
 const count=(list,won)=>list.filter(r=>r.won===won).length;
 const levels=[...new Set(events.map(r=>r.team).filter(t=>['A','B'].includes(t)))];
 const teams=['',...levels.sort()].map(team=>{
  const played=team?events.filter(r=>r.team===team):events;
  return {team,wins:count(played,true),losses:count(played,false),played};
 });
 const assignments=list(data.storms).filter(s=>s.mode===kind&&s.published===true&&!s.provisional&&s.date<=data.today)
  .map(s=>list(s.signups).filter(row=>row.mine===true&&['starter','sub'].includes(row.seat)))
  .filter(rows=>rows.length===1).map(rows=>rows[0].seat);
 return {teams,assignments};
}
export function privateBests(data){
 const best=new Map(),reports=new Map();
 for(const r of list(data.reports)){
  const key=[r.kind,r.scope,r.day,r.time].join('/');
  reports.set(key,reports.has(key)?null:r);
 }
 for(const r of reports.values()){
  if(!r)continue;
  if(!['canyon','desert','mg','siege','street','meteorite'].includes(r.kind)||!r.day||r.day>data.today||
     ['signup','lineup','listed'].includes(r.scope))continue;
  const own=list(r.rows).filter(row=>row.mine===true);
  if(own.length!==1||!real(own[0].score))continue;
  const id=r.kind+'/'+r.scope,previous=best.get(id);
  if(!previous||own[0].score>previous.score||own[0].score===previous.score&&r.day>previous.day)
   best.set(id,{kind:r.kind,scope:r.scope,day:r.day,time:r.time,score:own[0].score});
 }
 return [...best.values()].sort((a,b)=>b.day.localeCompare(a.day));
}
export function verifiedDuel(w){
 const days=w?.matchup?.days;
 if(!Array.isArray(days)||days.length!==6||days.some((d,i)=>Date.parse(d.day)!==Date.parse(w.week)+i*86400000||
  !real(d.alliance)||!real(d.opponent)))return null;
 return {...w.matchup,won:days.filter(d=>d.alliance>d.opponent).length,lost:days.filter(d=>d.opponent>d.alliance).length};
}
