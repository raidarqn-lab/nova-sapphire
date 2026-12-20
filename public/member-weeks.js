import {eventLabels} from './member-events-copy.js';
import {dashboardCopy,partialWeek} from './member-copy-dashboard.js';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {el,button,icon,viewSwitch,dataTable,percent,format} from './member-ui.js';
import {filterWeeks,teamLabel,weekList,weekDate,shareOf} from './member-week-model.js';

export function scoreCard(week,kind,title,lang,open){
 const c=dashboardCopy(lang),p=copy(lang),row=week[kind]||{},vs=kind==='vs';
 const opponent=week.opponent,share=shareOf(row);
 const item=open?button(null,open):el('div');
 item.className='md-score md-score-'+kind;
 const label=el('span','md-score-label'),img=el('img','duel-badge');
 img.src='./assets/frontier/'+(vs?'alliance-duel-vs.svg':'events/alliance-donations-small.webp');
 img.alt='';label.append(img,title);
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
 toolbar.append(el('h3','',c.history),query,
  combo('weekOrder',t[0],[['newest',c.newest],['oldest',c.oldest],['score',t[2]],['rank',rank]]),
  combo('weekRange',p[17],[[0,p[17]],...[7,30,90,365].map(n=>[n,n+' '+p[18]])]),viewSwitch(lang,state,draw));
 host.append(toolbar,content);
 const columns=[c.week,p[13],rank,'NvSP',c.players,c.share,...(vs?[c.opponent,c.opponent+' · '+p[42],c.opponent+' · '+c.players]:[]),t[9]];
 function draw(){
  const results=filterWeeks(weeks,kind,{query:state.weekQuery,order:state.weekOrder,days:Number(state.weekRange),today:data.today,lang});
  const values=results.map(w=>{
   const row=w[kind]||{};
   return [w.week,row.score,row.rank,row.total,row.count,percent(shareOf(row),lang),
    ...(vs?[teamLabel(w.opponent)||'—',w.opponent?.total,w.opponent?.count]:[]),
    row.partial||vs&&w.opponent?.partial?partialWeek[lang]:'—'];
  });
  content.replaceChildren();
  if(!results.length){content.append(el('p','md-muted',p[16]));return}
  if(state.view==='table'){
   content.append(dataTable(columns,values,lang));
  }else{
   const chosen=results.find(w=>w.week===state.week)||results[0];
   const layout=el('div','md-chart-layout'),summary=scoreCard(chosen,kind,weekDate(chosen.week,lang),lang);
   const bars=el('div','md-bars');
   const best=Math.max(0,...results.map(w=>w[kind]?.score||0));
   for(const week of results){
    const score=week[kind]?.score;
    const b=button(null,()=>{
     const position=bars.scrollTop;
     state.week=week.week;draw();
     content.querySelector('.md-bars').scrollTop=position;
     content.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    });
    b.setAttribute('aria-pressed',String(week===chosen));
    const track=el('span','md-track'),fill=el('span');
    fill.style.width=(best&&score?100*score/best:0)+'%';track.append(fill);
    b.append(el('span','',weekDate(week.week,lang)),track,el('bdi','',format(score,lang)));
    bars.append(b);
   }
   if(chosen[kind]?.partial||vs&&chosen.opponent?.partial)summary.append(el('small','md-muted',partialWeek[lang]));
   layout.append(summary,bars);content.append(layout);
  }
  content.append(el('p','md-muted',c.recorded));
 }
 draw();
}
