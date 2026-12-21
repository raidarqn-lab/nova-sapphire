import {avatarInitials,avatarSource} from './passport-summary.js?v=zh-1';
import {bountyConnection} from './nova-bounty-config.js';

const bucket=new URL(bountyConnection.endpoint).origin+'/storage/v1/object/sign/nova-player-photos/game/';

// Use only a saved image or the same signed Nova copies as alliance chat.
// Never load a remote avatar from a game URL or look up a player by name.
export function trainPhotoSource(photo){
 if(typeof photo!=='string')return '';
 if(photo.startsWith(bucket)&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\?token=[A-Za-z0-9._-]+$/i.test(photo.slice(bucket.length)))return photo;
 return avatarSource(photo);
}

// Only signed downloads consume slots. Observing a detached face is safe:
// it becomes eligible when its schedule mounts near the viewport.
const sources=new WeakMap(),waiting=new Set(),downloads=new Map();
let observer;

function reveal(face,src,image){
 if(sources.get(face)!==src)return;
 image.classList.add('ready');
 face.firstElementChild.hidden=true;
 face.append(image);
}
function load(src,finish){
 const image=document.createElement('img');
 image.alt='';image.decoding='async';image.referrerPolicy='no-referrer';
 function settle(ok){
  image.onload=image.onerror=null;
  clearTimeout(limit);
  if(!ok)image.removeAttribute('src');
  finish(ok?image:null);
 }
 const limit=setTimeout(()=>settle(false),12000);
 image.onload=()=>settle(true);
 image.onerror=()=>settle(false);
 image.src=src;
}
function drain(){
 if(document.hidden)return;
 for(const face of waiting){
  const src=sources.get(face);
  if(!face.isConnected||!src){waiting.delete(face);continue}
  const active=downloads.get(src);
  if(!active&&downloads.size>=2)continue;
  waiting.delete(face);
  observer?.unobserve(face);
  if(active){active.add(face);continue}
  const faces=new Set([face]);
  downloads.set(src,faces);
  load(src,image=>{
   downloads.delete(src);
   if(image)for(const node of faces){
    if(node.isConnected)reveal(node,src,image.parentNode?image.cloneNode():image);
   }
   drain();
  });
 }
}
globalThis.document?.addEventListener('visibilitychange',drain);

export function setTrainPhoto(face,photo){
 if(!face||face.classList.contains('train-portrait-empty'))return;
 const src=trainPhotoSource(photo),previous=sources.get(face);
 if(previous===src)return;
 // A renewed signature for the same loaded copy must not flash initials.
 if(src.startsWith(bucket)&&previous?.split('?')[0]===src.split('?')[0]&&face.querySelector('img.ready')){
  sources.set(face,src);
  return;
 }
 observer?.unobserve(face);
 waiting.delete(face);
 downloads.get(previous)?.delete(face);
 sources.set(face,src);
 face.querySelector('img')?.remove();
 face.firstElementChild.hidden=false;
 if(!src)return;
 if(src.startsWith('data:')){
  load(src,image=>{if(image)reveal(face,src,image)});
  return;
 }
 if(typeof IntersectionObserver==='undefined'){
  queueMicrotask(()=>{if(face.isConnected&&sources.get(face)===src){waiting.add(face);drain()}});
  return;
 }
 observer??=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&target.isConnected)waiting.add(target);
   else{
    waiting.delete(target);
    if(!target.isConnected)observer.unobserve(target);
   }
  }
  drain();
 },{rootMargin:'160px 0px'});
 observer.observe(face);
}

// The adjacent schedule text supplies the accessible role and player name.
export function trainPortrait({name,photo,role}){
 const face=document.createElement('span');
 face.className='train-portrait';
 face.setAttribute('aria-hidden','true');
 face.translate=false;
 if(role==='conductor'||role==='vip')face.dataset.portraitRole=role;
 if(typeof name!=='string'||!name.trim()){
  face.classList.add('train-portrait-empty');
  return face;
 }
 const fallback=document.createElement('span');
 fallback.textContent=avatarInitials(name);
 face.append(fallback);
 setTrainPhoto(face,photo);
 return face;
}
