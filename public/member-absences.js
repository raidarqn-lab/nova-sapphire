import {t,translate,locale,errorText} from './intake-i18n.js?v=zh-1';

const breakLabels={pl:"Nawet bohaterowie potrzebują przerwy.",

 en:'Even heroes need a break.',fr:'Même les héros ont besoin de repos.',
 de:'Auch Helden brauchen eine Pause.',es:'Hasta los héroes necesitan descansar.',
 pt:'Até os heróis precisam descansar.',vi:'Anh hùng cũng cần nghỉ ngơi.',
 ko:'영웅도 휴식이 필요해요.',ar:'حتى الأبطال يحتاجون إلى استراحة.',
 id:'Pahlawan juga butuh istirahat.','zh-CN':'英雄也需要休息。','zh-TW':'英雄也需要休息。'
};
export const absenceGreeting=language=>breakLabels[language]||breakLabels.en;

const animationLabels={pl:"Animacja plaży",

 en:'Beach animation',fr:'Animation de plage',de:'Strandanimation',es:'Animación de playa',
 pt:'Animação da praia',vi:'Hiệu ứng bãi biển',ko:'해변 애니메이션',ar:'حركة مشهد الشاطئ',
 id:'Animasi pantai','zh-CN':'海滩动画','zh-TW':'海灘動畫'
};
const historyLabels={pl:"Moje nieobecności",

 en:'My absences',fr:'Mes absences',de:'Meine Abwesenheiten',es:'Mis ausencias',
 pt:'Minhas ausências',ar:'غياباتي',id:'Riwayat izin saya',ko:'내 부재 기록',
 vi:'Lịch vắng mặt của tôi','zh-CN':'我的缺席记录','zh-TW':'我的缺席紀錄'
};
const clearLabels={pl:"Wyczyść formularz",

 en:'Clear form',fr:'Effacer',de:'Zurücksetzen',es:'Limpiar',pt:'Limpar',
 ar:'مسح النموذج',id:'Kosongkan',ko:'초기화',vi:'Xóa nội dung','zh-CN':'清空表单','zh-TW':'清空表單'
};
export function absenceStatus(record,day){
 if(record.cancelled)return 'absenceCancelledLabel';
 if(record.start>day)return 'absenceUpcoming';
 return record.end<day?'absencePast':'absenceAway';
}
const serverOffset=2*3600000;
export function absenceDay(now=Date.now()){
 return new Date(now-serverOffset).toISOString().slice(0,10);
}
export function canChangeAbsence(record,day=absenceDay()){
 return record.memberReported && record.canEdit && !record.cancelled && record.end>=day;
}
const el=(tag,key,cls)=>{
 const n=document.createElement(tag);
 if(key){n.dataset.i18n=key;n.textContent=t(key);}
 if(cls)n.className=cls;
 return n;
};
function input(key,type){
 const label=el('label'),n=el(type==='date'?'input':type);
 if(type==='date')n.type=type;
 label.append(el('span',key),n);
 return {label,n};
}
function action(key,cls){
 const button=el('button',key,cls);
 button.type='button';
 return button;
}

