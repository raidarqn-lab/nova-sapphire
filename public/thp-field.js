import {parseTotalHeroPower,formatTotalHeroPower} from './thp-number.js?v=full-thp-1';
export const thpCopy={
"zh-CN":{
  "label": "英雄总战力（THP）",
  "help": "请输入完整的数字。可以使用逗号、句点和空格：179,254,151 或 179.254.151。",
  "preview": "将保存：{value} THP",
  "invalid": "请输入完整的英雄总战力，例如 179254151 或 179,254,151。",
  "ranking": "游戏内：头像 → 服务器/战区按钮 → 排名 → 英雄总战力。请使用英雄总战力，而非个人战力或小队战力。"
},
"zh-TW":{
  "label": "英雄總戰力（THP）",
  "help": "請輸入完整的數字。可以使用逗號、句點和空格：179,254,151 或 179.254.151。",
  "preview": "將儲存：{value} THP",
  "invalid": "請輸入完整的英雄總戰力，例如 179254151 或 179,254,151。",
  "ranking": "遊戲內：頭像 → 伺服器/戰區按鈕 → 排名 → 英雄總戰力。請使用英雄總戰力，而非個人戰力或小隊戰力。"
},

 id:{label:'Total Kekuatan Hero (THP)',help:'Masukkan angka lengkap. Kamu bisa memakai titik, koma, atau spasi, misalnya 179.254.151.',preview:'Akan disimpan sebagai {value} THP',invalid:'Masukkan THP lengkap, misalnya 179254151 atau 179.254.151.',ranking:'Di dalam gim, buka avatar → server/zona perang → Peringkat → Total Kekuatan Hero.'},
 en:{label:'Total Hero Power (THP)',help:'Enter the full number. Commas, periods and spaces are accepted: 179,254,151 or 179.254.151.',preview:'Will save: {value} THP',invalid:'Enter the full THP number, for example 179254151 or 179,254,151.',ranking:'In game: avatar → server/Warzone button → Rankings → Total Hero Power. Use Total Hero Power, not Individual Power or squad power.'},
 fr:{label:'Puissance totale des héros (THP)',help:'Saisissez le nombre complet. Virgules, points et espaces sont acceptés : 179 254 151 ou 179.254.151.',preview:'Valeur à enregistrer : {value} THP',invalid:'Saisissez le nombre THP complet, par exemple 179254151 ou 179 254 151.',ranking:'En jeu : avatar → bouton serveur/zone de guerre → Classement → Puissance totale des héros. Utilisez la puissance totale des héros, pas la puissance individuelle ni celle d’une escouade.'},
 de:{label:'Gesamte Heldenstärke (THP)',help:'Gib die vollständige Zahl ein. Kommas, Punkte und Leerzeichen sind erlaubt: 179.254.151 oder 179,254,151.',preview:'Wird gespeichert: {value} THP',invalid:'Gib die vollständige THP-Zahl ein, zum Beispiel 179254151 oder 179.254.151.',ranking:'Im Spiel: Avatar → Server-/Kriegszonen-Schaltfläche → Rangliste → Gesamte Heldenstärke. Verwende die gesamte Heldenstärke, nicht die individuelle Stärke oder Truppstärke.'},
 es:{label:'Poder total de héroes (THP)',help:'Introduce el número completo. Se aceptan comas, puntos y espacios: 179.254.151 o 179,254,151.',preview:'Se guardará: {value} THP',invalid:'Introduce el número THP completo, por ejemplo 179254151 o 179.254.151.',ranking:'En el juego: avatar → botón de servidor/zona de guerra → Clasificación → Poder total de héroes. Usa el poder total de héroes, no el poder individual ni el de una escuadra.'},
 pt:{label:'Poder total dos heróis (THP)',help:'Digite o número completo. Vírgulas, pontos e espaços são aceitos: 179.254.151 ou 179,254,151.',preview:'Será salvo: {value} THP',invalid:'Digite o número THP completo, por exemplo 179254151 ou 179.254.151.',ranking:'No jogo: avatar → botão do servidor/zona de guerra → Classificação → Poder total dos heróis. Use o poder total dos heróis, não o poder individual nem o de uma tropa.'},
 ko:{label:'총 영웅 전투력 (THP)',help:'전체 숫자를 입력하세요. 쉼표, 마침표, 공백을 사용할 수 있습니다: 179,254,151 또는 179.254.151.',preview:'저장할 값: {value} THP',invalid:'THP 전체 숫자를 입력하세요. 예: 179254151 또는 179,254,151.',ranking:'게임에서 아바타 → 서버/전쟁 구역 버튼 → 랭킹 → 총 영웅 전투력. 개인 전투력이나 부대 전투력이 아닌 총 영웅 전투력을 사용하세요.'},
 vi:{label:'Tổng sức mạnh anh hùng (THP)',help:'Nhập đầy đủ số. Chấp nhận dấu phẩy, dấu chấm và dấu cách: 179.254.151 hoặc 179,254,151.',preview:'Sẽ lưu: {value} THP',invalid:'Nhập đầy đủ số THP, ví dụ 179254151 hoặc 179.254.151.',ranking:'Trong game: ảnh đại diện → nút máy chủ/chiến khu → Xếp hạng → Tổng sức mạnh anh hùng. Dùng tổng sức mạnh anh hùng, không phải sức mạnh cá nhân hay đội hình.'},
 ar:{label:'إجمالي قوة الأبطال (THP)',help:'أدخل الرقم كاملًا. تُقبل الفواصل والنقاط والمسافات: 179,254,151 أو 179.254.151.',preview:'سيُحفظ: {value} THP',invalid:'أدخل رقم THP كاملًا، مثل 179254151 أو 179,254,151.',ranking:'داخل اللعبة: الصورة الشخصية ← زر الخادم/منطقة الحرب ← التصنيف ← إجمالي قوة الأبطال. استخدم إجمالي قوة الأبطال، وليس القوة الفردية أو قوة الفريق.'}
};
const warnings={
"zh-CN":"使用英雄总战力（THP），而非单个战力或小队战力。从英雄总战力排名中复制该数值。",
"zh-TW":"使用英雄總戰力（THP），而非單個戰力或小隊戰力。從英雄總戰力排名中複製該數值。",

 id:'Gunakan Total Kekuatan Hero (THP), bukan kekuatan individu atau skuad. Salin angka dari peringkat Total Kekuatan Hero.',
 "en": "Use Total Hero Power (THP), NOT Individual Power or squad power. Copy the value from the Total Hero Power ranking.",
 "fr": "Utilisez la puissance totale des héros (THP), PAS la puissance individuelle ni celle d’une escouade. Copiez la valeur du classement de puissance totale des héros.",
 "de": "Gesamte Heldenstärke (THP), NICHT individuelle Stärke oder Truppstärke. Übernimm den Wert aus der Rangliste für gesamte Heldenstärke.",
 "es": "Usa el poder total de héroes (THP), NO el poder individual ni el de una escuadra. Copia el valor de la clasificación de poder total de héroes.",
 "pt": "Use o poder total dos heróis (THP), NÃO o poder individual ou de uma tropa. Copie o valor do ranking de poder total dos heróis.",
 "ko": "총 영웅 전투력(THP)을 입력하세요. 개인 전투력이나 분대 전투력이 아닙니다. 총 영웅 전투력 순위의 값을 확인하세요.",
 "vi": "Nhập tổng sức mạnh anh hùng (THP), KHÔNG phải sức mạnh cá nhân hay đội hình. Lấy giá trị từ bảng xếp hạng tổng sức mạnh anh hùng.",
 "ar": "استخدم إجمالي قوة الأبطال (THP)، وليس القوة الفردية أو قوة الفريق. انسخ القيمة من تصنيف إجمالي قوة الأبطال."
};
for(const [code,warning] of Object.entries(warnings))thpCopy[code].warning=warning;
export function mountTotalHeroPower(input,{locale,labels,help,ranking,preview,warning}){
 const copy=()=>thpCopy[locale()]||thpCopy.en;
 function paint(){
  const text=copy(),power=parseTotalHeroPower(input.value),hasValue=!!input.value.trim();
  input.placeholder=formatTotalHeroPower(179254151,locale());labels.forEach(label=>label.textContent=text.label);help.textContent=text.help;ranking.textContent=text.ranking;warning.textContent=text.warning;
  input.setCustomValidity(hasValue&&power===null?text.invalid:'');
  if(hasValue&&power===null)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
  preview.hidden=power===null;preview.textContent=power===null?'':text.preview.replace('{value}',formatTotalHeroPower(power,locale()));
  return power;
 }
 input.addEventListener('input',paint);
 input.addEventListener('invalid',()=>input.setCustomValidity(copy().invalid));
 return {paint,fill(power){input.value=formatTotalHeroPower(power,locale());paint();},read(){
  const power=paint();if(power===null){input.setCustomValidity(copy().invalid);const folio=input.closest('details');if(folio)folio.open=true;input.reportValidity();}return power;
 }};
}
