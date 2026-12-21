// Only idempotent reads from this document opt in. Saves, account changes,
// sign-out and alerts never wait behind dashboard work or get replayed.
import {getMemberToken} from './member-session.js?v=manual-20261023';

// Home and the detailed report are two views of the same private records.
export const scoreAccess=new EventTarget();
export const scoreDate=()=>new Date(Date.now()-7200000).toISOString().slice(0,10);
export const denied=error=>error?.status===401||error?.status===403;
const waiting=[];
let running=0;
const visible=()=>typeof document==='undefined'||!document.hidden;
function drain(){
 while(running<2&&waiting.length&&visible()){
  const {run,resolve,reject}=waiting.shift();
  ++running;
  // Start the request synchronously, even when its result is a promise.
  (async()=>run())().then(resolve,reject).finally(()=>{--running;drain()});
 }
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',drain);
function slot(run,priority){
 return new Promise((resolve,reject)=>{
  waiting.push({run,resolve,reject,priority});
  waiting.sort((a,b)=>b.priority-a.priority);
  drain();
 });
}
export const transient=error=>[408,500,502,503,504].includes(error?.status)||
 (!error?.status&&['TypeError','TimeoutError','NetworkError'].includes(error?.name));
export function checked(response){
 if(!response.ok)throw Object.assign(Error('Read failed'),{status:response.status});
 return response;
}
function verify(token){
 if(!token||token!==getMemberToken())throw Object.assign(Error('Session changed'),{status:401});
}
// Free the slot during backoff. Check both session and relevance at dispatch,
// including after a hidden tab resumes, and never keep a response in this queue.
export async function memberRead(token,read,{priority=0,current=()=>true,retrying}={}){
 for(let attempt=0;;attempt++){
  try{
   return await slot(async()=>{
    verify(token);
    if(!current())throw new DOMException('View changed','AbortError');
    const data=await read();
    verify(token);
    return data;
   },priority);
  }catch(error){
   if(error.status===401&&typeof document!=='undefined')document.dispatchEvent(new Event('passport-expired'));
   if(attempt||!transient(error)||!current()||token!==getMemberToken())throw error;
   retrying?.();
   await new Promise(done=>setTimeout(done,650+Math.floor(Math.random()*350)));
  }
 }
}
