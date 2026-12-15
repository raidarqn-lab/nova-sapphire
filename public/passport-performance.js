import {getMemberToken} from './member-session.js?v=manual-20261023';
import {bountyConnection} from './nova-bounty-config.js';
import {stormLabels} from './passport-storms.js?v=weekly-1';
import {copy} from './performance-copy.js';
import {personal,seriesFor,trend,trainHistory,alertsFor} from './performance-model.js?v=hold-two-1';

const art={mg:'marshals-guard',siege:'zombie-siege',street:'street-rush',meteorite:'meteorite',
 desert:'desert-storm',canyon:'canyon-storm',donations:'alliance-donations',boss:'code-boss'};
export const artUrl=id=>art[id]?'./assets/frontier/events/'+art[id]+'-small.webp':
 './assets/frontier/'+(id==='vs'?'alliance-duel-vs.svg':id==='trains'?'train.webp':'024-sheriff-star.svg');
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(label,fn,cls)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
const image=key=>{const img=el('img');img.alt='';img.src=artUrl(key);img.decoding='async';img.width=img.height=80;return img};
const combo=(label,values,value,onchange)=>{
 const s=el('select');s.setAttribute('aria-label',label);
 for(const [k,v] of values)s.add(new Option(v,k));
 s.value=value;s.onchange=()=>onchange(s.value);return s;
};
const labelSet=(lang,c)=>({vs:'VS',donations:c[1],mg:"Marshall’s Guard",siege:'Zombie Siege',street:'Street Rush',
 meteorite:'Meteorite',desert:stormLabels(lang)[2],canyon:stormLabels(lang)[1],trains:c[2],boss:'Code Boss'});
