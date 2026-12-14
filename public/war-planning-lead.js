import {urgent} from './war-opening.js';
import {languages,locale,setLocale} from './passport-language.js?v=zh-1';
import {translations} from './war-planning-copy.js?v=details-1';
const select=document.querySelector('#language'),status=document.querySelector('[role=status]');
const share=document.querySelector('#share'),copy=document.querySelector('#copy'),manual=document.querySelector('#manual');
const fields=[...document.querySelectorAll('[data-t]')];
const english=Object.fromEntries(fields.map(node=>[node.dataset.t,node.textContent]));
const url=document.querySelector('link[rel=canonical]').href;
let labels,timer;
function paint(){
 const lang=locale();
 labels=translations[lang]||{...english,language:'Language',copied:'Copied'};
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelector('#urgent').textContent=urgent[lang];
 document.title=urgent[lang]+' · '+labels.title+' · R4 | Nova Sapphire';
 for(const node of fields)node.textContent=labels[node.dataset.t];
 select.value=lang;
 select.setAttribute('aria-label',labels.language);
}
for(const [code,name] of Object.entries(languages))select.add(new Option(name,code));
select.onchange=()=>{setLocale(select.value);paint();};
paint();
select.hidden=share.hidden=copy.hidden=false;
async function copyText(value,label){
 clearTimeout(timer);
 status.textContent='';
 try{
  await navigator.clipboard.writeText(value);
  status.textContent=labels.copied+' ✓';
  timer=setTimeout(()=>{status.textContent='';},2400);
 }catch{
  const field=manual.querySelector('input');
  manual.querySelector('span').textContent=label;
  field.value=value;
  manual.showModal();
  field.select();
 }
}
copy.onclick=()=>copyText('RaidARQN',labels.copy);
share.onclick=async()=>{
 if(navigator.share){
  try{await navigator.share({title:document.title,url});return;}
  catch(error){if(error.name==='AbortError')return;}
 }
 await copyText(url,labels.share);
};
