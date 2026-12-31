export const searchCopy={pl:["Przeszukaj swój paszport","Spróbuj kupony, pociąg lub priorytet","Wyniki wyszukiwania","Nie ma zapałek.","{n} Wyniki","Zamknij wyszukiwanie","Paszport","Zasady sojuszu"],

"zh-CN":[
  "搜索您的护照",
  "试试兑换券、列车票或优先票……",
  "搜索结果",
  "没有匹配项。请尝试其他词语。",
  "{n} 结果",
  "关闭搜索",
  "护照",
  "联盟规则"
],
"zh-TW":[
  "搜尋您的護照",
  "試試兌換券、列車票或優先票……",
  "搜尋結果",
  "沒有匹配項。請嘗試其他詞語。",
  "{n} 結果",
  "關閉搜尋",
  "護照",
  "聯盟規則"
],

id:["Cari di paspor", "Cari kupon, kereta, prioritas…", "Hasil pencarian", "Tidak ditemukan. Coba kata lain.", "{n} hasil", "Tutup pencarian", "Paspor", "Aturan aliansi"],
en:['Search your Passport','Try coupons, train or priority…','Search results','No matches. Try another word.','{n} results','Close search','Passport','Alliance rules'],
fr:['Rechercher dans votre passeport','Coupons, train ou priorité…','Résultats de recherche','Aucun résultat. Essayez un autre mot.','{n} résultats','Fermer la recherche','Passeport','Règles de l’alliance'],
de:['Pass durchsuchen','Coupons, Zug oder Priorität…','Suchergebnisse','Keine Treffer. Versuche ein anderes Wort.','{n} Ergebnisse','Suche schließen','Pass','Allianzregeln'],
es:['Buscar en tu pasaporte','Cupones, tren o prioridad…','Resultados de búsqueda','Sin resultados. Prueba otra palabra.','{n} resultados','Cerrar búsqueda','Pasaporte','Reglas de la alianza'],
pt:['Pesquisar no passaporte','Cupons, trem ou prioridade…','Resultados da pesquisa','Nenhum resultado. Tente outra palavra.','{n} resultados','Fechar pesquisa','Passaporte','Regras da aliança'],
vi:['Tìm trong hộ chiếu','Phiếu, tàu hoặc ưu tiên…','Kết quả tìm kiếm','Không có kết quả. Thử từ khác.','{n} kết quả','Đóng tìm kiếm','Hộ chiếu','Quy định liên minh'],
ko:['여권 검색','쿠폰, 열차 또는 우선순위…','검색 결과','결과가 없습니다. 다른 단어를 입력하세요.','결과 {n}개','검색 닫기','여권','연맹 규칙'],
ar:['ابحث في جوازك','قسائم أو قطار أو أولوية…','نتائج البحث','لا توجد نتائج. جرّب كلمة أخرى.','{n} نتائج','إغلاق البحث','الجواز','قواعد التحالف']
};
export const normalizeSearch=value=>String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/đ/g,'d');
export function searchEntries(entries,query,limit=8){const terms=normalizeSearch(query).trim().split(/\s+/).filter(Boolean);if(!terms.length)return [];return entries.map(entry=>{const title=normalizeSearch(entry.title),body=normalizeSearch(entry.text),context=normalizeSearch(entry.context||''),full=title+' '+context+' '+body;return {...entry,score:terms.every(term=>full.includes(term))?terms.reduce((n,term)=>n+(title.includes(term)?5:context.includes(term)?3:1),0):0};}).filter(e=>e.score).sort((a,b)=>b.score-a.score).slice(0,limit);}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
export function mountPassportSearch(root,{locale,entries,onSelect}){
 let found=[],active=-1;const label=el('label'),wrap=el('div',undefined,'search-input-wrap'),mark=el('span',undefined,'search-mark'),input=el('input'),panel=el('div',undefined,'search-panel'),status=el('p'),list=el('div'),close=el('button',undefined,'search-close');input.type='search';input.id='passport-search';input.maxLength=100;input.autocomplete='off';input.spellcheck=false;input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-controls','passport-search-results');input.setAttribute('aria-expanded','false');label.htmlFor=input.id;mark.setAttribute('aria-hidden','true');list.id='passport-search-results';list.setAttribute('role','listbox');status.setAttribute('role','status');close.type='button';panel.hidden=true;wrap.append(mark,input);panel.append(status,list,close);root.append(label,wrap,panel);
 const copy=()=>searchCopy[locale()]||searchCopy.en;
 function hide(){panel.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;}
 function highlight(){list.querySelectorAll('[role=option]').forEach((n,i)=>n.setAttribute('aria-selected',String(i===active)));if(active>=0)input.setAttribute('aria-activedescendant','passport-result-'+active);else input.removeAttribute('aria-activedescendant');}
 function select(index){const result=found[index];if(!result)return;hide();input.value='';onSelect(result);}
 function update(){found=searchEntries(entries(),input.value);active=-1;list.replaceChildren();if(!input.value.trim()){hide();return;}const c=copy();panel.hidden=false;input.setAttribute('aria-expanded','true');status.textContent=found.length?c[4].replace('{n}',found.length):c[3];found.forEach((result,i)=>{const b=el('button',undefined,'search-result');b.type='button';b.id='passport-result-'+i;b.setAttribute('role','option');b.setAttribute('aria-selected','false');b.tabIndex=-1;b.append(el('strong',result.title),el('small',result.context+' · '+result.text.replace(/\*\*/g,'').slice(0,135)+(result.text.length>135?'…':'')));b.onclick=()=>select(i);list.append(b);});input.removeAttribute('aria-activedescendant');}
 input.oninput=update;input.onfocus=()=>{if(input.value.trim())update();};input.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();hide();}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(panel.hidden)update();if(found.length){active=active<0?(e.key==='ArrowDown'?0:found.length-1):(active+(e.key==='ArrowDown'?1:-1)+found.length)%found.length;highlight();document.getElementById('passport-result-'+active)?.scrollIntoView({block:'nearest'});}}else if(e.key==='Enter'&&!panel.hidden&&found.length){e.preventDefault();select(active<0?0:active);}};close.onclick=()=>{hide();input.focus();};document.addEventListener('click',e=>{if(!root.contains(e.target))hide();});root.addEventListener('focusout',e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))hide();});
 function paint(){const c=copy();label.textContent=c[0];input.placeholder=c[1];list.setAttribute('aria-label',c[2]);close.textContent=c[5];if(input.value.trim())update();}
 paint();return {paint,refresh(){if(!panel.hidden)update();}};
}
