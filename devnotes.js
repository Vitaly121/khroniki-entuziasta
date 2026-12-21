/* Заметки разработчика: F9 открывает окно (только администратор). Текст + отметки рамкой на экране → бэклог правок.
   Хранение: localStorage всегда; если на сервере есть таблица dev_notes (server/schema7.sql) — ещё и там. */
(function(){
const KEY="cv2_devnotes",OK="cv2_dev_ok";
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return []}};
const store=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const ERRS=[];window.addEventListener("error",e=>{ERRS.push((e.message||"")+" @"+String(e.filename||"").split("/").pop()+":"+(e.lineno||""));ERRS.splice(0,ERRS.length-8)});window.addEventListener("unhandledrejection",e=>{ERRS.push("promise: "+String(e.reason&&e.reason.message||e.reason).slice(0,160));ERRS.splice(0,ERRS.length-8)});
const PRI={1:"срочно",2:"обычно",3:"когда-нибудь"};
const KINDS={bug:"Ошибка",del:"Удалить",fix:"Правка",idea:"Идея"},ST={new:"новая",work:"в работе",done:"готово"};
const route=()=>(location.hash||"#").slice(1)||"home";
let notes=load(),el=null,ov=null,layer=null,draft={text:"",kind:"bug",marks:[],pri:2,shot:"",els:[]},tab="new",admin=null,remote=false,flt={here:false,done:false},editId=null;
function css(){if(document.getElementById("dvn-css"))return;const s=document.createElement("style");s.id="dvn-css";s.textContent=`
.dvn{position:fixed;right:16px;top:72px;width:360px;max-height:calc(100vh - 96px);z-index:2147483000;background:#16191D;color:#ECE7DD;border:1px solid #3A3D42;border-radius:12px;box-shadow:0 18px 48px rgba(0,0,0,.45);font:13px/1.45 "Golos Text",system-ui,sans-serif;display:flex;flex-direction:column}
.dvn header{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #2C2F34;cursor:move;user-select:none}
.dvn header b{flex:1;font-weight:600}.dvn header .x{background:none;border:0;color:#aaa;font-size:18px;cursor:pointer}
.dvn .tabs{display:flex;gap:4px;padding:8px 12px 0}.dvn .tabs button{flex:1;background:#22262B;border:1px solid #33373D;color:#ccc;border-radius:7px;padding:5px;cursor:pointer}.dvn .tabs button.on{background:#ECE7DD;color:#16191D}
.dvn .bd{padding:10px 12px;overflow:auto}.dvn textarea{width:100%;min-height:92px;box-sizing:border-box;background:#0F1114;color:#ECE7DD;border:1px solid #33373D;border-radius:8px;padding:8px;font:inherit;resize:vertical}
.dvn .row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.dvn .k{background:#22262B;border:1px solid #33373D;color:#ddd;border-radius:20px;padding:3px 10px;cursor:pointer}.dvn .k.on{border-color:#E0473A;color:#fff;background:#3A1F1C}
.dvn .btn{background:#ECE7DD;color:#16191D;border:0;border-radius:8px;padding:7px 11px;cursor:pointer;font-weight:600}.dvn .btn.g{background:#22262B;color:#ECE7DD;border:1px solid #3A3D42;font-weight:500}.dvn .btn.r{background:#E0473A;color:#fff}
.dvn .ctx{color:#8E8A82;font:11px ui-monospace,Menlo,monospace;word-break:break-all;margin-top:6px}
.dvn .it{border:1px solid #2C2F34;border-radius:9px;padding:8px;margin-bottom:8px}.dvn .it .h{display:flex;gap:6px;align-items:center;font-size:11px;color:#9A968E}.dvn .it .t{margin:5px 0;white-space:pre-wrap}
.dvn .it select{background:#22262B;color:#ddd;border:1px solid #33373D;border-radius:6px;font-size:11px}.dvn .it .a{display:flex;gap:6px;flex-wrap:wrap}.dvn .it .a button{font-size:11px;padding:4px 8px}
.dvn .tag{padding:1px 7px;border-radius:9px;background:#3A1F1C;color:#F2A49A}.dvn .it.done{opacity:.55}
.dvn-ov{position:fixed;inset:0;z-index:2147482999;cursor:crosshair;background:rgba(10,12,15,.18)}.dvn-ov .hint{position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#16191D;color:#fff;padding:6px 12px;border-radius:8px;font:13px "Golos Text",sans-serif}
.dvn-m{position:absolute;border:2px solid #E0473A;background:rgba(224,71,58,.12);border-radius:4px;pointer-events:none;box-shadow:0 0 0 1px rgba(0,0,0,.4)}
.dvn-m i{position:absolute;left:-2px;top:-22px;background:#E0473A;color:#fff;font:600 11px/1 "Golos Text",sans-serif;padding:4px 6px;border-radius:4px 4px 4px 0;white-space:nowrap;font-style:normal;max-width:260px;overflow:hidden;text-overflow:ellipsis}
.dvn-layer{position:absolute;left:0;top:0;width:0;height:0;z-index:2147482998;pointer-events:none}
.dvn-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#16191D;color:#fff;padding:8px 14px;border-radius:9px;z-index:2147483001;font:13px "Golos Text",sans-serif}`;document.head.appendChild(s)}
function toast(t){css();const d=document.createElement("div");d.className="dvn-toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function ctx(){const c={route:route(),w:innerWidth,h:innerHeight,sy:Math.round(scrollY),ua:navigator.userAgent.slice(0,120),at:new Date().toISOString()};
  try{const cv=document.querySelector(".hallwrap canvas");if(cv&&cv.__mz){const P=cv.__mz.P;c.museum={x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+(P.y||0).toFixed(2),yaw:+(cv.__mz.C.yaw||0).toFixed(2),hall:window.__curHallName||window.__curHall||""}}}catch(e){}if(ERRS.length)c.errors=ERRS.slice();return c}
