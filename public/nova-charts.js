import {scoreSeries,curvePath} from './performance-series.js';
import {el,format} from './member-ui.js';

const completed={pl:"Zakończone tygodnie",
en:'Completed weeks',fr:'Semaines terminées',es:'Semanas completas',pt:'Semanas completas',de:'Abgeschlossene Wochen',
 id:'Minggu selesai',vi:'Các tuần đã kết thúc',ko:'완료된 주',ar:'الأسابيع المكتملة','zh-CN':'已结束的周','zh-TW':'已結束的週'};

function svg(tag,attributes){
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
 return node;
}

// A small trend needs a continuous run of real weekly readings. Never
// stretch a gap across the card or compare a partial period with full weeks.
export function addChart(card,week,key,performance,lang){
 const dated=[];
 let next=Date.parse(week.week);
 const byDate=new Map((performance?.weeks||[]).map(w=>[Date.parse(w.week),w[key]]));
 if(byDate.get(next)?.partial)next-=604800000;
 while(dated.length<6){
  const sample=byDate.get(next);
  if(!Number.isFinite(sample?.score)||sample.partial)break;
  dated.push({day:new Date(next).toISOString().slice(0,10),score:sample.score});
  next-=604800000;
 }
 if(dated.length<3)return;
 const {runs,start,end}=scoreSeries(dated,7);
 const wrap=el('span','nv-trend');wrap.dir='ltr';
 const stamp=at=>new Date(at).toLocaleDateString(lang,{timeZone:'UTC',day:'numeric',month:'short'});
 wrap.setAttribute('role','img');
 wrap.setAttribute('aria-label',runs[0].map(p=>stamp(p.at)+' · '+format(p.score,lang)).join(', '));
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
 dates.append(el('bdi','',stamp(start)),el('span','',completed[lang]||completed.en),el('bdi','',stamp(end)));
 card.append(wrap,dates);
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
 for(const node of host.querySelectorAll('.nv-trend')){
  const id=node.closest('.md-score').className+':'+node.getAttribute('class');
  if(reduce)shown.add(id);
  if(shown.has(id))continue;
  node.dataset.chart=id;
  node.classList.add('nv-wait');observer.observe(node);
 }
}
