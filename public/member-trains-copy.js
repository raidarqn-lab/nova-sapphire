import {dashboardCopy} from './member-copy-dashboard.js';
import {guideUI} from './alliance-guide-copy.js?v=zh-1';
import {posterLabels} from './night-express.mjs?v=swaps-1';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';

// Role, time, search and schedule terminology is shared with the existing
// Passport reports and guide. Each line below is one additional set of labels.
const strings = {pl:["Potwierdzone rotacje|Moja historia|Historia Sojuszu|Twój następny pociąg|Brak nadchodzących przydziałów|Moje przejazdy · Od początku", "Pociąg|Wszystkie pociągi|Nagrody|Rotacja Sojuszu|Rola|Pasażerowie|Data", "Karty|Szukaj nazwy lub daty|Pokaż więcej|Brak potwierdzonych odjazdów", "Liczbę pasażerów podajemy dla każdego odjazdu. Tylko Ty widzisz swój wagon w sekcji Moja historia."],

  en: [
    'Confirmed rotations|My history|Alliance history|Your next train|No upcoming assignment|My trips · All time',
    'Train|All trains|Awards|Alliance rotation|Role|Passengers|Date',
    'Cards|Search name or date|Show more|No confirmed departures ahead',
    'Passenger totals are shown by departure. Only you can see your carriage in My history.'
  ],
  ar: [
    'المناوبات المؤكدة|سجلي|سجل التحالف|قطارك القادم|لا يوجد دور قادم|رحلاتي · كل الفترات',
    'القطار|كل القطارات|الجوائز|تناوب التحالف|الدور|الركاب|التاريخ',
    'بطاقات|ابحث بالاسم أو التاريخ|عرض المزيد|لا توجد رحلات قادمة مؤكدة',
    'يظهر عدد الركاب لكل رحلة. يمكنك وحدك رؤية رقم عربتك في سجلك.'
  ],
  de: [
    'Bestätigte Einsätze|Mein Verlauf|Allianz-Chronik|Dein nächster Zug|Kein Einsatz geplant|Meine Fahrten · Gesamt',
    'Zug|Alle Züge|Prämien|Allianzrotation|Rolle|Fahrgäste|Datum',
    'Karten|Name oder Datum suchen|Mehr anzeigen|Keine weiteren Abfahrten bestätigt',
    'Die Fahrgastzahl wird pro Abfahrt angezeigt. Nur du siehst deine Wagennummer in deinem Verlauf.'
  ],
  es: [
    'Turnos confirmados|Mi historial|Historial de la alianza|Tu próximo tren|Sin turno próximo|Mis viajes · Total',
    'Tren|Todos los trenes|Premios|Rotación de la alianza|Función|Pasajeros|Fecha',
    'Tarjetas|Buscar por nombre o fecha|Ver más|No hay salidas próximas confirmadas',
    'Se muestra el total de pasajeros por salida. Solo tú puedes ver tu vagón en Mi historial.'
  ],
  fr: [
    'Tours confirmés|Mon historique|Historique de l’alliance|Ton prochain train|Aucun tour prévu|Mes trajets · Total',
    'Train|Tous les trains|Récompenses|Rotation de l’alliance|Rôle|Passagers|Date',
    'Cartes|Rechercher par nom ou date|Voir plus|Aucun départ à venir confirmé',
    'Le nombre de passagers est indiqué par départ. Toi seul peux voir ton wagon dans ton historique.'
  ],
  id: [
    'Giliran terkonfirmasi|Riwayat saya|Riwayat aliansi|Kereta berikutnya untukmu|Belum ada giliran berikutnya|Perjalanan saya · Total',
    'Kereta|Semua kereta|Penghargaan|Rotasi aliansi|Peran|Penumpang|Tanggal',
    'Kartu|Cari nama atau tanggal|Lihat lainnya|Belum ada keberangkatan berikutnya yang dikonfirmasi',
    'Jumlah penumpang ditampilkan per keberangkatan. Hanya kamu yang dapat melihat gerbongmu di Riwayat saya.'
  ],
  ko: [
    '확정 순번|내 기록|연맹 기록|내 다음 열차|예정된 배정 없음|내 탑승 기록 · 전체',
    '열차|모든 열차|보상|연맹 순환|역할|승객 수|날짜',
    '카드|이름 또는 날짜 검색|더 보기|예정된 출발이 없습니다',
    '각 출발 시간별 승객 수가 표시됩니다. 내 기록에서 객차 번호는 본인만 확인할 수 있습니다.'
  ],
  pt: [
    'Turnos confirmados|Meu histórico|Histórico da aliança|Seu próximo trem|Nenhum turno agendado|Minhas viagens · Total',
    'Trem|Todos os trens|Prêmios|Rodízio da aliança|Função|Passageiros|Data',
    'Cartões|Buscar por nome ou data|Ver mais|Nenhuma partida futura confirmada',
    'O total de passageiros é mostrado por partida. Só você pode ver seu vagão em Meu histórico.'
  ],
  vi: [
    'Lượt đã xác nhận|Lịch sử của tôi|Lịch sử liên minh|Chuyến tàu tiếp theo của bạn|Chưa có lượt sắp tới|Lượt đi của tôi · Tổng cộng',
    'Tàu|Tất cả tàu|Phần thưởng|Luân phiên liên minh|Vai trò|Số hành khách|Ngày',
    'Thẻ|Tìm theo tên hoặc ngày|Xem thêm|Chưa có chuyến sắp tới được xác nhận',
    'Số hành khách hiển thị theo từng chuyến. Chỉ bạn mới xem được số toa của mình trong Lịch sử của tôi.'
  ],
  'zh-CN': [
    '已确认轮值|我的记录|联盟记录|我的下一班列车|暂无后续安排|我的乘车记录 · 全部',
    '列车|全部列车|奖励|联盟轮值|身份|乘客人数|日期',
    '卡片|搜索名称或日期|显示更多|暂无已确认的发车安排',
    '按班次显示乘客总数。只有你能在「我的记录」中查看自己的车厢号。'
  ],
  'zh-TW': [
    '已確認輪值|我的紀錄|聯盟紀錄|我的下一班列車|暫無後續安排|我的乘車紀錄 · 全部',
    '列車|全部列車|獎勵|聯盟輪值|身分|乘客人數|日期',
    '卡片|搜尋名稱或日期|顯示更多|暫無已確認的發車安排',
    '依班次顯示乘客總數。只有你能在「我的紀錄」中查看自己的車廂號。'
  ]
};