async function isAdmin(){if(admin===true)return true;try{admin=!!(window.Backend&&Backend.isAdmin&&await Backend.isAdmin())}catch(e){admin=false}
  if(admin){try{localStorage.setItem(OK,"1")}catch(e){}}return admin}
async function sync(){if(!(window.Backend&&Backend.devNotes))return;try{const r=await Backend.devNotes.list();if(!r)return;remote=true;const m={};notes.forEach(n=>m[n.id]=n);r.forEach(n=>{if(!m[n.id]||(n.updated_at||"")>(m[n.id].updated_at||""))m[n.id]=n});notes=Object.values(m).sort((a,b)=>(b.created_at||"").localeCompare(a.created_at||""));store(notes);if(el)render()}catch(e){}}
function push(n){if(remote&&window.Backend&&Backend.devNotes)Backend.devNotes.save(n).catch(()=>toast("Сервер не принял заметку — она сохранена в браузере"))}
/* отметки: координаты в документе (x,y,w,h) + доля экрана — чтобы найти место и при другом размере окна */
function drawMarks(){if(!layer){layer=document.createElement("div");layer.className="dvn-layer";document.body.appendChild(layer)}layer.innerHTML="";if(!el)return;
  const r=route(),show=[];draft.marks.forEach((m,i)=>show.push([m,"новая · "+(i+1)]));
  if(tab==="list")notes.filter(n=>n.route===r&&n.status!=="done").forEach(n=>(n.marks||[]).forEach(m=>show.push([m,(KINDS[n.kind]||"")+": "+n.text.split("\n")[0]])));
  show.forEach(([m,t])=>{const d=document.createElement("div");d.className="dvn-m";d.style.cssText=`left:${m.x}px;top:${m.y}px;width:${m.w}px;height:${m.h}px`;d.innerHTML=`<i>${esc(t)}</i>`;layer.appendChild(d)})}
