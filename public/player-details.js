import {mountPassportAvatar,couponActionCopy} from './passport-summary.js?v=zh-1';
import {homeCopy} from './passport-home-copy.js?v=1';
import {formatWhole} from './power-check.js?v=1';
import {t,locale} from './intake-i18n.js?v=stacked-2';

// The header and quick edits show the last confirmed values. Drafts stay in the form.
const paths={
 squads:'M3 5l9-3 9 3v6c0 5-4 9-9 11-5-2-9-6-9-11z M7 11l5-3 5 3m-10 4 5-3 5 3',
 power:'M14 2 4 14h7l-1 8 10-13h-7z',
 coupons:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M15 5v2m0 4v2m0 4v2',
 bases:'M3 21V4h3v3h3V4h6v3h3V4h3v17h-7v-5a2 2 0 0 0-4 0v5z M3 11h18',
 profession:'M4 7h16a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2z M8 7V4h8v3M2 12h20M12 11v3',
 alts:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a4 4 0 0 1 0 7m1 3a5 5 0 0 1 5 5v2',
 hours:'M4 5h16a1 1 0 0 1 1 1v14H3V6a1 1 0 0 1 1-1zM3 10h18M7 3v4M17 3v4M7 14h2m4 0h2m-8 3h2',
 discord:'M5 18H3V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4z M8 11h.1m3.9 0h.1m3.9 0h.1',
 account:'M5 10h14a1 1 0 0 1 1 1v10H4V11a1 1 0 0 1 1-1zM7 10V7a5 5 0 1 1 10 0v3m-5 5v2',
 pencil:'M15 5l4 4M4 20l4-1 13-13-3-3L5 16z',
 save:'M4 12l5 5L20 6',
 Tank:'M3 14h18l1 3-3 3H5l-3-3z M5 14l2-5h9l2 5M9 9V6h5v3M16 10l6-3M7 17h.1m4.9 0h.1m4.9 0h.1',
 Aircraft:'M11 3Q12 1 13 3l1 6 8 5v2l-8-2v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 2v-2l8-5z',
 Missile:'M7 13Q10 4 21 3q-1 11-10 14z M15 5l4 4M8 11H5l-3 4 6-1m5 2v3l-4 3 1-6M6 18l-3 3',
 Mixed:'M12 2 1 8l11 6 11-6zM2 12l10 6 10-6M2 16l10 6 10-6'
};
function icon(key,cls='pd-symbol'){
 const span=document.createElement('span');
 span.className=cls;span.dataset.symbol=key;span.setAttribute('aria-hidden','true');
 // Only the fixed paths above are inserted into SVG.
 span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[key]+'"/></svg>';
 return span;
}

export function mountPlayerDetails(root,form){
 const $=id=>root.querySelector('#'+id);
 const avatar=mountPassportAvatar($('details-avatar'));
 for(const section of root.querySelectorAll('details.folio')){
  const key=section.id==='base-collection'?'bases':section.id.replace('details-','');
  const heading=section.querySelector('summary');
  heading.querySelector('b')?.remove();
  heading.prepend(icon(key));
 }
 $('save').prepend(icon('save','pd-mark'));
 for(const button of root.querySelectorAll('.pd-stats button')){
  const key=button.dataset.symbol,section=$(button.getAttribute('aria-controls'));
  button.prepend(icon(key));
  button.append(icon('pencil','pd-edit'),icon(key,'pd-watermark'));
  button.onclick=()=>{
   section.open=true;
   const input=section.querySelector('input');
   input.focus({preventScroll:true});
   // Keep the heading, instructions and field in view, even with a short viewport.
   section.scrollIntoView({block:'start'});
   if(input.getBoundingClientRect().bottom>$('save').getBoundingClientRect().top)input.scrollIntoView({block:'center'});
  };
 }
 function squadIcons(){
  for(let i=1;i<=4;i++){
   const row=$('squad-'+i),key=form.elements['type'+i].value||'squads';
   const old=row.querySelector('.pd-symbol');
   if(!old)row.firstElementChild.prepend(icon(key));
   else if(old.dataset.symbol!==key)old.replaceWith(icon(key));
  }
 }
 $('squads').addEventListener('change',squadIcons);
 return record=>{
  const {current,prefill,playerName,avatarUrl}=record,lang=locale();
  avatar.paint(playerName,avatarUrl);
  $('details-title').textContent=homeCopy(lang)[1];
  $('details-name').textContent=playerName;
  $('details-role').textContent=current?.profession?t(current.profession):'';
  const time=Date.parse(current?.updatedAt);
  $('saved').textContent=!current?t('firstUpdate'):Number.isFinite(time)?
   t('updated',{date:new Date(time).toLocaleString(lang,{dateStyle:'medium',timeStyle:'short'})}):'';
  $('cover-thp').textContent=formatWhole(current?.totalHeroPower??prefill?.totalHeroPower,lang)||'—';
  $('cover-coupons').textContent=formatWhole(current?.coupons??prefill?.coupons,lang)||'—';
  $('edit-coupons').title=couponActionCopy[lang]||couponActionCopy.en;
  squadIcons();
 };
}
