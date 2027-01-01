import {copy} from './performance-copy.js';
const keys='private title vs median recorded missing hold win daily limit maximum uncapped report sample'.split(' ');
const messages={pl:"Widok prywatny|Twój tydzień w NvSP|Punkty VS|Mediana NvSP|Mediana wyników tygodniowych (liczba wyników: {n})|Brak mediany|Hold|Wygrana|Dzienne punkty VS|{n} Max|Limit dzienny|Bez limitu|Pokaż tydzień|Zapisane wyniki",

 en:'Private view|Your week in NvSP|VS points|NvSP median|Median of {n} recorded weekly totals|Median unavailable|Hold|Win|Daily VS|{n} max|Daily maximum|No cap|View week|Recorded totals',
 fr:'Vue privée|Votre semaine chez NvSP|Points VS|Médiane NvSP|Médiane des totaux hebdomadaires enregistrés ({n})|Médiane indisponible|Réserve|Victoire|VS par jour|{n} max.|Plafond quotidien|Sans plafond|Voir la semaine|Totaux enregistrés',
 es:'Vista privada|Tu semana en NvSP|Puntos VS|Mediana de NvSP|Mediana de los totales semanales registrados ({n})|Mediana no disponible|Ahorro|Victoria|VS diario|Máx. {n}|Máximo diario|Sin límite|Ver semana|Totales registrados',
 pt:'Visão privada|Sua semana na NvSP|Pontos VS|Mediana da NvSP|Mediana dos totais semanais registrados ({n})|Mediana indisponível|Reserva|Vitória|VS diário|Máx. {n}|Máximo diário|Sem limite|Ver semana|Totais registrados',
 de:'Private Ansicht|Deine Woche bei NvSP|VS-Punkte|NvSP-Median|Median der erfassten Wochensummen ({n})|Kein Median verfügbar|Sparen|Sieg|VS pro Tag|Max. {n}|Tageslimit|Kein Limit|Woche ansehen|Erfasste Summen',
 id:'Tampilan pribadi|Pekanmu di NvSP|Poin VS|Median NvSP|Median dari {n} total mingguan tercatat|Median tidak tersedia|Hemat|Menang|VS harian|Maks. {n}|Batas harian|Tanpa batas|Lihat pekan|Total tercatat',
 vi:'Riêng tư|Tuần của bạn ở NvSP|Điểm VS|Trung vị NvSP|Trung vị của {n} tổng điểm tuần đã ghi nhận|Chưa có trung vị|Giữ|Thắng|VS hằng ngày|Tối đa {n}|Giới hạn mỗi ngày|Không giới hạn|Xem tuần|Tổng đã ghi nhận',
 ko:'나만 보기|NvSP 나의 한 주|VS 점수|NvSP 중앙값|기록된 주간 합계 {n}개의 중앙값|중앙값 없음|절약|승리|일일 VS|최대 {n}|일일 상한|제한 없음|주간 보기|기록된 합계',
 ar:'عرض خاص|أسبوعك في NvSP|نقاط VS|وسيط NvSP|وسيط المجاميع الأسبوعية المسجّلة ({n})|الوسيط غير متاح|ادّخار|فوز|نقاط VS اليومية|بحد أقصى {n}|الحد اليومي|بلا حد|عرض الأسبوع|المجاميع المسجلة',
 'zh-CN':'仅自己可见|你在 NvSP 的一周|VS 积分|NvSP 中位数|已记录的 {n} 份周总分的中位数|暂无中位数|囤积|争胜|每日 VS|上限 {n}|每日上限|无上限|查看本周|已记录总分',
 'zh-TW':'僅自己可見|你在 NvSP 的一週|VS 積分|NvSP 中位數|已記錄的 {n} 筆週總分的中位數|暫無中位數|儲備|爭勝|每日 VS|上限 {n}|每日上限|無上限|查看該週|已記錄總分'
};
const navigation={pl:"Poprzedni tydzień|Następny tydzień|Tydzień w toku|Brak wyniku|Zakończone tygodnie",

 en:'Previous week|Next week|Week in progress|No total recorded|Completed weeks',
 fr:'Semaine précédente|Semaine suivante|Semaine en cours|Aucun total enregistré|Semaines terminées',
 es:'Semana anterior|Semana siguiente|Semana en curso|Sin total registrado|Semanas completas',
 pt:'Semana anterior|Próxima semana|Semana em andamento|Nenhum total registrado|Semanas concluídas',
 de:'Vorherige Woche|Nächste Woche|Laufende Woche|Noch kein Gesamtwert|Abgeschlossene Wochen',
 id:'Pekan sebelumnya|Pekan berikutnya|Pekan berjalan|Belum ada total tercatat|Pekan yang sudah selesai',
 vi:'Tuần trước|Tuần sau|Tuần đang diễn ra|Chưa có tổng số liệu|Các tuần đã kết thúc',
 ko:'이전 주|다음 주|이번 주 진행 중|기록된 합계 없음|지난주까지의 기록',
 ar:'الأسبوع السابق|الأسبوع التالي|الأسبوع الجاري|لم يُسجّل مجموع بعد|الأسابيع المكتملة',
 'zh-CN':'上一周|下一周|本周进行中|暂无总分记录|已结束的周次',
 'zh-TW':'上一週|下一週|本週進行中|尚無總分紀錄|已結束的週次'
};
export const loadError={pl:"Nie udało się wczytać wyników tygodnia.",

 en:'Weekly results couldn’t load.',fr:'Impossible de charger les résultats de la semaine.',es:'No se pudieron cargar los resultados semanales.',
 de:'Die Wochenergebnisse konnten nicht geladen werden.',pt:'Não foi possível carregar os resultados semanais.',
 vi:'Không thể tải kết quả tuần.',ko:'주간 결과를 불러오지 못했습니다.',id:'Hasil mingguan gagal dimuat.',
 ar:'تعذّر تحميل النتائج الأسبوعية.', 'zh-CN':'周成绩加载失败。','zh-TW':'無法載入每週成績。'
};
export function pulseCopy(lang){
 const text=(messages[lang]||messages.en).split('|'),p=copy(lang);
 const labels=Object.fromEntries(keys.map((key,i)=>[key,text[i]]));
 const [previous,next,partial,empty,history]=(navigation[lang]||navigation.en).split('|');
 const [hold,conserve,win,warning,high,low,minimum]=(notices[lang]||notices.en).split("|");
 const [good,above,below,live,unverified,missingDay]=(dailyLabels[lang]||dailyLabels.en).split('|');
 return {...labels,hold,conserve,win,warning,high,low,minimum,good,above,below,live,unverified,missingDay,you:p[13],donations:p[1],previous,next,partial,empty,history};
}

