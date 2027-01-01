import {pulseCopy} from './weekly-pulse-copy.js';
import {pulseWeeks,pulseSelection,pulseIndex,pulsePosition} from './weekly-pulse-model.js';
import {button,el,format,icon} from './member-ui.js';
import {curvePath} from './performance-series.js';
import {posterRange} from './night-express.mjs?v=swaps-1';

const instances=new WeakMap();
let serial=0;
function header(id,c){
 const node=el('div','wp-head');
 node.innerHTML=`<div class="wp-kicker"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="12" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v4"/></svg></div>
   <h2></h2>
   <svg viewBox="0 0 280 84" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <defs>
     <linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="var(--them)" stop-opacity=".48"/><stop offset="1" stop-color="var(--them)" stop-opacity=".07"/></linearGradient>
     <pattern id="${id}-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="M0 0V3" stroke="var(--ink)" stroke-opacity=".3" stroke-width=".65"/></pattern>
    </defs>
    <circle cx="174" cy="42" r="27" fill="url(#${id}-sky)"/>
    <path d="M61 37h121m-65-2h51m12 9h69m-104-18h43m-4 1h33" stroke="var(--paper)" opacity=".63" stroke-width="1.4"/>
    <path d="M0 71L45 53l18 4 27-13 17-1 9-11 6 5 9-5 9 9 5 12 24 6 17-7 10-10 8 2 6-5 15 4 14-7 41-20V84H0Z" fill="var(--them)" opacity=".16"/>
    <path d="M0 75l84-19 33 8 29-6 20 7 19-3 10-11 10-1 6-10 3-14 11-1 3-5 19 2 5 23 14 7 14-1v33H0Z" fill="var(--me)" opacity=".28"/>
    <path d="M212 41l4-13 10-2 3-5 18 1 4 23-10-5-8-12-4 17-8 8-23 6z" fill="url(#${id}-hatch)"/>
    <path d="M0 74l78-6 46 6 42-3 36 2 13-7 15 1 28-14 22 5v26H0Z" fill="var(--me)" opacity=".44"/>
    <path d="M35 82Q96 65 154 76T280 61V84H35Z" fill="var(--ink)" opacity=".54"/>
    <g fill="none" stroke="var(--ink)" opacity=".65" stroke-linecap="round"><path d="M253 72V36m0 14q-7 0-7-6v-3m7 19q8 0 8-9v-6" stroke-width="3.4"/><path d="M273 71V51m0 11q-5 0-5-7m5 5q4 0 4-8" stroke-width="2"/><path d="M125 23l5 2 4-3m-24 7 4 1 3-2" stroke-width="1"/></g>
   </svg>`;
 node.firstChild.append(c.private);
 node.querySelector('h2').textContent=c.title;
 return node;
}

