const messages={pl:"Sortuj według|Nazwa|Wynik|Miejsce w wydarzeniu|Zmiana tygodniowa|Strategia oszczędzania|Grupuj według|Bez grupowania|Sojusz|Status|Zmiana pozycji|Wszystkie rangi|Wszystkie sojusze|Wszystkie statusy|Cel osiągnięty|Poniżej celu|Powyżej limitu|Niepełne dane|W górę|W dół|Bez zmian|Brak porównania|względem poprzedniego tygodnia|Brak danych z poprzedniego tygodnia|Cel dzienny|Limit pon.–czw.|Tydzień wygranej|Nie ustalono strategii|Na podium w tygodniu oszczędzania trafiają gracze z najmniejszą nadwyżką ponad cel dzienny w granicach limitu. Każdy zakończony dzień musi mieć zapisany wynik spełniający warunki.|Zmiana miejsca|Wyświetlono|Wyczyść filtry",

 en:'Sort by|Name|Score|Event rank|Weekly change|Hold strategy|Group by|No groups|Alliance|Status|Movement|All ranks|All alliances|All statuses|On target|Below target|Over limit|Incomplete evidence|Up|Down|Unchanged|No comparison|vs previous week|Previous week unavailable|Daily target|Mon–Thu maximum|Win week|Strategy not set|Hold podium rewards the closest scores above the daily target, within the cap. Every elapsed day must be recorded and eligible.|Rank change|Shown|Clear filters',
 fr:'Trier par|Nom|Score|Rang|Évolution hebdomadaire|Stratégie de réserve|Grouper par|Aucun groupe|Alliance|Statut|Évolution|Tous les rangs|Toutes les alliances|Tous les statuts|Objectif atteint|Sous l’objectif|Limite dépassée|Données incomplètes|Hausse|Baisse|Stable|Sans comparaison|vs semaine précédente|Semaine précédente indisponible|Objectif quotidien|Maximum lun–jeu|Semaine de victoire|Stratégie non définie|Le podium récompense les scores les plus proches au-dessus de l’objectif, sous la limite. Chaque jour écoulé doit être enregistré et admissible.|Évolution du rang|Affichés|Effacer les filtres',
 es:'Ordenar por|Nombre|Puntuación|Rango|Cambio semanal|Estrategia de reserva|Agrupar por|Sin grupos|Alianza|Estado|Movimiento|Todos los rangos|Todas las alianzas|Todos los estados|Objetivo cumplido|Bajo el objetivo|Sobre el límite|Datos incompletos|Subida|Bajada|Sin cambios|Sin comparación|vs semana anterior|Semana anterior no disponible|Objetivo diario|Máximo lun–jue|Semana de victoria|Estrategia sin definir|El podio premia las puntuaciones más cercanas por encima del objetivo y dentro del límite. Cada día transcurrido debe tener datos válidos.|Cambio de rango|Mostrados|Borrar filtros',
 de:'Sortieren nach|Name|Punkte|Rang|Wochenänderung|Sparstrategie|Gruppieren nach|Keine Gruppen|Allianz|Status|Bewegung|Alle Ränge|Alle Allianzen|Alle Status|Ziel erreicht|Unter dem Ziel|Über dem Limit|Unvollständige Daten|Gestiegen|Gefallen|Unverändert|Kein Vergleich|zur Vorwoche|Vorwoche nicht verfügbar|Tagesziel|Maximum Mo–Do|Siegwoche|Strategie nicht festgelegt|Das Podium belohnt die knappsten Werte über dem Tagesziel innerhalb des Limits. Jeder verstrichene Tag muss erfasst und gültig sein.|Rangänderung|Angezeigt|Filter löschen',
 pt:'Ordenar por|Nome|Pontos|Posição|Variação semanal|Estratégia de reserva|Agrupar por|Sem grupos|Aliança|Estado|Movimento|Todas as posições|Todas as alianças|Todos os estados|Meta atingida|Abaixo da meta|Acima do limite|Dados incompletos|Subida|Descida|Sem mudança|Sem comparação|vs semana anterior|Semana anterior indisponível|Meta diária|Máximo seg–qui|Semana de vitória|Estratégia não definida|O pódio premia as pontuações mais próximas acima da meta, dentro do limite. Cada dia decorrido deve ter dados válidos.|Variação de posição|Exibidos|Limpar filtros',
 vi:'Sắp xếp theo|Tên|Điểm|Hạng sự kiện|Thay đổi tuần|Chiến lược giữ điểm|Nhóm theo|Không nhóm|Liên minh|Trạng thái|Biến động|Tất cả hạng|Tất cả liên minh|Tất cả trạng thái|Đạt mục tiêu|Dưới mục tiêu|Vượt giới hạn|Thiếu dữ liệu|Tăng|Giảm|Không đổi|Không có so sánh|so với tuần trước|Không có dữ liệu tuần trước|Mục tiêu ngày|Tối đa T2–T5|Tuần thắng|Chưa đặt chiến lược|Bục vinh danh dành cho điểm gần nhất trên mục tiêu và trong giới hạn. Mỗi ngày đã qua phải có dữ liệu hợp lệ.|Thay đổi hạng|Đang hiện|Xóa bộ lọc',
 id:'Urutkan menurut|Nama|Skor|Peringkat acara|Perubahan mingguan|Strategi hemat|Kelompokkan menurut|Tanpa kelompok|Aliansi|Status|Pergerakan|Semua peringkat|Semua aliansi|Semua status|Target tercapai|Di bawah target|Melebihi batas|Data belum lengkap|Naik|Turun|Tetap|Tanpa perbandingan|vs pekan lalu|Pekan lalu tidak tersedia|Target harian|Maksimum Sen–Kam|Pekan menang|Strategi belum ditetapkan|Podium menghargai skor terdekat di atas target dalam batas. Setiap hari yang berlalu harus memiliki data yang valid.|Perubahan peringkat|Ditampilkan|Hapus filter',
 ko:'정렬 기준|이름|점수|이벤트 순위|주간 변화|절약 전략|그룹 기준|그룹 없음|연맹|상태|변동|모든 순위|모든 연맹|모든 상태|목표 달성|목표 미달|한도 초과|기록 부족|상승|하락|동일|비교 없음|지난주 대비|지난주 기록 없음|일일 목표|월–목 최대|승리 주간|전략 미설정|일일 목표 이상이면서 한도 내에서 목표에 가장 가까운 점수가 상위에 오릅니다. 지난 모든 날짜의 유효한 기록이 필요합니다.|순위 변화|표시|필터 초기화',
 ar:'ترتيب حسب|الاسم|النقاط|ترتيب الفعالية|التغيير الأسبوعي|استراتيجية التوفير|تجميع حسب|بلا مجموعات|التحالف|الحالة|الحركة|كل المراتب|كل التحالفات|كل الحالات|تحقق الهدف|أقل من الهدف|تجاوز الحد|بيانات غير مكتملة|ارتفاع|انخفاض|دون تغيير|لا مقارنة|مقارنة بالأسبوع السابق|الأسبوع السابق غير متاح|الهدف اليومي|الحد الأقصى الاثنين–الخميس|أسبوع الفوز|لم تحدد الاستراتيجية|تُكرّم أقرب النقاط فوق الهدف ضمن الحد. يجب تسجيل بيانات صالحة لكل يوم مضى.|تغير الترتيب|المعروض|مسح المرشحات',
 'zh-CN':'排序|名称|分数|活动排名|每周变化|控分策略|分组|不分组|联盟|状态|变化|所有排名|所有联盟|所有状态|达到目标|低于目标|超过上限|记录不全|上升|下降|不变|无法比较|与上周相比|暂无上周记录|每日目标|周一至周四上限|争胜周|未设置策略|领奖台奖励在上限内最接近且达到每日目标的分数。每个已过日期都必须有合格记录。|排名变化|已显示|清除筛选',
 'zh-TW':'排序|名稱|分數|活動排名|每週變化|控分策略|分組|不分組|聯盟|狀態|變化|所有排名|所有聯盟|所有狀態|達到目標|低於目標|超過上限|記錄不全|上升|下降|不變|無法比較|與上週相比|暫無上週記錄|每日目標|週一至週四上限|爭勝週|未設定策略|領獎台獎勵在上限內最接近且達到每日目標的分數。每個已過日期都必須有合格記錄。|排名變化|已顯示|清除篩選'
};
const partialLabels={pl:"Od tygodnia do dnia · te same dni w zeszłym tygodniu",

 en:'Week to date · same days last week',
 fr:'Semaine en cours · mêmes jours la semaine passée',
 es:'Semana hasta hoy · mismos días de la semana anterior',
 de:'Laufende Woche · gleiche Tage der Vorwoche',
 pt:'Semana até hoje · mesmos dias da semana anterior',
 vi:'Tuần đến hôm nay · cùng các ngày tuần trước',
 id:'Pekan hingga hari ini · hari yang sama pekan lalu',
 ko:'이번 주 현재까지 · 지난주 같은 요일',
 ar:'الأسبوع حتى اليوم · الأيام نفسها من الأسبوع السابق',
 'zh-CN':'本周截至今日 · 对比上周相同日期范围',
 'zh-TW':'本週截至今日 · 對比上週相同日期範圍'
};
export const controlsCopy=lang=>[...(messages[lang]||messages.en).split('|'),partialLabels[lang]||partialLabels.en];

const rankingLabels={pl:["Sortuj i filtruj","Ten sam dzień w zeszłym tygodniu."],

 en:['Sort and filter','Same day last week'],
 fr:['Trier et filtrer','Même jour la semaine dernière'],
 es:['Ordenar y filtrar','Mismo día de la semana pasada'],
 de:['Sortieren und filtern','Gleicher Tag der Vorwoche'],
 pt:['Ordenar e filtrar','Mesmo dia da semana passada'],
 id:['Urutkan dan filter','Hari yang sama pekan lalu'],
 vi:['Sắp xếp và lọc','Cùng ngày tuần trước'],
 ko:['정렬 및 필터','지난주 같은 요일'],
 ar:['الترتيب والتصفية','اليوم نفسه من الأسبوع الماضي'],
 'zh-CN':['排序和筛选','上周同一天'],
 'zh-TW':['排序和篩選','上週同一天']
};
export function rankingCopy(lang){
 const [filters,sameDay]=rankingLabels[lang]||rankingLabels.en;
 return {filters,sameDay};
}
