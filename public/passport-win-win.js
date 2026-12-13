import {t,locale} from './intake-i18n.js?v=zh-1';
import {helpText} from './passport-help-copy.js?v=zh-1';
import {posterLabels} from './night-express.mjs?v=leadership-1';
import {stormLabels} from './passport-storms.js?v=lineups-1';

const copy={
 en:'Win Win matches|Search either player|No active matches yet',
 fr:'Binômes Win Win|Rechercher un des deux joueurs|Aucun binôme actif',
 de:'Win Win-Teams|Nach einem der beiden Spieler suchen|Noch keine aktiven Teams',
 es:'Parejas Win Win|Buscar a cualquiera de los dos jugadores|Aún no hay parejas activas',
 pt:'Duplas Win Win|Buscar qualquer um dos jogadores|Ainda não há duplas ativas',
 vi:'Cặp Win Win|Tìm tên một trong hai người chơi|Chưa có cặp nào',
 ko:'윈윈 매칭|두 플레이어 중 한 명 검색|현재 매칭된 팀이 없습니다',
 ar:'ثنائيات Win Win|ابحث باسم أي من اللاعبين|لا توجد ثنائيات نشطة بعد',
 id:'Pasangan Win Win|Cari salah satu pemain|Belum ada pasangan aktif',
 'zh-CN':'双赢配对|搜索任一玩家|暂无有效配对',
 'zh-TW':'雙贏配對|搜尋任一玩家|暫無有效配對'
};
export const matchLabels=lang=>(copy[lang]||copy.en).split('|');
const key=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,'');

// Each candidate has the opposite profession. Only use the pairings already
// visible to this member, and never infer a match from a display name.
export function matchRows(data,profession){
 const role=data?.pair?.role??profession;
 if(!data?.canChoose||!Array.isArray(data.candidates)||!['Engineer','War Leader'].includes(role))return null;
 return data.candidates.filter(p=>p.name&&p.partnerName).map(p=>({
  engineer:role==='Engineer'?p.partnerName:p.name,
  leader:role==='Engineer'?p.name:p.partnerName,
  mine:!!data.pair?.buddyKey&&data.pair.buddyKey===p.key
 })).sort((a,b)=>Number(b.mine)-Number(a.mine)||a.engineer.localeCompare(b.engineer));
}
export function filterMatches(rows,term){
 const query=key(term);
 return rows.filter(row=>key(row.engineer).includes(query)||key(row.leader).includes(query));
}

export function mountMatches(host,{openDetails,retry}){
 const card=document.createElement('section');
 card.className='home-matches';
 card.innerHTML=`
  <div class="match-overview">
   <div aria-live="polite"><p class="home-kicker"></p><h2><bdi></bdi></h2></div>
   <button type="button"></button>
  </div>
  <details>
   <summary></summary>
   <div class="match-list">
    <input type="search">
    <table><thead><tr><th scope="col"></th><th scope="col"></th></tr></thead><tbody></tbody></table>
    <p role="status"></p>
   </div>
  </details>`;
 host.prepend(card);
 const find=selector=>card.querySelector(selector);
 const details=find('details'),input=find('input'),button=find('button');
 let rows=null;
 function draw(){
  const visible=filterMatches(rows||[],input.value);
  find('tbody').replaceChildren(...visible.map(row=>{
   const tr=document.createElement('tr');
   if(row.mine)tr.className='my-match';
   for(const name of [row.engineer,row.leader]){
    const bdi=document.createElement('bdi');
    bdi.textContent=name;
    tr.insertCell().append(bdi);
   }
   return tr;
  }));
  find('table').hidden=!visible.length;
  find('[role=status]').textContent=visible.length?'':rows?.length?stormLabels(locale())[10]:matchLabels(locale())[2];
 }
 input.oninput=draw;
 details.ontoggle=()=>{if(details.open)draw();else input.value='';};
 return (data,profession,failed)=>{
  const lang=locale(),[heading,search]=matchLabels(lang);
  const pair=data?.pair;
  find('.home-kicker').textContent=t('buddyTitle')+(pair?' · '+t(pair.role==='Engineer'?'War Leader':'Engineer'):'');
  find('bdi').textContent=failed?t('loadingBuddy'):!data?helpText(lang,21):pair?.buddyName||t('waiting');
  button.textContent=failed?posterLabels(lang)[9]:t('details');
  button.onclick=failed?retry:openDetails;
  rows=matchRows(data,profession);
  details.hidden=!rows;
  if(!rows){details.open=false;input.value='';}
  find('summary').textContent=heading+' ('+(rows?.length||0).toLocaleString(lang)+')';
  input.placeholder=search;input.setAttribute('aria-label',search);
  find('th').textContent=t('Engineer');
  find('th:last-child').textContent=t('War Leader');
  if(details.open)draw();
  else find('tbody').replaceChildren();
 };
}
