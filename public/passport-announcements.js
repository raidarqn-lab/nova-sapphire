// Only the authenticated member-content feed is used here. Private leadership
// posts, draft previews and upload paths never belong in the Passport.
const labels = {pl:"Ogłoszenia|Ważne|Pilne|Brak jeszcze ogłoszeń|Nie można wczytać ogłoszeń|Ponów",

 en: 'Announcements|Important|Urgent|No announcements yet|Could not load announcements|Retry',
 fr: 'Annonces|Important|Urgent|Aucune annonce pour le moment|Impossible de charger les annonces|Réessayer',
 es: 'Anuncios|Importante|Urgente|Aún no hay anuncios|No se pudieron cargar los anuncios|Reintentar',
 pt: 'Avisos|Importante|Urgente|Nenhum aviso por enquanto|Não foi possível carregar os avisos|Tentar novamente',
 de: 'Mitteilungen|Wichtig|Dringend|Noch keine Mitteilungen|Mitteilungen konnten nicht geladen werden|Erneut versuchen',
 ar: 'الإعلانات|مهم|عاجل|لا توجد إعلانات بعد|تعذّر تحميل الإعلانات|إعادة المحاولة',
 ko: '공지사항|중요|긴급|아직 공지가 없습니다|공지를 불러오지 못했습니다|다시 시도',
 id: 'Pengumuman|Penting|Mendesak|Belum ada pengumuman|Pengumuman gagal dimuat|Coba lagi',
 vi: 'Thông báo|Quan trọng|Khẩn cấp|Chưa có thông báo|Không tải được thông báo|Thử lại',
 'zh-CN': '公告|重要|紧急|暂无公告|无法加载公告|重试',
 'zh-TW': '公告|重要|緊急|暫無公告|無法載入公告|重試'
};
export const announcementLabels = lang => (labels[lang] || labels.en).split('|');

const sharedLabels={pl:"Wspólne ogłoszenia",

 en:'Shared notices',fr:'Annonces partagées',es:'Avisos compartidos',pt:'Avisos compartilhados',
 de:'Geteilte Mitteilungen',ar:'الإشعارات المشتركة',ko:'공유 공지',id:'Pengumuman bersama',
 vi:'Thông báo chung','zh-CN':'共享公告','zh-TW':'共用公告'
};
const scrollHelp={pl:"Przewiń lub użyj klawiszy strzałek w górę i w dół, aby przeglądać wiadomości.",

 en:'Scroll or use the up and down arrow keys to browse messages.',
 fr:'Faites défiler les messages ou utilisez les flèches haut et bas.',
 es:'Desplázate o usa las flechas arriba y abajo para ver los mensajes.',
 pt:'Role a lista ou use as setas para cima e para baixo para ver as mensagens.',
 de:'Scrolle durch die Nachrichten oder nutze die Pfeiltasten nach oben und unten.',
 ar:'مرّر أو استخدم مفتاحي السهم لأعلى ولأسفل لتصفّح الرسائل.',
 ko:'스크롤하거나 위아래 방향키로 메시지를 확인하세요.',
 id:'Gulir atau gunakan tombol panah atas dan bawah untuk melihat pesan.',
 vi:'Cuộn hoặc dùng phím mũi tên lên và xuống để xem tin nhắn.',
 'zh-CN':'滚动或使用上下方向键浏览消息。',
 'zh-TW':'捲動或使用上下方向鍵瀏覽訊息。'
};
export const announcementScrollHelp=lang=>scrollHelp[lang]||scrollHelp.en;

const categoryPaths={
 general:'M3 9h5l11-5v16L8 15H3zM8 9v6l2 6H6l-2-6M22 10v4',
 events:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2m3 0h3m-8 3h2',
 trains:'M8 3h8q3 0 3 3v10q0 2-2 2H7q-2 0-2-2V6q0-3 3-3zM5 11h14M12 3v8M8 15h1m6 0h1M8 18l-3 3m11-3 3 3',
 rewards:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C2 9 4-2 10 4l2 4c10 1 8-10 2-4z',
 reminders:'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 20q2 3 4 0M12 2v1'
};
const categoryNames={pl:"Ogólne|Wydarzenia|Pociągi|Nagrody|Przypomnienia",

 en:'General|Events|Trains|Rewards|Reminders',es:'General|Eventos|Trenes|Recompensas|Recordatorios',
 fr:'Général|Événements|Trains|Récompenses|Rappels',de:'Allgemein|Events|Züge|Belohnungen|Erinnerungen',
 ar:'عام|الفعاليات|القطارات|المكافآت|تذكيرات',pt:'Geral|Eventos|Trens|Recompensas|Lembretes',
 ko:'일반|이벤트|기차|보상|알림',id:'Umum|Acara|Kereta|Hadiah|Pengingat',
 vi:'Chung|Sự kiện|Tàu|Phần thưởng|Nhắc nhở','zh-CN':'常规|活动|列车|奖励|提醒','zh-TW':'一般|活動|列車|獎勵|提醒'
};
export const categoryName=(key,lang)=>(categoryNames[lang]||categoryNames.en).split('|')[Math.max(0,Object.keys(categoryPaths).indexOf(key))];
function categoryBadge(key,lang){
 const badge=el('span','notice-topic');
 badge.innerHTML='<svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+categoryPaths[key]+'"/></svg>';
 badge.append(categoryName(key,lang));
 return badge;
}
const expiryLabels={pl:"Wygasa · Czas serwera",

 en:'Expires · Server time',fr:'Expiration · Heure du serveur',es:'Caduca · Hora del servidor',
 de:'Läuft ab · Serverzeit',pt:'Expira · Horário do servidor',ar:'ينتهي · وقت الخادم',
 ko:'만료 · 서버 시간',vi:'Hết hạn · Giờ máy chủ',id:'Berakhir · Waktu server',
 'zh-CN':'到期时间 · 服务器时间','zh-TW':'到期時間 · 伺服器時間'
};
function imageUrl(value) {
 try {
  const url = new URL(value);
  if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
 } catch {}
 return '';
}