function pick(){if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}css();ov=document.createElement("div");ov.className="dvn-ov";ov.innerHTML='<div class="hint">Обведите рамкой, на что обратить внимание · Esc — отмена</div>';document.body.appendChild(ov);el.style.display="none";
  let s=null,box=null;const end=()=>{ov.remove();ov=null;el.style.display="";drawMarks()};
  ov.addEventListener("pointerdown",e=>{e.preventDefault();ov.setPointerCapture(e.pointerId);s=[e.clientX,e.clientY];box=document.createElement("div");box.className="dvn-m";box.style.position="fixed";ov.appendChild(box)});
  ov.addEventListener("pointermove",e=>{if(!s)return;const x=Math.min(s[0],e.clientX),y=Math.min(s[1],e.clientY);box.style.cssText=`position:fixed;left:${x}px;top:${y}px;width:${Math.abs(e.clientX-s[0])}px;height:${Math.abs(e.clientY-s[1])}px`});
  ov.addEventListener("pointerup",e=>{if(!s)return;let x=Math.min(s[0],e.clientX),y=Math.min(s[1],e.clientY),w=Math.abs(e.clientX-s[0]),h=Math.abs(e.clientY-s[1]);
    if(w<8&&h<8){ov.style.display="none";const t=document.elementFromPoint(e.clientX,e.clientY);ov.style.display="";if(t&&t!==document.body){const r=t.getBoundingClientRect();x=r.left;y=r.top;w=Math.max(20,r.width);h=Math.max(20,r.height);draft.els.push({sel:selOf(t),text:(t.innerText||t.alt||t.title||"").trim().slice(0,80)})}else{x-=30;y-=30;w=h=60}}
    draft.marks.push({x:Math.round(x+scrollX),y:Math.round(y+scrollY),w:Math.round(w),h:Math.round(h),fx:+(x/innerWidth).toFixed(3),fy:+(y/innerHeight).toFixed(3),vw:innerWidth,vh:innerHeight});end();render()});
  const k=e=>{if(e.key==="Escape"){e.stopPropagation();document.removeEventListener("keydown",k,true);end()}};document.addEventListener("keydown",k,true)}
function selOf(el){const out=[];while(el&&el.nodeType===1&&el!==document.body&&out.length<5){let p=el.tagName.toLowerCase();if(el.id){out.unshift(p+"#"+el.id);break}const c=[...el.classList].filter(x=>!/^(on|hit|open)$/.test(x)).slice(0,2);if(c.length)p+="."+c.join(".");const sib=el.parentElement?[...el.parentElement.children].filter(x=>x.tagName===el.tagName):[];if(sib.length>1)p+=`:nth-of-type(${sib.indexOf(el)+1})`;out.unshift(p);el=el.parentElement}return out.join(" > ")}
function shot(){try{const cv=document.querySelector(".hallwrap canvas");if(cv&&cv.__mz&&cv.__mz.shot){draft.shot=cv.__mz.shot(560);render();toast(draft.shot?"Снимок 3D-сцены добавлен":"Снимок не получился")}else toast("Снимок есть только в музее (3D)")}catch(e){toast("Снимок не получился")}}
function save(){const text=(el.querySelector("textarea").value||"").trim();if(!text&&!draft.marks.length){toast("Напишите, что не так, или отметьте место");return}
    if(editId){const n=notes.find(x=>x.id===editId);if(n){Object.assign(n,{text,kind:draft.kind,pri:draft.pri,marks:draft.marks,els:draft.els,shot:draft.shot||n.shot||"",updated_at:new Date().toISOString()});store(notes);push(n)}editId=null;draft={text:"",kind:draft.kind,marks:[],pri:2,shot:"",els:[]};toast("Заметка обновлена");tab="list";render();return}
  const c=ctx();if(draft.els.length)c.els=draft.els;const n={id:"n"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),route:route(),text,kind:draft.kind,pri:draft.pri,status:"new",marks:draft.marks,els:draft.els,shot:draft.shot,ctx:c,created_at:new Date().toISOString(),updated_at:new Date().toISOString()};
  notes.unshift(n);if(!store2())return;push(n);draft={text:"",kind:draft.kind,marks:[],pri:2,shot:"",els:[]};toast("Заметка в бэклоге");tab="list";render()}
