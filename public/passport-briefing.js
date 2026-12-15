import {posterLabels,memberPoster,posterText} from './night-express.mjs?v=swaps-1';
import {homeCopy} from './passport-home-copy.js?v=1';
import {placed} from './passport-meteorite.js?v=1';
import {t} from './intake-i18n.js?v=zh-1';
import {mountPassportAvatar} from './passport-summary.js?v=zh-1';
import {stormLabels,seatLabels} from './passport-storms.js?v=weekly-1';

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

export function mountBriefing(host,{profile,edit,community,performancePanel,selectBoard,showTrain,refresh}){
 const root=el('div','brief'),greeting=el('div','brief-greeting'),hello=el('div');
 const avatar=action('brief-avatar',edit),picture=mountPassportAvatar(avatar);
 const heading=el('div','brief-heading'),growth=action('',()=>navigate('journal'));
 heading.append(growth);greeting.append(avatar,hello,heading,community);
 const ticket=action('brief-ticket',()=>{}),info=el('div','brief-info'),weekly=el('div','brief-week');
 const sidebar=el('div','brief-side'),event=action('brief-event',()=>{});
 sidebar.append(info,event);
 root.append(greeting,ticket,weekly);host.prepend(root,sidebar);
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
  [action('',()=>navigate('performance')),'performance'],
  [action('',()=>navigate('journal')),'journal'],
  [action('',()=>navigate('details')),'details'],
  [more,null]
 ];
 links[0][0].setAttribute('aria-current','page');
 for(const [b,key] of links){
  b.append(key?tab(key).querySelector('svg').cloneNode(true):briefIcon('menu'),el('span'));
  bar.append(b);
 }
 function greet(lang,date){
  const c=briefCopy(lang),h=homeCopy(lang),member=profile();
  const title=el('h2'),current=member?.current;
  title.append(el('bdi',null,member?.playerName));
  if(current?.profession)title.append(el('span',null,t(current.profession)));
  const dateText=new Intl.DateTimeFormat(lang,{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00Z'));
  const meta=[dateText];
  if(current?.hqLevel)meta.push('HQ '+Number(current.hqLevel).toLocaleString(lang));
  if(current?.totalHeroPower)meta.push('THP '+Number(current.totalHeroPower).toLocaleString(lang,{notation:'compact',maximumFractionDigits:1}));
  hello.replaceChildren(title,el('small',null,meta.join(' · ')));
  avatar.setAttribute('aria-label',h[5]);picture.paint(member?.playerName,member?.avatarUrl);
  menu.setAttribute('aria-label',c[10]);
  [h[0],c[8],h[2],c[9],c[10]].forEach((label,i)=>links[i][0].lastChild.textContent=label);

 }
 // Focus and visibility events can arrive together. The home controller
 // replaces snapshots only on change, so comparisons stay local to this view.
 let ticketState={},eventState={};
 function departure(lang,schedules){
  const c=briefCopy(lang),p=posterLabels(lang),next=nextTrain(schedules);
  if(ticketState.lang===lang&&ticketState.schedules===schedules&&ticketState.at===next?.at&&ticketState.minutes===next?.minutes)return;
  ticketState={lang,schedules,at:next?.at,minutes:next?.minutes};
  const text=el('span','ticket-copy'),kicker=el('span','ticket-next');

  let title=c[12],subtitle=schedules===null?'…':schedules===false?p[9]:schedules.length?p[6]:p[8],name='';
  if(next){
   const {day,slot,item,minutes}=next;
   const {head,rows}=posterText(memberPoster(item.week,item.rows,lang));
   const unit=minutes<60?'minute':'hour';
   const duration=new Intl.NumberFormat(lang,{style:'unit',unit,unitDisplay:'short',maximumFractionDigits:1}).format(unit==='minute'?minutes:minutes/60);
   kicker.append(briefIcon('clock'),c[1]+' · '+duration);
   title=rows[day][slot*2][3]||head[slot*2];name=rows[day][slot*2][0];
   subtitle=(slot?'06:00':'00:00')+' · '+head[1];
   if(minutes>=1440)subtitle+=' · '+new Intl.DateTimeFormat(lang,{weekday:'short',day:'numeric',month:'short',timeZone:'Etc/GMT+2'}).format(next.at);
  }
  const detail=el('span','ticket-detail',subtitle);
  if(name)detail.append(' · ',el('bdi',null,name));
  text.append(kicker,el('strong',null,title),detail,el('span','ticket-link',schedules===false?p[9]:c[2]+' ›'));
  const scene=el('span','ticket-scene');scene.setAttribute('aria-hidden','true');
  scene.append(el('span','ticket-engine'));
  ticket.replaceChildren(scene,text);
  ticket.onclick=schedules===false?refresh:()=>showTrain(next);
 }
 function upcoming(lang,board){
  const s=stormLabels(lang),slot=nextStorm(board?.storms);
  if(eventState.lang===lang&&eventState.board===board&&eventState.slot===slot)return;
  eventState={lang,board,slot};
  const copy=el('span','event-copy'),art=el('span','event-art');
  event.dataset.mode=slot?.mode||'pending';
  if(slot){
   const date=new Intl.DateTimeFormat(lang,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(slot.date+'T00:00Z'));
   copy.append(el('strong',null,s[slot.mode==='desert'?2:1]),el('small',null,date),
    el('span',null,[s[3]+' '+slot.team,slot.time||s[8],slot.provisional?seatLabels(lang)[3]:''].filter(Boolean).join(' · ')));
  }else copy.append(el('strong',null,briefCopy(lang)[8]),el('span',null,board===false?posterLabels(lang)[9]:board?s[7]:'…'));
  if(board)copy.append(el('span','event-link',s[0]+' ›'));
  event.replaceChildren(art,copy);
  event.onclick=board===false?refresh:()=>selectBoard('storms',true);
 }
 function results(lang,board){
  upcoming(lang,board);
  const c=briefCopy(lang),h=homeCopy(lang),p=posterLabels(lang);
  const mine=placed(board?.meteoriteStandings||[]).at(-1);
  const meteor=action('brief-meteor',()=>{
   if(board===false)return refresh();
   selectBoard('meteor',true);
   if(mine)host.querySelector('.meteor-personal button:last-child')?.click();
  });
  const meteorLabel=el('span');meteorLabel.append(briefIcon('cup'),p[0]);
  const published=board?.meteoriteStandings?.length||board?.meteorite?.length;
  meteor.append(meteorLabel,el('bdi',null,mine?.score||'—'));
  const result=el('small');
  if(mine)result.append(el('bdi','brief-rank','#'+mine.rank.toLocaleString(lang)),' '+p[1]+' '+mine.round.toLocaleString(lang));
  else result.textContent=board===false?p[9]:!board?'…':published?h[11]:h[10];
  meteor.append(result);
  growth.textContent=h[2]+' ↗';
  const tiles=el('div','brief-tiles');
  tiles.setAttribute('role','group');tiles.setAttribute('aria-label',c[5]);
  for(const [metric,icon,title] of [['vs','flag',c[6]],['donations','gift',c[7]]]){
   const row=personalScore(board,metric);
   const b=action('',()=>{
    if(board===false)return refresh();
    if(performancePanel)return performancePanel.open(metric,'week');
    selectBoard('weekly',false,metric);
    jump(host.querySelector('[data-metric="'+metric+'"]'));
   });
   const name=el('span');
   if(metric==='vs'){
    const badge=el('img','duel-badge');
    badge.src='./assets/frontier/alliance-duel-vs.svg';
    badge.alt='';
    badge.width=badge.height=38;
    name.append(badge);
   }else{
    const badge=el('img','duel-badge');badge.alt='';badge.width=badge.height=38;
    badge.src='https://join1616.com/S5bg/assets/events/alliance-donations-small.webp';name.append(badge);
   }
   name.append(title);
   const score=row?row.score.toLocaleString(lang,metric==='vs'?{notation:'compact',maximumFractionDigits:2}:{}):'—';
   const detail=el('small');
   if(row)detail.append(el('bdi','brief-rank','#'+row.rank.toLocaleString(lang)),' NvSP');
   else detail.textContent=board===false?p[9]:!board?'…':board.personal&&board[metric].length?c[11]:h[10];
   b.append(name,el('bdi',null,score),detail);
   if(row)b.title=row.score.toLocaleString(lang);
   tiles.append(b);
  }
  tiles.append(meteor);weekly.replaceChildren(tiles);
 }
 return {greet,departure,results,upcoming,menuState};
}
