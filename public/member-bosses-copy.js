import {dashboardCopy} from './member-copy-dashboard.js';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {eventLabels} from './member-events-copy.js';

// Match the Hub's Code Boss and Rampage Bosses labels. "Event" is a recorded
// overall board, never the sum of the individual damage snapshots shown here.
const keys = 'boss rampage damage target event history query source tool mail notice'.split(' ');
const words = {pl:"Kod Boss|Wściekły boss|Obrażenia|Boss|Ranking wydarzenia|Historia uszkodzeń|Data przeszukania, ranga lub uszkodzenia|Źródło|Ranking serwerów|Wiadomości|Każdy odczyt pokazuje, że w tym czasie zostały zarejestrowane uszkodzenia. Odczyty nie są dodawane do siebie.",

  en:'Code Boss|Rampage Bosses|Damage|Boss|Event ranking|Damage history|Search date, rank or damage|Source|Server ranking|Mail|Each reading shows your recorded damage at that time. Readings are not added together.',
  fr:'Boss de code|Boss Déchaînés|Dégâts|Boss|Classement de l’événement|Historique des dégâts|Date, rang ou dégâts|Source|Classement du serveur|Courrier|Chaque relevé indique vos dégâts à cet instant. Les relevés ne se cumulent pas.',
  de:'Code-Boss|Amok-Bosse|Schaden|Boss|Eventrangliste|Schadensverlauf|Datum, Rang oder Schaden suchen|Quelle|Serverrangliste|Post|Jede Messung zeigt deinen Schaden zu diesem Zeitpunkt. Die Messwerte werden nicht addiert.',
  es:'Jefe de código|Jefe del Alboroto|Daño|Jefe|Clasificación del evento|Historial de daño|Buscar fecha, puesto o daño|Fuente|Clasificación del servidor|Correo|Cada registro muestra tu daño en ese momento. Los registros no se suman.',
  pt:'Chefe de código|Chefe Feroz|Dano|Chefe|Classificação do evento|Histórico de dano|Buscar data, posição ou dano|Fonte|Classificação do servidor|Correio|Cada registro mostra seu dano naquele momento. Os registros não são somados.',
  vi:'Boss mã|Thủ Lĩnh Cuồng Bạo|Sát thương|Trùm|Xếp hạng sự kiện|Lịch sử sát thương|Tìm ngày, hạng hoặc sát thương|Nguồn|Xếp hạng máy chủ|Thư|Mỗi lần ghi nhận cho biết sát thương của bạn vào thời điểm đó. Các số liệu không cộng dồn.',
  ko:'코드 보스|광란의 보스|피해량|보스|이벤트 순위|피해량 기록|날짜, 순위 또는 피해량 검색|출처|서버 순위|우편|각 기록은 해당 시점의 내 피해량입니다. 여러 기록을 합산하지 않습니다.',
  id:'Bos Kode|Bos Mengamuk|Kerusakan|Bos|Peringkat acara|Riwayat kerusakan|Cari tanggal, peringkat, atau kerusakan|Sumber|Peringkat server|Surat|Setiap catatan menunjukkan kerusakanmu pada waktu itu. Catatan tidak dijumlahkan.',
  ar:'زعيم الكود|الزعيم العنيف|الضرر|الزعيم|ترتيب الفعالية|سجل الضرر|بحث بالتاريخ أو الترتيب أو الضرر|المصدر|ترتيب الخادم|البريد|يعرض كل سجل الضرر الذي أحدثته في ذلك الوقت. لا تُجمع السجلات معًا.',
  'zh-CN':'代号首领|狂暴首领|伤害|首领|活动排名|伤害记录|搜索日期、排名或伤害|来源|服务器排名|邮件|每条记录都显示你在该时刻的伤害，各次记录不会相加。',
  'zh-TW':'代號首領|狂暴首領|傷害|首領|活動排名|傷害記錄|搜尋日期、排名或傷害|來源|伺服器排名|郵件|每筆記錄都顯示你在該時刻的傷害，各次記錄不會相加。'
};

export function bossLabels(lang) {
  const local = (words[lang] || words.en).split('|');
  const p = copy(lang),d = dashboardCopy(lang),e = eventLabels(lang),t = controlsCopy(lang);
  return {...Object.fromEntries(keys.map((k,i) => [k,local[i]])),
    latest:p[9],best:p[10],all:p[17],time:p[23],empty:p[37],newest:d.newest,oldest:d.oldest,
    rank:e.rank,date:e.date,sort:t[0],clear:t[31],shown:t[30],noMatches:e.noMatches};
}
