import {locale,t} from './intake-i18n.js?v=stacked-2';

const copy={pl:"Dostęp do gry i kontakty awaryjne|Kto może korzystać z Twojego konta?|Nie jestem pewien.|Tylko ja|Inne też, nazwiska nieznane|Wiem, kto jeszcze.|Gracze z dostępem|Kto ma twoje prywatne dane kontaktowe na wypadek nagłych wypadków?|Dla przywództwa. Wprowadź tylko nazwy gier, oddzielone przecinkami. Nigdy nie wprowadzaj danych kontaktowych lub haseł. Wcześniejsze wpisy są przechowywane.|Zapisz dostęp i kontakty|Nie można potwierdzić. Sprawdź swoje wpisy lub przeładuj.|Wczytaj ponownie|Zapisano",

 en:'Game access & emergency contacts|Who can use your game account?|Unsure|Only me|Others too, names unknown|I know who else|Players with access|Who has your private contact details for emergencies?|For leadership. Enter game names only, separated by commas. Never enter contact details or passwords. Earlier entries are kept.|Save access & contacts|Unable to confirm. Check your entries or reload.|Reload|Saved',
 fr:'Accès au jeu et contacts d’urgence|Qui peut utiliser votre compte de jeu ?|Je ne sais pas|Moi uniquement|D’autres, noms inconnus|Je connais les autres|Joueurs ayant accès|Qui a vos coordonnées en cas d’urgence ?|Pour les responsables. Pseudos séparés par des virgules uniquement. Ni coordonnées ni mots de passe. Historique conservé.|Enregistrer|Impossible de confirmer. Vérifiez ou rechargez.|Recharger|Enregistré',
 de:'Spielzugriff und Notfallkontakte|Wer kann dein Spielkonto nutzen?|Unsicher|Nur ich|Weitere, Namen unbekannt|Ich kenne die anderen|Spieler mit Zugriff|Wer hat für Notfälle deine privaten Kontaktdaten?|Für die Leitung. Nur Spielnamen mit Kommas trennen. Keine Kontaktdaten oder Passwörter. Frühere Einträge bleiben erhalten.|Speichern|Bestätigung fehlgeschlagen. Eingaben prüfen oder neu laden.|Neu laden|Gespeichert',
 pt:'Acesso ao jogo e contatos de emergência|Quem pode usar sua conta do jogo?|Não sei|Só eu|Outros, nomes desconhecidos|Sei quem mais|Jogadores com acesso|Quem tem seus dados de contato para emergências?|Para a liderança. Só nomes do jogo separados por vírgulas. Nunca inclua dados de contato ou senhas. O histórico é mantido.|Salvar|Falha na confirmação. Confira ou recarregue.|Recarregar|Salvo',
 es:'Acceso al juego y contactos de emergencia|¿Quién puede usar tu cuenta de juego?|No sé|Solo yo|Otros, nombres desconocidos|Sé quién más|Jugadores con acceso|¿Quién tiene tus datos de contacto para emergencias?|Para los líderes. Solo nombres de juego separados por comas. Sin datos de contacto ni contraseñas. Se conserva el historial.|Guardar|Error de confirmación. Revisa o recarga.|Recargar|Guardado',
 id:'Akses game dan kontak darurat|Siapa yang bisa memakai akun game Anda?|Tidak yakin|Hanya saya|Orang lain, nama tidak diketahui|Saya tahu siapa lagi|Pemain dengan akses|Siapa yang punya detail kontak pribadi Anda untuk keadaan darurat?|Untuk pemimpin. Hanya nama game dipisahkan koma. Jangan masukkan detail kontak atau kata sandi. Riwayat disimpan.|Simpan|Gagal mengonfirmasi. Periksa atau muat ulang.|Muat ulang|Tersimpan',
 vi:'Quyền truy cập và liên hệ khẩn cấp|Ai có thể dùng tài khoản trò chơi của bạn?|Không rõ|Chỉ tôi|Người khác, chưa rõ tên|Tôi biết những người khác|Người chơi có quyền truy cập|Ai có thông tin liên lạc riêng của bạn khi khẩn cấp?|Dành cho lãnh đạo. Chỉ nhập tên trong game, cách nhau bằng dấu phẩy. Không nhập thông tin liên hệ hoặc mật khẩu. Lịch sử được lưu.|Lưu|Không thể xác nhận. Kiểm tra hoặc tải lại.|Tải lại|Đã lưu',
 ko:'게임 계정 접근 및 비상 연락망|누가 게임 계정을 사용할 수 있나요?|모름|나만|다른 사람도 사용하나 이름은 모름|다른 사용자를 알고 있음|접근 가능한 플레이어|비상시 연락할 수 있는 내 개인 연락처를 누가 알고 있나요?|지도부용입니다. 게임 이름만 쉼표로 구분해 입력하세요. 연락처나 비밀번호는 입력하지 마세요. 이전 기록은 보존됩니다.|저장|확인 실패. 입력 내용을 확인하거나 다시 불러오세요.|다시 불러오기|저장됨',
 ar:'الوصول للعبة وجهات الطوارئ|من يمكنه استخدام حساب اللعبة؟|لا أعرف|أنا فقط|آخرون لا أعرف أسماءهم|أعرف من يستخدمه أيضًا|اللاعبون الذين لديهم وصول|من لديه بيانات اتصالك الخاصة للطوارئ؟|للقيادة. أسماء اللعبة فقط مفصولة بفواصل. لا تدخل بيانات الاتصال أو كلمات المرور. تُحفظ السجلات السابقة.|حفظ|تعذر التأكيد. تحقق أو أعد التحميل.|إعادة التحميل|تم الحفظ',
 'zh-CN':'游戏账号与紧急联系人|谁能使用你的游戏账号？|不确定|仅自己|还有其他人，姓名不详|知道其他使用者|有权限的玩家|谁有你的私人联系方式以便紧急联系？|供管理层查看。仅填写游戏昵称，用逗号分隔。请勿输入联系方式或密码。保留历史记录。|保存|无法确认，请检查或重新加载。|重新加载|已保存',
 'zh-TW':'遊戲帳號與緊急聯絡人|誰能使用你的遊戲帳號？|不確定|僅自己|還有其他人，姓名不詳|知道其他使用者|有權限的玩家|誰有你的私人聯絡方式以便緊急聯絡？|供管理層查看。僅填寫遊戲暱稱，用逗號分隔。請勿輸入聯絡方式或密碼。保留歷史紀錄。|儲存|無法確認，請檢查或重新載入。|重新載入|已儲存'
};