function store2(){try{localStorage.setItem(KEY,JSON.stringify(notes));return true}catch(e){const n=notes.find(x=>x.shot);if(n){n.shot="";try{localStorage.setItem(KEY,JSON.stringify(notes));toast("Места мало: снимок у старой заметки удалён");return true}catch(e2){}}toast("Не сохранилось: в браузере нет места");notes.shift();return false}}
function forClaude(){const open=notes.filter(n=>n.status!=="done").sort((a,b)=>(a.pri||2)-(b.pri||2));let o="Правки для сайта «Хроники энтузиаста» (из заметок разработчика). Сделай по порядку, после каждой — коротко что сделано.\n\n";
  open.forEach((n,i)=>{o+=`${i+1}. [${PRI[n.pri||2]} · ${KINDS[n.kind]||n.kind}] ${n.text}\n   Где: #${n.route}`;if(n.ctx&&n.ctx.museum)o+=` · музей: ${n.ctx.museum.hall}, x ${n.ctx.museum.x}, z ${n.ctx.museum.z}`;if(n.els&&n.els.length)o+=` · элемент: ${n.els.map(e=>e.sel+(e.text?` («${e.text}»)`:"")).join("; ")}`;if(n.ctx&&n.ctx.errors)o+=`\n   Ошибки на странице: ${n.ctx.errors.join(" | ")}`;o+="\n"});return o}
function md(){const by=notes.filter(n=>n.status!=="done");let o="# Бэклог правок — «Хроники энтузиаста»\n\n"+new Date().toLocaleString("ru-RU")+" · открытых: "+by.length+"\n\n";
  notes.forEach((n,i)=>{o+=`## ${i+1}. [${PRI[n.pri||2]} · ${KINDS[n.kind]||n.kind}] ${n.text.split("\n")[0].slice(0,80)}\n\n- Статус: ${ST[n.status]||n.status}\n- Страница: #${n.route}\n- Когда: ${new Date(n.created_at).toLocaleString("ru-RU")}\n`;
    if(n.ctx&&n.ctx.museum)o+=`- Музей: ${n.ctx.museum.hall} · x ${n.ctx.museum.x}, z ${n.ctx.museum.z}\n`;if(n.ctx)o+=`- Окно: ${n.ctx.w}×${n.ctx.h}, прокрутка ${n.ctx.sy}\n`;
    (n.els||[]).forEach(e=>o+=`- Элемент: \`${e.sel}\`${e.text?` — «${e.text}»`:""}\n`);if(n.ctx&&n.ctx.errors)o+=`- Ошибки: ${n.ctx.errors.join(" | ")}\n`;if(n.shot)o+=`- Есть снимок 3D-сцены (в бэклоге сайта)\n`;(n.marks||[]).forEach((m,j)=>o+=`- Отметка ${j+1}: x ${m.x}, y ${m.y}, ${m.w}×${m.h} (≈${Math.round(m.fx*100)}% / ${Math.round(m.fy*100)}% экрана ${m.vw}×${m.vh})\n`);o+="\n"+n.text+"\n\n"});return o}
