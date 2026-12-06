/* Этап 28. Графы книги на главной странице вместо условной карты эмбеддингов.
   Четыре графа, все собраны из данных сайта: кто с кем в одних записях (и чьи копии), растворение связей Viktor по ходу книги,
   записи «рядом по смыслу», записи, которые связывают вернувшиеся вещи. Узлы можно тянуть, наведение показывает подпись, нажатие открывает. */
window.Graphs=(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* копии: двойник → чей (по документу 1 и записям) */
const COPY={v1:["viktor"],dfather:["father"],team:["hottie","da"],vn:["viktor","n"],ncopy:["n"],vv:["viktor","valentina"],v2:["viktor"],mom:["john"],vm:["viktor","mark"],vl:["viktor","lina"],vera1:["vera"],five:["viktor"]};
const DCOL={s:"#77776F",m:"#C9A24A",c:"#B0302A",x:"#D8D2C4"},DLAB={s:"сам",m:"сам и копия",c:"копия",x:"связи нет"};
function build(kind,A){const BOOK=A.BOOK,BY=A.BY,G=A.GROUPS,gcol=e=>{try{return G[A.group(e)].color}catch(x){return "#888"}};
  if(kind==="people"){const C=(window.CHRON||[]).filter(c=>c.main||c.kind==="double"||(c.a.length+c.s.length)>=8);const N=C.map(c=>({id:c.k,label:c.name,r:4+Math.sqrt(c.a.length+c.s.length)*1.3,col:c.kind==="double"?"#3F6B4E":(c.k==="viktor"?"#B0302A":"#2A2420"),ring:c.kind==="double",go:c.chat?"msgs:"+c.chat:(c.first?"e"+c.first:null),info:`${c.kind==="double"?"двойник":"человек"} · записей ${c.a.length+c.s.length}`}));
    const ids=new Set(N.map(n=>n.id)),E=[];const ent=c=>new Set([...c.a,...c.s]);
    for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=ent(C[i]),b=ent(C[j]);let w=0;a.forEach(x=>{if(b.has(x))w++});if(w>=4)E.push({a:C[i].k,b:C[j].k,w,col:"rgba(42,36,32,.16)"})}
    Object.entries(COPY).forEach(([d,os])=>os.forEach(o=>{if(ids.has(d)&&ids.has(o))E.push({a:d,b:o,w:6,col:"rgba(63,107,78,.85)",dash:true,label:"копия"})}));
    return {N,E,legend:[["#2A2420","человек"],["#3F6B4E","двойник (кольцо)"],["rgba(63,107,78,.85)","пунктир — чья копия"],["rgba(42,36,32,.3)","линия — вместе в записях (толще — чаще)"]],note:"Кто с кем оказывается в одних записях — и чьи копии появляются рядом с людьми. Нажмите на имя, чтобы открыть переписку или первую запись."}}
  if(kind==="diss"){const D=(window.Stats&&Stats.DISS)||[];const N=[{id:"viktor",label:"Viktor",r:16,col:"#B0302A",fixed:true,go:"e1"}];const E=[];
    D.forEach(([who,steps])=>{N.push({id:who,label:who,r:8,col:"#2A2420",steps,info:""});E.push({a:"viktor",b:who,w:4,steps})});
    return {N,E,slider:true,legend:Object.keys(DCOL).map(k=>[DCOL[k],DLAB[k]]),note:"Десять связей Viktor и кто их ведёт к выбранной записи: он сам, он вместе с копией или уже только копия. Двигайте ползунок по книге; нажатие на имя открывает запись, где связь сменилась."}}
  if(kind==="near"){const near=(window.BOOKDATA&&BOOKDATA.near)||{};const N=BOOK.map(e=>({id:"e"+e.n,label:`${e.n} · ${e.t}`,short:String(e.n),r:4.5,col:gcol(e),go:"e"+e.n,info:e.who||""}));const seen=new Set(),E=[];
    Object.entries(near).forEach(([a,l])=>(l||[]).forEach(b=>{const k=[+a,+b].sort((x,y)=>x-y).join("-");if(seen.has(k)||!BY[a]||!BY[b])return;seen.add(k);E.push({a:"e"+a,b:"e"+b,w:1,col:"rgba(42,36,32,.14)"})}));
    return {N,E,legend:Object.entries(G).map(([k,g])=>[g.color,g.name]),note:"Каждая запись связана с четырьмя самыми близкими по смыслу. Сгущения — темы, которые книга повторяет. Цвет — голос записи."}}
  if(kind==="objs"){const O=(window.BOOKDATA&&BOOKDATA.objs)||[];const W={},names={};O.forEach(o=>(o.to||[]).forEach(t=>{if(!BY[o.n]||!BY[t]||t===o.n)return;const k=[o.n,t].sort((x,y)=>x-y).join("-");W[k]=(W[k]||0)+1;(names[k]=names[k]||[]).push(o.name)}));
    const deg={};Object.keys(W).forEach(k=>k.split("-").forEach(n=>deg[n]=(deg[n]||0)+W[k]));
    const N=BOOK.filter(e=>deg[e.n]).map(e=>({id:"e"+e.n,label:`${e.n} · ${e.t}`,short:String(e.n),r:3.5+Math.sqrt(deg[e.n])*1.4,col:gcol(e),go:"e"+e.n,info:`вещей возвращается: ${deg[e.n]}`}));
    const E=Object.entries(W).map(([k,w])=>{const [a,b]=k.split("-");return {a:"e"+a,b:"e"+b,w,col:"rgba(176,48,42,.22)",label:names[k].slice(0,3).join(", ")+(names[k].length>3?"…":"")}});
    return {N,E,legend:Object.entries(G).map(([k,g])=>[g.color,g.name]).concat([["rgba(176,48,42,.5)","линия — вещь из одной записи возвращается в другой"]]),note:"Вещи книги возвращаются: кружка, тетрадь, коробки. Линия соединяет запись, где вещь появилась, с записью, куда она вернулась. Наведите на линию узла — увидите вещи."}}}
