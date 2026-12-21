import {dashboardCopy} from './member-copy-dashboard.js';
import {copy} from './performance-copy.js';
import {controlsCopy} from './performance-controls-copy.js';
import {meteorLabels} from './passport-meteorite.js?v=1';
import {seatLabels,stormLabels} from './passport-storms.js?v=dashboard-1';

// Use the existing Passport dictionaries for shared terms and the Hub's
// game glossary for event names and battle point categories for imported results.
// Storm request wording follows game terms 458004 and YiBianJinQu_participants_tips_7.
// Only a published starter or substitute assignment can use "confirmed".
const fields = 'meteorite|date|lineup|noSignup|guide|visibility|teams|role|published|battle|tactics|cooperation|win|loss|rank|player|noPoints|confirmed|requestUnknown|noLineup'.split('|');
const labels = {
  en: 'Meteorite Iron War|Event date|Lineup|No request recorded|How to request a place in game|Only the published lineup confirms your place. Until the event is marked complete, you can see only your own request.|All teams|Role|Lineup order|Battle|Tactics|Cooperation|Win|Loss|Rank|Player|No points reported yet|Place confirmed|Request status unavailable|No published lineup',
  fr: 'Guerre de Fer de Météorite|Date de l’événement|Composition|Aucune demande enregistrée|Comment demander à participer en jeu|Seule la composition publiée confirme votre place. Tant que l’événement n’est pas marqué comme terminé, vous ne voyez que votre demande.|Toutes les équipes|Rôle|Ordre de la liste|Combat|Tactique|Coopération|Victoire|Défaite|Rang|Joueur|Pas encore de points publiés|Place confirmée|Statut de la demande indisponible|Aucune composition publiée',
  de: 'Meteoreisenkrieg|Ereignisdatum|Aufstellung|Keine Anfrage erfasst|So fragst du im Spiel nach einem Platz|Erst die veröffentlichte Aufstellung bestätigt deinen Platz. Bis das Event als abgeschlossen markiert ist, siehst du nur deine eigene Anfrage.|Alle Teams|Rolle|Aufstellungsreihenfolge|Kampf|Taktik|Zusammenarbeit|Sieg|Niederlage|Rang|Spieler|Noch keine Punkte gemeldet|Platz bestätigt|Anfragestatus nicht verfügbar|Keine Aufstellung veröffentlicht',
  es: 'Guerra de Hierro de Meteorito|Fecha del evento|Alineación|Sin solicitud registrada|Cómo solicitar una plaza en el juego|Solo la alineación publicada confirma tu plaza. Hasta que el evento se marque como finalizado, solo verás tu propia solicitud.|Todos los equipos|Rol|Orden de la alineación|Batalla|Táctica|Cooperación|Victoria|Derrota|Puesto|Jugador|Aún no se han publicado los puntos|Plaza confirmada|Estado de la solicitud no disponible|Sin alineación publicada',
  pt: 'Guerra de Ferro Meteorito|Data do evento|Escalação|Nenhum pedido registrado|Como pedir uma vaga no jogo|Só a escalação publicada confirma sua vaga. Até o evento ser marcado como concluído, você só verá seu próprio pedido.|Todas as equipes|Função|Ordem da escalação|Batalha|Tática|Cooperação|Vitória|Derrota|Posição|Jogador|Nenhum ponto publicado ainda|Vaga confirmada|Status do pedido indisponível|Nenhuma escalação publicada',
  id: 'Perang Besi Meteorit|Tanggal acara|Susunan tim|Tidak ada permintaan tercatat|Cara meminta tempat di dalam gim|Posisimu baru pasti setelah namamu muncul di susunan tim yang diterbitkan. Hingga acara ditandai selesai, kamu hanya bisa melihat permintaanmu sendiri.|Semua tim|Peran|Urutan susunan tim|Pertempuran|Taktik|Kerja sama|Menang|Kalah|Peringkat|Pemain|Poin belum diumumkan|Posisi dikonfirmasi|Status permintaan tidak tersedia|Susunan tim belum diterbitkan',
  vi: 'Chiến Tranh Đoạt Đá Sắt|Ngày diễn ra sự kiện|Đội hình|Chưa ghi nhận yêu cầu|Cách yêu cầu ra trận trong trò chơi|Vị trí của bạn chỉ được xác nhận khi bạn có tên trong đội hình đã công bố. Bạn chỉ thấy yêu cầu của mình cho đến khi sự kiện được đánh dấu là đã kết thúc.|Tất cả đội|Vai trò|Thứ tự đội hình|Chiến đấu|Chiến thuật|Phối hợp|Thắng|Thua|Hạng|Người chơi|Chưa có điểm được công bố|Đã xác nhận vị trí|Không có thông tin về yêu cầu|Không có đội hình được công bố',
  ko: '운철 쟁탈전|이벤트 날짜|참가 명단|요청 기록 없음|게임 내 출정 요청 방법|공개된 명단에 이름이 있어야 참가가 확정됩니다. 이벤트가 완료로 표시되기 전까지는 내 요청만 볼 수 있습니다.|전체 팀|역할|명단 순서|전투|전술|협력|승리|패배|순위|플레이어|점수 미공개|참가 확정|요청 상태 확인 불가|공개된 명단 없음',
  ar: 'معركة الحديد النيزكي|تاريخ الفعالية|التشكيلة|لا يوجد طلب مسجّل|كيفية طلب المشاركة في اللعبة|يتأكد مقعدك فقط عند ظهور اسمك في التشكيلة المنشورة. لن ترى سوى طلبك حتى يتم وضع علامة الاكتمال على الفعالية.|كل الفرق|الدور|ترتيب التشكيلة|المعركة|التكتيكات|التعاون|فوز|خسارة|الترتيب|اللاعب|لم تُنشر النقاط بعد|تم تأكيد مقعدك|حالة الطلب غير متاحة|لا توجد تشكيلة منشورة',
  'zh-CN': '陨铁争夺战|活动日期|出战阵容|暂无申请记录|如何在游戏中申请出战|只有列入已公布的阵容才算确认席位。活动标记为已结束前，你只能看到自己的申请。|全部队伍|角色|阵容顺序|战斗|战术|协作|胜|负|排名|玩家|暂未公布积分|席位已确认|无法查看申请状态|暂无已公布的阵容',
  'zh-TW': '隕鐵爭奪戰|活動日期|出戰陣容|暫無申請紀錄|如何在遊戲中申請出戰|只有列入已公布的陣容才算確認席位。活動標記為已結束前，你只能看到自己的申請。|全部隊伍|角色|陣容順序|戰鬥|戰術|協作|勝|負|排名|玩家|暫未公布積分|席位已確認|無法查看申請狀態|暫無已公布的陣容'
};

export function eventLabels(lang) {
  const {signed:requested,pending:noSeat,opponent} = dashboardCopy(lang);
  const local = (labels[lang] || labels.en).split('|');
  const c = copy(lang), t = controlsCopy(lang), storm = stormLabels(lang), seat = seatLabels(lang);
  const [players,alliances,server,you,searchAll,gaps] = meteorLabels(lang);
  return {
    ...Object.fromEntries(fields.map((key,i) => [key,local[i]])),
    requested,noSeat,opponent,players,alliances,server,you,searchAll,gaps,
    canyon:storm[1],desert:storm[2],team:storm[3],serverTime:storm[4],timePending:storm[8],
    noMatches:storm[10],pending:storm[11],starter:seat[1],sub:seat[2],
    signup:c[3],alliance:c[4],progress:c[8],best:c[10],jump:c[14],search:c[15],empty:c[16],
    round1:c[31]+' '+(1).toLocaleString(lang),round2:c[31]+' '+(2).toLocaleString(lang),
    listed:c[32],roles:c[33],noResult:c[37],points:c[42],
    sort:t[0],name:t[1],club:t[8],status:t[9],shown:t[30],clear:t[31]
  };
}