// Animation is scoped to the mounted Home panel. Switching dates, focus or
// language never restarts a finished trace. Each series animates independently.
function reveal(state,node,key){
 if(state.shown.has(key))return;
 if(document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver){
  state.shown.add(key);return;
 }
 node.dataset.motion=key;
 state.observer.observe(node);
}
function weeklyPath(points){
 // With only two observations, ease between the exact endpoints. The control
 // points stay inside their bounds and don't imply another peak or reading.
 if(points.length!==2)return curvePath(points);
 const [a,b]=points,d=(b.x-a.x)*.39;
 return 'M'+a.x+' '+a.y+' C'+(a.x+d)+' '+a.y+' '+(b.x-d)+' '+b.y+' '+b.x+' '+b.y;
}
function chart(target,records,state,compact){
 const values=records.map(w=>w[state.kind]),n=values.length;
 const amounts=values.flatMap(v=>[v.score,v.median]).filter(Number.isFinite);
 const pending=target.querySelector('[data-motion]');
 if(pending)state.observer?.unobserve(pending);
 target.replaceChildren();
 target.hidden=!amounts.length;
 if(target.hidden)return;
 const peak=Math.max(...amounts,1),unit=10**Math.floor(Math.log10(peak));
 const top=Math.ceil(peak/unit)*unit;
 // For isolated weeks use compact bars with a true zero baseline, never a
 // connecting line over missing weeks. No false dates when only one exists.
 const bars=!['score','median'].some(k=>values.some((v,i)=>i&&v[k]!==null&&values[i-1][k]!==null));
 target.classList.toggle('wp-single',n===1);
 const axis=el('div','wp-axis'),layer=el('div','wp-line');
 const svg=(tag,attrs,parent)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  parent.append(node);return node;
 };
 const paper=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none'},layer);
 const fill=state.id+'-fill',gradient=svg('linearGradient',{id:fill,x2:0,y2:1},paper);
 for(const [offset,opacity] of [[0,.24],[1,.005]])svg('stop',{offset,'stop-color':'var(--me)','stop-opacity':opacity},gradient);
 for(const v of [top,top/2,0])axis.append(el('span','',compact(v)));
 const cursor=el('i','wp-cursor'),x=i=>pulsePosition(i,n);
 layer.classList.toggle('wp-bands',bars);
 cursor.hidden=n===1||state.selected<0;
 if(!cursor.hidden)cursor.style.left=x(state.selected)+'%';
 target.append(axis,cursor,layer);
 for(const key of ['score','median']){
  const runs=[];let run;
  values.forEach((value,i)=>{
   const point=value[key];
   if(point===null){run=null;return}
   if(!run){run=[];runs.push(run)}
   const pair=bars&&value.score!==null&&value.median!==null;
   const shift=pair?(n===1?25:2.5)*(key==='score'?-1:1):0;
   const pos={x:x(i)+shift,y:100*(1-point/top)};
   if(bars){
    const bar=el('i','wp-stick '+key);
    bar.style.left=pos.x+'%';bar.style.height=100-pos.y+'%';layer.append(bar);
   }
   run.push(pos);
   const dot=el('i','wp-dot '+key+(i===state.selected?' selected':''));
   dot.dataset.index=i;dot.style.left=pos.x+'%';dot.style.top=pos.y+'%';
   layer.append(dot);
  });
  for(const run of runs){
   if(run.length<2)continue;
   const d=weeklyPath(run);
   if(key==='score')svg('path',{d:d+' V100 H'+run[0].x+' Z',fill:'url(#'+fill+')'},paper);
   svg('path',{d,fill:'none',stroke:key==='score'?'var(--me)':'var(--them)',
    'stroke-linecap':'round','stroke-width':key==='score'?2.7:2,'stroke-dasharray':key==='score'?'none':'5 5',
    'vector-effect':'non-scaling-stroke'},paper);
  }
 }
 reveal(state,layer,state.kind);
}
function disclosure(container,id,label,description,expanded,change){
 const body=el('div','wp-body'),toggle=button(null,()=>{
  body.hidden=!body.hidden;
  toggle.setAttribute('aria-expanded',String(!body.hidden));change(!body.hidden);
 },'wp-toggle');
 body.id=id;body.hidden=!expanded;
 const arrow=el('i','wp-chevron');arrow.setAttribute('aria-hidden','true');
 toggle.append(el('strong','',label),description,arrow);
 toggle.setAttribute('aria-controls',id);toggle.setAttribute('aria-expanded',String(expanded));
 container.replaceChildren(toggle,body);
 return body;
}

