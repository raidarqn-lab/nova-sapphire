// English lives in the static page so the complete posting also works without JS.
const keys='language|share|copy|copied|season|title|purpose|apply|welcome|duties|daily|scan|weekly|plan|before|brief|during|coordinate|after|review|example|scenario|recommend|proposal|sample|message|fit|qualities|required|skills|preferred|ai|decisions|authority|benefits|train|voice|access|team'.split('|');
function page(text){
 const values=text.trim().split('\n').flatMap(line=>line.split('|'));
 if(values.length!==keys.length)throw Error('Incomplete War Planning Lead translation');
 return Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
}
export const translations={
 pl:page(`
Język|Udostępnij|Kopiuj nazwę|Skopiowano|Sezon 5 · Dziki Zachód|Koordynator planowania wojny
Jako R4 doradzasz, które banki i miasta Sapphire ma zdobyć, utrzymać lub przekazać. Na podstawie decyzji przygotowujesz mapę tygodnia i jasne zadania dla każdej drużyny.
Zgłoś się do RaidARQN w NvSP.|Nie musisz należeć do NvSP, żeby się zgłosić.
Twoje zadania
Codziennie · Wskazuj zmiany|Sprawdzaj czasy ochrony, terminy deklaracji i pobliskie sojusze. Informuj dowództwo o zmianach, zagrożonych trasach i potrzebie korekty planu.
Co tydzień · Planuj podboje|Zaznacz cele i trasę zapasową na mapie. Podaj godziny przejęcia i przekazania, sprawdź ustalenia z Nova Family i serwerem 1616 i oceń, które tereny zdołamy utrzymać.
Przed bitwą · Rozdziel zadania|Porównaj zgłoszenia, moc oddziałów, odporność i umiejętności profesji. Potwierdź dowódców rajdów, garnizony i posiłki. Udostępnij współrzędne i godziny serwera. Uzgodnij z sojusznikami bitwy między serwerami, posterunki Strefy Wojny i Złoty Pałac.
Podczas bitwy · Koordynuj zmiany|Ustal, kto wydaje rozkazy. Jeśli pojawi się mniej graczy, dostosuj zadania w ramach zatwierdzonego planu i opublikuj zmiany na Discordzie.
Po bitwie · Aktualizuj plan|Zapisz zyski i straty, popraw mapę i przedstaw dowództwu wnioski na przyszłość.
Przykład · Dwa cele naraz|Ochrona banku wygasa w chwili rozpoczęcia walki o miasto. Dostępny jest tylko jeden dowódca rajdu.
Twoja rekomendacja|Nie rozdzielaj drużyny walczącej o miasto. Poproś sprzymierzeńców o osłonę banku i ustal plan awaryjny.
Przykładowy wpis na Discordzie po zatwierdzeniu|„18:50 czasu serwera · Drużyna A, zbiórka przy znaczniku miasta. Drużyna B, potwierdźcie osłonę do 18:55. Jeśli sojusznicy nie mogą pomóc, zostańcie przy banku i czekajcie na rozkaz”.
Czy to rola dla Ciebie?|Znasz sezon 5, zachowujesz spokój przy zmianach i jasno wyjaśniasz decyzje. Myślenie strategiczne jest ważniejsze niż moc.
Wymagane|Regularne korzystanie z Discorda i umiejętność analizy danych graczy i sojuszy.
Mile widziane|Doświadczenie w używaniu narzędzi AI do planowania lub analiz.
Kto decyduje?|Wskazujesz cel, omawiasz konsekwencje i rozdzielasz zadania. R5 i dowództwo zatwierdzają najważniejsze deklaracje, zobowiązania dyplomatyczne i umowy terytorialne.
Korzyści dla R4|Weekendowa rotacja pociągu z nagrodami bez okresu przerwy. Nadal możesz zdobyć nagrodę w dzień roboczy w tym samym tygodniu.|Wpływ na decyzje Sojuszu i swoboda ulepszania planów.|Prywatne rozmowy dowództwa, narzędzia panelu R4 i analizy graczy.|Bezpośrednia współpraca z liderami Nova Family i serwera 1616.
`),
 de:page(`
Sprache|Teilen|Name kopieren|Kopiert|Saison 5 · Wilder Westen|Leitung der Kriegsplanung
Als R4 empfiehlst du, welche Banken und Städte Sapphire einnehmen, halten oder übergeben sollte. Daraus erstellst du eine Wochenkarte und klare Aufträge für jedes Team.
Bewirb dich bei RaidARQN in NvSP.|Du kannst dich auch ohne Mitgliedschaft in NvSP bewerben.
Deine Aufgaben
Täglich · Änderungen melden|Prüfe Schutzzeiten, Zeitfenster für Kriegserklärungen und benachbarte Allianzen. Melde der Führung, was sich geändert hat, welche Route gefährdet ist und ob der Plan angepasst werden muss.
Wöchentlich · Eroberungen planen|Markiere Ziele nach Priorität und eine Ausweichroute auf der Karte. Plane Einnahmen und Übergaben, prüfe Absprachen mit Nova Family und Server 1616 und erkläre, welche Gebiete wir halten können.
Vor dem Kampf · Teams einteilen|Vergleiche Anmeldungen, Truppstärke, Resistenz und Berufsfähigkeiten. Bestätige Rally-Leitung, Garnisonen und Verstärkung. Teile Koordinaten und Serverzeiten. Stimme serverübergreifende Kämpfe, Außenposten und den Goldenen Palast mit Verbündeten ab.
Im Kampf · Änderungen koordinieren|Kläre, wer den Kampf leitet. Passe bei Ausfällen die Einteilung im genehmigten Rahmen an und informiere alle auf Discord.
Danach · Plan aktualisieren|Dokumentiere Gewinne und Verluste, aktualisiere die Karte und schlage der Führung Verbesserungen vor.
Beispiel · Zwei Ziele gleichzeitig|Der Schutz einer Bank endet zu Beginn einer Stadteroberung. Nur eine Person kann eine Rally leiten.
Deine Empfehlung|Lass das Stadtteam zusammen. Bitte einen Partner um Schutz für die Bank und vereinbare einen Ersatzplan.
Beispiel für Discord nach Freigabe|„18:50 Serverzeit · Team A, trefft euch an der Stadtmarkierung. Team B, bestätigt bis 18:55 die Bankverteidigung. Ohne Unterstützung haltet ihr die Bank und wartet auf die nächste Ansage.“
Passt das zu dir?|Du kennst Saison 5, bleibst bei Änderungen ruhig und erklärst Entscheidungen klar. Strategie zählt mehr als Kampfkraft.
Voraussetzung|Du nutzt Discord regelmäßig und kannst Spieler- und Allianzdaten auswerten.
Von Vorteil|Erfahrung mit KI-Tools für Planung oder Analyse.
Wer entscheidet?|Du empfiehlst Ziele, erläuterst Vor- und Nachteile und verteilst Aufgaben. R5 und die Führung genehmigen wichtige Kriegserklärungen, diplomatische Zusagen und Gebietsabkommen.
Vorteile als R4
Wochenendrotation im Belohnungszug ohne Abklingzeit. Du kannst in derselben Woche auch unter der Woche gewinnen.
Mitspracherecht und Freiraum, die Planung zu verbessern.
Interne Führungsrunden, passende Portalwerkzeuge und Spieleranalysen.
Direkte Zusammenarbeit mit Nova Family und der Leitung von Server 1616.
`),
 fr:page(`
Langue|Partager|Copier le nom|Copié|Saison 5 · Far West|Responsable de la planification militaire
En tant que R4, tu proposes les banques et les villes à prendre, à garder ou à céder. Tu prépares ensuite une carte hebdomadaire et une mission claire pour chaque équipe.
Pour postuler, contacte RaidARQN chez NvSP.|Tu peux postuler même si tu ne fais pas partie de NvSP.
Tes missions
Chaque jour · Signaler les changements|Surveille les protections, les créneaux de déclaration et les alliances voisines. Indique à la direction ce qui a changé, quel itinéraire est menacé et si le plan doit évoluer.
Chaque semaine · Planifier les prises|Marque les cibles prioritaires et un itinéraire de secours sur la carte. Programme les prises et les cessions, vérifie les accords avec Nova Family et le serveur 1616 et précise ce que nous pouvons défendre.
Avant le combat · Répartir les équipes|Compare les inscriptions, la puissance des escouades, la résistance et les compétences de métier. Confirme les chefs de ralliement, garnisons et renforts. Partage coordonnées et heures du serveur. Coordonne les combats interserveurs, les avant-postes et le Palais d’or avec nos alliés.
Pendant le combat · Adapter le plan|Désigne la personne qui dirige le combat. En cas d’absence, réaffecte les joueurs dans le cadre du plan approuvé et préviens tout le monde sur Discord.
Après le combat · Actualiser la carte|Note les gains et les pertes, actualise la carte et propose des améliorations à la direction.
Exemple · Deux objectifs simultanés|La protection d’une banque expire au début d’une prise de ville. Une seule personne peut mener un ralliement.
Ta recommandation|Garde l’équipe de la ville au complet. Demande à un partenaire de défendre la banque et prévois une solution de secours.
Exemple de message Discord après validation|« 18:50 heure du serveur · Équipe A, rendez-vous au repère de la ville. Équipe B, confirmez la défense de la banque avant 18:55. Sans renforts, tenez la banque et attendez la suite. »
Ton profil|Tu connais la saison 5, gardes ton calme et expliques clairement tes décisions. La stratégie compte plus que la puissance.
Indispensable|Utiliser Discord régulièrement et être à l’aise avec l’analyse des données des joueurs et de l’alliance.
Un plus|Savoir utiliser des outils d’IA pour la planification ou l’analyse.
Qui décide ?|Tu proposes une cible, expliques les avantages et les risques et délègues. Le R5 et la direction valident les déclarations majeures, les engagements diplomatiques et les accords territoriaux.
Avantages R4
Rotation du train des récompenses le week-end sans délai de récupération. Tu peux aussi gagner en semaine.
Tu participes aux décisions et peux améliorer nos méthodes.
Accès aux échanges privés de la direction, aux outils du portail liés au rôle et aux statistiques des joueurs.
Collaboration directe avec Nova Family et les responsables du serveur 1616.
`),
 es:page(`
Idioma|Compartir|Copiar nombre|Copiado|Temporada 5 · Viejo Oeste|Responsable de planificación militar
Como R4, propones qué bancos y ciudades debe conquistar, mantener o ceder Sapphire. Preparas un mapa semanal y una misión clara para cada equipo.
Para postularte, contacta a RaidARQN en NvSP.|Puedes postularte aunque no pertenezcas a NvSP.
Tus tareas
A diario · Avisar de cambios|Revisa las protecciones, los plazos de declaración y las alianzas vecinas. Indica a la dirección qué ha cambiado, qué ruta está en riesgo y si conviene ajustar el plan.
Cada semana · Planificar capturas|Marca objetivos prioritarios y una ruta alternativa en el mapa. Programa capturas y traspasos, revisa los acuerdos con Nova Family y el servidor 1616 y explica qué territorios podemos defender.
Antes del combate · Asignar equipos|Compara inscripciones, poder de los escuadrones, resistencia y habilidades de profesión. Confirma líderes de ataques conjuntos, guarniciones y refuerzos. Comparte coordenadas y horas del servidor. Coordina combates entre servidores, puestos avanzados y Palacio Dorado con los aliados.
Durante el combate · Coordinar cambios|Acordad quién dirigirá el combate. Si cambia la asistencia, reasigna jugadores dentro del plan aprobado y avisa por Discord.
Después · Actualizar el plan|Registra ganancias y pérdidas, actualiza el mapa y propón mejoras a la dirección.
Ejemplo · Dos objetivos a la vez|Un banco pierde su protección al empezar la captura de una ciudad. Solo hay un líder de ataque disponible.
Tu propuesta|Mantén unido al equipo de la ciudad. Pide a un aliado que cubra el banco y acuerda una alternativa si no puede.
Ejemplo de mensaje en Discord tras la aprobación|«18:50 hora del servidor · Equipo A, reuníos en el marcador de la ciudad. Equipo B, confirmad la cobertura del banco antes de las 18:55. Si falta apoyo, mantened el banco y esperad instrucciones».
Tu perfil|Conoces la temporada 5, mantienes la calma y explicas tus decisiones con claridad. La estrategia pesa más que el poder.
Requisitos|Usar Discord con regularidad y tener soltura para analizar datos de jugadores y de la alianza.
Se valora|Experiencia con herramientas de IA para planificar o analizar datos.
¿Quién decide?|Propones un objetivo, explicas ventajas y riesgos y delegas tareas. El R5 y la dirección aprueban las declaraciones importantes, los compromisos diplomáticos y los acuerdos territoriales.
Beneficios de R4
Rotación del tren de premios los fines de semana sin tiempo de espera. También puedes ganar un premio entre semana.
Participación en las decisiones y libertad para mejorar la planificación.
Conversaciones privadas de liderazgo, herramientas del portal según tu función y estadísticas de jugadores.
Colaboración directa con Nova Family y los líderes del servidor 1616.
`),
 pt:page(`
Idioma|Compartilhar|Copiar nome|Copiado|Temporada 5 · Velho Oeste|Líder de planejamento de guerra
Como R4, você recomenda quais bancos e cidades a Sapphire deve conquistar, manter ou transferir. Prepare um mapa semanal e uma missão clara para cada equipe.
Para se candidatar, fale com RaidARQN na NvSP.|Você pode se candidatar mesmo sem fazer parte da NvSP.
Suas tarefas
Todo dia · Sinalizar mudanças|Confira proteções, horários de declaração e alianças vizinhas. Avise a liderança sobre o que mudou, qual rota está em risco e se o plano precisa de ajustes.
Toda semana · Planejar capturas|Marque os alvos prioritários e uma rota alternativa no mapa. Agende capturas e transferências, confira acordos com a Nova Family e o servidor 1616 e explique o que podemos defender.
Antes da batalha · Montar as equipes|Compare inscrições, força dos esquadrões, resistência e habilidades de profissão. Confirme líderes de ataques conjuntos, guarnições e reforços. Compartilhe coordenadas e horários do servidor. Coordene batalhas entre servidores, postos avançados e Palácio Dourado com os aliados.
Durante a batalha · Coordenar mudanças|Defina quem vai comandar a batalha. Se a presença mudar, redistribua os jogadores seguindo o plano aprovado e avise no Discord.
Depois · Atualizar o plano|Registre ganhos e perdas, atualize o mapa e sugira melhorias à liderança.
Exemplo · Dois objetivos simultâneos|Um banco perde a proteção quando começa a captura de uma cidade. Só há um líder de ataque disponível.
Sua proposta|Mantenha a equipe da cidade unida. Peça a um aliado que cubra o banco e combine uma alternativa se ele não puder.
Exemplo de mensagem no Discord após aprovação|“18:50 no horário do servidor · Equipe A, encontre-se no marcador da cidade. Equipe B, confirme a defesa do banco até 18:55. Sem apoio, segure o banco e aguarde instruções.”
Seu perfil|Você conhece a temporada 5, mantém a calma e explica decisões com clareza. Estratégia conta mais que poder.
Requisitos|Usar o Discord regularmente e ter facilidade para analisar dados dos jogadores e da aliança.
Diferencial|Experiência com ferramentas de IA para planejamento ou análise.
Quem decide?|Você recomenda alvos, explica os riscos e benefícios e delega tarefas. O R5 e a liderança aprovam declarações importantes, compromissos diplomáticos e acordos territoriais.
Benefícios de R4
Rodízio no trem de prêmios aos fins de semana sem intervalo obrigatório. Você também pode ganhar durante a mesma semana.
Voz nas decisões e liberdade para melhorar o planejamento.
Conversas privadas da liderança, ferramentas do portal para a função e estatísticas dos jogadores.
Colaboração direta com a Nova Family e a liderança do servidor 1616.
`),
 vi:page(`
Ngôn ngữ|Chia sẻ|Sao chép tên|Đã sao chép|Mùa 5 · Miền Tây|Trưởng nhóm lập kế hoạch chiến sự
Là R4, bạn đề xuất ngân hàng và thành phố Sapphire nên chiếm, giữ hoặc bàn giao. Lập bản đồ kế hoạch hằng tuần và giao nhiệm vụ rõ ràng cho từng đội.
Để ứng tuyển, hãy liên hệ RaidARQN trong NvSP.|Bạn không cần là thành viên NvSP để ứng tuyển.
Nhiệm vụ
Hằng ngày · Báo thay đổi|Kiểm tra thời gian bảo hộ, khung giờ tuyên chiến và liên minh lân cận. Báo lãnh đạo những thay đổi, lộ trình gặp rủi ro và có cần điều chỉnh kế hoạch hay không.
Hằng tuần · Lập kế hoạch chiếm đóng|Đánh dấu mục tiêu ưu tiên và đường dự phòng trên bản đồ. Lên lịch chiếm và bàn giao, kiểm tra thỏa thuận với Nova Family và máy chủ 1616, rồi giải thích ta có thể giữ những vùng nào.
Trước trận · Phân đội|Đối chiếu danh sách đăng ký, sức mạnh đội hình, kháng độc và kỹ năng nghề. Xác nhận người dẫn tập kết, lực lượng đồn trú và tiếp viện. Chia sẻ tọa độ và giờ máy chủ. Phối hợp với đồng minh trong các trận liên máy chủ, tiền đồn và Cung điện Vàng.
Trong trận · Điều phối thay đổi|Thống nhất ai chỉ huy trận đấu. Nếu số người tham gia thay đổi, phân công lại theo kế hoạch đã duyệt và báo trên Discord.
Sau trận · Cập nhật kế hoạch|Ghi nhận được mất, cập nhật bản đồ và đề xuất cải tiến với lãnh đạo.
Ví dụ · Hai mục tiêu cùng lúc|Một ngân hàng hết bảo hộ đúng lúc bắt đầu chiếm thành phố. Chỉ có một người có thể dẫn tập kết.
Đề xuất của bạn|Giữ nguyên đội chiếm thành phố. Nhờ đồng minh bảo vệ ngân hàng và thống nhất phương án dự phòng.
Tin nhắn Discord mẫu sau khi được duyệt|“18:50 giờ máy chủ · Đội A tập trung tại điểm đánh dấu thành phố. Đội B xác nhận lực lượng bảo vệ ngân hàng trước 18:55. Nếu thiếu hỗ trợ, hãy giữ ngân hàng và chờ lệnh tiếp theo.”
Bạn có phù hợp?|Bạn hiểu Mùa 5, bình tĩnh khi thay đổi kế hoạch và giải thích rõ quyết định. Tư duy chiến lược quan trọng hơn lực chiến.
Yêu cầu|Dùng Discord thường xuyên và khá thành thạo việc phân tích dữ liệu người chơi và liên minh.
Điểm cộng|Có kinh nghiệm dùng công cụ AI để lập kế hoạch hoặc phân tích.
Ai quyết định?|Bạn đề xuất mục tiêu, giải thích lợi hại và phân công. R5 và ban lãnh đạo phê duyệt các tuyên chiến lớn, cam kết ngoại giao và thỏa thuận lãnh thổ.
Quyền lợi R4
Luân phiên lái tàu khen thưởng cuối tuần, không có thời gian chờ. Vẫn có thể nhận thưởng vào ngày thường trong cùng tuần.
Tham gia quyết định và chủ động cải tiến kế hoạch.
Thảo luận riêng với lãnh đạo, dùng công cụ theo vai trò và xem dữ liệu người chơi.
Làm việc trực tiếp với Nova Family và lãnh đạo máy chủ 1616.
`),
 id:page(`
Bahasa|Bagikan|Salin nama|Disalin|Musim 5 · Wild West|Pemimpin perencanaan perang
Sebagai R4, kamu mengusulkan bank dan kota yang perlu direbut, dipertahankan, atau diserahkan Sapphire. Buat peta mingguan dan tugas yang jelas untuk tiap tim.
Untuk mendaftar, hubungi RaidARQN di NvSP.|Kamu bisa mendaftar tanpa menjadi anggota NvSP.
Tugasmu
Harian · Laporkan perubahan|Periksa masa perlindungan, jadwal deklarasi, dan aliansi sekitar. Beri tahu pimpinan apa yang berubah, rute yang berisiko, dan apakah rencana perlu disesuaikan.
Mingguan · Rencanakan perebutan|Tandai target prioritas dan rute cadangan di peta. Jadwalkan perebutan dan serah terima, periksa kesepakatan dengan Nova Family dan server 1616, lalu jelaskan wilayah yang bisa kita pertahankan.
Sebelum pertempuran · Bagi tugas|Bandingkan pendaftar, kekuatan regu, resistansi, dan keterampilan profesi. Pastikan pemimpin reli, garnisun, dan bala bantuan siap. Bagikan koordinat dan waktu server. Koordinasikan pertempuran lintas server, pos terdepan, dan Istana Emas dengan sekutu.
Saat pertempuran · Koordinasikan perubahan|Sepakati siapa yang memimpin. Jika jumlah peserta berubah, alihkan tugas sesuai rencana yang disetujui dan umumkan di Discord.
Setelahnya · Perbarui rencana|Catat hasil dan kerugian, perbarui peta, lalu usulkan perbaikan kepada pimpinan.
Contoh · Dua target bersamaan|Perlindungan bank berakhir saat perebutan kota dimulai. Hanya ada satu pemimpin reli.
Usulanmu|Pertahankan keutuhan tim kota. Minta sekutu menjaga bank dan sepakati rencana cadangan jika mereka tidak bisa.
Contoh pesan Discord setelah disetujui|“18:50 waktu server · Tim A, berkumpul di penanda kota. Tim B, konfirmasi penjagaan bank sebelum 18:55. Jika tak ada bantuan, pertahankan bank dan tunggu instruksi berikutnya.”
Apakah kamu cocok?|Kamu memahami Musim 5, tetap tenang saat rencana berubah, dan menjelaskan keputusan dengan jelas. Strategi lebih penting daripada kekuatan.
Wajib|Rutin menggunakan Discord dan cukup mahir menganalisis data pemain serta aliansi.
Nilai tambah|Pengalaman memakai alat AI untuk perencanaan atau analisis.
Siapa yang memutuskan?|Kamu mengusulkan target, menjelaskan untung rugi, dan membagi tugas. R5 dan pimpinan menyetujui deklarasi besar, komitmen diplomatik, dan kesepakatan wilayah.
Manfaat R4
Giliran kereta penghargaan akhir pekan tanpa masa tunggu. Kamu tetap bisa menang pada hari kerja di minggu yang sama.
Ikut mengambil keputusan dan bebas memperbaiki proses perencanaan.
Akses diskusi pribadi pimpinan, fitur portal sesuai peran, dan analisis pemain.
Kerja sama langsung dengan Nova Family dan pimpinan server 1616.
`),
 ko:page(`
언어|공유|이름 복사|복사됨|시즌 5 · 서부 개척 시대|전쟁 기획 책임자
R4로서 Sapphire가 점령하거나 지키거나 넘겨줄 은행과 도시를 제안합니다. 주간 작전 지도를 만들고 각 팀에 명확한 임무를 배정합니다.
지원하려면 NvSP의 RaidARQN에게 연락하세요.|NvSP 소속이 아니어도 지원할 수 있습니다.
담당 업무
매일 · 변동 사항 보고|보호 시간, 선전포고 가능 시간, 인근 연맹을 확인합니다. 무엇이 바뀌었는지, 어떤 경로가 위험하며 계획을 조정해야 하는지 지도부에 알립니다.
매주 · 점령 계획 수립|지도에 우선 목표와 예비 경로를 표시합니다. 점령과 인계 일정을 잡고 Nova Family 및 1616 서버와의 합의를 확인해 방어 가능한 지역을 설명합니다.
전투 전 · 팀 배정|참가 신청, 부대 전력, 저항력, 직업 스킬을 비교합니다. 집결장, 주둔군, 지원군을 확정하고 좌표와 서버 시간을 공유합니다. 동맹과 서버 간 전투, 전초기지 및 황금 궁전 전투를 조율합니다.
전투 중 · 변경 사항 조율|누가 현장을 지휘할지 정합니다. 참여 인원이 바뀌면 승인된 계획 안에서 인원을 재배치하고 Discord로 알립니다.
전투 후 · 계획 갱신|성과와 손실을 기록하고 지도를 갱신한 뒤 지도부에 개선점을 제안합니다.
예시 · 두 목표가 겹칠 때|도시 점령 시작과 동시에 은행 보호가 종료됩니다. 집결장은 한 명만 참여할 수 있습니다.
제안할 내용|도시 팀을 그대로 유지합니다. 동맹에 은행 방어를 요청하고 지원이 어려울 경우의 대안을 정합니다.
승인 후 Discord 공지 예시|“서버 시간 18:50 · A팀은 도시 표식에 모이세요. B팀은 18:55까지 은행 방어 지원 여부를 확인하세요. 지원이 없으면 은행을 지키고 다음 지시를 기다리세요.”
이런 분을 찾습니다|시즌 5를 잘 알고 계획이 바뀌어도 침착하게 판단하며 결정을 명확히 설명하는 분. 전투력보다 전략적 사고가 중요합니다.
필수|Discord를 정기적으로 사용하고 플레이어 및 연맹 데이터 분석에 익숙해야 합니다.
우대|계획 수립이나 분석에 AI 도구를 활용해 본 경험.
결정 권한|목표를 추천하고 장단점을 설명하며 업무를 분담합니다. 주요 선전포고, 외교 약속, 영토 협정은 R5와 지도부의 승인을 받습니다.
R4 혜택
주말 포상 열차 순번에는 대기 시간이 없습니다. 같은 주 평일에도 수상할 수 있습니다.
연맹 의사 결정에 참여하고 기획 방식을 개선할 수 있습니다.
지도부 전용 대화, 역할별 포털 도구 및 플레이어 분석 자료를 이용합니다.
Nova Family 및 1616 서버 지도부와 직접 협력합니다.
`),
 ar:page(`
اللغة|مشاركة|نسخ الاسم|تم النسخ|الموسم 5 · الغرب الأمريكي|مسؤول التخطيط الحربي
بصفتك R4 تقترح البنوك والمدن التي ينبغي لـ Sapphire السيطرة عليها أو الاحتفاظ بها أو تسليمها. تُعدّ خريطة أسبوعية وتحدّد مهمة واضحة لكل فريق.
للتقديم، تواصل مع RaidARQN في NvSP.|يمكنك التقديم حتى إن لم تكن عضوًا في NvSP.
مهامك
يوميًا · الإبلاغ عن التغييرات|راقب أوقات الحماية وفترات إعلان الحرب والتحالفات المجاورة. أبلغ القيادة بما تغيّر والمسار المعرّض للخطر وما إذا كانت الخطة تحتاج إلى تعديل.
أسبوعيًا · إعداد خطة السيطرة|حدّد الأولويات والمسار البديل على الخريطة. ضع مواعيد السيطرة والتسليم وراجع الاتفاقات مع Nova Family والخادم 1616 واشرح ما يمكننا الدفاع عنه.
قبل المعركة · توزيع الفرق|قارن تسجيلات الحضور وقوة الفرق والمقاومة ومهارات المهنة. أكّد قادة الحشود والحاميات والتعزيزات وشارك الإحداثيات وتوقيت الخادم. نسّق مع الحلفاء لمعارك الخوادم والمواقع المتقدمة والقصر الذهبي.
أثناء المعركة · تنسيق التغييرات|اتفقوا على من يقود المعركة. إذا تغيّر الحضور فأعد توزيع اللاعبين ضمن الخطة المعتمدة وأبلغهم عبر Discord.
بعد المعركة · تحديث الخطة|سجّل المكاسب والخسائر وحدّث الخريطة واقترح على القيادة ما ينبغي تغييره في المرة المقبلة.
مثال · هدفان في الوقت نفسه|تنتهي حماية بنك مع بدء السيطرة على مدينة، ولا يتوفر سوى قائد حشد واحد.
توصيتك|أبقِ فريق المدينة معًا. اطلب من حليف حماية البنك واتفق معه على بديل إن تعذّر ذلك.
مثال لرسالة على Discord بعد الموافقة|«الساعة 18:50 بتوقيت الخادم، يتجمع الفريق أ عند علامة المدينة. يؤكد الفريق ب تغطية البنك بحلول 18:55. في حال غياب الدعم، دافعوا عن البنك وانتظروا التعليمات التالية.»
هل يناسبك الدور؟|تعرف الموسم الخامس جيدًا وتحافظ على هدوئك عند تغيّر الخطط وتشرح قراراتك بوضوح. التفكير الاستراتيجي أهم من القوة.
مطلوب|استخدام Discord بانتظام والقدرة على تحليل بيانات اللاعبين والتحالف بارتياح.
ميزة إضافية|خبرة في استخدام أدوات الذكاء الاصطناعي للتخطيط أو التحليل.
من يتخذ القرار؟|تقترح الهدف وتشرح المزايا والمخاطر وتوزّع المهام. تتطلب إعلانات الحرب الكبرى والالتزامات الدبلوماسية واتفاقيات الأراضي موافقة R5 والقيادة.
مزايا رتبة R4
دور في قطار المكافآت بنهاية الأسبوع من دون فترة انتظار، مع إمكانية الفوز بجائزة أخرى خلال أيام الأسبوع نفسه.
المشاركة في اتخاذ القرارات وحرية تحسين التخطيط.
نقاشات القيادة الخاصة وأدوات البوابة المناسبة للدور وتحليلات اللاعبين.
تعاون مباشر مع Nova Family وقيادة الخادم 1616.
`),
 'zh-CN':page(`
语言|分享|复制名字|已复制|第5赛季 · 狂野西部|战事策划负责人
作为 R4，你要建议 Sapphire 应该占领、防守或移交哪些银行和城市。每周制作一张计划地图，为每支队伍明确分工。
申请请联系 NvSP 的 RaidARQN。|非 NvSP 成员也可以申请。
工作内容
每天 · 汇报变化|检查保护倒计时、宣战时段和周边联盟动向。向管理层说明哪些情况有变、哪条路线有风险，以及是否需要调整计划。
每周 · 制定占领计划|在地图上标出优先目标和备用路线。安排占领和交接时间，核对与 Nova Family 和 1616 服的约定，说明哪些领地能守住。
战前 · 分配队伍|对照报名情况、编队战力、抗性和职业技能，确认集结队长、驻防和增援人选。分享坐标和服务器时间，与盟友协调跨服战、战区前哨和黄金宫殿争夺战。
战中 · 协调调整|事先确定谁负责现场指挥。出勤有变时，在获批计划内调整分工并通过 Discord 通知大家。
战后 · 更新计划|记录得失，更新地图，向管理层提出下次的改进建议。
示例 · 两个目标时间冲突|银行保护结束时正好要开始攻城，但只有一名集结队长能上线。
你的建议|保留完整的攻城队，请盟友协防银行，同时商定无法支援时的备用方案。
获批后的 Discord 通知示例|“服务器时间 18:50，A 队在城市标记处集合。B 队在 18:55 前确认银行是否有支援。若无支援，守住银行并等待下一步指令。”
适合你吗？|熟悉第5赛季，计划有变时能保持冷静，清楚解释决策。战略思维比战力更重要。
必备条件|经常使用 Discord，能较熟练地分析玩家和联盟数据。
加分项|有使用 AI 工具辅助规划或分析的经验。
谁来决策？|你负责推荐目标、说明利弊并分配任务。重大宣战、外交承诺及领地协议须经 R5 和管理层批准。
R4 福利
参与周末奖励列车轮值，无冷却期，同一周仍可获得工作日奖励。
参与联盟决策，自主改进规划方式。
参与管理层内部讨论，使用相应的门户工具和玩家分析数据。
与 Nova Family 及 1616 服管理层直接合作。
`),
 'zh-TW':page(`
語言|分享|複製名字|已複製|第5賽季 · 狂野西部|戰事規劃負責人
身為 R4，你要建議 Sapphire 應該佔領、防守或移交哪些銀行和城市。每週製作一張計畫地圖，為每支隊伍明確分工。
申請請聯絡 NvSP 的 RaidARQN。|非 NvSP 成員也可以申請。
工作內容
每天 · 回報變化|檢查保護倒數、宣戰時段和鄰近聯盟動向。向管理層說明哪些情況有變、哪條路線有風險，以及是否要調整計畫。
每週 · 擬定佔領計畫|在地圖上標出優先目標和備用路線。安排佔領和交接時間，核對與 Nova Family 和 1616 服的約定，說明哪些領地守得住。
戰前 · 分配隊伍|比對報名情況、編隊戰力、抗性和職業技能，確認集結隊長、駐防和增援人選。分享座標和伺服器時間，與盟友協調跨服戰、戰區前哨和黃金宮殿爭奪戰。
戰中 · 協調調整|事先確定誰負責現場指揮。出席人數有變時，依核准的計畫調整分工並透過 Discord 通知大家。
戰後 · 更新計畫|記錄得失，更新地圖，向管理層提出下次的改善建議。
範例 · 兩個目標時間衝突|銀行保護結束時正好要開始攻城，但只有一名集結隊長能上線。
你的建議|保留完整的攻城隊，請盟友協防銀行，同時商定無法支援時的備案。
核准後的 Discord 通知範例|「伺服器時間 18:50，A 隊在城市標記處集合。B 隊在 18:55 前確認銀行是否有支援。若無支援，守住銀行並等待下一步指令。」
適合你嗎？|熟悉第5賽季，計畫有變時能保持冷靜，清楚說明決策。戰略思維比戰力更重要。
必備條件|經常使用 Discord，能熟練分析玩家和聯盟資料。
加分項|有使用 AI 工具協助規劃或分析的經驗。
誰來決策？|你負責推薦目標、說明利弊並分配任務。重大宣戰、外交承諾及領地協議須經 R5 和管理層核准。
R4 福利
參與週末獎勵列車輪值，無冷卻期，同一週仍可獲得平日獎勵。
參與聯盟決策，自主改善規劃方式。
參與管理層內部討論，使用對應的入口網站工具和玩家分析資料。
與 Nova Family 和 1616 服管理層直接合作。
`)
};
