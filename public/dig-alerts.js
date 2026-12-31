import {digSettings} from './dig-settings-copy.js?v=1';
import {locale,t} from './intake-i18n.js?v=zh-1';
const key='nova-dig-state';
const endpoint='https://dycbjythqwumyzseskfh.supabase.co/functions/v1/sapphire-dig';
const redirect='https://nova.join1616.com/intake.html';
const copy={pl:["Wyszukaj alarmy","Pozwól na chwilę na aktualizację Discord.","Dołącz do Nova Family i spróbuj ponownie."],

 en:['Dig alerts','Allow a minute for Discord to update.','Couldn’t connect. Join Nova Family and try again.'],
 fr:['Alertes de fouilles','La mise à jour peut prendre une minute.','Échec de la connexion. Rejoignez Nova Family et réessayez.'],
 de:['Grabungsalarme','Die Aktualisierung kann eine Minute dauern.','Verbindung fehlgeschlagen. Tritt Nova Family bei und versuche es erneut.'],
 es:['Avisos de excavación','Espera un minuto mientras se actualiza Discord.','No se pudo conectar. Únete a Nova Family e inténtalo de nuevo.'],
 pt:['Alertas de escavação','A atualização pode levar um minuto.','Falha ao conectar. Entre na Nova Family e tente novamente.'],
 vi:['Báo đào kho báu','Chờ khoảng một phút để Discord cập nhật.','Không thể kết nối. Tham gia Nova Family rồi thử lại.'],
 id:['Notifikasi penggalian','Tunggu satu menit agar Discord diperbarui.','Gagal terhubung. Bergabunglah dengan Nova Family dan coba lagi.'],
 ko:['발굴 알림','Discord에 반영되기까지 약 1분 걸립니다.','연결할 수 없습니다. Nova Family에 가입 후 다시 시도하세요.'],
 ar:['تنبيهات الحفر','انتظر دقيقة حتى تكتمل المزامنة مع Discord.','تعذر الاتصال. انضم إلى Nova Family ثم حاول مجددًا.'],
 'zh-CN':['挖掘提醒','请等待约一分钟让 Discord 完成更新。','连接失败。请加入 Nova Family 后重试。'],
 'zh-TW':['挖掘提醒','請等待約一分鐘讓 Discord 完成更新。','連線失敗。請加入 Nova Family 後重試。']
};
const labels=()=>copy[locale()]||copy.en;
export const digLabel=()=>labels()[0];

export async function finishDigLink(){
 const query=new URLSearchParams(location.search);
 if(!query.has('state')||(!query.has('error')&&!query.has('code')))return null;
 const state=query.get('state'),code=query.get('code');
 history.replaceState(null,'',location.pathname);
 try{
  if(!state||state!==sessionStorage.getItem(key))return false;
  sessionStorage.removeItem(key);
  if(!code)return false;
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({state,code}),signal:AbortSignal.timeout(18000)});
  return response.ok&&(await response.json()).ok===true;
 }catch{return false;}
}

export function mountDig(root,{profile,call,hasEdits}){
 const row=document.createElement('section');
 row.className='discord-contact';
 row.id='dig-alerts';
 row.innerHTML=`
  <h3 id="dig-title"></h3>
  <div class="dig-choice" role="group" aria-labelledby="dig-title" aria-describedby="dig-note dig-next dig-status">
   <button type="button"></button><button type="button"></button>
  </div>
  <p id="dig-note"></p>
  <p id="dig-status" role="status"></p>
  <p id="dig-next"><a target="_blank" rel="noopener noreferrer" dir="ltr" href="https://discord.com/channels/1459979477693239328/1581894205918285894">#dig-alerts ↗</a> <span></span></p>
  <small></small>`;
 const find=selector=>row.querySelector(selector);
 const buttons=[...row.querySelectorAll('button')],notice=find('#dig-status');
 let error=false,busy=false;
 function paint(){
  const [title,wait,failed]=labels();
  const [off,on,coverage,verify,send,privacy]=digSettings[locale()]||digSettings.en;
  const {enabled,pending}=profile().dig;
  find('h3').textContent=title;
  find('#dig-note').textContent=coverage.replace('@dig','\u2066@dig\u2069');
  buttons.forEach((button,index)=>{
   button.textContent=index?on:off;
   button.setAttribute('aria-pressed',String(enabled===Boolean(index)));
   button.disabled=busy;
  });
  find('#dig-next').hidden=pending||busy;
  find('.dig-choice').setAttribute('aria-describedby',pending||busy?'dig-note dig-status':'dig-note dig-next dig-status');
  find('a').hidden=!enabled;
  find('#dig-next span').textContent=(enabled?send:verify).replace('@dig','\u2066@dig\u2069');
  find('small').textContent=privacy;
  notice.textContent=busy?t('saving'):error?(enabled?t('error'):failed):pending?wait:'';
 }
 // Discord applies role changes asynchronously. Refresh only the dig state,
 // without resetting any unsaved Player Details or overriding a newer choice.
 function checkPending(snapshot,attempt=0){
  if(!snapshot?.pending||attempt>=3)return;
  setTimeout(async()=>{
   if(busy||profile().dig!==snapshot||!row.isConnected)return;
   try{
    const {dig}=await call('member-intake-get');
    if(busy||profile().dig!==snapshot||!dig)return;
    profile().dig=dig;
    paint();
   }catch{/* Keep the last confirmed preference on a network error. */}
   checkPending(profile().dig,attempt+1);
  },[15000,20000,30000][attempt]);
 }
 async function choose(enable){
  if(busy||enable===profile().dig.enabled)return;
  if(enable&&hasEdits()){alert(t('unsaved'));return;}
  busy=true;
  error=false;
  paint();
  try{
   const result=await call('member-intake-save',{data:{digAlerts:enable},revision:0});
   if(enable){
    if(!result.state||!result.client)throw Error();
    sessionStorage.setItem(key,result.state);
    const parameters=new URLSearchParams({client_id:result.client,response_type:'code',scope:'identify',redirect_uri:redirect,state:result.state});
    window.addEventListener('pageshow',()=>{busy=false;paint();},{once:true});
    location.assign('https://discord.com/oauth2/authorize?'+parameters);
    return;
   }
   if(!result.dig)throw Error();
   profile().dig=result.dig;
   checkPending(result.dig);
  }catch{error=true;}
  busy=false;
  paint();
 }
 buttons[0].onclick=()=>choose(false);
 buttons[1].onclick=()=>choose(true);
 root.querySelector('#discord-info').after(row);
 checkPending(profile().dig);
 paint();
 return {paint,failed(){error=true;paint();}};
}
