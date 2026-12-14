import {parseTotalHeroPower,formatTotalHeroPower} from './thp-number.js?v=full-thp-1';
import {thpCopy} from './thp-copy.js?v=1';
export {thpCopy};
export function mountTotalHeroPower(input,{locale,labels,help,ranking,preview,warning}){
 const copy=()=>thpCopy[locale()]||thpCopy.en;
 function paint(){
  const text=copy(),power=parseTotalHeroPower(input.value),hasValue=!!input.value.trim();
  input.placeholder=formatTotalHeroPower(179254151,locale());labels.forEach(label=>label.textContent=text.label);help.textContent=text.help;ranking.textContent=text.ranking;warning.textContent=text.warning;
  input.setCustomValidity(hasValue&&power===null?text.invalid:'');
  if(hasValue&&power===null)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
  preview.hidden=power===null;preview.textContent=power===null?'':text.preview.replace('{value}',formatTotalHeroPower(power,locale()));
  return power;
 }
 input.addEventListener('input',paint);
 input.addEventListener('invalid',()=>input.setCustomValidity(copy().invalid));
 return {paint,fill(power){input.value=formatTotalHeroPower(power,locale());paint();},read(){
  const power=paint();if(power===null){input.setCustomValidity(copy().invalid);const folio=input.closest('details');if(folio)folio.open=true;input.reportValidity();}return power;
 }};
}
