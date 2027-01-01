// The browser never supplies a guild, role or target Discord ID.
const guild='1459979477693239328'; // Nova Family
const redirect='https://nova.join1616.com/intake.html';
const channel='1581894205918285894'; // private #dig-alerts
const app='1581889073814044714',digRole='1581888866619498557';
const alertText=[
 'Dig alert in NvSP!', 'Alerte de fouille chez NvSP !', 'Grabungsalarm bei NvSP!',
 '¡Alerta de excavación en NvSP!', 'Alerta de escavação na NvSP!', 'Có điểm đào ở NvSP!',
 'Ada penggalian di NvSP!', 'NvSP 발굴 알림!', 'تنبيه حفر في NvSP!', 'NvSP 挖掘提醒！', 'NvSP 挖掘通知！'
].join(' 🔹 ');
const api='https://discord.com/api/v10';
const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(value);
const snowflake=value=>typeof value==='string'&&/^[0-9]{17,20}$/.test(value);
const headers={'Access-Control-Allow-Origin':'https://nova.join1616.com','Access-Control-Allow-Headers':'content-type',
 'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};

export function createHandler(env,http=fetch){
 const {DISCORD_CLIENT_ID:client,DISCORD_CLIENT_SECRET:secret,DISCORD_BOT_TOKEN:token,DISCORD_DIG_ROLE_ID:role}=env;
 const bot={Authorization:'Bot '+token};
 async function rpc(op,args,service='sapphire_dig_service'){
  const key=env.SUPABASE_SERVICE_ROLE_KEY;
  const result=await http(env.SUPABASE_URL+'/rest/v1/rpc/'+service,{
   method:'POST',signal:AbortSignal.timeout(5000),
   headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({op,args})
  });
  if(!result.ok)throw Error('sync storage unavailable');
  return result.json();
 }
 const discord=(path,options={})=>http(api+path,{headers:bot,signal:AbortSignal.timeout(4500),...options});
 const member=id=>'/guilds/'+guild+'/members/'+id;
 async function link({state,code}){
  if(!uuid(state)||typeof code!=='string'||!code||code.length>512||!(await rpc('verify',{state})).valid)return false;
  const response=await discord('/oauth2/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({client_id:client,client_secret:secret,grant_type:'authorization_code',code,redirect_uri:redirect})});
  if(!response.ok)return false;
  const {access_token:access}=await response.json();
  if(!access)return false;
  const identity=await discord('/users/@me',{headers:{Authorization:'Bearer '+access}});
  if(!identity.ok)return false;
  const {id}=await identity.json();
  if(!snowflake(id)||!(await discord(member(id))).ok)return false;
  return (await rpc('link',{state,id})).ok;
 }
 async function sync(ticket){
  if(!uuid(ticket))return false;
  const {jobs}=await rpc('claim',{ticket});
  if(!jobs?.length)return false;
  // Refuse a misconfigured or repurposed role, especially one with permissions.
  const roles=await discord('/guilds/'+guild+'/roles');
  if(!roles.ok)return false;
  const dig=(await roles.json()).find(r=>r.id===role);
  if(!dig||dig.managed||dig.name!=='dig'||dig.permissions!=='0')return false;
  for(const {id,add,lease} of jobs){
   if(!snowflake(id)||!uuid(lease)||typeof add!=='boolean')continue;
   const result=await discord(member(id)+'/roles/'+role,{method:add?'PUT':'DELETE'});
   if(result.status===429)return false;
   const missing=result.status===404&&(await result.json()).code===10007;
   if(result.ok||missing)await rpc('ack',{lease,add,missing});
  }
  return true;
 }
 const activity=(op,args)=>rpc(op,args,'sapphire_dig_alert');
 async function automatic(job){
  const jobs=(op,args)=>rpc(op,args,'sapphire_scout_post');
  const {lease,ref,label,owner,observed,tile,claimed}=job??await jobs('next',{});
  if(!uuid(lease)||!/^[a-f0-9]{64}$/.test(ref)||!['Regular dig','Drone dig'].includes(label)||
     !Number.isSafeInteger(observed)||Math.abs(Date.now()-observed*1000)>36000)return;
  const who=typeof owner==='string'?owner.replace(/[\p{Cc}\p{Cf}@<>*\x60~_|\\#\[\]]/gu,' ').trim().slice(0,64):'';
  const title=label==='Drone dig'?'🚁 Drone dig':'⛏️ Dig';
  const location=Number.isInteger(tile)&&tile>=1&&tile<=1000000?
   ' · #1616 X'+((tile-1)%1000)+' Y'+Math.floor((tile-1)/1000):'';
  const phase=Number.isInteger(claimed)?' · Check for unclaimed rewards':'';
  const content='<@&'+digRole+'> **'+title+'**'+(who?' · '+who:'')+location+phase+'\n'+alertText;
  const result=await discord('/channels/'+channel+'/messages',{method:'POST',
   headers:{...bot,'Content-Type':'application/json'},body:JSON.stringify({content,
    allowed_mentions:{parse:[],roles:[digRole]},nonce:'d'+ref.slice(0,24),enforce_nonce:true})});
  if(!result.ok)return false;
  const message=await result.json();
  if(message.channel_id===channel&&snowflake(message.id))await jobs('sent',{lease,ref,posted:message.id});
 }
 async function checkAlerts(ticket){
  if(!uuid(ticket)||client!==app||role!==digRole||!(await activity('poll',{ticket})).ok)return false;
  try{await automatic();}catch{console.error('Scout dig delivery unavailable');}
  const response=await discord('/channels/'+channel+'/messages?limit=30');
  if(!response.ok)return false;
  // Accept only a standalone, sent mention of this bot. Never replay old chat,
  // another bot's output, edited triggers, or an existing group ping.
  for(const m of (await response.json()).reverse()){
   const age=Date.now()-Date.parse(m.timestamp);
   if(m.channel_id!==channel||m.type!==0||m.author?.bot||m.webhook_id||m.edited_timestamp||
      !snowflake(m.id)||!snowflake(m.author?.id)||!Number.isFinite(age)||age< -5000||age>60000||
      !['<@'+app+'>','<@!'+app+'>'].includes(m.content?.trim())||
      !m.mentions?.some(u=>u.id===app))continue;
   const {claim}=await activity('reserve',{author:m.author.id,source:m.id});
   if(!uuid(claim))continue;
   const sender=await discord(member(m.author.id));
   if(!sender.ok||!(await sender.json()).roles?.includes(digRole))continue;
   const sent=await discord('/channels/'+channel+'/messages',{method:'POST',
    headers:{...bot,'Content-Type':'application/json'},
    body:JSON.stringify({content:'<@&'+digRole+'> '+alertText,allowed_mentions:{parse:[],roles:[digRole]},
     nonce:m.id,enforce_nonce:true})});
   if(!sent.ok)return false;
   const posted=await sent.json();
   if(snowflake(posted.id)&&posted.channel_id===channel){
    await activity('sent',{claim,source:m.id,posted:posted.id});
   }
  }
  return true;
 }
 return async request=>{
  const reply=ok=>Response.json({ok},{status:ok?200:400,headers});
  if(request.method==='OPTIONS')return new Response(null,{headers});
  if(request.method!=='POST'||!snowflake(client)||!snowflake(role)||!secret||!token)return reply(false);
  try{
   const body=await request.json();
   if(body.live){
    const match=/^Bearer ([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(request.headers.get('authorization')||'');
    const live=body.live;
    if(!match||client!==app||role!==digRole||Object.keys(live).some(k=>!['created','kind','owner','ref','seen','tile','claimed','activeUntil'].includes(k))||
       ['tile','claimed','activeUntil'].some(k=>k in live&&!Number.isSafeInteger(live[k]))||
       typeof live.ref!=='string'||!/^[a-f0-9]{64}$/.test(live.ref)||!['dig','drone'].includes(live.kind)||
       !Number.isSafeInteger(live.seen)||!Number.isSafeInteger(live.created)||typeof live.owner!=='string'||
       live.owner.length>192)return reply(false);
    const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',
      new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
    const job=await rpc('live',{device:await digest(match[1]),leader:await digest(match[2]),live},'sapphire_scout_live');
    if(job.denied)return reply(false);
    return reply(!job.lease||await automatic(job)!==false);
   }
   if(body.wake){
    if(!uuid(body.wake)||client!==app||role!==digRole||
       !(await rpc('wake',{ticket:body.wake},'sapphire_scout_wake')).ok)return reply(false);
    await automatic();
    return reply(true);
   }
   if(body.poll)return reply(await checkAlerts(body.poll));
   if(body.ticket)return reply(await sync(body.ticket));
   if(request.headers.get('origin')!=='https://nova.join1616.com')return reply(false);
   return reply(await link(body));
  }catch{return reply(false);}
 };
}
if(typeof Deno!=='undefined')Deno.serve(createHandler(Deno.env.toObject()));

