import {drawMemberWeeks} from './member-weeks.js';
import {dashboardCopy} from './member-copy-dashboard.js';
import {sections,sectionFor,sectionNames,activityNames} from './member-sections.js';
import {bossLabels} from './member-bosses-copy.js';
import {briefCopy} from './passport-briefing.js?v=dashboard-1';
import {eventLabels} from './member-events-copy.js';
import {getMemberToken} from './member-session.js?v=manual-20261023';
import {readMemberTrains} from './passport-trains.js?v=loading-1';
import {bountyConnection} from './nova-bounty-config.js';
import {stormLabels} from './passport-storms.js?v=dashboard-1';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {personal,seriesFor,trend,alertsFor,performanceRows,filterPerformanceRows} from './performance-model.js?v=week-comparison-1';

const art={mg:'marshals-guard',siege:'zombie-siege',street:'street-rush',meteorite:'meteorite',
 desert:'desert-storm',canyon:'canyon-storm',donations:'alliance-donations',boss:'code-boss'};
export const artUrl=id=>id==='rampage'?'./assets/frontier/events/rampage.svg':art[id]?'./assets/frontier/events/'+art[id]+'-small.webp':
 './assets/frontier/'+(id==='vs'?'alliance-duel-vs.svg':id==='trains'?'train.webp':'024-sheriff-star.svg');
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(label,fn,cls)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
const image=key=>{const img=el('img');img.alt='';img.src=artUrl(key);img.decoding='async';img.width=img.height=80;return img};
const combo=(label,values,value,onchange)=>{
 const s=el('select');s.setAttribute('aria-label',label);
 for(const [k,v] of values)s.add(new Option(v,k));
 s.value=value;s.onchange=()=>onchange(s.value);return s;
};
const labelSet=(lang,c)=>({vs:briefCopy(lang)[6],donations:c[1],...activityNames(lang),
 meteorite:eventLabels(lang).meteorite,desert:stormLabels(lang)[2],canyon:stormLabels(lang)[1],trains:dashboardCopy(lang).trains,boss:bossLabels(lang).boss,rampage:bossLabels(lang).rampage});
