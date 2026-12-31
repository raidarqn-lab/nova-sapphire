// Join and leave, send a group alert, dismiss, open settings.
export const guideCopy={pl:["Dołącz do Nova Family, włącz powiadomienia o wykopaliskach w sekcji Dane gracza i zweryfikuj konto Discord. Otrzymasz powiadomienia o wykopaliskach zwykłych i dronowych. Wyłącz je, aby opuścić grupę.", "Na kanale #dig-alerts wpisz @dig, wybierz aplikację dig i wyślij samą wzmiankę. Bot powiadomi grupę jeden raz w 11 językach.", "Rozumiem", "Ustawienia wykopalisk"],

 "en": [
  "Join Nova Family, then turn on Dig alerts in Player Details and verify Discord. You’ll get alerts for regular and drone digs. Turn it off to leave the group.",
  "Found a dig in the game? In #dig-alerts, type @dig, select the dig app and send just the mention. The bot alerts the group once in 11 languages.",
  "Got it",
  "Open dig settings"
 ],
 "ar": [
  "انضم إلى Nova Family، ثم فعّل تنبيهات الحفر من «بيانات اللاعب» وأكّد حساب Discord لتلقي تنبيهات الحفر العادي وحفر الطائرات المسيّرة. أوقفها لمغادرة المجموعة.",
  "وجدت موقع حفر في اللعبة؟ في #dig-alerts اكتب @dig واختر تطبيق dig وأرسل الإشارة وحدها. ينبّه البوت المجموعة مرة واحدة بـ 11 لغة.",
  "فهمت",
  "إعدادات تنبيهات الحفر"
 ],
 "de": [
  "Tritt Nova Family bei, aktiviere unter „Spielerdaten“ die Grabungsalarme und bestätige Discord. Du erhältst Alarme für normale Grabungen und Drohnengrabungen. Beim Ausschalten verlässt du die Gruppe.",
  "Grabung im Spiel entdeckt? Tippe in #dig-alerts @dig ein, wähle die App dig und sende nur die Erwähnung. Der Bot benachrichtigt die Gruppe einmal in 11 Sprachen.",
  "Verstanden",
  "Alarme einstellen"
 ],
 "es": [
  "Únete a Nova Family, activa los avisos de excavación en «Datos del jugador» y verifica Discord. Recibirás avisos de excavaciones normales y de drones. Desactívalos para salir del grupo.",
  "¿Encontraste una excavación en el juego? En #dig-alerts escribe @dig, elige la aplicación dig y envía solo la mención. El bot avisa al grupo una vez en 11 idiomas.",
  "Entendido",
  "Configurar avisos"
 ],
 "fr": [
  "Rejoins Nova Family, active les alertes de fouilles dans « Profil du joueur » et confirme ton compte Discord. Tu recevras les alertes de fouilles classiques et par drone. Désactive-les pour quitter le groupe.",
  "Une fouille dans le jeu ? Dans #dig-alerts, tape @dig, choisis l’application dig et envoie uniquement la mention. Le bot prévient le groupe une seule fois en 11 langues.",
  "Compris",
  "Régler les alertes"
 ],
 "pt": [
  "Entre na Nova Family, ative os alertas de escavação em “Dados do jogador” e confirme o Discord. Você receberá alertas de escavações normais e de drones. Desative para sair do grupo.",
  "Achou uma escavação no jogo? Em #dig-alerts, digite @dig, escolha o aplicativo dig e envie só a menção. O bot avisa o grupo uma vez em 11 idiomas.",
  "Entendi",
  "Configurar alertas"
 ],
 "vi": [
  "Tham gia Nova Family, bật báo đào kho báu trong Thông tin người chơi rồi xác minh Discord. Bạn sẽ nhận thông báo đào thường và đào drone. Tắt để rời nhóm.",
  "Thấy điểm đào trong game? Trong #dig-alerts, nhập @dig, chọn ứng dụng dig và chỉ gửi lượt nhắc đó. Bot sẽ báo cho nhóm một lần bằng 11 ngôn ngữ.",
  "Đã hiểu",
  "Cài đặt thông báo"
 ],
 "id": [
  "Bergabunglah dengan Nova Family, aktifkan notifikasi penggalian di Data pemain lalu verifikasi Discord. Kamu akan mendapat notifikasi penggalian biasa dan drone. Nonaktifkan untuk keluar dari grup.",
  "Menemukan penggalian di dalam game? Di #dig-alerts, ketik @dig, pilih aplikasi dig dan kirim sebutan itu saja. Bot memberi tahu grup satu kali dalam 11 bahasa.",
  "Mengerti",
  "Atur notifikasi"
 ],
 "ko": [
  "Nova Family에 가입하고 플레이어 정보에서 발굴 알림을 켠 뒤 Discord 계정을 인증하세요. 일반 발굴과 드론 발굴 알림을 모두 받습니다. 알림을 끄면 그룹에서 나갑니다.",
  "게임에서 발굴을 발견했나요? #dig-alerts에서 @dig를 입력하고 dig 앱을 선택한 뒤 멘션만 보내세요. 봇이 11개 언어로 그룹에 한 번 알립니다.",
  "확인",
  "발굴 알림 설정"
 ],
 "zh-CN": [
  "加入 Nova Family，在“玩家资料”中开启挖掘提醒并验证 Discord，即可收到普通挖掘和无人机挖掘提醒。关闭即可退出群组。",
  "在游戏中发现挖掘点？在 #dig-alerts 输入 @dig，选择 dig 应用，只发送这条提及。机器人会用 11 种语言向群组发送一次提醒。",
  "知道了",
  "打开挖掘提醒设置"
 ],
 "zh-TW": [
  "加入 Nova Family，在「玩家資料」開啟挖掘通知並驗證 Discord，即可收到一般挖掘和無人機挖掘通知。關閉即可退出群組。",
  "在遊戲中發現挖掘點？在 #dig-alerts 輸入 @dig，選擇 dig 應用程式，只傳送這則提及。機器人會以 11 種語言通知群組一次。",
  "知道了",
  "開啟挖掘通知設定"
 ]
};

// Keep identifiers in their original direction, including in Arabic.
function explain(node,text){
 node.replaceChildren();
 for(const part of text.split(/(#dig-alerts|@dig)/)){
  if(part==='#dig-alerts'||part==='@dig'){
   const tag=document.createElement('bdi');
   tag.dir='ltr';
   tag.textContent=part;
   node.append(tag);
  }else node.append(part);
 }
}

export function createDigGuide(id,lang,title){
 const key='nova-dig-intro-v1:'+id;
 try{if(localStorage.getItem(key)==='seen')return null;}catch{}
 const section=document.createElement('section');
 section.className='dig-guide discord-contact';
 section.innerHTML='<h2 id="dig-guide-title" tabindex="-1" autofocus></h2><p></p><p class="dig-example"></p>';
 const [intro,how,done,settings]=guideCopy[lang]||guideCopy.en;
 section.querySelector('h2').textContent=title;
 explain(section.querySelector('p'),intro);
 explain(section.querySelector('.dig-example'),how);
 return {section,done,settings,acknowledge(){
  try{localStorage.setItem(key,'seen');}catch{}
 }};
}
