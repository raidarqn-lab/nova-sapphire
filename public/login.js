import {mountTheme} from './member-theme.js';
import {loginMember} from './member-session.js?v=manual-20261023';
import {t,locale,mountLanguage,errorText} from './intake-i18n.js?v=game-language-1';
import {loginControls} from './login-copy.js?v=station-2';

mountTheme();
const form=document.getElementById('account-form');
const status=document.getElementById('status');
const submit=document.getElementById('submit');
const reveal=document.getElementById('reveal');
const password=form.elements.password;
const help=document.getElementById('help');
const tagline=document.querySelector('.welcome h2');
const submitLabel=submit.querySelector('span');
const params=new URLSearchParams(location.search);
let messageKey=params.has('usernameChanged')?'usernameChanged':params.has('passwordChanged')?'passwordChanged':'';
let loginError=null;

function showPassword(visible){
 if(!reveal)return;
 const labels=loginControls(locale());
 password.type=visible?'text':'password';
 reveal.setAttribute('aria-label',visible?labels.hide:labels.show);
}
reveal?.addEventListener('click',()=>showPassword(password.type==='password'));
window.addEventListener('pagehide',()=>showPassword(false));

function renderLogin(){
 document.title='NvSP · '+t('login');
 // Older cached sign-in pages can still load this module during a release.
 if(tagline)tagline.textContent=t('loginTagline').replace(/([.。])\s*/,'$1\n');
 if(help)document.getElementById('help-label').textContent=loginControls(locale()).help;
 showPassword(password.type==='text');
 const busy=messageKey==='loggingIn'&&!loginError;
 if(submitLabel)submitLabel.textContent=t(busy?'loggingIn':'login');
 status.classList.toggle('sr-only',busy&&!!submitLabel);
 status.classList.toggle('error',!!loginError);
 status.textContent=loginError?errorText(loginError):messageKey?t(messageKey):'';
 for(const field of form.querySelectorAll('input')){
  if(field.validity.customError)field.setCustomValidity(t('loginPrompt'));
 }
}
mountLanguage(renderLogin);
renderLogin();

form.onsubmit=async event=>{
 event.preventDefault();
 submit.disabled=true;
 showPassword(false);
 loginError=null;
 messageKey='loggingIn';
 renderLogin();
 try{
  await loginMember(form.elements.username.value.trim().toLowerCase(),form.elements.password.value);
  const target=new URL('./intake.html',location.href);
  target.searchParams.set('lang',locale());
  if(['#details','#weekly','#events','#trains','#announcements','#journey','#alliance'].includes(location.hash)||/^#rules-(general|train|pvp)(-\d+)?$/.test(location.hash))target.hash=location.hash;
  location.replace(target.href);
 }catch(error){
  loginError=error;
  if(help)help.open=true;
  renderLogin();
 }finally{
  form.elements.password.value='';
  submit.disabled=false;
 }
};
form.addEventListener('input',e=>e.target.setCustomValidity?.(''));
form.addEventListener('invalid',e=>e.target.setCustomValidity(t('loginPrompt')),true);
submit.disabled=false;
