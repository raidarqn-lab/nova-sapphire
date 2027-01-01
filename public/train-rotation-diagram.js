// All policy text comes from the published guide, so the diagram follows edits.
const labels={pl:["Rotacja w mgnieniu oka","Regularna rotacja","Zatrzymaj swoje miejsce.","Kolejka kontynuowana","Poniedziałek · Złoty Młot"],

 en:['Rotation at a glance','Regular rotation','Keep your place','Queue continues','Monday · Golden Hammer'],
 fr:['La rotation en un coup d’œil','Rotation régulière','Gardez votre place','La file continue','Lundi · Marteau d’or'],
 de:['Rotation auf einen Blick','Reguläre Rotation','Dein Platz bleibt','Die Warteschlange läuft weiter','Montag · Goldener Hammer'],
 es:['La rotación de un vistazo','Rotación habitual','Conserva tu lugar','La cola continúa','Lunes · Martillo de Oro'],
 pt:['Visão geral do rodízio','Rodízio regular','Mantenha seu lugar','A fila continua','Segunda · Martelo de Ouro'],
 vi:['Sơ đồ luân phiên','Lượt luân phiên thường lệ','Giữ lượt của bạn','Hàng đợi tiếp tục','Thứ Hai · Búa Vàng'],
 ko:['순환 배정 한눈에 보기','정규 순환','순번 유지','계속되는 대기열','월요일 · 황금 망치'],
 ar:['نظرة على التناوب','التناوب المنتظم','احتفظ بدورك','تستمر قائمة الانتظار','الاثنين · المطرقة الذهبية'],
 id:['Diagram rotasi','Rotasi reguler','Pertahankan giliranmu','Antrean berlanjut','Senin · Palu Emas'],
 'zh-CN':['轮值示意图','常规轮值','保留你的顺序','队列持续循环','周一 · 金锤奖'],
 'zh-TW':['輪值示意圖','常規輪值','保留你的順序','佇列持續循環','週一 · 金錘獎']
};
const clean=line=>line.replace(/^- /,'').replaceAll('**','').trim();
export function rotationDiagramPlan(sections,lang='en'){
 const lines=sections[4]?.lines.filter(line=>line.startsWith('- '));
 if(!lines||![8,9,11,12].includes(lines.length))return null;
 const rules=lines.map(clean);
 const eligibility=sections[3]?.lines.filter(line=>line.startsWith('- ')).map(clean)||[];
 const penalties=rules.slice(4,-4);
 // Current guides give the Awards restriction its own row after the cooldown.
 if(eligibility.length===5)penalties.push(eligibility[2]);
 return {labels:labels[lang]||labels.en,regular:[rules[2],rules.at(-1),rules.at(-3),rules[3]],
  monday:rules.slice(0,2),separate:rules.at(-4),attendance:rules.at(-2),penalties};
}
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;};
export function showRotationDiagram(sections,lang){
 const plan=rotationDiagramPlan(sections,lang);if(!plan)return null;
 const {labels:c}=plan,figure=el('figure',undefined,'train-rotation-diagram');
 figure.id='train-rotation-diagram';
 const title=el('figcaption',c[0]);title.id='rotation-diagram-title';figure.setAttribute('aria-labelledby',title.id);
 const monday=el('aside',undefined,'rotation-monday');monday.append(el('h3',c[4]),...plan.monday.map(text=>el('p',text)));
 const track=el('ol',undefined,'rotation-track');
 plan.regular.forEach((text,index)=>{const item=el('li',text),number=el('span',String(index+1),'rotation-step');number.setAttribute('aria-hidden','true');item.prepend(number);track.append(item);});
 const caption=el('p',plan.separate,'rotation-separate'),note=el('p',plan.attendance,'rotation-attendance');
 figure.append(title,monday,el('h3',c[1]),track);
 for(const rule of plan.penalties)figure.append(el('p',rule,'rotation-hold'));
 figure.append(caption,note);return figure;
}