export function memberAnnouncements(rows,lang,now=Date.now()) {
 if (!Array.isArray(rows)) throw Error('Invalid response');
 const notices=[];
 for (const row of rows) {
  if (row?.kind !== 'announcement' || (row.status != null && row.status !== 'published')) continue;
  const data=row.payload || {};
  if (data.audience==='alliance' && row.alliance && row.alliance.toLowerCase()!=='nvsp') continue;
  if (data.announcementDeletedAt || !['all','alliance'].includes(data.audience ?? 'all')) continue;
  const expiry=row.endsAt || data.announcementExpiresAt;
  if ((row.startsAt && !(Date.parse(row.startsAt)<=now)) || (expiry && !(Date.parse(expiry)>now))) continue;
  const copy=data.translations?.[lang];
  const title=String(copy?.title || row.title || '').trim();
  if (!title) continue;
  notices.push({
   id:String(row.id ?? title), title, body:String(copy?.body || row.body || ''),
   category:Object.hasOwn(categoryPaths,data.announcementCategory)?data.announcementCategory:'general',
   expires:expiry?Date.parse(expiry):null,
   image:imageUrl(data.imageUrl), alt:String(copy?.imageAlt || data.imageAlt || ''),
   priority:data.priority==='urgent'?2:data.priority==='important'?1:0,
   order:Number.isSafeInteger(data.announcementOrder)&&data.announcementOrder>0?data.announcementOrder:Number.MAX_SAFE_INTEGER,
   date:Date.parse(data.announcementDisplayDate??(row.updatedAt || row.publishedAt || row.createdAt || row.startsAt))||0
  });
 }
 return notices.sort((a,b)=>a.order-b.order || b.priority-a.priority || b.date-a.date || a.id.localeCompare(b.id,'en'));
}

function el(tag,cls,text) {
 const node=document.createElement(tag);
 node.className=cls;
 if(text!=null)node.textContent=text;
 return node;
}

const allLabels={pl:"Wszystko",
en:'All',fr:'Tout',es:'Todo',pt:'Tudo',de:'Alle',ar:'الكل',ko:'전체',id:'Semua',vi:'Tất cả','zh-CN':'全部','zh-TW':'全部'};
function cover(item,thumb=false){
 const art=el(thumb?'span':'div','bulletin-art');
 art.dataset.topic=item.category;
 if(item.image){
  const img=el('img','');
  img.loading='lazy';img.referrerPolicy='no-referrer';img.alt=thumb?'':item.alt;
  img.onerror=()=>{img.remove();if(!thumb&&item.alt)art.parentElement?.querySelector('.notice-copy')?.append(el('p','notice-alt',item.alt));};
  img.src=item.image;art.append(img);
 }
 return art;
}
function priority(item,copy){
 return el('span','level level-'+item.priority,copy[item.priority]);
}

