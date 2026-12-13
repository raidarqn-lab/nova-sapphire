import {locale} from './intake-i18n.js?v=id-1';
import {BASE_SKINS,TURKEY_ID,baseName,matchesBaseName} from './base-catalog.js?v=names-1';
import {baseText} from './base-collection-i18n.js?v=names-1';
export function mountBaseCollection(form){
 let touched=false,supported=false,updatedAt=null,unknownIds=[];
 const text=(key,vars)=>baseText(locale(),key,vars);
 const el=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;};
 const copy=(tag,key,cls)=>{const n=el(tag,cls);n.dataset.baseText=key;return n;};
 const section=el('details','folio base-collection');section.id='base-collection';section.open=true;
 const summary=el('summary'),number=el('b',null,'04'),summaryText=el('span');summaryText.append(copy('strong','title'),copy('small','help'));summary.append(number,summaryText,el('span','chevron','⌄'));summary.lastChild.setAttribute('aria-hidden','true');
 const body=el('div','folio-body'),fields=el('fieldset','base-fields');fields.setAttribute('aria-label',text('title'));
 const unavailable=copy('p','unavailable','base-help');unavailable.hidden=true;
 const turkey=BASE_SKINS.find(x=>x.id===TURKEY_ID);
 function illustration(skin,featured=false){const wrap=el('span','base-art'),img=el('img');wrap.setAttribute('aria-hidden','true');img.src=skin.image;img.alt='';img.width=featured?150:78;img.height=featured?150:78;img.loading=featured?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.onerror=()=>{img.hidden=true;wrap.classList.add('base-art-missing');wrap.textContent='◇';};wrap.append(img);return wrap;}
 const feature=el('div','base-feature'),featureCopy=el('div','base-feature-copy'),featuredName=el('h3');featureCopy.append(copy('p','spotlight','base-eyebrow'),featuredName,copy('p','benefit','base-help'));
 const turkeyChoices=el('fieldset','base-choices');turkeyChoices.append(copy('legend','question'));const radios=[];
 for(const [value,key] of [['yes','yes'],['no','no'],['unknown','unknown']]){const label=el('label'),input=el('input');input.type='radio';input.name='turkeyBase';input.value=value;radios.push(input);label.append(input,copy('span',key));turkeyChoices.append(label);}
 featureCopy.append(turkeyChoices);feature.append(illustration(turkey,true),featureCopy);fields.append(feature);
 const more=el('section','base-more'),moreSummary=el('div','base-more-heading');moreSummary.append(copy('strong','browse'));const count=el('span','base-count');moreSummary.append(count);more.append(moreSummary);
 const search=el('input','base-search');search.type='search';search.autocomplete='off';search.spellcheck=false;more.append(search);
 const grid=el('div','base-grid'),boxes=[];
 for(const skin of BASE_SKINS.filter(x=>x.id!==TURKEY_ID)){const label=el('label','base-card'),input=el('input');input.type='checkbox';input.value=skin.id;input.name='baseSkin';const name=el('span','base-name');label.append(input,illustration(skin),name);grid.append(label);boxes.push({input,label,skin,name});}
 const empty=copy('p','empty','base-help');empty.hidden=true;more.append(grid,empty);
 const noneLabel=el('label','base-none'),none=el('input');none.type='checkbox';none.name='noOtherBaseSkins';noneLabel.append(none,copy('span','none'));more.append(noneLabel);
 const otherLabel=el('label','base-other'),other=el('input');other.type='text';other.maxLength=300;other.dir='auto';other.name='otherBaseSkins';otherLabel.append(copy('span','other'),other,copy('small','otherHelp'));more.append(otherLabel);fields.append(more);
 const meta=el('p','base-meta');const source=copy('a','source');source.href='https://dracgon.tech/en/cosmetics/base-skins';source.target='_blank';source.rel='noopener noreferrer';body.append(unavailable,fields,meta,source);section.append(summary,body);
 const anchor=form.querySelector('[name="coupons"]').closest('details');anchor.after(section);
 [...form.querySelectorAll(':scope > details.folio')].forEach((d,i)=>{const n=d.querySelector('summary>b');if(n)n.textContent=String(i+1).padStart(2,'0');});
 function sync(){const selected=boxes.filter(x=>x.input.checked).length+unknownIds.length;count.textContent=selected?text('selected',{n:selected}):text(none.checked?'none':'notReported');none.disabled=!supported||selected>0||!!other.value.trim();if(selected||other.value.trim())none.checked=false;feature.dataset.owned=radios.find(r=>r.checked)?.value||'';}
 function filter(){
  let shown=0;
  for(const {label,skin} of boxes){
   label.hidden=!matchesBaseName(skin,search.value);
   if(!label.hidden)shown++;
  }
  empty.hidden=shown>0;
 }
 search.addEventListener('input',e=>{e.stopPropagation();filter();});search.addEventListener('change',e=>e.stopPropagation());search.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
 fields.addEventListener('input',e=>{if(e.target===search)return;touched=true;sync();});fields.addEventListener('change',e=>{if(e.target===search)return;touched=true;sync();});
 function paint(){
  section.lang=locale();
  featuredName.textContent=baseName(turkey,locale());
  for(const {name,skin} of boxes)name.textContent=baseName(skin,locale());
  filter();
  section.dir=locale()==='ar'?'rtl':'ltr';section.querySelectorAll('[data-base-text]').forEach(n=>n.textContent=text(n.dataset.baseText));search.placeholder=text('search');search.setAttribute('aria-label',text('search'));fields.setAttribute('aria-label',text('title'));meta.textContent=updatedAt?text('saved',{date:new Date(updatedAt).toLocaleDateString(locale())}):text('notReported');sync();}
 return {fill(value,available){supported=available===true;fields.disabled=!supported;unavailable.hidden=supported;updatedAt=value?.updatedAt||null;touched=!!value;unknownIds=(value?.owned||[]).filter(id=>!BASE_SKINS.some(s=>s.id===id));for(const r of radios)r.checked=value?.turkey===r.value;for(const b of boxes)b.input.checked=value?.owned?.includes(b.skin.id)||false;other.value=value?.other||'';none.checked=value?.otherReported===true&&!value?.owned?.length&&!value?.other;paint();},read(){if(!supported||!touched)return undefined;const owned=[...unknownIds,...boxes.filter(b=>b.input.checked).map(b=>b.skin.id)].sort();return {turkey:radios.find(r=>r.checked)?.value||'unknown',owned,other:other.value.trim(),otherReported:none.checked||owned.length>0||!!other.value.trim()};},paint};
}

