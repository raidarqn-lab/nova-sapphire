import {discordInvite,discordCopy} from './passport-discord.js?v=1';
import {contactCopy} from './discord-contact-copy.js?v=discord-panel-1';
import {t,locale,errorText} from './intake-i18n.js?v=zh-1';

export function cleanUsername(raw){
 const value=raw.trim().replace(/^@/,'').toLowerCase();
 return /^[a-z0-9_.]{2,32}$/.test(value)&&!value.includes('..')?value:null;
}

export function mountContact({profile,call}){
 let editor,prompt,invite,dirty=false;
 const copy=()=>contactCopy[locale()]||contactCopy.en;
 function formFor(prompting){
  const form=document.createElement('form');
  form.className='discord-contact';
  form.innerHTML=`<h2></h2><p class="dc-note"><strong></strong> <span></span></p>
   <label><span></span><input dir="ltr" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="nova.sage"></label>
   <small class="dc-optional"></small>
   <details><summary></summary>
    <figure><figcaption></figcaption>
     <div><span class="dc-display"></span><bdi dir="ltr">Sage</bdi></div>
     <div><span class="dc-nickname"></span><bdi dir="ltr">Sage · NvSP</bdi></div>
     <div><strong></strong><mark dir="ltr">nova.sage</mark></div>
    </figure>
    <ol><li></li><li></li></ol>
   </details>
   <p role="status"></p><div class="dc-actions"><button type="submit"></button></div>`;
  const find=s=>form.querySelector(s),input=find('input'),status=find('[role=status]'),submit=find('button');
  const hintId=prompting?'dc-prompt-hint':'dc-profile-hint';
  find('.dc-note').id=hintId;
  find('.dc-optional').id=hintId+'-optional';
  input.setAttribute('aria-describedby',hintId+' '+hintId+'-optional');
  const skip=document.createElement('button');
  skip.type='button';
  if(prompting)find('.dc-actions').prepend(skip);
  else{
   form.id='discord-info';
   find('h2').remove();
   const label=find('label');
   input.id='dc-username';
   label.htmlFor=input.id;
   label.after(input,find('.dc-actions'),status,find('.dc-note'));
   label.append(find('.dc-optional'));
   submit.disabled=true;
  }
  input.value=profile().discord.username||'';
  const revision=profile().discord.revision;
  function paint(){
   const c=copy();
   if(prompting)find('h2').textContent=c[1];
   find('.dc-note strong').textContent=c[10];
   find('.dc-note span').textContent=c[11];
   find('.dc-optional').textContent=prompting?c[8]:c[14];
   find('label span').textContent=c[2];
   find('summary').textContent=c[3];
   find('figcaption').textContent=c[9];
   find('.dc-display').textContent=c[12];
   find('.dc-nickname').textContent=c[13];
   find('figure strong').textContent=c[2];
   find('li').textContent=c[4];
   find('li:last-child').textContent=c[5];
   skip.textContent=c[7];
   submit.textContent=c[0];
  }
  paint();
  input.oninput=()=>{dirty=input.value!==(profile().discord.username||'');status.textContent='';if(!prompting)submit.disabled=!dirty;};
  let version=revision;
  async function save(skipping){
   if(submit.disabled)return;
   const username=skipping||(!prompting&&!input.value.trim())?'':cleanUsername(input.value);
   if(username===null){
    status.textContent=copy()[6];
    input.focus();
    return;
   }
   skip.disabled=submit.disabled=input.disabled=true;
   status.textContent=t('saving');
   try{
    const {discord}=await call('member-intake-save',{revision:version,data:{discordUsername:username}});
    if(!discord)throw Error();
    profile().discord=discord;
    version=discord.revision;
    input.value=discord.username||'';
    dirty=false;
    if(prompting)prompt.dialog.close();
    else status.textContent=t('saved');
   }catch(error){
    status.textContent=errorText(error);
    if(skipping){dirty=false;prompt.dialog.close();}
   }finally{skip.disabled=input.disabled=false;submit.disabled=!prompting&&!dirty;}
  }
  form.onsubmit=event=>{event.preventDefault();save(false);};
  skip.onclick=()=>save(true);
  return {form,paint,skip};
 }
 function ask(guide,openSettings){
  const contact=profile()?.discord;
  if(!contact||prompt||editor||(!guide&&contact.asked))return;
  const dialog=document.createElement('dialog');
  dialog.className='discord-prompt';
  if(guide){
   dialog.append(guide.section);
   dialog.setAttribute('aria-labelledby','dig-guide-title');
  }
  if(!contact.asked){
   // One dialog for first-time members. Keep the optional username form
   // and its existing validation and skip behavior.
   prompt={dialog,...formFor(true)};
   prompt.form.querySelector('h2').id='discord-question';
   if(!guide)dialog.setAttribute('aria-labelledby','discord-question');
   dialog.append(prompt.form);
   dialog.oncancel=event=>{event.preventDefault();prompt.skip.click();};
  }else{
   const actions=document.createElement('div');
   actions.className='dc-actions';
   const dismiss=document.createElement('button'),settings=document.createElement('button');
   dismiss.type='button';
   dismiss.textContent=guide.done;
   dismiss.onclick=()=>dialog.close();
   settings.textContent=guide.settings;
   settings.onclick=()=>{dialog.close();openSettings();};
   actions.append(dismiss,settings);
   guide.section.append(actions);
   prompt={dialog,paint(){}};
  }
  dialog.onclose=()=>{guide?.acknowledge();dialog.remove();prompt=null;};
  document.body.append(dialog);
  dialog.showModal();
 }
 return {
  ask,
  mount(root){
   if(!profile()?.discord)return;
   editor=formFor(false);
   const panel=document.createElement('section');
   panel.id='discord-settings';
   panel.setAttribute('aria-labelledby','dc-title');
   panel.innerHTML=`<div class="dc-head">
    <h2 id="dc-title"><img src="./assets/discord-white.svg" alt="" width="32" height="32">Discord</h2>
    <a target="_blank" rel="noopener noreferrer"><bdi>Nova Family</bdi> ↗</a>
   </div>`;
   invite=panel.querySelector('a');
   invite.href=discordInvite;
   invite.setAttribute('aria-label',discordCopy(locale())[0]+' · Nova Family');
   panel.append(editor.form);
   root.querySelector('#details-form').before(panel);
  },
  paint(){
   editor?.paint();
   prompt?.paint();
   invite?.setAttribute('aria-label',discordCopy(locale())[0]+' · Nova Family');
  },
  get dirty(){return dirty;}
 };
}
