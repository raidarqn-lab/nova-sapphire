import {mountMatches} from './passport-win-win.js?v=swaps-1';
import {mountClocks} from './passport-clocks.js?v=1';
import {mountHome} from './passport-home.js?v=entry-1';
import {mountPassportAvatar,couponActionCopy} from './passport-summary.js?v=zh-1';
import {mountPassportSearch,searchCopy} from './passport-search.js?v=zh-1';
import {mountAllianceRules} from './alliance-rules.js?v=leadership-1';
import {mountPassportTrains} from './passport-trains.js?v=swaps-1';
import {mountPairChoice} from './member-pair-choice.js?v=zh-1';
import {posterLabels} from './night-express.mjs?v=swaps-1';
import {helpText} from './passport-help-copy.js?v=zh-1';
import {mountBaseCollection} from './base-collection.js?v=zh-1';
import {mountTotalHeroPower} from './thp-field.js?v=zh-1';
import {mountMemberAbsences} from './member-absences.js?v=history-1';
import {mountPlanning} from './member-planning.js?v=zh-1';
import {getMemberSession,memberAuth,logoutMember} from './member-session.js?v=manual-20261023';
import {renderSquadHistory} from './squad-history.js?v=id-1';
import {t,locale,mountLanguage,translate,errorText,languages} from './intake-i18n.js?v=zh-1';
const $=id=>document.getElementById(id),form=$('details-form'),status=$('status');let record=null,pairData=null,pairFailed=false,dirty=false,busy=false,statusKey='checking',statusError=false;
document.querySelector('#nova-entry [role=status]').textContent=helpText(locale(),21);
document.querySelector('#nova-entry a').textContent=posterLabels(locale())[9];
const paintClocks=mountClocks($('passport-clocks'),locale);
const playerAvatar=mountPassportAvatar($('player-avatar'));
const thpField=mountTotalHeroPower(form.elements.totalHeroPower,{locale,labels:document.querySelectorAll('[data-thp-label]'),help:$('thp-format-help'),ranking:$('thp-help'),preview:$('thp-value'),warning:$('thp-warning')});
const planning=mountPlanning(form);
const baseCollection=mountBaseCollection(form);
// Keep everyday fields together; the full base catalogue opens on demand.
form.insertBefore(form.elements.profession.closest('details'),$('base-collection'));$('base-collection').open=false;for(const name of ['totalHeroPower','coupons','profession'])form.elements[name].closest('details').open=true;
document.querySelectorAll('#details-form>.folio').forEach((section,i)=>{section.querySelector('summary>b').textContent=String(i+1).padStart(2,'0');});
for(const [code,name] of Object.entries(languages)){const option=document.createElement('option');option.value=code;option.textContent=name;option.lang=code;$('preferred-language').append(option);}
const session=getMemberSession(),call=(action,body={})=>memberAuth(action,body,session?.token||'');
let posterFollowsUI=false;
const paintHome=mountHome($('home'),{locale,profile:()=>record,edit:()=>{
 view('details');document.querySelector('.view-tabs [data-view="details"]').focus({preventScroll:true});
 document.querySelector('.view-tabs').scrollIntoView({block:'start'});
}});
const rules=mountAllianceRules($('rules'),locale,{mountPassportTrains,onNavigate:()=>view('rules'),
 trainLanguage:()=>posterFollowsUI?locale():record?.current?.preferredLanguage||record?.preferredLanguage||locale()});
