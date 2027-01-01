import {arrive} from './content-flow.js?v=1';
import {checked,denied,memberRead,transient} from './passport-reads.js';
import {updateNotice} from './brief-status.js';
import {searchCopy} from './passport-search.js';
import {announcementLabels} from './passport-announcements.js?v=board-1';
import {avatarInitials} from './passport-summary.js?v=zh-1';
import {getMemberToken,memberFetch} from './member-session.js?v=manual-20261023';
import {bountyConnection} from './nova-bounty-config.js';

const words={pl:"Przygotowania do sezonu 5|Ogłoszenia o sojuszu|Wszystkie wiadomości|Przypięte|Wszystkie etykiety|Kopiuj|Kopiowane|Starsze wiadomości|Pokaż mniej|Czytaj więcej|Nie ma tu jeszcze wiadomości.|Spróbuj ponownie|Zdjęcia niedostępne|Edytowany|Członek sojuszu",

 en:'Season 5 prep|Alliance announcements|All messages|Pinned|All labels|Copy|Copied|Older messages|Show less|Read more|No messages here yet|Try again|Photos unavailable|Edited|Alliance member',
 es:'Preparación T5|Anuncios de la alianza|Todos|Fijados|Todas las etiquetas|Copiar|Copiado|Mensajes anteriores|Ver menos|Leer más|Aún no hay mensajes|Reintentar|Fotos no disponibles|Editado|Miembro de la alianza',
 fr:'Préparation S5|Annonces de l’alliance|Tous|Épinglés|Toutes les étiquettes|Copier|Copié|Messages précédents|Réduire|Lire la suite|Aucun message|Réessayer|Photos indisponibles|Modifié|Membre de l’alliance',
 pt:'Preparação T5|Avisos da aliança|Todos|Fixados|Todos os marcadores|Copiar|Copiado|Mensagens antigas|Ver menos|Ler mais|Ainda não há mensagens|Tentar novamente|Fotos indisponíveis|Editado|Membro da aliança',
 de:'Saison 5 vorbereiten|Allianzankündigungen|Alle|Angeheftet|Alle Labels|Kopieren|Kopiert|Ältere Nachrichten|Weniger|Weiterlesen|Noch keine Nachrichten|Erneut versuchen|Fotos nicht verfügbar|Bearbeitet|Allianzmitglied',
 ar:'الاستعداد للموسم 5|إعلانات التحالف|الكل|المثبتة|كل التصنيفات|نسخ|تم النسخ|رسائل أقدم|عرض أقل|قراءة المزيد|لا توجد رسائل بعد|إعادة المحاولة|الصور غير متاحة|معدّلة|عضو التحالف',
 ko:'시즌 5 준비|연맹 공지|전체|고정|모든 라벨|복사|복사됨|이전 메시지|간략히|더 읽기|아직 메시지가 없습니다|다시 시도|사진을 사용할 수 없습니다|수정됨|연맹원',
 id:'Persiapan Musim 5|Pengumuman aliansi|Semua|Disematkan|Semua label|Salin|Disalin|Pesan lama|Tampilkan lebih sedikit|Baca lagi|Belum ada pesan|Coba lagi|Foto tidak tersedia|Diedit|Anggota aliansi',
 vi:'Chuẩn bị Mùa 5|Thông báo liên minh|Tất cả|Đã ghim|Tất cả nhãn|Sao chép|Đã chép|Tin cũ hơn|Thu gọn|Đọc thêm|Chưa có tin nhắn|Thử lại|Ảnh không có sẵn|Đã sửa|Thành viên liên minh',
 'zh-CN':'第5赛季备战|联盟公告|全部|置顶|所有标签|复制|已复制|更早的消息|收起|展开|暂无消息|重试|照片暂不可用|已编辑|联盟成员',
 'zh-TW':'第5賽季備戰|聯盟公告|全部|置頂|所有標籤|複製|已複製|更早的訊息|收起|展開|暫無訊息|重試|相片暫時無法使用|已編輯|聯盟成員'
};
const searchLabels={pl:"Wyszukaj wiadomości wczytane",

 en:'Search loaded messages',fr:'Chercher dans les messages chargés',es:'Buscar en mensajes cargados',
 pt:'Buscar nas mensagens carregadas',de:'Geladene Nachrichten suchen',id:'Cari di pesan yang dimuat',
 vi:'Tìm trong tin nhắn đã tải',ar:'بحث في الرسائل المحمّلة',ko:'불러온 메시지 검색',
 'zh-CN':'搜索已加载的消息','zh-TW':'搜尋已載入的訊息'
};
const membership={pl:"Zaloguj się z aktywnym członkiem NvSP lub kontem kierownictwa, aby przeczytać ogłoszenia.",

 en:'Sign in with an active NvSP member or leadership account to read announcements.',
 es:'Inicia sesión con una cuenta activa de miembro o líder de NvSP para ver los anuncios.',
 fr:'Connectez-vous avec un compte actif de membre ou de responsable NvSP pour lire les annonces.',
 pt:'Entre com uma conta ativa de membro ou líder da NvSP para ler os avisos.',
 de:'Melde dich mit einem aktiven NvSP-Mitglieds- oder Leitungskonto an, um Ankündigungen zu lesen.',
 ar:'سجل الدخول بحساب عضو أو قائد نشط في NvSP لقراءة الإعلانات.',
 ko:'활성 NvSP 연맹원 또는 운영진 계정으로 로그인하면 공지를 읽을 수 있습니다.',
 id:'Masuk dengan akun anggota atau pemimpin NvSP yang aktif untuk membaca pengumuman.',
 vi:'Đăng nhập bằng tài khoản thành viên hoặc lãnh đạo NvSP đang hoạt động để đọc thông báo.',
 'zh-CN':'请使用有效的 NvSP 成员或管理账号登录以阅读公告。',
 'zh-TW':'請使用有效的 NvSP 成員或管理帳號登入以閱讀公告。'
};
function el(tag,cls,text){
 const node=document.createElement(tag);node.className=cls;
 if(text!=null)node.textContent=text;return node;
}
function btn(text,run){
 const b=el('button','',text);b.type='button';b.onclick=run;return b;
}
// A fixed Academy destination for one approved post. No member text, raw
// reference or profile data is included in the link or the public guide.
const factoryLabels={pl:"Fabryki kawy · Ulepszenie zamówienia",

 "en": "Coffee factories · Upgrade order",
 "de": "Kaffeefabriken · Ausbaureihenfolge",
 "ar": "مصانع القهوة · ترتيب الترقية",
 "ko": "커피 공장 · 업그레이드 순서",
 "es": "Fábricas de café · Orden de mejora",
 "pt": "Fábricas de café · Ordem de melhoria",
 "fr": "Usines de café · Ordre des améliorations",
 "vi": "Xưởng cà phê · Thứ tự nâng cấp",
 "zh-CN": "咖啡工厂 · 升级顺序",
 "zh-TW": "咖啡工廠 · 升級順序",
 "id": "Pabrik kopi · Urutan peningkatan"
};
const factoryMatch='c36d01af7d62931292bac757813dcdee16febcac2d2d86a4fcce4b0dc445551f';
async function withAcademyGuide(post){
 const row={...post,factoryGuide:false};
 if(typeof post.ref!=='string'||!/^[a-f0-9]{64}$/.test(post.ref)||!globalThis.crypto?.subtle)return row;
 try{
  const data=new TextEncoder().encode('academy:'+post.ref);
  const digest=await crypto.subtle.digest('SHA-256',data);
  row.factoryGuide=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===factoryMatch;
 }catch{} // A missing supplement must not interrupt the message feed.
 return row;
}
function localizeGuide(guide,lang){
 const code=Object.hasOwn(factoryLabels,lang)?lang:'en';
 guide.textContent=factoryLabels[code];
 guide.href='https://join1616.com/S5/coffee-factories/?lang='+code;
}
function message(post,w,lang,dates){
 const article=el('article','chat-row'),face=el('span','chat-avatar',avatarInitials(post.name));
 face.setAttribute('aria-hidden','true');
 // Only accept signed copies in Nova's own private portrait bucket.
 const base=new URL(bountyConnection.endpoint).origin+'/storage/v1/object/sign/nova-player-photos/game/';
 if(typeof post.portrait==='string'&&post.portrait.startsWith(base)&&/^[a-f0-9-]{36}\?token=[A-Za-z0-9._-]+$/.test(post.portrait.slice(base.length))){
  const img=el('img','');img.alt='';img.referrerPolicy='no-referrer';img.loading='lazy';
  img.onerror=()=>img.remove();img.src=post.portrait;face.append(img);
 }
 const bubble=el('div','chat-bubble'),head=el('div','chat-head'),foot=el('div','chat-foot');
 const body=el('div','chat-text',post.text);body.dir='auto';body.translate=false;
 const name=el('bdi','',post.name==='Alliance member'?w[14]:post.name);name.translate=false;
 // The accent is decorative. Only the verified name and portrait identify a sender.
 let tint=0;
 for(const char of name.textContent)tint=(tint*31+char.codePointAt(0))%7;
 article.dataset.tint=tint;
 head.append(name);
 if(post.pinned)head.append(el('span','chat-tag chat-pin',w[3]));
 for(const label of post.labels)head.append(el('bdi','chat-tag',label));
 const date=new Date(post.sent),day=el('span','chat-day',dates.day.format(date));
 const time=el('time','',dates.clock.format(date));
 time.dateTime=date.toISOString();
 time.title=day.textContent+' · '+time.textContent+' UTC−2';
 time.setAttribute('aria-label',time.title);
 bubble.append(head);
 bubble.append(body);
 if(post.factoryGuide){
  const guide=el('a','chat-guide');
  localizeGuide(guide,lang);
  guide.target='_blank';guide.rel='noopener noreferrer';
  guide.referrerPolicy='no-referrer';
  bubble.append(guide);
 }
 if(post.photos)foot.append(el('span','',w[12]+' · '+post.photos));
 if(post.text){
  const copy=btn(w[5],async()=>{
   try{
    await navigator.clipboard.writeText(post.text);
    copy.title=copy.textContent=w[6];copy.classList.add('copied');
    setTimeout(()=>{copy.title=copy.textContent=w[5];copy.classList.remove('copied')},1800);
   }catch{
    body.classList.remove('clamp');
    const r=document.createRange(),s=window.getSelection();
    r.selectNodeContents(body);s.removeAllRanges();s.addRange(r);
   }
  });
  copy.title=w[5];copy.className='chat-copy';copy.setAttribute('aria-live','polite');foot.append(copy);
 }
 if(post.edited)foot.append(el('small','',w[13]));
 foot.append(time);bubble.append(foot);article.append(day,face,bubble);
 body.classList.add('clamp');
 return {article,body,measure(){
  if(!body.classList.contains('clamp')||!body.clientWidth)return;
  const current=foot.querySelector('[aria-expanded]');
  if(body.scrollHeight<=body.clientHeight+1){current?.remove();return}
  if(current)return;
  const expand=btn(w[9],()=>{
   const clipped=body.classList.toggle('clamp');
   expand.setAttribute('aria-expanded',String(!clipped));expand.textContent=clipped?w[9]:w[8];
  });
  expand.setAttribute('aria-expanded','false');foot.prepend(expand);
 }};
}

