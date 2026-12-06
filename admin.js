/* Этап 25. «Мастерская автора» — #admin. Всё, чем владелец сайта (и куратор) управляет музеем, в одном месте:
   сводка, заявки, история правок с откатом, модерация (жалобы и блокировки), статистика, библиотека картинок, резервная копия, команда.
   Права проверяет база (server/schema5.sql); без schema5 вкладки, которым он нужен, честно пишут об этом.
   Ещё здесь: значок «Мастерская · N» в шапке для команды сайта и полоса «Вы смотрите как посетитель». */
window.AdminShop=(function(){
"use strict";
const A=()=>window.__APP,AD=()=>window.Backend&&window.Backend.admin;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=t=>{try{return new Date(t).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}catch(e){return String(t||"")}};
const kb=n=>n>1048576?(n/1048576).toFixed(1)+" МБ":Math.max(1,Math.round(n/1024))+" КБ";
const TABS=[["home","Сводка","staff"],["review","Заявки","staff"],["history","История","owner"],["mod","Модерация","staff"],["stats","Статистика","staff"],["lib","Библиотека","owner"],["backup","Копия","owner"],["team","Команда","owner"]];
let tab="home";
const NOSCHEMA=`<p class="adnote">Для этой вкладки нужно один раз выполнить <b>server/schema5.sql</b> в Supabase (SQL Editor → вставить файл целиком → Run). Сайт без него работает как раньше.</p>`;
const errHtml=e=>e&&e.code==="no_schema"?NOSCHEMA:`<p class="adnote err">${esc((window.Backend&&Backend.spaces&&Backend.spaces.message(e))||"Не получилось.")}</p>`;

function css(){if(document.getElementById("adCss"))return;const s=document.createElement("style");s.id="adCss";s.textContent=`
.adtabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 18px;border-bottom:1px solid var(--line);padding-bottom:10px}
.adtabs button{border:1px solid var(--line);background:none;color:var(--ink);border-radius:4px;padding:7px 12px;font:inherit;font-size:14px;cursor:pointer;min-height:40px}
.adtabs button[aria-current="true"]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.adtabs i{font-style:normal;font-family:var(--f-mono);font-size:11px;margin-left:6px;background:var(--stamp);color:#fff;border-radius:9px;padding:1px 6px}
.adgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin:0 0 18px}
.adtile{border:1px solid var(--line);border-radius:4px;padding:12px 14px;background:var(--sheet)}
.adtile b{display:block;font-size:26px;font-weight:600;letter-spacing:-.02em}
.adtile span{font-size:12.5px;color:var(--muted)}
.adtile.hot{border-color:var(--stamp)}.adtile.hot b{color:var(--stamp)}
.adrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
.adb{min-height:40px;padding:8px 14px;border:1px solid var(--ink);background:var(--ink);color:var(--paper);border-radius:4px;font:inherit;font-size:14px;cursor:pointer}
.adb.gh{background:none;color:var(--ink);border-color:var(--line)}.adb.warn{background:none;color:#B3261E;border-color:#B3261E}.adb.sm{min-height:32px;padding:4px 10px;font-size:13px}
.adb:disabled{opacity:.5;cursor:default}
.adlist{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.adlist li{display:grid;grid-template-columns:120px 1fr auto;gap:10px;align-items:start;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}
.adlist .t{font-family:var(--f-mono);font-size:11.5px;color:var(--muted)}
.adlist .w small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.adlist pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11.5px;background:var(--paper);border:1px solid var(--line);padding:8px;margin:8px 0 0;max-height:220px;overflow:auto}
.adnote{font-size:14px;color:var(--muted);border-left:3px solid var(--stamp);padding:6px 12px;margin:0 0 14px}.adnote.err{color:#B3261E}
.adtbl{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 18px}.adtbl th,.adtbl td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line)}.adtbl th{font-weight:600;font-size:12.5px;color:var(--muted)}.adtbl td.n{text-align:right;font-family:var(--f-mono)}
.adlib{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.adlib figure{margin:0;border:1px solid var(--line);border-radius:4px;overflow:hidden;background:var(--sheet);font-size:12px}
.adlib img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:var(--paper)}
.adlib figcaption{padding:6px 8px;display:grid;gap:3px}.adlib .un{color:#B3261E}.adlib label{display:flex;gap:6px;align-items:center}
.adbars{display:flex;align-items:flex-end;gap:2px;height:110px;border-bottom:1px solid var(--line);margin:0 0 6px}
.adbars i{flex:1;background:var(--stamp);opacity:.75;min-height:1px;border-radius:2px 2px 0 0}
.adh{font-size:16px;font-weight:600;margin:18px 0 8px}
.adform{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:0 0 14px}.adform label{display:grid;gap:4px;font-size:12.5px;color:var(--muted)}
.adform input,.adform select{min-height:40px;font:inherit;font-size:15px;border:1px solid var(--line);border-radius:4px;background:var(--sheet);color:var(--ink);padding:0 10px}
.adbadge{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);border-radius:4px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer;align-self:center;margin-left:8px;white-space:nowrap}
.adbadge i{font-style:normal;background:var(--stamp);color:#fff;border-radius:9px;padding:0 6px;font-family:var(--f-mono);font-size:11px}
.adguest{position:fixed;left:50%;bottom:calc(var(--tabH,0px) + 12px);transform:translateX(-50%);z-index:2147481000;background:#1A1A1A;color:#fff;border-radius:4px;padding:8px 10px 8px 14px;display:flex;gap:10px;align-items:center;font:13px var(--f-ui,sans-serif);box-shadow:0 10px 30px -10px rgba(0,0,0,.6)}
.adguest button{border:1px solid #fff;background:none;color:#fff;border-radius:3px;padding:5px 10px;font:inherit;cursor:pointer}
@media (max-width:640px){.adlist li{grid-template-columns:1fr}.adbadge{position:absolute;right:12px;top:9px}}`;document.head.appendChild(s)}

/* ---------- каркас страницы ---------- */
let me={};
async function route(h){const app=A();if(!app||!AD()){app&&app.go("home");return}css();
  const t=String(h||"").split("/")[1];if(t&&TABS.some(x=>x[0]===t))tab=t;
  app.clearView();app.setNav("museum");
  app.view.innerHTML=`<div class="page-head"><div class="eyebrow">Для автора сайта</div><h2>Мастерская</h2><div class="sub">Всё управление музеем в одном месте. Права проверяет база: кнопки, которых вам не положено, здесь не появятся.</div></div><div id="adBody"><p class="adnote">Загружаем…</p></div>`;
  const body=app.view.querySelector("#adBody");me=await AD().real();
  if(!me.id){body.innerHTML=`<p class="adnote">Мастерская открыта только автору сайта и кураторам. Войдите в аккаунт.</p>`;return}
  if(!me.owner&&!me.curator){body.innerHTML=`<p class="adnote">Этот раздел — только для автора сайта и кураторов.</p>`;return}
  const tabs=TABS.filter(x=>x[2]==="staff"||me.owner);if(!tabs.some(x=>x[0]===tab))tab="home";
  body.innerHTML=`<nav class="adtabs" aria-label="Разделы Мастерской">${tabs.map(([k,n])=>`<button type="button" data-t="${k}" aria-current="${k===tab}">${n}<i data-c="${k}" hidden></i></button>`).join("")}</nav><div id="adPane"></div>`;
  body.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;try{history.replaceState(null,"","#admin/"+tab)}catch(e){}route("admin/"+tab)});
  counters(body);const pane=body.querySelector("#adPane");
  try{await ({home:paneHome,review:paneReview,history:paneHistory,mod:paneMod,stats:paneStats,lib:paneLib,backup:paneBackup,team:paneTeam})[tab](pane)}catch(e){pane.innerHTML=errHtml(e)}}
