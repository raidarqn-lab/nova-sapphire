import {searchCopy,searchEntries} from './passport-search.js';

const labels={pl:["Cele tygodniowe","Bitwy i gotowość","Członkostwo i działalność","Standardy zespołu","Więcej zasad","Zasady sojuszu poszukiwań"],

 en:['Weekly goals','Battles & readiness','Membership & activity','Team standards','More rules','Search alliance rules'],
 fr:['Objectifs de la semaine','Combats et préparation','Adhésion et activité','Vie de l’équipe','Autres règles','Rechercher dans les règles'],
 de:['Wochenziele','Kämpfe und Vorbereitung','Mitgliedschaft und Aktivität','Miteinander','Weitere Regeln','Allianzregeln durchsuchen'],
 es:['Metas semanales','Batallas y preparación','Membresía y actividad','Normas de convivencia','Otras reglas','Buscar en las reglas'],
 pt:['Metas semanais','Batalhas e preparação','Participação e atividade','Convivência','Outras regras','Pesquisar nas regras'],
 vi:['Mục tiêu tuần','Chiến đấu và chuẩn bị','Thành viên và hoạt động','Quy tắc ứng xử','Quy tắc khác','Tìm trong quy tắc liên minh'],
 ko:['주간 목표','전투 및 준비','가입 및 활동','팀 행동 지침','기타 규칙','연맹 규칙 검색'],
 ar:['الأهداف الأسبوعية','المعارك والاستعداد','العضوية والنشاط','معايير الفريق','قواعد أخرى','ابحث في قواعد التحالف'],
 id:['Target mingguan','Pertempuran dan persiapan','Keanggotaan dan aktivitas','Etika tim','Aturan lainnya','Cari aturan aliansi'],
 'zh-CN':['每周目标','战斗与准备','成员与活跃度','团队规范','其他规则','搜索联盟规则'],
 'zh-TW':['每週目標','戰鬥與準備','成員與活躍度','團隊規範','其他規則','搜尋聯盟規則']
};
const art=['alliance-duel-vs.svg','events/desert-storm-small.webp','planning.webp','024-sheriff-star.svg','declaration.webp'];
// Match the English source, retaining the published index of every translation.
// New titles get their own group until leadership assigns them a category.
const categories=[
 [/^Alliance Duel/i,/^Alliance Donations/i],
 [/^Scheduled Battles/i,/^Desert Storm/i,/^Buster Day/i,/^Hive Formation/i,/^Seasonal Kill/i],
 [/^HQ and profession/i,/^Activity Requirements/i,/^Alliance Notifications/i,/^Discord/i],
 [/^Our Purpose/i,/^Our Standard/i,/^Respect/i,/^Communication/i,/^Accountability/i,/^Fairness/i,/^Recognition/i]
];
export function ruleGroups(english,featured,lang){
 const titles=labels[lang]||labels.en;
 const groups=art.map((icon,i)=>({title:titles[i],icon,indices:[]}));
 const remaining=new Set(english.map((_,i)=>i));
 remaining.delete(featured);
 categories.forEach((patterns,g)=>{
  for(const re of patterns)for(const i of remaining){
   if(re.test(english[i].title.replace(/^\d+\.\s*/,''))){
    groups[g].indices.push(i);remaining.delete(i);
   }
  }
 });
 groups.at(-1).indices.push(...remaining);
 return groups.filter(g=>g.indices.length);
}
const el=(type,cls,text)=>{const node=document.createElement(type);node.className=cls;if(text)node.textContent=text;return node;};
export function showRuleGroups(layout,english,sections,featured,lang,entries){
 const ui=searchCopy[lang]||searchCopy.en;
 const box=el('div','rule-filter'),query=el('input','rule-filter-input'),status=el('span','rule-filter-status');
 query.type='search';query.placeholder=(labels[lang]||labels.en)[5];query.setAttribute('aria-label',query.placeholder);
 status.setAttribute('role','status');
 box.append(query,status);
 layout.classList.add('grouped-rules');layout.append(box);
 const index=[];
 const groups=ruleGroups(english,featured,lang).map(({title,icon,indices})=>{
  const group=el('section','rule-group'),heading=el('h2','rule-group-title'),image=el('img','rule-icon');
  image.src='./assets/frontier/'+icon;image.alt='';heading.append(image,el('span','',title));group.append(heading);
  for(const i of indices){
   const entry=entries.get(i),section=sections[i];
   group.append(entry.card);
   index.push({i,title:section.title,text:section.lines.join(' ').replaceAll('**',''),context:title,entry});
  }
  layout.append(group);return {group,indices};
 });
 let before;
 query.addEventListener('input',()=>{
  const value=query.value.trim();
  if(value&&!before)before=new Set(index.filter(x=>!x.entry.content.hidden).map(x=>x.i));
  const shown=new Set((value?searchEntries(index,value,index.length):index).map(x=>x.i));
  for(const {i,entry} of index){
   entry.card.hidden=!shown.has(i);
   if(value)entry.reveal(shown.has(i));
   else if(before)entry.reveal(before.has(i));
  }
  if(!value)before=null;
  for(const {group,indices} of groups)group.hidden=!indices.some(i=>shown.has(i));
  status.textContent=!value?'':shown.size?ui[4].replace('{n}',shown.size):ui[3];
 });
}