function daily(container,days,ctx,live=false){
 const {state,c,compact,lang}=ctx;
 const pending=container.querySelector('[data-motion]');
 if(pending)state.observer?.unobserve(pending);
 container.hidden=!days;
 container.replaceChildren();
 if(!days)return;
 const weekday=new Intl.DateTimeFormat(lang,{timeZone:'UTC',weekday:'short'});
 const labels=days.map(d=>weekday.format(new Date(d.day)));
 const limit=n=>c.limit.replace('{n}',n);
 const amount=n=>{
  const rounded=compact(n);
  // Keep an exact limit if compact notation would move the threshold.
  const unit=n>=1e9?1e9:n>=1e6?1e6:n>=1e3?1e3:1;
  return n*100%unit===0?rounded:format(n,lang);
 };
 const modes=[...new Set(days.map(d=>d.mode).filter(Boolean))];
 const note=el('span','wp-plan',modes.map(mode=>c[mode]).join(' / '));
 const key=live?'liveDays':'days';
 const body=disclosure(container,state.id+'-'+key,c.daily,note,state[key],show=>state[key]=show);
 const targets=el('div','wp-targets');
 // Group only consecutive days sharing a confirmed limit, preserving exceptions.
 for(const field of ['min','max']){
  for(let i=0;i<days.length;i++){
   const d=days[i],value=d[field],first=i;
   if(field==='min'?value===null:!d.known)continue;
   while(i+1<days.length&&days[i+1][field]===value&&(field==='min'||days[i+1].known))i++;
   const range=i-first===days.length-1?'':' · '+labels[first]+(i===first?'':'–'+labels[i]);
   const label=field==='min'?c.minimum.replace('{n}',amount(value)):value===null?c.uncapped:limit(amount(value));
   targets.append(el('span',value===null?'wp-open-key':'wp-'+field+'-key',label+range));
  }
 }
 const symbols={good:'✓',high:'↑',low:'↓',live:'…',missing:'—',unknown:'?'};
 const meaning={good:c.good,high:c.above,low:c.below,live:c.live,missing:c.missingDay,unknown:c.unverified};
 const legend=el('div','wp-status-key');
 for(const status of ['good','high','low','live','unknown']){
  if(days.some(d=>d.status===status))legend.append(el('span','is-'+status,symbols[status]+' '+meaning[status]));
 }
 const fullDate=new Intl.DateTimeFormat(lang,{weekday:'long',month:'short',day:'numeric',timeZone:'UTC'});
 const grid=el('div','wp-days'),readout=el('div','wp-reading');
 readout.hidden=true;readout.setAttribute('role','status');
 const warnings=el('div','wp-score-alerts');
 body.append(targets,grid,legend,readout);
 const scale=Math.max(1,...days.flatMap(d=>[d.score,d.min,d.max]))*1.1;
 const pct=n=>100*n/scale+'%';
 for(const [i,{score,min,max,known,status,mode,day}] of days.entries()){
  const delta=status==='high'?score-max:status==='low'?min-score:null;
  const result=delta!==null?c[status].replace('{n}',format(delta,lang)):meaning[status];
  const caption=[fullDate.format(new Date(day)),mode&&c[mode],format(score,lang)+' '+c.vs,
   min!==null&&c.minimum.replace('{n}',format(min,lang)),known&&(max===null?c.uncapped:limit(format(max,lang))),result].filter(Boolean).join(' · ');
  // A score warning describes the daily limit only. Eligibility handles exemptions.
  if(days[i].warning){
   const line=el('div','wp-warning is-'+status);
   const signal=el('div','wp-signal');
   signal.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40" fill="currentColor"><path d="M20 4 38 35H2Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M18 14h4l-1 11h-2z"/><circle cx="20" cy="30" r="2"/></svg>';
   signal.append(c.warning);
   const detail=el('div','wp-detail');
   detail.append(el('span','wp-day',fullDate.format(new Date(day))+(mode?' · '+c[mode]:'')),
    el('strong','wp-delta',result),
    format(score,lang)+' '+c.vs+' · '+(status==='high'?limit(format(max,lang)):c.minimum.replace('{n}',format(min,lang))));
   line.append(signal,detail);
   warnings.append(line);
  }
  const col=button(null,()=>{
   const close=col.getAttribute('aria-pressed')==='true';
   state[key+'Date']=close?null:days[i].day;
   for(const peer of grid.children)peer.setAttribute('aria-pressed',String(!close&&peer===col));
   readout.hidden=close;readout.textContent=close?'':caption;
  },'wp-col is-'+status);
  const chosen=state[key+'Date']===days[i].day;
  col.setAttribute('aria-label',caption);col.setAttribute('aria-pressed',String(chosen));col.title=caption;
  col.dataset.day=days[i].day;
  if(chosen){readout.hidden=false;readout.textContent=caption}
  const plot=el('span','wp-plot');
  if(known&&min!==null){
   const zone=el('i','wp-zone');zone.style.bottom=pct(min);zone.style.height=pct((max??scale)-min);plot.append(zone);
  }
  if(score!==null){
   const bar=el('i','wp-bar');bar.style.height=pct(score);plot.append(bar);
  }
  for(const [value,name] of [[min,'wp-floor'],[max,'wp-cap']]){
   if(value===null)continue;
   const mark=el('i',name);mark.style.bottom=pct(value);plot.append(mark);
  }
  const outcome=symbols[status]+(delta!==null?compact(delta):'');
  col.append(plot,el('b','',score===null?'—':compact(score)),el('span','',labels[i]),el('small','wp-outcome',outcome));
  grid.append(col);
 }
 if(warnings.childElementCount)body.prepend(warnings);
 reveal(state,grid,'hold');
}

