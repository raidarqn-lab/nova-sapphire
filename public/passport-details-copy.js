const keys=['squads','coupons','bases','profession','alts','availability','discord','account','absence','temporary'];
const rows={pl:"Oddziały|Kupony i prezenty premium|Skórki baz|Profesja i język|Konto główne i dodatkowe|Dostępność|Discord i powiadomienia|Dane konta|Zgłoś urlop lub nieobecność|Używasz hasła tymczasowego. Zmień je w sekcji Dane gracza → Dane konta.",

 en:'Squads|Coupons & Premium Gifts|Base Skins|Profession & Language|Main Account & Alts|Availability|Discord & Related Alerts|Account Details|Report Vacation/Absence|You are using a temporary password. Change it under Player Details → Account Details.',
 fr:'Escouades|Coupons et cadeaux premium|Apparences de base|Profession et langue|Compte principal et secondaires|Disponibilités|Discord et alertes associées|Détails du compte|Signaler des vacances / une absence|Vous utilisez un mot de passe temporaire. Modifiez-le dans Détails du joueur → Détails du compte.',
 de:'Trupps|Coupons und Premiumgeschenke|Basis-Skins|Beruf und Sprache|Hauptkonto und Zweitkonten|Verfügbarkeit|Discord und Benachrichtigungen|Kontodetails|Urlaub / Abwesenheit melden|Du verwendest ein temporäres Passwort. Ändere es unter Spielerdetails → Kontodetails.',
 es:'Escuadras|Cupones y regalos premium|Apariencias de base|Profesión e idioma|Cuenta principal y alternativas|Disponibilidad|Discord y alertas relacionadas|Detalles de la cuenta|Avisar vacaciones / ausencia|Estás usando una contraseña temporal. Cámbiala en Detalles del jugador → Detalles de la cuenta.',
 pt:'Esquadrões|Cupons e presentes premium|Aparências de base|Profissão e idioma|Conta principal e alternativas|Disponibilidade|Discord e alertas relacionados|Detalhes da conta|Informar férias / ausência|Você está usando uma senha temporária. Altere-a em Detalhes do jogador → Detalhes da conta.',
 vi:'Đội hình|Phiếu và quà cao cấp|Trang phục căn cứ|Nghề nghiệp và ngôn ngữ|Tài khoản chính và phụ|Thời gian hoạt động|Discord và thông báo liên quan|Thông tin tài khoản|Báo nghỉ phép / vắng mặt|Bạn đang dùng mật khẩu tạm thời. Đổi tại Thông tin người chơi → Thông tin tài khoản.',
 ko:'분대|쿠폰 및 프리미엄 선물|기지 스킨|직업 및 언어|본계정 및 부계정|참여 가능 시간|Discord 및 관련 알림|계정 정보|휴가 / 부재 신고|임시 비밀번호를 사용 중입니다. 플레이어 정보 → 계정 정보에서 변경하세요.',
 ar:'الفرق|القسائم والهدايا المميزة|مظاهر القاعدة|المهنة واللغة|الحساب الرئيسي والحسابات البديلة|أوقات التوفر|Discord والتنبيهات المرتبطة|تفاصيل الحساب|الإبلاغ عن إجازة / غياب|تستخدم كلمة مرور مؤقتة. غيّرها في بيانات اللاعب ← تفاصيل الحساب.',
 id:'Skuad|Kupon dan Hadiah Premium|Skin Markas|Profesi dan Bahasa|Akun Utama dan Alternatif|Ketersediaan|Discord dan Peringatan Terkait|Detail Akun|Laporkan Liburan / Ketidakhadiran|Kamu memakai kata sandi sementara. Ubah di Detail Pemain → Detail Akun.',
 'zh-CN':'小队|优惠券与高级礼物|基地皮肤|职业与语言|主账号与小号|在线时间|Discord 及相关提醒|账号详情|报告休假 / 缺席|你正在使用临时密码。请前往玩家详情 → 账号详情修改。',
 'zh-TW':'小隊|優惠券與高級禮物|基地造型|職業與語言|主帳號與小號|上線時間|Discord 及相關提醒|帳號詳情|回報休假 / 缺席|你正在使用臨時密碼。請前往玩家詳情 → 帳號詳情修改。'
};
export const detailsCopy=Object.fromEntries(Object.entries(rows).map(([lang,row])=>[lang,Object.fromEntries(row.split('|').map((value,i)=>[keys[i],value]))]));
export const detailsText=(lang,key)=>(detailsCopy[lang]||detailsCopy.en)[key]||key;
export function paintDetailsCopy(root,lang){root.querySelectorAll('[data-details-copy]').forEach(node=>node.textContent=detailsText(lang,node.dataset.detailsCopy));}
