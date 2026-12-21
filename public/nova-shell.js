import {briefCopy} from './passport-briefing.js?v=dashboard-1';
import {el,button} from './member-ui.js';

const labels={
 en:['Daily brief','Favourites','Player stats','Portal updates'],
 fr:['Point du jour','Favoris','Statistiques du joueur','Nouveautés du portail'],
 es:['Resumen del día','Favoritos','Estadísticas del jugador','Novedades del portal'],
 pt:['Resumo do dia','Favoritos','Estatísticas do jogador','Novidades do portal'],
 de:['Tagesbrief','Favoriten','Spielerwerte','Portalneuigkeiten'],
 id:['Ringkasan hari ini','Favorit','Statistik pemain','Pembaruan portal'],
 vi:['Bản tin hôm nay','Yêu thích','Chỉ số người chơi','Cập nhật cổng thông tin'],
 ko:['오늘의 소식','즐겨찾기','플레이어 통계','포털 업데이트'],
 ar:['موجز اليوم','المفضلة','إحصائيات اللاعب','تحديثات البوابة'],
 'zh-CN':['今日简报','收藏','玩家数据','门户更新'],
 'zh-TW':['今日簡報','收藏','玩家數據','入口網站更新']
};

const updates={
 en:'Open the train schedule or your Storm lineups from the daily brief. Expand alliance announcements to read and filter messages. In Weekly, choose a week to see VS and donation totals together. Search for a player or select Show my row.',
 fr:'Ouvrez les horaires des trains ou les équipes des tempêtes depuis le point du jour. Dépliez les annonces pour lire et filtrer les messages. Dans les résultats hebdomadaires, choisissez une semaine pour voir les totaux VS et les dons. Recherchez un joueur ou retrouvez votre ligne.',
 es:'Abre el horario de trenes o las alineaciones de las tormentas en el resumen del día. Despliega los anuncios para leer y filtrar mensajes. Elige una semana para ver juntos los puntos VS y las donaciones. Busca un jugador o muestra tu fila.',
 pt:'Abra os horários dos trens ou as escalações das tempestades no resumo diário. Expanda os avisos para ler e filtrar as mensagens. Escolha uma semana para ver os totais de VS e doações juntos. Procure um jogador ou mostre sua linha.',
 de:'Öffne im Tagesbrief den Fahrplan oder die Sturmaufstellungen. Klappe die Ankündigungen auf, um Nachrichten zu lesen und zu filtern. Wähle eine Woche für die VS-Punkte und Spenden aus. Suche nach einem Spieler oder zeige deine Zeile an.',
 id:'Buka jadwal kereta atau susunan tim badai dari ringkasan hari ini. Buka pengumuman untuk membaca dan menyaring pesan. Pilih minggu untuk melihat total VS dan donasi. Cari pemain atau tampilkan barismu.',
 vi:'Mở lịch tàu hoặc đội hình Bão từ bản tin hôm nay. Mở rộng thông báo để đọc và lọc tin nhắn. Chọn tuần để xem tổng điểm VS và đóng góp. Tìm người chơi hoặc xem dòng của bạn.',
 ko:'오늘의 요약에서 열차 시간표와 폭풍 팀 편성을 확인하세요. 연맹 공지를 펼쳐 메시지를 읽고 필터링할 수 있습니다. 주를 선택하면 VS 점수와 기부 총액이 함께 표시됩니다. 플레이어를 검색하거나 내 행을 확인하세요.',
 ar:'افتح جدول القطار أو تشكيلات العواصف من الملخص اليومي. وسّع إعلانات التحالف لقراءة الرسائل وتصفيتها. اختر أسبوعًا لعرض مجموع نقاط VS والتبرعات معًا. ابحث عن لاعب أو اعرض صفّك.',
 'zh-CN':'在每日简报中查看列车时刻表和风暴阵容。展开联盟公告即可查看和筛选消息。选择一周，同时查看该周的 VS 总分和捐献总额。可搜索玩家或定位到自己所在的行。',
 'zh-TW':'在每日簡報中查看列車時刻表和風暴陣容。展開聯盟公告即可查看和篩選訊息。選擇一週，同時查看該週的 VS 總分與捐獻總額。可搜尋玩家或找到自己所在的列。'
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
 const heading=el('strong');
 const favs=['vs','donations'].map(key=>{
  const b=button('',()=>performance.open(key,'week'));
  b.dataset.shortcut=key;
  return b;
 });
 group.append(heading,...favs,nav.querySelector('.season-prep'));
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
 const notes=el('details','nv-updates');
 notes.append(el('summary'),el('p'));
 document.querySelector('.site-foot').prepend(notes);
 const menu=document.querySelector('.brief-menu');
 nav.id='nv-nav';menu.setAttribute('aria-controls',nav.id);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('brief-open')&&!document.querySelector('dialog[open]')){
   menu.click();
  }
 });
 return lang=>{
  const [brief,shortcuts,player,changes]=labels[lang]||labels.en;
  title.textContent=brief;
  notes.firstChild.textContent=changes;
  notes.lastChild.textContent=updates[lang]||updates.en;
  heading.textContent=shortcuts;
  fold.textContent=player;
  const copy=briefCopy(lang);
  favs.forEach((b,i)=>b.textContent=copy[i+6]);
 };
}