function dl(){const b=new Blob([md()],{type:"text/markdown"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="backlog-"+new Date().toISOString().slice(0,10)+".md";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}

/* этап 59: «Сбои и скорость» — что случилось у посетителей (server/schema15.sql) */
let ER={st:"",rows:[],days:14,open:{}};
async function errLoad(){ER.st="load";render();try{const r=await Backend.clientLog.list(null,ER.days);ER.st=r===false?"noschema":r===null?"noadmin":"ok";ER.rows=r||[]}catch(e){ER.st="fail"}if(tab==="err")render()}
function errGroups(){const g={};ER.rows.filter(r=>r.kind==="error").forEach(r=>{const k=r.msg+"|"+r.src;const x=g[k]||(g[k]={k,msg:r.msg,src:r.src,stack:r.stack,ids:[],vids:new Set(),dev:{},ver:{},hall:{},last:r.at});x.ids.push(r.id);x.vids.add(r.vid);x.dev[r.dev.split(" · ").slice(0,3).join(" · ")]=1;x.ver[r.ver]=1;if(r.hall)x.hall[r.hall]=1;if(r.at>x.last)x.last=r.at});return Object.values(g).sort((a,b)=>b.vids.size-a.vids.size||b.ids.length-a.ids.length)}
const med=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)]};
function perfSum(){const P=ER.rows.filter(r=>r.kind==="perf"&&r.fps!=null);const by={};P.forEach(r=>{const d=/^телефон/.test(r.dev)?"Телефоны и планшеты":"Компьютеры";(by[d]=by[d]||[]).push(r)});
  const hall={},HP=by["Телефоны и планшеты"]||P;HP.forEach(r=>{const hl=(r.data&&r.data.halls)||{};Object.keys(hl).forEach(k=>(hall[k]=hall[k]||[]).push(hl[k]))});return {P,by,hall}}
function errHtml(){if(ER.st==="load"||!ER.st)return '<div class="ctx">Загружаю…</div>';if(ER.st==="noschema")return '<div class="ctx">Журнала ещё нет на сервере: выполните server/schema15.sql в Supabase → SQL Editor.</div>';
  if(ER.st==="noadmin")return '<div class="ctx">Журнал виден только администратору.</div>';if(ER.st==="fail")return '<div class="ctx">Сервер не ответил. Попробуйте позже.</div>';
  const G=errGroups(),S=perfSum();let o=`<div class="row">${[1,7,14,30].map(d=>`<button class="k ${ER.days===d?"on":""}" data-ea="days" data-g="${d}">${d===1?"сутки":d+" дн."}</button>`).join("")}<button class="btn g" data-ea="claude">Для Claude</button></div>`;
  o+=`<b>Скорость</b><div class="ctx" style="margin-bottom:6px">${S.P.length?`замеров: ${S.P.length} (по одному-два за визит в музей)`:"замеров пока нет"}</div>`;
  Object.keys(S.by).forEach(d=>{const a=S.by[d],f=med(a.map(r=>r.fps)),sl=med(a.map(r=>(r.data&&r.data.slow)||0));o+=`<div class="it"><div class="h"><span class="tag">${esc(d)}</span><span>${a.length} замеров</span></div><div class="t">обычно ${Math.round(f)} кадров/с · ${Math.round(sl*100)}% кадров дольше 50 мс${f<25?" — медленно":f<40?" — терпимо":" — хорошо"}</div></div>`});
  const hs=Object.keys(S.hall).map(k=>[k,med(S.hall[k]),S.hall[k].length]).sort((a,b)=>a[1]-b[1]).slice(0,8);if(hs.length)o+=`<div class="ctx" style="margin:0 0 10px">${S.by["Телефоны и планшеты"]?"на телефонах ":""}самые медленные залы: ${hs.map(h=>`${esc(h[0])} ${h[1]} к/с`).join(" · ")}</div>`;
  o+=`<b>Сбои</b><div class="ctx" style="margin-bottom:6px">${G.length?`разных: ${G.length}`:"за этот срок сбоев нет"}</div>`;
  G.forEach((x,i)=>{o+=`<div class="it"><div class="h"><span class="tag">${x.vids.size} чел.</span><span>${x.ids.length} раз</span><span>${new Date(x.last).toLocaleString("ru-RU")}</span></div><div class="t">${esc(x.msg)}</div><div class="ctx">${esc(x.src)}<br>${esc(Object.keys(x.dev).slice(0,3).join("; "))}<br>версия музея: ${esc(Object.keys(x.ver).join(", ")||"?")}${Object.keys(x.hall).length?" · зал: "+esc(Object.keys(x.hall).slice(0,4).join(", ")):""}</div>
    ${ER.open[i]&&x.stack?`<div class="ctx" style="white-space:pre-wrap">${esc(x.stack)}</div>`:""}<div class="a">${x.stack?`<button class="btn g" data-ea="stack" data-g="${i}">${ER.open[i]?"Скрыть":"Подробнее"}</button>`:""}<button class="btn g" data-ea="del" data-g="${i}" title="Убрать из журнала, когда исправлено">Исправлено — убрать</button></div></div>`});
  return o}
