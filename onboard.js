/* Этап 24. Обучение новичка: короткий показ «Как собрать своё пространство».
   Семь прощёлкиваемых слайдов с анимированными сценами; кнопка «смотреть подряд» листает их сама, как ролик.
   Показывается один раз после регистрации (и тем, кто зарегистрировался в последние 14 дней и ещё не видел),
   дальше — по кнопке «Как это работает» в «Моих пространствах», в клубе и в подвале сайта. */
window.Onboard=(function(){
"use strict";
const KEY="cv2_onb_",NEW="cv2_onb_new",DUR=7000;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- сцены ---------- */
const S={
lift:`<svg viewBox="0 0 320 200" class="ob-svg" aria-hidden="true">
  <rect x="118" y="10" width="84" height="180" rx="3" class="ob-ln"/>
  ${["551","43","17","−1"].map((f,i)=>`<g><line x1="118" x2="202" y1="${30+i*44}" y2="${30+i*44}" class="ob-ln ob-dash"/><text x="96" y="${36+i*44}" class="ob-tx" text-anchor="end">${f}</text><rect x="214" y="${22+i*44}" width="${[58,64,72,82][i]}" height="16" rx="2" class="ob-chip"/><text x="220" y="${34+i*44}" class="ob-tx ob-sm">${["Верстак","Голоса","Квартиры","Неотвечен."][i]}</text></g>`).join("")}
  <g class="ob-cab"><rect x="132" y="36" width="56" height="30" rx="3" class="ob-fill"/><circle cx="160" cy="51" r="5" class="ob-dot"/></g>
</svg>`,
name:`<svg viewBox="0 0 320 200" class="ob-svg" aria-hidden="true">
  <rect x="30" y="18" width="260" height="164" rx="4" class="ob-card"/>
  <text x="46" y="42" class="ob-tx ob-sm ob-mu">1. НАЗВАНИЕ</text>
  ${["551","43","17","−1"].map((f,i)=>`<g><rect x="${46+i*58}" y="54" width="50" height="24" rx="12" class="ob-ln ob-pill ${i===2?"ob-pick":""}"/><text x="${71+i*58}" y="70" class="ob-tx ob-sm" text-anchor="middle">${f}</text></g>`).join("")}
  <text x="46" y="104" class="ob-tx ob-sm ob-mu">Название</text>
  <rect x="46" y="110" width="228" height="28" rx="3" class="ob-ln"/>
  <clipPath id="obTy"><rect x="52" y="112" height="24" class="ob-type"/></clipPath>
  <text x="54" y="129" class="ob-tx" clip-path="url(#obTy)">Комната с зелёным сундуком</text>
  <rect x="46" y="150" width="96" height="22" rx="3" class="ob-fill ob-btnp"/><text x="94" y="165" class="ob-tx ob-sm ob-inv" text-anchor="middle">Дальше →</text>
</svg>`,
room:`<svg viewBox="0 0 320 200" class="ob-svg" aria-hidden="true">
  <g class="ob-roomg">
   <polygon points="160,30 270,80 270,160 160,110" class="ob-wallR"/>
   <polygon points="160,30 50,80 50,160 160,110" class="ob-wallL"/>
   <polygon points="50,160 160,110 270,160 160,195" class="ob-floor"/>
   <polygon points="160,30 270,80 270,160 160,110" class="ob-ln" fill="none"/><polygon points="160,30 50,80 50,160 160,110" class="ob-ln" fill="none"/>
  </g>
  <g class="ob-tags"><text x="8" y="22" class="ob-tx ob-sm ob-mu">размер</text><text x="8" y="38" class="ob-tx ob-sm"><tspan class="ob-s1">S 6×6</tspan> · <tspan class="ob-s2">M 9×7</tspan> · <tspan class="ob-s3">L 12×9</tspan></text>
   <text x="232" y="22" class="ob-tx ob-sm ob-mu">стены</text><g><rect x="232" y="30" width="14" height="14" rx="2" class="ob-sw1"/><rect x="250" y="30" width="14" height="14" rx="2" class="ob-sw2"/><rect x="268" y="30" width="14" height="14" rx="2" class="ob-sw3"/><rect x="286" y="30" width="14" height="14" rx="2" class="ob-ln" fill="none"/><text x="293" y="41" class="ob-tx ob-sm" text-anchor="middle">+</text></g></g>
</svg>`,
items:`<svg viewBox="0 0 320 200" class="ob-svg" aria-hidden="true">
  <polygon points="40,20 280,20 280,140 40,140" class="ob-wallL"/><polygon points="40,140 280,140 300,192 20,192" class="ob-floor"/>
  <g class="ob-it ob-i1"><rect x="64" y="44" width="54" height="40" class="ob-frame"/><rect x="70" y="50" width="42" height="28" class="ob-pic1"/></g>
  <g class="ob-it ob-i2"><rect x="200" y="38" width="44" height="56" class="ob-frame"/><rect x="206" y="44" width="32" height="44" class="ob-pic2"/></g>
  <g class="ob-it ob-i3"><rect x="140" y="128" width="40" height="40" class="ob-ped"/><rect x="146" y="104" width="28" height="22" rx="2" class="ob-chest"/><rect x="146" y="112" width="28" height="3" class="ob-fill"/></g>
  <g class="ob-cnt"><rect x="226" y="150" width="72" height="22" rx="11" class="ob-card"/><text x="262" y="165" class="ob-tx ob-sm" text-anchor="middle"><tspan class="ob-c1">1</tspan><tspan class="ob-c2">2</tspan><tspan class="ob-c3">3</tspan> из 24</text></g>
  <text x="64" y="102" class="ob-tx ob-sm ob-mu ob-it ob-i1">на стене</text><text x="134" y="182" class="ob-tx ob-sm ob-mu ob-it ob-i3">на постаменте</text>
</svg>`,
review:`<svg viewBox="0 0 320 200" class="ob-svg" aria-hidden="true">
  <rect x="44" y="30" width="232" height="140" rx="4" class="ob-card"/>
  <rect x="62" y="48" width="70" height="54" class="ob-pic1"/>
  <text x="144" y="62" class="ob-tx">Комната</text><text x="144" y="80" class="ob-tx ob-sm ob-mu">этаж 17 · 3 предмета</text>
  <g class="ob-st1"><rect x="62" y="120" width="104" height="26" rx="13" class="ob-pend"/><text x="114" y="137" class="ob-tx ob-sm" text-anchor="middle">на проверке</text></g>
  <g class="ob-st2"><rect x="62" y="120" width="112" height="26" rx="13" class="ob-ok"/><text x="118" y="137" class="ob-tx ob-sm ob-inv" text-anchor="middle">опубликовано ✓</text></g>
  <g class="ob-eye"><circle cx="242" cy="133" r="16" class="ob-ln" fill="none"/><circle cx="242" cy="133" r="6" class="ob-dot"/></g>
</svg>`,
walk:`<svg viewBox="0 0 320 200" class="ob-svg" aria-hidden="true">
  <rect x="20" y="86" width="280" height="34" class="ob-floor"/>
  ${[0,1,2,3,4].map(i=>`<rect x="${30+i*50}" y="40" width="40" height="46" class="ob-ln ob-door${i===3?" ob-mine":""}"/><rect x="${30+i*50}" y="120" width="40" height="46" class="ob-ln ob-door"/>`).join("")}
  <text x="200" y="34" class="ob-tx ob-sm ob-st" text-anchor="middle">ваша дверь</text>
  <rect x="2" y="88" width="16" height="30" class="ob-fill"/><text x="2" y="80" class="ob-tx ob-sm ob-mu">лифт</text>
  <circle cx="24" cy="103" r="6" class="ob-dot ob-me"/>
  <g class="ob-keys">${[["W",292,22],["A",272,42],["S",292,42],["D",312,42]].map(([k,x,y])=>`<rect x="${x-9}" y="${y-16}" width="18" height="16" rx="2" class="ob-key"/><text x="${x}" y="${y-4}" class="ob-tx ob-sm" text-anchor="middle">${k}</text>`).join("")}</g>
</svg>`,
done:`<svg viewBox="0 0 320 200" class="ob-svg" aria-hidden="true">
  <polygon points="160,24 262,72 262,150 160,102" class="ob-wallR"/><polygon points="160,24 58,72 58,150 160,102" class="ob-wallL"/><polygon points="58,150 160,102 262,150 160,192" class="ob-floor"/>
  <rect x="86" y="80" width="34" height="26" class="ob-frame" transform="skewY(-25) translate(0,58)"/>
  <rect x="190" y="70" width="30" height="34" class="ob-frame" transform="skewY(25) translate(0,-86)"/>
  <rect x="148" y="128" width="24" height="26" class="ob-ped"/><rect x="152" y="114" width="16" height="13" class="ob-chest"/>
  <circle cx="200" cy="150" r="7" class="ob-dot ob-bob"/>
</svg>`};

/* ---------- слайды ---------- */
const SL=[
 {sc:"lift",k:"Своё пространство",h:"Ваш музей — комната на одном из этажей",p:"На этажах 551, 43, 17 и −1 у каждого посетителя может быть до трёх своих комнат. В них ваши вещи, картинки и истории — рядом с музеем книги. Это займёт около минуты."},
 {sc:"name",k:"Шаг 1 · Название",h:"Выберите этаж и назовите комнату",p:"«Мои пространства» → этаж → «Добавить своё пространство». Дальше — название до 60 знаков и пара строк о том, что здесь собрано."},
 {sc:"room",k:"Шаг 2 · Комната",h:"Задайте размер, форму и стены",p:"Маленькая, средняя или большая; комната или вытянутая галерея; высота потолка. Стены, пол и потолок — цветом или своим изображением, все стены одним или каждую отдельно. В редакторе сразу видно, что выходит."},
 {sc:"items",k:"Шаг 3 · Предметы",h:"Добавьте до 24 вещей",p:"У каждой — название, описание и, если хотите, картинка (JPEG, PNG или WebP до 2 МБ). Картина повиснет на стене, вещь встанет на постамент. Стрелками ↑↓ меняется порядок — так их и обойдут посетители."},
 {sc:"review",k:"Проверка",h:"Сначала комнату видит автор сайта",p:"Сохранённое пространство уходит на проверку. После одобрения его видят все; любое изменение снова отправляет его на проверку. Сами вы можете войти в свою комнату сразу — кнопкой «Посмотреть». Загружайте только свои снимки, без чужих лиц и личных данных."},
 {sc:"walk",k:"Пройти",h:"Найдите свою дверь",p:"Лифт (клавиша L) везёт на этаж; там коридор с дверями — за каждой чья-то комната. W A S D — идти, Shift — бежать, E — карточка вещи, T — взять в руку, C — сесть, F — на весь экран."},
 {sc:"done",k:"Готово",h:"Соберите свой первый зал",p:"Начните с трёх-пяти вещей — комнату всегда можно дополнить. Этот показ можно открыть снова: «Как это работает» в «Моих пространствах» и внизу страницы.",end:true}];

function css(){if(document.getElementById("obCss"))return;const s=document.createElement("style");s.id="obCss";s.textContent=`
.ob-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(10,10,10,.62);display:grid;place-items:center;padding:16px;font-family:var(--f-ui,system-ui,sans-serif)}
.ob-box{width:min(720px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--sheet,#fff);color:var(--ink,#1A1A1A);border:1px solid var(--line,#D9D9D4);border-radius:4px;box-shadow:0 30px 80px -30px rgba(0,0,0,.6);display:grid;grid-template-rows:auto 1fr auto}
.ob-top{display:flex;align-items:center;gap:10px;padding:10px 12px 0 16px}.ob-bars{display:flex;gap:4px;flex:1}
.ob-bars button{flex:1;height:14px;border:0;padding:5px 0;background:none;cursor:pointer}
.ob-bars i{display:block;height:3px;border-radius:2px;background:var(--line,#D9D9D4);overflow:hidden}
.ob-bars i b{display:block;height:100%;width:0;background:var(--stamp,#E03A1E)}
.ob-bars .on i b{animation:obBar var(--obd,7s) linear forwards}.ob-bars .done i b{width:100%}
.ob-box.paused .ob-bars .on i b{animation-play-state:paused}.ob-box:not(.playing) .ob-bars .on i b{animation:none;width:100%}
@keyframes obBar{to{width:100%}}
.ob-main{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:18px;padding:14px 20px 8px;align-items:center}
.ob-stage{background:var(--paper,#FAFAF7);border:1px solid var(--line,#D9D9D4);border-radius:3px;aspect-ratio:16/10;display:grid;place-items:center;overflow:hidden}
.ob-svg{width:100%;height:100%;display:block}
.ob-txt .ob-k{font-family:var(--f-mono,monospace);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--stamp,#E03A1E)}
.ob-txt h2{margin:6px 0 10px;font-size:clamp(20px,3vw,26px);line-height:1.15;font-weight:600;letter-spacing:-.02em}
.ob-txt p{margin:0;font-size:15px;line-height:1.5;color:var(--ink,#1A1A1A)}
.ob-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 20px 16px;border-top:1px solid var(--line,#D9D9D4)}
.ob-foot .sp{flex:1}
.ob-b{min-height:40px;min-width:40px;padding:8px 14px;border:1px solid var(--ink,#1A1A1A);background:var(--ink,#1A1A1A);color:var(--paper,#FAFAF7);border-radius:4px;font:inherit;font-size:14px;cursor:pointer}
.ob-b.gh{background:transparent;color:var(--ink,#1A1A1A);border-color:var(--line,#D9D9D4)}.ob-b.st{background:var(--stamp,#E03A1E);border-color:var(--stamp,#E03A1E);color:#fff}
.ob-b:focus-visible,.ob-bars button:focus-visible{outline:2px solid var(--stamp,#E03A1E);outline-offset:2px}
.ob-n{font-family:var(--f-mono,monospace);font-size:12px;color:var(--muted,#6B6B66)}
.ob-skip{min-height:34px;padding:5px 10px;font-size:13px;white-space:nowrap}
/* сцены */
.ob-ln{fill:none;stroke:var(--ink,#1A1A1A);stroke-width:1.4}.ob-dash{stroke-dasharray:3 4;opacity:.45}
.ob-tx{fill:var(--ink,#1A1A1A);font:500 12px var(--f-ui,sans-serif)}.ob-sm{font-size:10.5px}.ob-mu{fill:var(--muted,#6B6B66)}.ob-inv{fill:#fff}.ob-st{fill:var(--stamp,#E03A1E)}
.ob-fill{fill:var(--ink,#1A1A1A)}.ob-dot{fill:var(--stamp,#E03A1E)}.ob-chip{fill:none;stroke:var(--line,#D9D9D4)}
.ob-card{fill:var(--sheet,#fff);stroke:var(--line,#D9D9D4)}.ob-pill{rx:12}.ob-pick{fill:var(--stamp,#E03A1E);stroke:var(--stamp,#E03A1E);fill-opacity:.14}
.ob-wallL{fill:#D8CDB8}.ob-wallR{fill:#C9BCA3}.ob-floor{fill:#9C8466}
.ob-frame{fill:#3A2E22}.ob-pic1{fill:#6F8F7A}.ob-pic2{fill:#B5633E}.ob-ped{fill:#ECE7DD;stroke:#8C8170}.ob-chest{fill:#3F6B4E}
.ob-pend{fill:#F3E3B5;stroke:#C9A646}.ob-ok{fill:#2F7A4B}.ob-key{fill:var(--sheet,#fff);stroke:var(--ink,#1A1A1A)}
.ob-sw1{fill:#D8CDB8}.ob-sw2{fill:#9DB3C2}.ob-sw3{fill:#C99A8A}
.ob-door{fill:var(--sheet,#fff)}.ob-mine{stroke:var(--stamp,#E03A1E);stroke-width:2.2}
.ob-anim .ob-cab{animation:obLift 5.2s ease-in-out infinite}
@keyframes obLift{0%,12%{transform:translateY(0)}30%,42%{transform:translateY(88px)}60%,72%{transform:translateY(132px)}90%,100%{transform:translateY(0)}}
.ob-anim .ob-pick{animation:obPick 1s .3s both}@keyframes obPick{from{fill-opacity:0}to{fill-opacity:.14}}
.ob-type{width:0}.ob-anim .ob-type{animation:obType 2.6s .9s steps(26,end) forwards}@keyframes obType{to{width:220px}}
.ob-anim .ob-btnp{animation:obPulse 1.2s 3.8s 2}@keyframes obPulse{50%{fill:var(--stamp,#E03A1E)}}
.ob-roomg{transform-origin:160px 120px}.ob-anim .ob-roomg{animation:obSize 6s ease-in-out infinite}
@keyframes obSize{0%,20%{transform:scale(.72)}35%,55%{transform:scale(.88)}70%,100%{transform:scale(1)}}
.ob-anim .ob-wallL{animation:obWall 6s steps(1) infinite}.ob-anim .ob-wallR{animation:obWallR 6s steps(1) infinite}
@keyframes obWall{0%{fill:#D8CDB8}33%{fill:#9DB3C2}66%{fill:#C99A8A}}@keyframes obWallR{0%{fill:#C9BCA3}33%{fill:#87A0B1}66%{fill:#B88676}}
.ob-s1,.ob-s2,.ob-s3{fill:var(--muted,#6B6B66)}.ob-anim .ob-s1{animation:obHi 6s infinite}.ob-anim .ob-s2{animation:obHi 6s 2s infinite}.ob-anim .ob-s3{animation:obHi 6s 4s infinite}
@keyframes obHi{0%,30%{fill:var(--stamp,#E03A1E)}34%,100%{fill:var(--muted,#6B6B66)}}
.ob-it{opacity:0}.ob-anim .ob-i1{animation:obDrop .6s .4s both}.ob-anim .ob-i2{animation:obDrop .6s 1.5s both}.ob-anim .ob-i3{animation:obRise .7s 2.6s both}
@keyframes obDrop{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}@keyframes obRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.ob-c1,.ob-c2,.ob-c3{opacity:0}.ob-anim .ob-c1{animation:obCnt 1.1s .4s both}.ob-anim .ob-c2{animation:obCnt 1.1s 1.5s both}.ob-anim .ob-c3{animation:obCntL .1s 2.6s both}
@keyframes obCnt{0%,99%{opacity:1}100%{opacity:0}}@keyframes obCntL{to{opacity:1}}
.ob-c1,.ob-c2,.ob-c3{display:inline}
.ob-st2{opacity:0}.ob-anim .ob-st1{animation:obOut .4s 2.6s forwards}.ob-anim .ob-st2{animation:obIn .5s 2.8s forwards}
.ob-anim .ob-eye{animation:obBlink 2.6s ease-in-out}@keyframes obBlink{0%,100%{opacity:1}40%,60%{opacity:.25}}
@keyframes obOut{to{opacity:0}}@keyframes obIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.ob-anim .ob-me{animation:obWalk 4.6s ease-in-out infinite}
@keyframes obWalk{0%,8%{transform:translate(0,0)}55%{transform:translate(176px,0)}78%,100%{transform:translate(176px,-44px)}}
.ob-anim .ob-mine{animation:obDoor 4.6s infinite}@keyframes obDoor{0%,60%{fill:var(--sheet,#fff)}80%,100%{fill:rgba(224,58,30,.18)}}
.ob-anim .ob-bob{animation:obBob 1.6s ease-in-out infinite}@keyframes obBob{50%{transform:translateY(-6px)}}
@media (max-width:640px){.ob-foot .ob-b{padding:8px 11px}.ob-foot [data-a=play]{font-size:13px}.ob-main{grid-template-columns:1fr;padding:12px 16px 6px}.ob-txt p{font-size:14.5px}.ob-foot{padding:10px 16px 14px}.ob-ov{padding:8px;align-items:end}}
@media (prefers-reduced-motion:reduce){.ob-anim *{animation:none!important}.ob-it,.ob-st2,.ob-c3{opacity:1!important}.ob-st1,.ob-c1,.ob-c2{opacity:0!important}.ob-type{width:220px}}
`;document.head.appendChild(s)}

let cur=null;
function open(opt){opt=opt||{};if(cur)return;css();const prevFocus=document.activeElement;
  /* полноэкранный режим музея закрывает обычные окна — выходим из него */
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
  try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}
  const ov=document.createElement("div");ov.className="ob-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","obH");
  ov.innerHTML=`<div class="ob-box" style="position:relative;--obd:${DUR}ms"><div class="ob-top"><div class="ob-bars" role="tablist" aria-label="Слайды">${SL.map((s,i)=>`<button type="button" role="tab" aria-label="Слайд ${i+1}: ${s.k}"><i><b></b></i></button>`).join("")}</div><button type="button" class="ob-b gh ob-skip" data-a="close" aria-label="Закрыть показ">Пропустить ✕</button></div>
   <div class="ob-main"><div class="ob-stage" aria-hidden="true"></div><div class="ob-txt" aria-live="polite"><div class="ob-k"></div><h2 id="obH"></h2><p></p></div></div>
   <div class="ob-foot"><button type="button" class="ob-b gh" data-a="play"></button><span class="ob-n"></span><span class="sp"></span><button type="button" class="ob-b gh" data-a="prev" aria-label="Назад">←</button><span data-end></span><button type="button" class="ob-b" data-a="next">Дальше →</button></div></div>`;
  document.body.appendChild(ov);
  const box=ov.querySelector(".ob-box"),bars=[...ov.querySelectorAll(".ob-bars button")],stage=ov.querySelector(".ob-stage"),$=s=>ov.querySelector(s);
  let i=0,playing=!RM()&&opt.play!==false,tm=null,t0=0,left=DUR;
  const st={};cur=st;
  function sched(ms){clearTimeout(tm);if(!playing)return;t0=Date.now();left=ms;tm=setTimeout(()=>{if(i<SL.length-1)go(i+1,true);else setPlay(false)},ms)}
  function setPlay(v){playing=v;box.classList.toggle("playing",v);box.classList.remove("paused");$("[data-a=play]").textContent=v?"❚❚ пауза":"▶ смотреть подряд";if(v){if(i>=SL.length-1)go(0,true);else{bars[i].classList.remove("on");void bars[i].offsetWidth;bars[i].classList.add("on");sched(DUR)}}else clearTimeout(tm)}
  function go(n,auto){i=Math.max(0,Math.min(SL.length-1,n));const s=SL[i];
    bars.forEach((b,j)=>{b.classList.toggle("done",j<i);b.classList.remove("on");b.setAttribute("aria-selected",String(j===i))});void box.offsetWidth;bars[i].classList.add("on");
    stage.classList.remove("ob-anim");stage.innerHTML=S[s.sc];void stage.offsetWidth;stage.classList.add("ob-anim");
    $(".ob-k").textContent=s.k;$("#obH").textContent=s.h;$(".ob-txt p").textContent=s.p;$(".ob-n").textContent=(i+1)+" / "+SL.length;
    $("[data-a=prev]").disabled=i===0;const nx=$("[data-a=next]"),end=$("[data-end]");
    if(s.end){nx.hidden=true;end.innerHTML=endBtns();try{if(window.Backend&&Backend.track)Backend.track("onboard","done")}catch(e){}}else{nx.hidden=false;end.innerHTML=""}
    if(!auto&&playing)setPlay(false);else sched(DUR)}
  function endBtns(){const inn=window.Backend&&!window.Backend.guest;return `<span style="display:inline-flex;gap:8px;flex-wrap:wrap"><button type="button" class="ob-b gh" data-a="walk">Погулять по музею</button><button type="button" class="ob-b st" data-a="build">${inn?"Собрать своё пространство":"Войти и собрать"}</button></span>`}
  function close(how){clearTimeout(tm);document.removeEventListener("keydown",kd,true);ov.remove();cur=null;mark();
    if(how==="build"){if(window.Backend&&!window.Backend.guest){if(window.Spaces&&Spaces.nav)Spaces.nav("spaces-mine");else location.hash="spaces-mine"}else if(window.Backend)window.Backend.login()}
    else if(how==="walk"){try{window.__APP.go("museum")}catch(e){location.hash="museum"}}
    else if(prevFocus&&prevFocus.focus)try{prevFocus.focus({preventScroll:true})}catch(e){}}
  ov.addEventListener("click",ev=>{const b=ev.target.closest("[data-a]");if(ev.target===ov){close();return}if(!b)return;const a=b.dataset.a;
    if(a==="next")go(i+1);else if(a==="prev")go(i-1);else if(a==="play")setPlay(!playing);else close(a==="close"?"":a)});
  bars.forEach((b,j)=>b.onclick=()=>go(j));
  /* наведение мыши ставит ролик на паузу — чтобы дочитать */
  box.addEventListener("pointerenter",ev=>{if(ev.pointerType==="mouse"&&playing){clearTimeout(tm);left=Math.max(800,left-(Date.now()-t0));box.classList.add("paused")}});
  box.addEventListener("pointerleave",ev=>{if(ev.pointerType==="mouse"&&playing&&box.classList.contains("paused")){box.classList.remove("paused");sched(left)}});
  const kd=ev=>{if(!cur)return;if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();close();return}
    if(ev.key==="ArrowRight"){ev.preventDefault();ev.stopPropagation();go(i+1)}else if(ev.key==="ArrowLeft"){ev.preventDefault();ev.stopPropagation();go(i-1)}
    else if(ev.key===" "&&!(ev.target&&ev.target.closest&&ev.target.closest("button"))){ev.preventDefault();ev.stopPropagation();setPlay(!playing)}
    else if(ev.key==="Tab"){const f=[...ov.querySelectorAll("button:not([disabled]):not([hidden])")].filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus()}}
    else if(/^(Key[A-Z]|Digit\d)$/.test(ev.code))ev.stopPropagation()};
  document.addEventListener("keydown",kd,true);
  box.classList.toggle("playing",playing);$("[data-a=play]").textContent=playing?"❚❚ пауза":"▶ смотреть подряд";
  try{if(window.Backend&&Backend.track)Backend.track("onboard","open")}catch(e){}
  go(0,true);setTimeout(()=>{const n=$("[data-a=next]");if(n)n.focus({preventScroll:true})},30)}

