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