function errText(){const G=errGroups(),S=perfSum();let o=`Журнал сайта «Хроники энтузиаста» за ${ER.days} дн. Разбери сбои и медленные места, исправь по порядку.\n\nСКОРОСТЬ\n`;
  Object.keys(S.by).forEach(d=>{const a=S.by[d];o+=`- ${d}: ${a.length} замеров, медиана ${Math.round(med(a.map(r=>r.fps)))} к/с; видеокарты: ${[...new Set(a.map(r=>r.gpu))].slice(0,5).join("; ")}\n`});
  Object.keys(S.hall).map(k=>[k,med(S.hall[k])]).sort((a,b)=>a[1]-b[1]).slice(0,10).forEach(h=>o+=`  зал ${h[0]}: ${h[1]} к/с\n`);
  o+=`\nСБОИ\n`;G.forEach((x,i)=>{o+=`${i+1}. ${x.msg}\n   где: ${x.src} · ${x.vids.size} чел., ${x.ids.length} раз · версия ${Object.keys(x.ver).join(",")} · ${Object.keys(x.dev).slice(0,3).join("; ")}${Object.keys(x.hall).length?" · зал "+Object.keys(x.hall).join(","):""}\n${x.stack?"   "+x.stack.split("\n").slice(0,6).join("\n   ")+"\n":""}`});return o}
async function errAct(a,g){if(a==="days"){ER.days=+g;errLoad();return}if(a==="stack"){ER.open[g]=!ER.open[g];render();return}
  if(a==="claude"){const t=errText();navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>toast("Скопировано — вставьте в чат с Claude"),()=>toast("Не удалось скопировать"));return}
  if(a==="del"){const x=errGroups()[+g];if(!x)return;try{await Backend.clientLog.del(x.ids);ER.rows=ER.rows.filter(r=>x.ids.indexOf(r.id)<0);toast("Убрано из журнала");render()}catch(e){toast("Сервер не принял")}}}
