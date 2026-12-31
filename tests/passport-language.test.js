import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('versioned Passport components share language changes and cannot reset page direction',async()=>{
 const storage=new Map([['nvsp-language','en']]);
 globalThis.location={search:'?lang=ar',href:'https://nova.join1616.com/intake.html?lang=ar'};
 globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 globalThis.history={replaceState(_a,_b,url){location.href=String(url);location.search=new URL(url).search;}};
 const select={value:'',replaceChildren(...children){this.options=children;}};
 const node=key=>({dataset:{i18n:key},textContent:''});
 const pageNodes=[node('details'),node('account'),node('save')];
 globalThis.document={documentElement:{},title:'',querySelectorAll:()=>pageNodes,getElementById:()=>select,createElement:()=>({})};
 const main=await import('../public/intake-i18n.js?main-version');
 const planning=await import('../public/intake-i18n.js?planning-version');
 const journal=await import('../public/intake-i18n.js?journal-version');
 assert.equal(main.locale(),'ar','URL language wins over remembered English');
 main.mountLanguage();
 const nodes=[node('hoursTitle'),node('giftsTitle'),node('absenceReason')];
 const section={querySelectorAll:()=>nodes};
 for(const lang of Object.keys(main.languages)){
  select.value=lang;select.onchange();
  planning.translate(section);journal.translate(section);
  assert.equal(main.locale(),lang);assert.equal(planning.locale(),lang);assert.equal(journal.locale(),lang);
  assert.equal(document.documentElement.lang,lang);
  assert.equal(document.documentElement.dir,lang==='ar'?'rtl':'ltr');
  assert.equal(storage.get('nvsp-language'),lang);assert.equal(new URL(location.href).searchParams.get('lang'),lang);
  for(const n of [...nodes,...pageNodes])assert.equal(n.textContent,main.translations[lang][n.dataset.i18n]);
  assert.equal(journal.t('journal'),main.translations[lang].journal);
  assert.equal(planning.errorText({code:'invalid_details'}),main.translations[lang].invalidDetails);
 }
 const {setLocale}=await import('../public/passport-language.js?v=zh-1');
 assert.equal(setLocale('unsupported'),false);assert.equal(main.locale(),'vi');
});

test('Passport loads refreshed components sharing the canonical language module',async()=>{
 const paths=['intake','member-planning','weekly-availability','member-absences','squad-history','base-collection'];
 for(const name of paths){const s=await readFile(new URL('../public/'+name+'.js',import.meta.url),'utf8');assert.ok(s.includes("./intake-i18n.js?v="+(name==='intake'?'stacked-2':'zh-1')),name);}
 const source=await readFile(new URL('../public/intake-i18n.js',import.meta.url),'utf8');
 assert.ok(source.includes("./passport-language.js?v=zh-1"));
 assert.ok(!source.includes("let language='en'"));
});

test('Indonesian regional links work on first load',async()=>{
 const previous=globalThis.location;
 try{
  globalThis.location={search:'?lang=id-ID'};
  const {locale}=await import('../public/passport-language.js?regional-link');
  assert.equal(locale(),'id');
 }finally{globalThis.location=previous;}
});

test('sign-in has one labelled language selector before credential entry',async()=>{
 const html=await readFile(new URL('../public/login.html',import.meta.url),'utf8');
 assert.equal(html.match(/id="language"/g)?.length,1);
 const panel=html.split('<section class="access-body">')[1];
 assert.match(panel,/<label class="language" for="language">[\s\S]*data-i18n="language"[\s\S]*<select id="language"[\s\S]*<input name="username"/);
});

test('Chinese locales retain the selected writing system',async()=>{
 const {languageCode}=await import('../public/passport-language.js');
 for(const tag of ['zh','zh_CN','zh-SG','zh-Hans-CN'])assert.equal(languageCode(tag),'zh-CN');
 for(const tag of ['zh-TW','zh_HK','zh-Hant','zh-Hant-MO'])assert.equal(languageCode(tag),'zh-TW');
});

test('regional Passport links use the shared account and sign-in translations',async()=>{
 const {languageCode}=await import('../public/passport-language.js');
 const {translations}=await import('../public/intake-i18n.js');
 for(const [code,tags,label] of [
  ['pt',['pt-BR','pt_PT'],'Nome de usuário'],
  ['fr',['fr-FR','fr_CA'],'Nom d’utilisateur'],
  ['es',['es-MX','es_ES','es-419'],'Nombre de usuario']
 ]){
  for(const tag of tags)assert.equal(languageCode(tag),code);
  assert.equal(translations[code].username,label);
  for(const key of ['loginPrompt','usernameChanged','newUsername','changeUsername','usernameTaken']){
   assert.ok(translations[code][key].toLowerCase().includes(label.toLowerCase()),code+' '+key);
  }
  assert.ok(translations[code].preferredLanguageHelp);
 }
});
test('sign-in and both Passport imports load the same version of the translations',async()=>{
 const read=file=>readFile(new URL('../public/'+file,import.meta.url),'utf8');
 const login=await read('login.js'),html=await read('intake.html');
 const modulePath=login.match(/from '(\.\/intake-i18n\.js\?v=[^']+)'/)[1];
 const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
 for(const version of ['zh-1','stacked-2'])assert.equal(imports['./intake-i18n.js?v='+version],modulePath);
});

test('Game language includes Polish without adding an unsupported page locale',async()=>{
 const {playerLanguageName,languages}=await import('../public/intake-i18n.js');
 for(const code of ['ru','ja','nl','it','tr'])assert.notEqual(playerLanguageName(code),'—');
 assert.equal(playerLanguageName('pl'),'Polski');
 assert.equal(Object.hasOwn(languages,'pl'),false);
 for(const [code,name] of Object.entries(languages))assert.equal(playerLanguageName(code),name);
 for(const code of [null,'','unknown','constructor'])assert.equal(playerLanguageName(code),'—');
});
