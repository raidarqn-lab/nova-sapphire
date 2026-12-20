import {dashboardCopy} from './member-copy-dashboard.js';

export function mountTheme(){
 const root=document.documentElement,button=document.createElement('button');
 button.type='button';button.className='md-theme';
 const system=matchMedia('(prefers-color-scheme: dark)');
 let saved;
 try{saved=localStorage.getItem('nvsp-theme')}catch{}
 function update(){
  const dark=saved?saved==='dark':system.matches;
  root.dataset.theme=dark?'dark':'light';
  const labels=dashboardCopy(root.lang);
  button.title=dark?labels.light:labels.dark;
  button.setAttribute('aria-label',button.title);
  const path=dark?'M12 3V1M12 23v-2M3 12H1M23 12h-2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M12 6a6 6 0 1 1 0 12 6 6 0 1 1 0-12':'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z';
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>';
 }
 button.onclick=()=>{
  saved=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('nvsp-theme',saved)}catch{}
  update();
 };
 (document.querySelector('.header-actions')||document.querySelector('.top')).append(button);
 system.addEventListener('change',update);
 new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['lang']});
 update();
}
