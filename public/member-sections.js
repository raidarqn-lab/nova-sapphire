import {copy} from './performance-copy.js';
import {categoryName} from './passport-announcements.js?v=board-1';

// Each section keeps its own filters and URL. Only the authenticated data read
// is shared. The existing #events link remains valid for returning members.
export const sections={
 weekly:{hash:'#weekly',kinds:['vs','donations']},
 performance:{hash:'#events',kinds:['canyon','desert','boss','rampage','mg','siege','street','meteorite']},
 trains:{hash:'#trains',kinds:['trains']}
};
export const sectionFor=kind=>Object.keys(sections).find(name=>sections[name].kinds.includes(kind));
export const sectionRoute=hash=>Object.keys(sections).find(name=>sections[name].hash===hash);
export const sectionNames=lang=>({weekly:copy(lang)[6],performance:copy(lang)[0],trains:categoryName('trains',lang)});

export const absenceTab={pl:"Nieobecności",

 en:'Absences',fr:'Absences',es:'Ausencias',pt:'Ausências',de:'Abwesenheit',id:'Izin',vi:'Nghỉ phép',
 ko:'부재',ar:'الغياب','zh-CN':'休假','zh-TW':'休假'
};

// Alliance Hub glossary. Siege and Street Rush use the reviewed game terms
// zombieRush_title_01 and activity_parkour_name. Indonesian uses local copy.
const activities={pl:["Straż Marszałka","Oblężenie zombie","Uliczny pęd"],

 en:['Marshall’s Guard','Zombie Siege','Street Rush'],
 id:['Penjaga Marshall','Pengepungan Zombi','Street Rush'],
 'ar':["حارس مارشال", "حصار الزومبي", "سباق الشارع"],
 'de':["Marshalls Garde", "Zombie-Belagerung", "Parkour-Profi"],
 'es':["Guardia del Marshall", "Asedio Zombi", "Carrera Callejera"],
 'fr':["Garde du Marshall", "Siège de Zombies", "Rush de Rue"],
 'ko':["마샬 가드", "좀비 공성전", "스트릿 런"],
 'pt':["Guarda do Marshall", "Cerco Zumbi", "Corrida de Rua"],
 'vi':["Cảnh sát Marshall", "Xác Sống Công Thành", "Chạy Đường Phố"],
 'zh-CN':["元帅卫队", "尸潮攻城", "街头狂奔"],
 'zh-TW':["元帥衛隊", "屍潮攻城", "街頭狂奔"],
};
export function activityNames(lang){
 const [mg,siege,street]=activities[lang]||activities.en;
 return {mg,siege,street};
}