const TABS=[["people","Люди и двойники"],["diss","Растворение связей"],["near","Рядом по смыслу"],["objs","Вещи возвращаются"]];
function stateAt(steps,n){let s=null;for(const st of steps){if(st[0]<=n)s=st;else break}return s}
function mount(host){const A=window.__APP;if(!A||!host)return;
  host.className="gbox";host.innerHTML=`<div class="g-head"><div class="eyebrow">графы книги · ${A.BOOK.length} записей · ${(window.CHRON||[]).length} персонажей · ${((window.BOOKDATA||{}).objs||[]).length} вещей</div><h1>Год Viktor в&nbsp;графах</h1>
   <div class="g-tabs" role="tablist" aria-label="Графы">${TABS.map(([k,t],i)=>`<button type="button" role="tab" data-g="${k}" aria-selected="${i===0}">${t}</button>`).join("")}</div><p class="g-note" id="gNote"></p></div>
   <canvas class="g-cv" id="gCv" aria-label="Граф: узлы можно перетаскивать"></canvas><div class="g-tip" id="gTip" hidden></div>
   <div class="g-foot"><div class="g-leg" id="gLeg"></div><div class="g-sl" id="gSl" hidden><label>Запись <b id="gSlN">154</b> <input type="range" min="1" max="154" value="154" id="gSlR" aria-label="Запись книги"></label><button type="button" class="etg" id="gPlay">▶ по книге</button></div><button type="button" class="estart" data-open="1">Начать с первой записи →</button></div>`;
  const cv=host.querySelector("#gCv"),g=cv.getContext("2d"),tip=host.querySelector("#gTip");let W=0,H=0,dpr=1,G=null,nodes=[],edges=[],byId={},raf=0,alpha=1,drag=null,hover=null,slN=154,play=0,alive=true;
  function size(){const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  function load(kind){G=build(kind,A);let s=13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
    nodes=G.N.map((n,i)=>Object.assign({x:W/2+(rnd()-.5)*W*.6,y:H/2+(rnd()-.5)*H*.6,vx:0,vy:0},n));byId={};nodes.forEach(n=>byId[n.id]=n);
    if(kind==="diss"){const c=byId.viktor;c.x=W/2;c.y=H/2;nodes.slice(1).forEach((n,i,a)=>{const t=i/a.length*Math.PI*2;n.x=W/2+Math.cos(t)*Math.min(W,H)*.36;n.y=H/2+Math.sin(t)*Math.min(W,H)*.36;n.fixed=true})}
    edges=G.E.map(e=>Object.assign({s:byId[e.a],t:byId[e.b]},e)).filter(e=>e.s&&e.t);
    host.querySelector("#gNote").textContent=G.note;host.querySelector("#gLeg").innerHTML=G.legend.map(([c,t])=>`<span><i style="background:${c}"></i>${esc(t)}</span>`).join("");
    host.querySelector("#gSl").hidden=!G.slider;alpha=1;for(let i=0;i<300;i++)tick();alpha=.15;kick()}
  function tick(){const k=nodes.length;if(!k)return;const kk=Math.sqrt(W*H/k)*(k>100?.62:.85),T=Math.max(1.5,alpha*Math.min(W,H)*.08);
    nodes.forEach(n=>{n.dx=0;n.dy=0});
    for(let i=0;i<k;i++){const a=nodes[i];for(let j=i+1;j<k;j++){const b=nodes[j];let dx=a.x-b.x,dy=a.y-b.y,d=Math.sqrt(dx*dx+dy*dy)||.1;if(d>kk*4)continue;const f=kk*kk/d/d;a.dx+=dx*f;a.dy+=dy*f;b.dx-=dx*f;b.dy-=dy*f}}
    edges.forEach(e=>{const dx=e.t.x-e.s.x,dy=e.t.y-e.s.y,d=Math.sqrt(dx*dx+dy*dy)||.1,f=d/kk*Math.min(2.5,.35+Math.sqrt(e.w)*.25)*(e.dash?1.4:1);e.s.dx+=dx*f*.5;e.s.dy+=dy*f*.5;e.t.dx-=dx*f*.5;e.t.dy-=dy*f*.5});
    nodes.forEach(n=>{n.dx+=(W/2-n.x)*(k>100?.04:.025);n.dy+=(H/2-n.y)*(k>100?.04:.025)*(W/H);if(n.fixed||n===drag)return;const L=Math.sqrt(n.dx*n.dx+n.dy*n.dy)||1,m=Math.min(L,T);n.x+=n.dx/L*m;n.y+=n.dy/L*m;
      const pad=n.r+4+(n.label&&k<=60?Math.min(120,n.label.length*6.2):0);n.x=Math.max(n.r+4,Math.min(W-pad,n.x));n.y=Math.max(n.r+6,Math.min(H-n.r-6,n.y))});alpha=Math.max(.02,alpha*.985)}
  function draw(){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const hv=hover;
    edges.forEach(e=>{let col=e.col,lw=Math.min(6,.6+Math.sqrt(e.w)*.7);if(e.steps){const st=stateAt(e.steps,slN);col=st?DCOL[st[1]]:"rgba(0,0,0,.08)";lw=st&&st[1]!=="x"?5:2}
      const on=hv&&(e.s===hv||e.t===hv);g.globalAlpha=hv&&!on?.25:1;g.strokeStyle=on&&!e.steps?"#B0302A":col;g.lineWidth=on?lw+1:lw;g.setLineDash(e.dash?[5,4]:[]);g.beginPath();g.moveTo(e.s.x,e.s.y);g.lineTo(e.t.x,e.t.y);g.stroke()});g.setLineDash([]);g.globalAlpha=1;
    const near=hv?new Set(edges.filter(e=>e.s===hv||e.t===hv).flatMap(e=>[e.s,e.t])):null;
    nodes.forEach(n=>{const dim=near&&!near.has(n);g.globalAlpha=dim?.3:1;g.beginPath();g.arc(n.x,n.y,n.r,0,Math.PI*2);g.fillStyle=n.ring?"#F4F1EA":n.col;g.fill();if(n.ring){g.lineWidth=2.5;g.strokeStyle=n.col;g.stroke()}
      if(n.steps){const st=stateAt(n.steps,slN);g.lineWidth=3;g.strokeStyle=st?DCOL[st[1]]:"#ccc";g.stroke()}
      const big=nodes.length<=60||n===hv||(near&&near.has(n));if(big){g.fillStyle="#1E1A16";g.font=`${n===hv?600:500} ${nodes.length>60?11:12.5}px Golos Text,system-ui,sans-serif`;g.textBaseline="middle";g.fillText(nodes.length>60&&n!==hv?n.short:n.label,n.x+n.r+4,n.y)}});g.globalAlpha=1}
  function loop(){raf=0;if(!alive||!cv.isConnected){alive=false;return}if(alpha>.03||drag){for(let i=0;i<(reduce?40:2);i++)tick()}draw();if(play){slN=Math.min(154,slN+.5);if(slN>=154)stopPlay();host.querySelector("#gSlR").value=Math.round(slN);host.querySelector("#gSlN").textContent=Math.round(slN)}
    if((alpha>.03||drag||play)&&!reduce)raf=requestAnimationFrame(loop)}
  function kick(){if(reduce){for(let i=0;i<300;i++)tick();draw();return}if(!raf)raf=requestAnimationFrame(loop)}
  function stopPlay(){play=0;host.querySelector("#gPlay").textContent="▶ по книге"}
  const pos=ev=>{const r=cv.getBoundingClientRect();return [ev.clientX-r.left,ev.clientY-r.top]};
  const hit=(x,y)=>{let b=null,bd=1e9;nodes.forEach(n=>{const d=Math.hypot(n.x-x,n.y-y);if(d<Math.max(n.r+4,10)&&d<bd){bd=d;b=n}});return b};
  let downAt=null;
  cv.addEventListener("pointerdown",ev=>{const [x,y]=pos(ev);const n=hit(x,y);downAt=[x,y,n];if(n){drag=n;cv.setPointerCapture(ev.pointerId);alpha=Math.max(alpha,.3);kick()}});
  cv.addEventListener("pointermove",ev=>{const [x,y]=pos(ev);if(drag){drag.x=x;drag.y=y;kick();return}const n=hit(x,y);if(n!==hover){hover=n;draw();cv.style.cursor=n?"pointer":"default"}
    if(n){let t=`<b>${esc(n.label)}</b>`;if(n.steps){const st=stateAt(n.steps,slN);t+=`<br>${st?esc(DLAB[st[1]]+" · "+st[2]):"связи ещё нет"}`}else if(n.info)t+=`<br>${esc(n.info)}`;
      if(G&&G.E[0]&&G.E[0].label&&!n.steps){const ls=edges.filter(e=>(e.s===n||e.t===n)&&e.label&&e.label!=="копия").slice(0,3).map(e=>esc(e.label));if(ls.length)t+=`<br><span>${ls.join("<br>")}</span>`}
      tip.innerHTML=t;tip.hidden=false;tip.style.left=Math.min(W-220,x+14)+"px";tip.style.top=(y+14)+"px"}else tip.hidden=true});
  cv.addEventListener("pointerup",ev=>{const [x,y]=pos(ev);const was=drag;drag=null;if(downAt&&downAt[2]&&Math.hypot(x-downAt[0],y-downAt[1])<5){const n=downAt[2];let go=n.go;if(n.steps){const st=stateAt(n.steps,slN);if(st)go="e"+st[0]}if(go){if(/^e\d+$/.test(go))A.openUnit(+go.slice(1));else A.go(go)}}downAt=null;if(was)kick()});
  cv.addEventListener("pointerleave",()=>{hover=null;tip.hidden=true;draw()});
  host.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{host.querySelectorAll("[data-g]").forEach(x=>x.setAttribute("aria-selected",String(x===b)));stopPlay();load(b.dataset.g)});
  host.querySelector("#gSlR").oninput=ev=>{slN=+ev.target.value;host.querySelector("#gSlN").textContent=slN;stopPlay();draw()};
  host.querySelector("#gPlay").onclick=()=>{if(play){stopPlay();return}play=1;if(slN>=154)slN=1;host.querySelector("#gPlay").textContent="❚❚ пауза";if(!raf)raf=requestAnimationFrame(loop)};
  const ro=new ResizeObserver(()=>{const ow=W,oh=H;size();if(ow&&oh)nodes.forEach(n=>{n.x*=W/ow;n.y*=H/oh});draw()});ro.observe(cv);size();load("people");
  try{A.cleanup().push(()=>{alive=false;ro.disconnect();if(raf)cancelAnimationFrame(raf)})}catch(e){}}
