import {helpText} from './passport-help-copy.js?v=zh-1';
import {arrive,selectContent} from './content-flow.js?v=2';
import {showRotationDiagram} from './train-rotation-diagram.js?v=eligibility-1';
import {showRuleGroups} from './rule-groups.js?v=1';
import {discordLink} from './passport-discord.js?v=1';
import {posterLabels} from './night-express.mjs?v=leadership-1';
import {overviewPlan,showOverview} from './train-overview.js?v=eligibility-1';
import {shareTrainRules} from './train-share.js?v=1';
import {guideUI} from './alliance-guide-copy.js?v=zh-1';
import {loadPublishedRules,guideCopy} from './member-rule-source.js?v=share-1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
export const topics=['general','train','pvp'];
export function ruleRoute(hash){const m=String(hash).match(/^#rules-(general|train|pvp)(?:-(\d+))?$/);return m?{topic:m[1],section:m[2]?Number(m[2]):null}:null;}
export function splitRuleSections(markdown,fallbackTitle='Rules'){
 const sections=[];let current;
 for(const line of markdown.split(/\r?\n/)){const heading=line.match(/^#{1,3}\s+(.+)/);if(heading){current={title:heading[1],lines:[]};sections.push(current);}else if(line.trim()&&line!=='---'){if(!current){current={title:fallbackTitle,lines:[]};sections.push(current);}current.lines.push(line);}}
 return sections;
}
function inline(node,text){text.split('**').forEach((part,i)=>node.append(el(i%2?'strong':'span',part)));}
function blocks(root,lines,ui,topic){let list=null,table=null;
 for(const line of lines){
  if(line.startsWith('|')){list=null;if(!table){const wrap=el('div',undefined,'rule-table-wrap');table=el('table');const head=el('thead'),tr=el('tr');for(const label of [ui[13],topic==='train'?ui[14]:ui[15]]){const th=el('th',label);th.scope='col';tr.append(th);}head.append(tr);table.append(head,el('tbody'));wrap.append(table);root.append(wrap);}const row=el('tr');line.split('|').slice(1,-1).forEach((v,i)=>{const cell=el(i?'td':'th');if(!i)cell.scope='row';inline(cell,v.trim());row.append(cell);});table.lastChild.append(row);continue;}
  table=null;
  if(line.startsWith('- ')){if(!list){list=el('ul');root.append(list);}const li=el('li');inline(li,line.slice(2));list.append(li);}
  else{list=null;const p=el('p');inline(p,line);if(line.startsWith('**')&&line.endsWith('**'))p.className='rule-callout';root.append(p);}
 }
}
export function renderRuleText(root,markdown){root.replaceChildren();for(const section of splitRuleSections(markdown)){root.append(el('h3',section.title));blocks(root,section.lines,guideUI.en,'general');}}
export function ruleSearchEntries(general,lang,guides=null){const ui=guideUI[lang]||guideUI.en,copy=guides?.[lang]||guides?.en;const data=general?.translations?.[lang]||general;return topics.flatMap((topic,i)=>{const markdown=topic==='general'?(data?data.introduction+'\n'+data.guidelines:''):(copy?.[topic]||'');return splitRuleSections(markdown,ui[5+i]).map((s,j)=>({title:s.title.replace(/^\d+\.\s*/,''),text:s.lines.map(line=>line.replace(/^[-|] /,'')).join(' ').replace(/\*\*|\|/g,''),context:ui[5+i],target:'#rules-'+topic+'-'+(j+1),kind:'rule'}));});}
const art=['024-sheriff-star.svg','train.webp','canyon.webp'];
const heading=text=>text.replace(/^\d+\.\s*/,'');
const sectionId=(topic,i)=>'rules-'+topic+'-'+(i+1);

// Only explanatory captions live here. Thresholds come from the published guide.
const levelNotes={pl:["Minimalny poziom dla twojej kwatery głównej.","Dotyczy inżynierów i przywódców wojennych."],

 en:['Minimum level for your headquarters.','Applies to Engineers and War Leaders.'],
 fr:['Niveau minimum du quartier général.','Pour les ingénieurs et les chefs de guerre.'],
 de:['Mindeststufe für dein Hauptquartier.','Gilt für Ingenieure und Kriegsführer.'],
 es:['Nivel mínimo del cuartel general.','Para ingenieros y líderes de guerra.'],
 pt:['Nível mínimo do quartel-general.','Para engenheiros e líderes de guerra.'],
 vi:['Cấp tối thiểu của sở chỉ huy.','Áp dụng cho Kỹ sư và Thủ lĩnh chiến tranh.'],
 ko:['본부의 최소 요구 레벨입니다.','엔지니어와 전쟁 지도자 모두에게 적용됩니다.'],
 ar:['الحد الأدنى المطلوب لمستوى المقر.','ينطبق على المهندسين وقادة الحرب.'],
 id:['Level minimum markas utama.','Berlaku untuk Insinyur dan Pemimpin Perang.'],
 'zh-CN':['总部必须达到的最低等级。','工程师和战争统领均适用。'],
 'zh-TW':['總部必須達到的最低等級。','工程師和戰爭統領均適用。']
};

// Preserve the source indices used by published links and Passport search.
// A changed format falls back to the full original section.
export function quickPlan(sections,english,lang='en'){
 const index=english.findIndex(s=>/^quick reference$/i.test(s.title));
 if(index<0||sections.length!==english.length)return null;
 const source=sections[index].lines;
 if(!source.length||source.length!==english[index].lines.length)return null;
 const subjects=[
  [/\bVS\b/i,/Alliance Duel/i],[/donation/i,/Alliance Donations/i],
  [/kills/i,/Seasonal Kill/i],[/inactive/i,/Activity Requirements/i],
  [/^HQ level/i,/^HQ and profession levels$/i,0],
  [/^Profession level/i,/^HQ and profession levels$/i,1]
 ];
 const levels=[],others=[];
 for(const [i,line] of source.entries()){
  const match=line.match(/^- \*\*(.+?)\*\*(.*)$/);
  if(!match||!english[index].lines[i].startsWith('- **'))return null;
  const label=english[index].lines[i].split('**')[1];
  const topic=subjects.find(([pattern])=>pattern.test(label));
  const target=topic?english.findIndex(s=>topic[1].test(s.title)):-1;
  const note=match[2].replace(/^\s*[—，,]?\s*/,'');
  const kind=topic?.[2];
  if(kind===undefined)others.push({label:match[1],note,target});
  else levels.push({label:match[1],note:note||(levelNotes[lang]||levelNotes.en)[kind],target});
 }
 return {index,cards:[...levels,...others]};
}

export function stormPlan(sections){
 const index=sections.findIndex(s=>s.lines.some(line=>line.startsWith('|')));
 if(index<0)return null;
 const lines=sections[index].lines;
 const rows=lines.filter(l=>l.startsWith('|'));
 if(rows.some(l=>!l.trimEnd().endsWith('|')))return null;
 const days=rows.map(l=>l.split('|').slice(1,-1).map(v=>v.trim()));
 if(days.length!==3||days.some(row=>row.length!==2||row.some(cell=>!cell)))return null;
 return {index,days,notes:lines.filter(l=>!l.startsWith('|'))};
}

const absenceActions={pl:"Zgłoś brak",

 en:'Report an absence',fr:'Signaler une absence',de:'Abwesenheit melden',
 es:'Avisar de una ausencia',pt:'Informar ausência',id:'Laporkan ketidakhadiran',
 vi:'Báo vắng mặt',ar:'الإبلاغ عن غياب',ko:'부재 신고',
 'zh-CN':'提交请假申请','zh-TW':'提交請假申請'
};
function absenceLink(lang){
 const link=el('a',absenceActions[lang]||absenceActions.en,'guide-absence-link');
 link.href='#absences';
 return link;
}

export function activitySection(english){
 return english.findIndex(s=>/^Activity Requirements$/i.test(heading(s.title)));
}

export function discordSection(english){
 return english.findIndex(s=>/\bDiscord\b/i.test(s.title));
}

function quickGrid(plan,activity,lang,sections){
 const box=el('section',undefined,'guide-quick');
 box.id=sectionId('general',plan.index);box.tabIndex=-1;
 const grid=el('div',undefined,'guide-metrics');
 for(const {label,note,target} of plan.cards){
  const card=el('div'),title=el('strong');
  if(target>=0){
   const link=el('a',label);link.href='#'+sectionId('general',target);
   title.append(link);
  }else title.textContent=label;
  card.append(title);
  const text=el('span');
  if(note)inline(text,note);
  if(target>=0&&target===activity)text.append(absenceLink(lang));
  card.append(text);
  grid.append(card);
 }
 box.append(el('h2',sections[plan.index].title),grid);
 return box;
}

function stormGrid(plan,sections,ui){
 const box=el('section',undefined,'guide-week');
 box.id=sectionId('pvp',plan.index);box.tabIndex=-1;
 const grid=el('dl');
 for(const [day,event] of plan.days){
  const row=el('div'),description=el('dd');
  inline(description,event);row.append(el('dt',day),description);grid.append(row);
 }
 box.append(el('h2',sections[plan.index].title),grid);
 blocks(box,plan.notes,ui,'pvp');
 return box;
}

function chapter(section,topic,i,ui){
 const card=el('section',undefined,'rule-section'),title=el('h3');
 const link=el('a'),content=el('div',undefined,'rule-copy');
 card.id=sectionId(topic,i);
 content.id=card.id+'-text';
 link.href='#'+card.id;
 link.setAttribute('aria-controls',content.id);
 link.append(el('span',heading(section.title)));
 title.append(link);blocks(content,section.lines,ui,topic);
 card.append(title,content);
 function reveal(open){
  content.hidden=!open;
  link.setAttribute('aria-expanded',String(open));
 }
 reveal(false);
 link.onclick=event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const open=content.hidden;
  reveal(open);
  history.replaceState(history.state,'',open?link.hash:'#rules-'+topic);
 };
 link.onkeydown=e=>{if(e.key===' '){e.preventDefault();link.click();}};
 return {card,link,content,reveal};
}

export function mountAllianceRules(root,locale,{onNavigate=()=>{},trainLanguage=locale,mountPassportTrains,publicTrainOnly=false,defer=false,fetcher=fetch}={}){
 let general=null,guides=null,error=false,lastLoad=0,active=publicTrainOnly?'train':ruleRoute(location.hash)?.topic||'general',request=null;
 const tabs=el('nav',undefined,'guide-tabs'),body=el('div',undefined,'guide-body');
 const trains=el('section',undefined,'passport-trains');
 trains.id='guide-schedule';trains.tabIndex=-1;trains.hidden=true;
 const showTrains=publicTrainOnly?null:mountPassportTrains(trains);
 const chapters=new Map();
 if(publicTrainOnly)root.replaceChildren(body);
 else root.replaceChildren(tabs,body,trains);
 root.classList.add('alliance-guide');

 function scrollToRoute(){
  const route=ruleRoute(location.hash);
  if(!route||root.hidden||route.topic!==active)return;
  if(!route.section){
   window.scrollTo({top:0,behavior:'auto'});
   tabs.querySelector('[aria-current=page]')?.focus({preventScroll:true});
   return;
  }
  const id=sectionId(active,route.section-1),entry=chapters.get(id);
  const target=document.getElementById(id);
  if(!target)return;
  const filter=body.querySelector('.rule-filter-input');
  if(entry?.card.hidden&&filter){filter.value='';filter.dispatchEvent(new Event('input'));}
  entry?.reveal(true);
  target.scrollIntoView({block:'start'});
  (entry?.link||target).focus({preventScroll:true});
 }

 function paint(enter=arrive){
  const lang=guideUI[locale()]?locale():'en',ui=guideUI[lang];
  showTrains?.(active==='train',trainLanguage());
  root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
  tabs.id='rules-'+active;tabs.setAttribute('aria-label',ui[0]);tabs.replaceChildren();
  if(!publicTrainOnly)topics.forEach((topic,i)=>{
   const a=el('a',undefined,'guide-tab'),image=el('img'),copy=el('span');
   a.href='#rules-'+topic;a.setAttribute('aria-current',topic===active?'page':'false');
   image.src='./assets/frontier/'+art[i];image.alt='';
   copy.append(el('strong',ui[5+i]),el('small',ui[8+i]));
   a.append(image,copy);tabs.append(a);
  });
  body.replaceChildren();
  const expanded=new Set();
  for(const [id,entry] of chapters)if(entry.link.getAttribute('aria-expanded')==='true')expanded.add(id);
  chapters.clear();
  if(active==='general'?!general:!guides?.[lang]?.[active]){
   const p=el('p',error?ui[11]:helpText(lang,21),error?'':'nv-waiting');
   p.setAttribute('role','status');body.append(p);
   if(error){const retry=el('button',ui[12]);retry.type='button';retry.onclick=()=>load();body.append(retry);}
   return;
  }
  const data=general?.translations?.[lang]||general;
  const markdown=active==='general'?data.introduction+'\n'+data.guidelines:guides[lang][active];
  const sections=splitRuleSections(markdown,ui[5+topics.indexOf(active)]);
  const layout=el('div',undefined,'guide-layout');
  let featured=-1,activity=-1,discord=-1,groupSource=null;
  if(active==='general'){
   const en=general.translations.en;
   const english=splitRuleSections(en.introduction+'\n'+en.guidelines);
   if(english.length===sections.length){
    groupSource=english;
    activity=activitySection(english);
    discord=discordSection(english);
   }
   const quick=quickPlan(sections,english,lang);
   if(quick){featured=quick.index;body.append(quickGrid(quick,activity,lang,sections));}
  }else if(active==='pvp'){
   const week=stormPlan(sections);
   if(week){featured=week.index;layout.classList.add('with-week');layout.append(stormGrid(week,sections,ui));}
  }else{
   const plan=overviewPlan(sections,lang);
   if(plan){
    featured=1;
    const anchor=el('section'),overview=el('section',undefined,'train-overview');
    anchor.id=sectionId('train',featured);anchor.tabIndex=-1;
    overview.id='train-overview';showOverview(overview,plan,ui[13]);
    if(!publicTrainOnly){
     const jump=el('button',posterLabels(lang)[6]+' ↓','guide-schedule-jump');
     jump.type='button';jump.onclick=()=>{trains.scrollIntoView({block:'start'});trains.focus({preventScroll:true});};
     anchor.append(jump);
    }
    anchor.append(overview,shareTrainRules(lang,ui[6],publicTrainOnly));
    blocks(anchor,sections[featured].lines.filter(l=>!l.startsWith('|')),ui,active);
    body.append(anchor);
    const rotation=showRotationDiagram(sections,lang);if(rotation)body.append(rotation);
   }else body.append(shareTrainRules(lang,ui[6],publicTrainOnly));
  }
  const route=ruleRoute(location.hash);
  const items=[],entries=new Map();
  sections.forEach((section,i)=>{
   if(i===featured)return;
   const entry=chapter(section,active,i,ui);
   if(i===activity)entry.content.append(absenceLink(lang));
   if(i===discord)entry.content.prepend(discordLink(lang));
   chapters.set(entry.card.id,entry);
   if(expanded.has(entry.card.id)||entry.card.id===location.hash.slice(1)||
      (active==='pvp'&&!route?.section&&i===0))entry.reveal(true);
   items.push(entry.card);entries.set(i,entry);
  });
  if(groupSource){
   showRuleGroups(layout,groupSource,sections,featured,lang,entries);
  }else{
   const columns=layout.classList.contains('with-week')?1:2;
   const size=Math.ceil(items.length/columns);
   for(let i=0;i<items.length;i+=size){
    const column=el('div',undefined,'guide-column');
    column.append(...items.slice(i,i+size));layout.append(column);
   }
  }
  body.append(layout);
  const back=el('a','↑ '+ui[4],'rule-back');back.href='#rules-'+active;
  body.append(back);
  enter('rules-'+active,body);
 }
 async function load(force=true){
  if(request)return request;if(!force&&Date.now()-lastLoad<30000)return;
  const previous=JSON.stringify({general,guides,error});
  request=loadPublishedRules(fetcher,{trainOnly:publicTrainOnly}).then(data=>{general=data.general;guides=guideCopy(data.guides,data.settings);error=(!publicTrainOnly&&!general)||!data.guides||!data.settings;}).finally(()=>{
   request=null;lastLoad=Date.now();
   if(previous!==JSON.stringify({general,guides,error})){paint();root.dispatchEvent(new Event('rules-ready'));}
  });return request;
 }
 function restore(){
  const route=ruleRoute(location.hash);
  if(!route||(publicTrainOnly&&route.topic!=='train'))return;
  const switched=!root.hidden&&active!==route.topic;
  active=route.topic;onNavigate();paint(switched?selectContent:arrive);
  const hash=location.hash,focus=document.activeElement;
  load(false).then(()=>requestAnimationFrame(()=>{
   if(location.hash!==hash||root.closest('[hidden]'))return;
   if(document.activeElement===focus||document.activeElement===document.body)scrollToRoute();
  }));
 }
 root.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#rules-"]');
  if(!event.defaultPrevented&&a&&a.hash===location.hash){
   event.preventDefault();scrollToRoute();
  }
 });
 window.addEventListener('hashchange',restore);
 // Keep the initial index for search. Only poll while the rules are on screen.
 const refreshVisible=()=>{if(!document.hidden&&!root.closest('[hidden]'))load(false);};
 window.addEventListener('focus',refreshVisible);
 document.addEventListener('visibilitychange',refreshVisible);
 setInterval(refreshVisible,60000);
 paint();if(!defer)load().then(()=>requestAnimationFrame(scrollToRoute));
 return {paint,restore,preload:()=>load(false),searchEntries:()=>ruleSearchEntries(general,locale(),guides),open(){onNavigate();if(!ruleRoute(location.hash))location.hash='rules-'+active;else restore();}};
}
