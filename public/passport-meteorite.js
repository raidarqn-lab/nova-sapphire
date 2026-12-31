import {posterLabels} from './night-express.mjs?v=leadership-1';
import {homeCopy} from './passport-home-copy.js?v=1';
import {stormLabels} from './passport-storms.js?v=lineups-1';

const copy={pl:"Gracze|Sojusze|Serwer|Ty|Szukaj gracza, sojuszu lub serwera|Brak rankingów z wysyłania|Twoje wyniki",

 en:'Players|Alliances|Server|You|Search player, alliance or server|Ranks missing from the upload|Your results',
 fr:'Joueurs|Alliances|Serveur|Vous|Rechercher un joueur, une alliance ou un serveur|Rangs absents de l’import|Vos résultats',
 es:'Jugadores|Alianzas|Servidor|Tú|Buscar jugador, alianza o servidor|Puestos que faltan en la carga|Tus resultados',
 pt:'Jogadores|Alianças|Servidor|Você|Buscar jogador, aliança ou servidor|Posições ausentes no envio|Seus resultados',
 de:'Spieler|Allianzen|Server|Du|Spieler, Allianz oder Server suchen|Fehlende Plätze im Upload|Deine Ergebnisse',
 vi:'Người chơi|Liên minh|Máy chủ|Bạn|Tìm người chơi, liên minh hoặc máy chủ|Hạng bị thiếu trong dữ liệu tải lên|Kết quả của bạn',
 ar:'اللاعبون|التحالفات|الخادم|أنت|البحث عن لاعب أو تحالف أو خادم|المراتب الناقصة في البيانات المرفوعة|نتائجك',
 ko:'플레이어|연맹|서버|나|플레이어, 연맹 또는 서버 검색|업로드에서 누락된 순위|내 결과',
 id:'Pemain|Aliansi|Server|Kamu|Cari pemain, aliansi, atau server|Peringkat yang tidak diunggah|Hasilmu',
 'zh-CN':'玩家|联盟|服务器|你|搜索玩家、联盟或服务器|上传数据中缺失的排名|你的成绩',
 'zh-TW':'玩家|聯盟|伺服器|你|搜尋玩家、聯盟或伺服器|上傳資料中缺少的排名|你的成績'
};
export const meteorLabels=lang=>(copy[lang]||copy.en).split('|');
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s#\[\]]/gu,'');
export function standings(rows,round,board,search=''){
 const term=normalize(search);
 return rows.filter(r=>r.round===round&&r.board===board&&
  (!term||[r.name,r.alliance,r.tag,r.server].some(value=>normalize(value).includes(term))))
  .sort((a,b)=>a.rank-b.rank);
}
export function rankGaps(rows){
 const ranks=new Set(rows.map(r=>r.rank));
 return Array.from({length:Math.max(0,...ranks)},(_,i)=>i+1).filter(n=>!ranks.has(n));
}
export const placed=rows=>rows.filter(r=>r.board==='player'&&r.mine===true).sort((a,b)=>a.round-b.round);
const el=(tag,cls,text)=>{
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!=null)n.textContent=text;
 return n;
};
function button(text,action){
 const b=el('button','',text);
 b.type='button';b.onclick=action;
 return b;
}
function points(row,lang){
 if(row.board==='alliance'&&/^\d+$/.test(row.score))return BigInt(row.score).toLocaleString(lang);
 return row.score;
}
export function meteoriteSection(rows,lang,state){
 const [players,alliances,server,you,placeholder,gaps,results]=meteorLabels(lang);
 const [title,round]=posterLabels(lang);
 const root=el('section','meteor-results score-board');
 const head=el('div','meteor-head'),date=rows[0].date;
 const heading=el('h2','',title);
 const stamp=el('time','home-range',new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(date+'T00:00Z')));
 stamp.dateTime=date;head.append(heading,stamp);root.append(head);
 const mine=placed(rows);
 if(state.date!==date){
  state.date=date;state.board='player';state.query='';
  state.round=mine[0]?.round??rows[0].round;
 }
 const score=(r)=>'#'+r.rank+' · '+points(r,lang);
 const roundName=n=>round+' '+n.toLocaleString(lang);
 if(mine.length){
  const summary=el('div','meteor-personal');
  summary.append(el('strong','',results));
  for(const r of mine){
   const jump=button(roundName(r.round),()=>{
    state.round=r.round;state.board='player';search.value=state.query='';draw();
    const row=list.querySelector('.meteor-mine');
    if(row){
     row.tabIndex=-1;row.focus({preventScroll:true});
     const box=row.getBoundingClientRect(),bounds=viewport.getBoundingClientRect();
     viewport.scrollTop+=box.top-bounds.top-(bounds.height-box.height)/2;
     row.scrollIntoView({block:'nearest'});
    }
   });
   jump.append(el('bdi','',score(r)));summary.append(jump);
  }
  root.append(summary);
 }
 const controls=el('div','meteor-tools'),rounds=el('div','meteor-options'),boards=el('div','meteor-options');
 const search=el('input','meteor-search');search.type='search';search.placeholder=placeholder;
 search.setAttribute('aria-label',placeholder);search.value=state.query;
 for(const n of [1,2]){
  const select=button(roundName(n),()=>{state.round=n;draw();});
  const home=rows.find(r=>r.round===n&&r.board==='alliance'&&r.tag==='NvSP'&&r.server==='1616');
  if(home)select.append(el('bdi','','NvSP #'+home.rank));
  rounds.append(select);
 }
 boards.append(button(players,()=>{state.board='player';draw();}),button(alliances,()=>{state.board='alliance';draw();}));
 controls.append(rounds,boards,search);root.append(controls);
 const note=el('p','meteor-gaps'),viewport=el('div','meteor-scroll'),list=el('ol','scores'),empty=el('p','home-notice');
 viewport.tabIndex=0;viewport.setAttribute('role','region');empty.setAttribute('role','status');
 viewport.append(list,empty);root.append(note,viewport);
 function draw(){
  const isPlayer=state.board==='player';
  const all=standings(rows,state.round,state.board);
  const visible=standings(all,state.round,state.board,state.query);
  const missing=rankGaps(all);
  note.hidden=!missing.length;note.textContent=gaps+' · '+missing.map(n=>'#'+n).join(', ');
  viewport.setAttribute('aria-label',[title,roundName(state.round),isPlayer?players:alliances].join(' · '));
  [...rounds.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(state.round===i+1)));
  [...boards.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(isPlayer===(i===0))));
  list.replaceChildren(...visible.map(r=>{
   const personal=isPlayer&&r.mine===true;
   const home=!isPlayer&&r.tag==='NvSP'&&r.server==='1616';
   const row=el('li',personal?'meteor-mine':home?'meteor-nvsp':'');
   const who=el('div','meteor-who');
   who.append(el('bdi','score-name',r.name));
   if(personal)who.append(el('strong','meteor-you',you));
   const info=el('div','meteor-identity');
   if(r.tag)info.append(el('bdi','meteor-tag','['+r.tag+']'));
   if(isPlayer&&r.alliance)info.append(el('bdi','',r.alliance));
   const world=el('span','meteor-server',server+' ');
   world.append(el('bdi','',r.server?'#'+r.server:'—'));info.append(world);
   row.append(el('bdi','place','#'+r.rank),who,info,el('bdi','score-value',points(r,lang)));
   return row;
  }));
  empty.hidden=!!visible.length;
  empty.textContent=all.length?stormLabels(lang)[10]:homeCopy(lang)[10];
  viewport.scrollTop=0;
 }
 search.oninput=()=>{state.query=search.value;draw();};
 draw();return root;
}
