/* Набор музея, вынесенный из museum.js (этап 59): процедурные текстуры, картины, таблички. Без зависимостей от музея; загружается до museum.js. */
(function(){
"use strict";
/* ---------- процедурные текстуры ---------- */
function cnv(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c}
function noise(g,w,h,a){const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const r=(Math.random()-.5)*a;d[i]+=r;d[i+1]+=r;d[i+2]+=r}g.putImageData(im,0,0)}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=x=>Math.max(0,Math.min(255,Math.round(x*k)));return `rgb(${f(r)},${f(g)},${f(b)})`}
const TEX={
 planks:()=>cnv(512,512,(g,w,h)=>{for(let i=0;i<8;i++){const y=i*64;g.fillStyle=shade("#9C7A55",.85+Math.random()*.3);g.fillRect(0,y,w,64);for(let k=0;k<30;k++){g.strokeStyle="rgba(60,40,20,.12)";g.beginPath();g.moveTo(0,y+Math.random()*64);g.bezierCurveTo(w*.3,y+Math.random()*64,w*.6,y+Math.random()*64,w,y+Math.random()*64);g.stroke()}g.fillStyle="rgba(40,25,10,.5)";g.fillRect(0,y,w,2);const x=Math.random()*w;g.fillRect(x,y,2,64)}noise(g,w,h,14)}),
 darkwood:()=>cnv(512,512,(g,w,h)=>{for(let i=0;i<8;i++){const y=i*64;g.fillStyle=shade("#4A3424",.8+Math.random()*.3);g.fillRect(0,y,w,64);g.fillStyle="rgba(0,0,0,.45)";g.fillRect(0,y,w,2)}noise(g,w,h,12)}),
 parquet:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#8E6440";g.fillRect(0,0,w,h);const L=96,W=24;for(let col=-1;col<w/L+2;col++)for(let row=-2;row<h/W+4;row++){const x=col*L,y=row*W*2+(col%2?W:0);
   g.save();g.translate(x,y);g.fillStyle=shade("#A9774A",.78+Math.random()*.34);g.beginPath();g.moveTo(0,0);g.lineTo(L/2,L/2);g.lineTo(L/2,L/2+W);g.lineTo(0,W);g.closePath();g.fill();g.strokeStyle="rgba(50,28,10,.55)";g.stroke();
   g.fillStyle=shade("#A9774A",.78+Math.random()*.34);g.beginPath();g.moveTo(L/2,L/2);g.lineTo(L,0);g.lineTo(L,W);g.lineTo(L/2,L/2+W);g.closePath();g.fill();g.stroke();g.restore()}noise(g,w,h,9)}),
 concrete:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#BDBCB8";g.fillRect(0,0,w,h);noise(g,w,h,26);g.strokeStyle="rgba(0,0,0,.08)";g.strokeRect(0,0,w,h)}),
 concreteLight:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#D3D2CE";g.fillRect(0,0,w,h);noise(g,w,h,18)}),
 concreteDark:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#2A2C30";g.fillRect(0,0,w,h);noise(g,w,h,18);g.strokeStyle="rgba(255,255,255,.04)";g.strokeRect(0,0,w,h)}),
 stone:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#2A2426";g.fillRect(0,0,w,h);noise(g,w,h,22);g.strokeStyle="rgba(0,0,0,.4)";for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}}),
 tiles:()=>cnv(512,512,(g,w,h)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?"#D9DDE1":"#CDD2D7";g.fillRect(x*64,y*64,64,64)}g.strokeStyle="rgba(0,0,0,.15)";for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}noise(g,w,h,8)}),
 /* этап 7: облицовка стен супермаркета — светлые панели с тонкими швами и серый цоколь */
 smwall:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#DCE2E7";g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const gr=g.createLinearGradient(i*128,0,i*128+128,0);gr.addColorStop(0,"rgba(255,255,255,.35)");gr.addColorStop(1,"rgba(150,160,170,.12)");g.fillStyle=gr;g.fillRect(i*128,0,128,h)}g.fillStyle="rgba(90,100,110,.35)";for(let i=0;i<=4;i++)g.fillRect(i*128-1,0,2,h);noise(g,w,h,4)}),
 smtiles:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#ECECE8";g.fillRect(0,0,w,h);g.strokeStyle="rgba(0,0,0,.12)";for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}noise(g,w,h,6)}),
 /* этап 6: резиновое покрытие плитами по метру и синий ковролин входной зоны */
 rubber:()=>cnv(256,256,(g,w,h)=>{g.fillStyle="#26272A";g.fillRect(0,0,w,h);noise(g,w,h,16);g.fillStyle="rgba(255,255,255,.05)";for(let i=0;i<420;i++)g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5);g.strokeStyle="rgba(0,0,0,.55)";g.lineWidth=2;g.strokeRect(1,1,w-2,h-2)}),
 carpet:()=>cnv(256,256,(g,w,h)=>{g.fillStyle="#2E4F9E";g.fillRect(0,0,w,h);noise(g,w,h,26)}),
 /* этап 9: светлый дуб «ёлочкой» (квартира; 512 px ≈ 2,4 м) и светлая каменная плитка 60 см (коридор) */
 oak:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#C9A273";g.fillRect(0,0,w,h);const L=96,W=24;for(let col=-1;col<w/L+2;col++)for(let row=-2;row<h/W+4;row++){const x=col*L,y=row*W*2+(col%2?W:0);
   g.save();g.translate(x,y);const p=(a,b)=>{g.fillStyle=shade("#D6B184",.86+Math.random()*.2);g.beginPath();a();g.closePath();g.fill();g.strokeStyle="rgba(110,78,44,.42)";g.lineWidth=1.2;g.stroke();
     g.strokeStyle="rgba(140,100,60,.12)";for(let k=0;k<3;k++){g.beginPath();b(k);g.stroke()}};
   p(()=>{g.moveTo(0,0);g.lineTo(L/2,L/2);g.lineTo(L/2,L/2+W);g.lineTo(0,W)},k=>{g.moveTo(2,5+k*6);g.lineTo(L/2-2,L/2+5+k*6)});
   p(()=>{g.moveTo(L/2,L/2);g.lineTo(L,0);g.lineTo(L,W);g.lineTo(L/2,L/2+W)},k=>{g.moveTo(L/2+2,L/2+5+k*6);g.lineTo(L-2,5+k*6)});g.restore()}noise(g,w,h,7)}),
 /* этап 10: тёплый светлый дубовый ламинат прямыми досками (≈20 см × 1,3 м, вдоль v; 512 px ≈ 2,4 м), стыки вразбежку */
 lam:()=>cnv(512,512,(g,w,h)=>{const PW=43;for(let c=0;c<12;c++){const x=c*PW;let y=-((c*173)%280);while(y<h){const L=260+Math.random()*60;
     g.fillStyle=shade("#CDA673",.86+Math.random()*.2);g.fillRect(x,y,PW,L);
     for(let k=0;k<7;k++){g.strokeStyle=`rgba(${Math.random()<.5?"120,82,44":"230,200,150"},${.1+Math.random()*.14})`;g.lineWidth=.8+Math.random()*1.4;const x0=x+3+Math.random()*(PW-6);g.beginPath();g.moveTo(x0,y);g.bezierCurveTo(x0+(Math.random()-.5)*8,y+L*.3,x0+(Math.random()-.5)*8,y+L*.7,x0+(Math.random()-.5)*6,y+L);g.stroke()}
     if(Math.random()<.5){g.fillStyle="rgba(110,70,35,.22)";g.beginPath();g.ellipse(x+PW/2,y+L*Math.random(),3,7,0,0,7);g.fill()}
     g.fillStyle="rgba(90,60,30,.45)";g.fillRect(x,y,PW,1.5);y+=L}
   g.fillStyle="rgba(90,60,30,.35)";g.fillRect(x,0,1.5,h)}noise(g,w,h,6)}),
 ctile:()=>cnv(512,512,(g,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=shade("#D8D3CA",.95+Math.random()*.08);g.fillRect(x*128,y*128,128,128);g.fillStyle="rgba(120,110,100,.06)";for(let k=0;k<30;k++)g.fillRect(x*128+Math.random()*120,y*128+Math.random()*120,2+Math.random()*6,1.5)}
   g.strokeStyle="rgba(90,84,76,.38)";g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}noise(g,w,h,6)}),
 /* этап 48: обои и плитка квартир по фото: геометрические «кубы» детской, старые светлые обои, жёлтая кафельная плитка, серый керамогранит, плитка под дерево, плитка со звёздами, линолеум, терракотовая плитка */
 cubes:()=>cnv(512,512,(g,w,h)=>{g.fillStyle="#F2F1EC";g.fillRect(0,0,w,h);const C=["#2E8A8C","#E8B43A","#6A6A6A","#2E8A8C","#9FCFD0"];let k=0;for(let y=0;y<h;y+=64)for(let x=((y/64)%2)*32;x<w;x+=64){const c=C[(k++*7)%C.length];if(k%3===0)continue;
   g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+24,y+12);g.lineTo(x+24,y+40);g.lineTo(x,y+28);g.fill();g.fillStyle=shade(c,.75);g.beginPath();g.moveTo(x+24,y+12);g.lineTo(x+48,y);g.lineTo(x+48,y+28);g.lineTo(x+24,y+40);g.fill();
   g.strokeStyle="#3A3A3A";g.lineWidth=1.2;g.beginPath();g.moveTo(x+30,y+44);g.lineTo(x+44,y+52);g.stroke()}noise(g,w,h,5)}),
 sovpaper:(base)=>cnv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle="rgba(140,120,90,.16)";for(let y=0;y<h;y+=32)for(let x=(y/32%2)*16;x<w;x+=32){g.beginPath();g.ellipse(x,y,5,8,0,0,7);g.fill();g.fillRect(x-1,y+8,2,8)}g.strokeStyle="rgba(150,130,100,.12)";for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}noise(g,w,h,8)}),
 ytile:()=>cnv(256,256,(g,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=shade("#E4D96A",.92+Math.random()*.12);g.fillRect(x*64,y*64,64,64)}g.strokeStyle="rgba(120,110,60,.5)";g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}noise(g,w,h,6)}),
 gstone:(base)=>cnv(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(${Math.random()<.5?255:40},${Math.random()<.5?255:40},${Math.random()<.5?255:40},.06)`;g.lineWidth=1+Math.random()*2;g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.bezierCurveTo(x+40,y+20,x+80,y-30,x+140,y+10);g.stroke()}
   g.strokeStyle="rgba(0,0,0,.18)";g.lineWidth=2;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();noise(g,w,h,10)}),
 wtile:()=>cnv(256,512,(g,w,h)=>{for(let x=0;x<2;x++){g.fillStyle=shade("#B08A62",.9+Math.random()*.15);g.fillRect(x*128,0,128,h);for(let k=0;k<26;k++){g.strokeStyle=`rgba(90,60,30,${.08+Math.random()*.12})`;g.lineWidth=1+Math.random()*2;const x0=x*128+Math.random()*128;g.beginPath();g.moveTo(x0,0);g.bezierCurveTo(x0+8,h*.3,x0-8,h*.7,x0+4,h);g.stroke()}}g.fillStyle="rgba(60,40,20,.4)";g.fillRect(127,0,2,h);g.fillRect(0,0,w,2);noise(g,w,h,6)}),
 startile:()=>cnv(256,256,(g,w,h)=>{g.fillStyle="#E9E7E2";g.fillRect(0,0,w,h);g.fillStyle="#4A4A4C";for(let y=0;y<2;y++)for(let x=0;x<2;x++){const cx=x*128+64,cy=y*128+64;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a-.18)*44,cy+Math.sin(a-.18)*44);g.lineTo(cx+Math.cos(a)*58,cy+Math.sin(a)*58);g.lineTo(cx+Math.cos(a+.18)*44,cy+Math.sin(a+.18)*44);g.fill()}
   [[x*128,y*128],[x*128+128,y*128],[x*128,y*128+128],[x*128+128,y*128+128]].forEach(([qx,qy])=>{g.beginPath();g.arc(qx,qy,12,0,7);g.fill()})}g.strokeStyle="rgba(0,0,0,.2)";g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);noise(g,w,h,6)}),
 hlstone:()=>cnv(256,256,(g,w,h)=>{g.fillStyle="#6E6A66";g.fillRect(0,0,w,h);g.strokeStyle="#4A4846";g.lineWidth=2;g.strokeRect(1,1,126,254);g.strokeRect(129,1,126,254);noise(g,w,h,10)}),
 lino:()=>cnv(256,256,(g,w,h)=>{g.fillStyle="#E8E2D6";g.fillRect(0,0,w,h);g.strokeStyle="rgba(150,120,110,.55)";g.lineWidth=3;for(let y=0;y<2;y++)for(let x=0;x<2;x++){const cx=x*128+64,cy=y*128+64;g.beginPath();g.arc(cx,cy,40,0,7);g.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.ellipse(cx+Math.cos(a)*40,cy+Math.sin(a)*40,14,6,a,0,7);g.stroke()}}g.strokeStyle="rgba(150,120,110,.3)";g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);noise(g,w,h,8)}),
 ttile:()=>cnv(256,256,(g,w,h)=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=shade("#B4643A",.88+Math.random()*.2);g.fillRect(x*128,y*128,128,128);const gr=g.createRadialGradient(x*128+64,y*128+64,10,x*128+64,y*128+64,90);gr.addColorStop(0,"rgba(255,200,150,.18)");gr.addColorStop(1,"rgba(60,20,0,.15)");g.fillStyle=gr;g.fillRect(x*128,y*128,128,128)}
   g.strokeStyle="rgba(240,220,190,.6)";g.lineWidth=3;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}noise(g,w,h,8)}),
 plaster:(base)=>cnv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);noise(g,w,h,10)}),
 paper1:(base)=>cnv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle="rgba(120,90,60,.12)";for(let y=0;y<h;y+=32)for(let x=(y/32%2)*16;x<w;x+=32){g.beginPath();g.arc(x,y,4,0,7);g.fill()}g.fillStyle="rgba(120,90,60,.07)";for(let x=0;x<w;x+=64)g.fillRect(x,0,10,h);noise(g,w,h,8)}),
 paper2:(base)=>cnv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.strokeStyle="rgba(210,200,160,.14)";g.lineWidth=2;for(let x=0;x<w;x+=32){g.beginPath();for(let y=0;y<=h;y+=8)g.lineTo(x+Math.sin(y/20)*6,y);g.stroke()}noise(g,w,h,8)}),
 paper3:(base)=>cnv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle="rgba(255,255,255,.18)";for(let x=0;x<w;x+=24)g.fillRect(x,0,8,h);noise(g,w,h,8)}),
 damask:(base)=>cnv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle="rgba(0,0,0,.12)";for(let y=0;y<h;y+=64)for(let x=((y/64)%2)*32;x<w;x+=64){g.beginPath();g.ellipse(x,y,14,24,0,0,7);g.fill();g.beginPath();g.ellipse(x,y,5,9,0,0,7);g.fillStyle="rgba(255,220,180,.06)";g.fill();g.fillStyle="rgba(0,0,0,.12)"}noise(g,w,h,8)})
};
function painting(seed,w=512,h=384){let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  return cnv(w,h,(g)=>{const sky=g.createLinearGradient(0,0,0,h);const hue=Math.floor(r()*60)+20;sky.addColorStop(0,`hsl(${hue+180},${20+r()*20}%,${55+r()*20}%)`);sky.addColorStop(1,`hsl(${hue},${30+r()*20}%,${70+r()*15}%)`);g.fillStyle=sky;g.fillRect(0,0,w,h);
   const hy=h*(.5+r()*.25);for(let i=0;i<3;i++){g.fillStyle=`hsl(${hue+i*20},${25+r()*20}%,${25+i*10+r()*10}%)`;g.beginPath();g.moveTo(0,hy+i*20);for(let x=0;x<=w;x+=16)g.lineTo(x,hy+i*24+Math.sin(x/(40+r()*60)+r()*6)*(12+r()*16));g.lineTo(w,h);g.lineTo(0,h);g.fill()}
   for(let i=0;i<220;i++){g.fillStyle=`hsla(${hue+r()*60},30%,${30+r()*50}%,.08)`;g.fillRect(r()*w,r()*h,4+r()*16,2+r()*6)}
   g.fillStyle="rgba(0,0,0,.18)";g.fillRect(0,0,w,h*.02);noise(g,w,h,10)})}
function rothko(seed){let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  return cnv(256,384,(g,w,h)=>{const base=[`#2a1416`,`#1f1a26`,`#2b1d12`,`#141c1c`][Math.floor(r()*4)];g.fillStyle=base;g.fillRect(0,0,w,h);
   for(let i=0;i<2;i++){g.fillStyle=`rgba(${80+r()*60},${20+r()*30},${30+r()*40},.55)`;g.filter="blur(6px)";g.fillRect(20,20+i*h*.48,w-40,h*.42);g.filter="none"}noise(g,w,h,8)})}
