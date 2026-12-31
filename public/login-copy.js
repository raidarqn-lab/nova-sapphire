// The existing Passport dictionary provides sign-in labels, messages and reset guidance.
const controls = {pl:["Potrzebujesz pomocy przy logowaniu?", "Pokaż hasło", "Ukryj hasło"],

 en:['Need help signing in?', 'Show password', 'Hide password'],
 ar:['هل تحتاج إلى مساعدة في تسجيل الدخول؟', 'إظهار كلمة المرور', 'إخفاء كلمة المرور'],
 fr:['Besoin d’aide pour vous connecter ?', 'Afficher le mot de passe', 'Masquer le mot de passe'],
 de:['Hilfe bei der Anmeldung?', 'Passwort anzeigen', 'Passwort ausblenden'],
 es:['¿Necesitas ayuda para iniciar sesión?', 'Mostrar contraseña', 'Ocultar contraseña'],
 pt:['Precisa de ajuda para entrar?', 'Mostrar senha', 'Ocultar senha'],
 ko:['로그인에 도움이 필요하신가요?', '비밀번호 표시', '비밀번호 숨기기'],
 id:['Perlu bantuan untuk masuk?', 'Tampilkan kata sandi', 'Sembunyikan kata sandi'],
 'zh-CN':['登录遇到问题？', '显示密码', '隐藏密码'],
 'zh-TW':['登入遇到問題？', '顯示密碼', '隱藏密碼'],
 vi:['Bạn cần trợ giúp đăng nhập?', 'Hiện mật khẩu', 'Ẩn mật khẩu']
};

export function loginControls(language) {
 const [help, show, hide] = controls[language] ?? controls.en;
 return {help, show, hide};
}
