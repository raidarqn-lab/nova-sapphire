import {el,button,format} from './member-ui.js';

const dayMs=86400000;

// A missing result is a gap, even when the server omits its date entirely.
// The x-axis stays chronological when the adjacent list is sorted or filtered.
export function scoreSeries(records,days,{detail=false}={}){
 const dated=records.map((r,index)=>({...r,index,at:Date.parse(r.day)}))
  .filter(r=>Number.isFinite(r.at)).sort((a,b)=>a.at-b.at);
 const scores=dated.filter(r=>Number.isFinite(r.score));
 const peak=Math.max(0,...scores.map(r=>r.score));
 const low=Math.min(peak,...scores.map(r=>r.score));
 // The detail chart prints its axis bounds. The small Home chart starts at zero.
 const unit=10**Math.max(0,Math.floor(Math.log10(peak||1))-1);
 const floor=detail&&low!==peak?Math.max(0,Math.floor((low-Math.max((peak-low)/3,peak/10))/unit)*unit):0;
 const start=dated[0]?.at,end=dated.at(-1)?.at;
 const runs=[];
 let last;
 for(const point of scores){
  point.x=end>start?100*(point.at-start)/(end-start):50;
  point.y=peak?100*(peak-point.score)/(peak-floor):100;
  if(!last||point.at-last.at!==days*dayMs)runs.push([]);
  runs.at(-1).push(point);
  last=point;
 }
 return {runs,peak,floor,start,end};
}

// Equally spaced samples within each run. At a peak the tangent is zero,
// elsewhere a harmonic mean bounds the curve between adjacent real values.
export function curvePath(run){
 const slope=i=>{
  const a=run[i].y-run[i-1]?.y,b=run[i+1]?.y-run[i].y;
  if(!i)return b;
  if(i===run.length-1)return a;
  return a*b>0?2*a*b/(a+b):0;
 };
 let d='M'+run[0].x+' '+run[0].y;
 for(let i=1;i<run.length;i++){
  const a=run[i-1],b=run[i],step=(b.x-a.x)/3;
  d+=' C'+(a.x+step)+' '+(a.y+slope(i-1)/3)+' '+(b.x-step)+' '+(b.y-slope(i)/3)+' '+b.x+' '+b.y;
 }
 return d;
}

const charts=new WeakMap();
export function revealScores(host,key){
 const owner=host.closest('#performance')||host;
 if(!charts.has(owner))charts.set(owner,{seen:new Set()});
 const registry=charts.get(owner);
 registry.pending?.disconnect();
 if(registry.seen.has(key))return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver){registry.seen.add(key);return}
 const observer=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  registry.seen.add(key);
  host.classList.replace('perf-wait','perf-draw');
  host.addEventListener('animationend',function finish(e){
   if(!e.animationName.startsWith('perf-'))return;
   host.classList.remove('perf-draw');host.removeEventListener('animationend',finish);
  });
  observer.disconnect();
 });
 registry.pending=observer;
 host.classList.add('perf-wait');
 observer.observe(host);
}

let chartId=0;
export function scoreChart({records,days,lang,title,select}){
 const {runs,start,end,peak,floor}=scoreSeries(records,days,{detail:true});
 const root=el('div','perf-chart'),plot=el('div','perf-plot');
 root.setAttribute('role','group');root.setAttribute('aria-label',title);root.dir='ltr';
 const stamp=new Intl.DateTimeFormat(lang,{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
 const dates=el('div','perf-axis');
 dates.append(el('bdi','',stamp.format(start)));
 if(end!==start)dates.append(el('bdi','',stamp.format(end)));
 const svg=(name,attrs)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  return node;
 };
 const area=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
 const id='score-fade-'+(++chartId),fade=svg('linearGradient',{id,x1:0,y1:0,x2:0,y2:1,gradientUnits:'objectBoundingBox'});
 fade.append(svg('stop',{offset:0,'stop-color':'currentColor','stop-opacity':.29}),
  svg('stop',{offset:1,'stop-color':'currentColor','stop-opacity':.02}));
 area.append(fade);
 const buttons=[],detail=el('div','perf-chart-detail');
 detail.dir='auto';detail.setAttribute('aria-live','polite');
 let chosen;
 const restore=()=>{if(detail.textContent!==records[chosen].label)detail.textContent=records[chosen].label};
 for(const run of runs){
  if(run.length>1){
   const line=curvePath(run);
   area.append(svg('path',{d:line+' L'+run.at(-1).x+' 100 H'+run[0].x+' Z',fill:'url(#'+id+')'}),
    svg('path',{d:line,stroke:'currentColor','stroke-width':2.5,'vector-effect':'non-scaling-stroke',fill:'none'}));
  }
  for(const {x,y,index,label} of run){
   const b=button(null,()=>select(index),'perf-point');
   b.style.left=x+'%';b.style.top=y+'%';
   b.setAttribute('aria-label',label);
   b.onfocus=b.onpointerenter=()=>{detail.textContent=label};
   b.onblur=b.onpointerleave=restore;
   buttons.push({index,b});
  }
 }
 plot.append(area,...buttons.map(({b})=>b));
 const viewport=el('div','perf-viewport'),paper=el('div','perf-paper');
 // Keep each date independently tappable, even in long daily histories.
 const periods=(end-start)/dayMs/days;
 paper.style.minWidth=(32+Math.min(12000,24*periods))+'px';
 paper.append(plot);viewport.append(paper);
 const scale=el('div','perf-scale');
 scale.append(el('bdi','',format(peak,lang)),el('bdi','',format(floor,lang)));
 root.append(scale,viewport,dates,detail);
 // Dates stay outside the scroller, marking the visible part of the timeline.
 function labelWindow(){
  if(!periods||!viewport.clientWidth)return;
  const step=plot.clientWidth/periods;
  const first=Math.max(0,Math.ceil((viewport.scrollLeft-16)/step));
  const last=Math.min(periods,Math.floor((viewport.scrollLeft+viewport.clientWidth-16)/step));
  dates.firstChild.textContent=stamp.format(start+first*dayMs*days);
  dates.lastChild.textContent=stamp.format(start+last*dayMs*days);
 }
 viewport.onscroll=labelWindow;
 if(window.ResizeObserver)new ResizeObserver(labelWindow).observe(viewport);
 function setSelected(index){
  const changed=chosen!==index;
  chosen=index;
  for(const {b,index:i} of buttons){
   b.setAttribute('aria-pressed',String(i===index));
   if(changed&&i===index&&viewport.scrollWidth>viewport.clientWidth){
    const x=b.getBoundingClientRect().left-viewport.getBoundingClientRect().left;
    if(x<0||x+b.offsetWidth>viewport.clientWidth)
     viewport.scrollLeft+=x+(b.offsetWidth-viewport.clientWidth)/2;
   }
  }
  if(changed)labelWindow();
  restore();
 }
 return {root,setSelected};
}
