import {memberFetch} from './member-session.js?v=manual-20261023';
import {arrive,settlePage,selectContent} from './content-flow.js?v=1';
import {checked,memberRead,transient,scoreAccess,scoreDate,denied} from './passport-reads.js';
import {readLabels,updateNotice} from './brief-status.js';
import {insightCopy} from './passport-insights-copy.js';
import {t as memberText} from './intake-i18n.js?v=stacked-2';
import {drawMemberWeeks} from './member-weeks.js';
import {revealScores} from './performance-series.js';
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
export function drawPerformance(host,data,lang,pick={},openSchedule,openChart,enter=arrive,stamp){
 const c=copy(lang),t=controlsCopy(lang),labels=labelSet(lang,c),state=pick;
 const format=n=>n==null?'—':n.toLocaleString(lang,{maximumFractionDigits:1});
 const current=state.kind=sectionFor(state.kind)?state.kind:'canyon';
 const group=sectionFor(current);
 host.dataset.section=group;
 host.classList.add('md');
 if(group==='weekly'){
  const root=drawMemberWeeks(host,data,lang,state,{title:briefCopy(lang)[5],labels,openChart,stamp,
   loading:data?null:readLabels(lang)[0]});
  if(root)arrive('report-weekly',root);
  return;
 }
 const card=el('div','perf-card'),top=el('div','perf-top'),nav=el('div','perf-kinds');
 const heading=el('h2',null,group==='trains'?labels.trains:c[0]);top.append(heading);
 card.classList.add('md-detail');
 nav.setAttribute('role','group');nav.setAttribute('aria-label',heading.textContent);
 const repaint=()=>drawPerformance(host,data,lang,state,openSchedule);
 for(const key of sections[group].kinds){
  const label=labels[key];
  const b=btn(null,()=>{
   if(current===key)return;
   const view=state.view;
   for(const k of Object.keys(state))delete state[k];
   Object.assign(state,{kind:key,view});settlePage();
   drawPerformance(host,data,lang,state,openSchedule,openChart,selectContent);
   host.querySelector('.perf-kinds button[aria-pressed=true]')?.focus({preventScroll:true});
  });
  b.dataset.kind=key;b.setAttribute('aria-pressed',String(key===current));
  b.append(image(key));
  b.append(el('span',null,label));nav.append(b);
 }
 host.replaceChildren(top,...(group==='performance'?[nav]:[]),card);
 const renderer=reportRenderer(current);
 if(renderer){
  const pending=el('p','nv-waiting',readLabels(lang)[1]);
  pending.setAttribute('role','status');card.append(pending);
  return renderer.then(draw=>{
   if(!card.isConnected||host.hidden)return;
   card.replaceChildren();draw(card,data,lang,state,{openSchedule});
   enter('report-'+current,card);
  }).catch(()=>{
   if(card.isConnected)card.replaceChildren(el('p','perf-note',c[44]),btn(c[30],repaint));
  });
 }
 // The remaining views share a period selector and player rankings.
 const reports=data.reports.filter(r=>r.kind===current);
 const available=new Set(reports.map(r=>r.scope));
 const scopes=['week','day','alliance','server'].filter(s=>available.has(s));
 const scope=state.scope=scopes.includes(state.scope)?state.scope:scopes[0];
 const text=rankingCopy(lang);
 const sub=el('div','perf-controls perf-ranges');
 sub.append(el('h3',null,labels[current]));
 const scopeNames={day:c[5],week:c[6],alliance:'NvSP',server:'1616 · Top 100'};
 if(scopes.length>1)sub.append(combo(c[43],scopes.map(v=>[v,scopeNames[v]]),scope,v=>{state.scope=v;repaint()}));
 const range=combo(c[17],[[0,c[17]],...[7,30,90,365].map(n=>[n,n+' '+c[18]])],state.days||0,v=>{
  state.days=+v;repaint();host.querySelector('.perf-ranges select:last-child')?.focus({preventScroll:true});
 });
 sub.append(range);
 card.append(sub);
 enter('report-'+current,card);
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
 const insights=el('div','perf-personal'),list=el('div','perf-list');
 const stats=el('div','perf-stats');
 const title=el('h4');
 const stat=(label,value)=>{
  const box=el('div');box.append(el('small',null,label),el('strong',null,value));stats.append(box);
 };
 card.append(insights,list);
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
  if(points.length>1){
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
 const jump=btn(c[14],()=>{query.value='';state.query='';state.rank='all';state.alliance='';for(const [field,input] of Object.entries(filterInputs))input.value=state[field]||'';renderRows();const row=table.querySelector('.mine');if(row){table.scrollTop=row.offsetTop-table.clientHeight/2;row.focus({preventScroll:true})}});
 const head=el('h4'),filters=el('div','perf-filters'),ticker=el('div','perf-ticker'),filterInputs={};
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
 filter('sort',t[0],[['rank',t[3]],['name',t[1]],['score',t[2]],['delta',t[4]]],'rank');
 filter('rank',t[3],[['all',t[11]],['10','1–10'],['25','1–25'],['50','1–50']],'all');
 const alliances=[...new Set(series.flatMap(r=>r.rows.map(x=>x.tag||'NvSP')))];
 if(alliances.length>1)filter('alliance',t[8],[['',t[12]],...alliances.sort().map(v=>[v,v])],'');
 else state.alliance='';
 filter('group',t[6],[['none',t[7]],['alliance',t[8]],['movement',t[10]]],'none');
 filters.append(btn(t[31],()=>{state.query='';state.rank='all';state.alliance='';state.group='none';state.sort='rank';query.value='';for(const [field,input] of Object.entries(filterInputs))input.value=state[field];renderRows()}));
 controls.append(head,period,jump);
 const search=el('div','perf-search');search.append(query,options);
 list.append(controls,search,ticker,table);
 if(points.length)insights.append(note);
 table.tabIndex=0;table.setAttribute('role','region');table.setAttribute('aria-label',c[7]);
 const statusLabel=status=>({up:t[18],down:t[19],unchanged:t[20],unknown:t[21]})[status]||status;
 const signed=n=>(n>0?'+':n<0?'−':'±')+format(Math.abs(n));
 function renderRows(){
  const r=series[selected],mine=personal(r),calculated=performanceRows(r,reports);
  active.textContent=Object.values(filterInputs).filter(input=>input.selectedIndex>0)
   .map(input=>input.getAttribute('aria-label')+' · '+input.selectedOptions[0].text).join(' / ');
  for(const b of graph.children)b.setAttribute('aria-pressed',String(+b.dataset.index===selected));
  state.query=query.value;const rows=filterPerformanceRows(calculated.rows,state);
  head.textContent=c[7]+' · '+format(rows.length)+' / '+format(r.rows.length);
  title.textContent=c[8]+' · '+date(r);
  stats.replaceChildren();
  stat(current==='siege'?c[36]:current==='street'?'m':c[42],score(mine?.score));
  stat(t[3],rankText(mine?.rank));stat(c[10],score(best));stat(c[11],score(average));
  note.textContent=mine?t[21]:c[37];
  jump.disabled=!mine;
  ticker.replaceChildren();
  const movement=calculated.rows.find(x=>x.mine)?.movement;
  const comparisonLabel=scope==='day'?text.sameDay:t[22];
  if(calculated.previous) ticker.append(el('strong',null,comparisonLabel),el('span',null,date(calculated.previous)));
  else ticker.append(el('span',null,t[23]));
  if(movement?.delta!=null){
   note.textContent=comparisonLabel+' · ';
   note.append(el('bdi','perf-change '+(movement.delta>0?'up':movement.delta<0?'down':'unchanged'),signed(movement.delta)+unit+(movement.percent==null?'':' ('+signed(movement.percent)+'%)')));
  }
  const max=Math.max(1,...r.rows.map(x=>x.score||0));table.replaceChildren();let lastGroup=null;
  for(const x of rows){
   if(state.group!=='none'&&x.groupKey!==lastGroup){lastGroup=x.groupKey;table.append(el('h4','perf-group',state.group==='alliance'?lastGroup:statusLabel(lastGroup)));}
   const row=el('div','perf-row'+(x.mine?' mine':''));row.tabIndex=-1;
   const who=el('div','perf-player');who.append(el('bdi',null,(x.tag?'['+x.tag+'] ':'')+x.name+(x.mine?' · '+c[13]:'')));
   const track=el('span','perf-line'),fill=el('i');fill.style.width=100*(x.score||0)/max+'%';track.append(fill);
   const rank=el('span',null,rankText(x.rank));rank.title=t[3];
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

export function mountPerformance({host,locale,id,navigate,openSchedule,profile,openChart}){
 const choices=Object.fromEntries(Object.entries(sections).map(([name,{kinds}])=>[name,{kind:kinds[0]}]));
 let board,data,schedules=[],stamp=0,pending=false,choice=choices.performance,last='',muted=new Set();
 const token=getMemberToken(),notice=el('aside','perf-toast');notice.hidden=true;notice.setAttribute('role','status');
 function select(name){choice=choices[name]}
 function open(kind,scope,week,selection={}){
  const group=sectionFor(kind);
  if(!group)return;
  const prior=choices[group];
  const roundTrip=group==='weekly'&&week&&week===prior.week&&
   prior.metric===kind&&document.body.dataset.passportView==='home';
  if(roundTrip)prior.fromChart=true;
  else choices[group]={kind,scope,week,...selection};
  navigate(group);
 }
 function valid(){return token&&token===getMemberToken()}
 const target=()=>['journey','alliance'].includes(document.body.dataset.passportView)?
  document.getElementById(document.body.dataset.passportView):host;
 let sequence=0,stale=false,revision=0,lastDay='';
 function clearScores(){
  ++revision;++sequence;data=board=null;stamp=0;stale=false;pending=false;
  notice.hidden=true;notice.replaceChildren();
  for(const id of ['performance','journey','alliance'])document.getElementById(id)?.replaceChildren();
 }
 scoreAccess.addEventListener('denied',()=>{
  clearScores();
  if(valid()&&!target().hidden)target().replaceChildren(el('p','perf-note',memberText('notMember')));
 });
 function status(panel){
  const retry=()=>paint({refresh:panel===host&&sectionFor(choice.kind)==='weekly'});
  updateNotice(panel,locale(),stale&&stamp,retry,copy(locale())[30],pending);
 }
 function draw(){
  const panel=target(),drawId=++sequence;
  if(!valid()||panel.hidden)return;
  const combined={...data,schedules,storms:data.storms??board?.performance?.storms??board?.storms??[],
   meteoriteStandings:data.meteoriteStandings??board?.meteoriteStandings??[]};
  if(panel!==host){
   const current=()=>valid()&&drawId===sequence&&!panel.hidden;
   import('./passport-insights.js').then(({drawInsights})=>{
    if(current()){
     drawInsights(panel,combined,profile(),locale(),open,navigate);status(panel);
     arrive(panel.id,panel.querySelector('h1'),panel.querySelector('.nv-sheets'));
    }
   }).catch(()=>{if(current())panel.replaceChildren(btn(copy(locale())[30],paint))});
  }else{drawPerformance(host,combined,locale(),choice,openSchedule,openChart,arrive,stamp);status(panel);}
 }
 // The existing Home clock supplies day changes and tab returns. An open
 // Weekly view only revalidates on return or reset, never on every tick.
 function refreshWeekly(returned){
  if(document.hidden||host.hidden||!valid()||!data||pending||sectionFor(choice.kind)!=='weekly')return;
  if(lastDay!==scoreDate()||returned&&!stale&&Date.now()-stamp>=90000)paint({refresh:true});
 }
 async function paint({refresh=false}={}){
  const lang=locale(),c=copy(lang);
  for(const [name,label] of Object.entries(sectionNames(lang))){
   document.querySelector('.view-tabs [data-view='+name+'] span').textContent=label;
  }
  remind();
  const panel=target();
  if(panel.hidden||!valid())return;
  if(data&&lastDay!==scoreDate())clearScores();
  if(data&&Date.now()-stamp<90000){draw();return}
  // Overlap the module download with the shared authenticated data request.
  if(panel===host)reportRenderer(choice.kind)?.catch(()=>{});
  if(data){if(!refresh)draw()}
  else if(panel===host&&sectionFor(choice.kind)==='weekly'){
   drawPerformance(host,null,lang,choice,openSchedule,openChart);
  }else{
   const title=panel===host?sectionNames(lang)[sectionFor(choice.kind)]:insightCopy(lang)[panel.id];
   const heading=el('h2','nv-loading-heading',title);
   const note=el('p','nv-waiting',readLabels(lang)[1]);note.setAttribute('role','status');
   panel.replaceChildren(heading,note);
  }
  if(pending)return;
  pending=true;
  const version=revision,today=scoreDate();
  status(panel);
  try{
   const json=await memberRead(token,async()=>{
    const response=await memberFetch(bountyConnection.endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:bountyConnection.anonKey,'X-Nova-Session':'Bearer '+token},
    body:JSON.stringify({action:'member-leaderboards',view:'passport-events'}),signal:AbortSignal.timeout(20000),cache:'no-store'});
    return checked(response).json();
   },{priority:3,current:()=>version===revision});
   if(version!==revision)return;
   if(today!==scoreDate())throw Error('Server day changed');
   const incoming=json.performance||json.home?.performance;
   if(!valid()||!Array.isArray(incoming?.reports)||!Array.isArray(incoming.trains))throw Error();
   data=incoming;lastDay=today;stamp=Date.now();stale=false;draw();
   if(choice.kind==='trains'&&!schedules.length&&!data.trainLog){
    const schedule=await readMemberTrains(token).catch(()=>null);
    if(version===revision&&valid()&&Array.isArray(schedule)){schedules=schedule;if(choice.kind==='trains')draw()}
   }
  }catch(error){
   if(version!==revision)return;
   if(denied(error)){scoreAccess.dispatchEvent(new Event('denied'));return;}
   ++sequence;
   stale=!!data&&valid()&&transient(error)&&lastDay===scoreDate()&&(!data.today||data.today===lastDay);
   if(!stale){
    data=null;stamp=0;
    for(const id of ['performance','journey','alliance'])document.getElementById(id)?.replaceChildren();
    const c=copy(locale());
    if(valid()&&!target().hidden)target().replaceChildren(el('p','perf-note',c[44]),btn(c[30],paint,'nv-report-retry'));
   }
  }finally{
   if(version===revision){
    pending=false;
    if(valid()&&!target().hidden)status(target());
   }
  }
 }
 function remind(){
  if(!valid()||document.hidden||!board||document.body.dataset.passportView!=='home'){notice.hidden=true;return}
  const lang=locale(),c=copy(lang),labels=labelSet(lang,c);
  const prefix='passport-reminder-v1:'+id()+':';
  const visible=alertsFor(board).find(a=>{try{return !muted.has(a.id)&&!localStorage.getItem(prefix+a.id)}catch{return !muted.has(a.id)}});
  if(!visible){notice.hidden=true;return}
  if(!notice.isConnected){
   const home=document.getElementById('home');
   home?.querySelector('.nv-assignments')?.append(notice);
  }
  const a=visible;
  notice.toggleAttribute('data-train',!!a.train);
  const fingerprint=a.id+lang;
  if(last===fingerprint&&!notice.hidden)return;
  last=fingerprint;
  const close=()=>{muted.add(a.id);try{localStorage.setItem(prefix+a.id,'1')}catch{}notice.hidden=true};
  const action=btn(null,()=>{close();if(a.kind==='details')navigate('details');else open(a.kind,a.scope)});
  const title=a.train?c[41]:a.kind==='details'?c[24]:labels[a.kind];
  const template=a.kind==='meteorite'&&a.scope==='listed'&&eventLabels(lang).inNvSP;
  const place=template?template.replace('{rank}',a.rank>0?'#'+a.rank.toLocaleString(lang):'—'):'#'+a.rank;
  const detail=a.train?names(c)[a.train.role]+' · '+displayDate(a.train.date,lang)+' · '+a.train.time+' '+c[23]:
   a.kind==='details'?c[25]:displayDate(a.day,lang)+' · '+place+' · '+a.score.toLocaleString(lang);
  const words=el('span');words.append(el('strong',null,title),el('span',null,detail));action.append(image(a.kind),words);
  const x=btn('×',()=>{close();remind()});x.setAttribute('aria-label',c[29]);notice.replaceChildren(action,x);notice.hidden=false;
 }
 document.addEventListener('visibilitychange',remind);
 window.addEventListener('storage',remind);
 return {paint,open,select,refreshWeekly,schedule:rows=>{if(Array.isArray(rows))schedules=rows},notify:home=>{
  board=home;
  // Leader handoffs can already include the full authorized report.
  // A compact Home response must not evict a still-current detail read.
  const full=home?.performance;
  if(Array.isArray(full?.reports)&&Array.isArray(full.trains)&&!pending){
   data=full;lastDay=scoreDate();stamp=Date.now();stale=false;
  }
  remind();
 },reviewed:()=>{if(board?.performance)board.performance.reviewDue=false;remind()}};
}