async function counts(){const out={pending:0,reports:0};try{out.pending=await AD().pending()}catch(e){}try{out.reports=(await AD().reports("open")).length}catch(e){out.noschema=e&&e.code==="no_schema"}return out}
async function counters(body){const c=await counts();const set=(k,n)=>{const i=body.querySelector(`[data-c="${k}"]`);if(i){i.hidden=!n;i.textContent=n}};set("review",c.pending);set("mod",c.reports);badge(c)}
const go=h=>{try{history.pushState(null,"","#"+h)}catch(e){}if(/^admin/.test(h))route(h);else if(A().loadSpaces)A().loadSpaces().then(S=>S&&S.route(h))};

/* ---------- Сводка ---------- */
async function paneHome(p){const c=await counts();let st=null,hist=null;try{st=await AD().stats(7)}catch(e){}if(me.owner)try{hist=(await AD().history({limit:500})).filter(h=>Date.now()-Date.parse(h.at)<7*864e5)}catch(e){}
  p.innerHTML=`${c.noschema?NOSCHEMA:""}<div class="adgrid">
    <div class="adtile${c.pending?" hot":""}"><b>${c.pending}</b><span>заявок ждут проверки</span></div>
    <div class="adtile${c.reports?" hot":""}"><b>${c.noschema?"—":c.reports}</b><span>открытых жалоб</span></div>
    ${me.owner?`<div class="adtile"><b>${hist?hist.length:"—"}</b><span>правок за 7 дней</span></div>`:""}
    <div class="adtile"><b>${st?st.visitors:"—"}</b><span>посетителей за 7 дней</span></div>
    <div class="adtile"><b>${st?st.signups:"—"}</b><span>регистраций за 7 дней</span></div></div>
   <div class="adh">Сегодня</div><ul class="adlist" style="margin-bottom:18px">
    ${c.pending?`<li><span class="t">заявки</span><span class="w">${c.pending} ${c.pending===1?"пространство ждёт":"пространств ждут"} проверки</span><button type="button" class="adb sm" data-go="admin/review">Проверить</button></li>`:""}
    ${c.reports?`<li><span class="t">жалобы</span><span class="w">Открытых жалоб: ${c.reports}</span><button type="button" class="adb sm" data-go="admin/mod">Разобрать</button></li>`:""}
    ${!c.pending&&!c.reports?`<li><span class="t">всё тихо</span><span class="w">Новых заявок и жалоб нет.</span><span></span></li>`:""}</ul>
   ${me.owner?`<div class="adh">Быстро</div><div class="adrow">
    <button type="button" class="adb" data-q="obj">Добавить предмет</button><button type="button" class="adb gh" data-go="objs-all">Все предметы</button>
    <button type="button" class="adb gh" data-q="hall">Оформление залов</button><button type="button" class="adb gh" data-q="hallnew">Добавить зал</button>
    <button type="button" class="adb gh" data-q="museum">Открыть музей</button></div>`:""}
   <div class="adh">Смотреть как посетитель</div><p class="adnote">Сайт откроется без ваших кнопок и без скрытого — так, как его видит гость. Выбранная дата сайта тоже работает. Вернуться — кнопкой внизу экрана.</p>
   <div class="adrow"><button type="button" class="adb gh" data-q="guest">Смотреть музей как посетитель</button></div>`;
  wireGo(p);const q=k=>p.querySelector(`[data-q="${k}"]`);
  if(q("obj"))q("obj").onclick=()=>A().loadSpaces().then(S=>S&&S.objEditor(null));
  if(q("hall"))q("hall").onclick=ev=>A().openHallUi(undefined,ev.currentTarget,()=>{});
  if(q("hallnew"))q("hallnew").onclick=ev=>A().openHallUi("new",ev.currentTarget,()=>{});
  if(q("museum"))q("museum").onclick=()=>A().go("museum");
  q("guest").onclick=()=>{AD().setGuest(true);location.hash="#museum";location.reload()}}
