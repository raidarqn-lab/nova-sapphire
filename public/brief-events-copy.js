const words={pl:"Zobacz pełny skład|Zobacz wydarzenie|NvSP w pierwszej {n}|Niedostępne",

 en:'View full lineup|View event|NvSP in the top {n}|Unavailable',
 fr:'Voir la composition complète|Voir l’événement|NvSP dans le top {n}|Indisponible',
 es:'Ver alineación completa|Ver evento|NvSP entre los {n} mejores|No disponible',
 pt:'Ver escalação completa|Ver evento|NvSP entre os {n} melhores|Indisponível',
 de:'Gesamte Aufstellung anzeigen|Event ansehen|NvSP in den Top {n}|Nicht verfügbar',
 id:'Lihat susunan lengkap|Lihat acara|NvSP di {n} teratas|Tidak tersedia',
 vi:'Xem toàn bộ đội hình|Xem sự kiện|NvSP trong top {n}|Không khả dụng',
 ko:'전체 명단 보기|이벤트 보기|상위 {n}명의 NvSP 멤버|확인 불가',
 ar:'عرض التشكيلة كاملة|عرض الفعالية|أعضاء NvSP ضمن أفضل {n}|غير متاح',
 'zh-CN':'查看完整阵容|查看活动|前 {n} 名中的 NvSP 成员|暂不可用',
 'zh-TW':'查看完整陣容|查看活動|前 {n} 名中的 NvSP 成員|暫不可用'
};
export function briefEventLabels(lang){
 const [lineup,event,top,unavailable]=(words[lang]||words.en).split('|');
 return {lineup,event,top:n=>top.replace('{n}',n.toLocaleString(lang)),unavailable};
}
