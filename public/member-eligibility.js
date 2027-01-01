import {memberRead,denied,scoreDate} from './passport-reads.js';
import {getMemberToken,getMemberSession} from './member-session.js?v=manual-20261023';
import {readLabels} from './brief-status.js';
import {button,el,icon} from './member-ui.js';
import {stormLabels} from './passport-storms.js?v=dashboard-1';
import {eligibilityCopy,evidenceCopy,alertCopy,warningCopy} from './eligibility-copy.js?v=warning-detail-1';
import {restrictions} from './eligibility-model.js';

function explainWarning(text,row,lang,date,serverDay){
 const w=warningCopy(lang),t=evidenceCopy(lang),item=row.evidence?.[0];
 if(!item){
  text.append(el('p','',eligibilityCopy(lang)[row.reasonIndex]),el('small','',getMemberSession()?.master?w[11]:w[6]),el('small','',w[8]));
  return;
 }
 const {week,reason,score,limit,strategy}=item,over=reason==='vs-over',donation=reason==='donations-under';
 const when=donation?date(week)+' – '+date(item.date):date(item.date);
 const message=w[donation?2:over?0:1].replace('{date}',when).replace('{strategy}',t[{hold:0,conserve:1,win:2}[strategy]]);
 const block=el('div','eligibility-evidence'),line=el('p'),num=new Intl.NumberFormat(lang);
 for(const [label,value] of [[w[donation?4:3],score],[t[over?5:6],limit],[t[over?7:8],Math.abs(score-limit)]]){
  const metric=el('bdi');
  metric.append(el('span','',label),el('strong','',num.format(value)));
  line.append(metric);
 }
 block.append(line);
 const days=(Date.parse(serverDay)-Date.parse(week))/86400000;
 const deadline=new Date(Date.parse(week)+13*86400000).toISOString().slice(0,10);
 const next=days<7?w[5]:days<14?w[9].replace('{date}',date(deadline)):w[10];
 text.append(el('p','',message),block,el('p','',w[8]),el('p','warning-next',next),el('small','',w[7]));
}

