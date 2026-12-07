/* Заметки разработчика: F9 открывает окно (только администратор). Текст + отметки рамкой на экране → бэклог правок.
   Хранение: localStorage всегда; если на сервере есть таблица dev_notes (server/schema7.sql) — ещё и там. */
(function(){
const KEY="cv2_devnotes",OK="cv2_dev_ok";
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return []}};
const store=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const KINDS={bug:"Ошибка",del:"Удалить",fix:"Правка",idea:"Идея"},ST={new:"новая",work:"в работе",done:"готово"};
const route=()=>(location.hash||"#").slice(1)||"home";
let notes=load(),el=null,ov=null,layer=null,draft={text:"",kind:"bug",marks:[]},tab="new",admin=null,remote=false;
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
  try{const cv=document.querySelector(".hallwrap canvas");if(cv&&cv.__mz){const P=cv.__mz.P;c.museum={x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+(P.y||0).toFixed(2),hall:window.__curHallName||window.__curHall||""}}}catch(e){}return c}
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
  ov.addEventListener("pointerup",e=>{if(!s)return;let x=Math.min(s[0],e.clientX),y=Math.min(s[1],e.clientY),w=Math.abs(e.clientX-s[0]),h=Math.abs(e.clientY-s[1]);if(w<8&&h<8){x-=30;y-=30;w=h=60}
    draft.marks.push({x:Math.round(x+scrollX),y:Math.round(y+scrollY),w:Math.round(w),h:Math.round(h),fx:+(x/innerWidth).toFixed(3),fy:+(y/innerHeight).toFixed(3),vw:innerWidth,vh:innerHeight});end();render()});
  const k=e=>{if(e.key==="Escape"){e.stopPropagation();document.removeEventListener("keydown",k,true);end()}};document.addEventListener("keydown",k,true)}
function save(){const text=(el.querySelector("textarea").value||"").trim();if(!text&&!draft.marks.length){toast("Напишите, что не так, или отметьте место");return}
  const n={id:"n"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),route:route(),text,kind:draft.kind,status:"new",marks:draft.marks,ctx:ctx(),created_at:new Date().toISOString(),updated_at:new Date().toISOString()};
  notes.unshift(n);store(notes);push(n);draft={text:"",kind:draft.kind,marks:[]};toast("Заметка в бэклоге");tab="list";render()}
function md(){const by=notes.filter(n=>n.status!=="done");let o="# Бэклог правок — «Хроники энтузиаста»\n\n"+new Date().toLocaleString("ru-RU")+" · открытых: "+by.length+"\n\n";
  notes.forEach((n,i)=>{o+=`## ${i+1}. [${KINDS[n.kind]||n.kind}] ${n.text.split("\n")[0].slice(0,80)}\n\n- Статус: ${ST[n.status]||n.status}\n- Страница: #${n.route}\n- Когда: ${new Date(n.created_at).toLocaleString("ru-RU")}\n`;
    if(n.ctx&&n.ctx.museum)o+=`- Музей: ${n.ctx.museum.hall} · x ${n.ctx.museum.x}, z ${n.ctx.museum.z}\n`;if(n.ctx)o+=`- Окно: ${n.ctx.w}×${n.ctx.h}, прокрутка ${n.ctx.sy}\n`;
    (n.marks||[]).forEach((m,j)=>o+=`- Отметка ${j+1}: x ${m.x}, y ${m.y}, ${m.w}×${m.h} (≈${Math.round(m.fx*100)}% / ${Math.round(m.fy*100)}% экрана ${m.vw}×${m.vh})\n`);o+="\n"+n.text+"\n\n"});return o}