function wireGo(p){p.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const h=b.dataset.go;if(/^admin\//.test(h)){tab=h.split("/")[1]}go(h)})}

/* ---------- Заявки: сам список — на прежней странице (там же подсказки по правилам) ---------- */
async function paneReview(p){p.innerHTML=`<p class="adnote">Открываем заявки…</p>`;go("spaces-review")}

/* ---------- История правок ---------- */
const TBL={obj_edits:"предмет книги",hall_styles:"оформление зала",spaces:"зал автора",space_objects:"вещь в зале автора",story_media:"ролик в повествовании"};
function rowLabel(h){const app=A();const d=h.data;
  if(h.tbl==="obj_edits"){const o=(app.OBJ_ALL||[]).find(x=>x.id===h.row_id);return (o?o.name:h.row_id)}
  if(h.tbl==="hall_styles")return app.hallName?app.hallName(h.row_id):h.row_id;
  if(h.tbl==="spaces")return d&&d.title?d.title:"новый зал";
  if(h.tbl==="space_objects")return d&&d.name?d.name:"новая вещь";if(h.tbl==="story_media")return d?(d.title||d.url||"ролик")+(d.n?" · запись "+d.n:""):"новый ролик";return h.row_id}
async function paneHistory(p){let f=p._f||"";const L=await AD().history({tbl:f||undefined,limit:300});let names={};try{names=await AD().names([...new Set(L.map(h=>h.by).filter(Boolean))])}catch(e){}
  p.innerHTML=`<p class="adnote">Перед каждой правкой и удалением база сохраняет, как было. «Вернуть так» восстанавливает это состояние (текущее при этом тоже попадёт в историю — откат можно откатить). Хранится год.</p>
   <div class="adform"><label>Что<select id="adHf"><option value="">всё</option>${Object.keys(TBL).map(k=>`<option value="${k}" ${f===k?"selected":""}>${TBL[k]}</option>`).join("")}</select></label><span class="adnote" style="border:0;margin:0" id="adHm" role="status"></span></div>
   ${L.length?`<ul class="adlist">${L.map((h,i)=>`<li><span class="t">${esc(fmt(h.at))}</span><span class="w"><b>${esc(rowLabel(h))}</b> · ${TBL[h.tbl]||h.tbl}<small>${h.op==="INSERT"?"создано — до этого не было":h.op==="DELETE"?"удалено":"изменено"} · ${esc((names[h.by]&&names[h.by].name)||"")}</small><pre hidden data-pre="${i}"></pre></span>
     <span class="adrow" style="margin:0"><button type="button" class="adb gh sm" data-show="${i}">${h.data?"как было":"—"}</button><button type="button" class="adb sm" data-back="${i}">${h.op==="INSERT"?"убрать":"вернуть так"}</button></span></li>`).join("")}</ul>`:`<p class="adnote">Записей пока нет: история ведётся с момента запуска schema5.sql.</p>`}`;
  p.querySelector("#adHf").onchange=ev=>{p._f=ev.target.value;paneHistory(p)};const m=p.querySelector("#adHm");
  p.querySelectorAll("[data-show]").forEach(b=>b.onclick=()=>{const h=L[+b.dataset.show];const pre=p.querySelector(`[data-pre="${b.dataset.show}"]`);if(!h.data)return;pre.hidden=!pre.hidden;pre.textContent=JSON.stringify(h.tbl==="obj_edits"||h.tbl==="hall_styles"?h.data.data:h.data,null,1).slice(0,4000)});
  p.querySelectorAll("[data-back]").forEach(b=>b.onclick=async()=>{const h=L[+b.dataset.back];if(b.dataset.armed!=="1"){b.dataset.armed="1";b.textContent="точно? ещё раз";setTimeout(()=>{if(b.isConnected){b.dataset.armed="";b.textContent=h.op==="INSERT"?"убрать":"вернуть так"}},4000);return}
    b.disabled=true;m.textContent="Возвращаем…";try{await AD().restore(h);m.textContent="Готово. Музей обновится после перезагрузки страницы.";if(A().reloadAdminHalls)A().reloadAdminHalls().catch(()=>{});setTimeout(()=>paneHistory(p),700)}catch(e){b.disabled=false;m.textContent=(Backend.spaces.message(e))}})}

/* ---------- Модерация ---------- */
const RK={space:"пространство",chat:"сообщение в чате музея",user:"посетитель",other:"другое"};
async function paneMod(p){const st=p._s||"open";const [R,Bl]=await Promise.all([AD().reports(st),AD().blocks()]);
  let names={};try{names=await AD().names([...new Set(R.map(r=>r.by).concat(Bl.map(b=>b.user_id)).concat(R.filter(r=>r.kind!=="space").map(r=>r.target)).filter(x=>/^[0-9a-f-]{36}$/.test(x||"")))])}catch(e){}
  const nm=id=>(names[id]&&names[id].name)||"посетитель";
  p.innerHTML=`<div class="adrow">${[["open","Открытые"],["done","Решённые"],["rejected","Отклонённые"]].map(([k,t])=>`<button type="button" class="adb ${st===k?"":"gh"} sm" data-st="${k}">${t}</button>`).join("")}<span id="adMm" class="adnote" style="border:0;margin:0" role="status"></span></div>
   ${R.length?`<ul class="adlist">${R.map((r,i)=>`<li><span class="t">${esc(fmt(r.at))}</span><span class="w"><b>${RK[r.kind]||r.kind}</b>${r.kind==="space"?"":` · ${esc(nm(r.target))}`}<small>от ${esc(nm(r.by))}${r.reason?" · «"+esc(r.reason)+"»":""}</small>${r.excerpt?`<small>текст: «${esc(r.excerpt)}»</small>`:""}</span>
     <span class="adrow" style="margin:0">${r.kind==="space"?`<button type="button" class="adb gh sm" data-open="${i}">открыть</button>`:""}${/^[0-9a-f-]{36}$/.test(r.target||"")&&r.kind!=="space"?`<button type="button" class="adb warn sm" data-blk="${i}">блок 7 дней</button>`:""}${st==="open"?`<button type="button" class="adb sm" data-ok="${i}">решено</button><button type="button" class="adb gh sm" data-no="${i}">отклонить</button>`:""}</span></li>`).join("")}</ul>`:`<p class="adnote">${st==="open"?"Открытых жалоб нет.":"Пусто."}</p>`}
   <div class="adh">Блокировки</div><p class="adnote">Заблокированный не может создавать и менять свои пространства, писать жалобы и записи; его сообщения в чате музея скрываются у всех. Владельца и кураторов заблокировать нельзя.</p>
   ${Bl.length?`<ul class="adlist">${Bl.map((b,i)=>`<li><span class="t">${esc(fmt(b.at))}</span><span class="w"><b>${esc(nm(b.user_id))}</b><small>${b.until?"до "+esc(fmt(b.until)):"бессрочно"}${b.reason?" · "+esc(b.reason):""}</small></span><button type="button" class="adb gh sm" data-unb="${i}">снять</button></li>`).join("")}</ul>`:`<p class="adnote" style="border:0;padding-left:0">Никто не заблокирован.</p>`}`;
  const m=p.querySelector("#adMm"),say=t=>m.textContent=t,again=()=>setTimeout(()=>paneMod(p),400);
  p.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{p._s=b.dataset.st;paneMod(p)});
  p.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>go("space-"+R[+b.dataset.open].target));
  p.querySelectorAll("[data-ok],[data-no]").forEach(b=>b.onclick=async()=>{const r=R[+(b.dataset.ok||b.dataset.no)];b.disabled=true;try{await AD().setReport(r.id,b.dataset.ok?"done":"rejected");say("Готово.");again()}catch(e){b.disabled=false;say(Backend.spaces.message(e))}});
  p.querySelectorAll("[data-blk]").forEach(b=>b.onclick=async()=>{const r=R[+b.dataset.blk];b.disabled=true;try{await AD().block(r.target,7,r.reason||"жалоба");await AD().setReport(r.id,"done");say("Заблокирован на 7 дней.");again()}catch(e){b.disabled=false;say(Backend.spaces.message(e))}});
  p.querySelectorAll("[data-unb]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{await AD().unblock(Bl[+b.dataset.unb].user_id);say("Блокировка снята.");again()}catch(e){b.disabled=false;say(Backend.spaces.message(e))}})}

/* ---------- Статистика ---------- */
const PG={home:"Главная",feed:"Хроника",meaning:"Смыслы",msgs:"Переписка",media:"Плейлисты",museum:"Музей",search:"Поиск",tally:"Счёт",club:"Клуб",map:"Карта",posts:"Посты",voices:"Голоса",admin:"Мастерская"};
async function paneStats(p){const d=p._d||30;const s=await AD().stats(d);const A_=A();
  const maxV=Math.max(1,...s.by_day.map(x=>x.v));const objName=id=>{const o=(A_.OBJ_ALL||[]).find(x=>x.id===id);return o?o.name:id};
  const tbl=(title,rows,lab)=>rows.length?`<div class="adh">${title}</div><table class="adtbl"><tbody>${rows.map(r=>`<tr><td>${esc(lab(r.ref))}</td><td class="n">${r.n}</td></tr>`).join("")}</tbody></table>`:"";
  p.innerHTML=`<div class="adrow">${[7,30,90].map(n=>`<button type="button" class="adb ${n===d?"":"gh"} sm" data-d="${n}">${n} дней</button>`).join("")}</div>
   <div class="adgrid"><div class="adtile"><b>${s.visitors}</b><span>посетителей (браузеров)</span></div><div class="adtile"><b>${s.views}</b><span>открытых разделов</span></div>
    <div class="adtile"><b>${s.signups}</b><span>регистраций · всего ${s.users}</span></div><div class="adtile"><b>${s.onboard}/${s.onboard_open}</b><span>досмотрели обучение / открыли</span></div>
    <div class="adtile"><b>${(s.spaces&&s.spaces.approved)||0}</b><span>пространств опубликовано · ${(s.spaces&&s.spaces.pending)||0} на проверке</span></div></div>
   <div class="adh">Посетители по дням</div>${s.by_day.length?`<div class="adbars" role="img" aria-label="Посетители по дням">${s.by_day.map(x=>`<i style="height:${Math.round(x.v/maxV*100)}%" title="${esc(x.d)}: ${x.v} посетителей, ${x.n} событий"></i>`).join("")}</div><p class="adnote" style="border:0;padding:0">${esc(s.by_day[0].d)} — ${esc(s.by_day[s.by_day.length-1].d)}, максимум ${maxV} в день</p>`:`<p class="adnote">Событий пока нет: счёт идёт с момента запуска schema5.sql.</p>`}
   ${tbl("Разделы",s.pages,r=>PG[r]||r)}${tbl("Залы",s.halls,r=>A_.hallName&&/^[a-z]{1,3}$/.test(r)?A_.hallName(r):r)}${tbl("Вещи (открытые карточки)",s.objs,objName)}
   <p class="adnote">Считаются браузеры, а не люди: без имён, почты и адресов. События одного браузера чаще раза в 20 секунд не повторяются.</p>`;
  p.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{p._d=+b.dataset.d;paneStats(p)})}

/* ---------- Библиотека картинок ---------- */
async function paneLib(p){p.innerHTML=`<p class="adnote">Собираем картинки…</p>`;const L=await AD().library();const onlyUn=!!p._u;const V=L.filter(x=>!onlyUn||!x.used.length);const un=L.filter(x=>!x.used.length);
  p.innerHTML=`<p class="adnote">Картинки предметов книги, оформления залов и залов автора. Старые картинки после правок теперь не удаляются сразу — чтобы работал откат. Ненужные убирайте здесь.</p>
   <div class="adrow"><label class="adnote" style="border:0;margin:0;padding:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="adLu" ${onlyUn?"checked":""}> только неиспользуемые</label>
    <span class="adnote" style="border:0;margin:0">всего ${L.length} · не используются ${un.length} (${kb(un.reduce((a,x)=>a+(x.size||0),0))})</span>
    <button type="button" class="adb warn sm" id="adLd" disabled>Удалить отмеченные</button><span id="adLm" class="adnote" style="border:0;margin:0" role="status"></span></div>
   <div class="adlib">${V.map((x,i)=>`<figure><img loading="lazy" alt="" src="${esc(x.url)}"><figcaption>${x.used.length?`<span>${esc(x.used.slice(0,2).join(", "))}${x.used.length>2?" и ещё "+(x.used.length-2):""}</span>`:`<label class="un"><input type="checkbox" data-sel="${i}"> не используется</label>`}<span class="t" style="color:var(--muted)">${kb(x.size||0)} · ${esc(x.path.split("/")[0]==="book"?"предметы":x.path.split("/")[0]==="halls"?"оформление":"залы автора")}</span><button type="button" class="adb gh sm" data-cp="${i}">копировать адрес</button></figcaption></figure>`).join("")||`<p class="adnote">Пусто.</p>`}</div>`;
  const d=p.querySelector("#adLd"),m=p.querySelector("#adLm");p.querySelector("#adLu").onchange=ev=>{p._u=ev.target.checked;paneLib(p)};
  const sel=()=>[...p.querySelectorAll("[data-sel]:checked")].map(c=>V[+c.dataset.sel].path);
  p.querySelectorAll("[data-sel]").forEach(c=>c.onchange=()=>{d.disabled=!sel().length;d.textContent="Удалить отмеченные"+(sel().length?" · "+sel().length:"")});
  p.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>{const u=V[+b.dataset.cp].url;try{navigator.clipboard.writeText(u);m.textContent="Адрес скопирован."}catch(e){m.textContent=u}});
  d.onclick=async()=>{const s=sel();if(!s.length)return;if(d.dataset.armed!=="1"){d.dataset.armed="1";d.textContent="Удалить навсегда "+s.length+"? Нажмите ещё раз";return}d.disabled=true;m.textContent="Удаляем…";
    try{const r=await AD().removeFiles(s);m.textContent="Удалено: "+r.removed;setTimeout(()=>paneLib(p),600)}catch(e){d.disabled=false;m.textContent=Backend.spaces.message(e)}}}