const notices={pl:"Oszczędzanie|Wygrana (oszczędzanie)|Wygrana (pełna mobilizacja)|UWAGA|O {n} powyżej limitu|O {n} poniżej minimum|{n} min",

 en:'Save|Win (conserve)|Win (push)|WARNING|{n} above maximum|{n} below minimum|{n} min',
 fr:'Économie|Victoire (économie)|Victoire (effort maximal)|ATTENTION|{n} au-dessus du plafond|{n} sous le minimum|Min. {n}',
 es:'Ahorro|Victoria (ahorro)|Victoria (a fondo)|AVISO|{n} sobre el máximo|{n} bajo el mínimo|Mín. {n}',
 pt:'Poupar|Vitória (poupar)|Vitória (força total)|ATENÇÃO|{n} acima do máximo|{n} abaixo do mínimo|Mín. {n}',
 de:'Sparen|Sieg (sparsam)|Sieg (Vollgas)|WARNUNG|{n} über dem Maximum|{n} unter dem Minimum|Min. {n}',
 id:'Hemat|Menang (hemat)|Menang (maksimal)|PERINGATAN|{n} di atas maksimum|{n} di bawah minimum|Min. {n}',
 vi:'Tích trữ|Thắng (tiết kiệm)|Thắng (hết sức)|CẢNH BÁO|Vượt mức tối đa {n}|Thiếu {n} so với mức tối thiểu|Tối thiểu {n}',
 ko:'절약|승리 (절약)|승리 (총력)|경고|상한 초과 {n}|최소 기준 미달 {n}|최소 {n}',
 ar:'توفير|فوز (توفير)|فوز (بكامل القوة)|تحذير|فوق الحد الأقصى بمقدار {n}|دون الحد الأدنى بمقدار {n}|الحد الأدنى {n}',
 'zh-CN':'储备|争胜（节省）|争胜（全力）|警告|超过上限 {n}|低于下限 {n}|下限 {n}',
 'zh-TW':'儲備|爭勝（節省）|爭勝（全力）|警告|超過上限 {n}|低於下限 {n}|下限 {n}'
};
const dailyLabels={
 en:'In range|Over|Under|In progress|Limits unavailable|No score recorded',
 de:'Im Zielbereich|Darüber|Darunter|Läuft|Grenzen unbekannt|Kein Wert erfasst',
 fr:'Dans la cible|Au-dessus|En dessous|En cours|Limites inconnues|Aucun score enregistré',
 es:'En rango|Por encima|Por debajo|En curso|Límites desconocidos|Sin puntuación registrada',
 pt:'Na meta|Acima|Abaixo|Em andamento|Limites indisponíveis|Sem pontuação registrada',
 pl:'W normie|Powyżej|Poniżej|W toku|Brak limitów|Brak wyniku',
 vi:'Đạt mục tiêu|Vượt|Thiếu|Đang diễn ra|Chưa rõ giới hạn|Chưa ghi nhận điểm',
 id:'Sesuai target|Lebih|Kurang|Berlangsung|Batas belum diketahui|Skor belum tercatat',
 ko:'목표 충족|초과|미달|진행 중|기준 미확인|기록된 점수 없음',
 ar:'ضمن النطاق|أعلى|أقل|جارٍ|الحدود غير متاحة|لا توجد نقاط مسجلة',
 'zh-CN':'达标|超出|不足|进行中|限制未知|暂无积分记录',
 'zh-TW':'達標|超出|不足|進行中|限制未知|暫無積分紀錄'
};
