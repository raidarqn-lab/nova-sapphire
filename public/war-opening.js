export const urgent={pl:"PILNE",
en:'URGENT',fr:'URGENT',de:'DRINGEND',es:'URGENTE',pt:'URGENTE',vi:'GẤP',id:'MENDESAK',ko:'긴급',ar:'عاجل','zh-CN':'紧急','zh-TW':'緊急'};
export const openings={pl:"Koordynator planowania wojny",

 en:'War Planning Lead',fr:'Responsable de la planification militaire',de:'Leitung der Kriegsplanung',
 es:'Responsable de planificación militar',pt:'Líder de planejamento de guerra',vi:'Trưởng nhóm lập kế hoạch chiến sự',
 id:'Pemimpin perencanaan perang',ko:'전쟁 기획 책임자',ar:'مسؤول التخطيط الحربي','zh-CN':'战事策划负责人','zh-TW':'戰事規劃負責人'
};
export function openingLink(lang){
 const link=document.createElement('a');
 link.className='war-opening';
 link.href='./war-planning-lead.html?lang='+encodeURIComponent(lang);
 link.target='_blank';
 link.rel='noopener noreferrer';
 link.innerHTML='<img src="./assets/frontier/planning.webp" alt="" width="54" height="38"><b></b><strong></strong><span aria-hidden="true">↗</span>';
 link.querySelector('b').textContent=urgent[lang]||urgent.en;
 link.querySelector('strong').textContent=(openings[lang]||openings.en)+' · R4';
 return link;
}