function dl(){const b=new Blob([md()],{type:"text/markdown"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="backlog-"+new Date().toISOString().slice(0,10)+".md";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function render(){if(!el)return;const r=route(),open=notes.filter(n=>n.status!=="done").length;
  el.querySelector(".tabs").innerHTML=`<button data-t="new" class="${tab==="new"?"on":""}">Новая заметка</button><button data-t="list" class="${tab==="list"?"on":""}">Бэклог (${open})</button>`;
  const bd=el.querySelector(".bd");
  if(tab==="new"){const c=ctx();bd.innerHTML=`<textarea placeholder="Что вы видите и что нужно сделать: удалить, поправить, переделать…">${esc(draft.text)}</textarea>
    <div class="row">${Object.keys(KINDS).map(k=>`<button class="k ${draft.kind===k?"on":""}" data-k="${k}">${KINDS[k]}</button>`).join("")}</div>
    <div class="row"><button class="btn g" data-a="pick">⌖ Отметить на экране</button>${draft.marks.length?`<button class="btn g" data-a="unmark">Снять отметки (${draft.marks.length})</button>`:""}</div>
    <div class="row"><button class="btn r" data-a="save">Сохранить в бэклог</button></div>
    <div class="ctx">#${esc(c.route)} · ${c.w}×${c.h}${c.museum?` · ${esc(c.museum.hall)} x ${c.museum.x} z ${c.museum.z}`:""}<br>${remote?"сохраняется на сервере и в браузере":"сохраняется в браузере (для сервера — server/schema7.sql)"}</div>`;
    bd.querySelector("textarea").addEventListener("input",e=>draft.text=e.target.value)}
  else{const list=notes.slice().sort((a,b)=>(a.status==="done")-(b.status==="done")||(a.route===r?-1:0)-(b.route===r?-1:0));
    bd.innerHTML=`<div class="row"><button class="btn g" data-a="md">Скачать .md</button><button class="btn g" data-a="copy">Скопировать</button></div>`+(list.length?list.map(n=>`<div class="it ${n.status==="done"?"done":""}" data-id="${n.id}">
      <div class="h"><span class="tag">${esc(KINDS[n.kind]||n.kind)}</span><span>#${esc(n.route)}</span><span>${new Date(n.created_at).toLocaleDateString("ru-RU")}</span>${n.marks&&n.marks.length?`<span>⌖${n.marks.length}</span>`:""}</div>
      <div class="t">${esc(n.text)}</div><div class="a"><select data-s>${Object.keys(ST).map(k=>`<option value="${k}" ${n.status===k?"selected":""}>${ST[k]}</option>`).join("")}</select>
      <button class="btn g" data-a="go">Показать</button><button class="btn g" data-a="del">Удалить</button></div></div>`).join(""):'<div class="ctx">Бэклог пуст.</div>')}
  drawMarks()}
function goNote(n){const show=()=>{const m=(n.marks||[])[0];if(m)scrollTo({top:Math.max(0,m.y-120),behavior:"smooth"});
    try{const cv=document.querySelector(".hallwrap canvas");if(n.ctx&&n.ctx.museum&&cv&&cv.__mz){cv.__mz.P.x=n.ctx.museum.x;cv.__mz.P.z=n.ctx.museum.z}}catch(e){}drawMarks()};
  if(route()!==n.route){location.hash="#"+n.route;setTimeout(show,1800)}else show()}
function open(){css();if(el){el.remove();el=null;drawMarks();return}if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}
  el=document.createElement("div");el.className="dvn";el.innerHTML=`<header><b>Заметка для разработчика</b><span class="ctx" style="margin:0">F9</span><button class="x" title="Закрыть">×</button></header><div class="tabs"></div><div class="bd"></div>`;document.body.appendChild(el);
  el.addEventListener("keydown",e=>e.stopPropagation());el.addEventListener("keyup",e=>e.stopPropagation());
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.classList.contains("x")){open();return}if(b.dataset.t){tab=b.dataset.t;render();return}if(b.dataset.k){draft.kind=b.dataset.k;render();return}
    const a=b.dataset.a,it=b.closest(".it"),n=it&&notes.find(x=>x.id===it.dataset.id);
    if(a==="pick")pick();else if(a==="unmark"){draft.marks=[];render()}else if(a==="save")save();else if(a==="md")dl();
    else if(a==="copy"){navigator.clipboard&&navigator.clipboard.writeText(md()).then(()=>toast("Бэклог скопирован"),()=>dl())}
    else if(a==="go"&&n)goNote(n);else if(a==="del"&&n){if(!confirm("Удалить заметку?"))return;notes=notes.filter(x=>x!==n);store(notes);if(remote)Backend.devNotes.del(n.id).catch(()=>{});render()}});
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