export function mountEligibility(host,{call,locale,token}){
 const root=el('section','eligibility'),body=el('div','eligibility-body');
 const summary=button(null,()=>{
  body.hidden=!body.hidden;
  summary.setAttribute('aria-expanded',String(!body.hidden));
  if(!body.hidden)activate();
 },'eligibility-toggle');
 body.id='eligibility-body';body.hidden=true;
 summary.setAttribute('aria-expanded','false');summary.setAttribute('aria-controls',body.id);
 const title=el('strong'),status=el('span');
 status.setAttribute('role','status');
 summary.append(icon('totalHeroPower'),title,status);root.append(summary,body);host.append(root);
 const active=()=>!document.hidden&&!host.closest('[hidden]')&&token&&token===getMemberToken();
 let serverDay,rows=null,loading=false,sending=false,problem=false,uncertain=false,updated=0,day,language;
 let draft=null,serial=0;
 const copy=()=>eligibilityCopy(locale());
 function heading(){
  const c=copy();
  title.textContent=c[0];
  const restrictions=rows?.filter(row=>row.category!=='warning')||[],warnings=(rows?.length||0)-restrictions.length;
  const counts=[];
  if(restrictions.length)counts.push(c[restrictions.some(row=>row.upcoming)?28:2]+' · '+restrictions.length);
  if(warnings)counts.push(alertCopy(locale())[0]+' · '+warnings);
  status.textContent=problem?c[14]:!rows?readLabels(locale())[1]:counts.join(' / ')||c[1];
  root.classList.toggle('restricted',!!rows?.length);
 }
 function paint(){
  heading();
  const lang=language=locale(),c=copy(),storm=stormLabels(lang),a=alertCopy(lang);
  const names={warning:a[0],canyon:storm[1],desert:storm[2],rotation:c[3],awards:c[4]};
  const date=value=>new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value));
  const focused=body.contains(document.activeElement)?document.activeElement.dataset.key:null;
  const children=[];
  if(uncertain)children.push(el('p','',c[22]));
  if(!rows&&!problem)children.push(el('p','',readLabels(lang)[1]));
  for(const row of rows||[]){
   const {id,category,reviewStatus}=row;
   const preview=getMemberSession()?.master===true;
   const entry=el('article'),text=el('div'),rotation=category==='rotation',warning=category==='warning';
   const activity=category==='awards'&&!row.topVS?c[33]:names[category]+(row.topVS?' · Top VS':'');
   text.append(el('h3','',activity));
   if(warning){
    entry.className='eligibility-warning';
    explainWarning(text,row,lang,date,serverDay);
   }else text.append(el('p','',(row.upcoming?c[32]+' ·':rotation?(row.position?c[25]:''):c[24])+' '+c[row.reasonIndex]));
   if(row.reviewRequired)text.append(el('strong','eligibility-review',a[3]));
   const t=evidenceCopy(lang);
   if(row.incidentOn){
    const {team,role}=row.storm||{};
    text.append(el('small','',[c[26],date(row.incidentOn),team&&t[9]+' '+team,role&&t[role==='start'?10:11]].filter(Boolean).join(' · ')));
   }
   if(!warning&&row.evidence){
    const block=el('div','eligibility-evidence'),num=new Intl.NumberFormat(lang);
    if(row.evidence.length>4){block.tabIndex=0;block.setAttribute('role','region');block.setAttribute('aria-label',activity)}
    for(const item of row.evidence){
     const {score,limit,reason,strategy,week}=item,over=reason==='vs-over';
     const line=el('p'),when=strategy?date(item.date):date(week)+' – '+date(item.date);
     line.append(el('strong','',when),el('span','',strategy?'VS · '+t[{hold:0,conserve:1,win:2}[strategy]]:t[3]),
      el('bdi','',[t[4]+' '+num.format(score),t[over?5:6]+' '+num.format(limit),t[over?7:8]+' '+num.format(Math.abs(score-limit))].join(' · ')));
     block.append(line);
    }
    text.append(block);
    if(rotation)text.append(el('small','',t[12]));
   }
   if(!warning&&!reviewStatus&&!draft)text.append(el('small','',t[13]));
   const next=el('div','eligibility-date');
   if(rotation)next.append(el('strong','',row.position?c[6]+' · '+row.position:c[7]));
   if(row.upcoming)next.append(el('span','',c[29]),el('bdi','',date(row.startsOn)));
   if(row.eligibleOn)next.append(el('span','',warning?a[2]:c[5]),el('bdi','',date(row.eligibleOn)));

   entry.append(text,next);
   if(reviewStatus){
    const state=el('strong','eligibility-review',reviewStatus==='pending'?c[12]:warning?a[7]:c[13]);
    state.tabIndex=-1;state.dataset.key='review-'+id;entry.append(state);
   }else if(!preview&&draft?.id===id){
    const form=el('form'),label=el('label','',c[9]),field=el('textarea');
    field.maxLength=500;field.rows=2;field.value=draft.message;field.dataset.key='draft-'+id;
    field.oninput=()=>{draft.message=field.value};
    const submit=el('button','',c[10]);submit.type='submit';
    const cancel=button(c[11],()=>{draft=null;paint();focusKey('review-'+id)});
    field.disabled=submit.disabled=cancel.disabled=sending;
    label.append(field);form.append(label,submit,cancel);
    form.onsubmit=e=>{e.preventDefault();request(row)};
    entry.append(form);
   }else{
    const review=button(c[8],preview?null:()=>{
     draft={id,version:row.version,message:''};paint();focusKey('draft-'+id,true);
    });
    review.setAttribute('aria-label',c[8]+' · '+activity);
    review.dataset.key='review-'+id;review.disabled=preview||!!draft||sending;entry.append(review);
   }
   children.push(entry);
  }
  const info=el('div','eligibility-guides'),train=el('a','',a[4]),events=el('a','',a[6]);
  train.href='#rules-train-7';events.href='#rules-pvp-6';
  train.dataset.key='train-policy';events.dataset.key='storm-policy';
  info.append(train);
  if(rows?.some(row=>row.category==='canyon'||row.category==='desert'))info.append(events);
  children.push(info);
  const refresh=button(c[problem?15:23],()=>read(true),'eligibility-refresh');
  refresh.dataset.key='refresh';refresh.disabled=loading||sending;children.push(refresh);
  body.replaceChildren(...children);
  if(focused)focusKey(focused);
 }
 function focusKey(key,scroll=false){
  if(body.hidden||!active())return;
  const node=body.querySelector('[data-key="'+key+'"]');
  (node&&!node.disabled?node:summary).focus({preventScroll:!scroll});
 }
 function clear(){
  ++serial;rows=draft=null;loading=sending=uncertain=false;problem=true;updated=0;paint();
 }
 function accept(result){
  rows=restrictions(result);serverDay=result.today;
  if(!rows.some(r=>r.id===draft?.id&&r.version===draft.version&&!r.reviewStatus))draft=null;
  updated=Date.now();day=scoreDate();problem=uncertain=false;
 }
 async function read(force){
  if(!active()||loading||sending||!force&&(problem||updated&&day===scoreDate()&&Date.now()-updated<60000))return;
  const ticket=++serial;
  loading=true;
  const refresh=body.querySelector('.eligibility-refresh');
  if(refresh)refresh.disabled=true;
  try{
   const result=await memberRead(token,()=>call('member-eligibility-list'),{priority:-1,current:active});
   if(ticket===serial)accept(result);
  }catch(error){
   if(ticket!==serial||error.name==='AbortError')return;
   if(denied(error))return clear();
   rows=null;problem=true;
  }finally{
   if(ticket===serial){loading=false;paint()}
  }
 }
 async function request({id,version}){
  if(getMemberSession()?.master||!active()||sending||draft?.id!==id||draft.version!==version)return;
  const ticket=++serial;
  loading=false;sending=true;
  for(const item of body.querySelectorAll('textarea,button'))item.disabled=true;
  try{
   const result=await call('member-eligibility-review',{id,version,message:draft.message.trim()});
   if(ticket!==serial)return;
   if(token!==getMemberToken())return clear();
   accept(result);
   if(!rows.some(r=>r.id===id&&r.reviewStatus))throw Error('Unconfirmed');
  }catch(error){
   if(ticket!==serial)return;
   if(denied(error)||token!==getMemberToken())return clear();
   // A lost reply may have committed. Require a fresh read before another attempt.
   rows=null;problem=uncertain=true;
  }finally{
   if(ticket===serial){
    sending=false;paint();
    if(root.contains(document.activeElement)||document.activeElement===document.body)focusKey(problem?'refresh':'review-'+id);
   }
  }
 }
 function activate(){
  if(!active())return;
  if(language!==locale())paint();
  read(false);
 }
 document.addEventListener('passport-expired',clear);
 const resume=()=>{if(language)activate()};
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('pageshow',resume);
 return activate;
}