function render(){if(!el)return;const r=route(),open=notes.filter(n=>n.status!=="done").length;
  el.querySelector(".tabs").innerHTML=`<button data-t="new" class="${tab==="new"?"on":""}">Новая заметка</button><button data-t="list" class="${tab==="list"?"on":""}">Бэклог (${open})</button>${window.Backend&&Backend.clientLog?`<button data-t="err" class="${tab==="err"?"on":""}">Сбои и скорость</button>`:""}`;
  const bd=el.querySelector(".bd");
  if(tab==="err"){bd.innerHTML=errHtml();drawMarks();return}
  if(tab==="new"){const c=ctx();bd.innerHTML=`<textarea placeholder="Что вы видите и что нужно сделать: удалить, поправить, переделать…">${esc(draft.text)}</textarea>
    <div class="row">${Object.keys(KINDS).map(k=>`<button class="k ${draft.kind===k?"on":""}" data-k="${k}">${KINDS[k]}</button>`).join("")}</div>
    <div class="row">${Object.keys(PRI).map(k=>`<button class="k ${+draft.pri===+k?"on":""}" data-p="${k}">${PRI[k]}</button>`).join("")}</div>
    <div class="row"><button class="btn g" data-a="pick" title="Обведите рамкой или просто кликните по элементу">⌖ Отметить на экране</button>${c.museum?'<button class="btn g" data-a="shot">📷 Снимок 3D</button>':""}${draft.marks.length?`<button class="btn g" data-a="unmark">Снять отметки (${draft.marks.length})</button>`:""}</div>
    ${draft.shot?`<img src="${draft.shot}" alt="" style="width:100%;border-radius:8px;margin:2px 0 6px">`:""}${draft.els.length?`<div class="ctx">Элементы: ${draft.els.map(e=>esc(e.sel)).join("<br>")}</div>`:""}
    <div class="row"><button class="btn r" data-a="save">${editId?"Сохранить изменения":"Сохранить в бэклог"}</button>${editId?'<button class="btn g" data-a="cancel">Отмена</button>':""}<span class="ctx" style="align-self:center">Ctrl+Enter</span></div>
    <div class="ctx">#${esc(c.route)} · ${c.w}×${c.h}${c.museum?` · ${esc(c.museum.hall)} x ${c.museum.x} z ${c.museum.z}`:""}<br>${remote?"сохраняется на сервере и в браузере":"сохраняется в браузере (для сервера — server/schema7.sql)"}</div>`;
    const ta=bd.querySelector("textarea");ta.addEventListener("input",e=>draft.text=e.target.value);ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();save()}});setTimeout(()=>ta.focus(),0)}
  else{const list=notes.filter(n=>(!flt.here||n.route===r)&&(flt.done||n.status!=="done")).sort((a,b)=>(a.status==="done")-(b.status==="done")||(a.pri||2)-(b.pri||2)||(a.route===r?-1:0)-(b.route===r?-1:0));
    bd.innerHTML=`<div class="row"><button class="k ${flt.here?"on":""}" data-f="here">только эта страница</button><button class="k ${flt.done?"on":""}" data-f="done">показывать готовые</button></div><div class="row"><button class="btn g" data-a="claude" title="Список открытых правок, готовый для отправки Claude">Для Claude</button><button class="btn g" data-a="md">Скачать .md</button><button class="btn g" data-a="copy">Скопировать</button></div>`+(list.length?list.map(n=>`<div class="it ${n.status==="done"?"done":""}" data-id="${n.id}">
      <div class="h"><span class="tag">${esc(KINDS[n.kind]||n.kind)}</span><span>${esc(PRI[n.pri||2])}</span><span>#${esc(n.route)}</span><span>${new Date(n.created_at).toLocaleDateString("ru-RU")}</span>${n.marks&&n.marks.length?`<span>⌖${n.marks.length}</span>`:""}</div>
      <div class="t">${esc(n.text)}</div>${n.shot?`<img src="${n.shot}" alt="" style="width:100%;border-radius:6px;margin-bottom:6px">`:""}<div class="a"><select data-s>${Object.keys(ST).map(k=>`<option value="${k}" ${n.status===k?"selected":""}>${ST[k]}</option>`).join("")}</select>
      <button class="btn g" data-a="go">Показать</button>${n.ctx&&n.ctx.museum?`<button class="btn g" data-a="fix">Править на месте (F8)</button>`:""}<button class="btn g" data-a="edit">Изменить</button><button class="btn g" data-a="del">Удалить</button></div></div>`).join(""):'<div class="ctx">Бэклог пуст.</div>')}
  drawMarks()}
function goNote(n){const show=()=>{const m=(n.marks||[])[0];if(m)scrollTo({top:Math.max(0,m.y-120),behavior:"smooth"});
    try{const cv=document.querySelector(".hallwrap canvas");if(n.ctx&&n.ctx.museum&&cv&&cv.__mz){cv.__mz.P.x=n.ctx.museum.x;cv.__mz.P.z=n.ctx.museum.z;if(n.ctx.museum.yaw!=null){cv.__mz.C.yaw=n.ctx.museum.yaw;cv.__mz.P.yaw=n.ctx.museum.yaw}}}catch(e){}drawMarks()};
  if(route()!==n.route){location.hash="#"+n.route;setTimeout(show,1800)}else show()}
