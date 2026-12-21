import {arrive} from './content-flow.js?v=1';
import {insightCopy} from './passport-insights-copy.js';
import {announcementLabels} from './passport-announcements.js?v=board-1';
import {copy as performanceText} from './performance-copy.js';
import {sectionNames} from './member-sections.js';
import {posterLabels,memberPoster,posterText} from './night-express.mjs?v=swaps-1';
import {homeCopy} from './passport-home-copy.js?v=1';
import {mountOverview} from './member-overview.js';
import {t} from './intake-i18n.js?v=zh-1';
import {mountPassportAvatar} from './passport-summary.js?v=zh-1';
import {stormLabels,seatLabels} from './passport-storms.js?v=dashboard-1';

const copy={
 en:'Welcome back|Up next|Schedule|For you|All pairs|Weekly results|VS points|Donations|Events|Details|More|No score recorded|Train schedule',
 fr:'Bon retour|À venir|Horaires|Pour vous|Binômes|Résultats de la semaine|Points VS|Dons|Événements|Profil|Plus|Aucun score enregistré|Horaires des trains',
 es:'Hola|Próximo|Horario|Para ti|Parejas|Resultados semanales|Puntos VS|Donaciones|Eventos|Perfil|Más|Sin puntuación|Horario de trenes',
 pt:'Olá|A seguir|Horários|Para você|Duplas|Resultados semanais|Pontos VS|Doações|Eventos|Perfil|Mais|Sem pontuação|Horários dos trens',
 de:'Willkommen zurück|Demnächst|Fahrplan|Für dich|Alle Teams|Wochenergebnisse|VS-Punkte|Spenden|Events|Profil|Mehr|Kein Ergebnis|Zugfahrplan',
 id:'Selamat datang|Berikutnya|Jadwal|Untukmu|Pasangan|Hasil mingguan|Poin VS|Donasi|Acara|Profil|Lainnya|Belum ada skor|Jadwal kereta',
 vi:'Chào mừng trở lại|Sắp tới|Lịch tàu|Dành cho bạn|Các cặp|Kết quả tuần|Điểm VS|Quyên góp|Sự kiện|Hồ sơ|Thêm|Chưa có điểm|Lịch tàu',
 ko:'환영합니다|다음 열차|일정|나의 소식|전체 매칭|주간 결과|VS 점수|기부|이벤트|내 정보|더 보기|기록 없음|열차 일정',
 ar:'مرحبًا بعودتك|التالي|الجدول|لك|كل الثنائيات|نتائج الأسبوع|نقاط VS|التبرعات|الفعاليات|ملفي|المزيد|لا توجد نقاط مسجلة|جدول القطارات',
 'zh-CN':'欢迎回来|即将发车|时刻表|个人动态|全部配对|每周成绩|VS 积分|捐献|活动|资料|更多|暂无积分|列车时刻表',
 'zh-TW':'歡迎回來|即將發車|時刻表|個人動態|全部配對|每週成績|VS 積分|捐獻|活動|資料|更多|暫無積分|列車時刻表'
};
export const briefCopy=lang=>(copy[lang]||copy.en).split('|');

// The masthead uses fixed UTC−2. The Pacific publication rollover is separate.
export function nextTrain(weeks,now=new Date()){
 let next=null;
 for(const item of weeks||[]){
  const start=Date.parse(item.week+'T02:00Z');
  for(let day=0;day<7;day++)for(const slot of [0,1]){
   const at=start+(day*24+slot*6)*3600000;
   if(at>+now&&(!next||at<next.at))next={item,day,slot,at,minutes:Math.ceil((at-now)/60000)};
  }
 }
 return next;
}
export function personalScore(board,metric){
 const score=board?.personal?.[metric];
 return Number.isFinite(score?.score)&&score.score>0&&Number.isInteger(score.rank)&&score.rank>0?score:null;
}

