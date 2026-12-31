// One language state for every Passport component, including versioned imports.
export const languages={en:'English',ar:'العربية',fr:'Français',de:'Deutsch',es:'Español',pt:'Português',ko:'한국어',id:'Bahasa Indonesia','zh-CN':'简体中文','zh-TW':'繁體中文',vi:'Tiếng Việt',pl:'Polski'};
export function languageCode(value){
 const tag=String(value||'').trim().toLowerCase().replaceAll('_','-');
 if(/^zh(?:-|$)/.test(tag))return /^zh-(?:hant|tw|hk|mo)(?:-|$)/.test(tag)?'zh-TW':'zh-CN';
 return tag.split('-')[0];
}
let language='en';
try{const candidate=new URLSearchParams(location.search).get('lang')||localStorage.getItem('nvsp-language')||navigator.language;const code=languageCode(candidate);if(Object.hasOwn(languages,code))language=code;}catch{}
export const locale=()=>language;
export function setLocale(next){
 if(!Object.hasOwn(languages,next))return false;
 language=next;
 try{localStorage.setItem('nvsp-language',language);}catch{}
 try{const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);}catch{}
 return true;
}