function open(){css();if(el){el.remove();el=null;drawMarks();return}if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}
  el=document.createElement("div");el.className="dvn";el.innerHTML=`<header><b>Заметка для разработчика</b><span class="ctx" style="margin:0">F9</span><button class="x" title="Закрыть">×</button></header><div class="tabs"></div><div class="bd"></div>`;document.body.appendChild(el);
  el.addEventListener("keydown",e=>{if(e.key==="Escape"){open();return}e.stopPropagation()});el.addEventListener("keyup",e=>e.stopPropagation());
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.classList.contains("x")){open();return}if(b.dataset.t){tab=b.dataset.t;if(tab==="err")errLoad();render();return}if(b.dataset.ea){errAct(b.dataset.ea,b.dataset.g);return}if(b.dataset.k){draft.kind=b.dataset.k;render();return}if(b.dataset.p){draft.pri=+b.dataset.p;render();return}if(b.dataset.f){flt[b.dataset.f]=!flt[b.dataset.f];render();return}
    const a=b.dataset.a,it=b.closest(".it"),n=it&&notes.find(x=>x.id===it.dataset.id);
    if(a==="shot")shot();else if(a==="cancel"){editId=null;draft={text:"",kind:"bug",marks:[],pri:2,shot:"",els:[]};render()}
    else if(a==="claude"){const t=forClaude();navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>toast("Скопировано — вставьте в чат с Claude"),()=>dl())}
    else if(a==="edit"&&n){editId=n.id;draft={text:n.text,kind:n.kind,marks:(n.marks||[]).slice(),pri:n.pri||2,shot:n.shot||"",els:(n.els||[]).slice()};tab="new";render()}
    else if(a==="pick")pick();else if(a==="unmark"){draft.marks=[];draft.els=[];render()}else if(a==="save")save();else if(a==="md")dl();
    else if(a==="copy"){navigator.clipboard&&navigator.clipboard.writeText(md()).then(()=>toast("Бэклог скопирован"),()=>dl())}
    else if(a==="go"&&n)goNote(n);else if(a==="fix"&&n){goNote(n);if(el){el.remove();el=null}setTimeout(()=>{try{const cv=document.querySelector(".hallwrap canvas");if(cv&&cv.__mz&&cv.__mz.pmEdit)cv.__mz.pmEdit(true)}catch(e){}},route()!==n.route?2600:500)}else if(a==="del"&&n){if(!confirm("Удалить заметку?"))return;notes=notes.filter(x=>x!==n);store(notes);if(remote)Backend.devNotes.del(n.id).catch(()=>{});render()}});
  el.addEventListener("change",e=>{if(!e.target.matches("[data-s]"))return;const n=notes.find(x=>x.id===e.target.closest(".it").dataset.id);if(!n)return;n.status=e.target.value;n.updated_at=new Date().toISOString();store(notes);push(n);render()});
  /* перетаскивание окна за заголовок */
  const hd=el.querySelector("header");let d0=null;hd.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;const r=el.getBoundingClientRect();d0=[e.clientX-r.left,e.clientY-r.top];hd.setPointerCapture(e.pointerId)});
  hd.addEventListener("pointermove",e=>{if(!d0)return;el.style.left=Math.max(0,e.clientX-d0[0])+"px";el.style.top=Math.max(0,e.clientY-d0[1])+"px";el.style.right="auto"});hd.addEventListener("pointerup",()=>d0=null);
  render();sync()}
window.addEventListener("keydown",async e=>{if(e.key!=="F9"&&e.code!=="F9")return;e.preventDefault();e.stopPropagation();
  const ok=await isAdmin();if(!ok){toast(window.Backend?"Заметки разработчика — только для администратора. Войдите под своим аккаунтом.":"Заметки разработчика недоступны: нет связи с сервером");return}open()},true);
window.addEventListener("hashchange",()=>{if(el)render()});
window.DevNotes={open:()=>isAdmin().then(ok=>ok&&open()),list:()=>notes.slice(),md};
})();
