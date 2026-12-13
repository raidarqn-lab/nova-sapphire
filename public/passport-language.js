// One language state for every Passport component, including versioned imports.
export const languages={en:'English',ar:'العربية',fr:'Français',de:'Deutsch',es:'Español',pt:'Português',ko:'한국어',id:'Bahasa Indonesia',vi:'Tiếng Việt'};
let language='en';
try{const candidate=new URLSearchParams(location.search).get('lang')||localStorage.getItem('nvsp-language')||navigator.language.split('-')[0];const code=candidate.toLowerCase().split(/[-_]/)[0];if(Object.hasOwn(languages,code))language=code;}catch{}
export const locale=()=>language;
export function setLocale(next){
 if(!Object.hasOwn(languages,next))return false;
 language=next;
 try{localStorage.setItem('nvsp-language',language);}catch{}
 try{const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);}catch{}
 return true;
}
