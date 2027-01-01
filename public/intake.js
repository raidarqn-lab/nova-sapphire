import {mountEligibility} from './member-eligibility.js';
import {mountSupport} from './member-support.js';
let support;
import {arrive,settlePage,revealPage,turnPage} from './content-flow.js?v=1';
import {checked,memberRead,transient} from './passport-reads.js';
import {readLabels} from './brief-status.js';
import {insightCopy,extraRoute,extraRoutes,addMemberPages} from './passport-insights-copy.js';
import {mountShell} from './nova-shell.js?v=redesign-1';
import {sections,sectionRoute,absenceTab} from './member-sections.js';
import {overviewSearch} from './member-overview.js';
import {mountTheme} from './member-theme.js';
import {detailsText,paintDetailsCopy} from './passport-details-copy.js?v=stacked-2';
import {digLabel,finishDigLink,mountDig} from './dig-alerts.js?v=discord-panel-1';
import {mountContact} from './discord-contact.js?v=discord-panel-1';
import {createDigGuide} from './dig-guide.js?v=1';
import {contactCopy} from './discord-contact-copy.js?v=discord-panel-1';
import {detailSearchEntries} from './passport-details-index.js?v=stacked-2';
import {mountMatches} from './passport-win-win.js?v=entry-1';
import {mountClocks} from './passport-clocks.js?v=1';
import {mountHome} from './passport-home.js?v=alliance-2';
import {mountPerformance} from './passport-performance.js?v=loading-1';
import {copy as eventCopy} from './performance-copy.js';
import {mountPassportAvatar} from './passport-summary.js?v=zh-1';
import {mountPassportSearch,searchCopy} from './passport-search.js?v=zh-1';
import {mountAllianceRules,ruleRoute} from './alliance-rules.js?v=loading-1';
import {mountPassportTrains} from './passport-trains.js?v=loading-1';
import {posterLabels} from './night-express.mjs?v=swaps-1';
import {helpText} from './passport-help-copy.js?v=zh-1';
import {mountMemberAbsences} from './member-absences.js?v=history-1';
import {getMemberSession,memberAuth,logoutMember} from './member-session.js?v=manual-20261023';
import {renderSquadHistory} from './squad-history.js?v=id-1';
import {t,locale,mountLanguage,translate,errorText} from './intake-i18n.js?v=stacked-2';
import {staleDetails} from './power-check.js?v=1';
import {powerCheckText} from './power-check-copy.js?v=2';
const $=id=>document.getElementById(id),status=$('status');let record=null,pairData=null,pairFailed=false,statusKey='checking',statusError=false;
document.querySelector('#nova-entry [role=status]').textContent=helpText(locale(),21);
document.querySelector('#nova-entry a').textContent=posterLabels(locale())[9];
mountTheme();
// Request only the selected theme's heading face during the session read.
const display=document.documentElement.dataset.theme==='dark'?'Anton':'Frontier';
document.fonts?.load('400 24px '+display).catch(()=>{});
const paintClocks=mountClocks($('passport-clocks'),locale);
const playerAvatar=mountPassportAvatar($('player-avatar'));
const session=getMemberSession(),call=(action,body={})=>memberAuth(action,body,session?.token||'');
const contact=mountContact({profile:()=>record,call});
let posterFollowsUI=false;
const paintPages=addMemberPages();
const performancePanel=mountPerformance({host:$('performance'),locale,profile:()=>record,
 id:()=>session?.accountId||session?.playerRef||record?.playerName,
 navigate:name=>{view(name);window.scrollTo(0,0)},
 openChart:(week,kind)=>{paintHome.chooseWeek(week,kind);view('home')},
 openSchedule:()=>{view('home');paintHome.showWeek()}});
const paintHome=mountHome($('home'),{locale,performancePanel,profile:()=>record,edit:()=>{
 view('details');document.querySelector('.view-tabs [data-view="details"]').focus({preventScroll:true});
 window.scrollTo(0,0);
}});
const paintShell=mountShell(performancePanel);
const eligibility=mountEligibility($('home').querySelector('.md-profile'),{call,locale,token:session?.token});
const rules=mountAllianceRules($('rules'),locale,{mountPassportTrains,defer:true,
 // These published guides have no member credentials. A denial here
 // belongs to Rules and says nothing about the signed-in account.
 fetcher:(url,options)=>memberRead(session.token,async()=>{
  const response=await fetch(url,{...options,signal:AbortSignal.timeout(10000)});
  return transient(response)?checked(response):response;
 },{priority:$('rules').hidden?-2:2}),onNavigate:()=>view('rules'),
 trainLanguage:()=>posterFollowsUI?locale():record?.current?.preferredLanguage||record?.preferredLanguage||locale()});