// Team times use the server clock (UTC−2). Never infer enrollment from a name.
export function nextStorm(slots,now=new Date()){
 const stamp=new Date(+now-7200000).toISOString(),today=stamp.slice(0,10);
 const upcoming=(slots||[]).filter(s=>!s.finished&&['desert','canyon'].includes(s.mode)
  &&(s.date>today||s.date===today&&(!s.time||s.time>=stamp.slice(11,16))));
 return upcoming.sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'24:00').localeCompare(b.time||'24:00')||a.team.localeCompare(b.team))[0];
}

function el(tag,cls,text){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!=null)node.textContent=text;
 return node;
}
function action(cls,fn){
 const b=el('button',cls);
 b.type='button';b.onclick=fn;
 return b;
}
const icons={
 clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l3 2',
 flag:'M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0',
 gift:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C2 9 4-3 12 9c8-12 10 0 0 0',
 pair:'M8 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6M2 20v-2c0-6 12-6 12 0v2M16 4a3 3 0 0 1 0 6M17 14c3 0 5 2 5 4v2',
 cup:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5M8 21h8',
 menu:'M4 6h16M4 12h16M4 18h16',
 compass:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M16 8l-3 5-5 3 3-5z'
};
export function briefIcon(name){
 const icon=el('span','brief-icon');
 icon.setAttribute('aria-hidden','true');
 icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg>';
 return icon;
}
function jump(node){
 if(!node)return;
 node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:'start'});
}

