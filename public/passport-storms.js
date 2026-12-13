// Role badges use only the seat recorded for this particular team.
const copy={
 en:'Storm signups|Canyon Storm|Desert Storm|Team|Server time|Registered|Completed|Next event pending|Time pending|Either team|Search registrations|No matches|No signups yet|Signups show availability. Leadership confirms the final lineup.',
 fr:'Inscriptions aux tempêtes|Tempête du canyon|Tempête du désert|Équipe|Heure du serveur|Inscrits|Terminé|Prochain événement à confirmer|Heure à confirmer|Les deux équipes|Rechercher un inscrit|Aucun résultat|Aucune inscription|Les inscriptions indiquent les disponibilités. La direction confirme la composition finale.',
 es:'Inscripciones a tormentas|Tormenta del Cañón|Tormenta del Desierto|Equipo|Hora del servidor|Inscritos|Finalizado|Próximo evento por confirmar|Hora por confirmar|Ambos equipos|Buscar inscritos|Sin resultados|Sin inscripciones|La inscripción indica disponibilidad. Los líderes confirman la alineación final.',
 pt:'Inscrições nas tempestades|Tempestade do Cânion|Tempestade do Deserto|Equipe|Hora do servidor|Inscritos|Concluído|Próximo evento a confirmar|Horário a confirmar|Ambas as equipes|Buscar inscritos|Nenhum resultado|Sem inscrições|A inscrição indica disponibilidade. A liderança confirma a escalação final.',
 de:'Sturmanmeldungen|Canyonsturm|Wüstensturm|Team|Serverzeit|Angemeldet|Beendet|Nächster Termin steht aus|Zeit noch offen|Beide Teams|Anmeldungen durchsuchen|Keine Treffer|Noch keine Anmeldungen|Anmeldungen zeigen die Verfügbarkeit. Die Leitung bestätigt die endgültige Aufstellung.',
 id:'Pendaftaran Storm|Badai Ngarai|Badai Gurun|Tim|Waktu server|Terdaftar|Selesai|Menunggu acara berikutnya|Waktu belum ditentukan|Kedua tim|Cari pendaftar|Tidak ditemukan|Belum ada pendaftar|Pendaftaran menunjukkan ketersediaan. Pimpinan menentukan susunan akhir.',
 vi:'Đăng ký sự kiện bão|Bão Hẻm Núi|Bão Sa Mạc|Đội|Giờ máy chủ|Đã đăng ký|Đã kết thúc|Chờ sự kiện tiếp theo|Chưa có giờ|Cả hai đội|Tìm người đăng ký|Không có kết quả|Chưa có đăng ký|Đăng ký thể hiện thời gian có thể tham gia. Ban lãnh đạo xác nhận đội hình cuối cùng.',
 ko:'폭풍 전투 신청|협곡 폭풍|사막 폭풍|팀|서버 시간|신청자|종료|다음 일정 미정|시간 미정|두 팀 모두 가능|신청자 검색|검색 결과 없음|신청자 없음|신청은 참여 가능 여부를 나타냅니다. 최종 명단은 운영진이 확정합니다.',
 ar:'تسجيلات العواصف|عاصفة الوادي|عاصفة الصحراء|الفريق|وقت الخادم|المسجلون|انتهت|بانتظار الفعالية التالية|الوقت غير محدد|كلا الفريقين|البحث في التسجيلات|لا توجد نتائج|لا توجد تسجيلات بعد|يشير التسجيل إلى إمكانية المشاركة. تؤكد القيادة التشكيلة النهائية.',
 'zh-CN':'风暴活动报名|峡谷风暴|沙漠风暴|队伍|服务器时间|已报名|已结束|下次活动待定|时间待定|两队均可|搜索报名成员|没有匹配的成员|暂无报名|报名表示可以参加，最终阵容由管理层确认。',
 'zh-TW':'風暴活動報名|峽谷風暴|沙漠風暴|隊伍|伺服器時間|已報名|已結束|下次活動待定|時間待定|兩隊皆可|搜尋報名成員|沒有符合的成員|暫無報名|報名表示可以參加，最終陣容由管理層確認。'
};
export const stormLabels=lang=>(copy[lang]||copy.en).split('|');
const node=(tag,cls,text)=>{
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text)n.textContent=text;
 return n;
};
const seats={
 en:'All|Starter|Sub|Signup only|Provisional',
 fr:'Tous|Titulaire|Remplaçant|Inscription seule|Provisoire',
 es:'Todos|Titular|Suplente|Solo inscripción|Provisional',
 pt:'Todos|Titular|Reserva|Só inscrição|Provisório',
 de:'Alle|Stammspieler|Ersatz|Nur angemeldet|Vorläufig',
 id:'Semua|Inti|Cadangan|Baru mendaftar|Sementara',
 vi:'Tất cả|Chính thức|Dự bị|Chỉ đăng ký|Tạm thời',
 ko:'전체|선발|교체|신청만 완료|임시 명단',
 ar:'الكل|أساسي|بديل|مسجّل فقط|تشكيلة مبدئية',
 'zh-CN':'全部|首发|替补|仅报名|暂定',
 'zh-TW':'全部|先發|替補|僅報名|暫定'
};
export const seatLabels=lang=>(seats[lang]||seats.en).split('|');
const roles=['all','starter','sub','registered'];
const roleOf=player=>['starter','sub'].includes(player.seat)?player.seat:'registered';
const key=text=>text.normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
export function searchSignups(rows,filter,role='all'){
 const term=key(filter);
 return rows.filter(row=>(role==='all'||roleOf(row)===role)&&key(row.name).includes(term));
}

