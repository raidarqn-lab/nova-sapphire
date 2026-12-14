import {locale,t} from './intake-i18n.js?v=zh-1';
const key='nova-dig-state';
const endpoint='https://dycbjythqwumyzseskfh.supabase.co/functions/v1/sapphire-dig';
const redirect='https://nova.join1616.com/intake.html';
const copy={
 en:['Dig alerts','Get @dig mentions for regular digs and drone digs in Nova Family. Turn on to verify your Discord account.','Allow a minute for Discord to update.','Couldn’t connect. Join Nova Family and try again.'],
 fr:['Alertes de fouilles','Recevez les mentions @dig pour les fouilles classiques et de drones dans Nova Family. Activez pour vérifier votre compte Discord.','La mise à jour peut prendre une minute.','Échec de la connexion. Rejoignez Nova Family et réessayez.'],
 de:['Grabungsalarme','Erhalte @dig für normale und Drohnengrabungen in Nova Family. Aktiviere die Option zur Discord-Bestätigung.','Die Aktualisierung kann eine Minute dauern.','Verbindung fehlgeschlagen. Tritt Nova Family bei und versuche es erneut.'],
 es:['Avisos de excavación','Recibe menciones @dig para excavaciones normales y de drones en Nova Family. Activa para verificar tu Discord.','Espera un minuto mientras se actualiza Discord.','No se pudo conectar. Únete a Nova Family e inténtalo de nuevo.'],
 pt:['Alertas de escavação','Receba menções @dig em escavações normais e de drones na Nova Family. Ative para verificar seu Discord.','A atualização pode levar um minuto.','Falha ao conectar. Entre na Nova Family e tente novamente.'],
 vi:['Báo đào kho báu','Nhận lượt nhắc @dig cho cả đào thường và đào drone trong Nova Family. Bật để xác minh tài khoản Discord.','Chờ khoảng một phút để Discord cập nhật.','Không thể kết nối. Tham gia Nova Family rồi thử lại.'],
 id:['Notifikasi penggalian','Dapatkan sebutan @dig untuk penggalian biasa dan drone di Nova Family. Aktifkan untuk memverifikasi Discord Anda.','Tunggu satu menit agar Discord diperbarui.','Gagal terhubung. Bergabunglah dengan Nova Family dan coba lagi.'],
 ko:['발굴 알림','Nova Family에서 일반 발굴과 드론 발굴 모두 @dig 멘션을 받습니다. 켜면 Discord 계정을 인증합니다.','Discord에 반영되기까지 약 1분 걸립니다.','연결할 수 없습니다. Nova Family에 가입 후 다시 시도하세요.'],
 ar:['تنبيهات الحفر','تلقَّ إشارات @dig للحفر العادي وحفر الطائرات المسيّرة في Nova Family. فعّل الخيار للتحقق من حساب Discord.','انتظر دقيقة حتى يتحدث Discord.','تعذر الاتصال. انضم إلى Nova Family ثم حاول مجددًا.'],
 'zh-CN':['挖掘提醒','在 Nova Family 接收普通挖掘和无人机挖掘的 @dig 提醒。开启后需验证 Discord 账号。','请等待约一分钟让 Discord 完成更新。','连接失败。请加入 Nova Family 后重试。'],
 'zh-TW':['挖掘提醒','在 Nova Family 接收一般挖掘和無人機挖掘的 @dig 提醒。開啟後需驗證 Discord 帳號。','請等待約一分鐘讓 Discord 完成更新。','連線失敗。請加入 Nova Family 後重試。']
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
 row.innerHTML='<label><span></span><input type="checkbox" role="switch" aria-describedby="dig-note"></label><p id="dig-note"></p><p role="status"></p>';
 const toggle=row.querySelector('input'),notice=row.querySelector('[role=status]');
 let error=false;
 function paint(){
  const c=labels();
  row.querySelector('span').textContent=c[0];
  row.querySelector('#dig-note').textContent=c[1];
  toggle.checked=profile().dig.enabled;
  notice.textContent=error?c[3]:profile().dig.pending?c[2]:'';
 }
 toggle.onchange=async()=>{
  const enable=toggle.checked;
  toggle.disabled=true;
  error=false;
  try{
   if(enable&&hasEdits()){alert(t('unsaved'));return;}
   const result=await call('member-intake-save',{data:{digAlerts:enable},revision:0});
   if(enable){
    if(!result.state||!result.client)throw Error();
    sessionStorage.setItem(key,result.state);
    const parameters=new URLSearchParams({client_id:result.client,response_type:'code',scope:'identify',redirect_uri:redirect,state:result.state});
    location.assign('https://discord.com/oauth2/authorize?'+parameters);
   }else profile().dig=result.dig;
  }catch{error=true;}finally{paint();toggle.disabled=false;}
 };
 root.querySelector('#discord-info').after(row);
 paint();
 return {paint,failed(){error=true;paint();}};
}
