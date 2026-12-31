import {getMemberSession} from './member-session.js?v=manual-20261023';
import {overviewSearch} from './member-overview.js';
import {briefCopy} from './passport-briefing.js?v=dashboard-1';
import {el,button} from './member-ui.js';

const labels={pl:["Podsumowanie dnia","Ulubione","Statystyki gracza"],

 en:['Daily brief','Favourites','Player stats'],
 fr:['Point du jour','Favoris','Statistiques du joueur'],
 es:['Resumen del día','Favoritos','Estadísticas del jugador'],
 pt:['Resumo do dia','Favoritos','Estatísticas do jogador'],
 de:['Tagesbrief','Favoriten','Spielerwerte'],
 id:['Ringkasan hari ini','Favorit','Statistik pemain'],
 vi:['Bản tin hôm nay','Yêu thích','Chỉ số người chơi'],
 ko:['오늘의 소식','즐겨찾기','플레이어 통계'],
 ar:['موجز اليوم','المفضلة','إحصائيات اللاعب'],
 'zh-CN':['今日简报','收藏','玩家数据'],
 'zh-TW':['今日簡報','收藏','玩家數據']
};

export function mountShell(performance){
 const nav=document.querySelector('.view-tabs');
 const brand=el('a','nv-brand'),mark=el('img');
 mark.alt='';mark.src='./assets/login/nova-mark.webp';mark.width=45;mark.height=45;
 brand.href='./';brand.append(mark,el('span','','NOVA'));
 brand.lastChild.append(el('small','','SAPPHIRE'));
 brand.onclick=e=>{e.preventDefault();nav.querySelector('[data-view=home]').click()};
 nav.prepend(brand);
 const group=el('div','nv-favourites');
 const editor=el('details','nv-fav-editor'),heading=el('summary');
 const key=getMemberSession()?.accountId;
 const store=key&&'nova-favourites-v1:'+key;
 const defaults=['vs','donations'];
 const options=new Set(overviewSearch('en').map(row=>row.target));
 let tools=[...defaults];
 try{
  const saved=store&&JSON.parse(localStorage.getItem(store));
  if(Array.isArray(saved)&&saved.length===2&&new Set(saved).size===2&&saved.every(v=>options.has(v)))tools=saved;
 }catch{}
 const favs=defaults.map((_,i)=>button('',()=>{
  editor.open=false;
  performance.open(tools[i],defaults.includes(tools[i])?'week':undefined);
 }));
 const fields=defaults.map((_,i)=>{
  const field=el('select');
  field.onchange=()=>{
   if(tools[1-i]===field.value)tools[1-i]=tools[i];
   tools[i]=field.value;
   try{if(store)localStorage.setItem(store,JSON.stringify(tools))}catch{}
   updateTools();
  };
  return field;
 });
 function updateTools(){
  fields.forEach((field,i)=>{
   field.value=favs[i].dataset.shortcut=tools[i];
   favs[i].textContent=field.selectedOptions[0]?.textContent;
  });
 }
 editor.append(heading,...fields);
 editor.onkeydown=e=>{
  if(e.key==='Escape'&&editor.open){e.stopPropagation();editor.open=false;heading.focus()}
 };
 group.append(editor,...favs,nav.querySelector('.season-prep'));
 nav.append(group);
 const profile=document.querySelector('.md-profile'),stats=profile.querySelector('.md-stats');
 const title=el('h1','nv-title'),fold=button('',()=>toggle(!stats.hidden),'nv-fold');
 profile.prepend(title);
 stats.id='nv-stats';fold.setAttribute('aria-controls',stats.id);
 profile.querySelector('.brief-greeting').append(fold);
 const toggle=closed=>{
  stats.hidden=closed;fold.setAttribute('aria-expanded',String(!closed));
 };
 toggle(true);
 const menu=document.querySelector('.brief-menu');
 nav.id='nv-nav';menu.setAttribute('aria-controls',nav.id);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('brief-open')&&!document.querySelector('dialog[open]')){
   menu.click();
  }
 });
 return lang=>{
  const [brief,shortcuts,player]=labels[lang]||labels.en;
  title.textContent=brief;
  heading.textContent=shortcuts;
  fold.textContent=player;
  const copy=briefCopy(lang);
  const items=overviewSearch(lang);
  fields.forEach((field,i)=>{
   field.setAttribute('aria-label',shortcuts+' '+(i+1).toLocaleString(lang));
   field.replaceChildren(...items.map(({target,title})=>{
    const label=defaults.includes(target)?copy[defaults.indexOf(target)+6]:title;
    return new Option(label,target);
   }));
  });
  updateTools();
 };
}
