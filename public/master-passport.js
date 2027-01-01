import {locale} from './passport-language.js?v=zh-1';
const copy={
 en:['Viewing as','Manage eligibility','Exit','Session ended. Reopen this Passport from the Alliance Hub.','Retry'],
 de:['Ansicht als','Berechtigung verwalten','Beenden','Sitzung beendet. Öffne den Pass erneut im Alliance Hub.','Erneut versuchen'],
 fr:['Vue de','Gérer l’éligibilité','Quitter','Session terminée. Rouvrez ce passeport depuis l’Alliance Hub.','Réessayer'],
 pt:['Visualizando como','Gerenciar elegibilidade','Sair','Sessão encerrada. Reabra o passaporte no Alliance Hub.','Tentar novamente'],
 vi:['Đang xem với tư cách','Quản lý điều kiện','Thoát','Phiên đã kết thúc. Mở lại hộ chiếu từ Alliance Hub.','Thử lại'],
 id:['Melihat sebagai','Kelola kelayakan','Keluar','Sesi berakhir. Buka kembali paspor melalui Alliance Hub.','Coba lagi'],
 ko:['현재 플레이어','자격 관리','종료','세션이 종료되었습니다. Alliance Hub에서 여권을 다시 여세요.','다시 시도'],
 ar:['عرض باسم','إدارة الأهلية','خروج','انتهت الجلسة. أعد فتح جواز اللاعب من مركز التحالف.','إعادة المحاولة'],
 es:['Viendo como','Gestionar elegibilidad','Salir','Sesión finalizada. Vuelve a abrir el pasaporte desde Alliance Hub.','Reintentar'],
 pl:['Widok gracza','Zarządzaj uprawnieniami','Wyjdź','Sesja zakończona. Otwórz paszport ponownie w Alliance Hub.','Ponów'],
 'zh-CN':['当前玩家','管理资格','退出','会话已结束。请从联盟中心重新打开玩家护照。','重试'],
 'zh-TW':['目前玩家','管理資格','離開','工作階段已結束。請從聯盟中心重新開啟玩家護照。','重試']
};
const labels=()=>copy[locale()]||copy.en;
// The nonce correlates this tab with its opener. It never authorizes a read.
const portal='https://portal.join1616.com';
const allowed=new Set(['member-intake-get','member-intake-save','member-win-win-get','member-absence-list',
 'member-eligibility-list','member-content','member-trains','member-leaderboards','manage-eligibility','open','check']);
const editable=['squads','coupons','profession','totalHeroPower','professionLevel','kills','hqLevel','winWinUnlocked'];
const failure=status=>Object.assign(Error('Passport unavailable'),{status});
export async function connect(nonce){
 document.getElementById('master-styles').media='all';
 const source=window.opener,pending=new Map();
 let session=null,ended=false,timer,expiry,checking=false;
 const send=(action,body,id)=>source.postMessage({type:'nova-master-request',nonce,id,action,body},portal);
 function end(exit=false){
  if(ended)return;
  ended=true;session=null;
  clearInterval(timer);clearTimeout(expiry);
  window.removeEventListener('message',receive);
  for(const {finish} of pending.values())finish(403);
  document.documentElement.removeAttribute('data-nova-pending');
  document.body.hidden=false;
  const note=document.createElement('p');
  note.className='master-end';note.setAttribute('role','alert');
  note.textContent=labels()[3];
  document.body.replaceChildren(note);
  if(exit){
   try{send('exit',{},crypto.randomUUID());source.focus()}catch{}
   window.close();
  }
 }
 function receive(event){
  const reply=event.data;
  if(!source||event.origin!==portal||event.source!==source||reply?.nonce!==nonce)return;
  if(reply.type==='nova-master-ended')return end();
  if(reply.type!=='nova-master-response'||!pending.has(reply.id))return;
  pending.get(reply.id).finish(reply.status,reply.data);
  if(reply.status===401||reply.status===403)end();
 }
 function request(action,body={}){
  if(ended||!source||source.closed){end();return Promise.reject(failure(401))}
  if(!allowed.has(action))return Promise.reject(failure(405));
  if(action==='member-intake-save'){
   const data=Object.fromEntries(editable.filter(k=>Object.hasOwn(body.data,k)).map(k=>[k,body.data[k]]));
   body={data,revision:body.revision};
  }
  const id=crypto.randomUUID();
  return new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>finish(504),20000);
   function finish(status,data){
    clearTimeout(timeout);pending.delete(id);
    if(status===200)resolve(data);else reject(failure(status));
   }
   pending.set(id,{finish});
   try{send(action,body,id)}catch{finish(403);end()}
  });
 }
 async function check(){
  if(checking||ended)return;
  checking=true;
  try{
   const result=await request('check');
   if(!session||result.playerRef!==session.playerRef)end();
  }catch{end()}finally{checking=false}
 }
 try{
  if(!source||window.top!==window.self||!nonce||nonce.length>100)throw failure(403);
  window.addEventListener('message',receive);
  const {playerName,playerRef,expiresAt}=await request('open');
  const remaining=Date.parse(expiresAt)-Date.now();
  if(!playerName||!playerRef||!(remaining>0)||ended)throw failure(403);
  // A local identity marker for the existing stale-read checks. Never a bearer credential.
  session={master:true,token:'view-'+crypto.randomUUID(),playerName,playerRef,expiresAt};
  expiry=setTimeout(()=>end(),Math.min(remaining,900000));
  timer=setInterval(()=>{if(source.closed)end();else if(!document.hidden)check()},30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  window.addEventListener('pagehide',()=>end(),{once:true});
  const strip=document.createElement('aside'),name=document.createElement('bdi'),label=document.createElement('span');
  strip.id='master-passport';strip.dir='ltr';name.textContent=playerName;
  label.title=playerName;
  const manage=document.createElement('button'),exit=document.createElement('button');
  manage.type=exit.type='button';
  function translate(){
   const [view,eligibility,leave]=labels();
   strip.dir=locale()==='ar'?'rtl':'ltr';
   label.replaceChildren(view+' ',name);manage.textContent=eligibility;exit.textContent=leave;
  }
  translate();
  document.addEventListener('change',event=>{if(event.target.id==='language')translate()});
  manage.onclick=async()=>{
   manage.disabled=true;
   try{source.focus();await request('manage-eligibility')}
   catch{manage.textContent=labels()[4]}finally{manage.disabled=false}
  };
  exit.onclick=()=>{const signout=document.getElementById('signout');if(signout?.onclick)signout.click();else end(true)};
  strip.append(label,manage,exit);document.body.prepend(strip);
  document.documentElement.dataset.master='true';
 }catch{end()}
 return {current:()=>session,request,end};
}
