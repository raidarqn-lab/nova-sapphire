import {configureSquadPower,alignSquadPower} from './squad-power-input.js?v=hundredths-1';
import {paintDetailsCopy} from './passport-details-copy.js?v=stacked-2';
import {mountPairChoice} from './member-pair-choice.js?v=zh-1';
import {helpText} from './passport-help-copy.js?v=zh-1';
import {mountBaseCollection} from './base-collection.js?v=zh-1';
import {mountTotalHeroPower} from './thp-field.js?v=details-1';
import {mountPlanning} from './member-planning.js?v=details-1';
import {t,locale,translate,languages,errorText} from './intake-i18n.js?v=stacked-2';
import {readLabels} from './brief-status.js';
import {denied} from './passport-reads.js';
import {mountPlayerDetails} from './player-details.js?v=3';
import {posterLabels} from './night-express.mjs?v=swaps-1';
import {parseTotalHeroPower} from './thp-number.js?v=full-thp-1';
import {squadWarning,thpWarning,staleDetails,formatWhole,parseWhole,twoDecimals} from './power-check.js?v=1';
import {powerCheckText} from './power-check-copy.js?v=2';

// The editor owns its controls and keeps the same form instance between tabs.
export function mountDetails(root,{profile,call,onPairSaved,refreshPair,expire,reload}){
 const $=id=>root.querySelector('#'+id);
 const form=$('details-form');
 let dirty=false,busy=false,edits=0,revision=0;
 const pairChoice=mountPairChoice($('pair-choice'),{call,locale,isDirty:()=>dirty||busy,onSaved:onPairSaved});
const thpField=mountTotalHeroPower(form.elements.totalHeroPower,{locale,labels:root.querySelectorAll('[data-thp-label]'),help:$('thp-format-help'),ranking:$('thp-help'),preview:$('thp-value'),warning:$('thp-warning')});
const planning=mountPlanning(form);
const baseCollection=mountBaseCollection(form);
// Group gift questions with the balance and preserve the existing field identities.
const gifts=$('details-gifts'),giftBody=gifts.querySelector('.folio-body');
const giftSection=document.createElement('section');giftSection.id='details-gifts';giftSection.className='premium-gifts';
const giftTitle=document.createElement('h3');giftTitle.dataset.i18n='giftsTitle';
giftSection.append(giftTitle,...giftBody.childNodes);gifts.remove();
$('details-coupons').querySelector('.folio-body').append(giftSection);
for(const id of ['details-squads','details-power','details-coupons','base-collection','details-profession','details-alts','details-hours'])form.insertBefore($(id),form.querySelector('footer'));
for(const [id,key] of [['details-squads','squads'],['details-coupons','coupons'],['details-profession','profession'],['details-alts','alts'],['details-hours','availability'],['base-collection','bases']]){
 const title=$(id).querySelector('summary strong');title.removeAttribute('data-i18n');title.dataset.detailsCopy=key;
}
$('base-collection').open=false;
if(!profile().current)for(const name of ['totalHeroPower','coupons','profession'])form.elements[name].closest('details').open=true;
for(const [code,name] of Object.entries(languages)){const option=document.createElement('option');option.value=code;option.textContent=name;option.lang=code;$('preferred-language').append(option);}
for(let i=1;i<=4;i++){const row=document.createElement('div');row.className='squad-row';row.id='squad-'+i;row.innerHTML=`<div class="squad-number"><bdi data-squad-label="${i}"></bdi></div><label><span data-i18n="type"></span><select name="type${i}" required><option value="" data-i18n="chooseType"></option>${['Tank','Aircraft','Missile','Mixed'].map(v=>`<option value="${v}" data-i18n="${v}"></option>`).join('')}</select></label><label><span data-i18n="power"></span><input name="power${i}" type="number" max="999999.999999" required></label>`;$('squads').append(row);
 configureSquadPower(form.elements['power'+i]);
 const power=form.elements['power'+i];power.addEventListener('input',()=>{power.dataset.edited='1';});
 power.addEventListener('change',()=>{if(power.dataset.edited&&power.value){power.value=twoDecimals(power.value);alignSquadPower(power);}check();});
}
const paintProfile=mountPlayerDetails(root,form);
function fourth(){const active=$('fourth').checked;$('squad-4').hidden=!active;for(const key of ['type4','power4']){form.elements[key].disabled=!active;form.elements[key].required=active;}}
$('fourth').onchange=fourth;fourth();
function profession(){const engineer=form.elements.profession.value==='Engineer';$('winwin-label').hidden=!engineer;form.elements.winWinUnlocked.required=engineer;form.elements.winWinUnlocked.disabled=!engineer;}
form.elements.profession.onchange=profession;
function fill(current){
 revision=current?.revision||0;
 const record=profile();$('shared-player-stats').hidden=!record?.sharedStatsSupported;for(const key of ['professionLevel','kills','hqLevel']){const value=current?.[key]??record?.prefill?.[key];form.elements[key].value=key==='kills'&&Number.isSafeInteger(value)?formatWhole(value,locale()):value??'';form.elements[key].disabled=!record?.sharedStatsSupported;}baseCollection.fill(current?.baseCollection,record?.baseCollectionSupported);planning.fill(current?.planning,record?.altMatches);for(let i=1;i<=4;i++){const s=current?.squads?.[i-1];form.elements['type'+i].value=s?.type||'';const power=form.elements['power'+i];
 power.value=s?s.power/1e6:'';
 alignSquadPower(power);
}form.elements.profession.value=current?.profession||'';form.elements.preferredLanguage.value=current?.preferredLanguage||record?.preferredLanguage||locale();thpField.fill(current?.totalHeroPower??record?.prefill?.totalHeroPower);form.elements.winWinUnlocked.value=current?String(!!current.winWinUnlocked):'';profession();const coupons=current?.coupons??record?.prefill?.coupons;form.elements.coupons.value=Number.isSafeInteger(coupons)?formatWhole(coupons,locale()):'';for(let i=1;i<=4;i++)delete form.elements['power'+i].dataset.edited;$('fourth').checked=!!current?.squads?.[3];fourth();check();}
const squadCheck=document.createElement('p'),thpCheck=document.createElement('p'),stale=document.createElement('div');
for(const node of [squadCheck,thpCheck]){node.className='power-check-warning';node.setAttribute('role','status');node.hidden=true;}
squadCheck.id='squad-check';thpCheck.id='thp-check';form.elements.totalHeroPower.before(thpCheck);
const saveCheck=document.createElement('p');saveCheck.id='save-check';saveCheck.className='power-check-warning save-check';saveCheck.setAttribute('role','alert');saveCheck.hidden=true;$('save').before(saveCheck);
let acknowledged='';
stale.className='passport-stale';stale.setAttribute('role','alert');stale.hidden=true;stale.append(document.createElement('strong'),document.createElement('p'));form.prepend(stale);
const millions=points=>(points/1e6).toLocaleString(locale(),{minimumFractionDigits:2,maximumFractionDigits:2})+' M';
// Far from the observed game values: a hint next to the field, and a question before saving.
function warnings(){
 const reference=profile()?.powerReference,result=[];
 const inputs=Array.from({length:4},(_,i)=>form.elements['power'+(i+1)]).filter(input=>!input.disabled&&input.value!=='');
 const powers=inputs.map(input=>Math.round(Number(input.value)*1e6));
 const squad=squadWarning(powers,reference),thp=thpWarning(parseTotalHeroPower(form.elements.totalHeroPower.value),reference);
 if(squad)result.push({node:squadCheck,focus:inputs[powers.indexOf(squad.entered)]||form.elements.power1,text:powerCheckText(locale(),squad.direction==='high'?'squadHigh':'squadLow',{value:millions(squad.entered),expected:millions(squad.expected)})});
 if(thp)result.push({node:thpCheck,focus:form.elements.totalHeroPower,text:powerCheckText(locale(),thp.direction==='high'?'thpHigh':'thpLow',{value:formatWhole(thp.entered,locale()),expected:formatWhole(thp.expected,locale())})});
 return result;
}
// Shown above the field the moment it is left: red text and a red field, no popup.
function check(){
 const found=warnings();
 for(const input of form.querySelectorAll('.power-check-field')){input.classList.remove('power-check-field');input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');}
 for(const node of [squadCheck,thpCheck]){
  const hit=found.find(w=>w.node===node);node.hidden=!hit;node.textContent=hit?hit.text+' '+powerCheckText(locale(),'sure'):'';
  if(!hit)continue;
  if(node===squadCheck)hit.focus.before(node);
  hit.focus.classList.add('power-check-field');hit.focus.setAttribute('aria-invalid','true');hit.focus.setAttribute('aria-describedby',node.id);
 }
 const signature=found.map(w=>w.focus.name+':'+w.focus.value).join('|');
 if(!found.length||signature!==acknowledged){saveCheck.hidden=true;if(!found.length)acknowledged='';}
 return {found,signature};
}
// Own details older than 30 days: banner and marked sections until the member saves.
function paintStale(){
 const show=staleDetails(profile());stale.hidden=!show;
 stale.firstChild.textContent=powerCheckText(locale(),'staleTitle');stale.lastChild.textContent=powerCheckText(locale(),'staleText');
 for(const id of ['details-squads','details-power','details-coupons'])$(id).classList.toggle('needs-update',show);
 return show;
}
form.elements.totalHeroPower.addEventListener('change',()=>{const power=parseTotalHeroPower(form.elements.totalHeroPower.value);if(power!==null)thpField.fill(power);check();});
for(const name of ['coupons','kills'])form.elements[name].addEventListener('change',()=>{const input=form.elements[name],value=parseWhole(input.value,{max:name==='kills'?1000000000000000:999999999});if(value!==null)input.value=formatWhole(value,locale());});
function remind(){
 paintStale();
 for(const id of ['details-squads','details-power','details-coupons'])$(id).open=true;
 window.scrollTo({top:Math.max(0,window.scrollY+stale.getBoundingClientRect().top-document.querySelector('.top').getBoundingClientRect().height-20),behavior:'auto'});
 stale.tabIndex=-1;stale.focus({preventScroll:true});
}
$('pair-retry').onclick=refreshPair;
function paintPair(data,pairFailed){
 const pair=data?.pair,current=profile().current;
 $('buddy').setAttribute('aria-busy',String(!data&&!pairFailed));
 $('pair-retry').textContent=posterLabels(locale())[9];
 $('pair-retry').hidden=!pairFailed;
 $('pair-choice').hidden=pairFailed;
 $('buddy-name').textContent=pairFailed?t('loadingBuddy'):!data?helpText(locale(),21):pair?.buddyName||t('waiting');
 const locked=current?.profession==='Engineer'&&!current.winWinUnlocked;
 $('buddy-duty').textContent=!data?'':pair?t(pair.role==='Engineer'?'engineerDuty':'leaderDuty'):
  (locked?t('unlockHelp')+' ':'')+t('waitingHelp');
}
function paint(){
 const record=profile();
 translate(root);
 $('coupon-example').textContent=Number(1234).toLocaleString(locale());
 pairChoice.paint();
 root.querySelectorAll('[data-help-copy]').forEach(n=>n.textContent=helpText(locale(),Number(n.dataset.helpCopy)));
 baseCollection.paint();
 thpField.paint();
 planning.paint();
 paintDetailsCopy(root,locale());
 root.querySelectorAll('[data-squad-label]').forEach(n=>n.textContent=t('squad',{n:n.dataset.squadLabel}));
 for(let i=1;i<=4;i++){
  form.elements['type'+i].setAttribute('aria-label',t('squad',{n:i})+' · '+t('type'));
  form.elements['power'+i].setAttribute('aria-label',t('squad',{n:i})+' · '+t('power'));
 }
 paintProfile(record);
 $('dirty').dataset.hint=t('anytime');
 if(!busy)$('dirty').textContent=dirty?t('unsaved'):'';
 check();paintStale();
}
function changed(){
 edits++;dirty=true;
 $('dirty').classList.remove('error');
 $('dirty').textContent=t('unsaved');
}
form.addEventListener('input',changed);
form.addEventListener('change',changed);
// Preserve the THP field's more specific validation message.
form.addEventListener('input',e=>{
 if(e.target!==form.elements.totalHeroPower)e.target.setCustomValidity?.('');
});
form.addEventListener('invalid',e=>{
 const section=e.target.closest('details');
 if(section)section.open=true;
 if(e.target!==form.elements.totalHeroPower)e.target.setCustomValidity(t('invalidDetails'));
},true);
form.onsubmit=async e=>{e.preventDefault();const record=profile();if(busy||!record)return;const totalHeroPower=thpField.read();if(totalHeroPower===null)return;
 const coupons=parseWhole(form.elements.coupons.value,{max:999999999}),kills=form.elements.kills.value.trim()===''?null:parseWhole(form.elements.kills.value,{max:1000000000000000});
 for(const [input,value,optional] of [[form.elements.coupons,coupons,false],[form.elements.kills,kills,true]]){
  if(value!==null||(optional&&(input.disabled||input.value.trim()==='')))continue;
  input.setCustomValidity(t('invalidDetails'));input.closest('details').open=true;input.reportValidity();return;
 }
 // Second check when saving: the first attempt stops and points at the red fields, the next one saves.
 const {found,signature}=check();
 if(found.length&&signature!==acknowledged){
  acknowledged=signature;saveCheck.textContent=powerCheckText(locale(),'saveCheck');saveCheck.hidden=false;
  const first=found[0].focus;first.closest('details').open=true;first.scrollIntoView({block:'center'});first.focus({preventScroll:true});return;
 }
 saveCheck.hidden=true;
 const submitted=edits;
 busy=true;$('save').disabled=true;$('dirty').classList.remove('error');$('dirty').textContent=t('saving');
 const data={squads:Array.from({length:4},(_,i)=>i===3&&!$('fourth').checked?null:{type:form.elements['type'+(i+1)].value,power:Math.round(Number(form.elements['power'+(i+1)].value)*1e6)}),profession:form.elements.profession.value,preferredLanguage:form.elements.preferredLanguage.value,totalHeroPower,winWinUnlocked:form.elements.profession.value==='Engineer'&&form.elements.winWinUnlocked.value==='true',coupons,planning:planning.read()};
 if(record.sharedStatsSupported)for(const key of ['professionLevel','hqLevel'])data[key]=form.elements[key].value===''?null:Number(form.elements[key].value);
 if(record.sharedStatsSupported)data.kills=kills;
 const bases=baseCollection.read();if(bases!==undefined)data.baseCollection=bases;
 try{
  const saved=await call('member-intake-save',{data,revision});
  record.current=saved.current;
  // Edits made while saving still belong to this revision, even if a later
  // read discovers a different version from another tab.
  revision=saved.current.revision;
  dirty=edits!==submitted;
  paintProfile(record);
  const confirmation=()=>t(saved.unchanged?'current':'saved');
  $('dirty').textContent=dirty?t('unsaved'):confirmation();
  try{
   await reload();
   $('dirty').textContent=dirty?t('unsaved'):confirmation();
  }catch(error){
   if(denied(error))return expire();
   // The save is confirmed. A failed history refresh must not suggest resubmission.
   $('dirty').textContent=(dirty?t('unsaved'):confirmation())+' · '+readLabels(locale())[2];
  }
 }catch(error){
  if(denied(error))return expire();
  $('dirty').classList.add('error');
  $('dirty').textContent=errorText(error);
 }finally{busy=false;$('save').disabled=false;}
};
 return {fill,paint,paintPair,remind,get dirty(){return dirty||busy;},get hasDraft(){return dirty;}};
}