function preview(post,w,lang,open){
 const item=btn('',open);item.className='chat-row chat-preview';
 const name=el('bdi','',post.name==='Alliance member'?w[14]:post.name);
 name.translate=false;
 const date=new Date(post.sent);
 const time=el('time','',date.toLocaleString(lang,{timeZone:'Etc/GMT+2',month:'short',day:'numeric'}));
 time.dateTime=date.toISOString();
 const summary=Array.from((post.text||'').replace(/\s+/g,' ').trim());
 const snippet=summary.length>140?summary.slice(0,139).join('')+'…':summary.join('');
 const text=el('span','chat-snippet',snippet||(post.photos?w[12]+' · '+post.photos:w[9]));
 text.dir='auto';text.translate=false;
 item.append(name,time,text);
 return item;
}

export function mountAllianceChat(brief,token,active,onPosts=()=>{}){
 const box=el('section','alliance-chat'),strip=el('div','chat-strip'),title=el('h2','');
 const previews=el('div','chat-previews'),reader=el('div','chat-reader');
 const bar=el('div','chat-filter'),feed=el('div','chat-feed');
 feed.setAttribute('role','region');feed.tabIndex=0;
 // Recheck clamped text after a narrow resize or a refresh behind another page.
 let blocked=false;
 const measureText=new WeakMap();
 const measurements=new ResizeObserver(entries=>{
  for(const entry of entries){
   if(entry.contentRect.width)measureText.get(entry.target)?.();
  }
 });
 const season=document.querySelector('.season-prep');
 let lang='en',w,latest=0,generation=0,pinned=false,limit=25,last='',label='';
 let requested,filterKey,loadedAt,open=false,posts=[],hasMore=false,scroll=0,failed=false;
 const all=btn('',()=>filter(false)),pin=btn('',()=>filter(true)),labels=el('select','');
 const expand=btn('',()=>toggle(!open)),groupName=el('span','chat-name');
 const group=el('span','chat-group');
 group.append(groupName,el('small','','NvSP · 1616'));expand.append(group);
 const more=btn('',()=>{limit+=25;load(true)});
 labels.onchange=()=>{label=labels.value;filter(pinned)};
 more.className='chat-more';expand.className='chat-expand';pin.className='chat-pins';
 reader.id='alliance-reader';expand.setAttribute('aria-controls',reader.id);
 reader.hidden=box.hidden=true;
 const search=el('input','chat-search'),matches=el('output','chat-matches');
 search.type='search';search.autocomplete='off';matches.hidden=true;
 const find=el('div','chat-find'),noMatch=el('p','chat-empty');
 find.append(search,matches);bar.append(all,pin,labels,find);reader.append(bar,feed,more);
 function searchLoaded(){
  const term=search.value.trim().toLocaleLowerCase(lang);
  let count=0,lastDate;
  for(const [i,post] of posts.entries()){
   const row=feed.children[i];if(!row)continue;
   row.hidden=!!term&&![post.name==='Alliance member'?w[14]:post.name,post.text,...post.labels].some(v=>v?.toLocaleLowerCase(lang).includes(term));
   if(!row.hidden){
    const day=row.querySelector('.chat-day');
    day.hidden=day.textContent===lastDate;
    lastDate=day.textContent;count++;
   }
  }
  if(posts.length&&!count){
   noMatch.textContent=(searchCopy[lang]||searchCopy.en)[3];feed.append(noMatch);
  }else noMatch.remove();
  matches.hidden=!term||!posts.length;
  matches.textContent=matches.hidden?'':count.toLocaleString(lang)+' / '+posts.length.toLocaleString(lang);
 }
 search.oninput=()=>{searchLoaded();feed.scrollTop=0};
 search.onkeydown=e=>{if(e.key==='Escape'&&search.value){e.stopPropagation();search.value='';search.oninput()}};

 title.append(expand);strip.append(title,previews);box.append(strip,reader);
 brief.append(box);
 function paint(){
  for(const guide of feed.querySelectorAll('.chat-guide'))localizeGuide(guide,lang);
  w=(words[lang]||words.en).split('|');season.textContent=w[0];
  search.placeholder=searchLabels[lang]||searchLabels.en;search.setAttribute('aria-label',search.placeholder);
  box.setAttribute('aria-label',w[1]);groupName.textContent=w[1];feed.setAttribute('aria-label',pinned?w[3]:w[2]);
  all.textContent=w[2];pin.textContent=w[3];labels.setAttribute('aria-label',w[4]);more.textContent=w[7];
  all.setAttribute('aria-pressed',String(!pinned));pin.setAttribute('aria-pressed',String(pinned));
 }
 function filter(value){
  pinned=value;limit=25;scroll=0;feed.scrollTop=0;paint();return load();
 }
 function focusRow(index,full){
  const row=feed.children[index];
  if(!row||row.hidden)return;
  if(full)row.querySelector('button[aria-expanded=false]')?.click();
  row.tabIndex=-1;row.focus({preventScroll:true});
  row.scrollIntoView({block:full?(row.offsetHeight>feed.clientHeight?'start':'center'):'nearest'});
 }
 // Opening the page automatically must not move focus out of another control.
 function openReader(){toggle(true,null,false,false)}
 function toggle(value,index,full=false,focus=true){
  if(token!==getMemberToken()){clear();return}
  if(open)scroll=feed.scrollTop;
  open=value;
  draw();
  if(index!=null)focusRow(index,full);
  else if(focus)expand.focus({preventScroll:true});
  if(open&&posts.length<limit&&hasMore)load(true);
 }
 reader.onkeydown=e=>{
  if(e.key==='Escape'&&open){e.preventDefault();toggle(false)}
 };
 function draw(){
  box.hidden=posts.length===0&&!pinned&&!label;
  if(!expand.isConnected)title.replaceChildren(expand);
  expand.setAttribute('aria-expanded',String(open));
  box.classList.toggle('open',open);
  reader.hidden=!open;previews.hidden=open;
  bar.hidden=false;more.hidden=!open||!hasMore;
  measurements.disconnect();
  previews.replaceChildren();feed.replaceChildren();matches.hidden=true;
  if(box.hidden)return;
  if(!posts.length){
   (open?feed:previews).append(el('p','chat-empty',w[10]));return;
  }
  if(!open){
   previews.append(...posts.slice(0,2).map((post,i)=>preview(post,w,lang,()=>toggle(true,i))));
   return;
  }
  // Dates and times share the server day boundary, including after a search.
  const dates={
   day:new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'Etc/GMT+2'}),
   clock:new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Etc/GMT+2'})
  };
  const rendered=posts.map(post=>message(post,w,lang,dates));
  feed.append(...rendered.map(r=>r.article));
  for(const {body,measure} of rendered){
   measureText.set(body,measure);measurements.observe(body);
   measure();
  }
  searchLoaded();feed.scrollTop=scroll;
  arrive('messages',feed);
 }
 function clear(){
  measurements.disconnect();
  updateNotice(box);requested=filterKey=loadedAt=null;
  failed=false;onPosts([]);generation++;box.hidden=true;open=false;scroll=0;posts=[];hasMore=false;
  feed.replaceChildren();previews.replaceChildren();labels.replaceChildren();
  label=last=search.value='';matches.hidden=true;pinned=false;limit=25;latest=0;
  reader.removeAttribute('aria-busy');
 }
 function notice(text){
  failed=true;onPosts(false);box.classList.remove('open');
  title.textContent=w[1];bar.hidden=more.hidden=previews.hidden=true;
  const status=el('p','chat-empty',text);status.setAttribute('role','status');
  feed.replaceChildren(status,btn(w[11],()=>{blocked=false;load()}));
  box.hidden=reader.hidden=false;
 }
 function showRecent(rows){
  // Pin previews without changing the order of the archive or loading older pages.
  onPosts(rows.slice(0,25).filter(p=>p.ref!=null&&p.text?.trim())
   .sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned))
   .map(p=>({ref:p.ref,title:p.text,name:p.name==='Alliance member'?w[14]:p.name,date:p.sent,pinned:p.pinned?w[3]:''})),rows.length>0);
 }
 async function load(append=false){
  if(!token||token!==getMemberToken()){clear();return}
  if(!active()||document.hidden)return;
  // A saved archive filter must not prevent the Home list from refreshing.
  const homeOnly=brief.hidden&&!append&&(pinned||!!label);
  const query=homeOnly?{pinned:false,label:''}:{pinned,label};
  const scope=JSON.stringify([lang,query.pinned,query.label]);
  latest=Date.now();
  if(box.querySelector(':scope > .brief-update'))updateNotice(box,lang,loadedAt,null,w[11],true);
  reader.setAttribute('aria-busy','true');more.disabled=true;
  const id=++generation,rows=append?[...posts]:[];
  try{
   let data,before=rows.at(-1)?.ref;
   do{
    data=await memberRead(token,async()=>{
     const res=await memberFetch(bountyConnection.endpoint,{method:'POST',redirect:'error',cache:'no-store',credentials:'omit',
     headers:{'Content-Type':'application/json',apikey:bountyConnection.anonKey,'X-Nova-Session':'Bearer '+token},
     body:JSON.stringify({action:'member-content',kind:'nvsp-announcements',...query,before}),signal:AbortSignal.timeout(15000)});
     return checked(res).json();
    },{priority:brief.hidden?-1:2,current:()=>id===generation});
    if(id!==generation)return;
    if(token!==getMemberToken()){clear();return}
    if(data?.allowed===false){blocked=true;clear();paint();notice(membership[lang]||membership.en);return}
    if(data?.allowed!==true||data.canManage!==false||!Array.isArray(data.posts)||data.posts.some(p=>p.private!==undefined))throw Error();
    const page=await Promise.all(data.posts.map(withAcademyGuide));
    if(id!==generation)return;
    if(token!==getMemberToken()){clear();return}
    rows.push(...page);before=rows.at(-1)?.ref;
   }while(!homeOnly&&data.more&&data.posts.length&&rows.length<(open?limit:2));
   if(homeOnly){showRecent(rows);return}
   const key=JSON.stringify([lang,pinned,label,data.more,data.pins,data.labels,rows.map(({portrait,...p})=>p)]);
   const focused=scope===filterKey&&!brief.hidden&&feed.querySelector('.chat-row:focus');
   const selected=focused&&posts[Array.prototype.indexOf.call(feed.children,focused)]?.ref;
   filterKey=scope;loadedAt=Date.now();updateNotice(box);
   if(key===last)return;
   if(open)scroll=feed.scrollTop;
   pin.textContent=w[3]+' · '+data.pins.length;
   const empty=el('option','',w[4]);empty.value='';
   labels.replaceChildren(empty,...data.labels.map(l=>el('option','',l)));
   if(label&&!data.labels.includes(label)){label='';return load()}
   labels.hidden=!data.labels.length;labels.value=label;
   // Reuse the initial page on expand. Fetch older pages only on demand.
   failed=false;
   if(!pinned&&!label)showRecent(rows);
   posts=rows;hasMore=Boolean(data.more&&data.posts.length);
   draw();last=key;
   if(selected!=null&&focused)focusRow(posts.findIndex(post=>post.ref===selected),!!focused.querySelector('[aria-expanded=true]'));
   if(!brief.hidden&&!open&&posts.length)openReader();
  }catch(error){
   if(id!==generation)return;
   if(scope===filterKey&&posts.length&&transient(error)&&token===getMemberToken()){
    updateNotice(box,lang,loadedAt,()=>load(append),w[11]);
    return;
   }
   blocked=denied(error);clear();paint();
   if(token===getMemberToken())notice(announcementLabels(lang)[4]);
  }finally{
   if(id===generation){
    reader.removeAttribute('aria-busy');more.disabled=false;
    if(requested!=null&&!brief.hidden&&!pinned&&!label&&!failed)openRequested();
   }
  }
 }
 function update(locale){
  const changed=lang!==locale;lang=locale;
  if(changed||!w)paint();
  if(!token||token!==getMemberToken()){clear();return}
  if(!blocked&&(changed||Date.now()-latest>25000))load();
  if(!brief.hidden&&!failed&&!open&&posts.length)openReader();
 };

 function openRequested(){
  const index=posts.findIndex(post=>post.ref===requested);
  requested=null;
  if(index>=0)toggle(true,index,true);
 }
 update.read=ref=>{
  if(failed)return;
  search.value='';requested=ref;
  if(pinned||label){
   label=labels.value='';open=true;filter(false);
  }else if(!reader.hasAttribute('aria-busy')||filterKey===JSON.stringify([lang,false,''])){
   openRequested();
  }
 };
 update.enter=()=>{
  requested=null;
  if(!failed&&!open&&posts.length)openReader();
 };
 return update;
}
