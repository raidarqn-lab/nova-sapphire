export const discordInvite='https://discord.gg/xausNMeWU';
const copy={pl:["Dołącz do naszego Discorda","Aktualizacje sojuszu, planowanie i czat głosowy"],

 en:['Join our Discord','Alliance updates, planning and voice chat'],
 fr:['Rejoindre notre Discord','Actualités de l’alliance, préparation et salons vocaux'],
 de:['Unserem Discord beitreten','Allianznews, Planung und Sprachchat'],
 es:['Únete a nuestro Discord','Noticias de la alianza, planificación y chat de voz'],
 pt:['Entre no nosso Discord','Novidades da aliança, planejamento e chat de voz'],
 vi:['Tham gia Discord của chúng tôi','Tin tức liên minh, kế hoạch và trò chuyện thoại'],
 ko:['디스코드 참여하기','연맹 소식, 작전 계획 및 음성 채팅'],
 ar:['انضم إلى خادمنا على Discord','أخبار التحالف والتخطيط والدردشة الصوتية'],
 id:['Gabung ke Discord kami','Kabar aliansi, perencanaan, dan obrolan suara'],
 'zh-CN':['加入我们的 Discord','联盟动态、活动安排和语音聊天'],
 'zh-TW':['加入我們的 Discord','聯盟動態、活動安排和語音聊天']
};
export const discordCopy=lang=>copy[lang]||copy.en;

export function discordLink(lang,{dashboard=false}={}){
 const link=document.createElement('a'),logo=document.createElement('img');
 link.className='passport-discord';
 link.href=discordInvite;link.target='_blank';link.rel='noopener noreferrer';
 // White symbol from https://discord.com/branding
 logo.src='./assets/discord-white.svg';logo.alt='';logo.width=28;logo.height=21;
 const [action,description]=discordCopy(lang);
 const label=document.createElement('strong');
 label.textContent=action;link.append(logo,label);
 if(dashboard){
  const note=document.createElement('span');note.textContent=description;link.append(note);
 }
 const arrow=document.createElement('span');
 arrow.className='discord-arrow';arrow.setAttribute('aria-hidden','true');
 arrow.textContent=lang==='ar'?'↖':'↗';link.append(arrow);
 return link;
}
