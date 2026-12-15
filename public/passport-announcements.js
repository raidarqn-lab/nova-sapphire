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
  if ((row.startsAt && !(Date.parse(row.startsAt)<=now)) || (row.endsAt && !(Date.parse(row.endsAt)>now))) continue;
  const copy=data.translations?.[lang];
  const title=String(copy?.title || row.title || '').trim();
  if (!title) continue;
  notices.push({
   id:String(row.id ?? title), title, body:String(copy?.body || row.body || ''),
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
 let previous='';
 return (rows,lang)=>{
  const copy=announcementLabels(lang);
  const items=rows && memberAnnouncements(rows,lang);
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
  top.append(headline);
  feed.append(top);
  for(const [i,item] of items.entries()){
   const post=el('details','notice-post');
   post.dataset.id=item.id;
   post.open=old && old.querySelector('details')?.dataset.id===items[0].id?expanded.has(item.id):i===0;
   const heading=el('summary','notice-heading');
   if(item.priority)heading.append(el('span','level level-'+item.priority,copy[item.priority]));
   heading.append(el('bdi','',item.title));
   if(item.date){
    const stamp=el('time','',date.format(item.date)+' UTC');
    stamp.dateTime=new Date(item.date).toISOString();
    heading.append(stamp);
   }
   post.append(heading);
   const body=el('div','notice-message');
   const text=el('p','',item.body);text.dir='auto';body.append(text);
   if(item.image){
    const img=el('img','');
    img.loading='lazy';img.referrerPolicy='no-referrer';img.alt=item.alt;
    img.onerror=()=>img.replaceWith(document.createTextNode(item.alt));
    img.src=item.image;body.append(img);
   }
   post.append(body);feed.append(post);
  }
  box.append(feed);
  if(!old&&feed.open)box.scrollIntoView({block:'start'});
  if(active!==null){
   const target=[...feed.querySelectorAll('details')].find(d=>d.dataset.id===active);
   (target?.firstChild || top).focus({preventScroll:true});
  }
 };
}
