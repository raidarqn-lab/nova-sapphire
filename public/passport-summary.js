// Reuse roster photos without accepting arbitrary external image hosts.
export function avatarSource(value){
 if(typeof value!=='string')return '';
 if(value.length<=180000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value))return value;
 try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='lastwar-cdn.akamaized.net'&&!url.username&&!url.password?url.href:'';}catch{return '';}
}
export function avatarInitials(name){
 const parts=String(name||'').trim().split(/\s+/u).filter(Boolean);
 const first=word=>new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word)[Symbol.iterator]().next().value?.segment||'';
 return parts.length?[parts[0],...(parts.length>1?[parts.at(-1)]:[])].map(first).join('').toLocaleUpperCase():'?';
}
export function mountPassportAvatar(root){
 let previous=null;
 return {paint(name,source){
  const src=avatarSource(source),initials=avatarInitials(name),key=JSON.stringify([src,initials]);if(key===previous)return;previous=key;
  const fallback=document.createElement('span');fallback.textContent=initials;root.replaceChildren(fallback);
  if(!src)return;
  const img=document.createElement('img');img.alt='';img.width=56;img.height=56;img.decoding='async';img.referrerPolicy='no-referrer';img.hidden=true;
  img.onload=()=>{fallback.hidden=true;img.hidden=false;};img.onerror=()=>{img.remove();fallback.hidden=false;};img.src=src;root.append(img);
 }};
}

export const couponActionCopy={
"zh-CN":"更新余额",
"zh-TW":"更新餘額",
id:'Perbarui saldo',en:'Update balance',fr:'Mettre à jour le solde',de:'Guthaben aktualisieren',es:'Actualizar saldo',pt:'Atualizar saldo',vi:'Cập nhật số dư',ko:'잔액 업데이트',ar:'تحديث الرصيد'};
