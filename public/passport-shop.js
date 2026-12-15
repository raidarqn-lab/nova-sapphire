import {ensureShopStyles,shopDate,shopTimeline,shopValue} from './shop-calendar-core.js?v=planner-1';
import {mc} from './member-copy.js?v=planner-1';

// The authenticated member feed omits status on published events. Never
// use a staff feed, and ignore any explicitly unpublished or malformed item.
export function passportOffers(data,now=Date.now()){
 return data.filter(item=>item?.kind==='event'&&item.payload?.shopEvent===true&&
  (item.status==null||item.status==='published')&&
  Date.parse(item.startsAt)<=Date.parse(item.endsAt)&&Date.parse(item.endsAt)>=now)
  .sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));
}

export function mountShop(brief){
 ensureShopStyles();
 const panel=document.createElement('details'),title=document.createElement('summary');
 const calendar=document.createElement('div'),date=document.createElement('input');
 panel.className='passport-shop';date.type='date';
 panel.append(title,date,calendar);brief.append(panel);
 let previous='',events=[],language;
 function paint(){
  calendar.innerHTML=shopTimeline(events,date.value||date.min,language);
 }
 date.onchange=paint;
 panel.ontoggle=()=>{if(panel.open)paint();};
 return (data,lang)=>{
  const rows=passportOffers(data);
  const today=shopDate().toISOString().slice(0,10);
  const key=JSON.stringify([lang,today,rows]);
  if(key===previous)return;
  previous=key;language=lang;events=rows;
  panel.hidden=!rows.length;
  calendar.replaceChildren();
  if(!rows.length)return;
  const upper=Math.max(...rows.map(item=>Date.parse(item.endsAt)));
  const first=shopValue(rows[0].startsAt).slice(0,10);
  date.min=first<today?first:today;
  date.max=shopValue(upper).slice(0,10);
  if(!date.value||date.value<date.min||date.value>date.max)date.value=first>today?first:today;
  const label=mc(lang,'shop');
  date.setAttribute('aria-label',label+' · '+mc(lang,'serverTime'));
  title.textContent=label+' · '+rows.length.toLocaleString(lang);
  if(panel.open)paint();
 };
}