export function mountSupport(account,call){
 const panel=document.createElement('details');
 panel.id='member-support';
 panel.className='folio account-folio';
 panel.innerHTML=`<summary><span><strong></strong></span><span class="chevron" aria-hidden="true"></span></summary>
 <div class="folio-body"><p></p><form autocomplete="off" hidden>
 <label><span></span><select name="access"><option value="unknown"></option><option value="solo"></option><option value="shared"></option><option value="named"></option></select></label>
 <label hidden><span></span><input name="players" maxlength="300" dir="auto"></label>
 <label><span></span><input name="contacts" maxlength="300" dir="auto"></label>
 <button type="submit"></button></form>
 <div role="status"></div><button type="button" hidden></button></div>`;
 account.before(panel);
 const form=panel.querySelector('form'),{access,players,contacts}=form.elements;
 const reload=panel.querySelector('[type=button]'),save=form.querySelector('button');
 let revision=0,dirty=false,state='idle';
 function paint(){
  const words=(copy[locale()]||copy.en).split('|');
  panel.querySelectorAll('strong,label span,option,p,button').forEach((node,i)=>node.textContent=words[[0,8,1,2,3,4,5,6,7,9,11][i]]);
  panel.querySelector('[role=status]').textContent=({loading:t('connecting'),saving:t('saving'),failed:words[10],saved:words[12]})[state]||'';
  reload.hidden=state!=='failed';
  for(const control of form.elements)control.disabled=['saving','loading'].includes(state);
  save.disabled=save.disabled||!dirty;
 }
 function toggleNames(){
  contacts.required=access.value==='unknown';
  players.required=access.value==='named';
  players.parentElement.hidden=!players.required;
 }
 async function sync(write){
  if(['loading','saving'].includes(state))return;
  state=write?'saving':'loading';paint();
  try{
   const {record}=write?await call('member-support-save',{revision,access:access.value,players:players.required?players.value.trim():'',contacts:contacts.value.trim()}):await call('member-support-get');
   if(record!==null&&!Number.isSafeInteger(record?.revision)||write&&!record)throw Error();
   revision=record?.revision||0;
   access.value=record?.access||'unknown';
   players.value=record?.players||'';
   contacts.value=record?.contacts||'';
   toggleNames();dirty=false;form.hidden=false;state=write?'saved':'ready';
  }catch(e){
   if([401,403].includes(e.status)){form.reset();form.hidden=true;dirty=false;}
   state='failed';
  }
  paint();
 }
 panel.ontoggle=()=>{if(panel.open&&state==='idle')sync(false)};
 reload.onclick=()=>{if(!dirty||confirm(t('leave')))sync(false)};
 form.oninput=()=>{dirty=true;if(state==='saved')state='ready';toggleNames();paint()};
 form.onsubmit=e=>{e.preventDefault();if(dirty)sync(true)};
 paint();
 return {paint,get dirty(){return dirty}};
}