function displayDate(day,lang,short=false){
 return new Date(day+'T12:00Z').toLocaleDateString(lang,{timeZone:'UTC',month:'short',day:'numeric',year:short?undefined:'numeric'});
}
const names=(c)=>({vip:'VIP',conductor:c[19],passenger:c[20]});
export function drawPerformance(host,data,lang,pick={}){
 const c=copy(lang),labels=labelSet(lang,c),roles=names(c),state=pick;
 const format=n=>n==null?'—':n.toLocaleString(lang,{maximumFractionDigits:1});
 const card=el('div','perf-card'),top=el('div','perf-top'),nav=el('div','perf-kinds');
 const current=state.kind=Object.hasOwn(labels,state.kind)?state.kind:'vs';
 const heading=el('h2',null,c[0]);top.append(heading);
 const range=combo(c[17],[[0,c[17]],...[7,30,90,365].map(n=>[n,n+' '+c[18]])],state.days||0,v=>{state.days=+v;repaint()});
 const repaint=()=>drawPerformance(host,data,lang,state);
 const reports=data.reports.filter(r=>r.kind===current);
 const set=new Set(reports.map(r=>r.scope)),scopes=['week','day','alliance','server','signup','round1','round2','listed','39','64','87'].filter(s=>set.has(s));
 const scope=state.scope=scopes.includes(state.scope)?state.scope:scopes[0];

 for(const [key,label] of Object.entries(labels)){
  if(key==='boss'&&!data.reports.some(r=>r.kind===key))continue;
  const b=btn(null,()=>{state.kind=key;state.scope='';state.role='';repaint();host.querySelector('button[aria-pressed=true]')?.focus({preventScroll:true})});
  b.setAttribute('aria-pressed',String(key===current));b.append(image(key),el('span',null,label));nav.append(b);
 }
 const sub=el('div','perf-controls'),title=el('h3',null,labels[current]);sub.append(title);
 const scopeNames={day:c[5],week:c[6],alliance:['canyon','desert'].includes(current)?c[4]:'NvSP',server:'1616 · Top 100',signup:c[3],listed:c[32],round1:c[31]+' 1',round2:c[31]+' 2'};
 if(scopes.length>1||current==='boss'||scope==='signup'||scope==='listed')sub.append(combo(c[43],scopes.map(v=>[v,scopeNames[v]||'Code '+v]),scope,v=>{state.scope=v;repaint()}));
 sub.append(range);card.append(sub);host.replaceChildren(top,nav,card);
 const statBox=(pairs)=>{
  const wrap=el('div','perf-stats');
  for(const [label,value] of pairs){const box=el('div');box.append(el('small',null,label),el('strong',null,value));wrap.append(box)}
  card.append(wrap);
 };
 const empty=()=>card.append(el('p','perf-note',c[16]));
 if(current==='trains'){
  const all=trainHistory(data.trains,'',state.days,data.today),past=trainHistory(data.trains,state.role,state.days,data.today);
  const next=data.trains.filter(r=>r.upcoming).reverse();
  sub.insertBefore(combo(c[33],[['',c[33]],...Object.entries(roles)],state.role||'',v=>{state.role=v;repaint()}),range);
  card.append(el('p','perf-note',c[39]+' · '+c[23]+' UTC−2'));
  const counts=Object.keys(roles).map(k=>[roles[k],all.filter(r=>r.role===k).length]);
  statBox(counts);
  if(all.length){const strip=el('div','perf-strip');for(const [name,n] of counts){
   const bit=el('span');bit.style.flex=String(n);bit.title=name+' · '+n;strip.append(bit)
  }card.append(strip)}
  const list=el('div','perf-table');
  for(const r of [...next.filter(r=>!state.role||r.role===state.role),...past]){
   const row=el('div','perf-ride');row.append(el('span',null,displayDate(r.date,lang)+' · '+r.time),el('strong',null,roles[r.role]),
   el('small',null,r.upcoming?c[22]:r.carriage?c[21]+' '+r.carriage:''));list.append(row)
  }
  if(!list.childElementCount)empty();else card.append(list);
  return;
 }
 const series=seriesFor(reports,current,scope,state.days,data.today);
 if(!series.length){empty();return}
 const signup=scope==='signup',date=r=>displayDate(r.day,lang)+(r.time?' · '+r.time:'');
 const unit=current==='street'?' m':current==='siege'?' / 20':'';
 const score=x=>format(x)+unit;
 const {points,best,average,change,latest}=trend(series);
 const controls=el('div','perf-controls'),table=el('div','perf-table'),note=el('div','perf-note');
 const graph=el('div','perf-bars');graph.dir='ltr';

 let selected=0;
 if(signup){
  statBox([[c[3]+' · '+c[13],format(series.filter(r=>personal(r)).length)],[c[0],format(series.length)]]);
 }else if(points.length){
  card.append(el('h4',null,c[8]+' · '+(current==='siege'?c[36]:current==='street'?'m':c[42])+' · '+date(points[0].report)));
  statBox([[c[9],score(latest)],[c[10],score(best)],[c[11],score(average)],[c[12],change==null?'—':(change>0?'+':'')+format(change)]]);
  const readout=el('div','perf-readout');
  const describe=p=>date(p.report)+' · #'+format(p.row.rank)+' · '+score(p.row.score);
  readout.textContent=describe(points[0]);
  if(points.length>1){
   for(const p of [...points].reverse()){
    const index=series.indexOf(p.report);
    const b=btn(null,()=>{selected=index;period.value=String(index);query.value='';renderRows();readout.textContent=describe(p)});
    b.dataset.index=index;b.setAttribute('aria-label',describe(p));b.title=describe(p);
    b.onfocus=b.onmouseenter=()=>readout.textContent=describe(p);
    const bar=el('i');bar.style.height=(best?100*p.row.score/best:0)+'%';
    b.append(bar,el('span',null,displayDate(p.report.day,lang,true)));graph.append(b);
   }
   card.append(graph,readout);
   requestAnimationFrame(()=>graph.scrollLeft=graph.scrollWidth);
  }
 }else card.append(el('p','perf-note',c[37]));
 const query=el('input');query.type='search';query.placeholder=c[15];query.setAttribute('aria-label',c[15]);
 const period=combo(c[43],series.map((r,i)=>[i,date(r)]),0,v=>{selected=+v;query.value='';renderRows();const mine=personal(series[selected]);const detail=card.querySelector('.perf-readout');if(detail)detail.textContent=mine?date(series[selected])+' · #'+mine.rank+' · '+score(mine.score):c[37]});
 const jump=btn(c[14],()=>{query.value='';renderRows();const row=table.querySelector('.mine');if(row){table.scrollTop=row.offsetTop-table.clientHeight/2;row.focus({preventScroll:true})}});
 const head=el('h4');
 controls.append(head,period,query,jump);
 if(current==='boss'){query.hidden=true;jump.hidden=true}
 card.append(controls,note,table);
 function renderRows(){
  const r=series[selected],mine=personal(r);
  for(const b of graph.children)b.setAttribute('aria-pressed',String(+b.dataset.index===selected));
  const q=query.value.toLocaleLowerCase().trim(),rows=r.rows.filter(x=>x.name.toLocaleLowerCase().includes(q));
  head.textContent=(signup?c[3]:current==='boss'?c[34]:c[7])+' · '+r.rows.length;
  note.textContent=mine?c[13]+' · '+mine.name+(signup?' ✓':' · #'+format(mine.rank)+' · '+score(mine.score)):c[37];
  jump.disabled=!mine;
  const max=Math.max(1,...r.rows.map(x=>x.score||0));table.replaceChildren();
  for(const x of rows){
   const row=el('div','perf-row'+(x.mine?' mine':''));row.tabIndex=-1;
   const who=el('bdi',null,(x.tag?'['+x.tag+'] ':'')+x.name+(x.mine?' · '+c[13]:''));
   const track=el('span','perf-line'),fill=el('i');fill.style.width=100*(x.score||0)/max+'%';track.append(fill);
   if(signup)track.style.visibility='hidden';
   if(signup)row.classList.add('signup');
   row.append(el('span',null,signup?'✓':'#'+format(x.rank)),who,track,el('bdi',null,signup?'':score(x.score)));table.append(row);
  }
  if(!rows.length)table.append(el('p','perf-note',c[16]));
  table.scrollTop=0;
 }
 query.oninput=renderRows;renderRows();
}