const CSS=`.gbox{position:relative;background:var(--sheet,#fff);border:1px solid var(--line,#ddd);border-radius:2px;padding:20px 22px 14px;display:flex;flex-direction:column;gap:10px}
.gbox h1{margin:4px 0 6px;font-size:clamp(28px,4vw,44px)}.g-tabs{display:flex;gap:6px;flex-wrap:wrap}.g-tabs button{min-height:36px;padding:6px 12px;border:1px solid var(--line,#ccc);background:transparent;border-radius:2px;font:inherit;font-size:14px;cursor:pointer;color:var(--muted)}
.g-tabs button[aria-selected=true]{background:var(--ink,#16191D);color:var(--paper,#fff);border-color:var(--ink,#16191D)}.g-note{margin:4px 0 0;color:var(--muted);font-size:14.5px;max-width:72ch}
.g-cv{width:100%;height:min(62vh,560px);display:block;touch-action:none;background:radial-gradient(circle at 50% 50%,rgba(0,0,0,.025),transparent 70%)}
.g-tip{position:absolute;z-index:3;pointer-events:none;background:#16191D;color:#F4EFE6;padding:8px 10px;border-radius:2px;font-size:13px;line-height:1.4;max-width:240px}.g-tip span{color:#C9B98F}
.g-foot{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between}.g-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:var(--muted)}.g-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
.g-sl[hidden]{display:none!important}.g-sl{display:flex;gap:10px;align-items:center;font-size:13.5px}.g-sl input{width:min(260px,50vw);vertical-align:middle}`;
function css(){if(document.getElementById("graphsCss"))return;const s=document.createElement("style");s.id="graphsCss";s.textContent=CSS;document.head.appendChild(s)}
return {mount:h=>{css();mount(h)}};
})();
