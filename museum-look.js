/* Облик людей в музее, вынесенный из museum.js (этап 59): строки облика, палитра, люди Rocketbox, лица, кубическая фигура. Загружается до museum.js. */
(function(){
"use strict";
const LOOK_RE=/^[mf][sp][tn][hn][0-9a-f]{36}$/;
const LOOK_KEYS=["hat","top","bot","shoe","hair","skin"];
const PAL={
 hat:[["2a5f6b","морская волна"],["c8553d","терракотовый"],["e0a030","горчичный"],["2e5eaa","синий"],["1e2a3a","тёмно-синий"],["f2f0ea","белый"],["2b2d31","графитовый"],["b23a48","малиновый"],["5b8c5a","зелёный"]],
 top:[["3f7f8e","бирюзовый"],["c8553d","терракотовый"],["e0a030","горчичный"],["2e5eaa","синий"],["5b8c5a","зелёный"],["7a4e8c","сливовый"],["d8d3c8","овсяный"],["2b2d31","графитовый"],["b23a48","малиновый"]],
 bot:[["2f3438","графитовый"],["3b4a6b","деним"],["6b5b4b","коричневый"],["8a8f94","серый"],["1e2a3a","тёмно-синий"],["5e6b3e","оливковый"],["a8743b","песочный"],["7a2e35","винный"],["e9e4da","кремовый"]],
 shoe:[["1b1d20","чёрный"],["f2f0ea","белый"],["7a4a2a","коричневый"],["3b4a6b","синий"],["c8553d","терракотовый"],["8a8f94","серый"],["2e5eaa","ярко-синий"],["d9b44a","жёлтый"]],
 hair:[["1c1a18","чёрный"],["3a2a1e","тёмно-каштановый"],["6b4630","каштановый"],["a0703f","русый"],["d9b46a","светлый"],["b5532e","рыжий"],["8c8c8c","седой"],["ededed","белый"]],
 skin:[["f1dcc6","светлый"],["e6d2ba","светло-бежевый"],["d2ae8c","бежевый"],["b98a63","смуглый"],["8e6043","тёмный"],["5e3e2c","очень тёмный"]]};
const LOOK_DEF={m:{p:"m",b:"p",t:"n",h:"h",c:{hat:"2a5f6b",top:"3f7f8e",bot:"2f3438",shoe:"1b1d20",hair:"3a2a1e",skin:"e6d2ba"}},
  f:{p:"f",b:"s",t:"n",h:"n",c:{hat:"b23a48",top:"c8553d",bot:"1e2a3a",shoe:"1b1d20",hair:"6b4630",skin:"e6d2ba"}}};
/* этап 41: люди для облика (модели Rocketbox); «cube» — прежняя кубическая фигура с цветами */
/* этап 44: состав людей — на верхнем уровне, чтобы файлы своего человека начинали грузиться ещё до входа в музей */
const AVD={m08:{f:"Male_Adult_08",t:"m014",op:1,s:"m",n:"голубая рубашка"},m14:{f:"Male_Adult_14",t:"m012",s:"m",n:"серая рубашка"},
      m02:{f:"Male_Adult_02",t:"m003",op:1,s:"m",n:"бежевый свитер"},m10:{f:"Male_Adult_10",t:"m024",op:1,s:"m",n:"красная олимпийка"},
      m12:{f:"Male_Adult_12",t:"m007",s:"m",n:"джинсовая куртка"},m13:{f:"Male_Adult_13",t:"m010",s:"m",n:"свитер с ромбами"},
      b02:{f:"Business_Male_02",t:"m008",op:1,s:"m",n:"костюм"},fold:{f:"Business_Male_02",t:"m008",op:1,s:"m",n:"отец",head:"m008old_head_color.jpg",opx:"m008old_opacity_color.png"},m01:{f:"Male_Adult_01",t:"m002",op:1,s:"m",n:"полосатый джемпер"},
      w08:{f:"Male_Adult_08",t:"m014",op:1,s:"m",n:"белая льняная рубашка",body:"w08_body_color.jpg"},
      vh:{f:"Male_Adult_01",t:"m002",op:1,s:"m",n:"Виталий",head:"vh2_head_color.jpg",opx:"vh2_opacity_color.png",own:1},
      f01:{f:"Female_Adult_01",t:"f001",op:1,s:"f",n:"розовая рубашка"},f02:{f:"Female_Adult_02",t:"f002",op:1,s:"f",n:"белая блузка"},
      f07:{f:"Female_Adult_07",t:"f007",op:1,s:"f",n:"коричневый жакет"},f13:{f:"Female_Adult_13",t:"f019",op:1,s:"f",n:"серый жилет"},
      f17:{f:"Female_Adult_17",t:"f006",op:1,s:"f",n:"зелёная футболка"}};
const AV_UI=[["m08","голубая рубашка"],["m14","серая рубашка"],["m02","бежевый свитер"],["m10","красная олимпийка"],["m12","джинсовая куртка"],["m13","свитер с ромбами"],["b02","костюм"],["m01","полосатый джемпер"],["f01","розовая рубашка"],["f02","белая блузка"],["f07","коричневый жакет"],["f13","серый жилет"],["f17","зелёная футболка"]];
/* этап 42: гардероб (одежда — тело модели) и головы; «vh» — голова автора сайта, только для него */
const AV_WEAR=AV_UI.concat([["w08","белая льняная рубашка"]]),AV_HEAD=AV_UI.concat([["vh","Виталий"]]);
const AV_FACE=[["eyeS","Глаза: размер"],["eyeX","Глаза: посадка"],["brow","Брови: высота"],["nose","Нос: размер"],["mouth","Рот: ширина"],["lips","Губы: полнота"],["cheek","Скулы"],["jaw","Челюсть: ширина"],["chin","Подбородок"],["head","Голова: размер"]];
const avSex=k=>k[0]==="f"?"f":"m";
function avPartsOf(v){if(typeof v!=="string"||v==="cube")return null;const p=v.split(".");const b=p[0],h=p[1]||p[0],f=(p[2]||"").padEnd(10,"8").slice(0,10);if(!AV_WEAR.some(a=>a[0]===b)||!AV_HEAD.some(a=>a[0]===h)||avSex(b)!==avSex(h)||!/^[0-9a-f]{10}$/.test(f))return null;return {b,h,f:f.split("").map(c=>parseInt(c,16))}}
const avPartsStr=q=>q.b+"."+q.h+"."+q.f.map(v=>v.toString(16)).join("");
const lookStr=L=>L.p+L.b+L.t+L.h+LOOK_KEYS.map(k=>L.c[k]).join("");
function lookParse(s){if(typeof s!=="string"||!LOOK_RE.test(s))return null;const c={};LOOK_KEYS.forEach((k,i)=>c[k]=s.slice(4+i*6,10+i*6));
  return {p:s[0],b:s[0]==="m"?"p":s[1],t:s[0]==="m"?"n":s[2],h:s[3],c}}
const lookCopy=L=>({p:L.p,b:L.b,t:L.t,h:L.h,c:Object.assign({},L.c)});
/* фигура: коробочный человечек. Без облика — как раньше (цвет по посетителю, кепка); с обликом — цвета по частям, волосы, юбка */
function figKit(T,shadowTex){
  const FG={head:new T.BoxGeometry(.34,.32,.32),eye:new T.BoxGeometry(.05,.065,.02),cap:new T.BoxGeometry(.37,.08,.35),brim:new T.BoxGeometry(.24,.03,.13),
    torso:new T.BoxGeometry(.46,.54,.26),badge:new T.BoxGeometry(.1,.07,.012),arm:new T.BoxGeometry(.13,.46,.14),hand:new T.BoxGeometry(.12,.1,.12),
    leg:new T.BoxGeometry(.17,.58,.19),shoe:new T.BoxGeometry(.18,.08,.25),blob:new T.PlaneGeometry(.9,.9),
    hairTop:new T.BoxGeometry(.36,.07,.34),hairBack:new T.BoxGeometry(.36,.2,.06),hairLong:new T.BoxGeometry(.38,.5,.07),hairSide:new T.BoxGeometry(.05,.34,.22),
    tail:new T.BoxGeometry(.1,.3,.1),skirt:new T.CylinderGeometry(.27,.36,.32,4,1).rotateY(Math.PI/4).scale(1,1,.68)};
  const mat=c=>new T.MeshLambertMaterial({color:c});
  const FM={skin:mat(0xE6D2BA),pants:mat(0x2F3438),shoe:mat(0x1B1D20),eye:new T.MeshBasicMaterial({color:0x1A1A1C}),badge:new T.MeshBasicMaterial({color:0xF4F1EA}),
    blob:shadowTex?new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}):null};
  function figure(color,look){
    const L=look&&look.c?look:null,hx=k=>new T.Color("#"+L.c[k]);
    const col=new T.Color(L?"#"+L.c.top:color),cm=mat(col),capm=mat(L?hx("hat"):col.clone().offsetHSL(0,.05,-.16));
    const skin=L?mat(hx("skin")):FM.skin,bot=L?mat(hx("bot")):FM.pants,shoe=L?mat(hx("shoe")):FM.shoe,hair=L?mat(hx("hair")):null;
    const skirt=!!(L&&L.p==="f"&&L.b==="s"),hat=!L||L.h==="h";
    const g=new T.Group(),body=new T.Group();g.add(body);const parts={hair:[],cap:[],skirt:null,tail:null};
    const m=(geo,mm,x,y,z,par)=>{const me=new T.Mesh(geo,mm);me.position.set(x,y,z);(par||body).add(me);return me};
    const torso=m(FG.torso,cm,0,.9,0);m(FG.badge,FM.badge,.11,.08,-.136,torso);
    const head=new T.Group();head.position.set(0,1.18,0);body.add(head);
    m(FG.head,skin,0,.17,0,head);m(FG.eye,FM.eye,-.08,.19,-.166,head);m(FG.eye,FM.eye,.08,.19,-.166,head);
    if(hat){parts.cap.push(m(FG.cap,capm,0,.36,0,head),m(FG.brim,capm,0,.335,-.22,head))}
    if(L){if(!hat)parts.hair.push(m(FG.hairTop,hair,0,.36,.0,head));
      if(L.p==="m")parts.hair.push(m(FG.hairBack,hair,0,.24,.17,head));
      else if(L.t==="t"){parts.hair.push(m(FG.hairBack,hair,0,.24,.17,head));const tl=m(FG.tail,hair,0,.16,.25,head);tl.rotation.x=.35;parts.tail=tl;parts.hair.push(tl)}
      else{parts.hair.push(m(FG.hairLong,hair,0,.1,.175,head));[-1,1].forEach(s=>parts.hair.push(m(FG.hairSide,hair,s*.185,.17,.05,head)))}}
    const limb=(x,y,geo,mm,ext,extm,ey,ez)=>{const pv=new T.Group();pv.position.set(x,y,0);body.add(pv);m(geo,mm,0,-geo.parameters.height/2,0,pv);m(ext,extm,0,ey,ez,pv);return pv};
    const armL=limb(-.3,1.13,FG.arm,cm,FG.hand,skin,-.5,0),armR=limb(.3,1.13,FG.arm,cm,FG.hand,skin,-.5,0);
    const legM=skirt?skin:bot;
    const legL=limb(-.11,.62,FG.leg,legM,FG.shoe,shoe,-.58,-.03),legR=limb(.11,.62,FG.leg,legM,FG.shoe,shoe,-.58,-.03);
    if(skirt)parts.skirt=m(FG.skirt,bot,0,.5,0);
    let blob=null;if(FM.blob){blob=new T.Mesh(FG.blob,FM.blob);blob.rotation.x=-Math.PI/2;blob.position.y=.013;g.add(blob)}
    const mats=[cm,capm];if(L)mats.push(skin,bot,shoe,hair);
    g.userData.fig={body,head,armL,armR,legL,legR,blob,ph:0,sw:0,air:0,mats,parts,look:L?lookStr(L):"",M:{top:cm,cap:capm,skin,bot,shoe,hair}};return g}
  const dispose=()=>{Object.values(FG).forEach(g=>g.dispose());Object.values(FM).forEach(m=>m&&m.dispose())};
  return {FG,FM,figure,dispose}}

/* ---------- сборка ---------- */
/* этап 12: оформление залов книги (данные hall_styles; форма — server/SPACES.md). Проверка при чтении: неверное отбрасывается, зал не ломается */
window.MuseumLook={LOOK_RE,LOOK_KEYS,PAL,LOOK_DEF,AVD,AV_UI,AV_WEAR,AV_HEAD,AV_FACE,avSex,avPartsOf,avPartsStr,lookStr,lookParse,lookCopy,figKit};
})();