export function stormSection(slots,lang){
 const c=stormLabels(lang),labels=seatLabels(lang);
 let selected='all';
 const root=node('section','home-storms'),header=node('div','home-row'),grid=node('div','storm-pair');
 const heading=node('div'),search=node('input','storm-search'),groups=[];
 heading.append(node('h2',null,c[0]),node('p',null,c[13]));
 search.type='search';search.placeholder=c[10];search.setAttribute('aria-label',c[10]);
 search.hidden=!slots.some(s=>s.signups.length);
 const tools=node('div','storm-tools'),choices=node('div','storm-choices');
 tools.hidden=search.hidden;
 for(const [index,role] of roles.entries()){
  const b=node('button','',labels[index]);b.type='button';b.dataset.role=role;
  b.onclick=()=>{selected=role;filter();};
  choices.append(b);
 }
 tools.append(choices,search);header.append(heading);root.append(header,tools,grid);
 const df=new Intl.DateTimeFormat(lang,{timeZone:'UTC',weekday:'long',day:'numeric',month:'short'});
 for(const [mode,name] of [['canyon',c[1]],['desert',c[2]]]){
  const teams=slots.filter(t=>t.mode===mode);
  const card=node('section','storm-card '+mode),banner=node('div','storm-banner'),text=node('div');
  const art=node('img');art.alt='';art.src='./assets/frontier/'+mode+'.webp';
  text.append(node('h3',null,name));
  if(teams.length){
   const date=df.format(new Date(teams[0].date+'T00:00Z'));
   text.append(node('div','storm-date',date+' · '+c[4]));
   if(teams.every(t=>t.finished))text.append(node('span','storm-end',c[6]+' · '+c[7]));
  }else text.append(node('span','storm-end',c[7]));
  banner.append(text,art);card.append(banner);grid.append(card);
  const group=node('div','storm-groups');card.append(group);
  for(const slot of teams){
   const section=node('section','storm-slot'),top=node('div','storm-top'),title=c[3]+' '+slot.team;
   const list=node('ul','signup-list'),count=node('span','signup-count');
   list.tabIndex=0;
   list.setAttribute('aria-label',[name,title,slot.time||c[8],c[5]].join(' · '));
   top.append(node('h4',null,title),node('bdi','storm-time',slot.time||c[8]));
   if(slot.provisional)top.append(node('span','storm-provisional',labels[4]));
   count.setAttribute('aria-live','polite');
   section.append(top,count,list);group.append(section);
   groups.push({list,count,players:slot.signups});
  }
 }
 function filter(){
  for(const b of choices.children)b.setAttribute('aria-pressed',String(selected===b.dataset.role));
  for(const {list,count,players} of groups){
   const shown=searchSignups(players,search.value,selected);
   const fmt=n=>n.toLocaleString(lang);
   count.textContent=c[5]+' · '+(search.value.trim()||selected!=='all'?fmt(shown.length)+' / ':'')+fmt(players.length);
   list.replaceChildren();
   if(!shown.length)list.append(node('li','signup-empty',players.length?c[11]:c[12]));
   for(const player of shown){
    const li=node('li');li.append(node('bdi',null,player.name));
    const role=roleOf(player);
    const badge=node('span','storm-badge',labels[roles.indexOf(role)]);
    badge.dataset.seat=role;li.append(badge);
    if(player.flexible)li.append(node('small','storm-flex',c[9]));
    list.append(li);
   }
   list.scrollTop=0;
  }
 }
 search.oninput=filter;filter();
 return root;
}
