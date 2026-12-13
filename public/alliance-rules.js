import {overviewPlan,showOverview} from './train-overview.js?v=standouts-1';
import {mountPassportTrains} from './passport-trains.js?v=1';
import {guideUI} from './alliance-guide-copy.js?v=zh-1';
import {loadPublishedRules,guideCopy} from './member-rule-source.js?v=zh-1';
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
const art={general:'https://join1616.com/S5bg/assets/139.webp',train:'./assets/frontier/train.webp',pvp:'https://join1616.com/S5bg/assets/flat-teal/svg/game-7ee543a8ded4a378--line.svg'};
export function mountAllianceRules(root,locale,{onNavigate=()=>{},trainLanguage=locale}={}){
 let general=null,guides=null,error=false,lastLoad=0,active=ruleRoute(location.hash)?.topic||'general',request=null,tocOpen=false,scrollPending=false;
 const hero=el('header',undefined,'guide-hero'),heroCopy=el('div'),eyebrow=el('p',undefined,'eyebrow'),title=el('h2'),intro=el('p'),artwork=el('img');artwork.alt='';artwork.width=180;artwork.height=180;heroCopy.append(eyebrow,title,intro);hero.append(heroCopy,artwork);
 const tabs=el('nav',undefined,'guide-tabs'),layout=el('div',undefined,'guide-layout'),outline=el('nav',undefined,'guide-outline'),body=el('article',undefined,'rules-body');layout.append(outline,body);root.replaceChildren(hero,tabs,layout);root.classList.add('alliance-guide');
 const trains=el('section',undefined,'passport-trains');trains.hidden=true;tabs.after(trains);
 const showTrains=mountPassportTrains(trains);
 const overview=el('section',undefined,'train-overview');overview.id='train-overview';overview.hidden=true;tabs.after(overview);
 const scrollToRoute=()=>{const r=ruleRoute(location.hash);if(!r||root.hidden)return;const target=document.getElementById('rules-'+r.topic+(r.section?'-'+r.section:''));if(target){if(r.section){const header=document.querySelector('.top'),offset=header?.getBoundingClientRect().height||0;window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-offset-20),behavior:'auto'});}else window.scrollTo({top:0,behavior:'auto'});target.focus({preventScroll:true});}};
 function paint(){showTrains(active==='train',trainLanguage());const lang=guideUI[locale()]?locale():'en',ui=guideUI[lang];root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';hero.id='rules-'+active;hero.tabIndex=-1;eyebrow.textContent=ui[0];title.textContent=ui[5+topics.indexOf(active)];intro.textContent=ui[8+topics.indexOf(active)];artwork.src=art[active];tabs.setAttribute('aria-label',ui[0]);tabs.replaceChildren();
  topics.forEach((topic,i)=>{const a=el('a',undefined,'guide-tab');a.href='#rules-'+topic;a.setAttribute('aria-current',topic===active?'page':'false');const number=el('span',String(i+1).padStart(2,'0'),'guide-tab-number');number.setAttribute('aria-hidden','true');const copy=el('span');copy.append(el('strong',ui[5+i]));a.append(number,copy);tabs.append(a);});
  const toggle=el('button',ui[3],'guide-contents-toggle');toggle.type='button';toggle.setAttribute('aria-label',ui[3]);toggle.setAttribute('aria-expanded',String(tocOpen));toggle.setAttribute('aria-controls','guide-contents-list');toggle.onclick=()=>{tocOpen=!tocOpen;outline.dataset.expanded=String(tocOpen);toggle.setAttribute('aria-expanded',String(tocOpen));};outline.dataset.expanded=String(tocOpen);outline.replaceChildren(el('h3',ui[3]),toggle);outline.setAttribute('aria-label',ui[3]);body.replaceChildren();overview.hidden=true;
  if(active==='general'?!general:!guides?.[lang]?.[active]){outline.hidden=true;const p=el('p',error?ui[11]:'…');p.setAttribute('role','status');body.append(p);if(error){const retry=el('button',ui[12]);retry.type='button';retry.onclick=()=>load();body.append(retry);}return;}
  outline.hidden=false;const data=general?.translations?.[lang]||general,markdown=active==='general'?data.introduction+'\n'+data.guidelines:guides[lang][active];const list=el('ol');list.id='guide-contents-list';
  const sections=splitRuleSections(markdown,ui[5+topics.indexOf(active)]);
  const plan=active==='train'?overviewPlan(sections,lang):null;
  showOverview(overview,plan,ui[13]);
  sections.forEach((section,i)=>{const id='rules-'+active+'-'+(i+1),link=el('a',section.title.replace(/^\d+\.\s*/,''));link.href='#'+id;link.onclick=()=>{tocOpen=false;outline.dataset.expanded='false';toggle.setAttribute('aria-expanded','false');};const li=el('li');li.append(link);list.append(li);const card=el('section',undefined,'rule-section');card.id=id;card.tabIndex=-1;const h=el('h3'),headingLink=el('a',section.title.replace(/^\d+\.\s*/,''));headingLink.href='#'+id;h.append(el('span',String(i+1).padStart(2,'0'),'rule-number'),headingLink);card.append(h);
   if(plan&&i===1){
    const jump=el('button',plan.c[0],'overview-jump');jump.type='button';
    jump.onclick=()=>{overview.scrollIntoView({block:'start'});overview.querySelector('[aria-pressed=true]').focus({preventScroll:true});};
    card.append(jump);blocks(card,section.lines.filter(l=>!l.startsWith('|')),ui,active);
   }else blocks(card,section.lines,ui,active);body.append(card);});outline.append(list);const back=el('a',ui[4],'rule-back');back.href='#rules-'+active;body.append(back);requestAnimationFrame(markCurrentSection);
 }
 function markCurrentSection(){scrollPending=false;if(root.hidden)return;const sections=[...body.querySelectorAll('.rule-section')];if(!sections.length)return;const top=document.querySelector('.top'),threshold=(getComputedStyle(top).position==='sticky'?top.getBoundingClientRect().bottom:0)+36;let current=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=threshold)current=section;else break;}outline.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 window.addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(markCurrentSection);}},{passive:true});
 async function load(force=true){
  if(request)return request;if(!force&&Date.now()-lastLoad<30000)return;
  const previous=JSON.stringify({general,guides,error});
  request=loadPublishedRules().then(data=>{general=data.general;guides=guideCopy(data.guides,data.settings);error=!general||!data.guides||!data.settings;}).finally(()=>{
   request=null;lastLoad=Date.now();
   if(previous!==JSON.stringify({general,guides,error})){paint();root.dispatchEvent(new Event('rules-ready'));}
  });return request;
 }
 function restore(){const route=ruleRoute(location.hash);if(!route)return;active=route.topic;onNavigate();paint();load(false);requestAnimationFrame(scrollToRoute);}
 // Clicking an existing hash must still open a guide hidden by another Passport view.
 root.addEventListener('click',e=>{const a=e.target.closest('a[href^="#rules-"]');if(a&&a.hash===location.hash){onNavigate();requestAnimationFrame(scrollToRoute);}});
 window.addEventListener('hashchange',restore);
 window.addEventListener('focus',()=>{if(!document.hidden)load(false);});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load(false);});
 setInterval(()=>{if(!document.hidden)load(false);},60000);
 paint();load().then(()=>requestAnimationFrame(scrollToRoute));
 return {paint,restore,searchEntries:()=>ruleSearchEntries(general,locale(),guides),open(){onNavigate();if(!ruleRoute(location.hash))location.hash='rules-'+active;else restore();}};
}
