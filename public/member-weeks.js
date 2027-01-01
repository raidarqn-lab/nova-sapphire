import {drawWeeklyDays} from './weekly-pulse.js';
import {dashboardCopy} from './member-copy-dashboard.js';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {el,button,format,icon} from './member-ui.js';
import {weekLabels} from './member-weeks-copy.js';
import {posterRange} from './night-express.mjs?v=swaps-1';
import {pulseCopy} from './weekly-pulse-copy.js';
import {pulseWeeks,pulseSelection} from './weekly-pulse-model.js';
import {contributionRows,contributionWeeks} from './performance-model.js?v=week-comparison-1';

function glyph(path){
 const mark=el('span','nv-week-icon');
 mark.setAttribute('aria-hidden','true');
 mark.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
 return mark;
}

function metric(key,label){
 const item=el('span','nv-total nv-total-'+key),text=el('span'),amount=el('bdi');
 text.append(el('span','',label),amount);
 item.append(text);
 return {item,amount};
}

// Use only the selected week's projected totals. The Home chart may have a
// personal reading before the first shared list is published.
export function drawMemberWeeks(host,data,lang,state,{title,labels,openChart,stamp,loading}){
 const p=copy(lang),t=controlsCopy(lang),c=dashboardCopy(lang),w=weekLabels(lang),pulse=pulseCopy(lang);
 const top=el('div','perf-top'),heading=el('div','nv-week-heading'),phase=el('span','nv-phase',pulse.partial);
 const dates=el('div','nv-week-dates'),period=el('select','nv-period');
 const earlier=button(null,()=>move(1),'nv-earlier'),later=button(null,()=>move(-1),'nv-later');
 earlier.setAttribute('aria-label',w.earlier);later.setAttribute('aria-label',w.later);
 earlier.append(glyph('<path d="m15 6-6 6 6 6"/>'));later.append(glyph('<path d="m9 6 6 6-6 6"/>'));
 period.setAttribute('aria-label',c.week);
 dates.append(earlier,period,later);
 heading.append(el('h2','',title),phase);top.append(heading,dates);

 const root=el('div',loading?'nv-week-pending':'nv-contributions');
 const summary=el('div','nv-week-summary'),vs=metric('vs',w.vs),donations=metric('donations',w.donations);
 const chart=button(w.chart,()=>{
  state.scroll=scroll.scrollTop;
  openChart(state.week,state.metric);
 },'nv-your-week');
 const announced=el('span','nv-week-status');
 chart.append(icon('arrow'));
 summary.setAttribute('aria-live','polite');summary.setAttribute('aria-atomic','true');
 summary.append(announced,vs.item,donations.item,chart);
 const list=el('section','perf-card md-detail'),tools=el('div','nv-week-tools');
 const players=el('h3','',c.players),count=el('bdi','nv-list-count');
 count.setAttribute('role','status');players.append(count);
 const search=el('label','nv-find'),query=el('input','nv-query');
 query.type='search';query.placeholder=p[15];query.value=state.query||'';
 query.setAttribute('aria-label',p[15]);
 search.append(glyph('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>'),query);
 const jump=button(null,()=>{
  query.value='';drawRows();
  const row=table.querySelector('.mine');
  row?.focus({preventScroll:true});row?.scrollIntoView({block:'center',behavior:'instant'});
 },'nv-jump');
 jump.append(glyph('<circle cx="12" cy="12" r="7"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="1.6"/>'),w.jump);
 const reset=button(null,()=>{
  query.value='';state.metric=state.sort=state.kind;state.descending=true;
  drawRows();query.focus({preventScroll:true});
 },'nv-clear');
 reset.setAttribute('aria-label',t[31]);reset.title=t[31];
 reset.append(glyph('<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1.6 7"/>'));
 tools.append(players,search,jump,reset);
 const scroll=el('div','nv-week-scroll'),table=el('table'),empty=el('p','perf-note');
 empty.setAttribute('role','status');
 const days=el('section','weekly-pulse nv-week-days');
 days.hidden=true;
 list.append(tools,scroll);root.append(summary,days,list);
 const active=host.contains(document.activeElement)?document.activeElement:null;
 const onDaily=active?.closest('.nv-week-days');
 const focus=onDaily?(active.dataset.day?'.wp-col[data-day="'+active.dataset.day+'"]':'.wp-toggle'):
  active?.matches('.nv-sort')?'.nv-sort[data-kind="'+active.dataset.kind+'"]':
  ['nv-query','nv-period','nv-earlier','nv-later','nv-week-scroll','nv-clear','nv-jump','mine','nv-your-week']
   .find(key=>active?.classList.contains(key));
 host.replaceChildren(top,root);
 if(loading){
  state.retryFocus||=active?.matches('.nv-report-retry');
  phase.hidden=true;dates.inert=true;root.inert=true;
  chart.hidden=true;
  const note=el('span','nv-week-status',loading);note.setAttribute('role','status');
  top.after(note);
  return;
 }

 const calendar=pulseWeeks(data),current=calendar.running?.week;
 // A member who hasn't picked a historical week follows the server reset.
 state.followCurrent??=!state.week;
 const requested=state.followCurrent?current:state.week;
 const weeks=contributionWeeks(data.reports,requested,current);
 if(!weeks.length){
  phase.hidden=true;dates.remove();empty.textContent=p[16];root.replaceChildren(empty);return;
 }
 for(const {day} of weeks)period.add(new Option(posterRange(day,lang),day));
 period.value=weeks.find(w=>w.day===requested)?.day??weeks[0].day;
 scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',c.history);
 scroll.append(table,empty);
 const foot=el('div','nv-week-foot');
 foot.append(el('span','','—  '+pulse.empty));
 if(stamp){
  const time=el('time','',w.updated+' '+new Date(stamp).toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'}));
  time.dateTime=new Date(stamp).toISOString();foot.append(time);
 }
 list.append(foot);
 const head=table.createTHead().insertRow(),body=table.createTBody();
 const fields=[['name',t[1]],['vs',labels.vs],['donations',labels.donations]];
 state.metric??=state.kind;
 if(!fields.some(([key])=>key===state.sort)){state.sort=state.kind;state.descending=true}
 for(const [key,label] of fields){
  const cell=el('th');cell.scope='col';
  const sort=button(label,()=>{
   state.descending=state.sort===key?!state.descending:key!=='name';
   state.sort=key;
   if(key!=='name')state.metric=key;
   drawRows();
  },'nv-sort');
  sort.setAttribute('aria-label',t[0]+' · '+label);
  sort.dataset.kind=key;
  cell.append(sort);head.append(cell);
 }
 let rows;
 function move(offset){
  const week=weeks[period.selectedIndex+offset];
  if(week){period.value=week.day;selectWeek()}
 }
 function selectWeek(position){
  if(position===undefined)state.followCurrent=period.value===current;
  const index=period.selectedIndex;
  const week=weeks[index];
  state.week=week.day;rows=week.rows;
  earlier.setAttribute('aria-disabled',String(index===weeks.length-1));
  later.setAttribute('aria-disabled',String(index===0));
  phase.hidden=state.week!==current;
  const mine=rows.find(r=>r.mine);
  const reading=pulseSelection(calendar,state.week);
  const available=reading?.week===state.week;
  drawWeeklyDays(days,available?reading:null,lang,state.dailyView??={});
  chart.hidden=!openChart||!available||!['vs','donations'].some(key=>
   reading[key].score!==null||reading[key].count>=3);
  for(const [key,field] of [['vs',vs],['donations',donations]]){
   const value=mine?.[key]??(available?reading[key].score:null);
   field.amount.textContent=format(value,lang);
   if(value==null)field.amount.setAttribute('aria-label',pulse.empty);
   else field.amount.removeAttribute('aria-label');
  }
  const range=period.selectedOptions[0].text;
  announced.textContent=range;
  chart.setAttribute('aria-label',w.chart+' · '+range);
  table.setAttribute('aria-label',range);
  jump.disabled=!mine;
  drawRows(position);
 }
 function drawRows(position=0){
  state.query=query.value;
  const visible=contributionRows(rows,state,lang);
  count.textContent=(query.value.trim()?format(visible.length,lang)+' / ':'')+format(rows.length,lang);
  reset.disabled=!state.query&&state.sort===state.kind&&state.descending;
  for(const cell of head.cells){
   const selected=cell.firstChild.dataset.kind===state.sort;
   if(selected)cell.setAttribute('aria-sort',state.descending?'descending':'ascending');
   else cell.removeAttribute('aria-sort');
  }
  const fragment=document.createDocumentFragment();
  for(const row of visible){
   const tr=el('tr'),name=el('th');name.scope='row';
   name.append(el('bdi','',row.name));
   if(row.mine){
    tr.className='mine';tr.tabIndex=-1;name.append(el('span','nv-me',p[13]));
   }
   tr.append(name);
   for(const score of [row.vs,row.donations]){
    const cell=tr.insertCell();
    cell.append(el('bdi','',format(score,lang)));
    if(score==null)cell.setAttribute('aria-label',pulse.empty);
   }
   fragment.append(tr);
  }
  body.replaceChildren(fragment);
  empty.hidden=!!visible.length;empty.textContent=visible.length?'':rows.length?w.none:w.unpublished;
  scroll.scrollTop=state.scroll=position;
 }
 period.onchange=()=>selectWeek();query.oninput=()=>drawRows();
 scroll.onscroll=()=>{if(scroll.isConnected&&!host.hidden)state.scroll=scroll.scrollTop};
 selectWeek(period.value===state.week?state.scroll||0:0);
 if(state.fromChart||state.retryFocus&&document.activeElement===document.body||active?.closest('.brief-update')){
  (state.fromChart&&!chart.hidden?chart:period).focus({preventScroll:true});
 }
 state.fromChart=state.retryFocus=false;
 if(focus){
  const next=host.querySelector(focus.startsWith('.')?focus:'.'+focus);
  if(onDaily&&(!next||next.closest('[hidden]')))period.focus({preventScroll:true});
  else if(next&&!next.hidden&&!next.disabled){
   next.focus({preventScroll:true});
   if(next===query)query.setSelectionRange(active.selectionStart,active.selectionEnd);
  }
 }
 return root;
}