export function mountAnnouncements(brief,retry,onPosts=()=>{}){
 const box=el('div','member-notices');
 box.setAttribute('role','region');box.id='portal-bulletins';
 const home=brief;
 let previous='',timer,category='',selected,first;
 let chatPendingOrPresent=true,readerChoice=false;
 // Leave room for the conversation, unless the member opens a shared notice.
 render.setChat=present=>{
  chatPendingOrPresent=present;
  const feed=box.querySelector('.notice-feed');
  if(feed&&!readerChoice)feed.open=!present;
 };
 function render(rows,lang){
  const copy=announcementLabels(lang);
  copy[0]=sharedLabels[lang]||sharedLabels.en;
  const items=rows && memberAnnouncements(rows,lang);
  clearTimeout(timer);
  const next=items?.length?items.reduce((a,b)=>Math.min(a,b.expires||Infinity),Infinity):Infinity;
  if(Number.isFinite(next))timer=setTimeout(()=>{
   if(home.isConnected)render(rows,lang);
  },Math.min(2147483647,Math.max(0,next-Date.now()+10)));
  const key=JSON.stringify([lang,items]);
  if(key===previous)return;
  previous=key;
  onPosts(items||[]);
  const old=box.querySelector('.notice-feed');
  const focus=box.contains(document.activeElement)?document.activeElement:null;
  box.setAttribute('aria-label',copy[0]);box.replaceChildren();
  if(!items?.length){
   selected=undefined;category='';render.read=null;
   home.prepend(box);
   box.classList.toggle('nv-empty-news',Array.isArray(rows));
   const status=el('div','notice-status');
   status.append(el('b','',copy[0]),el('span','',rows===false?copy[4]:rows?copy[3]:'…'));
   if(rows===false){
    const button=el('button','',copy[5]);button.type='button';button.onclick=retry;status.append(button);
   }
   box.append(status);
   if(focus){status.tabIndex=-1;status.focus({preventScroll:true});}
   return;
  }
  box.classList.remove('nv-empty-news');
  if(box.parentElement!==brief)brief.prepend(box);
  const date=new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'UTC'});
  const feed=el('details','notice-feed');
  feed.open=old?.open??!chatPendingOrPresent;
  const top=el('summary','notice-toggle');
  feed.addEventListener('click',()=>{readerChoice=true});
  feed.addEventListener('focusin',()=>{readerChoice=true});
  const label=el('span','notice-label',copy[0]);
  label.append(el('span','notice-count',items.length.toLocaleString(lang)));
  const teaser=el('span','notice-teaser');
  teaser.append(categoryBadge(items[0].category,lang));
  if(items[0].priority)teaser.append(priority(items[0],copy));
  teaser.append(el('bdi','notice-headline',items[0].title));
  top.append(label,teaser,el('span','notice-chevron'));
  const filters=el('div','notice-topics'),deck=el('div','notice-deck');
  const story=el('article','notice-story'),rail=el('div','notice-rail');
  // A new featured post should lead on refresh unless the reader picked another story.
  if(!category&&selected===first)selected=undefined;
  first=items[0].id;
  const available=Object.keys(categoryPaths).filter(k=>items.some(n=>n.category===k));
  if(available.length<2||!available.includes(category))category='';
  if(available.length>1){
   filters.setAttribute('role','group');filters.setAttribute('aria-label',copy[0]);
   for(const id of ['',...available]){
    const b=el('button','');b.type='button';b.dataset.filter=id;
    b.append(id?categoryBadge(id,lang):allLabels[lang]||allLabels.en);
    b.onclick=()=>{if(id!==category){category=id;selected=undefined;showList();}};
    filters.append(b);
   }
  }
  function showStory(item,selectedByReader=false){
   selected=item.id;
   for(const b of rail.children)b.setAttribute('aria-pressed',String(b.dataset.id===selected));
   const message=el('div','notice-message'),content=el('div','notice-copy'),meta=el('div','notice-byline');
   message.dataset.topic=item.category;meta.append(categoryBadge(item.category,lang));
   if(item.priority)meta.append(priority(item,copy));
   if(item.date){
    const stamp=el('time','',date.format(item.date)+' UTC');
    stamp.dateTime=new Date(item.date).toISOString();meta.append(stamp);
   }
   const title=el('h3','',item.title);title.dir='auto';
   const text=el('p','',item.body);text.dir='auto';
   content.append(meta,title,text);
   if(item.expires){
    const expiry=el('div','notice-expiry');
    const stamp=el('time','',new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',
     hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Etc/GMT+2'}).format(item.expires));
    stamp.dateTime=new Date(item.expires).toISOString();
    expiry.append(el('span','',expiryLabels[lang]||expiryLabels.en),stamp);
    content.append(expiry);
   }
   message.append(cover(item),content);
   if(selectedByReader)message.classList.add('selected');
   story.replaceChildren(message);
  }
  function showList(){
   const visible=items.filter(n=>!category||n.category===category);
   for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.filter===category));
   rail.replaceChildren();
   if(visible.length>1)for(const item of visible){
    const row=el('button','notice-post notice-heading');
    row.type='button';row.dataset.id=item.id;row.dataset.topic=item.category;
    const info=el('span','notice-heading-copy');
    info.append(categoryBadge(item.category,lang));
    if(item.priority)info.append(priority(item,copy));
    info.append(el('bdi','',item.title));
    row.append(cover(item,true),info);
    row.onclick=()=>{
     if(selected===item.id)return;
     showStory(item,true);
     if(story.getBoundingClientRect().top<80)story.scrollIntoView({block:'start'});
    };
    rail.append(row);
   }
   showStory(visible.find(n=>n.id===selected)||visible[0]);
  }
  story.setAttribute('aria-live','polite');story.setAttribute('aria-atomic','true');
  showList();
  deck.append(story,rail);
  feed.append(top);if(filters.childElementCount)feed.append(filters);
  feed.append(deck);box.append(feed);
  render.read=id=>{
   if(!items.some(item=>item.id===id))return;
   readerChoice=true;feed.open=true;category='';selected=id;showList();
   rail.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
   story.tabIndex=-1;story.focus({preventScroll:true});story.scrollIntoView({block:'nearest'});
  };
  if(focus){
   const match=focus.dataset.id?[...rail.children].find(n=>n.dataset.id===focus.dataset.id):
    [...filters.children].find(n=>n.dataset.filter===focus.dataset.filter);
   (match||top).focus({preventScroll:true});
  }
 };
 return render;
}
