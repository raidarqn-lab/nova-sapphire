// Role badges use only the seat recorded for this particular team.
const copy={pl:"Składy na ten tydzień|Burza w kanionie|Pustynna burza|Drużyna|Czas serwera|Gracze|Zakończono|Czekamy na kolejne wydarzenie|Godzina do ustalenia|Szukaj w składach|Brak wyników|Czekamy na skład",

 en:'This week’s lineups|Canyon Storm|Desert Storm|Team|Server time|Players|Completed|Next event pending|Time pending|Search lineups|No matches|Lineup pending',
 fr:'Équipes de la semaine|Tempête du canyon|Tempête du Désert|Équipe|Heure du serveur|Joueurs|Terminé|Prochain événement à confirmer|Heure à confirmer|Rechercher un joueur|Aucun résultat|Composition à venir',
 es:'Alineaciones de la semana|Tormenta del Cañón|Tormenta del Desierto|Equipo|Hora del servidor|Jugadores|Finalizado|Próximo evento por confirmar|Hora por confirmar|Buscar jugador|Sin resultados|Alineación pendiente',
 pt:'Escalações da semana|Tempestade do Cânion|Tempestade do Deserto|Equipe|Hora do servidor|Jogadores|Concluído|Próximo evento a confirmar|Horário a confirmar|Buscar jogador|Nenhum resultado|Escalação pendente',
 de:'Teams dieser Woche|Canyonsturm|Wüstensturm|Team|Serverzeit|Spieler|Beendet|Nächster Termin steht aus|Zeit noch offen|Spieler suchen|Keine Treffer|Aufstellung folgt',
 id:'Tim pekan ini|Badai Ngarai|Badai Gurun|Tim|Waktu server|Pemain|Selesai|Menunggu acara berikutnya|Waktu belum ditentukan|Cari pemain|Tidak ditemukan|Menunggu susunan tim',
 vi:'Đội hình tuần này|Bão Hẻm Núi|Bão Sa Mạc|Đội|Giờ máy chủ|Người chơi|Đã kết thúc|Chờ sự kiện tiếp theo|Chưa có giờ|Tìm người chơi|Không có kết quả|Chờ đội hình',
 ko:'이번 주 명단|협곡 폭풍|사막폭풍 전장|팀|서버 시간|인원|종료|다음 일정 미정|시간 미정|선수 검색|검색 결과 없음|명단 미정',
 ar:'تشكيلات هذا الأسبوع|عاصفة الوادي|عاصفة الصحراء|الفريق|وقت الخادم|اللاعبون|انتهت|بانتظار الفعالية التالية|الوقت غير محدد|البحث عن لاعب|لا توجد نتائج|بانتظار التشكيلة',
 'zh-CN':'本周阵容|峡谷风暴|沙漠风暴|队伍|服务器时间|队员|已结束|下次活动待定|时间待定|搜索队员|没有匹配的成员|阵容待定',
 'zh-TW':'本週陣容|峽谷風暴|沙漠風暴|隊伍|伺服器時間|隊員|已結束|下次活動待定|時間待定|搜尋隊員|沒有符合的成員|陣容待定'
};
export const stormLabels=lang=>(copy[lang]||copy.en).split('|');
const node=(tag,cls,text)=>{
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text)n.textContent=text;
 return n;
};
const seats={pl:"Wszyscy|Skład podstawowy|Rezerwa|Wstępny przydział",

 en:'All|Starter|Sub|Provisional',
 fr:'Tous|Titulaire|Remplaçant|Provisoire',
 es:'Todos|Titular|Suplente|Provisional',
 pt:'Todos|Titular|Reserva|Provisório',
 de:'Alle|Stammspieler|Ersatz|Vorläufig',
 id:'Semua|Inti|Cadangan|Sementara',
 vi:'Tất cả|Chính thức|Dự bị|Tạm thời',
 ko:'전체|선발|교체|임시 명단',
 ar:'الكل|أساسي|بديل|تشكيلة مبدئية',
 'zh-CN':'全部|首发|替补|暂定',
 'zh-TW':'全部|先發|替補|暫定'
};
export const seatLabels=lang=>(seats[lang]||seats.en).split('|');
const roles=['all','starter','sub'];
const assigned=player=>player.seat==='starter'||player.seat==='sub';
const key=text=>text.normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
export function searchSignups(rows,filter,role='all'){
 const term=key(filter);
 return rows.filter(row=>assigned(row)&&(role==='all'||row.seat===role||role==='mine'&&row.mine===true)&&key(row.name).includes(term));
}