/* ---------- Резервная копия ---------- */
async function paneBackup(p){p.innerHTML=`<p class="adnote">Копия — один файл JSON: правки предметов книги, оформление залов, залы автора с вещами. Картинки остаются в хранилище, в файле — их адреса. Делайте копию перед большими правками и раз в месяц.</p>
   <div class="adrow"><button type="button" class="adb" id="adBx">Скачать копию</button><span id="adBm" class="adnote" style="border:0;margin:0" role="status"></span></div>
   <div class="adh">Восстановить из копии</div><p class="adnote">Вернёт правки предметов и оформление залов из файла (поверх текущих; текущие попадут в «Историю»). Залы автора из копии возвращаются по одному через «Историю».</p>
   <div class="adform"><label>Файл копии<input type="file" id="adBf" accept="application/json,.json"></label><button type="button" class="adb warn" id="adBi" disabled>Восстановить</button></div>`;
  const m=p.querySelector("#adBm"),f=p.querySelector("#adBf"),bi=p.querySelector("#adBi");let data=null;
  p.querySelector("#adBx").onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;m.textContent="Собираем…";try{const j=await AD().exportAll();const blob=new Blob([JSON.stringify(j,null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="khroniki-kopiya-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
    m.textContent=`Готово: предметов ${j.obj_edits.length}, залов с оформлением ${j.hall_styles.length}, залов автора ${j.halls.length}.`}catch(e){m.textContent=Backend.spaces.message(e)}b.disabled=false};
  f.onchange=async()=>{data=null;bi.disabled=true;const file=f.files&&f.files[0];if(!file)return;try{const j=JSON.parse(await file.text());if(j.kind!=="khroniki-backup")throw 0;data=j;bi.disabled=false;m.textContent=`В файле: предметов ${(j.obj_edits||[]).length}, оформлений ${(j.hall_styles||[]).length} (от ${fmt(j.at)}).`}catch(e){m.textContent="Это не файл копии сайта."}};
  bi.onclick=async()=>{if(!data)return;if(bi.dataset.armed!=="1"){bi.dataset.armed="1";bi.textContent="Точно восстановить? Ещё раз";return}bi.disabled=true;try{const r=await AD().importEdits(data,{onProgress:n=>m.textContent="Восстановлено: "+n});m.textContent="Восстановлено записей: "+r.restored+". Перезагрузите страницу."}catch(e){m.textContent=Backend.spaces.message(e)}}}

/* ---------- Команда ---------- */
async function paneTeam(p){const L=await AD().staff();
  p.innerHTML=`<p class="adnote">Куратор проверяет заявки посетителей, разбирает жалобы, блокирует нарушителей и видит статистику. Залы, оформление и предметы книги он менять не может. Человек сначала регистрируется на сайте, потом вы добавляете его по почте.</p>
   <ul class="adlist">${L.map((s,i)=>`<li><span class="t">${s.role==="owner"?"владелец":"куратор"}</span><span class="w"><b>${esc(s.name||"без имени")}</b><small>${esc(s.email)}</small></span>${s.role==="curator"?`<button type="button" class="adb gh sm" data-rm="${i}">снять</button>`:"<span></span>"}</li>`).join("")}</ul>
   <form class="adform" id="adTf" style="margin-top:14px"><label>Почта нового куратора<input type="email" name="em" required autocomplete="off"></label><button class="adb" type="submit">Сделать куратором</button><span id="adTm" class="adnote" style="border:0;margin:0" role="status"></span></form>`;
  const m=p.querySelector("#adTm");
  p.querySelector("#adTf").onsubmit=async ev=>{ev.preventDefault();const em=ev.target.em.value.trim();if(!em)return;try{const r=await AD().setCurator(em,true);m.textContent=r==="not_found"?"Такой почты среди зарегистрированных нет.":"Готово.";if(r!=="not_found")setTimeout(()=>paneTeam(p),500)}catch(e){m.textContent=Backend.spaces.message(e)}};
  p.querySelectorAll("[data-rm]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{await AD().setCurator(L[+b.dataset.rm].email,false);paneTeam(p)}catch(e){b.disabled=false;m.textContent=Backend.spaces.message(e)}})}

/* ---------- значок в шапке и полоса «как посетитель» ---------- */
let badgeEl=null;
function badge(c){if(!badgeEl)return;const n=(c.pending||0)+(c.reports||0);badgeEl.innerHTML=`Мастерская${n?` <i>${n}</i>`:""}`;badgeEl.title=n?`Заявок: ${c.pending||0}, жалоб: ${c.reports||0}`:"Мастерская автора"}
async function boot(){const B=window.Backend;if(!B||!B.admin||B.guest)return;css();const r=await B.admin.real();
  if((r.owner||r.curator)&&B.admin.asGuest()){const g=document.createElement("div");g.className="adguest";g.setAttribute("role","status");g.innerHTML=`Вы смотрите как посетитель<button type="button">Вернуться</button>`;g.querySelector("button").onclick=()=>{B.admin.setGuest(false);location.reload()};document.body.appendChild(g);return}
  if(!(r.owner||r.curator))return;const host=document.getElementById("dateBox")||document.getElementById("nav");if(!host||document.getElementById("adBadge"))return;
  badgeEl=document.createElement("button");badgeEl.type="button";badgeEl.id="adBadge";badgeEl.className="adbadge";badgeEl.textContent="Мастерская";badgeEl.onclick=()=>{tab="home";try{history.pushState(null,"","#admin")}catch(e){}route("admin")};host.after(badgeEl);
  const tick=async()=>{badge(await counts())};tick();setInterval(()=>{if(!document.hidden)tick()},120000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,800));else setTimeout(boot,800);
return {route};
})();
