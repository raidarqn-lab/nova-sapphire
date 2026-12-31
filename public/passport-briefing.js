import {departureTimes} from './train-times.js';
import {trainStart} from './train-calendar.js';
import {arrive} from './content-flow.js?v=1';
import {insightCopy} from './passport-insights-copy.js';
import {announcementLabels,announcementScrollHelp} from './passport-announcements.js?v=board-1';
import {copy as performanceText} from './performance-copy.js';
import {sectionNames} from './member-sections.js';
import {posterLabels,memberPoster,posterText} from './night-express.mjs?v=swaps-1';
import {homeCopy} from './passport-home-copy.js?v=1';
import {mountOverview} from './member-overview.js';
import {t} from './intake-i18n.js?v=zh-1';
import {icon} from './member-ui.js';
import {readLabels} from './brief-status.js';
import {mountPassportAvatar,avatarInitials} from './passport-summary.js?v=zh-1';
import {stormLabels} from './passport-storms.js?v=dashboard-1';

const copy={pl:"Witaj ponownie|Wkrótce|Harmonogram|Dla Ciebie|Wszystkie pary|Wyniki tygodnia|Punkty VS|Darowizny|Wydarzenia|Szczegóły|Więcej|Brak wyniku|Rozkład jazdy",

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

// The masthead uses fixed UTC−2. Train labels precede departure by one day.
export function nextTrain(weeks,now=new Date()){
 let next=null;
 for(const item of weeks||[]){
  const start=trainStart(item.week);
  const times=departureTimes(item.rows);
  for(let day=0;day<7;day++)for(const slot of [0,1]){
   const [hour,minute]=times[day*2+slot].split(':').map(Number);
   const at=start+((day*24+hour)*60+minute)*60000;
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

// Keep the visible pair when one source arrives later. Once someone starts
// reading, append late arrivals after the entire sequence.
export function briefMessages(notices,chat,previous,reading){
 const posts=new Map();
 const [first,second]=previous.keys();
 const sources=first?.startsWith('chat:')?[chat,notices]:[notices,chat];
 const keyOf=post=>post.id!=null?'portal:'+post.id:'chat:'+post.ref;
 const lead=sources[0];
 if(second&&lead.length>1&&keyOf(lead[0])===first&&keyOf(lead[1])===second){
  posts.set(first,lead[0]);posts.set(second,lead[1]);
 }
 for(let i=0;i<Math.max(notices.length,chat.length);i++){
  for(const source of sources){
   const post=source[i];
   if(!post)continue;
   const key=keyOf(post);
   if(!posts.has(key))posts.set(key,post);
  }
 }
 if(!reading)return posts;
 const stable=new Map();
 for(const key of previous.keys())if(posts.has(key))stable.set(key,posts.get(key));
 for(const [key,post] of posts)stable.set(key,post);
 return stable;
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
 const inbox=el('section','nv-news'),messages=el('div','nv-messages');
 const subject=action('nv-news-title',()=>navigate('announcements'));
 const inboxLabel=el('h2'),count=el('span','nv-news-count');
 inboxLabel.id='nv-news-label';
 messages.setAttribute('aria-labelledby',inboxLabel.id);
 subject.append(inboxLabel,count,icon('arrow'));
 inbox.append(subject,messages);
 header.append(label);assignments.append(header,weekly,info,shortcuts);
 const summary=el('section','nv-pulse-host');
 root.classList.add('md');today.append(ticket);side.append(assignments);row.append(summary,side);
 root.append(greeting,today,inbox,row);host.prepend(root);
 const overview=mountOverview({weekly,summary,side,greeting,profile,refresh,open:(...args)=>performancePanel.open(...args)});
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
 // Train schedules and announcements are independent, including first paint.
 let ticketState={};
 function departure(lang,schedules){
  const waiting=schedules===null,next=waiting?null:nextTrain(schedules);
  if(ticketState.lang===lang&&ticketState.schedules===schedules&&ticketState.at===next?.at&&ticketState.minutes===next?.minutes)return;
  ticketState={lang,schedules,at:next?.at,minutes:next?.minutes};
  const c=briefCopy(lang),p=posterLabels(lang);
  const text=el('span','ticket-copy'),kicker=el('span','ticket-next');
  const title=el('strong'),detail=el('span','ticket-detail');
  const link=el('span','ticket-link',schedules===false?p[9]:c[12]);
  const arrow=el('i','nv-pulse');arrow.setAttribute('aria-hidden','true');
  link.append(arrow);
  if(next){
   const {day,slot,item,minutes}=next;
   const {head,rows,times}=posterText(memberPoster(item.week,item.rows,lang));
   const cell=rows[day][slot*2],unit=minutes<60?'minute':'hour';
   const duration=new Intl.NumberFormat(lang,{style:'unit',unit,unitDisplay:'short',maximumFractionDigits:1}).format(unit==='minute'?minutes:minutes/60);
   kicker.append(briefIcon('clock'),cell[3]||head[slot*2]);
   title.append(el('bdi',null,times[day*2+slot]),el('span','ticket-in',c[1]+' · '+duration));
   detail.append(performanceText(lang)[19]+' ',el('bdi',null,cell[0]));
   const when=minutes>=1440?new Intl.DateTimeFormat(lang,{weekday:'short',day:'numeric',month:'short',timeZone:'Etc/GMT+2'}).format(next.at)+' · ':'';
   title.firstChild.title=when+head[1];
   detail.append(el('small','ticket-zone',when+head[1]));
   text.classList.add('scheduled');
  }else{
   kicker.textContent='NvSP  ·  1616';
   if(waiting)text.classList.add('ticket-pending');
   else title.textContent=schedules===false?c[12]:schedules.length?p[6]:p[8];
  }
  text.append(kicker,title,detail,link);
  const scene=el('span','ticket-scene');scene.setAttribute('aria-hidden','true');
  ticket.replaceChildren(scene,text);
  ticket.onclick=schedules===false?retryTrain:()=>showTrain(nextTrain(ticketState.schedules));
  if(schedules)arrive('departure',title,detail);
 }
 let messageButtons=new Map(),reading=false;
 // One tab stop for the list. Arrow keys follow the same order as a swipe.
 messages.addEventListener('focusin',event=>{
  if(!event.target.matches('button'))return;
  reading=true;
  for(const item of messageButtons.values())item.tabIndex=item===event.target?0:-1;
 });
 messages.onscroll=()=>{reading=messages.scrollTop>0};
 messages.onpointerdown=()=>{reading=true};
 messages.onkeydown=event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const item=event.target;
  const next={ArrowDown:item.nextElementSibling,ArrowUp:item.previousElementSibling,
   Home:messages.firstElementChild,End:messages.lastElementChild}[event.key];
  if(next){event.preventDefault();next.focus()}
 };
 function news(lang,notices,chat,pending,failed,open){
  const a=announcementLabels(lang);
  const posts=briefMessages(notices,chat,messageButtons,reading||messages.matches(':hover,:focus-within'));
  inboxLabel.textContent=a[0];
  count.hidden=posts.size<=2;
  count.textContent=posts.size.toLocaleString(lang);
  messages.setAttribute('role',posts.size?'toolbar':'region');
  if(posts.size>1)messages.setAttribute('aria-description',announcementScrollHelp(lang));
  else messages.removeAttribute('aria-description');
  if(posts.size)messages.setAttribute('aria-orientation','vertical');
  else messages.removeAttribute('aria-orientation');
  messages.setAttribute('aria-busy',String(pending&&!posts.size));
  messages.toggleAttribute('data-single',!pending&&posts.size===1);
  for(const [key,b] of messageButtons)if(!posts.has(key)){
   if(b===document.activeElement)subject.focus({preventScroll:true});
   b.remove();
  }
  const buttons=new Map();
  const date=new Intl.DateTimeFormat(lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Etc/GMT+2'});
  for(const [key,post] of posts){
   const item=messageButtons.get(key)||action('nv-announce');
   const next=messages.children[buttons.size];
   if(next!==item)messages.insertBefore(item,next||null);
   buttons.set(key,item);
   item.onclick=()=>open(post);
   const marker=post.priority?a[post.priority]:post.pinned;
   const sender=post.name||'NvSP';
   const stamp=new Date(post.date);
   const face=el('span','nv-sender',post.name?avatarInitials(sender):'');
   if(!post.name)face.append(briefIcon('flag'));
   face.setAttribute('aria-hidden','true');
   const bubble=el('span','nv-bubble'),byline=el('span','nv-byline');
   byline.append(el('bdi',null,sender));
   if(marker)byline.append(el('b',null,marker));
   if(post.date&&Number.isFinite(+stamp)){
    const time=el('time',null,date.format(stamp));
    time.dateTime=stamp.toISOString();byline.append(time);
   }
   const snippet=el('span','nv-snippet');
   snippet.dir='auto';
   const lead=el(post.body?'strong':'span',null,post.title.trim());
   snippet.append(lead);
   if(post.body)snippet.append(' · '+post.body.trim());
   bubble.append(byline,snippet);
   item.replaceChildren(face,bubble);
   item.dataset.priority=post.priority||0;
   item.title=insightCopy(lang).read;
   arrive(post.id!=null?'headline-portal':'headline-chat',snippet);
  }
  messageButtons=buttons;
  let status=messages.querySelector('.nv-news-state');
  if(posts.size){
   status?.remove();
   const active=messages.querySelector('button[tabindex="0"]')||messages.firstElementChild;
   for(const button of buttons.values())button.tabIndex=button===active?0:-1;
   return;
  }
  reading=false;
  if(!status){
   status=el('span','nv-news-state');status.setAttribute('role','status');messages.append(status);
  }
  status.textContent=pending?readLabels(lang)[1]:failed?a[4]:a[3];
 }
 function results(lang,board,selected,staleAt){
  growth.textContent=homeCopy(lang)[2]+' ↗';
  overview(lang,board,selected,staleAt);
 }
 return {greet,departure,news,results,menuState};
}