let pairRequest=0;
const paintMatches=mountMatches($('home').querySelector('.brief-info'),{openDetails:()=>showDestination({target:'buddy'}),retry:refreshPair});
function paintPair(){
 const pair=pairData?.pair,profile=record?.current;
 paintMatches(pairData,pairFailed);
 $('buddy-name').textContent=pairFailed?t('loadingBuddy'):!pairData?helpText(locale(),21):pair?.buddyName||t('waiting');
 const locked=profile?.profession==='Engineer'&&!profile.winWinUnlocked;
 $('buddy-duty').textContent=!pairData?'':pair?t(pair.role==='Engineer'?'engineerDuty':'leaderDuty'):
  (locked?t('unlockHelp')+' ':'')+t('waitingHelp');
}
async function refreshPair(){
 const request=++pairRequest;
 pairData=null;pairFailed=false;paintPair();
 try{
  const data=await call('member-win-win-get');
  if(request!==pairRequest)return;
  pairData=data;
 }catch{
  if(request!==pairRequest)return;
  pairFailed=true;
 }
 paintPair();
}
const pairChoice=mountPairChoice($('pair-choice'),{call,locale,isDirty:()=>dirty,onSaved:result=>{
 ++pairRequest;pairData=result;pairFailed=false;paintPair();
}});
const absences=mountMemberAbsences($('absences'),call);
const search=mountPassportSearch($('passport-search-root'),{locale,entries:()=>{
 const c=searchCopy[locale()]||searchCopy.en,items=[...rules.searchEntries()];
 document.querySelectorAll('#details-form>.folio').forEach((section,i)=>{section.id=section.id||'passport-section-'+(i+1);const summary=section.querySelector('summary'),heading=summary.querySelector('strong');items.push({title:heading.textContent,text:[summary.querySelector('small')?.textContent,...Array.from(section.querySelectorAll('label>span:first-child'),n=>n.textContent)].filter(Boolean).join(' · '),context:c[6],kind:'field',target:section.id});});
 for(const [target,key] of [['buddy','buddyTitle'],['journal','journal'],['absences','absences'],['password','account']])items.push({title:t(key),text:target==='buddy'?t('professionSummary')+' Win Win '+t('waitingHelp'):target==='password'?t('password')+' '+t('username'):'',context:c[6],kind:'view',target});return items;
},onSelect:showDestination});
function showDestination(result){
 if(result.kind==='rule'){view('rules');if(location.hash===result.target)rules.restore();else location.hash=result.target;return;}
 view(result.kind==='field'||result.target==='buddy'?'details':result.target);const target=$(result.target);if(target.tagName==='DETAILS')target.open=true;target.tabIndex=-1;target.classList.add('search-destination');window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-document.querySelector('.top').getBoundingClientRect().height-20),behavior:'auto'});target.focus({preventScroll:true});setTimeout(()=>target.classList.remove('search-destination'),2200);
}
$('rules').addEventListener('rules-ready',()=>search.refresh());
$('edit-coupons').onclick=()=>{
 view('details');
 const input=form.elements.coupons,section=input.closest('details');section.open=true;section.classList.add('search-destination');
 window.scrollTo({top:Math.max(0,window.scrollY+section.getBoundingClientRect().top-document.querySelector('.top').getBoundingClientRect().height-20),behavior:'auto'});
 input.focus({preventScroll:true});setTimeout(()=>section.classList.remove('search-destination'),2200);
};