export function mountPerformance({host,locale,id,navigate}){
 let board,data,stamp=0,pending=false,choice={},last='',muted=new Set();
 const token=getMemberToken(),notice=el('aside','perf-toast');notice.hidden=true;notice.setAttribute('role','status');document.body.append(notice);
 function open(kind,scope){choice={kind,scope};navigate('performance')}
 function valid(){return token&&token===getMemberToken()}
 async function paint(){
  const lang=locale(),c=copy(lang);
  document.querySelector('[data-view=performance] span').textContent=c[0];
  remind();
  if(host.hidden||!valid())return;
  if(data&&Date.now()-stamp<90000){drawPerformance(host,data,lang,choice);return}
  if(pending)return;
  pending=true;host.replaceChildren(el('p','perf-note','…'));
  try{
   const response=await fetch(bountyConnection.endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:bountyConnection.anonKey,'X-Nova-Session':'Bearer '+token},
    body:JSON.stringify({action:'member-leaderboards',view:'passport-events'}),signal:AbortSignal.timeout(20000),cache:'no-store'});
   if(!response.ok)throw Error();
   const json=await response.json(),incoming=json.performance||json.home?.performance;
   if(!valid()||!Array.isArray(incoming?.reports)||!Array.isArray(incoming.trains))throw Error();
   data=incoming;stamp=Date.now();drawPerformance(host,data,locale(),choice);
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
 return {paint,open,notify:home=>{board=home;remind()},reviewed:()=>{if(board?.performance)board.performance.reviewDue=false;remind()}};
}