function displayDate(day,lang,short=false){
 return new Date(day+'T12:00Z').toLocaleDateString(lang,{timeZone:'UTC',month:'short',day:'numeric',year:short?undefined:'numeric'});
}
const names=(c)=>({vip:'VIP',conductor:c[19],passenger:c[20]});
// Fetch only the selected report's renderer. Changing tabs while a module is
// arriving detaches its card, so it cannot replace the next selection.
function reportRenderer(kind){
 if(['boss','rampage'].includes(kind))return import('./member-bosses.js').then(m=>m.drawMemberBosses);
 if(kind==='trains')return import('./member-trains.js').then(m=>m.drawMemberTrains);
 if(['meteorite','desert','canyon'].includes(kind))return import('./member-events.js').then(m=>m.drawMemberEvents);
}
export function drawPerformance(host,data,lang,pick={},openSchedule){
 const c=copy(lang),t=controlsCopy(lang),labels=labelSet(lang,c),state=pick;
 const format=n=>n==null?'—':n.toLocaleString(lang,{maximumFractionDigits:1});
 const card=el('div','perf-card'),top=el('div','perf-top'),nav=el('div','perf-kinds');
 const current=state.kind=sectionFor(state.kind)?state.kind:'canyon';
 const group=sectionFor(current);
 host.dataset.section=group;
 if(group==='weekly')t[3]=eventLabels(lang).rank;
 host.classList.add('md');
 const heading=el('h2',null,group==='weekly'?briefCopy(lang)[5]:group==='trains'?labels.trains:c[0]);top.append(heading);
 const repaint=()=>drawPerformance(host,data,lang,state,openSchedule);
 for(const key of sections[group].kinds){
  const label=labels[key];
  const b=btn(null,()=>{const view=state.view;for(const k of Object.keys(state))delete state[k];Object.assign(state,{kind:key,view});repaint();host.querySelector('.perf-kinds button[aria-pressed=true]')?.focus({preventScroll:true})});
  b.dataset.kind=key;b.setAttribute('aria-pressed',String(key===current));b.append(image(key),el('span',null,label));nav.append(b);
 }
 card.classList.add('md-detail');
 host.replaceChildren(top,...(group==='trains'?[]:[nav]),card);
 const renderer=reportRenderer(current);
 if(renderer){
  card.append(el('p','perf-note','…'));
  return renderer.then(draw=>{
   if(!card.isConnected||host.hidden)return;
   card.replaceChildren();draw(card,data,lang,state,{openSchedule});
  }).catch(()=>{
   if(card.isConnected)card.replaceChildren(el('p','perf-note',c[44]),btn(c[30],repaint));
  });
 }
 if(['vs','donations'].includes(current)){
  const section=el('div','md-section');
  const weekly=state.weekly??(state.scope!=='day');
  for(const [label,selected] of [[c[8],true],[c[7],false]]){
   const b=btn(label,()=>{state.weekly=selected;repaint();host.querySelector('.md-section [aria-pressed=true]').focus({preventScroll:true})});
   b.setAttribute('aria-pressed',String(weekly===selected));section.append(b);
  }
  card.append(section);
  if(weekly)return drawMemberWeeks(card,data,lang,state);
 }
 // The remaining views share a period selector and player rankings.
 const reports=data.reports.filter(r=>r.kind===current);
 const available=new Set(reports.map(r=>r.scope));
 const scopes=['week','day','alliance','server'].filter(s=>available.has(s));
 const scope=state.scope=scopes.includes(state.scope)?state.scope:scopes[0];
 const sub=el('div','perf-controls'),title=el('h3',null,labels[current]);sub.append(title);
 const scopeNames={day:c[5],week:c[6],alliance:'NvSP',server:'1616 · Top 100'};
 if(scopes.length>1)sub.append(combo(c[43],scopes.map(v=>[v,scopeNames[v]]),scope,v=>{state.scope=v;repaint()}));
 const range=combo(c[17],[[0,c[17]],...[7,30,90,365].map(n=>[n,n+' '+c[18]])],state.days||0,v=>{state.days=+v;repaint()});
 sub.append(range);card.append(sub);
 const statBox=(pairs)=>{
  const wrap=el('div','perf-stats');
  for(const [label,value] of pairs){const box=el('div');box.append(el('small',null,label),el('strong',null,value));wrap.append(box)}
  card.append(wrap);
 };
 const empty=()=>card.append(el('p','perf-note',c[16]));
 const series=seriesFor(reports,current,scope,state.days,data.today);
 if(!series.length){empty();return}
 const date=r=>displayDate(r.day,lang)+(r.time?' · '+r.time:'');
 const unit=current==='street'?' m':current==='siege'?' / 20':'';
 const score=x=>format(x)+unit;
 const {points,best,average,latest}=trend(series);
 const controls=el('div','perf-controls'),table=el('div','perf-table'),note=el('div','perf-note');
 const graph=el('div','perf-bars');graph.dir='ltr';

 let selected=Math.max(0,series.findIndex(r=>r.day===state.day&&r.time===state.time));
 if(points.length){
  card.append(el('h4',null,c[8]+' · '+(current==='siege'?c[36]:current==='street'?'m':c[42])+' · '+date(points[0].report)));
  const comparison=performanceRows(points[0].report,data.reports,data.today),weeklyChange=comparison.rows.find(row=>row.mine)?.movement.delta;
  statBox([[c[9],score(latest)],[c[10],score(best)],[c[11],score(average)],[comparison.partial?t[32]:t[22],weeklyChange==null?'—':(weeklyChange>0?'+':'')+format(weeklyChange)]]);
  const readout=el('div','perf-readout');
  const describe=p=>date(p.report)+' · #'+format(p.row.rank)+' · '+score(p.row.score);
  readout.textContent=personal(series[selected])?describe({report:series[selected],row:personal(series[selected])}):describe(points[0]);
  if(points.length>1){
   for(const p of [...points].reverse()){
    const index=series.indexOf(p.report);
    const b=btn(null,()=>{selected=index;period.value=String(index);state.day=series[index].day;state.time=series[index].time;renderRows();readout.textContent=describe(p)});
    b.dataset.index=index;b.setAttribute('aria-label',describe(p));b.title=describe(p);
    b.onfocus=b.onmouseenter=()=>readout.textContent=describe(p);
    const bar=el('i');bar.style.height=(best?100*p.row.score/best:0)+'%';
    b.append(bar,el('span',null,displayDate(p.report.day,lang,true)));graph.append(b);
   }
   card.append(graph,readout);
   requestAnimationFrame(()=>graph.scrollLeft=graph.scrollWidth);
  }
 }else card.append(el('p','perf-note',c[37]));
 const query=el('input');query.type='search';query.placeholder=c[15];query.setAttribute('aria-label',c[15]);query.value=state.query||'';
 const period=combo(c[43],series.map((r,i)=>[i,date(r)]),selected,v=>{selected=+v;state.day=series[selected].day;state.time=series[selected].time;renderRows();const mine=personal(series[selected]);const detail=card.querySelector('.perf-readout');if(detail)detail.textContent=mine?date(series[selected])+' · #'+mine.rank+' · '+score(mine.score):c[37]});
 const jump=btn(c[14],()=>{query.value='';state.query='';state.rank='all';state.alliance='';state.status='all';for(const [field,input] of Object.entries(filterInputs))input.value=state[field]||'';renderRows();const row=table.querySelector('.mine');if(row){table.scrollTop=row.offsetTop-table.clientHeight/2;row.focus({preventScroll:true})}});
 const head=el('h4'),filters=el('div','perf-filters'),ticker=el('div','perf-ticker'),plan=el('div','perf-plan'),filterInputs={};
 head.setAttribute('aria-live','polite');
 const filter=(key,label,options,initial)=>{
  const field=el('label','perf-filter'),caption=el('span',null,label);
  if(!options.some(([value])=>String(value)===String(state[key])))state[key]=initial;
  const input=combo(label,options,state[key],value=>{state[key]=value;renderRows()});filterInputs[key]=input;field.append(caption,input);filters.append(field);
 };
 filter('sort',t[0],[['rank',t[3]],['name',t[1]],['score',t[2]],['delta',t[4]],...(current==='vs'?[['strategy',t[5]]]:[])],current==='vs'&&series[selected].strategy?.mode==='hold'?'strategy':'rank');
 filter('rank',t[3],[['all',t[11]],['10','1–10'],['25','1–25'],['50','1–50']],'all');
 const alliances=[...new Set(series.flatMap(r=>r.rows.map(x=>x.tag||'NvSP')))];
 if(alliances.length>1)filter('alliance',t[8],[['',t[12]],...alliances.sort().map(v=>[v,v])],'');
 if(current==='vs')filter('status',t[9],[['all',t[13]],['on',t[14]],['below',t[15]],['over',t[16]],['missing',t[17]]],'all');
 filter('group',t[6],[['none',t[7]],['alliance',t[8]],['movement',t[10]],...(current==='vs'?[['status',t[9]]]:[])],'none');
 filters.append(btn(t[31],()=>{state.query='';state.rank='all';state.status='all';state.alliance='';state.group='none';query.value='';for(const [field,input] of Object.entries(filterInputs))input.value=state[field];renderRows()}));
 controls.append(head,period,query,jump);
 card.append(controls,filters,plan,ticker,note,table);
 const statusLabel=status=>({on:t[14],below:t[15],over:t[16],missing:t[17],none:'—',up:t[18],down:t[19],unchanged:t[20],unknown:t[21]})[status]||status;
 const signed=n=>(n>0?'+':n<0?'−':'±')+format(Math.abs(n));
 function renderRows(){
  const r=series[selected],mine=personal(r),calculated=performanceRows(r,data.reports,data.today),hold=r.kind==='vs'&&r.strategy?.mode==='hold';
  if(filterInputs.status){filterInputs.status.disabled=!hold;if(!hold){state.status='all';filterInputs.status.value='all';}}
  if(state.sort==='strategy'&&r.strategy?.mode!=='hold'){state.sort='rank';filterInputs.sort.value='rank';}
  for(const b of graph.children)b.setAttribute('aria-pressed',String(+b.dataset.index===selected));
  state.query=query.value;const rows=filterPerformanceRows(calculated.rows,state);
  head.textContent=c[7]+' · '+rows.length+' / '+r.rows.length;
  note.textContent=mine?c[13]+' · '+mine.name+ ' · #'+format(mine.rank)+' · '+score(mine.score):c[37];
  jump.disabled=!mine;plan.replaceChildren();
  if(current==='vs'){
   const title=el('strong',null,hold?c[27]:r.strategy?.mode==='win'?t[26]:t[27]);plan.append(title);
   if(hold){plan.append(el('span',null,t[24]+': '+format(r.strategy.target)+' · '+t[25]+': '+format(r.strategy.cap)),el('p',null,t[28]));}
   plan.dataset.mode=r.strategy?.mode||'unset';
  }
  ticker.replaceChildren();
  const movement=calculated.rows.find(x=>x.mine)?.movement;
  const comparisonLabel=calculated.partial?t[32]:t[22];
  ticker.append(el('strong',null,comparisonLabel),el('span',null,calculated.partial?displayDate(calculated.comparisonStart,lang)+' – '+displayDate(calculated.comparisonEnd,lang):calculated.previous?date(calculated.previous):t[23]));
  if(movement?.delta!=null){const change=el('bdi','perf-change '+(movement.delta>0?'up':movement.delta<0?'down':'unchanged'),signed(movement.delta)+unit+(movement.percent==null?'':' ('+signed(movement.percent)+'%)'));ticker.append(change);}
  const max=Math.max(1,...r.rows.map(x=>x.score||0));table.replaceChildren();let lastGroup=null;
  for(const x of rows){
   if(state.group!=='none'&&x.groupKey!==lastGroup){lastGroup=x.groupKey;table.append(el('h4','perf-group',state.group==='alliance'?lastGroup:statusLabel(lastGroup)));}
   const row=el('div','perf-row'+(x.mine?' mine':''));row.tabIndex=-1;
   const who=el('div','perf-player');who.append(el('bdi',null,(x.tag?'['+x.tag+'] ':'')+x.name+(x.mine?' · '+c[13]:'')));
   if(hold){const status=el('span','perf-status '+x.hold.status,statusLabel(x.hold.status));who.append(status);for(const day of x.hold.days.filter(d=>d.status==='over'))who.append(el('small','perf-over-date',displayDate(day.day,lang,true)+' · '+format(day.score)+' / '+format(r.strategy.cap)));}
   const track=el('span','perf-line'),fill=el('i');fill.style.width=100*(x.score||0)/max+'%';track.append(fill);
   const rank=el('span',null,hold&&state.sort==='strategy'?(x.strategyRank?'#'+format(x.strategyRank):'—'):'#'+format(x.rank));
   rank.title=hold&&state.sort==='strategy'?t[5]:t[3];
   const value=el('div','perf-value');value.append(el('bdi',null,score(x.score)));
   const movement=x.movement,change=el('small','perf-change '+(movement.delta>0?'up':movement.delta<0?'down':'unchanged'),movement.delta==null?'—':signed(movement.delta)+unit+(movement.percent==null?'':' ('+signed(movement.percent)+'%)'));change.title=movement.delta==null?t[21]:comparisonLabel;value.append(change);if(movement.rankChange!=null)value.append(el('small','perf-rank-change',t[29]+': '+signed(movement.rankChange)));
   row.append(rank,who,track,value);table.append(row);
  }
  if(!rows.length)table.append(el('p','perf-note',c[16]));
  table.scrollTop=0;
 }
 query.oninput=renderRows;renderRows();
}

