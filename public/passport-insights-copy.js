import {announcementLabels} from './passport-announcements.js?v=board-1';
const keys='journey alliance read local season mutualAssistance cleanUp conquest defeat result counted next peer comparison records assigned firstPower days recent'.split(' ');
const phrases={pl:"Moje postępy|Sojusz|Przeczytaj wiadomość|Czas lokalny|Sezon|Wzajemna pomoc|Porządki|Podbój|Porażka|Wyniki pojedynku|Zapisane wyniki|Następny cel|Ten sam poziom Kwatery Głównej|Mediana|Rekordy osobiste|Moje przydziały|Moc pierwszego oddziału|Wygrane dni|Ostatnie wyniki",

 en:'My journey|Alliance|Read message|Local time|Season|Mutual Assistance|Clean Up|Conquest|Defeat|Duel results|Recorded totals|Next milestone|Same HQ|Median|Personal records|My assignments|First squad power|Days won|Latest results',
 es:'Mi trayectoria|Alianza|Leer mensaje|Hora local|Temporada|Ayuda mutua|Limpieza|Conquista|Derrota|Resultados del duelo|Totales registrados|Próximo hito|Mismo cuartel|Mediana|Récords personales|Mis puestos|Poder del primer escuadrón|Días ganados|Últimos resultados',
 fr:'Mon parcours|Alliance|Lire le message|Heure locale|Saison|Entraide|Nettoyage|Conquête|Défaite|Résultats du duel|Totaux enregistrés|Prochain palier|Même QG|Médiane|Records personnels|Mes affectations|Puissance du premier escadron|Jours gagnés|Derniers résultats',
 de:'Mein Weg|Allianz|Nachricht lesen|Ortszeit|Saison|Gegenseitige Hilfe|Aufräumen|Eroberung|Niederlage|Duellergebnisse|Erfasste Summen|Nächstes Ziel|Gleiches HQ|Median|Persönliche Rekorde|Meine Einsätze|Stärke des ersten Trupps|Gewonnene Tage|Letzte Ergebnisse',
 pt:'Minha trajetória|Aliança|Ler mensagem|Hora local|Temporada|Ajuda mútua|Limpeza|Conquista|Derrota|Resultados do duelo|Totais registrados|Próximo marco|Mesmo QG|Mediana|Recordes pessoais|Minhas funções|Poder do primeiro esquadrão|Dias vencidos|Últimos resultados',
 id:'Perjalananku|Aliansi|Baca pesan|Waktu lokal|Musim|Bantuan bersama|Pembersihan|Penaklukan|Kekalahan|Hasil duel|Total tercatat|Target berikutnya|Markas setara|Median|Rekor pribadi|Tugas saya|Kekuatan skuad pertama|Hari menang|Hasil terbaru',
 vi:'Hành trình của tôi|Liên minh|Đọc tin|Giờ địa phương|Mùa|Tương trợ|Dọn dẹp|Chinh phục|Đánh bại|Kết quả đối đầu|Tổng đã ghi nhận|Mốc kế tiếp|Cùng cấp căn cứ|Trung vị|Kỷ lục cá nhân|Phân công của tôi|Sức mạnh đội một|Ngày thắng|Kết quả mới nhất',
 ko:'나의 여정|연맹|메시지 읽기|현지 시간|시즌|상호 지원|정리|정복|격파|대결 결과|기록된 합계|다음 목표|동일 본부 레벨|중앙값|개인 기록|내 배정|1부대 전투력|승리 일수|최근 결과',
 ar:'رحلتي|التحالف|قراءة الرسالة|التوقيت المحلي|الموسم|المساعدة المتبادلة|التطهير|الغزو|الهزيمة|نتائج المبارزة|المجاميع المسجلة|المحطة التالية|نفس مستوى المقر|الوسيط|أرقامي القياسية|مهامي|قوة الفرقة الأولى|أيام الفوز|أحدث النتائج',
 'zh-CN':'我的历程|联盟|阅读消息|本地时间|赛季|互助|清理|征服|击败|对决结果|已记录总分|下个里程碑|相同总部等级|中位数|个人纪录|我的安排|一队战力|获胜天数|最新结果',
 'zh-TW':'我的歷程|聯盟|閱讀訊息|當地時間|賽季|互助|清理|征服|擊敗|對決結果|已記錄總分|下個里程碑|相同總部等級|中位數|個人紀錄|我的安排|一隊戰力|獲勝天數|最新結果'
};
export function insightCopy(lang){
 const values=(phrases[lang]||phrases.en).split('|');
 return {...Object.fromEntries(keys.map((k,i)=>[k,values[i]])),announcements:announcementLabels(lang)[0]};
}
export const extraRoutes=['announcements','journey','alliance'];
export const extraRoute=hash=>extraRoutes.find(name=>hash==='#'+name);
export function addMemberPages(){
 const paths={
  announcements:'M3 9h5l11-5v16L8 15H3zM8 9v6l2 6H6l-2-6M22 10v4',
  journey:'M4 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0m4 0h8a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7h7m0 0 4-4 4 4-4 4z',
  alliance:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6'
 };
 const nav=document.querySelector('.view-tabs');
 for(const id of extraRoutes){
  const link=document.createElement('button');
  link.type='button';link.dataset.view=id;link.setAttribute('aria-pressed','false');
  link.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg><span></span>';
  nav.querySelector('[data-view='+(id==='announcements'?'home':id==='journey'?'journal':'trains')+']').after(link);
  const section=document.createElement('section');section.id=id;section.hidden=true;
  section.className='nv-reader';section.tabIndex=-1;document.getElementById('performance').after(section);
 }
 return lang=>{
  const names=insightCopy(lang);
  for(const id of extraRoutes){
   nav.querySelector('button[data-view='+id+'] span').textContent=names[id];
   document.getElementById(id).setAttribute('aria-label',names[id]);
  }
 };
}