function message(key,error=false){statusKey=key;statusError=error;status.textContent=key?t(key):'';status.classList.toggle('error',error);}
function showError(error){statusKey=null;statusError=true;status.textContent=errorText(error);status.classList.add('error');}
const login=()=>location.replace('./login.html?lang='+locale());
function view(name,draw=true){
 const hash=location.hash;
 if((name!=='rules'&&hash.startsWith('#rules-'))||(name!=='absences'&&hash==='#absences')){
  history.replaceState(null,'',location.pathname+location.search);
 }
 document.body.dataset.passportView=name;$('workspace').dataset.view=name;
 for(const key of ['home','details','journal','rules','absences','password'])$(key).hidden=key!==name;
 document.querySelectorAll('.view-tabs [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
 if(draw)paintHome();
}
function restoreAbsences(){
 if(location.hash!=='#absences'||$('workspace').hidden)return;
 view('absences');
 const heading=$('absences').querySelector('h2');
 heading.tabIndex=-1;heading.focus({preventScroll:true});
 document.querySelector('.view-tabs').scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',restoreAbsences);
document.querySelectorAll('.view-tabs [data-view]').forEach(b=>b.onclick=()=>{
 if(b.dataset.view==='rules')rules.open();else view(b.dataset.view);
});
$('signout').onclick=()=>{if((dirty||absences.dirty)&&!confirm(t('leave')))return;logoutMember();login();};
for(let i=1;i<=4;i++){const row=document.createElement('div');row.className='squad-row';row.id='squad-'+i;row.innerHTML=`<div class="squad-number" data-squad-label="${i}"></div><label><span data-i18n="type"></span><select name="type${i}" required><option value="" data-i18n="chooseType"></option>${['Tank','Aircraft','Missile','Mixed'].map(v=>`<option value="${v}" data-i18n="${v}"></option>`).join('')}</select></label><label><span data-i18n="power"></span><input name="power${i}" type="number" inputmode="decimal" min="0.000001" max="999999.999999" step="0.000001" required></label>`;$('squads').append(row);}
function fourth(){const active=$('fourth').checked;$('squad-4').hidden=!active;for(const key of ['type4','power4']){form.elements[key].disabled=!active;form.elements[key].required=active;}}
$('fourth').onchange=fourth;fourth();
function profession(){const engineer=form.elements.profession.value==='Engineer';$('winwin-label').hidden=!engineer;form.elements.winWinUnlocked.required=engineer;form.elements.winWinUnlocked.disabled=!engineer;}
form.elements.profession.onchange=profession;
function fill(current){$('shared-player-stats').hidden=!record?.sharedStatsSupported;for(const key of ['professionLevel','kills','hqLevel']){form.elements[key].value=current?.[key]??record?.prefill?.[key]??'';form.elements[key].disabled=!record?.sharedStatsSupported;}baseCollection.fill(current?.baseCollection,record?.baseCollectionSupported);planning.fill(current?.planning,record?.altMatches);for(let i=1;i<=4;i++){const s=current?.squads?.[i-1];form.elements['type'+i].value=s?.type||'';form.elements['power'+i].value=s?s.power/1e6:'';}form.elements.profession.value=current?.profession||'';form.elements.preferredLanguage.value=current?.preferredLanguage||record?.preferredLanguage||locale();thpField.fill(current?.totalHeroPower??record?.prefill?.totalHeroPower);form.elements.winWinUnlocked.value=current?String(!!current.winWinUnlocked):'';profession();form.elements.coupons.value=current?.coupons??record?.prefill?.coupons??'';$('fourth').checked=!!current?.squads?.[3];fourth();}
const date=value=>new Date(value).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'});
function paint(){translate();paintClocks();const homeReady=paintHome();$('coupon-example').textContent=Number(1234).toLocaleString(locale());$('cover-coupon-action').textContent=couponActionCopy[locale()]||couponActionCopy.en;rules.paint();pairChoice.paint();document.querySelectorAll('[data-help-copy]').forEach(n=>n.textContent=helpText(locale(),Number(n.dataset.helpCopy)));baseCollection.paint();thpField.paint();planning.paint();absences.paint();document.querySelectorAll('[data-squad-label]').forEach(n=>n.textContent=t('squad',{n:n.dataset.squadLabel}));for(let i=1;i<=4;i++){form.elements['type'+i].setAttribute('aria-label',t('squad',{n:i})+' · '+t('type'));form.elements['power'+i].setAttribute('aria-label',t('squad',{n:i})+' · '+t('power'));}
 if(record){$('home-edit').hidden=false;$('player').textContent=record.playerName;playerAvatar.paint(record.playerName,record.avatarUrl);$('cover-profession').textContent=record.current?t(record.current.profession):'';$('cover-thp').textContent=record.current?Number(record.current.totalHeroPower).toLocaleString(locale(),{maximumFractionDigits:0}):'—';$('cover-coupons').textContent=record.current?.coupons!=null||record.prefill?.coupons!=null?Number(record.current?.coupons??record.prefill?.coupons).toLocaleString(locale()):'—';$('saved').textContent=record.current?t('updated',{date:date(record.current.updatedAt)}):t('firstUpdate');renderSquadHistory($('growth'),record);$('password-hint').textContent=t(record.canChangePassword?'passwordHelp':'handoffHelp');}
 paintPair();$('dirty').textContent=t(dirty?'unsaved':'anytime');if(statusKey!==null)message(statusKey,statusError);else status.textContent=t('error');search.paint();return homeReady;}
mountLanguage(()=>{posterFollowsUI=true;paint();});paint();
async function load(initial=false){
 record=await call('member-intake-get');
 fill(record.current);$('workspace').hidden=false;
 rules.restore();restoreAbsences();
 if(!$('workspace').dataset.view)view('home',false);
 $('password-form').hidden=!record.canChangePassword;
 $('username-form').hidden=!record.canChangePassword;
 $('username-form').elements.username.value=record.username||'';
 message(record.temporaryPassword?'tempPassword':'');
 const homeReady=paint();
 absences.load();
 const pairReady=refreshPair();
 if(!initial)return pairReady;
 // Never delay a deep link for unrelated home cards. Slow panels keep loading
 // in place after the first reveal, without a second navigation or timeout error.
 if($('workspace').dataset.view==='home'){
  await Promise.race([Promise.allSettled([homeReady,pairReady]),new Promise(resolve=>setTimeout(resolve,2200))]);
 }
}
form.addEventListener('input',()=>{dirty=true;$('dirty').textContent=t('unsaved');});form.addEventListener('change',()=>{dirty=true;$('dirty').textContent=t('unsaved');});
// Open the containing folio before native validation focuses a required field.
form.addEventListener('invalid',e=>{const section=e.target.closest('details');if(section)section.open=true;if(e.target!==form.elements.totalHeroPower)e.target.setCustomValidity(t('invalidDetails'));},true);
for(const f of [form,$('password-form'),$('username-form')]){f.addEventListener('input',e=>{if(e.target!==form.elements.totalHeroPower)e.target.setCustomValidity?.('');});f.addEventListener('invalid',e=>{if(e.target!==form.elements.totalHeroPower)e.target.setCustomValidity(t('invalidDetails'));},true);}
window.addEventListener('beforeunload',e=>{if(dirty||absences.dirty){e.preventDefault();e.returnValue='';}});
form.onsubmit=async e=>{e.preventDefault();if(busy||!record)return;const totalHeroPower=thpField.read();if(totalHeroPower===null)return;busy=true;$('save').disabled=true;message('saving');const data={squads:Array.from({length:4},(_,i)=>i===3&&!$('fourth').checked?null:{type:form.elements['type'+(i+1)].value,power:Math.round(Number(form.elements['power'+(i+1)].value)*1e6)}),profession:form.elements.profession.value,preferredLanguage:form.elements.preferredLanguage.value,totalHeroPower,winWinUnlocked:form.elements.profession.value==='Engineer'&&form.elements.winWinUnlocked.value==='true',coupons:Number(form.elements.coupons.value),planning:planning.read()};
 if(record.sharedStatsSupported)for(const key of ['professionLevel','kills','hqLevel'])data[key]=form.elements[key].value===''?null:Number(form.elements[key].value);
 const bases=baseCollection.read();if(bases!==undefined)data.baseCollection=bases;
 try{const saved=await call('member-intake-save',{data,revision:record.current?.revision||0});dirty=false;record.current=saved.current;await load();message(saved.unchanged?'current':'saveSuccess');$('dirty').textContent=t('saved');}catch(error){showError(error);}finally{busy=false;$('save').disabled=false;}};
$('password-form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button');if(f.elements.next.value!==f.elements.confirm.value){message('mismatch',true);return;}b.disabled=true;try{await call('member-password-change',{currentPassword:f.elements.current.value,newPassword:f.elements.next.value});dirty=false;logoutMember();location.replace('./login.html?passwordChanged=1&lang='+locale());}catch(error){showError(error);}finally{f.reset();b.disabled=false;}};
$('username-form').onsubmit=async e=>{e.preventDefault();if((dirty||absences.dirty)&&!confirm(t('leave')))return;const f=e.currentTarget,b=f.querySelector('button');b.disabled=true;try{const result=await call('member-username-change',{username:f.elements.username.value,currentPassword:f.elements.currentPassword.value});if(result.unchanged){message('current');return;}dirty=false;logoutMember();location.replace('./login.html?usernameChanged=1&lang='+locale());}catch(error){showError(error);}finally{f.elements.currentPassword.value='';b.disabled=false;}};
if(!session)login();
else load(true).catch(error=>{showError(error);$('workspace').hidden=true;})
 .finally(()=>document.documentElement.removeAttribute('data-nova-pending'));




