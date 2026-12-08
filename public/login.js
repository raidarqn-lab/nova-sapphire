import {loginMember} from './member-session.js?v=manual-20261023';
import {t,locale,mountLanguage,errorText} from './intake-i18n.js?v=password-minimum-10';
const form=document.getElementById('account-form'),status=document.getElementById('status');let messageKey=new URLSearchParams(location.search).has('usernameChanged')?'usernameChanged':new URLSearchParams(location.search).has('passwordChanged')?'passwordChanged':'';
mountLanguage(()=>status.textContent=messageKey?t(messageKey):'');status.textContent=messageKey?t(messageKey):'';
form.onsubmit=async event=>{event.preventDefault();const submit=document.getElementById('submit');submit.disabled=true;messageKey='loggingIn';status.textContent=messageKey?t(messageKey):'';try{await loginMember(form.elements.username.value.trim().toLowerCase(),form.elements.password.value);const target=new URL('./intake.html',location.href);target.searchParams.set('lang',locale());location.replace(target.href);}catch(error){messageKey='error';status.textContent=errorText(error);}finally{form.elements.password.value='';submit.disabled=false;}};

form.addEventListener('input',e=>e.target.setCustomValidity?.(''));form.addEventListener('invalid',e=>e.target.setCustomValidity(t('invalidDetails')),true);
