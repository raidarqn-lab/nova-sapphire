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
 en:'Start with the next train and your Storm assignments. Open Player stats for your latest numbers. In Weekly, select a point to inspect that week, or choose Rankings to switch between daily and weekly VS scores.',
 fr:'Consultez le prochain train et vos affectations aux tempêtes. Ouvrez les statistiques du joueur pour voir vos chiffres. Dans les résultats de la semaine, sélectionnez un point pour voir le détail ou passez au classement pour comparer les scores VS quotidiens et hebdomadaires.',
 es:'Consulta el próximo tren y tus asignaciones de Tormenta. Abre las estadísticas del jugador para ver tus cifras. En los resultados semanales, selecciona un punto para ver esa semana o abre la clasificación para alternar entre puntuaciones VS diarias y semanales.',
 pt:'Confira o próximo trem e suas equipes de Tempestade. Abra as estatísticas do jogador para ver seus números. Nos resultados semanais, escolha um ponto para ver a semana ou abra a classificação para alternar entre pontos VS diários e semanais.',
 de:'Sieh dir den nächsten Zug und deine Sturm-Einsätze an. Öffne die Spielerwerte für deine aktuellen Zahlen. Wähle in der Wochenansicht einen Punkt für die Details oder wechsle in der Rangliste zwischen täglichen und wöchentlichen VS-Punkten.',
 id:'Lihat kereta berikutnya dan tugas Badai. Buka statistik pemain untuk melihat angka terbaru. Di hasil mingguan, pilih titik untuk meninjau minggu itu atau buka peringkat untuk beralih antara skor VS harian dan mingguan.',
 vi:'Xem chuyến tàu tiếp theo và phân công trận Bão. Mở thống kê người chơi để xem chỉ số mới nhất. Trong kết quả tuần, chọn một điểm để xem tuần đó hoặc mở bảng xếp hạng để chuyển giữa điểm VS theo ngày và theo tuần.',
 ko:'다음 열차와 폭풍 전투 배정을 확인하세요. 플레이어 통계에서 최신 수치를 볼 수 있습니다. 주간 결과에서 그래프의 점을 선택하면 해당 주를 볼 수 있고, 순위에서는 일간 및 주간 VS 점수를 전환할 수 있습니다.',
 ar:'راجع القطار القادم ومهامك في العواصف. افتح إحصائيات اللاعب لرؤية أحدث أرقامك. في النتائج الأسبوعية، اختر نقطة لمراجعة الأسبوع أو افتح الترتيب للتبديل بين نقاط VS اليومية والأسبوعية.',
 'zh-CN':'首页可查看下一班列车和风暴战分组。展开玩家数据查看最新数值。在每周成绩中，选择图表上的点即可查看当周详情，也可以进入排行榜切换每日和每周 VS 积分。',
 'zh-TW':'首頁可查看下一班列車和風暴戰分組。展開玩家數據查看最新數值。在每週成績中，選擇圖表上的點即可查看當週詳情，也可以進入排行榜切換每日和每週 VS 積分。'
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
 toggle(matchMedia('(max-width:760px)').matches);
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
