// Same fixed UTC−2 as the leadership hub. IANA Etc/GMT signs are reversed.
const labels={pl:["Czas serwera","Czas lokalny"],

 en:['Server time','Local time'],fr:['Heure serveur','Heure locale'],
 de:['Serverzeit','Ortszeit'],es:['Hora del servidor','Hora local'],
 pt:['Hora do servidor','Hora local'],vi:['Giờ máy chủ','Giờ địa phương'],
 ar:['وقت الخادم','الوقت المحلي'],ko:['서버 시간','현지 시간'],
 id:['Waktu server','Waktu lokal'],'zh-CN':['服务器时间','本地时间'],'zh-TW':['伺服器時間','當地時間']
};

export function clockFormats(lang,deviceZone){
 return ['Etc/GMT+2',deviceZone].map((timeZone,i)=>({
  label:(labels[lang]||labels.en)[i],
  time:new Intl.DateTimeFormat(lang,{timeZone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}),
  date:new Intl.DateTimeFormat(lang,{timeZone,month:'short',day:'numeric'})
 }));
}

export function mountClocks(root,locale){
 const faces=Array.from(root.children,node=>({
  label:node.querySelector('span'),time:node.querySelector('time'),date:node.querySelector('small')
 }));
 let lang,formats;
 function tick(){
  if(document.hidden||!formats)return;
  const now=new Date();
  faces.forEach((face,i)=>{
   const date=formats[i].date.format(now);
   if(face.date.textContent!==date)face.date.textContent=date;
   face.time.textContent=formats[i].time.format(now);
  });
 }
 function paint(){
  lang=locale();
  formats=clockFormats(lang);
  faces.forEach((face,i)=>face.label.textContent=formats[i].label);
  tick();
 }
 document.addEventListener('visibilitychange',paint);
 window.addEventListener('focus',paint);
 setInterval(tick,1000);
 return ()=>{if(lang!==locale())paint();};
}
