import {t,locale,playerLanguageName} from './intake-i18n.js?v=zh-1';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const known=n=>n!=null&&n!==''&&Number.isFinite(Number(n));
const count=n=>known(n)?Number(n).toLocaleString(locale()):t('notRecorded');
const fmt=n=>!known(n)?t('notRecorded'):Number(n/1e6).toLocaleString(locale(),{maximumFractionDigits:3})+'M';
const date=t=>new Date(t).toLocaleDateString(locale(),{month:'short',day:'numeric',year:'numeric'});
export function squadSeries(history,slot){return history.map(h=>({at:h.savedAt,revision:h.revision,squad:h.data?.squads?.[slot]||null}));}
export function renderSquadHistory(root,record){root.replaceChildren();root.classList.add('squad-history');const heading=el('h2',t('journal'));root.append(heading);const current=record.current;if(!current){root.append(el('p',t('noHistory')));return;}
 root.append(el('p',`${t(current.profession)} · ${t('thp')}: ${fmt(current.totalHeroPower)} · ${t('coupons')}: ${count(current.coupons)} · ${t('updated',{date:date(current.updatedAt)})}`));
 if(current.preferredLanguage||record.preferredLanguage)root.append(el('p',t('preferredLanguage')+': '+playerLanguageName(current.preferredLanguage||record.preferredLanguage)));
 const cards=el('div');cards.className='squad-current';(current.squads||[]).forEach((s,i)=>{const card=el('div',t('squad',{n:i+1}));card.append(el('strong',s?`${t(s.type)} · ${fmt(s.power)}`:t('notUsed')));cards.append(card);});root.append(cards);
 const tabs=el('nav');tabs.className='growth-tabs';tabs.setAttribute('aria-label',t('journal'));const chart=el('section');chart.setAttribute('aria-live','polite');root.append(el('h3',t('powerOverTime')),tabs,chart);
 const draw=slot=>{chart.replaceChildren();tabs.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===slot));b.classList.toggle('primary',i===slot);});const points=squadSeries(record.history||[],slot),observed=points.filter(p=>p.squad&&known(p.squad.power));if(!observed.length){chart.append(el('p',t('noPower')));return;}
  const last=observed.at(-1);let start=points.indexOf(last);while(start>0&&points[start-1].squad?.type===last.squad.type&&known(points[start-1].squad.power))start--;const first=points[start];
  const summary=el('div');summary.className='growth-summary';for(const [label,value] of [[t('latest'),fmt(last.squad.power)],[t('change'),first===last?t('baseline'):(last.squad.power-first.squad.power>=0?'+':'')+fmt(last.squad.power-first.squad.power)],[t('type'),t(last.squad.type)]]){const item=el('div',label);item.append(el('strong',value));summary.append(item);}chart.append(summary);
  if(observed.length<2){chart.append(el('p',t('firstReading')));return;}
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('growth-chart');svg.setAttribute('viewBox','65 38 625 180');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('role','img');svg.setAttribute('aria-label',t('squad',{n:slot+1})+' · '+t('chartHelp'));
  const node=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;svg.append(n);return n;};
  const lo=Date.parse(observed[0].at),hi=Date.parse(observed.at(-1).at),max=Math.max(1,...observed.map(p=>p.squad.power))*1.1;const x=p=>65+(Date.parse(p.at)-lo)/Math.max(1,hi-lo)*625,y=p=>218-p.squad.power/max*180;
  // Keep the scale and dates at reading size even on a narrow phone.
  const plot=el('div'),scale=el('div'),dates=el('div');
  plot.className='growth-plot';plot.dir='ltr';
  scale.className='growth-scale';dates.className='growth-dates';
  for(let i=4;i>=0;i--){
   const yy=218-i*45;
   node('line',{x1:65,x2:690,y1:yy,y2:yy,'vector-effect':'non-scaling-stroke'});
   const value=el('bdi',fmt(max*i/4));value.style.top=(4-i)*25+'%';scale.append(value);
  }
  dates.append(el('bdi',date(observed[0].at)),el('bdi',date(last.at)));
  plot.append(scale,svg,dates);
  const fade=node('linearGradient',{id:'growth-ink',x1:0,y1:0,x2:0,y2:1});
  for(const [offset,opacity] of [[0,.25],[1,.01]]){
   const stop=node('stop',{offset,'stop-color':'currentColor','stop-opacity':opacity});fade.append(stop);
  }
  const series=node('g',{class:'nv-history-line'});
  let previous=null;
  for(const p of points){
   if(!p.squad||!known(p.squad.power)){previous=null;continue;}
   const changed=previous&&previous.squad.type!==p.squad.type;
   if(previous&&!changed){
    // Keep the observation dates and extremes. Leave a gap across type changes.
    const mid=(x(previous)+x(p))/2;
    const d='M'+x(previous)+' '+y(previous)+' C'+mid+' '+y(previous)+' '+mid+' '+y(p)+' '+x(p)+' '+y(p);
    series.append(node('path',{d:d+' V218 H'+x(previous)+' Z',fill:'url(#growth-ink)'}),
     node('path',{d,stroke:'currentColor','stroke-width':2.5,'vector-effect':'non-scaling-stroke',fill:'none'}));
   }
   const dot=node('circle',{cx:x(p),cy:y(p),r:.5,'vector-effect':'non-scaling-stroke',stroke:changed?'var(--md-gold)':'currentColor','stroke-width':changed?9:6});
   const title=document.createElementNS(ns,'title');
   title.textContent=date(p.at)+' · '+t(p.squad.type)+' · '+fmt(p.squad.power);
   dot.append(title);series.append(dot);previous=p;
  }
  chart.append(plot,el('p',t('chartHelp')));

 };
 for(let i=0;i<4;i++){const b=el('button',t('squad',{n:i+1}));b.type='button';b.onclick=()=>draw(i);tabs.append(b);}draw(0);
 const details=el('details'),scroll=el('div'),table=el('table'),head=el('tr');scroll.className='history-scroll';details.append(el('summary',t('allUpdates')));for(const text of [t('savedAt'),t('profession'),t('preferredLanguage'),t('thp'),t('professionLevel'),t('kills'),t('hqLevel'),...Array.from({length:4},(_,i)=>t('squad',{n:i+1})),t('coupons')])head.append(el('th',text));table.append(head);
 for(const h of [...(record.history||[])].reverse()){const tr=el('tr');tr.append(el('td',new Date(h.savedAt).toLocaleString(locale())),el('td',t(h.data.profession)),el('td',playerLanguageName(h.data.preferredLanguage)),el('td',fmt(h.data.totalHeroPower)));for(const key of ['professionLevel','kills','hqLevel'])tr.append(el('td',h.data[key]==null?t('notRecorded'):Number(h.data[key]).toLocaleString(locale())));for(let i=0;i<4;i++){const s=h.data.squads?.[i];tr.append(el('td',s?`${t(s.type)} · ${fmt(s.power)}`:t('notUsed')));}tr.append(el('td',count(h.data.coupons)));table.append(tr);}scroll.append(table);details.append(scroll);root.append(details);
}

