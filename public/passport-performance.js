import {drawMemberWeeks} from './member-weeks.js';
import {scoreChart,revealScores} from './performance-series.js';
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
import {controlsCopy,rankingCopy} from './performance-controls-copy.js';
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
 nav.setAttribute('role','group');nav.setAttribute('aria-label',heading.textContent);
 const repaint=()=>drawPerformance(host,data,lang,state,openSchedule);
 for(const key of sections[group].kinds){
  const label=labels[key];
  const b=btn(null,()=>{
   if(current===key)return;
   const view=state.view;
   for(const k of Object.keys(state))delete state[k];
   Object.assign(state,{kind:key,view});repaint();
   host.querySelector('.perf-kinds button[aria-pressed=true]')?.focus({preventScroll:true});
  });
  b.dataset.kind=key;b.setAttribute('aria-pressed',String(key===current));
  if(group!=='weekly')b.append(image(key));
  b.append(el('span',null,label));nav.append(b);
 }
 card.classList.add('md-detail');
 if(group==='weekly')top.append(nav);
 host.replaceChildren(top,...(group==='performance'?[nav]:[]),card);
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
  section.setAttribute('role','group');section.setAttribute('aria-label',labels[current]);
  const weekly=state.weekly??(state.scope!=='day');
  for(const [label,selected] of [[c[8],true],[c[7],false]]){
   const b=btn(label,()=>{
    if(weekly===selected)return;
    state.weekly=selected;repaint();
    host.querySelector('.md-section [aria-pressed=true]').focus({preventScroll:true});
   });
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
 const rankings=group==='weekly',text=rankingCopy(lang);
 const sub=el('div','perf-controls perf-ranges');
 if(!rankings)sub.append(el('h3',null,labels[current]));
 else if(scopes.length===1)sub.append(el('h3',null,scope==='day'?c[5]:c[6]));
 const scopeNames={day:c[5],week:c[6],alliance:'NvSP',server:'1616 · Top 100'};
 if(scopes.length===2&&available.has('day')&&available.has('week')){
  const tabs=el('div','perf-scopes');
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label',c[43]);
  for(const value of ['day','week']){
   const tab=btn(scopeNames[value],()=>{
    if(state.scope===value)return;
    state.scope=value;state.weekly=false;delete state.day;delete state.time;
    repaint();host.querySelector('.perf-scopes [aria-pressed=true]')?.focus({preventScroll:true});
   });
   tab.setAttribute('aria-pressed',String(value===scope));tabs.append(tab);
  }
  sub.append(tabs);
 }else if(scopes.length>1)sub.append(combo(c[43],scopes.map(v=>[v,scopeNames[v]]),scope,v=>{state.scope=v;repaint()}));
 const range=combo(c[17],[[0,c[17]],...[7,30,90,365].map(n=>[n,n+' '+c[18]])],state.days||0,v=>{
  state.days=+v;repaint();host.querySelector('.perf-ranges select:last-child')?.focus({preventScroll:true});
 });
 sub.append(range);
 if(rankings){
  const header=el('div','perf-rank-head');
  header.append(card.querySelector('.md-section'),sub);card.append(header);
 }else card.append(sub);
 const empty=()=>card.append(el('p','perf-note',c[16]));
 const series=seriesFor(reports,current,scope,state.days,data.today);
 if(!series.length){empty();return}
 const date=r=>displayDate(r.day,lang)+(r.time?' · '+r.time:'');
 const unit=current==='street'?' m':current==='siege'?' / 20':'';
 const score=x=>x==null?'—':format(x)+unit;
 const rankText=n=>n>0?'#'+format(n):'—';
 const {points,best,average}=trend(series);
 const controls=el('div','perf-controls'),table=el('div','perf-table'),note=el('div','perf-note');
 const graph=el('div','perf-bars');graph.dir='ltr';
 const board=el('div','perf-board'),insights=el('div','perf-personal'),list=el('div','perf-list');
 const stats=el('div','perf-stats');
 const title=el('h4');
 const stat=(label,value)=>{
  const box=el('div');box.append(el('small',null,label),el('strong',null,value));stats.append(box);
 };
 if(rankings){card.append(board);board.append(list,insights)}
 else card.append(insights,list);

 let chart;
 let selected=Math.max(0,series.findIndex(r=>r.day===state.day&&r.time===state.time));
 function select(index){
  selected=index;period.value=String(index);state.day=series[index].day;state.time=series[index].time;
  const option=card.querySelector('.perf-readout');
  if(option)option.textContent=describe(series[index]);
  renderRows();
 }
 function describe(report){
  const row=personal(report);
  return date(report)+' · '+(row?rankText(row.rank)+' · '+score(row.score):c[37]);
 }
 if(points.length){
  insights.append(title,stats);
  if(group==='weekly'&&series.length>1&&new Set(series.map(r=>r.day)).size===series.length){
   const records=series.map(report=>({day:report.day,score:personal(report)?.score,label:describe(report)}));
   chart=scoreChart({records,lang,title:c[8],days:scope==='week'?7:1,select});
   insights.append(chart.root);revealScores(chart.root,current+'-'+scope);
  }else if(points.length>1){
   const readout=el('div','perf-readout');
   const restore=()=>{readout.textContent=describe(series[selected])};
   restore();
   for(const p of [...points].reverse()){
    const index=series.indexOf(p.report);
    const b=btn(null,()=>select(index));
    b.dataset.index=index;b.setAttribute('aria-label',describe(p.report));b.title=describe(p.report);
    b.onfocus=b.onmouseenter=()=>readout.textContent=describe(p.report);
    b.onblur=b.onmouseleave=restore;
    const bar=el('i');bar.style.height=(best?100*p.row.score/best:0)+'%';
    b.append(bar,el('span',null,displayDate(p.report.day,lang,true)));graph.append(b);
   }
   insights.append(graph,readout);revealScores(graph,current+'-'+scope);
   requestAnimationFrame(()=>graph.scrollLeft=graph.scrollWidth);
  }
 }else insights.append(el('p','perf-note',c[37]));
 const query=el('input');query.type='search';query.placeholder=c[15];query.setAttribute('aria-label',c[15]);query.value=state.query||'';
 const period=combo(c[43],series.map((r,i)=>[i,date(r)]),selected,v=>select(+v));
 const jump=btn(c[14],()=>{query.value='';state.query='';state.rank='all';state.alliance='';state.status='all';for(const [field,input] of Object.entries(filterInputs))input.value=state[field]||'';renderRows();const row=table.querySelector('.mine');if(row){table.scrollTop=row.offsetTop-table.clientHeight/2;row.focus({preventScroll:true})}});
 const head=el('h4'),filters=el('div','perf-filters'),ticker=el('div','perf-ticker'),plan=el('div','perf-plan'),filterInputs={};
 const options=el('details','perf-options'),toggle=el('summary'),active=el('span');
 options.open=Boolean(state.options);
 options.ontoggle=()=>{state.options=options.open};
 toggle.append(text.filters,active);options.append(toggle,filters);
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
 else state.alliance='';
 if(current==='vs')filter('status',t[9],[['all',t[13]],['on',t[14]],['below',t[15]],['over',t[16]],['missing',t[17]]],'all');
 filter('group',t[6],[['none',t[7]],['alliance',t[8]],['movement',t[10]],...(current==='vs'?[['status',t[9]]]:[])],'none');
 filters.append(btn(t[31],()=>{state.query='';state.rank='all';state.status='all';state.alliance='';state.group='none';state.sort='rank';query.value='';for(const [field,input] of Object.entries(filterInputs))input.value=state[field];renderRows()}));
 controls.append(head,period,jump);
 const search=el('div','perf-search');search.append(query,options);
 list.append(controls,search,plan,ticker,table);
 if(points.length)insights.append(note);
 table.tabIndex=0;table.setAttribute('role','region');table.setAttribute('aria-label',c[7]);
 const statusLabel=status=>({on:t[14],below:t[15],over:t[16],missing:t[17],none:'—',up:t[18],down:t[19],unchanged:t[20],unknown:t[21]})[status]||status;
 const signed=n=>(n>0?'+':n<0?'−':'±')+format(Math.abs(n));
 function renderRows(){
  const r=series[selected],mine=personal(r),calculated=performanceRows(r,data.reports,data.today),hold=r.kind==='vs'&&r.strategy?.mode==='hold';
  if(filterInputs.status){filterInputs.status.disabled=!hold;if(!hold){state.status='all';filterInputs.status.value='all';}}
  if(state.sort==='strategy'&&r.strategy?.mode!=='hold'){state.sort='rank';filterInputs.sort.value='rank';}
  if(filterInputs.status){
   filterInputs.status.parentElement.hidden=!hold;
   filterInputs.sort.querySelector('[value=strategy]').disabled=!hold;
   filterInputs.group.querySelector('[value=status]').disabled=!hold;
   if(!hold&&state.group==='status'){state.group='none';filterInputs.group.value='none'}
  }
  active.textContent=Object.values(filterInputs).filter(input=>input.selectedIndex>0)
   .map(input=>input.getAttribute('aria-label')+' · '+input.selectedOptions[0].text).join(' / ');
  chart?.setSelected(selected);
  for(const b of graph.children)b.setAttribute('aria-pressed',String(+b.dataset.index===selected));
  state.query=query.value;const rows=filterPerformanceRows(calculated.rows,state);
  head.textContent=c[7]+' · '+format(rows.length)+' / '+format(r.rows.length);
  title.textContent=c[8]+' · '+date(r);
  stats.replaceChildren();
  stat(current==='siege'?c[36]:current==='street'?'m':c[42],score(mine?.score));
  stat(t[3],rankText(mine?.rank));stat(c[10],score(best));stat(c[11],score(average));
  note.textContent=mine?t[21]:c[37];
  jump.disabled=!mine;plan.replaceChildren();
  if(current==='vs'&&(hold||r.strategy?.mode==='win')){
   plan.append(el('strong',null,hold?c[27]:t[26]));
   if(hold){plan.append(el('span',null,t[24]+': '+format(r.strategy.target)+' · '+t[25]+': '+format(r.strategy.cap)),el('p',null,t[28]));}
   plan.dataset.mode=r.strategy?.mode||'unset';
  }
  ticker.replaceChildren();
  const movement=calculated.rows.find(x=>x.mine)?.movement;
  const comparisonLabel=calculated.partial?t[32]:scope==='day'?text.sameDay:t[22];
  if(calculated.partial||calculated.previous){
   ticker.append(el('strong',null,comparisonLabel),el('span',null,calculated.partial?displayDate(calculated.comparisonStart,lang)+' – '+displayDate(calculated.comparisonEnd,lang):date(calculated.previous)));
  }else ticker.append(el('span',null,t[23]));
  if(movement?.delta!=null){
   note.textContent=comparisonLabel+' · ';
   note.append(el('bdi','perf-change '+(movement.delta>0?'up':movement.delta<0?'down':'unchanged'),signed(movement.delta)+unit+(movement.percent==null?'':' ('+signed(movement.percent)+'%)')));
  }
  const max=Math.max(1,...r.rows.map(x=>x.score||0));table.replaceChildren();let lastGroup=null;
  for(const x of rows){
   if(state.group!=='none'&&x.groupKey!==lastGroup){lastGroup=x.groupKey;table.append(el('h4','perf-group',state.group==='alliance'?lastGroup:statusLabel(lastGroup)));}
   const row=el('div','perf-row'+(x.mine?' mine':''));row.tabIndex=-1;
   const who=el('div','perf-player');who.append(el('bdi',null,(x.tag?'['+x.tag+'] ':'')+x.name+(x.mine?' · '+c[13]:'')));
   if(hold){const status=el('span','perf-status '+x.hold.status,statusLabel(x.hold.status));who.append(status);for(const day of x.hold.days.filter(d=>d.status==='over'))who.append(el('small','perf-over-date',displayDate(day.day,lang,true)+' · '+format(day.score)+' / '+format(r.strategy.cap)));}
   const track=el('span','perf-line'),fill=el('i');fill.style.width=100*(x.score||0)/max+'%';track.append(fill);
   const rank=el('span',null,rankText(hold&&state.sort==='strategy'?x.strategyRank:x.rank));
   rank.title=hold&&state.sort==='strategy'?t[5]:t[3];
   const value=el('div','perf-value');value.append(el('bdi',null,score(x.score)));
   const movement=x.movement;
   if(movement.delta!=null){
    const change=el('small','perf-change '+(movement.delta>0?'up':movement.delta<0?'down':'unchanged'),signed(movement.delta)+unit+(movement.percent==null?'':' ('+signed(movement.percent)+'%)'));
    change.dir='ltr';change.title=comparisonLabel;value.append(change);
   }
   if(movement.rankChange){
    const delta=el('small','perf-rank-change',signed(movement.rankChange));
    delta.dir='ltr';delta.title=t[29];delta.setAttribute('aria-label',t[29]+' '+delta.textContent);rank.append(delta);
   }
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
 const token=getMemberToken(),notice=el('aside','perf-toast');notice.hidden=true;notice.setAttribute('role','status');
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
  if(!notice.isConnected){
   const home=document.getElementById('home');
   home?.insertBefore(notice,home.querySelector(':scope > .board-switch'));
  }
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
