import {eventLabels} from './member-events-copy.js';
import {dashboardCopy,partialWeek} from './member-copy-dashboard.js';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {el,button,icon,viewSwitch,dataTable,percent,format} from './member-ui.js';
import {filterWeeks,teamLabel,weekList,weekDate,shareOf} from './member-week-model.js';
import {scoreChart,revealScores} from './performance-series.js';

export function scoreCard(week,kind,title,lang,open){
 const c=dashboardCopy(lang),p=copy(lang),row=week[kind]||{},vs=kind==='vs';
 const opponent=week.opponent,share=shareOf(row);
 const item=open?button(null,open):el('div');
 item.className='md-score md-score-'+kind;
 const label=el('span','md-score-label',title);
 if(open)label.append(icon('arrow'));
 const mine=el('span','md-value');
 mine.append(el('bdi','',format(row.score,lang)));
 if(row.rank>0)mine.append(el('span','brief-rank','#'+format(row.rank,lang)+' · NvSP'));
 else if(row.score==null)mine.append(el('span','md-muted',p[37]));
 const detail=el('span','md-teams');
 function team(name,score,count){
  const side=el('span');
  side.append(el('bdi','',name),el('bdi','',score));
  if(count>0)side.append(el('small','',format(count,lang)+' '+c.players));
  detail.append(side);
 }
 team('NvSP',format(row.total,lang),row.count);
 if(vs)team(teamLabel(opponent)||c.opponent,format(opponent?.total,lang),opponent?.count);
 else team(c.share,percent(share,lang));
 const track=el('span','md-track');
 const fraction=vs?(Number.isFinite(row.total)&&Number.isFinite(opponent?.total)&&row.total+opponent.total>0?
  row.total/(row.total+opponent.total):null):share;
 if(fraction!=null){
  const fill=el('span');fill.style.width=(100*fraction)+'%';track.append(fill);
 }else track.classList.add('md-unrecorded');
 item.append(label,mine,track,detail);
 return item;
}

export function drawMemberWeeks(host,data,lang,state){
 const p=copy(lang),t=controlsCopy(lang),c=dashboardCopy(lang),kind=state.kind,vs=kind==='vs',rank=eventLabels(lang).rank;
 const weeks=weekList(data,kind);
 const content=el('div','md-week-body'),toolbar=el('div','md-toolbar'),query=el('input');
 query.type='search';query.placeholder=vs?c.search:c.week;query.setAttribute('aria-label',query.placeholder);
 query.value=state.weekQuery||'';
 query.oninput=()=>{state.weekQuery=query.value;draw()};
 const combo=(key,label,options)=>{
  const select=el('select');select.setAttribute('aria-label',label);
  for(const [value,text] of options)select.add(new Option(text,value));
  select.value=state[key]??options[0][0];
  select.onchange=()=>{state[key]=select.value;draw()};
  return select;
 };
 const order=combo('weekOrder',t[0],[['newest',c.newest],['oldest',c.oldest],['score',t[2]],['rank',rank]]);
 const range=combo('weekRange',p[17],[[0,p[17]],...[7,30,90,365].map(n=>[n,n+' '+p[18]])]);
 const reset=button(t[31],()=>{
  query.value=state.weekQuery='';order.value=state.weekOrder='newest';range.value=state.weekRange='0';
  draw();query.focus();
 },'perf-reset');
 toolbar.append(el('h3','',c.history),query,order,range,viewSwitch(lang,state,draw),reset);
 host.append(toolbar,content);
 const columns=[c.week,p[13],rank,'NvSP',c.players,c.share,...(vs?[c.opponent,c.opponent+' · '+p[42],c.opponent+' · '+c.players]:[]),t[9]];
 let initial=true;
 function draw(){
  reset.hidden=!query.value&&order.value==='newest'&&range.value==='0';
  const results=filterWeeks(weeks,kind,{query:state.weekQuery,order:state.weekOrder,days:Number(state.weekRange),today:data.today,lang});
  const partial=w=>w[kind]?.partial||vs&&w.opponent?.partial;
  content.replaceChildren();
  if(!results.length){content.append(el('p','md-muted',p[16]));return}
  if(state.view==='table'){
   const values=results.map(w=>{
    const row=w[kind]||{};
    return [weekDate(w.week,lang),row.score,row.rank,row.total,row.count,percent(shareOf(row),lang),
     ...(vs?[teamLabel(w.opponent)||'—',w.opponent?.total,w.opponent?.count]:[]),
     partial(w)?partialWeek[lang]:'—'];
   });
   content.append(dataTable(columns,values,lang));
  }else{
   const layout=el('div','md-chart-layout'),panel=el('div','perf-week'),bars=el('div','md-bars');
   const records=results.map(w=>{
    const row=w[kind]||{};
    const label=[weekDate(w.week,lang),format(row.score,lang),row.rank>0?'#'+format(row.rank,lang):'',partial(w)?partialWeek[lang]:''].filter(Boolean).join(' · ');
    return {day:w.week,score:row.score,label};
   });
   const chart=records.some(r=>Number.isFinite(r.score))?scoreChart({records,days:7,lang,title:p[42],select}):null;
   bars.setAttribute('role','group');bars.setAttribute('aria-label',c.history);
   const best=Math.max(0,...results.map(w=>w[kind]?.score||0));
   for(const [index,week] of results.entries()){
    const score=week[kind]?.score;
    const b=button(null,()=>select(index));
    b.setAttribute('aria-label',[records[index].label,vs&&teamLabel(week.opponent)].filter(Boolean).join(' · '));
    const track=el('span','md-track'),fill=el('span');
    fill.style.width=(best&&score?100*score/best:0)+'%';track.append(fill);
    const caption=el('span','',weekDate(week.week,lang));
    const info=[vs&&teamLabel(week.opponent),partial(week)&&partialWeek[lang]].filter(Boolean);
    if(info.length)caption.append(el('small','',info.join(' · ')));
    b.append(caption,track,el('bdi','',format(score,lang)));
    bars.append(b);
   }
   function select(index){
    const chosen=results[index];
    state.week=chosen.week;
    const summary=scoreCard(chosen,kind,weekDate(chosen.week,lang),lang);
    if(partial(chosen))summary.querySelector('.md-value').append(el('small','md-muted',partialWeek[lang]));
    if(panel.firstChild)panel.firstChild.replaceWith(summary);
    else panel.append(summary);
    if(chart){
     // Keep the chart mounted across selections so keyboard focus stays put.
     if(!chart.root.isConnected)panel.append(chart.root);
     chart.setSelected(index);
    }
    for(const row of bars.children)row.setAttribute('aria-pressed',String(row===bars.children[index]));
    const row=bars.children[index];
    if(row.offsetTop<bars.scrollTop||row.offsetTop+row.offsetHeight>bars.scrollTop+bars.clientHeight)
     bars.scrollTop=row.offsetTop-(bars.clientHeight-row.offsetHeight)/2;
   }
   layout.append(panel,bars);content.append(layout);
   select(Math.max(0,results.findIndex(w=>w.week===state.week)));
   if(initial){revealScores(layout,'progress-'+kind);initial=false}
  }
  content.append(el('p','md-muted',c.recorded));
 }
 draw();
}
