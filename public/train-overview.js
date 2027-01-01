import {posterLabels,leadershipLabel} from './night-express.mjs?v=leadership-1';
// Short headings for the weekly plan. Eligibility and exclusions are supplied
// by the same translated member guide as the policy text and search.
const copy={pl:"Jak przyznaje się pociągi|Hover, stuknij lub skoncentruj komórkę na szczegółach.|Pociąg z nagrodami|Rotacja sojuszu|Wydajność VS|Najlepsze darowizny|Rolka kośćmi|Golden Hammer|Kolejka członków|Uznaje pomocne sugestie i wkład w morale sojuszu.|Czas serwera",

 en:'How trains are awarded|Hover, tap or focus a cell for details.|Awards train|Alliance rotation|VS performance|Top donations|Dice roll|Golden Hammer|Member queue|Recognizes helpful suggestions and contributions to alliance morale.|Server time',
 fr:'Attribution des trains|Survolez, touchez ou sélectionnez une case pour en savoir plus.|Train des récompenses|Rotation de l’alliance|Performance VS|Meilleurs dons|Lancer de dés|Marteau d’or|File des membres|Récompense les suggestions utiles et les efforts pour le moral de l’alliance.|Heure du serveur',
 es:'Cómo se asignan los trenes|Pasa el cursor, toca o selecciona una casilla para ver los detalles.|Tren de premios|Rotación de la alianza|Rendimiento en VS|Mayor donación|Tirada de dados|Martillo de Oro|Cola de miembros|Reconoce las sugerencias útiles y a quienes animan a la alianza.|Hora del servidor',
 pt:'Como os trens são atribuídos|Passe o cursor, toque ou selecione uma célula para ver os detalhes.|Trem de prêmios|Rodízio da aliança|Desempenho no VS|Maior doação|Rolagem de dados|Martelo de Ouro|Fila de membros|Reconhece sugestões úteis e contribuições para o ânimo da aliança.|Hora do servidor',
 de:'So werden die Züge vergeben|Für Details ein Feld antippen, fokussieren oder mit der Maus darüberfahren.|Prämienzug|Allianzrotation|VS-Leistung|Höchste Spenden|Würfelwurf|Goldener Hammer|Mitgliederliste|Würdigt hilfreiche Vorschläge und Beiträge zur guten Stimmung in der Allianz.|Serverzeit',
 id:'Cara menentukan masinis|Arahkan kursor, ketuk, atau pilih sel untuk melihat detail.|Kereta penghargaan|Rotasi aliansi|Performa VS|Donasi tertinggi|Lempar dadu|Palu Emas|Antrean anggota|Menghargai saran bermanfaat dan upaya menjaga semangat aliansi.|Waktu server',
 vi:'Cách trao lượt lái tàu|Di chuột, chạm hoặc chọn một ô để xem chi tiết.|Tàu phần thưởng|Luân phiên liên minh|Thành tích VS|Quyên góp cao nhất|Tung xúc xắc|Búa Vàng|Hàng đợi thành viên|Ghi nhận đề xuất hữu ích và đóng góp giúp nâng cao tinh thần liên minh.|Giờ máy chủ',
 ko:'열차 배정 방식|셀에 마우스를 올리거나 탭하거나 키보드로 선택하면 자세한 규칙이 표시됩니다.|보상 열차|연맹 순환 열차|VS 성적|최고 기부|주사위 굴리기|황금 망치|멤버 순번|유익한 제안과 연맹의 사기를 높인 공로를 인정합니다.|서버 시간',
 ar:'كيف تُمنح القطارات|مرّر المؤشر فوق الخانة أو انقر عليها أو حدّدها بلوحة المفاتيح لعرض التفاصيل.|قطار الجوائز|تناوب التحالف|أداء VS|أعلى التبرعات|رمي النرد|المطرقة الذهبية|دور الأعضاء|تقديرًا للاقتراحات المفيدة والمساهمات في رفع معنويات التحالف.|وقت الخادم',
 'zh-CN':'列车长分配方式|将鼠标悬停在单元格上，轻触或用键盘选中即可查看详情。|奖励列车|联盟轮值列车|VS 表现|捐献第一名|掷骰子|金锤奖|成员排队轮值|表彰提出实用建议或鼓舞联盟士气的成员。|服务器时间',
 'zh-TW':'列車長分配方式|將滑鼠移到儲存格上、輕觸或用鍵盤選取即可查看詳情。|獎勵列車|聯盟輪值列車|VS 表現|捐獻第一名|擲骰子|金錘獎|成員排隊輪值|表揚提出實用建議或鼓舞聯盟士氣的成員。|伺服器時間'
};
const examples={pl:"Przykłady obejmują najlepsze 100 Meteoryt wykończenie, silny Pustynia lub Canyon Storm wydajność, wyjątkowe darowizny, lub spełnienia każdego celu Save Tygodnia VS podczas konserwacji zasobów. Nikt nie gwarantuje pociągu.",

 en:'Examples include a top 100 Meteorite finish, a strong Desert or Canyon Storm performance, exceptional donations, or meeting every Save Week VS target while conserving resources. None guarantees a train.',
 fr:'Exemples possibles : finir dans le top 100 de Météorite, briller en Tempête du désert ou du canyon, faire des dons exceptionnels ou atteindre chaque objectif VS en économisant les ressources pendant la semaine d’économie. Aucun résultat ne garantit le train.',
 es:'Por ejemplo, quedar entre los 100 primeros de Meteorito, destacar en Tormenta del Desierto o del Cañón, hacer donaciones excepcionales o cumplir cada objetivo VS ahorrando recursos en la semana de ahorro. Nada de esto garantiza el tren.',
 pt:'Exemplos incluem ficar entre os 100 melhores no Meteorito, se destacar na Tempestade do Deserto ou do Cânion, fazer doações excepcionais ou cumprir todas as metas VS poupando recursos na semana de economia. Nada disso garante o trem.',
 de:'Beispiele sind ein Platz unter den besten 100 beim Meteoriten, starke Leistungen im Wüsten- oder Canyonsturm, außergewöhnliche Spenden oder alle VS-Ziele mit sparsamem Ressourceneinsatz in der Sparwoche. Das garantiert keinen Zug.',
 id:'Contohnya masuk 100 besar Meteorit, tampil menonjol di Badai Gurun atau Badai Ngarai, memberi donasi luar biasa, atau memenuhi semua target VS sambil menghemat sumber daya pada pekan hemat. Tidak ada yang otomatis mendapat kereta.',
 vi:'Ví dụ như lọt vào top 100 Thiên thạch, thi đấu tốt ở Bão Sa Mạc hoặc Bão Hẻm Núi, quyên góp vượt trội hoặc đạt mọi mục tiêu VS mà vẫn tiết kiệm tài nguyên trong tuần tích trữ. Không có thành tích nào bảo đảm được lái tàu.',
 ko:'운석 이벤트 100위 이내 달성, 사막 또는 협곡 폭풍에서의 활약, 뛰어난 기부 실적, 절약 주간에 자원을 아끼며 모든 VS 목표를 달성한 경우 등이 해당됩니다. 자동으로 열차를 받는 것은 아닙니다.',
 ar:'من الأمثلة دخول قائمة أفضل 100 في فعالية النيزك، أو التميز في عاصفة الصحراء أو الوادي، أو تقديم تبرعات استثنائية، أو تحقيق كل أهداف VS مع توفير الموارد في أسبوع الادخار. لا تضمن هذه الإنجازات الحصول على القطار.',
 'zh-CN':'例如陨石活动进入前 100 名、在沙漠风暴或峡谷风暴中表现出色、捐献突出，或在储备周节省资源并每天达成 VS 目标。这些表现并不保证获得列车。',
 'zh-TW':'例如隕石活動進入前 100 名、在沙漠風暴或峽谷風暴中表現出色、捐獻突出，或在儲備週節省資源並每天達成 VS 目標。這些表現並不保證獲得列車。'
};
const clean=line=>line.replace(/^- /,'').replaceAll('**','').trim();
export function overviewPlan(sections,lang){
 const c=(copy[lang]||copy.en).split('|'),standout=posterLabels(lang)[5];
 const bullets=i=>sections[i]?.lines.filter(l=>l.startsWith('- ')).map(clean)||[];
 const days=sections[1]?.lines.filter(l=>l.startsWith('|')).map(l=>l.split('|').slice(1,3).map(clean))||[];
 const vs=bullets(2),eligibility=bullets(3),queue=bullets(4);
 // Fall back to the complete published text if a new guide changes structure.
 if(days.length!==7||days.some(d=>d.length!==2)||![3,4,6].includes(vs.length)||![3,4,5].includes(eligibility.length)||![8,9,11,12].includes(queue.length))return null;
 // Strategy-specific queue rules sit between four fixed opening and closing bullets.
 const awards=[c[4],c[5],standout,c[6],standout,leadershipLabel(lang),leadershipLabel(lang)];
 return {c,rows:days.map(([day,rule],i)=>({
  day,awards:awards[i],rotation:i?c[8]:c[7],
  awardRules:[...(i===0?vs:[i===6?days[5][1]:rule]),...([2,4].includes(i)?[examples[lang]||examples.en]:[]),...eligibility.slice(0,-1)],
  rotationRules:i?[queue[2],queue.at(-4),...queue.slice(4,-4),eligibility.at(-1)]:[c[9],queue[0],queue[1],queue[2],eligibility.at(-1)]
 }))};
}
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
export function showOverview(root,plan,dayLabel){
 root.hidden=!plan;root.replaceChildren();
 if(!plan)return;
 const {rows,c}=plan;
 const title=el('h3',c[0]),hint=el('p',c[1]),wrap=el('div'),table=el('table'),detail=el('aside');
 title.id='rail-overview-title';table.setAttribute('aria-labelledby',title.id);
 wrap.className='overview-body';detail.id='rail-note';detail.setAttribute('aria-live','polite');
 const head=table.createTHead().insertRow(),body=table.createTBody();
 for(const [name,time] of [[dayLabel,c[10]],[c[2],'00:00'],[c[3],'06:00']]){
  const th=el('th',name);th.scope='col';th.append(el('small',time));head.append(th);
 }
 let current;
 rows.forEach((row,i)=>{
  const tr=body.insertRow(),day=el('th',row.day);
  day.scope='row';tr.append(day);
  for(const rotation of [false,true]){
   const b=el('button',rotation?row.rotation:row.awards);
   b.type='button';b.setAttribute('aria-controls','rail-note');b.setAttribute('aria-pressed','false');
   if(!i&&rotation)b.className='golden-hammer';
   tr.insertCell().append(b);
   const show=()=>{
    if(current===b)return;
    current?.setAttribute('aria-pressed','false');current=b;b.setAttribute('aria-pressed','true');
    const list=el('ul');
    for(const rule of rotation?row.rotationRules:row.awardRules)list.append(el('li',rule));
    detail.replaceChildren(el('small',row.day+' · '+(rotation?'06:00':'00:00')),el('h4',b.textContent),list);
   };
   b.onpointermove=e=>{if(e.pointerType==='mouse')show();};
   b.onfocus=show;b.onclick=()=>{show();if(matchMedia('(max-width: 840px)').matches)detail.scrollIntoView({block:'nearest'});};
   if(!i&&rotation)show();
  }
 });
 wrap.append(table,detail);root.append(title,hint,wrap);
}
