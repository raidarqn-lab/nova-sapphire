import {pulseCopy} from './weekly-pulse-copy.js';
import {pulseWeeks,holdRange} from './weekly-pulse-model.js';
import {button,el,format,icon} from './member-ui.js';
import {curvePath} from './performance-series.js';
import {posterRange} from './night-express.mjs?v=swaps-1';

const instances=new WeakMap();
let serial=0;
function header(c){
 const node=el('div','wp-head');
 node.innerHTML=`<div class="wp-kicker"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="12" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v4"/></svg></div>
   <h2></h2>`;
 node.firstChild.append(c.private);
 node.querySelector('h2').textContent=c.title;
 return node;
}

// Animation is scoped to the mounted Home panel. Switching dates, focus or
// language never restarts a finished trace. Each series animates independently.
function reveal(state,node,key){
 if(state.shown.has(key))return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver){
  state.shown.add(key);return;
 }
 node.dataset.motion=key;
 node.classList.add('waiting');
 state.observer.observe(node);
}
function chart(target,records,state,compact){
 const values=records.map(w=>w[state.kind]),n=values.length;
 const peak=Math.max(...values.flatMap(v=>[v.score,v.median]).filter(Number.isFinite));
 // Keep sparse weeks selectable, but do not plot a trend from a lone reading.
 target.hidden=!['score','median'].some(k=>values.filter(v=>v[k]!==null).length>=2);
 const pending=target.querySelector('.waiting');
 if(pending)state.observer?.unobserve(pending);
 target.replaceChildren();
 if(target.hidden)return;
 const unit=10**Math.floor(Math.log10(peak||1)),top=Math.ceil((peak||1)/unit)*unit;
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
 const cursor=el('i','wp-cursor'),x=i=>100*(i+.5)/n;
 cursor.style.left=x(state.selected)+'%';
 target.append(axis,cursor,layer);
 for(const key of ['score','median']){
  const runs=[];let run;
  values.forEach((value,i)=>{
   const point=value[key];
   if(point===null){run=null;return}
   if(!run){run=[];runs.push(run)}
   const pos={x:x(i),y:100*(1-point/top)};
   run.push(pos);
   const dot=el('i','wp-dot '+key+(i===state.selected?' selected':''));
   dot.style.left=pos.x+'%';dot.style.top=pos.y+'%';
   layer.append(dot);
  });
  for(const run of runs){
   if(run.length<2)continue;
   const d=curvePath(run);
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
 const pending=container.querySelector('.waiting');
 if(pending)state.observer?.unobserve(pending);
 container.hidden=!days;
 container.replaceChildren();
 if(!days)return;
 const weekday=new Intl.DateTimeFormat(lang,{timeZone:'UTC',weekday:'short'});
 const labels=days.map(d=>weekday.format(new Date(d.day)));
 const common=holdRange(days),limit=n=>c.limit.replace('{n}',n);
 const amount=n=>{
  const rounded=compact(n);
  // Keep an exact limit if compact notation would move the threshold.
  const unit=n>=1e9?1e9:n>=1e6?1e6:n>=1e3?1e3:1;
  return n*100%unit===0?rounded:format(n,lang);
 };
 const note=el('span','wp-limit',c.maximum);
 note.hidden=!days.some(d=>d.max!==null);
 if(common){
  const {first,last,max}=common;
  note.textContent=limit(amount(max))+' · '+labels[first]+(first===last?'':'–'+labels[last]);
 }
 const key=live?'liveDays':'days';
 const body=disclosure(container,state.id+'-'+key,c.daily,note,state[key],show=>state[key]=show);
 const grid=el('div','wp-days'),readout=el('div','wp-reading');
 readout.hidden=true;readout.setAttribute('role','status');
 body.append(grid,readout);
 const scale=Math.max(1,...days.flatMap(d=>[d.score,d.max]))*1.1;
 for(const [i,{score,max}] of days.entries()){
  const caption=[labels[i],format(score,lang)+' '+c.vs,days[i].known?(max===null?c.uncapped:limit(format(max,lang))):''].filter(Boolean).join(' · ');
  const col=button(null,()=>{
   const close=col.getAttribute('aria-pressed')==='true';
   state[key+'Date']=close?null:days[i].day;
   for(const peer of grid.children)peer.setAttribute('aria-pressed',String(!close&&peer===col));
   readout.hidden=close;readout.textContent=close?'':caption;
  },'wp-col');
  const chosen=state[key+'Date']===days[i].day;
  col.setAttribute('aria-label',caption);col.setAttribute('aria-pressed',String(chosen));col.title=caption;
  col.dataset.day=days[i].day;
  if(chosen){readout.hidden=false;readout.textContent=caption}
  const plot=el('span','wp-plot');
  if(score!==null){
   const bar=el('i','wp-bar');bar.style.height=100*score/scale+'%';plot.append(bar);
  }
  if(max!==null){
   const cap=el('i','wp-cap');cap.style.bottom=100*max/scale+'%';plot.append(cap);
  }
  col.append(plot,el('b','',score===null?'—':compact(score)),el('span','',labels[i]));
  if(!common&&days[i].known)col.append(el('small','',max===null?c.uncapped:limit(amount(max))));
  grid.append(col);
 }
 reveal(state,grid,'hold');
}

function runningPanel(card,running,ctx,only){
 const {state,c,lang}=ctx;
 const container=el('div','wp-running');
 const panel=disclosure(container,state.id+'-partial',c.partial,el('span','wp-current',posterRange(running.week,lang)),state.running??only,v=>state.running=v);
 const values=el('div','wp-values');
 for(const metric of ['vs','donations']){
  const field=el('div');
  field.append(el('span','',c[metric]),el('bdi','',format(running[metric],lang)));
  values.append(field);
 }
 const hold=el('div','wp-hold');
 panel.append(values,hold);card.append(container);
 daily(hold,running.hold,ctx,true);
}
function comparison(card,completed,ctx,openWeek){
 const {state,c,lang,compact}=ctx;
 const tools=el('div','wp-tools'),pick=el('div','wp-pick'),when=el('span','wp-when');
 const values=el('div','wp-values'),mine=el('bdi','wp-mine'),median=el('bdi','wp-median');
 const chartBox=el('div','wp-chart'),weeks=el('div','wp-weeks');
 const hold=el('div','wp-hold'),end=el('div','wp-foot'),count=el('span','wp-count');
 const report=button(c.report,()=>openWeek(completed[state.selected].week,state.kind),'wp-open');
 report.append(icon('arrow'));
 values.setAttribute('aria-live','polite');values.setAttribute('aria-atomic','true');
 chartBox.dir=weeks.dir='ltr';chartBox.setAttribute('aria-hidden','true');
 pick.setAttribute('role','group');pick.setAttribute('aria-label',c.title);
 weeks.hidden=completed.length<2;
 weeks.setAttribute('role','group');weeks.setAttribute('aria-label',c.report);
 for(const [label,value] of [[c.you,mine],[c.median,median]]){
  const field=el('div');field.append(el('span','wp-key',label),value);values.append(field);
 }
 tools.append(pick,when);end.append(count,report);
 card.append(tools,values,chartBox,weeks,hold,end);
 for(const kind of ['vs','donations']){
  const pickMetric=button(c[kind],()=>{
   if(kind!==state.kind){state.kind=kind;paint()}
  });
  pickMetric.dataset.kind=kind;pick.append(pickMetric);
 }
 function select(i){
  if(i===state.selected)return;
  state.selected=i;state.week=completed[i].week;paint();
 }
 const short=new Intl.DateTimeFormat(lang,{timeZone:'UTC',month:'short',day:'numeric'});
 completed.forEach(({week},i)=>{
  const b=button(null,()=>select(i));
  b.dataset.week=week;
  b.append(el('bdi','',short.format(new Date(week))),el('small'));
  weeks.append(b);
 });
 chartBox.onclick=e=>{
  const rect=chartBox.getBoundingClientRect();
  const i=Math.floor((e.clientX-rect.left)*completed.length/rect.width);
  if(completed[i])select(i);
 };
 function paint(){
  const {kind,selected}=state,w=completed[selected],v=w[kind];
  const peers=completed.some(item=>item[kind].count!==null);
  for(const b of pick.children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
  when.textContent=posterRange(w.week,lang);
  mine.textContent=format(v.score,lang);median.textContent=format(v.median,lang);
  median.parentNode.hidden=!peers;
  count.hidden=!peers;
  count.textContent=v.median!==null?c.recorded.replace('{n}',format(v.count,lang)):
   v.count?c.sample+' · '+format(v.count,lang):c.missing;
  report.setAttribute('aria-label',[c.report,c[kind],when.textContent].join(' · '));
  report.hidden=typeof openWeek!=='function'||!['vs','donations'].some(key=>w[key].count||w[key].score!==null);
  end.hidden=count.hidden&&report.hidden;
  for(const [i,b] of [...weeks.children].entries()){
   const row=completed[i],mode=kind==='vs'&&row.mode;
   b.setAttribute('aria-pressed',String(i===selected));
   b.lastChild.textContent=mode?c[mode]:'';
   b.lastChild.classList.toggle('wp-hold-label',mode==='hold');
   const label=[posterRange(row.week,lang),mode&&c[mode],c[kind],c.you+' '+format(row[kind].score,lang),
    peers&&c.median+' '+format(row[kind].median,lang)].filter(Boolean).join(' · ');
   b.setAttribute('aria-label',label);b.title=label;
  }
  chart(chartBox,completed,state,compact);
  daily(hold,kind==='vs'&&w.hold,ctx);
 }
 paint();
}

export function renderWeeklyPulse(container,{performance,lang='en',openWeek}){
 const {completed,running}=pulseWeeks(performance);
 const state=instances.get(container)||{id:'weekly-pulse-'+(++serial),kind:'vs',days:true,liveDays:true,shown:new Set()};
 instances.set(container,state);
 const active=container.contains(document.activeElement)?document.activeElement:null;
 const focus=active&&(active.dataset.kind||active.dataset.week||active.dataset.day||active.getAttribute('aria-controls')||active.className);
 state.observer?.disconnect();
 container.classList.add('weekly-pulse');
 container.replaceChildren();
 const usable=key=>w=>w[key].score!==null||w[key].median!==null||key==='vs'&&w.hold;
 const populated=w=>usable('vs')(w)||usable('donations')(w);
 const available=completed.some(populated);
 container.hidden=!available&&!running;
 if(container.hidden)return;
 if(window.IntersectionObserver)state.observer=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries){
   if(!isIntersecting||!container.contains(target))continue;
   state.observer.unobserve(target);
   const key=target.dataset.motion;
   if(!state.shown.has(key))target.classList.add('play');
   state.shown.add(key);target.classList.remove('waiting');
  }
 });
 const c=pulseCopy(lang);
 // Short unit symbols leave enough room for six columns on phones.
 const numeric=new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format;
 const compact=n=>n>=1e9?numeric(n/1e9)+'B':n>=1e6?numeric(n/1e6)+'M':n>=1e3?numeric(n/1e3)+'k':numeric(n);
 const ctx={state,c,compact,lang},card=el('div','wp-card');
 card.setAttribute('role','region');card.setAttribute('aria-label',c.title);
 card.append(header(c));container.append(card);
 if(available){
  state.selected=completed.findIndex(w=>w.week===state.week);
  if(state.selected===-1){
   state.week=null;state.selected=completed.findLastIndex(populated);
  }
  if(!completed.some(usable(state.kind)))state.kind=state.kind==='vs'?'donations':'vs';
  comparison(card,completed,ctx,openWeek);
 }
 if(running)runningPanel(card,running,ctx,!available);
 if(focus){
  const previous=[...card.querySelectorAll('button')].find(b=>
   [b.dataset.kind,b.dataset.week,b.dataset.day,b.getAttribute('aria-controls'),b.className].includes(focus));
  previous?.focus({preventScroll:true});
 }
}