function comparison(card,calendar,ctx,openWeek){
 const {state,c,lang,compact}=ctx,{completed,running}=calendar;
 const tools=el('div','wp-tools'),pick=el('div','wp-pick');
 const period=el('div','wp-period'),when=el('bdi','wp-when');
 const previous=button(null,()=>select(selection.previous),'wp-prev');
 const next=button(null,()=>select(selection.next),'wp-next');
 const values=el('div','wp-values'),mine=el('bdi','wp-mine'),median=el('bdi','wp-median');
 const status=el('div','wp-current'),phase=el('strong'),empty=el('span','',c.empty);
 const chartBox=el('div','wp-chart'),weeks=el('div','wp-weeks');
 const legend=el('div','wp-legend'),peerKey=el('span','wp-key',c.median);
 const hold=el('div','wp-hold'),end=el('div','wp-foot'),count=el('span','wp-count');
 const report=button(c.report,()=>openWeek(selection.week,state.kind),'wp-open');
 let selection,plotted;
 report.append(icon('arrow'));
 values.setAttribute('aria-live','polite');values.setAttribute('aria-atomic','true');
 chartBox.dir=weeks.dir='ltr';chartBox.setAttribute('aria-hidden','true');
 pick.setAttribute('role','group');pick.setAttribute('aria-label',c.title);
 period.setAttribute('role','group');period.setAttribute('aria-label',c.report);
 previous.setAttribute('aria-label',c.previous);next.setAttribute('aria-label',c.next);
 when.setAttribute('aria-live','polite');
 period.append(previous,when,next);
 period.onkeydown=event=>{
  const rtl=period.matches(':dir(rtl)');
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();
   select((event.key==='ArrowLeft')!==rtl?selection.previous:selection.next);
  }
 };
 weeks.hidden=!completed.length;
 weeks.setAttribute('role','group');weeks.setAttribute('aria-label',c.history);
 for(const [label,value] of [[c.you,mine],[c.median,median]]){
  const field=el('div');field.append(el('span','wp-key',label),value);values.append(field);
 }
 status.append(phase,empty);values.append(status);
 legend.append(el('span','',c.history),peerKey);
 tools.append(pick,period);end.append(count,report);
 card.append(tools,values,legend,chartBox,weeks,hold,end);
 for(const kind of ['vs','donations']){
  const pickMetric=button(c[kind],()=>{
   if(kind!==state.kind){state.kind=kind;paint()}
  });
  pickMetric.dataset.kind=kind;pick.append(pickMetric);
 }
 function select(week){
  if(!week||week===selection.week)return;
  // The live selection follows a server rollover. An explicit past week
  // stays pinned through refreshed data, metric changes and navigation.
  state.week=week===running?.week?null:week;paint();
 }
 const short=new Intl.DateTimeFormat(lang,{timeZone:'UTC',month:'short',day:'numeric'});
 for(const {week} of completed){
  const b=button(null,()=>select(week));
  b.dataset.week=week;
  b.append(el('bdi','',short.format(new Date(week))),el('small'));
  weeks.append(b);
 }
 chartBox.onclick=e=>{
  const rect=chartBox.getBoundingClientRect();
  const i=pulseIndex((e.clientX-rect.left)/rect.width,completed.length);
  select(completed[i]?.week);
 };
 function paint(){
  selection=pulseSelection(calendar,state.week);
  const {kind}=state,w=selection,v=w[kind];
  state.selected=w.index;
  const peers=completed.some(item=>item[kind].median!==null);
  for(const b of pick.children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
  when.textContent=posterRange(w.week,lang);
  // Keep keyboard focus on the arrow that reached a boundary.
  previous.setAttribute('aria-disabled',String(!w.previous));
  next.setAttribute('aria-disabled',String(!w.next));
  mine.textContent=format(v.score,lang);median.textContent=format(v.median,lang);
  median.parentNode.hidden=w.current||!peers;
  phase.textContent=w.current?(c.partial):'';
  empty.hidden=v.score!==null;
  status.hidden=!w.current&&(v.score!==null||peers);
  count.hidden=w.current||!peers;
  count.textContent=v.median!==null?c.recorded.replace('{n}',format(v.count,lang)):
   v.count>=3?c.sample+' · '+format(v.count,lang):c.missing;
  report.setAttribute('aria-label',[c.report,c[kind],when.textContent].join(' · '));
  report.hidden=typeof openWeek!=='function'||!['vs','donations'].some(key=>w[key].count>=3||w[key].score!==null);
  end.hidden=count.hidden&&report.hidden;
  for(const [i,b] of [...weeks.children].entries()){
   const row=completed[i],mode=kind==='vs'&&row.mode;
   b.setAttribute('aria-pressed',String(i===w.index));
   b.lastChild.textContent=mode?c[mode]:'';
   b.lastChild.classList.toggle('wp-hold-label',mode==='hold');
   const label=[posterRange(row.week,lang),mode&&c[mode],c[kind],c.you+' '+format(row[kind].score,lang),
    peers&&c.median+' '+format(row[kind].median,lang)].filter(Boolean).join(' · ');
   b.setAttribute('aria-label',label);b.title=label;
  }
  if(plotted!==kind){
   chart(chartBox,completed,state,compact);plotted=kind;
  }else if(!chartBox.hidden){
   // Update the marker without replacing a trace that's already drawing.
   const cursor=chartBox.querySelector('.wp-cursor');
   cursor.hidden=completed.length===1||w.index<0;
   if(!cursor.hidden)cursor.style.left=pulsePosition(w.index,completed.length)+'%';
   for(const dot of chartBox.querySelectorAll('.wp-dot'))dot.classList.toggle('selected',+dot.dataset.index===w.index);
  }
  legend.hidden=!completed.length;peerKey.hidden=!peers;
  daily(hold,kind==='vs'&&w.hold,ctx,w.current);
 }
 paint();
}