export function stormSection(slots,lang,you,open){
 const c=stormLabels(lang),labels=seatLabels(lang);
 let selected='all';
 const root=node('section','home-storms'),header=node('div','home-row'),grid=node('div','storm-pair');
 const heading=node('div'),search=node('input','storm-search'),groups=[];
 heading.append(node('h2',null,c[0]));
 search.type='search';search.placeholder=c[9];search.setAttribute('aria-label',c[9]);
 search.hidden=!slots.some(s=>s.signups.some(assigned));
 const tools=node('div','storm-tools'),choices=node('div','storm-choices');
 tools.hidden=search.hidden;
 for(const [index,role] of roles.entries()){
  const b=node('button','',labels[index]);b.type='button';b.dataset.role=role;
  b.onclick=()=>{selected=role;filter();};
  choices.append(b);
 }
 if(you&&slots.some(s=>s.signups.some(row=>assigned(row)&&row.mine===true))){
  const mine=node('button','',you);
  mine.type='button';mine.dataset.role='mine';
  mine.onclick=()=>{selected=selected==='mine'?'all':'mine';search.value='';filter()};
  choices.append(mine);
 }
 tools.append(choices,search);header.append(heading);root.append(header,tools,grid);
 const df=new Intl.DateTimeFormat(lang,{timeZone:'UTC',weekday:'long',day:'numeric',month:'short'});
 for(const [mode,name] of [['canyon',c[1]],['desert',c[2]]]){
  const teams=slots.filter(t=>t.mode===mode);
  const card=node('section','storm-card '+mode),banner=node('div','storm-banner'),text=node('div');
  const art=node('img');art.alt='';art.src='./assets/frontier/'+mode+'.webp';
  const heading=node('h3');
  if(open){
   const link=node('button','storm-link',name);
   link.type='button';link.onclick=()=>open(mode);
   heading.append(link);
  }else heading.textContent=name;
  text.append(heading);
  if(teams.length){
   const date=df.format(new Date(teams[0].date+'T00:00Z'));
   text.append(node('div','storm-date',date+' · '+c[4]));
   if(teams.every(t=>t.finished))text.append(node('span','storm-end',c[6]+' · '+c[7]));
  }else text.append(node('span','storm-end',c[11]));
  banner.append(text,art);card.append(banner);grid.append(card);
  const group=node('div','storm-groups');card.append(group);
  for(const slot of teams){
   const section=node('section','storm-slot'),top=node('div','storm-top'),title=c[3]+' '+slot.team;
   const list=node('ul','signup-list'),count=node('span','signup-count');
   list.tabIndex=0;
   list.setAttribute('aria-label',[name,title,slot.time||c[8],c[5]].join(' · '));
   top.append(node('h4',null,title),node('bdi','storm-time',slot.time||c[8]));
   if(slot.provisional)top.append(node('span','storm-provisional',labels[3]));
   count.setAttribute('aria-live','polite');
   section.append(top,count,list);group.append(section);
   groups.push({list,count,players:slot.signups.filter(assigned)});
  }
 }
 function filter(){
  for(const b of choices.children)b.setAttribute('aria-pressed',String(selected===b.dataset.role));
  for(const {list,count,players} of groups){
   const shown=searchSignups(players,search.value,selected);
   const fmt=n=>n.toLocaleString(lang);
   count.textContent=c[5]+' · '+(search.value.trim()||selected!=='all'?fmt(shown.length)+' / ':'')+fmt(players.length);
   list.replaceChildren();
   if(!shown.length)list.append(node('li','signup-empty',players.length?c[10]:c[11]));
   for(const player of shown){
    const li=node('li');li.append(node('bdi',null,player.name));
    if(player.mine===true){
     li.classList.add('storm-mine');
     if(you)li.firstChild.append(' · '+you);
    }
    const role=player.seat;
    const badge=node('span','storm-badge',labels[roles.indexOf(role)]);
    badge.dataset.seat=role;li.append(badge);
    list.append(li);
   }
   list.scrollTop=0;
  }
 }
 search.oninput=filter;filter();
 return root;
}
