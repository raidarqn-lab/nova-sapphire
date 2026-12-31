import {shopValue,esc} from './shop-calendar-core.js?v=planner-1';
import {localContent,mc} from './member-copy.js?v=planner-1';

// activity.calendar.view, Dec 26. Public game schedule only, no player fields.
// aid, display name, beginTime, endTime, identified reward previews.
const chest='Hero Shard and Exclusive Weapon Choice Chest';
const snapshot=[
 [1030216,'Bullseye Loot',1797904800,1798336799,'Gear Boost Choice Chest'],
 [1030215,'Ammo Bonanza',1797904800,1798336799,'Ammo supplies'],
 [1030219,'Drone Training Pass',1797818400,1798423199,'Premium Chip Material · Skill Chip Chest (SSR) · Skill Chip Choice Chest (UR)'],
 [99205,'Christmas Double',1797818400,1798423199],
 [99207,'Gift Train',1797818400,1798423199,chest+' · Universal Decor Component'],
 [99206,'Christmas Eve',1797818400,1798423199],
 [10302490,'Moonstone Blessing',1797818400,1798423199,'Dielectric Ceramic / Valor Badge Choice Chest · Training Guidebook/Resource Choice Chest'],
 [99209,'Christmas Eve Defense',1797818400,1798423199],
 [99208,'Christmas Marathon',1797818400,1798423199],
 [99211,'Christmas Challenge',1797818400,1798423199],
 [10302310,'Energy Loot Quest',1798423200,1799027999,chest+' · Mobilization Coupon'],
 [1030237,'Total Mobilization',1798509600,1799027999,chest+' · Premium Chip Material · Hero Exclusive Weapon Shard Choice Chest IX · Gorilla Overlord Shard · Lv.5 Drone Component Chest']
];
const day=v=>shopValue(v).slice(0,10);
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
export function withCalendar(published,now){
 const rows=published.map(r=>({...r}));
 snapshot.forEach(([aid,title,beginTime,endTime,body=''],art)=>{
  if(endTime*1000+999<now)return;
  const startsAt=new Date(beginTime*1000).toISOString(),endsAt=new Date(endTime*1000+999).toISOString();
  const match=rows.find(r=>day(r.startsAt)===day(startsAt)&&
   (norm(r.title)===norm(title)||r.payload?.aid===aid||(aid===10302310&&r.payload?.shopType==='energy')));
  if(match){match.art=art;return;}
  rows.push({kind:'event',id:'calendar-'+aid,startsAt,endsAt,title,body,art,
   payload:{aid,shopEvent:true,shopType:aid===10302310?'energy':'calendar'}});
 });
 return rows.sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));
}
const labels={pl:"Koniec|Zdarzenia czynne|Już podaję.|Widok tygodniowy",

 es:'Terminan|Eventos activos|Próximamente|Semana',en:'Ending|Active events|Coming up|Weekly view',de:'Endet|Laufende Events|Demnächst|Wochenansicht',
 fr:'Fin|En cours|À venir|Semaine',pt:'Terminam|Eventos ativos|Em breve|Semana',
 vi:'Kết thúc|Đang diễn ra|Sắp tới|Xem tuần',ko:'종료|진행 중|예정|주간 보기',
 id:'Berakhir|Sedang berlangsung|Segera hadir|Mingguan',ar:'تنتهي|الفعاليات الجارية|قريباً|الأسبوع',
 'zh-CN':'结束|进行中|即将开始|周视图','zh-TW':'結束|進行中|即將開始|週檢視'
};
export function dailyDeals(rows,selected,lang,today,last){
 const words=(labels[lang]||labels.en).split('|');
 const fmt=(d,options)=>new Date(d+'T12:00Z').toLocaleDateString(lang,{timeZone:'UTC',...options});
 const short=d=>fmt(d,{month:'short',day:'numeric'});
 const start=Date.parse(selected)-(new Date(selected).getUTCDay()+6)%7*86400000;
 const days=Array.from({length:7},(_,i)=>{
  const d=new Date(start+i*86400000).toISOString().slice(0,10);
  return '<button type="button" data-day="'+d+'" aria-pressed="'+(d===selected)+'" '+(d<today||d>last?'disabled ':'')+(d===today?'aria-current="date"':'')+' aria-label="'+esc(short(d))+'">'+esc(fmt(d,{weekday:'short'}))+'<b>'+Number(d.slice(-2))+'</b></button>';
 });
 const groups=[[],[],[]];
 for(const r of rows){
  const a=day(r.startsAt),z=day(r.endsAt);
  if(z<selected)continue;
  const group=a>selected?2:z===selected?0:1;
  const item=localContent(r,lang);
  const stamp=group===0?shopValue(r.endsAt).slice(11,16):short(a)+' – '+short(z);
  const pos=r.art;
  const image=Number.isInteger(pos)?'<i aria-hidden="true" style="--dx:'+pos%3*50+'%;--fy:'+ [2.6,32.2,61.2,91.6][Math.floor(pos/3)]+'%;--sy:'+ [2.9,31.6,60,90][Math.floor(pos/3)]+'%"></i>':'';
  groups[group].push('<details><summary>'+image+'<span>'+esc(item.title)+'<small>'+esc(stamp)+'</small></span></summary><div>'+
   esc([r.startsAt,r.endsAt].map(t=>shopValue(t).replace('T',' ')).join(' → '))+'<br>'+esc(item.body)+'</div></details>');
 }
 return '<div class="deal-days">'+days.join('')+'</div>'+groups.map((g,k)=>g.length?
  '<h3>'+words[k]+(k===0?' · '+esc(short(selected)):'')+'</h3><div class="deal-list">'+g.join('')+'</div>':'').join('')+
  (!groups.flat().length?esc(mc(lang,'shopEmpty')):'');
}
export const weekLabel=lang=>(labels[lang]||labels.en).split('|')[3];
