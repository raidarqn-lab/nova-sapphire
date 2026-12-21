import {dashboardCopy} from './member-copy-dashboard.js';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {el,button,format} from './member-ui.js';
import {weekDate} from './member-week-model.js';
import {contributionRows,contributionWeeks} from './performance-model.js?v=week-comparison-1';

// Some event shortcuts translate as "my ranking". This table has no ranks.
const showRow={ar:'عرض صفّي',pt:'Ver minha linha',ko:'내 행 보기',id:'Baris saya',
 'zh-CN':'查看我的行','zh-TW':'查看我的列',vi:'Xem dòng của tôi'};

// Both shortcuts open the same table. The chosen metric sets the initial sort.
export function drawMemberWeeks(host,data,lang,state,labels){
 const p=copy(lang),t=controlsCopy(lang),c=dashboardCopy(lang);
 const weeks=contributionWeeks(data.reports,state.week);
 const root=el('div','nv-contributions'),tools=el('div','nv-week-tools');
 const period=el('select','nv-period'),query=el('input','nv-query');
 const scroll=el('div','nv-week-scroll'),table=el('table'),empty=el('p','perf-note',p[16]);
 host.append(root);
 empty.setAttribute('role','status');
 if(!weeks.length){root.append(empty);return}
 for(const {day} of weeks)period.add(new Option(c.week+' · '+weekDate(day,lang),day));
 period.value=state.week=weeks.some(w=>w.day===state.week)?state.week:weeks[0].day;
 period.setAttribute('aria-label',c.week);
 query.type='search';query.placeholder=p[15];query.value=state.query||'';
 query.setAttribute('aria-label',p[15]);
 const jump=button(showRow[lang]||p[14],()=>{
  query.value='';draw();
  const row=table.querySelector('.mine');
  row?.focus({preventScroll:true});row?.scrollIntoView({block:'nearest'});
 },'nv-jump');
 const reset=button(t[31],()=>{
  query.value='';state.sort=state.kind;state.descending=true;
  draw();query.focus({preventScroll:true});
 },'nv-clear');
 tools.append(period,query,jump,reset);
 scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',c.history);
 scroll.append(table);root.append(tools,scroll,empty);
 const head=table.createTHead().insertRow(),body=table.createTBody();
 const fields=[['name',t[1]],['vs',labels.vs],['donations',labels.donations]];
 if(!fields.some(([key])=>key===state.sort)){state.sort=state.kind;state.descending=true}
 for(const [key,title] of fields){
  const cell=el('th');cell.scope='col';
  const sort=button(title,()=>{
   state.descending=state.sort===key?!state.descending:key!=='name';
   state.sort=key;draw();
  },'nv-sort');
  sort.setAttribute('aria-label',t[0]+' · '+title);
  sort.dataset.kind=key;
  cell.append(sort);head.append(cell);
 }
 period.onchange=()=>{state.week=period.value;draw()};
 query.oninput=draw;
 function draw(){
  state.query=query.value;
  const {rows}=weeks.find(w=>w.day===state.week);
  const visible=contributionRows(rows,state,lang);
  jump.disabled=!rows.some(r=>r.mine);
  reset.disabled=!state.query&&state.sort===state.kind&&state.descending;
  table.setAttribute('aria-label',period.selectedOptions[0].text);
  for(const cell of head.cells){
   const active=cell.firstChild.dataset.kind===state.sort;
   if(active)cell.setAttribute('aria-sort',state.descending?'descending':'ascending');
   else cell.removeAttribute('aria-sort');
  }
  body.replaceChildren();
  for(const row of visible){
   const tr=body.insertRow(),name=el('th');name.scope='row';
   name.append(el('bdi','',row.name));
   if(row.mine){
    tr.className='mine';tr.tabIndex=-1;name.append(el('span','nv-me',p[13]));
   }
   tr.append(name);
   for(const score of [row.vs,row.donations]){
    const value=tr.insertCell();
    value.append(el('bdi','',format(score,lang)));
   }
  }
  empty.hidden=!!visible.length;
  scroll.scrollTop=0;
 }
 draw();
}
