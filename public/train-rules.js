import {languages,locale,setLocale} from './passport-language.js?v=zh-1';
import {mountAllianceRules} from './alliance-rules.js?v=eligibility-1';
import {guideUI} from './alliance-guide-copy.js?v=zh-1';
import {shareLabels} from './train-share.js?v=1';

const select=document.getElementById('language');
for(const [code,name] of Object.entries(languages))select.add(new Option(name,code));
function heading(){
 const lang=locale(),title=guideUI[lang][6];
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.title='Nova Sapphire · '+title;
 document.querySelector('h1').textContent=title;
 select.value=lang;
 select.setAttribute('aria-label',shareLabels[lang][3]);
}
heading();
const rules=mountAllianceRules(document.getElementById('rules'),locale,{publicTrainOnly:true});
select.onchange=()=>{setLocale(select.value);heading();rules.paint();};
