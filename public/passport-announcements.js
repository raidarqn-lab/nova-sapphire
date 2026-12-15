// Only the authenticated member-content feed is used here. Private leadership
// posts, draft previews and upload paths never belong in the Passport.
const labels = {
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

const categoryPaths={
 general:'M3 9h5l11-5v16L8 15H3zM8 9v6l2 6H6l-2-6M22 10v4',
 events:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2m3 0h3m-8 3h2',
 trains:'M8 3h8q3 0 3 3v10q0 2-2 2H7q-2 0-2-2V6q0-3 3-3zM5 11h14M12 3v8M8 15h1m6 0h1M8 18l-3 3m11-3 3 3',
 rewards:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C2 9 4-2 10 4l2 4c10 1 8-10 2-4z',
 reminders:'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 20q2 3 4 0M12 2v1'
};
const categoryNames={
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
const expiryLabels={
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
   date:Date.parse(row.updatedAt || row.publishedAt || row.createdAt || row.startsAt)||0
  });
 }
 return notices.sort((a,b)=>b.priority-a.priority || b.date-a.date);
}

function el(tag,cls,text) {
 const node=document.createElement(tag);
 node.className=cls;
 if(text!=null)node.textContent=text;
 return node;
}

export function mountAnnouncements(brief, retry) {
 const box=el('div','member-notices');
 box.setAttribute('role','region');
 box.id='announcements';
 const home=brief.parentElement;
 let previous='',timer;
 return function render(rows,lang){
  const copy=announcementLabels(lang);
  const items=rows && memberAnnouncements(rows,lang);
  // Expire an open post locally even when the periodic server refresh is delayed.
  clearTimeout(timer);
  const next=items?.length?items.reduce((a,b)=>Math.min(a,b.expires||Infinity),Infinity):Infinity;
  if(Number.isFinite(next))timer=setTimeout(()=>{
   if(home.isConnected)render(rows,lang);
  },Math.min(2147483647,Math.max(0,next-Date.now()+10)));
  const key=JSON.stringify([lang,items]);
  if(key===previous)return;
  previous=key;
  const old=box.querySelector('details');
  const expanded=new Set([...box.querySelectorAll('details[open]')].map(n=>n.dataset.id));
  const active=box.contains(document.activeElement)?document.activeElement.closest('details')?.dataset.id||'':null;
  box.setAttribute('aria-label',copy[0]);
  box.replaceChildren();
  // Keep the daily briefing compact when there is no notice to read.
  if(!items?.length){
   if(location.hash==='#announcements')brief.querySelector('.brief-ticket').before(box);
   else home.append(box);
   const status=el('div','notice-status');
   status.append(el('b','',copy[0]),el('span','',rows===false?copy[4]:rows?copy[3]:'…'));
   if(rows===false){
    const button=el('button','',copy[5]);
    button.type='button';button.onclick=retry;status.append(button);
   }
   box.append(status);
   return;
  }
  if(box.parentElement!==brief)brief.querySelector('.brief-ticket').before(box);
  const date=new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'UTC'});
  const feed=el('details','notice-feed');
  feed.open=old?.open ?? (location.hash==='#announcements');
  const top=el('summary','notice-toggle');
  const icon=el('span','notice-icon');
  icon.setAttribute('aria-hidden','true');
  icon.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"><path d="M3 9h5l11-5v16L8 15H3zM8 9v6l2 6H6l-2-6M22 10v4"/></svg>';
  const label=el('span','notice-label',copy[0]);
  label.append(el('span','notice-count',items.length.toLocaleString(lang)));
  const headline=el('bdi','notice-headline',items[0].title);
  top.append(icon,label);
  if(items[0].priority)top.append(el('span','level level-'+items[0].priority,copy[items[0].priority]));
  const teaser=el('span','notice-teaser');
  teaser.append(categoryBadge(items[0].category,lang),headline);
  top.append(teaser);
  feed.append(top);
  for(const [i,item] of items.entries()){
   const post=el('details','notice-post');
   post.dataset.id=item.id;
   post.open=old && old.querySelector('details')?.dataset.id===items[0].id?expanded.has(item.id):i===0;
   const heading=el('summary','notice-heading');
   const headingCopy=el('span','notice-heading-copy');
   headingCopy.append(categoryBadge(item.category,lang));
   if(item.priority)headingCopy.append(el('span','level level-'+item.priority,copy[item.priority]));
   headingCopy.append(el('bdi','',item.title));
   heading.append(headingCopy);
   if(item.date){
    const stamp=el('time','',date.format(item.date)+' UTC');
    stamp.dateTime=new Date(item.date).toISOString();
    heading.append(stamp);
   }
   post.append(heading);
   const body=el('div','notice-message');
   const copyBox=el('div','notice-copy');
   const text=el('p','',item.body);text.dir='auto';copyBox.append(text);
   if(item.expires){
    const expiry=el('div','notice-expiry');
    const stamp=el('time','',new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',
     hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Etc/GMT+2'}).format(item.expires));
    stamp.dateTime=new Date(item.expires).toISOString();
    expiry.append(el('span','',expiryLabels[lang]||expiryLabels.en),stamp);
    copyBox.append(expiry);
   }
   if(item.image){
    const img=el('img','');
    img.loading='lazy';img.referrerPolicy='no-referrer';img.alt=item.alt;
    img.onerror=()=>img.replaceWith(document.createTextNode(item.alt));
    img.src=item.image;body.append(img);
   }
   body.append(copyBox);post.append(body);feed.append(post);
  }
  box.append(feed);
  if(!old&&feed.open)box.scrollIntoView({block:'start'});
  if(active!==null){
   const target=[...feed.querySelectorAll('details')].find(d=>d.dataset.id===active);
   (target?.firstChild || top).focus({preventScroll:true});
  }
 };
}