export function mountMemberAbsences(root,call){
 let resetTimer,displayDay;
 let records=[],selected=null,dirty=false,busy=false,loaded=false;
 const card=el('div',null,'absence-card'),editor=el('section'),history=el('section');
 const heading=el('h2','newAbsence'),form=el('form');
 const greeting=root.querySelector('.holiday-copy strong'),motion=root.querySelector('.holiday-toggle');
 motion.onclick=()=>motion.setAttribute('aria-pressed',String(motion.getAttribute('aria-pressed')!=='true'));
 const start=input('absenceStart','date'),end=input('absenceEnd','date');
 const reason=input('absenceReason','select'),notes=input('absenceComments','textarea');
 start.n.required=end.n.required=true;
 for(const v of ['Personal','Sick','Vacation','Other']){
  const option=el('option',v);option.value=v;reason.n.append(option);
 }
 notes.n.rows=3;notes.n.maxLength=2000;
 notes.n.setAttribute('aria-describedby','absence-privacy');
 const privacy=el('small','absencePrivacy'),count=el('small');
 privacy.id='absence-privacy';
 count.dir='ltr';
 const meta=el('div',null,'absence-meta'),dates=el('div',null,'absence-dates');
 meta.append(privacy,count);
 dates.append(start.label,end.label,el('small','absenceDatesHelp'));
 const actions=el('div',null,'absence-actions'),save=el('button','saveAbsence','primary'),fresh=action();
 save.type='submit';save.disabled=true;
 actions.append(save,fresh);
 const feedback=el('p',null,'absence-feedback');feedback.setAttribute('role','status');
 form.append(dates,reason.label,notes.label,meta,actions);
 const locked=el('small','absence_unavailable');
 locked.hidden=true;locked.setAttribute('role','status');
 editor.append(heading,locked,form,feedback);

 const bar=el('div',null,'absence-list-heading'),title=el('h2'),retry=action('reloadAbsences');
 const list=el('div',null,'member-absence-list');
 retry.onclick=()=>load();
 bar.append(title,retry);history.append(bar,list);
 card.append(editor,history);root.append(card);

 function paintEditor(){
  const expired=selected && !canChangeAbsence(selected);
  locked.hidden=!expired;
  for(const control of [start.n,end.n,reason.n,notes.n])control.disabled=busy||!!expired;
  save.disabled=busy||!loaded||!!expired;
  heading.dataset.i18n=expired?'absencePast':selected?'editAbsence':'newAbsence';
  heading.textContent=t(heading.dataset.i18n);
  count.textContent=notes.n.value.length.toLocaleString(locale())+' / '+(2000).toLocaleString(locale());
  fresh.textContent=selected?t('newAbsence'):(clearLabels[locale()]||clearLabels.en);
  fresh.disabled=busy||(!selected&&!dirty);
 }
 function updateDates(){
  for(const date of [start.n,end.n])date.setCustomValidity('');
  end.n.min=start.n.value;
 }
 function fill(record){
  selected=record;dirty=false;form.reset();
  if(record){
   start.n.value=record.start;end.n.value=record.end;
   reason.n.value=record.reason;notes.n.value=record.notes||'';
  }
  updateDates();paintEditor();
  for(const item of list.children)item.classList.remove('editing');
 }
 const changed=()=>{dirty=true;updateDates();paintEditor();};
 form.addEventListener('invalid',event=>event.target.setCustomValidity(t('absence_dates')),true);
 form.addEventListener('input',changed);form.addEventListener('change',changed);
 function edit(record,item){
  if(busy||(record&&!canChangeAbsence(record))||(dirty&&!confirm(t('leave'))))return;
  fill(record);item?.classList.add('editing');
  feedback.textContent='';
  start.n.focus({preventScroll:true});editor.scrollIntoView({block:'start'});
 }
 fresh.onclick=()=>edit(null);

 // Refresh a tab left open across the 02:00 UTC server reset, including suspended tabs.
 function refreshDay(){
  if(displayDay!==absenceDay()){paintEditor();draw();}
 }
 document.addEventListener('visibilitychange',refreshDay);
 function draw(){
  greeting.textContent=absenceGreeting(locale());
  motion.title=animationLabels[locale()]||animationLabels.en;
  motion.setAttribute('aria-label',motion.title);
  title.textContent=historyLabels[locale()]||historyLabels.en;
  list.replaceChildren();
  if(!records.length&&loaded)list.append(el('p','noAbsences','absence-empty'));
  const day=absenceDay();
  displayDay=day;
  clearTimeout(resetTimer);
  const nextReset=Date.parse(day+'T00:00:00Z')+86400000+serverOffset;
  resetTimer=setTimeout(refreshDay,Math.max(0,nextReset-Date.now())+100);
  const date=new Intl.DateTimeFormat(locale(),{timeZone:'UTC',dateStyle:'medium'});
  for(const r of records){
   const item=el('article',null,'member-absence-item');
   if(selected?.id===r.id)item.classList.add('editing');
   const row=el('div',null,'absence-summary');
   const state=absenceStatus(r,day);
   const status=el('span',state,'absence-status');status.dataset.state=state;
   row.append(el('strong',r.reason),status);
   const range=el('div',null,'absence-range');
   range.textContent=date.formatRange(new Date(r.start+'T00:00Z'),new Date(r.end+'T00:00Z'));
   item.append(row,range);
   if(r.notes){const p=el('p');p.textContent=r.notes;item.append(p);}
   if(!r.memberReported)item.append(el('small','recordedByLeadership'));
   if(canChangeAbsence(r,day)){
    const controls=el('div',null,'absence-actions');
    const change=action('editAbsence'),cancel=action('cancelAbsence','absence-cancel');
    change.onclick=()=>edit(r,item);
    cancel.onclick=()=>cancelRecord(r);
    controls.append(change,cancel);item.append(controls);
   }
   list.append(item);
  }
  translate(root);
 }
 function setBusy(value){
  busy=value;
  for(const button of history.querySelectorAll('button'))button.disabled=busy;
  paintEditor();
 }
 async function load(){
  retry.disabled=true;
  try{
   const result=await call('member-absence-list');
   records=result.records;loaded=true;draw();feedback.textContent='';
   return true;
  }catch{
   loaded=false;feedback.textContent=t('absenceListError');
   return false;
  }finally{paintEditor();retry.disabled=busy;}
 }
 async function cancelRecord(r){
  if(busy||!canChangeAbsence(r)||!confirm(t('cancelAbsenceConfirm')))return;
  if(!canChangeAbsence(r)){refreshDay();return;}
  setBusy(true);
  try{
   await call('member-absence-cancel',{id:r.id,revision:r.revision});
   if(selected?.id===r.id)fill(null);
   if(await load())feedback.textContent=t('absenceCancelled');
  }catch(e){feedback.textContent=errorText(e);}
  finally{setBusy(false);}
 }
 form.onsubmit=async event=>{
  event.preventDefault();if(busy||!loaded)return;
  if(selected&&!canChangeAbsence(selected)){refreshDay();return;}
  setBusy(true);feedback.textContent=t('saving');
  try{
   await call('member-absence-save',{id:selected?.id||null,revision:selected?.revision||0,
    start:start.n.value,end:end.n.value,reason:reason.n.value,notes:notes.n.value.trim()});
   fill(null);
   if(await load())feedback.textContent=t('absenceSaved');
  }catch(e){feedback.textContent=errorText(e);}
  finally{setBusy(false);}
 };
 return {load,paint(){paintEditor();draw();},get dirty(){return dirty;}};
}
