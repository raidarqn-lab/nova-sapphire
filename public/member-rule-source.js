import {manualAuth} from './manual-auth-config.js';
export const ruleLanguages=['en','fr','de','es','pt','vi','ko','ar','id','zh-CN','zh-TW','pl'];
// Allow older publications to stay readable during a rolling release.
function withPolish(rows,keys){
 if(!rows||rows.pl&&keys.every(k=>typeof rows.pl[k]==='string'&&rows.pl[k].trim()))return rows;
 return {...rows,pl:rows.en};
}
const api=new URL('/rest/v1/rpc/',manualAuth.endpoint).href;
export const guideURL='https://portal.join1616.com/member-guides.json';
async function json(fetcher,url,options={}){
 const response=await fetcher(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000),...options});
 if(!response.ok)throw Error('Published rules unavailable');return response.json();
}
const rpc=(fetcher,name,body)=>json(fetcher,api+name,{method:'POST',headers:{apikey:manualAuth.anonKey,'Content-Type':'application/json'},body:JSON.stringify(body)});
export function validateGeneral(data){
 const translations=data?.alliance==='NvSP'&&withPolish(data.published?.translations,['introduction','guidelines']);
 if(!translations||ruleLanguages.some(lang=>['introduction','guidelines'].some(key=>typeof translations[lang]?.[key]!=='string'||!translations[lang][key].trim())))throw Error('Incomplete published rules');
 return {translations};
}
export function validateGuides(data){
 const translations=withPolish(data?.translations,['train','pvp']);
 if(data?.schemaVersion!==1||ruleLanguages.some(lang=>['train','pvp'].some(key=>typeof translations?.[lang]?.[key]!=='string'||!translations[lang][key].startsWith('## '))))throw Error('Incomplete published guides');
 return translations;
}
export function validateSettings(data){
 if(!Number.isInteger(data?.cooldownDays)||data.cooldownDays<0||data.cooldownDays>365)throw Error('Invalid rule settings');
 return {cooldownDays:data.cooldownDays};
}
export function guideCopy(guides,settings){
 if(!guides)return null;
 return Object.fromEntries(ruleLanguages.map(lang=>[lang,{pvp:guides[lang].pvp,train:settings?guides[lang].train.replaceAll('{cooldownDays}',String(settings.cooldownDays)):''}]));
}
export async function loadPublishedRules(fetcher=fetch,{trainOnly=false}={}){
 const results=await Promise.allSettled([
  trainOnly?null:rpc(fetcher,'published_alliance_rules',{alliance_tag:'NvSP'}).then(validateGeneral),
  json(fetcher,guideURL).then(validateGuides),
  rpc(fetcher,'published_member_rule_settings',{}).then(validateSettings)
 ]);
 return Object.fromEntries(['general','guides','settings'].map((key,i)=>[key,results[i].status==='fulfilled'?results[i].value:null]));
}
