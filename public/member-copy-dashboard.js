// Dashboard terms supplement intake, briefing, Storm and performance dictionaries.
const keys='power gift opponent visuals table light dark share players week newest oldest history search recorded signed pending help metric trains'.split(' ');
const messages={pl:"Moc indywidualna|Poziom prezentu|Przeciwnik|Wykresy|Tabela|Tryb jasny|Tryb ciemny|Twój udział|Gracze|Tydzień|Od najnowszych|Od najstarszych|Historia tygodniowa|Szukaj tygodnia lub przeciwnika|Sumy obejmują tylko zapisane wyniki.|Zgłoszono|Bez zgłoszenia|Wybierz punkty VS lub darowizny, aby zobaczyć cotygodniową historię i rankingi. Dash oznacza, że nie zarejestrowano żadnego wyniku.|Stat|Pociąg Sojuszu",

 en:'Individual power|Gift level|Opponent|Charts|Table|Light mode|Dark mode|Your share|Players|Week|Newest first|Oldest first|Weekly history|Search week or opponent|Totals include only recorded scores.|Requested|Not Enlisted|Select VS points or donations to see weekly history and rankings. A dash means no score was recorded.|Stat|Alliance train',
 fr:'Puissance individuelle|Niveau de Cadeau|Adversaire|Graphiques|Tableau|Mode clair|Mode sombre|Votre part|Joueurs|Semaine|Plus récentes|Plus anciennes|Historique hebdomadaire|Semaine ou adversaire|Seuls les scores enregistrés sont comptabilisés.|Demande envoyée|Non enrôlé|Sélectionnez les points VS ou les dons pour afficher l’historique hebdomadaire et le classement. Un tiret indique un score non enregistré.|Statistique|Train de l’alliance',
 es:'Poder individual|Nivel de Regalo|Rival|Gráficos|Tabla|Modo claro|Modo oscuro|Tu aporte|Jugadores|Semana|Más recientes|Más antiguas|Historial semanal|Buscar semana o rival|Los totales solo incluyen puntuaciones registradas.|Solicitado|Fuera de la alineación|Elige puntos VS o donaciones para consultar el historial semanal y la clasificación. Una raya indica que no se registró puntuación.|Estadística|Tren de alianza',
 pt:'Poder individual|Nível de Presente|Adversário|Gráficos|Tabela|Modo claro|Modo escuro|Sua parte|Jogadores|Semana|Mais recentes|Mais antigas|Histórico semanal|Buscar semana ou adversário|Apenas pontuações registradas entram nos totais.|Solicitado|Não escalado|Selecione pontos VS ou doações para ver o histórico semanal e a classificação. Um traço indica que não há pontuação registrada.|Estatística|Trem da aliança',
 de:'Individuelle Stärke|Geschenklevel|Gegner|Diagramme|Tabelle|Heller Modus|Dunkler Modus|Dein Anteil|Spieler|Woche|Neueste zuerst|Älteste zuerst|Wochenverlauf|Woche oder Gegner suchen|Nur erfasste Punkte zählen zur Summe.|Angefragt|Nicht aufgestellt|Wähle VS-Punkte oder Spenden für Wochenverlauf und Rangliste. Ein Strich bedeutet, dass kein Wert vorliegt.|Wert|Allianzzug',
 id:'Kekuatan individu|Level hadiah|Lawan|Grafik|Tabel|Mode terang|Mode gelap|Kontribusimu|Pemain|Pekan|Terbaru|Terlama|Riwayat mingguan|Cari pekan atau lawan|Total hanya mencakup skor yang tercatat.|Diminta|Tidak terpilih|Pilih poin VS atau donasi untuk melihat riwayat mingguan dan peringkat. Tanda pisah berarti skor belum tercatat.|Statistik|Kereta aliansi',
 vi:'Lực chiến cá nhân|Lv Quà|Đối thủ|Biểu đồ|Bảng|Chế độ sáng|Chế độ tối|Tỷ lệ đóng góp|Người chơi|Tuần|Mới nhất|Cũ nhất|Lịch sử hàng tuần|Tìm tuần hoặc đối thủ|Tổng chỉ tính điểm đã ghi nhận.|Đã yêu cầu|Không được chọn|Chọn điểm VS hoặc đóng góp để xem lịch sử hàng tuần và xếp hạng. Dấu gạch ngang là chưa ghi nhận điểm.|Chỉ số|Tàu liên minh',
 ko:'개인 전투력|선물 레벨|상대|차트|표|라이트 모드|다크 모드|내 기여율|플레이어|주차|최신순|오래된 순|주간 기록|주차 또는 상대 검색|합계에는 기록된 점수만 포함됩니다.|요청 완료|출전 명단 제외|VS 점수나 기부를 선택하면 주간 기록과 순위를 확인할 수 있습니다. 대시는 점수 기록이 없다는 뜻입니다.|항목|연맹 열차',
 ar:'القوة الفردية|مستوى الهدية|الخصم|رسوم بيانية|جدول|الوضع الفاتح|الوضع الداكن|مساهمتك|اللاعبون|الأسبوع|الأحدث أولًا|الأقدم أولًا|السجل الأسبوعي|ابحث عن أسبوع أو خصم|يشمل المجموع النقاط المسجلة فقط.|تم الطلب|خارج التشكيلة|اختر نقاط VS أو التبرعات لعرض السجل الأسبوعي والترتيب. تشير الشرطة إلى عدم تسجيل نقاط.|المؤشر|قطار التحالف',
 'zh-CN':'个人战力|礼物等级|对手|图表|表格|浅色模式|深色模式|个人占比|玩家|周次|最新优先|最早优先|每周记录|搜索周次或对手|合计仅包含已记录的积分。|已申请|未入选|选择 VS 积分或捐献，查看每周记录和排名。横线表示暂无积分记录。|指标|同盟列车',
 'zh-TW':'個人戰力|禮物等級|對手|圖表|表格|淺色模式|深色模式|個人占比|玩家|週次|最新優先|最早優先|每週紀錄|搜尋週次或對手|合計僅包含已記錄的積分。|已申請|未入選|選擇 VS 積分或捐獻，查看每週紀錄和排名。橫線表示暫無積分紀錄。|指標|同盟列車'
};
export function dashboardCopy(lang){
 const values=(messages[lang]||messages.en).split('|');
 return Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
}
export const dashboardLanguages=Object.keys(messages);
// Saved Alliance Hub localization review, game string 310176.
export const totalKills={pl:"Całkowita liczba zabójstw",
en:'Total kills',es:'Muertes Totales',pt:'Total de Abates',fr:'Nombre total de mise à mort',de:'Kills gesamt',vi:'Tổng Tiêu Diệt',ko:'총 처치',ar:'إجمالي القتل','zh-CN':'总击杀','zh-TW':'總擊殺',id:'Total eliminasi'};

export const partialWeek={pl:"Częściowy tydzień",

 en:'Partial week',es:'Semana parcial',pt:'Semana parcial',fr:'Semaine partielle',de:'Unvollständige Woche',id:'Pekan belum lengkap',vi:'Tuần chưa đủ dữ liệu',ko:'주간 일부 기록',ar:'أسبوع غير مكتمل','zh-CN':'本周数据不完整','zh-TW':'本週資料不完整'
};
