// Share a clean URL. Recipients get their own saved or browser language.
export const shareLabels={pl:["Podziel się zasadami dotyczącymi pociągów","Otwórz stronę publiczną","Link skopiowany","Język"],

 en:['Share train rules','Open public page','Link copied','Language'],
 fr:['Partager les règles des trains','Ouvrir la page publique','Lien copié','Langue'],
 de:['Zugregeln teilen','Öffentliche Seite öffnen','Link kopiert','Sprache'],
 es:['Compartir reglas de los trenes','Abrir página pública','Enlace copiado','Idioma'],
 pt:['Compartilhar regras dos trens','Abrir página pública','Link copiado','Idioma'],
 ar:['مشاركة قواعد القطارات','فتح الصفحة العامة','تم نسخ الرابط','اللغة'],
 ko:['열차 규칙 공유','공개 페이지 열기','링크 복사됨','언어'],
 id:['Bagikan aturan kereta','Buka halaman publik','Tautan disalin','Bahasa'],
 vi:['Chia sẻ quy định tàu','Mở trang công khai','Đã sao chép liên kết','Ngôn ngữ'],
 'zh-CN':['分享列车规则','打开公开页面','链接已复制','语言'],
 'zh-TW':['分享列車規則','開啟公開頁面','已複製連結','語言']
};
export function trainRulesURL(base){
 return new URL('./train-rules.html',base).href;
}
export function shareTrainRules(lang,title,publicPage){
 const [share,open,copied]=shareLabels[lang]||shareLabels.en;
 const url=trainRulesURL(location.href);
 const bar=document.createElement('div'),button=document.createElement('button');
 bar.className='train-share';
 button.type='button';button.textContent=share;
 bar.append(button);
 if(!publicPage){
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=open+' ↗';
  bar.append(link);
 }
 const status=document.createElement('span');
 status.setAttribute('role','status');bar.append(status);
 button.onclick=async()=>{
  status.replaceChildren();
  if(navigator.share){
   try{await navigator.share({title:'Nova Sapphire · '+title,url});return;}
   catch(error){if(error.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(url);status.textContent=copied;}
  catch{
   const field=document.createElement('input');
   field.readOnly=true;field.value=url;field.setAttribute('aria-label',title);
   status.append(field);field.select();
  }
 };
 return bar;
}
