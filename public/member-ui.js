import {dashboardCopy} from './member-copy-dashboard.js';
export function el(tag,cls,text){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!=null)node.textContent=text;
 return node;
}
export function button(label,action,cls){
 const b=el('button',cls,label);b.type='button';b.onclick=action;return b;
}
export const format=(value,lang)=>Number.isFinite(value)?value.toLocaleString(lang):'—';
export const percent=(n,lang)=>Number.isFinite(n)?n.toLocaleString(lang,{style:'percent',maximumFractionDigits:2}):'—';
const paths={
 totalHeroPower:'M4 3h16v7q0 7-8 11-8-4-8-11zM12 6l1.5 3 3.5.6-2.5 2.5.6 3.4-3.1-1.6-3.1 1.6.6-3.4L7 9.6l3.5-.6z',
 individualPower:'M14 2 4 14h7l-1 8 10-12h-7z',
 kills:'m4 4 4 1 12 13-2 2L5 8zM14 17l4-4m1 6 2 2M14 8l3-3 4-1-1 4-4 4M9 13l-5 5 2 2 5-5m-5-2 5 5m-6 1-2 2',
 hqLevel:'M3 21h18M5 21V7h3v3h3V7h2v3h3V7h3v14m-9 0v-5a2 2 0 0 1 4 0v5M12 7V2l6 2-6 1',
 professionLevel:'m3 8 9-5 9 5-9 5zM3 13l9 5 9-5M3 17l9 5 9-5',
 giftLevel:'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C3 8 5-2 10 4l2 4c9 0 7-10 2-4z',
 visual:'M4 20V10h3v10H4Zm7 0V4h3v16h-3Zm7 0v-7h3v7h-3Z',
 table:'M2 4h20v16H2zM2 10h20M2 15h20M9 10v10',
 edit:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 help:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.1'
};
export function icon(key){
 const span=el('span','md-icon md-'+key);
 span.setAttribute('aria-hidden','true');
 span.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
 return span;
}
export function viewSwitch(lang,state,change){
 const group=el('div','md-switch'),c=dashboardCopy(lang);
 for(const [view,title] of [['visual',c.visuals],['table',c.table]]){
  const b=button(null,()=>{
   state.view=view;
   for(const item of group.children)item.setAttribute('aria-pressed',String(item===b));
   change();
  });
  b.title=title;b.setAttribute('aria-label',title);
  b.setAttribute('aria-pressed',String((state.view||'visual')===view));
  b.append(icon(view));group.append(b);
 }
 return group;
}
export function dataTable(columns,rows,lang){
 const wrap=el('div','md-scroll'),table=el('table','md-table');
 wrap.tabIndex=0;
 const head=table.createTHead().insertRow();
 for(const label of columns){const th=el('th','',label);th.scope='col';head.append(th)}
 const body=table.createTBody();
 for(const values of rows){
  const row=body.insertRow();
  for(const value of values){
   const td=row.insertCell();
   if(value instanceof Node)td.append(value);
   else td.textContent=typeof value==='number'?format(value,lang):value??'—';
  }
 }
 wrap.append(table);return wrap;
}