export function trainLabels(language) {
  const lang = Object.hasOwn(strings, language) ? language : 'en';
  const [tabs, terms, tools, privacy] = strings[lang];
  const [rotations, mine, alliance, next, noNext, trips] = tabs.split('|');
  const [train, allTypes, awards, rotation, roleLabel, passengers, day] = terms.split('|');
  const [cards, search, more, noDepartures] = tools.split('|');
  const c = copy(lang), controls = controlsCopy(lang), {oldest, newest: latest} = dashboardCopy(lang);
  const date = new Intl.DateTimeFormat(lang, {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});
  return {
    lang, scopes: {rotations, mine, alliance}, next, noNext, trips, train, allTypes,
    type: {awards, rotation}, roleLabel, passengers, day, cards,
    oldest, latest, search, more, noDepartures, privacy, you: c[13], empty: c[16],
    role: {conductor: c[19], vip: 'VIP', passenger: c[20]}, carriage: c[21], allRoles: c[33],
    serverTime: c[23] + ' UTC−2', allDates: c[17], days: c[18],
    name: controls[1], sort: controls[0], shown: controls[30], clear: controls[31],
    schedule: posterLabels(lang)[6], rules: guideUI[lang][6],
    date: value => date.format(new Date(value + 'T00:00Z'))
  };
}
