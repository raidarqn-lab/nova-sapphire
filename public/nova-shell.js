import {getMemberSession} from './member-session.js?v=manual-20261023';
import {overviewSearch} from './member-overview.js';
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
 en:'Open the coffee factory guide from Alliance announcements to compare upgrade steps with or without a Weekly Pass. You can use the menu as soon as the page opens. Reopening a page brings it gently into view. On the Daily brief, the train schedule is available while announcements load. For instant transitions, turn on reduced motion on your device. Weekly results and the train schedule load separately. If an update fails, check the time shown and retry just that section. Weekly now links back to your private graph. Two recorded weeks fill the chart. Open Announcements to read notices, find pinned messages or search loaded posts. On Home, select a week to compare VS or donations with the alliance median. Only you see your daily VS and caps on Hold weeks. My journey opens your records. Alliance shows confirmed results.',
 fr:'Ouvrez le guide des usines de café dans les annonces de l’alliance pour comparer les étapes avec ou sans pass hebdomadaire. Le menu est utilisable dès l’ouverture de la page. Les pages se rouvrent en douceur. Les horaires du train restent accessibles dans le point du jour pendant le chargement des annonces. Pour des transitions instantanées, activez la réduction des animations sur votre appareil. Les résultats de la semaine et les horaires du train se chargent séparément. En cas d’échec, vérifiez l’heure affichée et relancez uniquement cette section. Revenez à votre graphique privé depuis les résultats hebdomadaires. Deux semaines enregistrées occupent toute la largeur. Ouvrez Annonces pour lire les avis, les messages épinglés ou rechercher un message chargé. Sur l’accueil, comparez vos VS ou dons à la médiane de l’alliance par semaine. Vous seul voyez vos VS quotidiens et plafonds en semaine de réserve. Mon parcours réunit vos records et Alliance les résultats confirmés.',
 es:'Abre la guía de fábricas de café desde los anuncios de la alianza para comparar las mejoras con y sin pase semanal. Puedes usar el menú al abrir la página. Al volver a abrir una página, aparece suavemente. En el resumen del día puedes consultar el horario del tren mientras se cargan los anuncios. Para ver los cambios al instante, activa la opción de reducir el movimiento en tu dispositivo. Los resultados semanales y el horario del tren se cargan por separado. Si falla una actualización, revisa la hora indicada y vuelve a cargar solo esa sección. Vuelve a tu gráfico privado desde los resultados semanales. Dos semanas registradas ocupan todo el ancho. Abre Anuncios para leer avisos, ver mensajes fijados o buscar entre los cargados. En Inicio compara tus VS o donaciones con la mediana semanal. Solo tú ves tus VS diarios y límites en semanas de ahorro. Mi trayectoria reúne tus récords y Alianza los resultados confirmados.',
 pt:'Abra o guia de fábricas de café nos avisos da aliança para comparar as melhorias com e sem o passe semanal. Você pode usar o menu assim que a página abrir. Ao reabrir uma página, ela aparece suavemente. No resumo do dia, você pode consultar os horários do trem enquanto os avisos carregam. Para transições instantâneas, ative a redução de movimento no dispositivo. Os resultados semanais e os horários do trem carregam separadamente. Se a atualização falhar, confira o horário exibido e recarregue só aquela seção. Volte ao gráfico privado pelos resultados semanais. Duas semanas registradas ocupam toda a largura. Abra Avisos para ler comunicados, ver mensagens fixadas ou pesquisar nas carregadas. No início, compare VS ou doações com a mediana semanal. Só você vê seus VS diários e limites nas semanas de economia. Minha trajetória mostra seus recordes e Aliança os resultados confirmados.',
 de:'Öffne den Kaffeefabriken-Guide in den Allianzankündigungen und vergleiche die Ausbauschritte mit und ohne Wochenpass. Das Menü ist gleich beim Öffnen der Seite verfügbar. Beim erneuten Öffnen blenden sich die Seiten sanft ein. Im Tagesbrief kannst du den Zugfahrplan aufrufen, während die Ankündigungen laden. Für sofortige Übergänge aktiviere „Bewegung reduzieren“ auf deinem Gerät. Wochenergebnisse und Zugfahrplan laden getrennt. Schlägt eine Aktualisierung fehl, prüfe die angezeigte Uhrzeit und lade nur diesen Bereich neu. Über die Wochenansicht geht es zurück zu deinem privaten Diagramm. Zwei erfasste Wochen nutzen die volle Breite. Unter Ankündigungen findest du Hinweise, angeheftete Beiträge und eine Suche für geladene Nachrichten. Vergleiche auf der Startseite VS oder Spenden mit dem Wochenmedian. Nur du siehst deine täglichen VS und Obergrenzen in Sparwochen. Mein Weg zeigt Rekorde, Allianz bestätigte Ergebnisse.',
 id:'Buka panduan pabrik kopi di pengumuman aliansi untuk membandingkan tahapan peningkatan dengan dan tanpa Pass Mingguan. Menu dapat digunakan begitu halaman terbuka. Halaman muncul perlahan saat dibuka kembali. Di ringkasan hari ini, Anda dapat membuka jadwal kereta saat pengumuman masih dimuat. Untuk transisi instan, aktifkan pengaturan kurangi gerakan di perangkat Anda. Hasil mingguan dan jadwal kereta dimuat terpisah. Jika pembaruan gagal, periksa waktu yang ditampilkan dan coba muat ulang bagian itu saja. Buka kembali grafik pribadimu dari hasil mingguan. Dua pekan tercatat memenuhi lebar grafik. Buka Pengumuman untuk membaca pemberitahuan, melihat sematan atau mencari pesan yang dimuat. Di Beranda bandingkan VS atau donasi dengan median mingguan. Hanya kamu yang melihat VS harian dan batasmu saat pekan hemat. Lihat rekor di Perjalananku dan hasil terkonfirmasi di Aliansi.',
 vi:'Mở hướng dẫn xưởng cà phê trong thông báo liên minh để so sánh các bước nâng cấp khi có và không có thẻ tuần. Bạn có thể dùng menu ngay khi mở trang. Trang hiện lên nhẹ nhàng khi bạn mở lại. Bạn có thể xem lịch tàu trong mục Tóm tắt hôm nay khi thông báo đang tải. Để chuyển mục tức thì, hãy bật chế độ giảm chuyển động trên thiết bị. Kết quả tuần và lịch tàu được tải riêng. Nếu cập nhật không thành công, hãy kiểm tra thời gian hiển thị và chỉ tải lại mục đó. Mở lại biểu đồ riêng từ kết quả tuần. Hai tuần có dữ liệu sẽ trải hết chiều rộng biểu đồ. Mở Thông báo để đọc tin, xem tin ghim hoặc tìm trong tin đã tải. Tại Trang chủ, so sánh VS hoặc đóng góp với trung vị tuần. Chỉ bạn thấy điểm VS và giới hạn hằng ngày của mình trong tuần tiết kiệm. Xem kỷ lục trong Hành trình của tôi và kết quả đã xác nhận trong Liên minh.',
 ko:'연맹 공지에서 커피 공장 가이드를 열어 주간 패스 보유 여부에 따른 업그레이드 순서를 비교하세요. 페이지가 열리면 바로 메뉴를 사용할 수 있습니다. 페이지를 다시 열면 부드럽게 나타납니다. 오늘의 소식에서 공지를 불러오는 동안에도 열차 시간표를 열 수 있습니다. 전환 효과를 끄려면 기기에서 동작 줄이기를 켜세요. 주간 결과와 열차 시간표를 따로 불러옵니다. 업데이트에 실패하면 표시된 시각을 확인하고 해당 항목만 다시 불러오세요. 주간 결과에서 내 그래프로 돌아갈 수 있습니다. 기록된 두 주가 그래프 너비에 맞춰 표시됩니다. 공지에서 소식과 고정 메시지를 읽고 불러온 메시지를 검색하세요. 홈에서 주간 VS 또는 기부를 연맹 중앙값과 비교하세요. 절약 주간의 내 일일 VS와 상한은 나만 볼 수 있습니다. 나의 여정에서 개인 기록을, 연맹에서 확정된 결과를 확인하세요.',
 ar:'افتح دليل مصانع القهوة من إعلانات التحالف لمقارنة خطوات الترقية مع البطاقة الأسبوعية وبدونها. يمكنك استخدام القائمة فور فتح الصفحة. تظهر الصفحة بسلاسة عند فتحها مجددًا. يمكنك فتح جدول القطار في موجز اليوم أثناء تحميل الإعلانات. للانتقال الفوري، فعّل خيار تقليل الحركة على جهازك. تُحمّل النتائج الأسبوعية وجدول القطار كلٌّ على حدة. إذا تعذّر التحديث، تحقّق من الوقت المعروض وأعد تحميل ذلك القسم فقط. يمكنك الرجوع إلى الرسم البياني الخاص من النتائج الأسبوعية. يظهر الأسبوعان المسجّلان بعرض الرسم كاملًا. افتح الإعلانات لقراءة التنبيهات والرسائل المثبتة أو البحث في الرسائل المحمّلة. قارن نقاط VS أو التبرعات بالوسيط الأسبوعي من الرئيسية. أنت وحدك ترى نقاطك اليومية وحدودها في أسابيع التوفير. تجد سجلاتك في رحلتي والنتائج المؤكدة في التحالف.',
 'zh-CN':'从联盟公告打开咖啡工厂攻略，对比有无赛季周卡时的升级步骤。 页面打开后即可使用菜单。重新打开页面时，内容会平滑淡入。加载公告时，你仍可在今日简报中查看列车时刻表。如需即时切换，请在设备上启用“减少动态效果”。 每周成绩和列车时刻表会分别加载。更新失败时，请查看上次更新的时间，再单独重试该部分。 在每周成绩中可返回个人图表。两周的记录将占满图表宽度。 打开公告阅读通知、查看置顶消息或搜索已加载的消息。在首页选择一周，将 VS 或捐献与联盟中位数比较。储备周的个人每日 VS 和上限仅自己可见。在我的历程中查看个人纪录，在联盟中查看已确认的结果。',
 'zh-TW':'從聯盟公告開啟咖啡工廠攻略，比較有無賽季週卡時的升級步驟。 頁面開啟後即可使用選單。重新開啟頁面時，內容會平順淡入。載入公告時，你仍可在今日簡報中查看列車時刻表。如需即時切換，請在裝置上啟用「減少動態效果」。 每週成績和列車時刻表會分別載入。更新失敗時，請查看上次更新時間，再單獨重試該部分。 可從每週成績返回個人圖表。兩週的紀錄會使用整個圖表寬度。 開啟公告閱讀通知、查看置頂訊息或搜尋已載入的訊息。在首頁選擇週次，將 VS 或捐獻與聯盟中位數比較。儲備週的個人每日 VS 和上限僅自己可見。在我的歷程查看個人紀錄，在聯盟查看已確認的結果。'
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
