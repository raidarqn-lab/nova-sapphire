import {dailyDeals,withCalendar,weekLabel} from './daily-deals.js';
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
 const css=document.createElement('link');css.rel='stylesheet';css.href='./daily-deals.css';
 document.head.append(css);
 const daily=document.createElement('section'),week=document.createElement('details'),caption=document.createElement('summary');
 daily.className='deals';week.append(caption,calendar);
 panel.classList.add('deals-panel');
 panel.append(title,date,daily,week);brief.append(panel);
 let previous='',events=[],language;
 function paint(){
  daily.innerHTML=dailyDeals(events,date.value||date.min,language,date.min,date.max);
  if(week.open)calendar.innerHTML=shopTimeline(events,date.value||date.min,language);
 }
 daily.onclick=e=>{
  const b=e.target.closest('button[data-day]');
  if(!b)return;
  date.value=b.dataset.day;paint();
  daily.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 };
 week.ontoggle=()=>{if(week.open)calendar.innerHTML=shopTimeline(events,date.value,language);};
 date.onchange=()=>{
  if(!date.value||date.value<date.min||date.value>date.max)date.value=date.min;
  paint();
 };
 panel.ontoggle=()=>{if(panel.open)paint();};
 return (data,lang,verified=false)=>{
  const now=Date.now();
  const rows=verified?withCalendar(passportOffers(data,now),now):[];
  const today=shopDate().toISOString().slice(0,10);
  const key=JSON.stringify([lang,today,rows]);
  if(key===previous)return;
  previous=key;language=lang;events=rows;
  panel.hidden=!rows.length;
  calendar.replaceChildren();daily.replaceChildren();
  if(!rows.length)return;
  const upper=Math.max(...rows.map(item=>Date.parse(item.endsAt)));
  caption.textContent=weekLabel(lang);
  date.min=today;
  date.max=shopValue(upper).slice(0,10);
  if(!date.value||date.value<date.min||date.value>date.max)date.value=today;
  const label=lang==='en'?'Hot Deals · Shop Calendar':mc(lang,'shop');
  date.setAttribute('aria-label',label+' · '+mc(lang,'serverTime'));
  title.textContent=label+' · '+rows.length.toLocaleString(lang)+' · '+mc(lang,'serverTime');
  if(panel.open)paint();
 };
}