let pairRequest=0,pairBusy=false;
const paintMatches=mountMatches($('home').querySelector('.brief-info'),{openDetails:()=>showDestination({target:'buddy'}),retry:refreshPair});
function paintPair(){
 paintMatches(pairData,pairFailed,pairBusy);
 if(pairData&&!pairBusy)arrive('partner',document.querySelector('.match-overview bdi'));
 details?.paintPair(pairData,pairFailed);
}
async function refreshPair(){
 if(pairBusy)return;
 const request=++pairRequest;
 pairBusy=true;pairFailed=false;paintPair();
 try{
  const data=await memberRead(session.token,()=>call('member-win-win-get'),{
   current:()=>request===pairRequest,priority:1
  });
  if(request!==pairRequest)return;
  pairData=data;
 }catch{
  if(request!==pairRequest)return;
  pairData=null;pairFailed=true;
 }
 pairBusy=false;paintPair();
}
let dig=null,details=null,openingDetails=null,leaving=false;
function limitMasterForm(){
 if(!session.master)return;
 const form=$('details-form');
 form.inert=!record.canEdit;
 $('save').hidden=!record.canEdit;
 // Planning is required only when the player edits their own Passport.
 for(const field of form.querySelectorAll('.planning-folio :is(input,select,textarea)'))field.disabled=true;
}
function onPairSaved(result){
 ++pairRequest;pairBusy=false;
 pairData=result;
 pairFailed=false;
 paintPair();
}
function openDetails(){
 if(details)return Promise.resolve(details);
 if(openingDetails)return openingDetails;
 const host=$('details'),notice=document.createElement('p');
 notice.setAttribute('role','status');
 notice.className='pd-waiting';
 notice.textContent=helpText(locale(),21);
 host.replaceChildren(notice);
 host.setAttribute('aria-busy','true');
 // Load only when requested. Concurrent shortcuts share the same pending editor.
 openingDetails=Promise.all([
  import('./passport-details.js?v=game-language-1'),
  fetch('./passport-details.html?v=game-language-1',{mode:'same-origin',signal:AbortSignal.timeout(15000)}).then(response=>{
   if(!response.ok)throw Error('Details unavailable');
   return response.text();
  })
 ]).then(([{mountDetails},markup])=>{
  const root=document.createElement('template');
  root.innerHTML=markup;
  if(!root.content.querySelector('#details-form'))throw Error('Missing details form');
  host.replaceChildren(root.content);
  const editor=mountDetails(host,{profile:()=>record,call,onPairSaved,refreshPair,expire,reload:async()=>{
   performancePanel.reviewed();
   ++pairRequest;pairBusy=false;pairData=null;
   refreshPair();
   await load();
  }});
  editor.fill(record.current);
  editor.paint();
  editor.paintPair(pairData,pairFailed);
  limitMasterForm();
  contact.mount(host);
  if(record.dig&&record.discord)dig=mountDig(host,{profile:()=>record,call,hasEdits:()=>contact.dirty||details?.dirty||absences.dirty||support?.dirty});
  $('password').hidden=false;
  $('details-account').querySelector('.folio-body').append($('password'));
  const discord=$('discord-settings');
  if(discord){
   $('details-discord').hidden=false;
   $('details-discord').append(discord);
   $('dc-title').lastChild.textContent=detailsText(locale(),'discord');
  }
  if(!session.master)support=mountSupport($('details-account'),call);
  paintDetailsCopy(host,locale());
  details=editor;
  return editor;
 }).catch(()=>{
  const retry=document.createElement('button');
  retry.type='button';
  retry.textContent=posterLabels(locale())[9];
  retry.onclick=()=>view('details');
  notice.className='pd-error';
  notice.textContent=t('error')+' ';
  notice.append(retry);
  host.replaceChildren(notice);
  return null;
 }).finally(()=>{
  host.removeAttribute('aria-busy');
  openingDetails=null;
 });
 return openingDetails;
}
const absences=mountMemberAbsences($('absences'),call);
const search=mountPassportSearch($('passport-search-root'),{locale,entries:()=>{
 const c=searchCopy[locale()]||searchCopy.en,items=[...rules.searchEntries()];
 if(record?.dig)items.push({title:digLabel(),text:'Discord @dig',context:c[6],kind:'field',target:'dig-alerts'});
 if(record?.discord)items.push({title:contactCopy[locale()][2],text:'Discord',context:c[6],kind:'field',target:'discord-info'});
 items.push(...overviewSearch(locale()));
 for(const target of extraRoutes)items.push({target,kind:'view',title:insightCopy(locale())[target],context:'NvSP',text:target});
 items.push({title:eventCopy(locale())[0],text:'',kind:'view',context:'NvSP',target:'performance'});
 items.push(...detailSearchEntries(c[6]));
 for(const [target,key] of [['buddy','buddyTitle'],['journal','journal'],['absences','absences'],['password','account']])items.push({title:t(key),text:target==='buddy'?t('professionSummary')+' Win Win '+t('waitingHelp'):target==='password'?t('password')+' '+t('username'):'',context:c[6],kind:'view',target});return items;
},onSelect:showDestination});
let navigation=0;
async function showDestination(result){
 if(result.kind==='report'){performancePanel.open(result.target);return}
 if(result.kind==='rule'){view('rules');if(location.hash===result.target)rules.restore();else location.hash=result.target;return;}
 const destination=result.kind==='field'||['buddy','password'].includes(result.target)?'details':result.target;
 const ready=view(destination);
 const requested=navigation;
 if(destination==='details'&&!(await ready)){
  const retry=$('details').querySelector('.pd-error button');
  if(retry&&requested===navigation)retry.onclick=()=>showDestination(result);
  return;
 }
 if(requested!==navigation)return;
 if($('workspace').dataset.view!==destination)return;
 const target=result.target==='password'?$('details-account'):$(result.target);
 if(!target)return;
 for(let ancestor=target;ancestor&&ancestor!==$('details');ancestor=ancestor.parentElement)if(ancestor.tagName==='DETAILS')ancestor.open=true;target.tabIndex=-1;target.classList.add('search-destination');window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-document.querySelector('.top').getBoundingClientRect().height-20),behavior:'auto'});target.focus({preventScroll:true});setTimeout(()=>target.classList.remove('search-destination'),2200);
}
$('rules').addEventListener('rules-ready',()=>search.refresh());
function message(key,error=false){statusKey=key;statusError=error;status.textContent=key?t(key):'';status.classList.toggle('error',error);}
function showError(error){statusKey=null;statusError=true;status.textContent=errorText(error);status.classList.add('error');}
const login=(hash='')=>session?.master?logoutMember():location.replace('./login.html?lang='+locale()+hash);
// Never leave the previous account on screen after expiry, including
// a return from the back/forward cache. Do not sign out a replacement session.
function expire(){
 if(leaving||session?.master&&!getMemberSession())return;
 leaving=true;
 $('workspace').hidden=true;
 document.body.hidden=true;
 login();
}
function checkSession(){
 if(session&&session.token!==getMemberSession()?.token)expire();
}
document.addEventListener('passport-expired',expire);
window.addEventListener('pageshow',checkSession);
window.addEventListener('focus',checkSession);
document.addEventListener('visibilitychange',checkSession);
let absenceRead,detailsScroll=0;
function view(name,draw=true){
 if(name==='password')return showDestination({kind:'field',target:'password'});
 const previous=$('workspace').dataset.view;
 if(previous==='details'&&name!=='details')detailsScroll=window.scrollY;
 if(previous!==name)settlePage();
 ++navigation;
 const hash=location.hash;
 if((name!=='rules'&&hash.startsWith('#rules-'))||(name!=='absences'&&hash==='#absences')){
  history.replaceState(null,'',location.pathname+location.search);
 }
 const section=sections[name];
 if(name!=='home')paintHome.closeMenu();
 if(section)performancePanel.select(name);
 const panel=section?'performance':name;
 document.body.dataset.passportView=panel;$('workspace').dataset.view=name;
 for(const key of ['home','performance','details','journal','rules','absences',...extraRoutes])$(key).hidden=key!==panel;
 document.querySelectorAll('.view-tabs [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
 if(name==='details'||extraRoutes.includes(name))history.replaceState(null,'',location.pathname+location.search+'#'+name);
 else if(section)history.replaceState(null,'',location.pathname+location.search+section.hash);
 else if(location.hash==='#details'||sectionRoute(location.hash)||extraRoute(location.hash))history.replaceState(null,'',location.pathname+location.search);
 if(draw)paintHome();
 if(name==='home'&&record)eligibility();
 if(previous&&previous!==name&&draw)turnPage(name,$(panel==='home'?'dashboard-weekly':panel));
 performancePanel.paint();
 if(name==='journal')arrive('growth',$('growth'));
 if(name==='absences'){
  arrive('absences',$('absences').querySelector('.absence-postcard'),$('absences').querySelector('.absence-card>section'));
  absenceRead??=absences.load();
  absenceRead.then(ok=>{if(ok)arrive('absence-history',$('absences').querySelector('.member-absence-list'))});
 }
 if(name==='details'){
  const selected=document.querySelector('#nv-nav [data-view=details]');
  if(matchMedia('(max-width:800px)').matches){
   const nav=$('nv-nav');
   nav.scrollLeft+=selected.getBoundingClientRect().left-nav.getBoundingClientRect().left+(selected.offsetWidth-nav.clientWidth)/2;
  }
  return openDetails().then(editor=>{
   if(editor&&!$('details').hidden){
    const stats=$('details').querySelector('.pd-stats'),squads=$('details-squads');
    const group=matchMedia('(max-width:900px)').matches?[stats,squads]:[squads,stats];
    arrive('details',$('details').querySelector('.passport-cover'),...group,$('buddy'));
   }
   return editor;
  });
 }
}
function restoreAbsences(){
 if(location.hash!=='#absences'||$('workspace').hidden)return;
 view('absences');
 const heading=$('absences').querySelector('h2');
 heading.tabIndex=-1;heading.focus({preventScroll:true});
 window.scrollTo(0,0);
}
const linkedSection=()=>location.hash==='#details'?'details':sectionRoute(location.hash)||extraRoute(location.hash);
window.addEventListener('hashchange',()=>{if(record&&linkedSection())view(linkedSection());else restoreAbsences()});
document.querySelectorAll('.view-tabs [data-view]').forEach(b=>b.onclick=()=>{
 if(b.dataset.view==='home'&&document.body.classList.contains('brief-open'))document.querySelector('.brief-menu').click();
 if(b.dataset.view==='rules')rules.open();else view(b.dataset.view);
 window.scrollTo(0,b.dataset.view==='details'?detailsScroll:0);
});
$('signout').onclick=()=>{if((details?.dirty||contact.dirty||absences.dirty||support?.dirty)&&!confirm(t('leave')))return;leaving=true;logoutMember();login();};
function paint(){
 translate();
 const discordHeading=$('dc-title');if(discordHeading)discordHeading.lastChild.textContent=detailsText(locale(),'discord');
 paintClocks();paintShell(locale());paintPages(locale());
 if(record)eligibility();
 const homeReady=paintHome();performancePanel.paint();
 rules.paint();
 details?.paint();
 contact.paint();
 dig?.paint();
 absences.paint();support?.paint();
 if(record){$('home-edit').hidden=false;$('player').textContent=record.playerName;playerAvatar.paint(record.playerName,record.avatarUrl);$('cover-profession').textContent=record.current?t(record.current.profession):'';renderSquadHistory($('growth'),record);$('password-hint').textContent=t(record.canChangePassword?'passwordHelp':'handoffHelp');}
 paintDetailsCopy(document,locale());
 document.querySelectorAll('[data-i18n=absences]').forEach(node=>node.textContent=detailsText(locale(),'absence'));
 const absenceLink=document.querySelector('.view-tabs [data-view=absences]');
 absenceLink.title=detailsText(locale(),'absence');
 absenceLink.querySelector('span').textContent=absenceTab[locale()];
 paintPair();if(statusKey!==null)message(statusKey,statusError);else status.textContent=t('error');search.paint();return homeReady;}
mountLanguage(()=>{posterFollowsUI=true;paint();});paint();
async function load(initial=false){
 const fresh=await memberRead(session.token,()=>call('member-intake-get'),{
  priority:3,retrying:()=>{if(initial)$('nova-entry').querySelector('[role=status]').textContent=readLabels(locale())[3]}
 });
 if(!initial&&['sharedStatsSupported','baseCollectionSupported','canChangePassword','discord','dig'].some(key=>!!fresh[key]!==!!record[key])){
  // A changed grant invalidates the mounted form and any pending draft.
  return expire();
 }
 record=fresh;
 if(!details?.hasDraft)details?.fill(record.current);
 if(details)limitMasterForm();
 $('workspace').hidden=false;
 rules.restore();restoreAbsences();if(initial&&linkedSection())view(linkedSection(),false);
 if(!$('workspace').dataset.view)view('home',false);
 $('password-form').hidden=!record.canChangePassword;
 $('username-form').hidden=!record.canChangePassword;
 if(initial)$('username-form').elements.username.value=record.username||'';
 message(record.temporaryPassword?'tempPassword':'');
 paint();
 if(initial){refreshPair();rules.preload();}
 // The member record is authorized and painted. Cards handle loading and
 // retries independently, including when the user immediately switches tabs.
}
window.addEventListener('beforeunload',e=>{if(!leaving&&(details?.dirty||contact.dirty||absences.dirty||support?.dirty)){e.preventDefault();e.returnValue='';}});
for(const form of [$('password-form'),$('username-form')]){
 const feedback=document.createElement('p');
 feedback.setAttribute('role','status');
 form.append(feedback);
 form.addEventListener('input',e=>{feedback.textContent='';e.target.setCustomValidity?.('')});
 form.addEventListener('invalid',e=>e.target.setCustomValidity(t('invalidDetails')),true);
 form.onsubmit=async e=>{
  e.preventDefault();
  const password=form.id==='password-form',fields=form.elements,button=form.querySelector('button');
  feedback.classList.remove('error');
  if(password&&fields.next.value!==fields.confirm.value){
   feedback.classList.add('error');
   feedback.textContent=t('mismatch');
   fields.confirm.focus();
   return;
  }
  if((details?.dirty||contact.dirty||absences.dirty||support?.dirty)&&!confirm(t('leave')))return;
  button.disabled=true;
  try{
   const result=password?
    await call('member-password-change',{currentPassword:fields.current.value,newPassword:fields.next.value}):
    await call('member-username-change',{username:fields.username.value,currentPassword:fields.currentPassword.value});
   if(!password&&result.unchanged){feedback.textContent=t('current');return;}
   leaving=true;logoutMember();
   location.replace('./login.html?'+(password?'passwordChanged':'usernameChanged')+'=1&lang='+locale());
  }catch(error){feedback.classList.add('error');feedback.textContent=errorText(error);}
  finally{
   if(password)form.reset();else fields.currentPassword.value='';
   button.disabled=false;
  }
 };
}
// Own details older than 30 days: once per sign-in, open My Details with the fields marked.
async function remindStale(){
 if(!staleDetails(record))return false;
 const key='nvsp-stale-reminder:'+(session.signedInAt||session.expiresAt||'');
 try{if(sessionStorage.getItem(key))return false;sessionStorage.setItem(key,'1');}catch{}
 const ready=view('details'),requested=navigation;
 const editor=await ready;
 if(requested!==navigation||!editor)return true;
 editor.remind();
 const dialog=document.createElement('dialog'),title=document.createElement('h2'),text=document.createElement('p'),actions=document.createElement('div');
 dialog.className='stale-reminder';dialog.setAttribute('aria-labelledby','stale-reminder-title');title.id='stale-reminder-title';
 title.textContent=powerCheckText(locale(),'staleTitle');text.textContent=powerCheckText(locale(),'staleText');
 const later=document.createElement('button'),update=document.createElement('button');later.type=update.type='button';update.className='primary';
 later.textContent=powerCheckText(locale(),'later');update.textContent=powerCheckText(locale(),'staleAction');
 later.onclick=()=>{dialog.close();view('home');};
 update.onclick=()=>{dialog.close();editor.remind();};
 actions.className='stale-reminder-actions';actions.append(later,update);dialog.append(title,text,actions);
 dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();update.focus();
 return true;
}
if(session?.master){
 for(const anchor of document.querySelectorAll('a.brand,a.nv-brand'))anchor.href=location.pathname+location.search;
}
if(!session)login(ruleRoute(location.hash)||linkedSection()?location.hash:'');
else{
 const retry=$('entry-retry'),label=$('nova-entry').querySelector('[role=status]');
 // A Discord callback is single use. Only repeat the profile read.
 const link=session.master?Promise.resolve(null):finishDigLink();
 function start(){
  retry.hidden=true;
  label.textContent=helpText(locale(),21);
  document.documentElement.setAttribute('data-nova-pending','');
  return link.then(async linked=>{
    await load(true);
    if(linked!==null&&record.dig){
     await showDestination({kind:'field',target:'dig-alerts'});
     if(!linked)dig?.failed();
    }
   }).catch(error=>{
    showError(error);$('workspace').hidden=true;
    retry.textContent=posterLabels(locale())[9];retry.hidden=false;
   })
   .finally(revealPage)
   .then(async()=>{
    // Do not interrupt Discord callbacks, a deep link or a member already editing.
    if($('workspace').hidden||location.hash||$('workspace').dataset.view!=='home')return;
    if(session.master||await remindStale())return;
    if(!record?.discord)return;
    const id=session.accountId||session.playerRef||record.playerName;
    const guide=record.dig&&id?createDigGuide(id,locale(),digLabel()):null;
    contact.ask(guide,()=>showDestination({kind:'field',target:'dig-alerts'}));
   });
 }
 retry.onclick=start;
 start();
}
