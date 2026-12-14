// English lives in the static page so the complete posting also works without JS.
const keys='language|share|copy|copied|season|title|purpose|apply|welcome|duties|daily|scan|weekly|plan|before|brief|after|review|fit|qualities|required|skills|preferred|ai|authority|benefits|train|voice|access|team|balance'.split('|');
function page(text){
 const values=text.trim().split('\n').flatMap(line=>line.split('|'));
 if(values.length!==keys.length)throw Error('Incomplete War Planning Lead translation');
 return Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
}
export const translations={
 de:page(`
Sprache|Teilen|Name kopieren|Kopiert|Saison 5 · Wilder Westen|Leitung der Kriegsplanung
Plane mit Nova Family und Server 1616 die nächsten Schritte für Sapphire. Alle sollen wissen, was sie wann und wo tun sollen.
Bewirb dich bei RaidARQN in NvSP.|Du kannst dich auch ohne Mitgliedschaft in NvSP bewerben.
Deine Aufgaben
Täglich · Karte prüfen|Beobachte Nachbarn, Gefahren, Schutzzeiten und Zeitfenster für Kriegserklärungen. Prüfe Verfügbarkeit, Truppstärke, Resistenz und Berufsfähigkeiten.
Wöchentlich · Route planen|Plane die Einnahme und Übergabe von Banken und Städten sowie Ausweichrouten. Berücksichtige Einflusspunkte und die Verteidigung unserer Gebiete.
Vor dem Kampf · Team einweisen|Teile Karte, Koordinaten, Serverzeiten und Plan B. Lege Sammelangriffe, Verstärkung und Garnisonen fest. Koordiniere serverübergreifende Einsätze, Außenposten und den Goldenen Palast mit Verbündeten.
Danach · Ergebnis auswerten|Halte Gewinne und Verluste fest. Was lief gut? Was ändern wir beim nächsten Mal?
Passt das zu dir?|Du kennst Saison 5, bleibst bei Änderungen ruhig und erklärst Entscheidungen klar. Strategie zählt mehr als Kampfkraft.
Voraussetzung|Du nutzt Discord regelmäßig und kannst Spieler- und Allianzdaten auswerten.
Von Vorteil|Erfahrung mit KI-Tools für Planung oder Analyse.
Du leitest die Planung und delegierst. R5 und die Führung genehmigen wichtige Kriegserklärungen, diplomatische Zusagen und Gebietsabkommen.
Vorteile als R4
Wochenendrotation im Belohnungszug ohne Abklingzeit. Du kannst in derselben Woche auch unter der Woche gewinnen.
Mitspracherecht und Freiraum, die Planung zu verbessern.
Interne Führungsrunden, passende Portalwerkzeuge und Spieleranalysen.
Direkte Zusammenarbeit mit Nova Family und der Leitung von Server 1616.
Geteilte Aufgaben und flexible Vertretung. Du musst weder bei jedem Kampf dabei noch rund um die Uhr online sein.
`),
 fr:page(`
Langue|Partager|Copier le nom|Copié|Saison 5 · Far West|Responsable de la planification militaire
Prépare les prochaines étapes de Sapphire avec Nova Family et le serveur 1616. Chacun doit connaître son objectif, le lieu et l’heure.
Pour postuler, contacte RaidARQN chez NvSP.|Tu peux postuler même si tu ne fais pas partie de NvSP.
Tes missions
Chaque jour · Lire la carte|Surveille les alliances voisines, les menaces et les horaires de protection et de déclaration. Vérifie les disponibilités, la puissance des escouades, la résistance et les compétences de métier.
Chaque semaine · Tracer la route|Planifie la prise et la cession des banques et des villes. Prévois des itinéraires de secours et compare les gains d’influence à notre capacité de défense.
Avant le combat · Préparer l’équipe|Partage carte, coordonnées, heures du serveur et plan B. Répartis les commandements de ralliement, renforts et garnisons. Coordonne les opérations interserveurs, les avant-postes et le Palais d’or avec nos alliés.
Après le combat · Faire le bilan|Note les gains et les pertes, recueille les retours et propose une amélioration.
Ton profil|Tu connais la saison 5, gardes ton calme et expliques clairement tes décisions. La stratégie compte plus que la puissance.
Indispensable|Utiliser Discord régulièrement et être à l’aise avec l’analyse des données des joueurs et de l’alliance.
Un plus|Savoir utiliser des outils d’IA pour la planification ou l’analyse.
Tu pilotes la planification et délègues. Le R5 et la direction valident les déclarations majeures, les engagements diplomatiques et les accords territoriaux.
Avantages R4
Rotation du train des récompenses le week-end sans délai de récupération. Tu peux aussi gagner en semaine.
Tu participes aux décisions et peux améliorer nos méthodes.
Accès aux échanges privés de la direction, aux outils du portail liés au rôle et aux statistiques des joueurs.
Collaboration directe avec Nova Family et les responsables du serveur 1616.
Tâches partagées et remplacements flexibles. Aucune obligation de présence à chaque combat ou 24 h sur 24.
`),
 es:page(`
Idioma|Compartir|Copiar nombre|Copiado|Temporada 5 · Viejo Oeste|Responsable de planificación militar
Planifica los próximos pasos de Sapphire con Nova Family y el servidor 1616. Cada jugador debe saber qué hacer, dónde y cuándo.
Para postularte, contacta a RaidARQN en NvSP.|Puedes postularte aunque no pertenezcas a NvSP.
Tus tareas
A diario · Revisar el mapa|Vigila las alianzas cercanas, amenazas, tiempos de protección y ventanas de declaración. Revisa disponibilidad, fuerza de escuadrones, resistencia y habilidades de profesión.
Cada semana · Trazar la ruta|Planifica capturas y cesiones de bancos y ciudades, con rutas alternativas. Compara la influencia que podemos ganar con lo que podemos defender.
Antes del combate · Informar al equipo|Comparte mapa, coordenadas, hora del servidor y plan alternativo. Asigna líderes de ataques conjuntos, refuerzos y guarniciones. Coordina las operaciones entre servidores, puestos avanzados y Palacio Dorado con los aliados.
Después · Revisar resultados|Registra las ganancias y pérdidas, pregunta qué funcionó y propone una mejora.
Tu perfil|Conoces la temporada 5, mantienes la calma y explicas tus decisiones con claridad. La estrategia pesa más que el poder.
Requisitos|Usar Discord con regularidad y tener soltura para analizar datos de jugadores y de la alianza.
Se valora|Experiencia con herramientas de IA para planificar o analizar datos.
Diriges la planificación y delegas. El R5 y la dirección aprueban las declaraciones importantes, los compromisos diplomáticos y los acuerdos territoriales.
Beneficios de R4
Rotación del tren de premios los fines de semana sin tiempo de espera. También puedes ganar un premio entre semana.
Participación en las decisiones y libertad para mejorar la planificación.
Conversaciones privadas de liderazgo, herramientas del portal según tu función y estadísticas de jugadores.
Colaboración directa con Nova Family y los líderes del servidor 1616.
Tareas compartidas y relevos flexibles. No tienes que asistir a todas las batallas ni estar en línea las 24 horas.
`),
 pt:page(`
Idioma|Compartilhar|Copiar nome|Copiado|Temporada 5 · Velho Oeste|Líder de planejamento de guerra
Planeje os próximos passos da Sapphire com a Nova Family e o servidor 1616. Cada jogador precisa saber o que fazer, onde e quando.
Para se candidatar, fale com RaidARQN na NvSP.|Você pode se candidatar mesmo sem fazer parte da NvSP.
Suas tarefas
Diariamente · Conferir o mapa|Observe alianças vizinhas, ameaças, tempos de proteção e prazos de declaração. Confira disponibilidade, força dos esquadrões, resistência e habilidades de profissão.
Semanalmente · Traçar a rota|Planeje capturas e transferências de bancos e cidades, com rotas alternativas. Compare os ganhos de influência com o que podemos defender.
Antes da batalha · Orientar a equipe|Compartilhe mapa, coordenadas, horários do servidor e plano B. Defina líderes de ataques conjuntos, reforços e guarnições. Coordene operações entre servidores, postos avançados e Palácio Dourado com os aliados.
Depois · Avaliar resultados|Registre ganhos e perdas, pergunte o que deu certo e proponha uma melhoria.
Seu perfil|Você conhece a temporada 5, mantém a calma e explica decisões com clareza. Estratégia conta mais que poder.
Requisitos|Usar o Discord regularmente e ter facilidade para analisar dados dos jogadores e da aliança.
Diferencial|Experiência com ferramentas de IA para planejamento ou análise.
Você lidera o planejamento e delega. O R5 e a liderança aprovam declarações importantes, compromissos diplomáticos e acordos territoriais.
Benefícios de R4
Rodízio no trem de prêmios aos fins de semana sem intervalo obrigatório. Você também pode ganhar durante a mesma semana.
Voz nas decisões e liberdade para melhorar o planejamento.
Conversas privadas da liderança, ferramentas do portal para a função e estatísticas dos jogadores.
Colaboração direta com a Nova Family e a liderança do servidor 1616.
Tarefas compartilhadas e cobertura flexível. Não é preciso estar em todas as batalhas nem online 24 horas por dia.
`),
 vi:page(`
Ngôn ngữ|Chia sẻ|Sao chép tên|Đã sao chép|Mùa 5 · Miền Tây|Trưởng nhóm lập kế hoạch chiến sự
Cùng Nova Family và máy chủ 1616 lên kế hoạch cho Sapphire. Giúp từng người biết rõ mục tiêu, thời gian và địa điểm.
Để ứng tuyển, hãy liên hệ RaidARQN trong NvSP.|Bạn không cần là thành viên NvSP để ứng tuyển.
Nhiệm vụ
Hằng ngày · Xem bản đồ|Theo dõi liên minh lân cận, nguy cơ, thời gian bảo hộ và khung giờ tuyên chiến. Kiểm tra lịch tham gia, sức mạnh đội hình, kháng độc và kỹ năng nghề.
Hằng tuần · Lên lộ trình|Lên lịch chiếm và bàn giao ngân hàng, thành phố cùng lộ trình dự phòng. Cân nhắc điểm ảnh hưởng và khả năng phòng thủ.
Trước trận · Phổ biến kế hoạch|Chia sẻ bản đồ, tọa độ, giờ máy chủ và phương án dự phòng. Phân công người dẫn tập kết, tiếp viện và đồn trú. Phối hợp với đồng minh trong các trận liên máy chủ, tiền đồn và Cung điện Vàng.
Sau trận · Tổng kết|Ghi nhận được mất, hỏi ý kiến cả đội và đề xuất một cải tiến.
Bạn có phù hợp?|Bạn hiểu Mùa 5, bình tĩnh khi thay đổi kế hoạch và giải thích rõ quyết định. Tư duy chiến lược quan trọng hơn lực chiến.
Yêu cầu|Dùng Discord thường xuyên và khá thành thạo việc phân tích dữ liệu người chơi và liên minh.
Điểm cộng|Có kinh nghiệm dùng công cụ AI để lập kế hoạch hoặc phân tích.
Bạn chủ trì kế hoạch và phân công. R5 và ban lãnh đạo phê duyệt các tuyên chiến lớn, cam kết ngoại giao và thỏa thuận lãnh thổ.
Quyền lợi R4
Luân phiên lái tàu khen thưởng cuối tuần, không có thời gian chờ. Vẫn có thể nhận thưởng vào ngày thường trong cùng tuần.
Tham gia quyết định và chủ động cải tiến kế hoạch.
Thảo luận riêng với lãnh đạo, dùng công cụ theo vai trò và xem dữ liệu người chơi.
Làm việc trực tiếp với Nova Family và lãnh đạo máy chủ 1616.
Chia sẻ công việc và linh hoạt thay ca. Không cần có mặt mọi trận hay trực tuyến 24/7.
`),
 id:page(`
Bahasa|Bagikan|Salin nama|Disalin|Musim 5 · Wild West|Pemimpin perencanaan perang
Rencanakan langkah Sapphire bersama Nova Family dan server 1616. Pastikan setiap pemain tahu tujuan, waktu, dan lokasi.
Untuk mendaftar, hubungi RaidARQN di NvSP.|Kamu bisa mendaftar tanpa menjadi anggota NvSP.
Tugasmu
Harian · Baca peta|Pantau aliansi sekitar, ancaman, masa perlindungan, dan jadwal deklarasi. Cek ketersediaan pemain, kekuatan regu, resistansi, dan keterampilan profesi.
Mingguan · Tentukan rute|Jadwalkan perebutan dan serah terima bank serta kota. Siapkan rute cadangan dan pertimbangkan poin pengaruh serta kemampuan bertahan.
Sebelum pertempuran · Beri arahan|Bagikan peta, koordinat, waktu server, dan rencana cadangan. Atur pemimpin reli, bala bantuan, dan garnisun. Koordinasikan operasi lintas server, pos terdepan, dan Istana Emas dengan sekutu.
Sesudahnya · Evaluasi|Catat hasil dan kerugian, minta masukan, lalu usulkan satu perbaikan.
Apakah kamu cocok?|Kamu memahami Musim 5, tetap tenang saat rencana berubah, dan menjelaskan keputusan dengan jelas. Strategi lebih penting daripada kekuatan.
Wajib|Rutin menggunakan Discord dan cukup mahir menganalisis data pemain serta aliansi.
Nilai tambah|Pengalaman memakai alat AI untuk perencanaan atau analisis.
Kamu memimpin perencanaan dan membagi tugas. R5 dan pimpinan menyetujui deklarasi besar, komitmen diplomatik, dan kesepakatan wilayah.
Manfaat R4
Giliran kereta penghargaan akhir pekan tanpa masa tunggu. Kamu tetap bisa menang pada hari kerja di minggu yang sama.
Ikut mengambil keputusan dan bebas memperbaiki proses perencanaan.
Akses diskusi pribadi pimpinan, fitur portal sesuai peran, dan analisis pemain.
Kerja sama langsung dengan Nova Family dan pimpinan server 1616.
Tugas dibagi dan jadwal fleksibel. Tidak wajib hadir di setiap pertempuran atau online 24 jam.
`),
 ko:page(`
언어|공유|이름 복사|복사됨|시즌 5 · 서부 개척 시대|전쟁 기획 책임자
Nova Family 및 1616 서버와 함께 Sapphire의 다음 행보를 계획하세요. 모든 플레이어에게 목표, 시간, 장소를 명확히 알려 주세요.
지원하려면 NvSP의 RaidARQN에게 연락하세요.|NvSP 소속이 아니어도 지원할 수 있습니다.
담당 업무
매일 · 지도 확인|인근 연맹과 위협, 보호 시간, 선전포고 가능 시간을 확인합니다. 접속 가능 시간, 부대 전력, 저항력, 직업 스킬도 점검합니다.
매주 · 경로 계획|은행 및 도시 점령과 인계 일정, 예비 경로를 정합니다. 영향력 점수와 방어 가능성을 함께 고려합니다.
전투 전 · 팀 브리핑|지도, 좌표, 서버 시간, 대안을 공유합니다. 집결장, 지원군, 주둔군을 배정하고 동맹과 서버 간 작전, 전초기지 및 황금 궁전 전투를 조율합니다.
전투 후 · 결과 검토|성과와 손실을 기록하고 의견을 모아 다음 전투의 개선점을 제안합니다.
이런 분을 찾습니다|시즌 5를 잘 알고 계획이 바뀌어도 침착하게 판단하며 결정을 명확히 설명하는 분. 전투력보다 전략적 사고가 중요합니다.
필수|Discord를 정기적으로 사용하고 플레이어 및 연맹 데이터 분석에 익숙해야 합니다.
우대|계획 수립이나 분석에 AI 도구를 활용해 본 경험.
기획을 주도하고 업무를 분담합니다. 주요 선전포고, 외교 약속, 영토 협정은 R5와 지도부의 승인을 받습니다.
R4 혜택
주말 포상 열차 순번에는 대기 시간이 없습니다. 같은 주 평일에도 수상할 수 있습니다.
연맹 의사 결정에 참여하고 기획 방식을 개선할 수 있습니다.
지도부 전용 대화, 역할별 포털 도구 및 플레이어 분석 자료를 이용합니다.
Nova Family 및 1616 서버 지도부와 직접 협력합니다.
업무 분담과 유연한 교대가 가능합니다. 모든 전투에 참가하거나 항상 접속할 필요는 없습니다.
`),
 ar:page(`
اللغة|مشاركة|نسخ الاسم|تم النسخ|الموسم 5 · الغرب الأمريكي|مسؤول التخطيط الحربي
خطّط لتحركات Sapphire بالتعاون مع Nova Family والخادم 1616. تأكد من أن كل لاعب يعرف هدفه وموعده ومكانه.
للتقديم، تواصل مع RaidARQN في NvSP.|يمكنك التقديم حتى إن لم تكن عضوًا في NvSP.
مهامك
يوميًا · مراجعة الخريطة|تابع التحالفات المجاورة والتهديدات ومواعيد الحماية وإعلان الحرب. راجع أوقات تفرغ اللاعبين وقوة الفرق والمقاومة ومهارات المهنة.
أسبوعيًا · تحديد المسار|حدّد مواعيد السيطرة على البنوك والمدن وتسليمها والمسارات البديلة. وازن بين نقاط النفوذ وقدرتنا على الدفاع.
قبل المعركة · توجيه الفريق|شارك الخريطة والإحداثيات وتوقيت الخادم والخطة البديلة. حدّد قادة الحشود والتعزيزات والحاميات. نسّق مع الحلفاء للعمليات بين الخوادم والمواقع المتقدمة والقصر الذهبي.
بعد المعركة · تقييم النتائج|سجّل المكاسب والخسائر واسأل عمّا نجح واقترح تحسينًا للمعركة المقبلة.
هل يناسبك الدور؟|تعرف الموسم الخامس جيدًا وتحافظ على هدوئك عند تغيّر الخطط وتشرح قراراتك بوضوح. التفكير الاستراتيجي أهم من القوة.
مطلوب|استخدام Discord بانتظام والقدرة على تحليل بيانات اللاعبين والتحالف بارتياح.
ميزة إضافية|خبرة في استخدام أدوات الذكاء الاصطناعي للتخطيط أو التحليل.
تقود التخطيط وتوزّع المهام. تتطلب إعلانات الحرب الكبرى والالتزامات الدبلوماسية واتفاقيات الأراضي موافقة R5 والقيادة.
مزايا رتبة R4
دور في قطار المكافآت بنهاية الأسبوع من دون فترة انتظار، مع إمكانية الفوز بجائزة أخرى خلال أيام الأسبوع نفسه.
المشاركة في اتخاذ القرارات وحرية تحسين التخطيط.
نقاشات القيادة الخاصة وأدوات البوابة المناسبة للدور وتحليلات اللاعبين.
تعاون مباشر مع Nova Family وقيادة الخادم 1616.
تقاسم المهام ومرونة التناوب من دون إلزام بحضور كل معركة أو البقاء متصلًا طوال اليوم.
`),
 'zh-CN':page(`
语言|分享|复制名字|已复制|第5赛季 · 狂野西部|战事策划负责人
与 Nova Family 和 1616 服一起制定 Sapphire 的下一步计划。让每名玩家都知道目标、时间和地点。
申请请联系 NvSP 的 RaidARQN。|非 NvSP 成员也可以申请。
工作内容
每天 · 查看地图|关注周边联盟、潜在威胁、保护时间和宣战时段。检查成员上线时间、编队战力、抗性和职业技能。
每周 · 规划路线|安排银行和城市的占领与交接，制定备用路线，权衡影响力收益与防守能力。
战前 · 说明计划|分享地图、坐标、服务器时间和应急方案。安排集结队长、增援和驻防，与盟友协调跨服行动、战区前哨和黄金宫殿争夺战。
战后 · 复盘|记录得失，听取反馈，为下一场战斗提出改进建议。
适合你吗？|熟悉第5赛季，计划有变时能保持冷静，清楚解释决策。战略思维比战力更重要。
必备条件|经常使用 Discord，能较熟练地分析玩家和联盟数据。
加分项|有使用 AI 工具辅助规划或分析的经验。
负责统筹规划和分工。重大宣战、外交承诺及领地协议须经 R5 和管理层批准。
R4 福利
参与周末奖励列车轮值，无冷却期，同一周仍可获得工作日奖励。
参与联盟决策，自主改进规划方式。
参与管理层内部讨论，使用相应的门户工具和玩家分析数据。
与 Nova Family 及 1616 服管理层直接合作。
分担任务，灵活替班。无需每场必到或全天在线。
`),
 'zh-TW':page(`
語言|分享|複製名字|已複製|第5賽季 · 狂野西部|戰事規劃負責人
與 Nova Family 和 1616 服一起擬定 Sapphire 的下一步計畫。讓每位玩家都知道目標、時間和地點。
申請請聯絡 NvSP 的 RaidARQN。|非 NvSP 成員也可以申請。
工作內容
每天 · 查看地圖|關注鄰近聯盟、潛在威脅、保護時間和宣戰時段。確認成員上線時間、編隊戰力、抗性和職業技能。
每週 · 規劃路線|安排銀行與城市的佔領和交接，擬定備用路線，權衡影響力收益與防守能力。
戰前 · 說明計畫|分享地圖、座標、伺服器時間和備案。安排集結隊長、增援和駐防，與盟友協調跨服行動、戰區前哨和黃金宮殿爭奪戰。
戰後 · 檢討成果|記錄得失，聽取意見，為下一場戰鬥提出改善建議。
適合你嗎？|熟悉第5賽季，計畫有變時能保持冷靜，清楚說明決策。戰略思維比戰力更重要。
必備條件|經常使用 Discord，能熟練分析玩家和聯盟資料。
加分項|有使用 AI 工具協助規劃或分析的經驗。
負責統籌規劃和分工。重大宣戰、外交承諾及領地協議須經 R5 和管理層核准。
R4 福利
參與週末獎勵列車輪值，無冷卻期，同一週仍可獲得平日獎勵。
參與聯盟決策，自主改善規劃方式。
參與管理層內部討論，使用對應的入口網站工具和玩家分析資料。
與 Nova Family 和 1616 服管理層直接合作。
分擔任務，彈性輪班。無須每場必到或全天在線。
`)
};
