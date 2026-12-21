const words={
 en:'View full lineup|View event|NvSP in the top {n}|Unavailable|Registration unavailable',
 fr:'Voir la composition complète|Voir l’événement|NvSP dans le top {n}|Indisponible|Inscription indisponible',
 es:'Ver alineación completa|Ver evento|NvSP entre los {n} mejores|No disponible|Inscripción no disponible',
 pt:'Ver escalação completa|Ver evento|NvSP entre os {n} melhores|Indisponível|Inscrição indisponível',
 de:'Gesamte Aufstellung anzeigen|Event ansehen|NvSP in den Top {n}|Nicht verfügbar|Anmeldestatus nicht verfügbar',
 id:'Lihat susunan lengkap|Lihat acara|NvSP di {n} teratas|Tidak tersedia|Status pendaftaran tidak tersedia',
 vi:'Xem toàn bộ đội hình|Xem sự kiện|NvSP trong top {n}|Không khả dụng|Chưa có thông tin đăng ký',
 ko:'전체 명단 보기|이벤트 보기|상위 {n}명의 NvSP 멤버|확인 불가|신청 여부 확인 불가',
 ar:'عرض التشكيلة كاملة|عرض الفعالية|أعضاء NvSP ضمن أفضل {n}|غير متاح|حالة التسجيل غير متاحة',
 'zh-CN':'查看完整阵容|查看活动|前 {n} 名中的 NvSP 成员|暂不可用|暂无报名信息',
 'zh-TW':'查看完整陣容|查看活動|前 {n} 名中的 NvSP 成員|暫不可用|暫無報名資訊'
};
export function briefEventLabels(lang){
 const [lineup,event,top,unavailable,registration]=(words[lang]||words.en).split('|');
 return {lineup,event,top:n=>top.replace('{n}',n.toLocaleString(lang)),unavailable,registration};
}
