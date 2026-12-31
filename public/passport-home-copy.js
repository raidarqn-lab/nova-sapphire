// Navigation, actions and weekly headings. Train labels come from the poster.
const labels={pl:"Strona główna|Dane gracza|Rozwój|Zasady i wytyczne|Witaj|Aktualizuj dane|Cały tydzień|Jeden dzień|Liderzy tygodnia|Pojedynek Sojuszu|Czekamy na wyniki|Pokaż wszystko|Pokaż mniej|Miejsce w wydarzeniu|Następny tydzień|Dzisiaj",

 en:'Home|Player Details|Growth|Rules & Guidelines|Welcome|Update my details|Full week|One day|Weekly leaders|Alliance Duel|Awaiting results|Show all|Show less|Event rank|Next week|Today',
 fr:'Accueil|Profil du joueur|Progression|Règles et conseils|Bienvenue|Modifier mon profil|Semaine entière|Un jour|Meilleurs de la semaine|Duel d’alliance|Résultats en attente|Tout afficher|Réduire|Rang de l’événement|Semaine prochaine|Aujourd’hui',
 es:'Inicio|Datos del jugador|Progreso|Reglas y pautas|Bienvenido|Editar mis datos|Semana completa|Un día|Líderes de la semana|Duelo de alianzas|Resultados pendientes|Ver todo|Ver menos|Puesto en el evento|Próxima semana|Hoy',
 pt:'Início|Dados do jogador|Progresso|Regras e diretrizes|Boas-vindas|Editar meus dados|Semana completa|Um dia|Destaques da semana|Duelo de alianças|Aguardando resultados|Mostrar tudo|Mostrar menos|Posição no evento|Próxima semana|Hoje',
 de:'Start|Spielerdaten|Fortschritt|Regeln und Leitlinien|Willkommen|Meine Daten bearbeiten|Ganze Woche|Ein Tag|Beste der Woche|Allianzduell|Ergebnisse ausstehend|Alle anzeigen|Weniger anzeigen|Eventplatz|Nächste Woche|Heute',
 id:'Beranda|Data pemain|Perkembangan|Aturan dan panduan|Selamat datang|Perbarui data saya|Seminggu penuh|Satu hari|Peringkat mingguan|Duel Aliansi|Menunggu hasil|Tampilkan semua|Tampilkan lebih sedikit|Peringkat acara|Minggu depan|Hari ini',
 vi:'Trang chủ|Thông tin người chơi|Tiến trình|Quy định và hướng dẫn|Chào mừng|Cập nhật thông tin|Cả tuần|Một ngày|Dẫn đầu tuần|Đấu liên minh|Đang chờ kết quả|Xem tất cả|Thu gọn|Hạng sự kiện|Tuần tới|Hôm nay',
 ar:'الرئيسية|بيانات اللاعب|التقدم|القواعد والإرشادات|مرحبًا|تحديث بياناتي|الأسبوع كاملًا|يوم واحد|متصدرو الأسبوع|مبارزة التحالف|بانتظار النتائج|عرض الكل|عرض أقل|ترتيب الفعالية|الأسبوع المقبل|اليوم',
 ko:'홈|플레이어 정보|성장|규칙 및 지침|환영합니다|내 정보 수정|주간 일정|하루 일정|주간 순위|연맹 대결|결과 대기 중|모두 보기|접기|이벤트 순위|다음 주|오늘',
 'zh-CN':'首页|玩家资料|成长|规则与指南|欢迎|更新我的资料|查看整周|查看单日|每周排行榜|联盟对决|等待结果|查看全部|收起|活动排名|下周|今天',
 'zh-TW':'首頁|玩家資料|成長|規則與指南|歡迎|更新我的資料|查看整週|查看單日|每週排行榜|聯盟對決|等待結果|查看全部|收起|活動排名|下週|今天'
};
export const homeCopy=lang=>(labels[lang]||labels.en).split('|');
