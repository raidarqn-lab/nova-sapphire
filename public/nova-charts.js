import {scoreSeries,curvePath} from './performance-series.js';
import {shareOf} from './member-week-model.js';
import {el,format,percent} from './member-ui.js';

function svg(tag,attributes){
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
 return node;
}

function drawShare(card,share,lang){
 const ring=svg('svg',{viewBox:'0 0 48 48','aria-hidden':'true',class:'nv-ring'});
 const base={cx:24,cy:24,r:20,fill:'none','stroke-width':5};
 ring.append(svg('circle',{...base,stroke:'var(--md-border)'}),
  svg('circle',{...base,stroke:'currentColor',pathLength:1,'stroke-dasharray':share+' 1',transform:'rotate(-90 24 24)'}));
 ring.style.setProperty('--nv-dash',share);
 const value=card.querySelector('.md-teams>span:last-child');
 value.append(ring);
 value.title=percent(share,lang);
 card.querySelector('.md-track').remove();
}

export function addChart(card,week,key,performance,lang){
 const share=shareOf(week[key]||{});
 if(key==='donations'&&share!=null&&share>=0)drawShare(card,share,lang);
 const dated=(performance?.weeks||[]).filter(w=>w.week<=week.week).slice(0,8)
  .map(w=>({day:w.week,score:w[key]?.score}));
 const {runs,start,end}=scoreSeries(dated,7);
 if(!runs.some(run=>run.length>1))return;
 const wrap=el('span','nv-trend');wrap.dir='ltr';
 const stamp=at=>new Date(at).toLocaleDateString(lang,{timeZone:'UTC',day:'numeric',month:'short'});
 // Two readings can be compared directly. Save the curve for longer histories.
 if(dated.length===2){
  wrap.classList.add('nv-pair-bars');
  for(const {y,score,at} of runs[0]){
   const rail=el('span'),bar=el('i');
   bar.style.width=(100-y)+'%';rail.append(bar);
   wrap.append(el('bdi','',stamp(at)),rail,el('bdi','',format(score,lang)));
  }
  card.querySelector('.md-value').after(wrap);
  return;
 }
 const plot=svg('svg',{viewBox:'0 -6 100 110',preserveAspectRatio:'none','aria-hidden':'true'});
 const id='nv-fill-'+key,fade=svg('linearGradient',{id,x1:0,y1:0,x2:0,y2:1});
 fade.append(svg('stop',{offset:0,'stop-color':'currentColor','stop-opacity':.33}),
  svg('stop',{offset:1,'stop-color':'currentColor','stop-opacity':.015}));
 plot.append(fade);
 for(const run of runs){
  const path=curvePath(run);
  plot.append(svg('path',{d:path+' L'+run.at(-1).x+' 100 H'+run[0].x+' Z',fill:'url(#'+id+')'}),
   svg('path',{d:path,stroke:'currentColor','stroke-width':2.3,'vector-effect':'non-scaling-stroke',fill:'none'}));
  for(const {x,y,at,score} of run){
   const dot=el('i');dot.style.left=x+'%';dot.style.top=((y+6)/110*100)+'%';dot.title=stamp(at)+' · '+format(score,lang);
   wrap.append(dot);
  }
 }
 wrap.append(plot);
 const dates=el('span','nv-range');dates.dir='ltr';
 dates.append(el('bdi','',stamp(start)),el('bdi','',stamp(end)));
 card.querySelector('.md-value').after(wrap,dates);
}

// The home snapshot may be repainted during a session. A chart draws only on
// first sight, even across language changes, refocus and view switches.
const pending=new WeakMap();
export function animateBrief(host,shown){
 pending.get(shown)?.disconnect();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!window.IntersectionObserver)return;
 const observer=new IntersectionObserver(entries=>{
  for(const item of entries){
   if(!item.isIntersecting)continue;
   const node=item.target;
   observer.unobserve(node);
   shown.add(node.dataset.chart);
   node.classList.replace('nv-wait','nv-play');
  }
 });
 pending.set(shown,observer);
 for(const node of host.querySelectorAll('.nv-trend,.nv-ring,.md-track:not(.md-unrecorded)')){
  const id=node.closest('.md-score').className+':'+node.getAttribute('class');
  if(reduce)shown.add(id);
  if(shown.has(id))continue;
  node.dataset.chart=id;
  node.classList.add('nv-wait');observer.observe(node);
 }
}
