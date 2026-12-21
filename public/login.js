import {mountTheme} from './member-theme.js';
import {loginMember} from './member-session.js?v=manual-20261023';
import {t,locale,mountLanguage,errorText} from './intake-i18n.js?v=languages-1221';

mountTheme();
const form=document.getElementById('account-form');
const status=document.getElementById('status');
const submit=document.getElementById('submit');
const params=new URLSearchParams(location.search);
let messageKey=params.has('usernameChanged')?'usernameChanged':params.has('passwordChanged')?'passwordChanged':'';
let loginError=null;

function renderLogin(){
 document.title='NvSP · '+t('login');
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
 loginError=null;
 messageKey='loggingIn';
 renderLogin();
 try{
  await loginMember(form.elements.username.value.trim().toLowerCase(),form.elements.password.value);
  const target=new URL('./intake.html',location.href);
  target.searchParams.set('lang',locale());
  if(['#weekly','#events','#trains'].includes(location.hash)||/^#rules-(general|train|pvp)(-\d+)?$/.test(location.hash))target.hash=location.hash;
  location.replace(target.href);
 }catch(error){
  loginError=error;
  renderLogin();
 }finally{
  form.elements.password.value='';
  submit.disabled=false;
 }
};
form.addEventListener('input',e=>e.target.setCustomValidity?.(''));
form.addEventListener('invalid',e=>e.target.setCustomValidity(t('loginPrompt')),true);