export function mountPerformance({host,locale,id,navigate,openSchedule}){
 const choices=Object.fromEntries(Object.entries(sections).map(([name,{kinds}])=>[name,{kind:kinds[0]}]));
 let board,data,schedules=[],stamp=0,pending=false,choice=choices.performance,last='',muted=new Set();
 const token=getMemberToken(),notice=el('aside','perf-toast');notice.hidden=true;notice.setAttribute('role','status');document.body.append(notice);
 function select(name){choice=choices[name]}
 function open(kind,scope){
  const group=sectionFor(kind);
  if(!group)return;
  choices[group]={kind,scope};navigate(group);
 }
 function valid(){return token&&token===getMemberToken()}
 function draw(){
  if(!valid()||host.hidden)return;
  const combined={...data,schedules,storms:data.storms??board?.performance?.storms??board?.storms??[],
   meteoriteStandings:data.meteoriteStandings??board?.meteoriteStandings??[]};
  drawPerformance(host,combined,locale(),choice,openSchedule);
 }
 async function paint(){
  const lang=locale(),c=copy(lang);
  for(const [name,label] of Object.entries(sectionNames(lang))){
   document.querySelector('.view-tabs [data-view='+name+'] span').textContent=label;
  }
  remind();
  if(host.hidden||!valid())return;
  if(data&&Date.now()-stamp<90000){draw();return}
  // Overlap the module download with the shared authenticated data request.
  reportRenderer(choice.kind)?.catch(()=>{});
  if(pending)return;
  pending=true;host.replaceChildren(el('p','perf-note','…'));
  try{
   const response=await fetch(bountyConnection.endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:bountyConnection.anonKey,'X-Nova-Session':'Bearer '+token},
    body:JSON.stringify({action:'member-leaderboards',view:'passport-events'}),signal:AbortSignal.timeout(20000),cache:'no-store'});
   if(!response.ok)throw Error();
   const json=await response.json(),incoming=json.performance||json.home?.performance;
   if(!valid()||!Array.isArray(incoming?.reports)||!Array.isArray(incoming.trains))throw Error();
   data=incoming;stamp=Date.now();draw();
   if(choice.kind==='trains'&&!schedules.length&&!data.trainLog){
    const schedule=await readMemberTrains(token).catch(()=>null);
    if(valid()&&Array.isArray(schedule)){schedules=schedule;if(choice.kind==='trains')draw()}
   }
  }catch{host.replaceChildren(el('p','perf-note',c[44]),btn(c[30],paint))}
  finally{pending=false}
 }
 function remind(){
  if(!valid()||document.hidden||!board||document.body.dataset.passportView!=='home'){notice.hidden=true;return}
  const lang=locale(),c=copy(lang),labels=labelSet(lang,c);
  const prefix='passport-reminder-v1:'+id()+':';
  const visible=alertsFor(board).find(a=>{try{return !muted.has(a.id)&&!localStorage.getItem(prefix+a.id)}catch{return !muted.has(a.id)}});
  if(!visible){notice.hidden=true;return}
  const a=visible;
  const fingerprint=a.id+lang+(a.hold?JSON.stringify(a.hold):'');
  if(last===fingerprint&&!notice.hidden)return;
  last=fingerprint;
  const close=()=>{muted.add(a.id);try{localStorage.setItem(prefix+a.id,'1')}catch{}notice.hidden=true};
  const action=btn(null,()=>{close();if(a.kind==='details')navigate('details');else open(a.kind,a.hold?'day':a.row?'week':a.scope)});
  const title=a.hold?'VS · '+c[27]:a.train?c[41]:a.row?c[26]:a.kind==='details'?c[24]:labels[a.kind];
  let detail=a.hold?c[28]+' ('+a.hold.cap.toLocaleString(lang)+') · '+
   displayDate(a.hold.firstDay,lang)+' · '+a.hold.firstScore.toLocaleString(lang)+' / '+
   displayDate(a.hold.day,lang)+' · '+a.hold.score.toLocaleString(lang):
   a.train?names(c)[a.train.role]+' · '+displayDate(a.train.date,lang)+' · '+a.train.time+' '+c[23]:
   a.row?labels[a.kind]+' · #'+a.row.rank+' · '+a.row.score.toLocaleString(lang):
   a.kind==='details'?c[25]:displayDate(a.day,lang)+' · #'+a.rank+' · '+a.score.toLocaleString(lang);
  const words=el('span');words.append(el('strong',null,title),el('span',null,detail));action.append(image(a.kind),words);
  const x=btn('×',()=>{close();remind()});x.setAttribute('aria-label',c[29]);notice.replaceChildren(action,x);notice.hidden=false;
 }
 document.addEventListener('visibilitychange',remind);
 window.addEventListener('storage',remind);
 return {paint,open,select,schedule:rows=>{if(Array.isArray(rows))schedules=rows},notify:home=>{
  board=home;
  // Leader handoffs can already include the full authorized report.
  // A compact Home response must not evict a still-current detail read.
  const full=home?.performance;
  if(Array.isArray(full?.reports)&&Array.isArray(full.trains)&&!pending){
   data=full;stamp=Date.now();
  }
  remind();
 },reviewed:()=>{if(board?.performance)board.performance.reviewDue=false;remind()}};
}