function compactScores(lang){
 // Short unit symbols leave enough room for six columns on phones.
 const numeric=new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format;
 const compact=n=>n>=1e9?numeric(n/1e9)+'B':n>=1e6?numeric(n/1e6)+'M':n>=1e3?numeric(n/1e3)+'k':numeric(n);
 return compact;
}

// Reuse only the verified player's chart, independent of the alliance table.
export function drawWeeklyDays(host,reading,lang,state){
 host.replaceChildren();
 host.hidden=!reading?.hold;
 if(host.hidden)return;
 const card=el('div','wp-card'),hold=el('div','wp-hold');
 card.append(hold);host.append(card);
 state.id??='weekly-days-'+(++serial);
 state.shown??=new Set(['hold']);
 state.days??=true;
 daily(hold,reading.hold,{state,c:pulseCopy(lang),lang,compact:compactScores(lang)});
}

export function renderWeeklyPulse(container,{performance,lang='en',selected,openWeek,loading}){
 const {completed,running}=pulseWeeks(performance);
 const state=instances.get(container)||{id:'weekly-pulse-'+(++serial),kind:'vs',days:true,liveDays:true,shown:new Set()};
 instances.set(container,state);
 if(selected){
  state.kind=selected.kind==='donations'?'donations':'vs';
  state.week=selected.week;
 }
 const active=container.contains(document.activeElement)?document.activeElement:null;
 const focus=active&&(active.dataset.kind||active.dataset.week||active.dataset.day||active.getAttribute('aria-controls')||active.className);
 state.observer?.disconnect();
 container.classList.add('weekly-pulse');
 container.replaceChildren();
 const available=completed.length>0;
 container.hidden=!available&&!running&&!loading;
 if(loading){
  const card=el('div','wp-card wp-pending');
  card.append(header(state.id,pulseCopy(lang)),loading);
  container.append(card);
  return;
 }
 if(container.hidden)return;
 if(window.IntersectionObserver)state.observer=new IntersectionObserver((entries,observer)=>{
  if(observer!==state.observer)return;
  for(const {isIntersecting,target} of entries){
   if(!isIntersecting||!container.contains(target))continue;
   state.observer.unobserve(target);
   const key=target.dataset.motion;
   if(!document.hidden&&!state.shown.has(key)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)target.classList.add('play');
   state.shown.add(key);delete target.dataset.motion;
  }
 });
 const c=pulseCopy(lang);
 const compact=compactScores(lang);
 const ctx={state,c,compact,lang},card=el('div','wp-card');
 card.setAttribute('role','region');card.setAttribute('aria-label',c.title);
 card.append(header(state.id,c));container.append(card);
 comparison(card,{completed,running},ctx,openWeek);
 if(focus){
  const previous=[...card.querySelectorAll('button')].find(b=>
   [b.dataset.kind,b.dataset.week,b.dataset.day,b.getAttribute('aria-controls'),b.className].includes(focus));
  previous?.focus({preventScroll:true});
 }
}
