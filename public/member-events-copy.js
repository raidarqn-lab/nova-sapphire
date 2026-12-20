import {dashboardCopy} from './member-copy-dashboard.js';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {meteorLabels} from './passport-meteorite.js?v=1';
import {seatLabels,stormLabels} from './passport-storms.js?v=dashboard-1';

// Use the existing Passport dictionaries for shared terms and the Hub's
// game glossary for event names and battle point categories for imported results.
const fields = 'meteorite|date|lineup|noSignup|guide|visibility|teams|role|published|battle|tactics|cooperation|win|loss|rank|player|noPoints'.split('|');
const labels = {
  en: 'Meteorite Iron War|Event date|Confirmed lineup|No sign-up recorded|How to sign up in game|Until the event is marked complete, only your own sign-up is visible.|All teams|Role|Lineup order|Battle|Tactics|Cooperation|Win|Loss|Rank|Player|No points reported yet',
  fr: 'Guerre de Fer de Météorite|Date de l’événement|Composition confirmée|Aucune inscription enregistrée|Comment s’inscrire en jeu|Seule votre inscription est visible tant que l’événement n’est pas marqué comme terminé.|Toutes les équipes|Rôle|Ordre de la liste|Combat|Tactique|Coopération|Victoire|Défaite|Rang|Joueur|Pas encore de points publiés',
  de: 'Meteoreisenkrieg|Ereignisdatum|Bestätigte Aufstellung|Keine Anmeldung erfasst|So meldest du dich im Spiel an|Bis das Event als abgeschlossen markiert ist, siehst du nur deine eigene Anmeldung.|Alle Teams|Rolle|Aufstellungsreihenfolge|Kampf|Taktik|Zusammenarbeit|Sieg|Niederlage|Rang|Spieler|Noch keine Punkte gemeldet',
  es: 'Guerra de Hierro de Meteorito|Fecha del evento|Alineación confirmada|Sin inscripción registrada|Cómo inscribirse en el juego|Solo verás tu inscripción hasta que se marque el evento como finalizado.|Todos los equipos|Rol|Orden de la alineación|Batalla|Táctica|Cooperación|Victoria|Derrota|Puesto|Jugador|Aún no se han publicado los puntos',
  pt: 'Guerra de Ferro Meteorito|Data do evento|Escalação confirmada|Sem inscrição registrada|Como se inscrever no jogo|Até que o evento seja marcado como concluído, você só verá a sua inscrição.|Todas as equipes|Função|Ordem da escalação|Batalha|Tática|Cooperação|Vitória|Derrota|Posição|Jogador|Nenhum ponto publicado ainda',
  id: 'Perang Besi Meteorit|Tanggal acara|Susunan tim terkonfirmasi|Pendaftaran belum tercatat|Cara mendaftar di dalam gim|Hanya pendaftaranmu yang terlihat hingga acara ditandai selesai.|Semua tim|Peran|Urutan susunan tim|Pertempuran|Taktik|Kerja sama|Menang|Kalah|Peringkat|Pemain|Poin belum diumumkan',
  vi: 'Chiến Tranh Đoạt Đá Sắt|Ngày diễn ra sự kiện|Đội hình đã xác nhận|Chưa ghi nhận đăng ký|Cách đăng ký trong trò chơi|Bạn chỉ thấy đăng ký của mình cho đến khi sự kiện được đánh dấu là đã kết thúc.|Tất cả đội|Vai trò|Thứ tự đội hình|Chiến đấu|Chiến thuật|Phối hợp|Thắng|Thua|Hạng|Người chơi|Chưa có điểm được công bố',
  ko: '운철 쟁탈전|이벤트 날짜|확정 명단|신청 기록 없음|게임 내 신청 방법|이벤트가 완료로 표시되기 전까지는 내 신청만 볼 수 있습니다.|전체 팀|역할|명단 순서|전투|전술|협력|승리|패배|순위|플레이어|점수 미공개',
  ar: 'معركة الحديد النيزكي|تاريخ الفعالية|التشكيلة المؤكدة|لا يوجد تسجيل مسجّل|طريقة التسجيل داخل اللعبة|لن يظهر لك سوى تسجيلك حتى يتم تحديد الفعالية كمكتملة.|كل الفرق|الدور|ترتيب التشكيلة|المعركة|التكتيكات|التعاون|فوز|خسارة|الترتيب|اللاعب|لم تُنشر النقاط بعد',
  'zh-CN': '陨铁争夺战|活动日期|已确认阵容|暂无报名记录|如何在游戏中报名|活动标记为已结束前，你只能看到自己的报名。|全部队伍|角色|阵容顺序|战斗|战术|协作|胜|负|排名|玩家|暂未公布积分',
  'zh-TW': '隕鐵爭奪戰|活動日期|已確認陣容|暫無報名記錄|如何在遊戲中報名|活動標記為已結束前，你只能看到自己的報名。|全部隊伍|角色|陣容順序|戰鬥|戰術|協作|勝|負|排名|玩家|暫未公布積分'
};

export function eventLabels(lang) {
  const {signed,opponent} = dashboardCopy(lang);
  const local = (labels[lang] || labels.en).split('|');
  const c = copy(lang), t = controlsCopy(lang), storm = stormLabels(lang), seat = seatLabels(lang);
  const [players,alliances,server,you,searchAll,gaps] = meteorLabels(lang);
  return {
    ...Object.fromEntries(fields.map((key,i) => [key,local[i]])),
    signed,opponent,players,alliances,server,you,searchAll,gaps,
    canyon:storm[1],desert:storm[2],team:storm[3],serverTime:storm[4],timePending:storm[8],
    noMatches:storm[10],pending:storm[11],starter:seat[1],sub:seat[2],
    signup:c[3],alliance:c[4],progress:c[8],best:c[10],jump:c[14],search:c[15],empty:c[16],
    round1:c[31]+' '+(1).toLocaleString(lang),round2:c[31]+' '+(2).toLocaleString(lang),
    listed:c[32],roles:c[33],noResult:c[37],points:c[42],
    sort:t[0],name:t[1],club:t[8],status:t[9],shown:t[30],clear:t[31]
  };
}
