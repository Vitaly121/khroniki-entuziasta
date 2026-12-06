/* Этап 27. «Дно» — комната ядра Клуба энтузиастов. Попасть можно только через Вавилонскую библиотеку:
   адрес зала — на обороте упаковки таблеток в музее, подсказки — в ленте Zerg и в протоколе среды 9 февраля; книга появляется после минуты тишины.
   Открытие хранится в браузере (cv2_dno). Тексты — художественное предложение ИИ по документу «Клуб энтузиастов как тайная организация». */
window.ClubDno=(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const open=()=>{try{return localStorage.getItem("cv2_dno")==="1"}catch(e){return false}};
const CORE=[["Zerg","научная рамка, требование проверки","Одно проверяемое утверждение"],["Anton","исполнение и вопрос о согласии","Кто давал согласие?"],["«Mosaic»","деньги и лозунг скорости","Медленно"],["«Shield»","устройство без центра, защита","Сбудется у кого?"],
 ["«Лектор»","язык для новичков","Можно я перескажу?"],["«Инженер»","дежурства, расписание приливов","У меня вопрос скучный"],["«Omega»","дальний горизонт","Вы спорите о годе"],["«Wave»","правила и протокол","Внесите в протокол"]];
const PROT=[["21:00","На связи 9. Камер включено: 0. Копий среди голосов: не установлено."],["21:02","Вопрос недели: что осталось человеку? Ответили одной строкой шестеро. Трое ответили «тишина»."],
 ["21:10","Zerg: проверяемых утверждений сегодня два. Первое — в его ленте. Второе я не произношу. Срок не наступил."],["21:12","Zerg (второй голос): подтверждаю. Мы проверяли."],
 ["21:15","«Omega»: вы спорите о годе. Я бы спорил о том, кто будет считать годы."],["21:19","Anton: кто давал согласие на «после»? Ответа нет. Вопрос внесён в протокол в девятый раз."],
 ["21:24","«Mosaic»: медленно. «Shield»: сбудется у кого? Спор не закончен, закрыт по времени."],["21:30","«Инженер»: у меня вопрос скучный. Кто сегодня дежурит в библиотеке? Дежурит гость. Гость молчит."],
 ["21:31","«Wave»: внесите в протокол: принести можно только своё. Гость принёс молчание."],["21:40","Решение: дно не обсуждать на берегу. Молчали все. Молчание засчитано."],["","До среды."]];
function css(){if(document.getElementById("dnoCss"))return;const s=document.createElement("style");s.id="dnoCss";s.textContent=`
.dno{background:#1E1812;color:#EADCC0;border-radius:6px;padding:clamp(18px,4vw,36px);margin:0 0 24px;font-family:Literata,Georgia,serif}
.dno h2{font-size:clamp(28px,5vw,44px);margin:6px 0 10px;letter-spacing:-.02em;color:#F4E8CE}.dno .ey{font-family:var(--f-mono,monospace);font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:#B8A57E}
.dno p{font-size:16px;line-height:1.6;max-width:62ch}.dno table{width:100%;border-collapse:collapse;margin:14px 0 20px;font-size:14.5px}.dno td,.dno th{padding:7px 8px;border-bottom:1px solid #3A3024;text-align:left;vertical-align:top}.dno th{font-family:var(--f-mono,monospace);font-size:11px;color:#B8A57E;font-weight:400;letter-spacing:.06em;text-transform:uppercase}
.dno td i{font-style:normal;color:#F4E8CE}.dno ol{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}.dno li{display:grid;grid-template-columns:56px 1fr;gap:10px;font-size:15px;line-height:1.5}.dno li span{font-family:var(--f-mono,monospace);font-size:12px;color:#B8A57E;padding-top:2px}
.dno .hint3{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));margin:16px 0}.dno .hint3 div{border:1px solid #3A3024;padding:12px 14px;border-radius:4px;font-size:14.5px;line-height:1.5}
.dno button{min-height:40px;padding:8px 14px;border-radius:4px;border:1px solid #EADCC0;background:#EADCC0;color:#1E1812;font:inherit;font-size:14px;cursor:pointer}`;document.head.appendChild(s)}
function show(){const app=window.__APP;if(!app)return;css();app.clearView();app.setNav("club");
  if(!open()){app.view.innerHTML=`<div class="dno"><div class="ey">Клуб энтузиастов</div><h2>Дверь закрыта</h2><p>На дно не приходят по ссылке. Сюда спускаются — из библиотеки, где все книги случайны, кроме одной.</p>
    <div class="hint3"><div>Проверяемое утверждение лежит в ленте того, кто ушёл из банка в декабре. Прочитайте комментарии.</div><div>Дежурный по средам задаёт скучные вопросы. Протоколы открыты всем.</div><div>Оборот упаковки читается не как номер.</div></div>
    <button type="button" data-go="museum">В музей</button></div>`;return}
  app.view.innerHTML=`<div class="dno"><div class="ey">Клуб энтузиастов · ниже берега, воды и глубины</div><h2>Дно</h2>
    <p>Здесь не считают капли и не спрашивают, кто ты снаружи. Отсюда видно, как идёт лестница проектов: «Океан», подмена, «Легион», «Благая весть». Сверху она выглядит как развитие. Отсюда — как спуск.</p>
    <table><thead><tr><th>Имя в клубе</th><th>Что даёт</th><th>По чему узнают</th></tr></thead><tbody>${CORE.map(r=>`<tr><td><i>${esc(r[0])}</i></td><td>${esc(r[1])}</td><td>«${esc(r[2])}»</td></tr>`).join("")}</tbody></table>
    <div class="ey">Протокол дна · среда, 24 мая 2028</div><ol>${PROT.map(([t,x])=>`<li><span>${esc(t)}</span>${esc(x)}</li>`).join("")}</ol>
    <p style="margin-top:20px">Вы прошли три загадки, и ответом на каждую было действие: поверили комментарию, прочитали протокол, промолчали. По правилам клуба это и есть вступление. Имени вам не дадут — его даёт тот, кто первым над вами посмеётся.</p>
    ${window.Twins?(()=>{const D=Twins.P.filter(p=>p.del);return D.length?`<div class="ey" style="margin-top:24px">Удалённые посты · хранятся здесь</div><ol>${D.map(p=>`<li><span>${esc(p.d.replace(/ 20\d\d$/,""))}</span>${esc((Twins.ACC[p.a]||{}).name||"")}: ${esc(p.t)}</li>`).join("")}</ol>`:""})():""}
    <button type="button" data-go="club">Наверх, в клуб</button></div>`}
return {show,open};
})();