let uidNow=null;
function mark(){if(uidNow)ls.set(KEY+uidNow,"1");ls.del(NEW)}
/* показать один раз: сразу после регистрации или новичку, который ещё не видел */
async function maybeAuto(){try{const B=window.Backend;if(!B||B.guest||!B.user)return;const u=await B.user();if(!u||!u.id)return;uidNow=u.id;
    if(ls.get(KEY+u.id))return;const fresh=ls.get(NEW)==="1"||(u.created_at&&Date.now()-Date.parse(u.created_at)<14*864e5);if(!fresh)return;
    const wait=()=>{if(document.querySelector(".be-ov,.overlay,.lbx")||document.fullscreenElement||document.hidden)return setTimeout(wait,1500);open()};setTimeout(wait,1400)}catch(e){}}
/* «Как это работает» внизу страницы */
function footLink(){const f=document.querySelector(".foot");if(!f||f.querySelector(".ob-foot-a"))return;const b=document.createElement("button");b.type="button";b.className="ob-foot-a";b.textContent="Как собрать свой музей · 1 минута";
  b.style.cssText="border:1px solid var(--line);background:none;color:var(--ink);border-radius:4px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer";b.onclick=()=>open();const sp=f.querySelector("span:last-child");(sp||f).appendChild(b)}
function boot(){footLink();maybeAuto()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
return {open,maybeAuto,SL};
})();
