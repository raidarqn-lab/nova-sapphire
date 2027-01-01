import {manualAuth as config} from './manual-auth-config.js?v=manual-20261023';
const params=new URLSearchParams(globalThis.location?.search);
const bridge=params.has('master')&&globalThis.document?.getElementById('master-styles')
 ?await (await import('./master-passport.js?v=1')).connect(params.get('master')):null;
export async function memberFetch(url,options){
 if(!bridge)return fetch(url,options);
 const {action,...body}=JSON.parse(options.body);
 const result=await bridge.request(action,body);
 return Response.json(result);
}
const storageKey='nova-member-session-v1';
export function getMemberSession(){if(bridge)return bridge.current();try{const session=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(session?.expiresAt&&Date.parse(session.expiresAt)<=Date.now()){sessionStorage.removeItem(storageKey);return null;}return session;}catch{return null;}}
export const getMemberToken=()=>getMemberSession()?.token||'';
export async function memberAuth(action,body={},token=''){
 if(bridge)return bridge.request(action,body);
 const response=await fetch(config.endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:config.anonKey,...(token?{'X-Nova-Session':'Bearer '+token}:{})},body:JSON.stringify({action,...body}),signal:AbortSignal.timeout(25000)});
 if(response.ok)return response.json();
 // A gateway can return plain text during a restart. Keep its HTTP status.
 const result=await response.json().catch(()=>null);
 throw Object.assign(Error(result?.error||'Unable to complete the request.'),{code:result?.code,status:response.status});
}
export async function loginMember(username,password){const data=await memberAuth('login',{username,password});if(!/^[a-f0-9]{64}$/.test(data.token||'')||!(Date.parse(data.expiresAt)>Date.now()))throw Error('Sign-in could not be verified.');const session={token:data.token,accountId:data.user.id,username:data.user.username,playerName:data.user.playerName,playerRef:data.user.playerRef,expiresAt:data.expiresAt,signedInAt:Date.now()};sessionStorage.setItem(storageKey,JSON.stringify(session));return session;}
export function logoutMember(){if(bridge)return bridge.end(true);const current=getMemberSession();try{sessionStorage.removeItem(storageKey);}catch{}if(current?.token&&!current.token.startsWith('lm_'))memberAuth('logout',{},current.token).catch(()=>{});}