export function mountBriefing(host,{profile,edit,community,performancePanel,selectBoard,showTrain,refresh,retryTrain}){
 const root=el('div','brief'),greeting=el('div','brief-greeting'),hello=el('div');
 const avatar=action('brief-avatar md-edit',edit),picture=mountPassportAvatar(avatar);
 const heading=el('div','brief-heading'),growth=action('',()=>navigate('journal'));
 heading.append(growth);greeting.append(avatar,hello,heading,community);
 const ticket=action('brief-ticket',()=>{}),info=el('div','brief-info'),weekly=el('div','brief-week');
 const assignments=el('section','nv-assignments'),lineups=action('nv-lineups',()=>selectBoard('storms',true));
 lineups.setAttribute('aria-controls','dashboard-storms');
 const header=el('div','nv-section-head'),label=el('h2');
 const schedule=action('nv-schedule',()=>showTrain(nextTrain(ticketState.schedules)));
 const shortcuts=el('div','nv-shortcuts');
 shortcuts.append(schedule,lineups);
 const today=el('div','nv-today'),row=el('div','nv-main-row'),side=el('div','nv-side');
 const bulletin=action('nv-announce brief-ticket',()=>{});
 bulletin.hidden=true;
 header.append(label);assignments.append(header,weekly,info,shortcuts);
 const summary=el('section','nv-pulse-host');
 root.classList.add('md');today.append(bulletin,ticket);row.append(summary,side);
 root.append(greeting,today,assignments,row);host.prepend(root);
 const overview=mountOverview({weekly,summary,side,greeting,profile,navigate,refresh,open:(...args)=>performancePanel.open(...args)});
 const tabs=document.querySelector('.view-tabs'),top=document.querySelector('.top');
 const tab=name=>tabs.querySelector('[data-view="'+name+'"]');
 const bar=el('nav','brief-nav'),menu=action('brief-menu',toggleMenu);
 menu.append(briefIcon('menu'));top.append(menu);host.append(bar);
 top.querySelector('.brand').prepend(briefIcon('compass'));
 const more=action('',toggleMenu);
 function menuState(open){
  document.body.classList.toggle('brief-open',open);
  for(const b of [more,menu])b.setAttribute('aria-expanded',String(open));
 }
 function toggleMenu(){
  const open=!document.body.classList.contains('brief-open');
  menuState(open);window.scrollTo(0,0);
  if(open)tab('home').focus({preventScroll:true});
  else menu.focus({preventScroll:true});
 }
 function navigate(name){
  menuState(false);tab(name).click();window.scrollTo(0,0);
  tab(name).focus({preventScroll:true});
 }
 const links=[
  [action('',()=>{menuState(false);window.scrollTo(0,0);avatar.focus({preventScroll:true})}),'home'],
  [action('',()=>navigate('weekly')),'weekly'],
  [action('',()=>navigate('performance')),'performance'],
  [action('',()=>navigate('trains')),'trains'],
  [more,null]
 ];
 links[0][0].setAttribute('aria-current','page');
 for(const [b,key] of links){
  b.dataset.destination=key||'menu';
  b.append(key?tab(key).querySelector('svg').cloneNode(true):briefIcon('menu'),el('span'));
  bar.append(b);
 }
 function greet(lang,date){
  const c=briefCopy(lang),h=homeCopy(lang),member=profile();
  label.textContent=c[3];lineups.textContent=stormLabels(lang)[0]+'  ›';schedule.textContent=c[12]+'  ›';
  const title=el('h2'),current=member?.current;
  title.append(el('bdi',null,member?.playerName));
  title.append(el('span',null,current?.profession?t(current.profession):'—'));
  const dateText=new Intl.DateTimeFormat(lang,{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00Z'));
  hello.replaceChildren(el('small',null,'NvSP   /   1616   ·   '+dateText),title);
  avatar.title=h[5];avatar.setAttribute('aria-label',h[5]);picture.paint(member?.playerName,member?.avatarUrl);
  menu.setAttribute('aria-label',c[10]);
  const sections=sectionNames(lang);
  [h[0],sections.weekly,sections.performance,sections.trains,c[10]].forEach((label,i)=>links[i][0].lastChild.textContent=label);

 }
 // Focus and visibility events can arrive together. The home controller
 // replaces snapshots only on change, so comparisons stay local to this view.
 const usingTicket=()=>!ticket.hidden&&(ticket.matches(':focus,:active')||
  (matchMedia('(hover:hover)').matches&&ticket.matches(':hover')));
 let ticketState={},pendingSeason=false,waitingForNews=true,pendingDeparture;
 function departure(lang,schedules){
  const waiting=waitingForNews||schedules===null;
  if(ticketState.waiting&&!waiting&&usingTicket()){
   ticketState.schedules=schedules;
   pendingDeparture=[lang,schedules];return;
  }
  pendingDeparture=null;
  const c=briefCopy(lang),p=posterLabels(lang),next=waiting?null:nextTrain(schedules);
  if(ticketState.lang===lang&&ticketState.waiting===waiting&&ticketState.schedules===schedules&&ticketState.at===next?.at&&ticketState.minutes===next?.minutes)return;
  if(waiting&&ticketState.waiting&&ticketState.lang===lang){
   ticketState.schedules=schedules;return;
  }
  ticketState={lang,schedules,waiting,at:next?.at,minutes:next?.minutes};
  const text=el('span','ticket-copy'),kicker=el('span','ticket-next');

  let duration='',title=c[12],subtitle=waiting?'':schedules===false?p[9]:schedules.length?p[6]:p[8],name='';
  if(waiting){
   kicker.textContent='NvSP  ·  1616';
   title='';text.classList.add('ticket-pending');
  }
  if(next){
   const {day,slot,item,minutes}=next;
   const {head,rows}=posterText(memberPoster(item.week,item.rows,lang));
   const unit=minutes<60?'minute':'hour';
   duration=new Intl.NumberFormat(lang,{style:'unit',unit,unitDisplay:'short',maximumFractionDigits:1}).format(unit==='minute'?minutes:minutes/60);
   kicker.append(briefIcon('clock'),rows[day][slot*2][3]||head[slot*2]);
   title=slot?'06:00':'00:00';name=rows[day][slot*2][0];
   subtitle=head[1];
   text.classList.add('scheduled');
   if(minutes>=1440)subtitle+=' · '+new Intl.DateTimeFormat(lang,{weekday:'short',day:'numeric',month:'short',timeZone:'Etc/GMT+2'}).format(next.at);
  }
  const detail=el('span','ticket-detail',subtitle);
  if(name)detail.append(' · ',performanceText(lang)[19]+' ',el('bdi',null,name));
  const at=el('strong',null,title);
  if(next)at.append(el('span','ticket-in',c[1]+' · '+duration));
  text.append(kicker,at,detail,el('span','ticket-link',waiting?c[12]:schedules===false?p[9]:c[2]));
  const arrow=el('i','nv-pulse');arrow.setAttribute('aria-hidden','true');
  text.lastChild.append(arrow);
  const scene=el('span','ticket-scene');scene.setAttribute('aria-hidden','true');
  scene.append(el('span','ticket-engine'));
  ticket.replaceChildren(scene,text);
  if(waiting){
   ticket.onclick=()=>showTrain(nextTrain(ticketState.schedules));
   return;
  }
  if(schedules)arrive('departure',at,detail);
  ticket.onclick=schedules===false?retryTrain:()=>showTrain(next);
  pendingSeason=!next&&Array.isArray(schedules)&&usingTicket();
  if(!next&&Array.isArray(schedules)&&!pendingSeason){
   const season=document.querySelector('.season-prep');
   kicker.textContent='NvSP  ·  1616';
   at.textContent=season.textContent;
   detail.remove();text.lastChild.firstChild.textContent=c[9];
   ticket.onclick=()=>season.click();
  }
 }
 // A late notice must not swap the action under a finger, pointer or keyboard focus.
 let pendingNews,shownPost,shownLang;
 function releaseTicket(){
  if(usingTicket())return;
  if(pendingSeason){
   const {lang,schedules}=ticketState;
   ticketState={};departure(lang,schedules);
  }
  if(pendingNews)news(...pendingNews);
  if(pendingDeparture)departure(...pendingDeparture);
 }
 ticket.addEventListener('pointerleave',releaseTicket);
 ticket.addEventListener('blur',releaseTicket);
 function news(lang,post,open,pending){
  pendingNews=null;
  if(post&&usingTicket()){
   pendingNews=[lang,post,open,pending];return;
  }
  if(post&&post===shownPost&&lang===shownLang)return;
  waitingForNews=pending;
  shownPost=post;shownLang=lang;
  bulletin.hidden=!post;ticket.hidden=!!post;
  bulletin.replaceChildren();
  if(!post){
   if(ticketState.lang)departure(lang,ticketState.schedules);
   return;
  }
  const a=announcementLabels(lang),c=insightCopy(lang);
  const scene=el('span','ticket-scene'),text=el('span','ticket-copy'),kicker=el('span','ticket-next');
  const marker=post.priority?a[post.priority]:post.pinned;
  if(marker)kicker.append(el('b','',marker));
  kicker.append(a[0]);
  if(post.date)kicker.append(el('time','',new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',timeZone:'Etc/GMT+2'}).format(new Date(post.date))));
  const clip=(s,n)=>{
   const chars=Array.from((s||'').replace(/\s+/g,' ').trim());
   return chars.length<=n?chars.join(''):chars.slice(0,n-1).join('')+'…';
  };
  const title=el('strong','',clip(post.title,110));title.dir='auto';
  const sub=el('span','ticket-detail',clip(post.body||post.name,125));
  sub.dir='auto';text.append(kicker,title);
  if(sub.textContent)text.append(sub);
  const link=el('span','ticket-link',c.read);link.append(el('i','nv-pulse'));text.append(link);
  bulletin.dataset.priority=post.priority||0;bulletin.append(scene,text);bulletin.onclick=open;
  arrive('headline',title,sub);
 }
 function results(lang,board,selected,staleAt){
  growth.textContent=homeCopy(lang)[2]+' ↗';
  overview(lang,board,briefCopy(lang),selected,staleAt);
 }
 return {greet,departure,news,results,menuState};
}