function textCanvas(title,body,opt={}){
  const W=opt.w||1024,H=opt.h||640;const cv_=cnv(W,H,(g)=>{g.fillStyle=opt.bg||"#FBFBFA";g.fillRect(0,0,W,H);g.fillStyle=opt.fg||"#16191D";
   g.font=`${opt.ts||54}px ${opt.font||"Literata, Georgia, serif"}`;let y=opt.pad||80;const pad=opt.pad||80;
   const wrap=(t,size,lh)=>{g.font=`${size}px ${opt.font||"Literata, Georgia, serif"}`;const words=String(t).split(/\s+/);let line="";words.forEach(wd=>{const test=line?line+" "+wd:wd;if(g.measureText(test).width>W-pad*2){g.fillText(line,pad,y);y+=lh;line=wd}else line=test});if(line){g.fillText(line,pad,y);y+=lh}};
   if(title){wrap(title,opt.ts||54,(opt.ts||54)*1.25);y+=18}
   if(body){g.fillStyle=opt.fg2||opt.fg||"#2A2E33";wrap(body,opt.bs||34,(opt.bs||34)*1.45)}});if(opt.nosign)cv_.__nosign=1;return cv_}
function plaqueCanvas(name,sub,seen,c){return drawPlaque(c||document.createElement("canvas"),name,sub,seen)}
function drawPlaque(c,name,sub,seen){c.width=512;c.height=200;const g=c.getContext("2d"),w=512,h=200;g.fillStyle="#F5F3EE";g.fillRect(0,0,w,h);g.strokeStyle="rgba(0,0,0,.2)";g.strokeRect(1,1,w-2,h-2);g.fillStyle="#1A1D21";g.font="500 30px Golos Text, sans-serif";
  const words=name.split(" ");let line="",y=52;words.forEach(wd=>{const t=line?line+" "+wd:wd;if(g.measureText(t).width>w-76){g.fillText(line,20,y);y+=36;line=wd}else line=t});g.fillText(line,20,y);
  g.fillStyle="#5E666E";g.font="20px JetBrains Mono, monospace";g.fillText(sub+(seen?" · вы видели":""),20,h-22);
  /* отметка «уже видели»: маленький кружок с галочкой в углу таблички */
  if(seen){g.fillStyle="#E03A1E";g.beginPath();g.arc(w-30,32,14,0,7);g.fill();g.strokeStyle="#FFFFFF";g.lineWidth=3.5;g.beginPath();g.moveTo(w-37,32);g.lineTo(w-32,38);g.lineTo(w-22,26);g.stroke()}
  return c}

window.MuseumKit={cnv,noise,shade,TEX,painting,rothko,textCanvas,plaqueCanvas,drawPlaque};
})();
