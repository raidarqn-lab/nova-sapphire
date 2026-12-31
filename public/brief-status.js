// Short, live messages for cards that load independently.
const labels={pl:"Wczytywanie wyników tygodnia…|Aktualizacja…|Pokazano ostatnie dostępne dane|Ponowne łączenie…",

 en:'Loading weekly results…|Updating…|Showing the last update|Reconnecting…',
 es:'Cargando resultados semanales…|Actualizando…|Se muestra la última actualización|Reconectando…',
 fr:'Chargement des résultats de la semaine…|Actualisation…|Dernière mise à jour affichée|Reconnexion…',
 de:'Wochenergebnisse werden geladen…|Aktualisierung…|Letzter Stand wird angezeigt|Verbindung wird wiederhergestellt…',
 pt:'Carregando resultados semanais…|Atualizando…|Mostrando a última atualização|Reconectando…',
 ar:'جارٍ تحميل نتائج الأسبوع…|جارٍ التحديث…|يتم عرض آخر تحديث|جارٍ إعادة الاتصال…',
 ko:'주간 결과 불러오는 중…|업데이트 중…|마지막 업데이트 표시 중|다시 연결 중…',
 vi:'Đang tải kết quả tuần…|Đang cập nhật…|Hiển thị lần cập nhật gần nhất|Đang kết nối lại…',
 id:'Memuat hasil mingguan…|Memperbarui…|Menampilkan pembaruan terakhir|Menghubungkan kembali…',
 'zh-CN':'正在加载每周结果…|正在更新…|显示上次更新的内容|正在重新连接…',
 'zh-TW':'正在載入每週結果…|正在更新…|顯示上次更新的內容|正在重新連線…'
};
export const readLabels=lang=>(labels[lang]||labels.en).split('|');
export function lastUpdate(lang,at){
 return readLabels(lang)[2]+' · '+new Date(at).toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'});
}

// Reuse one live message so a retry keeps its focus while the request is in flight.
export function updateNotice(host,lang,time,action,label,busy=false,subject=''){
 let note=host.querySelector(':scope > .brief-update');
 if(!time){
  if(note?.contains(document.activeElement)){
   host.tabIndex=-1;host.focus({preventScroll:true});
  }
  note?.remove();
  return;
 }
 if(!note){
  note=document.createElement('div');note.className='brief-update';
  const text=document.createElement('span');text.setAttribute('role','status');
  const button=document.createElement('button');button.type='button';
  note.append(text,button);host.prepend(note);
 }
 note.firstChild.textContent=(subject?subject+' · ':'')+(busy?readLabels(lang)[1]:lastUpdate(lang,time));
 note.lastChild.textContent=label;
 note.lastChild.setAttribute('aria-disabled',String(busy));
 note.lastChild.onclick=busy?null:action;
}
