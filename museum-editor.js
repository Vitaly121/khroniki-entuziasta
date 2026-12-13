/* One date-based personal workspace and a separately scoped project editor. */
window.MuseumEditor=(()=>{
"use strict";
const FLOORS=[["-1","−1 · Музей книги"],["17","17 · Хранение"],["43","43 · Голоса"],["551","551 · Дела"],["inf","∞ · Библиотека"]];
const BOOK={kv:"Квартиры",pr:"Предметы",id:"Идеи",sv:"Святилище",dv:"Двойники",ot:"Отец",se:"Семья",n:"N",kl:"Клуб энтузиастов",kr:"Красота",bg:"База Героев",hb:"Арена А",hb2:"Арена Б",co:"Дом",wcl:"Крыло клуба",wmk:"Супермаркет",wlib:"Библиотека",wfight:"Зал поединков",wtop:"Вершина"};
const EXTRA={wcl:"cl",wmk:"mk",wlib:"inf",cl:"wcl",mk:"wmk",inf:"wlib"};
const KINDS={line:"Строка дня",thought:"Мысль",note:"Записка",photo:"Фото",audio:"Аудио",video:"Видео MP4",idea:"Идея",object:"Вещь",place:"Место",message:"Послание"};
const SLOTS={line:"door",thought:"lectern",note:"note",idea:"lectern",photo:"wall",audio:"audio",video:"wall",object:"pedestal",place:"wall",message:"desk"};
const blank=()=>({title:"",body:"",exhibits:[]});
const E=(tag,name)=>{const e=document.createElement(tag);if(name)e.textContent=name;return e};
const select=(options,val)=>{const e=E("select");options.forEach(([v,l])=>{const o=E("option",l);o.value=v;e.append(o)});if(val)e.value=val;return e};
const button=(name,fn)=>{const e=E("button",name);e.type="button";e.addEventListener("click",fn);return e};
function field(label,input){const e=E("label");input.setAttribute("aria-label",label);e.append(E("span",label),input);return e}
function inp(type,val,max){const el=E("input");el.type=type;if(val)el.value=val;if(max)el.maxLength=max;return el}
function area(val,max){const e=E("textarea");e.rows=4;e.value=val||"";e.maxLength=max;return e}
const own=()=>window.Backend;
const localDay=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const safeImage=s=>typeof s==="string"&&/^img\/([a-z0-9_-]+\/){0,4}[a-z0-9_-]+\.(jpg|jpeg|png|webp|avif)$/i.test(s);

const savedCardImage=s=>typeof s==="string"&&/^dbimg:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(s);
const cardImageRoom=t=>typeof t==="string"&&/^(book|flat|hall):/.test(t);
const CARD_MIME=["image/jpeg","image/png","image/webp"],CARD_MAX=524288;
const toData=b=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(new Error("asset_invalid_file"));r.readAsDataURL(b)});
async function packCardImage(file){
  if(!file||!file.size||!CARD_MIME.includes(file.type))throw new Error("asset_invalid_file");
  if(file.size>12*1024*1024)throw new Error("asset_too_large");
  const header=new Uint8Array(await file.slice(0,16).arrayBuffer()),hex=Array.from(header,v=>v.toString(16).padStart(2,"0")).join("");
  const ok=file.type==="image/jpeg"?hex.startsWith("ffd8ff"):file.type==="image/png"?hex==="89504e470d0a1a0a0000000d49484452":
    hex.startsWith("52494646")&&hex.slice(16,24)==="57454250"&&["56503820","5650384c","56503858"].includes(hex.slice(24,32));
  if(!ok)throw new Error("asset_invalid_file");
  // Force a real raster decode and re-encode. No original name, metadata,
  // external URL, or user-supplied MIME payload is stored from this form.
  let bitmap;
  try{bitmap=await createImageBitmap(file)}catch(_){throw new Error("asset_invalid_file")}
  try{
    if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>50_000_000)throw new Error("asset_too_large");
    const canvas=E("canvas"),ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw new Error("asset_invalid_file");
    for(const max of [1440,1080,800,540]){
      const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      const b=await new Promise(r=>canvas.toBlob(r,"image/jpeg",.83));
      if(b&&b.type==="image/jpeg"&&b.size<=CARD_MAX)return {mime:b.type,b64:String(await toData(b)).split(",")[1]};
    }
    throw new Error("asset_too_large");
  }finally{bitmap.close()}
}
async function cardImageInto(asset,name,target,editor,fig){
  if(!cardImageRoom(target)||!own()?.editorial?.call)return;
  try{
    const r=await own().editorial.call("card_asset_get",{p_target:target,p_asset:asset,p_editor:editor===true});
    if(!fig.isConnected||!r||!CARD_MIME.includes(r.mime)||typeof r.b64!=="string"||r.b64.length>710000)return;
    const raw=atob(r.b64);if(!raw.length||raw.length>CARD_MAX)return;
    const image=E("img");image.alt=name;image.decoding="async";
    const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:r.mime}));
    const release=()=>URL.revokeObjectURL(url);
    image.addEventListener("load",release,{once:true});image.addEventListener("error",()=>{release();image.remove()},{once:true});
    image.src=url;fig.prepend(image);
  }catch(_){/* No image is shown when its live authorization or decode fails. */}
}
function textError(e){const m=e&&String(e.detail||e.message||e);if(/edit_conflict/.test(m))return "Эту комнату уже изменили. Скопируйте свой текст, затем обновите данные из базы.";if(/asset_invalid_file/.test(m))return "Выберите обычное изображение JPEG, PNG или WebP. SVG не поддерживается.";if(/asset_too_large/.test(m))return "Изображение слишком большое. Попробуйте уменьшить файл или разрешение.";if(/asset_room_limit/.test(m))return "Достигнут лимит новых изображений для этой комнаты.";if(/asset_not_allowed/.test(m))return "Изображения можно загружать только в карточки проектных залов и комнат.";if(/invalid_asset/.test(m))return "Загрузите изображение в этот зал или укажите путь к существующему файлу img/… (jpg, png, webp, avif).";if(/not_permitted|permission|login/.test(m))return "Нет доступа к этой операции.";if(/invalid_position/.test(m))return "Координаты вне допустимой зоны или перекрывают вход.";if(/invalid_target/.test(m))return "Предмет больше не относится к открытому залу автора.";if(/PGRST202|schema|does not exist|could not find.*function/i.test(m))return "На сервере ещё не подключён редактор.";return "Не удалось выполнить операцию. Проверьте соединение и попробуйте ещё раз."}
function dialog(title){
  const ds=E("dialog");ds.className="me-dialog";ds.setAttribute("aria-label",title);
  const bar=E("header"),x=button("Закрыть",()=>ds.close());
  bar.append(E("h2",title),x);ds.append(bar);
  const body=E("section");ds.append(body);(document.fullscreenElement||document.body).append(ds);
  ds.addEventListener("pointerdown",e=>e.stopPropagation());ds.addEventListener("keydown",e=>e.stopPropagation());
  ds.addEventListener("close",()=>{if(ds.dataset.keep==="1"){ds.dataset.keep="";return}ds.remove()});ds.showModal();
  return {ds,body};
}
function content(d,container,key,editor=false){
  if(!d)return;
  if(d.title)container.append(E("h3",d.title));
  if(d.body){const p=E("p",d.body);p.className="me-copy";container.append(p)}
  (d.exhibits||[]).forEach(o=>{const f=E("figure");if(safeImage(o.asset)){const i=E("img");i.src=o.asset;i.alt=o.name;i.loading="lazy";f.append(i)}
    f.append(E("figcaption",o.name));if(o.caption){const p=E("p",o.caption);p.className="me-copy";f.append(p)}container.append(f);if(savedCardImage(o.asset))cardImageInto(o.asset,o.name,key,editor,f)});
}
/* этап 57: посмотреть комнату в 3D до сохранения — редактор прячется, в сцене плашка с черновиком и «Вернуться в редактор» */
const ZONE3D={wcl:"cl",wmk:"mk",wlib:"lib",wfight:"fz",wtop:"top"};
function show3d(ds,key,draftDoc){
  const cv=document.querySelector(".hallwrap canvas"),mz=cv&&cv.__mz;
  const k=key.replace(/^(book|flat):/,"");let ok=false;
  if(mz&&!key.startsWith("hall:")&&!key.startsWith("floor:")){
    if(ZONE3D[k]&&mz.goZone)ok=!!mz.goZone(ZONE3D[k]);
    else if(mz.sp){const p=mz.sp(k)||(mz.rf&&mz.rf(k)&&{x:mz.rf(k).ox,z:mz.rf(k).oz,yaw:mz.rf(k).rot});if(p){mz.P.x=p.x;mz.P.z=p.z;mz.P.y=0;if(p.yaw!=null){mz.P.yaw=p.yaw;mz.C.yaw=p.yaw}ok=true}}
  }
  if(!ok){window.alert("Откройте 3D-музей (этаж −1, «Войти»), чтобы посмотреть комнату. Карточку можно проверить кнопкой «Предпросмотр».");return}
  ds.dataset.keep="1";ds.close();
  const host=cv.closest(".hallwrap");try{host.scrollIntoView({block:"start",behavior:"smooth"})}catch(_){}
  const bar=E("div");bar.className="me-3dbar";bar.setAttribute("role","group");bar.setAttribute("aria-label","Просмотр черновика");
  bar.append(E("b","Черновик · видите только вы"),button("Карточка зала (черновик)",()=>content(draftDoc,dialog(draftDoc.title||"Черновик карточки").body,key,true)),button("Вернуться в редактор",()=>{bar.remove();ds.showModal()}));
  host.append(bar);
}
function nav(back){const host=E("div");host.className="me-actions";if(back)host.append(back);return host}
let current=null, hint=null, request=0;
function target(x){
  if(x.visitor)return "";
  if(x.hall)return "hall:"+x.hall;
  if(BOOK[x.key])return "book:"+x.key;
  if(/^f[1-3][a-z0-9]*$/.test(x.key))return "flat:"+x.key;
  if(["17","43","551","-1","inf"].includes(x.floor)&&x.floor!=="-1")return "floor:"+x.floor;
  if(EXTRA[x.floor]&&BOOK[EXTRA[x.floor]])return "book:"+EXTRA[x.floor];
  return "";
}
function leave(){request++;current=null;if(hint)hint.remove();hint=null}
function enter(x){
  leave();let b=own(),key=target(x);
  if(!b||!b.editorial||!key)return;
  const active=++request;
  current={key,label:x.label,location:x};
  // Keep the 3D loop independent of database latency; one query per boundary.
  b.editorial.read(key).then(d=>{
    if(active!==request||!d)return;
    const host=x.mount&&x.mount.isConnected?x.mount:document.querySelector(".hallwrap");if(!host||!host.isConnected)return;
    hint=button("Карточка зала",()=>content(d,dialog(d.title||"Карточка зала").body,key));
    hint.className="me-card-button";host.append(hint);
  }).catch(()=>{});
}
function locations(rows,floor){
  const opts=[["floor:"+floor,"Общее описание этажа"]];
  if(floor==="-1"){
    Object.entries(BOOK).forEach(([k,v])=>opts.push(["book:"+k,v]));
    const flats=(window.Museum&&Museum.FLATS)||[];
    flats.forEach(f=>(f.rooms||[]).forEach(r=>opts.push(["flat:"+r.k,"Квартиры / "+(r.name||r.title||r.k)])));
  }
  if(floor==="inf")opts.push(["book:wlib","Библиотека / основной зал"]);
  rows.filter(r=>r.floor===floor).forEach(r=>opts.push(["hall:"+r.id,r.title||"Зал автора"]));
  return opts;
}
function buttonsDisabled(element,state){element.querySelectorAll("button,input,textarea,select").forEach(i=>i.disabled=state)}
function announce(el,s,error=false){el.textContent=s;el.dataset.error=String(error)}
function protect(ds,dirty){ds.addEventListener("cancel",e=>{if(dirty()&&!window.confirm("Закрыть без сохранения?"))e.preventDefault()});const b=ds.querySelector("header button");b.replaceWith(button("Закрыть",()=>{if(!dirty()||window.confirm("Закрыть без сохранения?"))ds.close()}))}
function openPlacement(hall){
  const b=own(),h=dialog("Расстановка · "+(hall.title||"зал автора")), {body,ds}=h;
  const items=hall.objects||[],status=E("p");status.className="me-status";status.setAttribute("role","status");
  if(!items.length){body.append(E("p","В зале нет исходных предметов для расстановки."));return}
  let idx=0,dirty=false,chosen="",state=null;
  protect(ds,()=>dirty);
  const object=select(items.map(x=>[x.id,(x.name||"Предмет")+" · "+x.id.slice(0,8)])), panel=E("section");
  body.append(E("p","Применяется только к опубликованному залу автора. Черновики не видны посетителям. Основная запись предмета не меняется."),field("Предмет зала",object),status,panel);
  function open(){
    const id=object.value,n=++idx;chosen=id;dirty=false;state=null;panel.replaceChildren();announce(status,"Загружаю…");
    b.editorial.placement(hall.id,id).then(r=>{if(n!==idx||!ds.isConnected)return;state=r;show(r);announce(status,"")})
      .catch(e=>{if(n===idx)announce(status,textError(e),true)});
  }
  object.onchange=()=>{if(dirty&&!window.confirm("Сменить предмет без сохранения?")){object.value=chosen;return}open()};
  function show(r){
    const baseline=(items.find(x=>x.id===chosen)||{}).place||{},p=r.draft||({kind:"legacy"});
    const mode=select([["legacy","Оставить исходную расстановку"],["wall","На стене"],["ped","На постаменте"]],p.kind),
      wall=select([["n","Север"],["e","Восток"],["s","Юг · дверь"],["w","Запад"]],p.wall||baseline.wall||"n");
    const number=(v,f,step)=>{const a=inp("number");a.value=Number.isFinite(v)?v:Number.isFinite(f)?f:0;a.step=step;return a};
    const u=number(p.u,baseline.u,"0.01"),y=number(p.y,baseline.y||1.5,"0.01"),x=number(p.x,baseline.x,"0.01"),
      z=number(p.z,baseline.z,"0.01"),rdeg=number(p.r,baseline.r,"1");
    const w=E("fieldset"),ped=E("fieldset"),info=E("div"),hist=E("details"),act=nav();
    const room=hall.room||{},rw=room.w||9,rd=room.d||7,rh=room.h||3.5;
    w.append(E("legend","Стена"),field("Сторона",wall),field("Смещение от центра стены, м",u),field("Высота от пола, м",y));
    ped.append(E("legend","Постамент"),field("X от центра, м",x),field("Z от центра, м (плюс к входу)",z),field("Поворот, градусы",rdeg));
    const refresh=()=>{w.hidden=mode.value!=="wall";ped.hidden=mode.value!=="ped";info.textContent=""};
    const pos=()=>mode.value==="legacy"?{kind:"legacy"}:mode.value==="wall"?{kind:"wall",wall:wall.value,u:u.valueAsNumber,y:y.valueAsNumber}:{kind:"ped",x:x.valueAsNumber,z:z.valueAsNumber,r:rdeg.valueAsNumber};
    function limits(v){if(v.kind==="legacy")return true;const num=Number.isFinite;
      if(v.kind==="wall"){const max=(["n","s"].includes(v.wall)?rw:rd)/2-.45;
        return num(v.u)&&num(v.y)&&Math.abs(v.u)<=max&&v.y>=.6&&v.y<=rh-.5&&!(v.wall==="s"&&Math.abs(v.u)<1)}
      return num(v.x)&&num(v.z)&&num(v.r)&&Math.abs(v.x)<=rw/2-.45&&Math.abs(v.z)<=rd/2-.45&&Math.abs(v.r)<=360&&!(v.z>rd/2-2.1&&Math.abs(v.x)<1.35)
    }
    function tidy(v){if(!v||v.kind==="legacy")return "Исходная расстановка";if(v.kind==="wall")return "стена "+v.wall+", смещение "+v.u+" м, высота "+v.y+" м";return "постамент, X "+v.x+" м, Z "+v.z+" м, поворот "+v.r+"°"}
    mode.onchange=refresh;refresh();
    panel.oninput=()=>{dirty=true;info.textContent=""};
    const save=async(action,revision)=>{
      const v=action==="restore"?null:pos();
      if(v&&!limits(v)){announce(status,"Координаты вне допустимой зоны. Попробуйте предпросмотр.",true);return}
      if(action==="publish"&&!window.confirm("Опубликовать расстановку для всех посетителей?"))return;
      if(action==="restore"&&!window.confirm("Заменить черновик этой версией? Публичная позиция не изменится."))return;
      buttonsDisabled(body,true);
      try{const st=await b.editorial.place(hall.id,chosen,state.version,action,v,revision);state=st;dirty=false;show(st);
        announce(status,action==="publish"?"Расстановка опубликована. Чтобы увидеть её в 3D, перезагрузите страницу музея.":action==="restore"?"Версия скопирована в черновик расстановки.":"Черновик расстановки сохранён.")}
      catch(e){announce(status,textError(e),true)}finally{buttonsDisabled(body,false)}
    };
    act.append(button("Сохранить черновик позиции",()=>save("save")),button("Предпросмотр координат",()=>{const v=pos();info.textContent=limits(v)?tidy(v):"Проверьте границы зала или проём."}),button("Опубликовать позицию",()=>save("publish")));
    info.setAttribute("role","status");hist.append(E("summary","История расстановки"));
    if(!(r.history||[]).length)hist.append(E("p","Изменений пока нет."));
    (r.history||[]).forEach(i=>{const row=E("p");row.append(E("span","№"+i.version+" · "+({save:"черновик",publish:"публикация",restore:"восстановление"}[i.action]||i.action)+" · "),button("Вернуть позицию в черновик",()=>save("restore",i.version)));hist.append(row)});
    panel.replaceChildren(E("p","Публичная позиция: "+tidy(r.published)),E("p","Размеры зала: "+rw+" × "+rd+" м, высота "+rh+" м."),field("Способ размещения",mode),w,ped,act,info,hist);
  }
  open();
}
function renderProject(h,role){
  const {ds,body}=h,b=own();let rows=[],seq=0,key="",dirty=false;
  protect(ds,()=>dirty);
  const intro=E("p","Дополнительная карточка проектного зала: название, текст и экспонаты. Планировка и чужие личные комнаты не меняются.");
  const filter=E("div");filter.className="me-grid";
  const floor=select(FLOORS,"-1"),loc=select([]);
  const editor=E("div"),status=E("p");status.setAttribute("role","status");status.className="me-status";
  const find=inp("search","",80),dl=E("datalist");dl.id="me-rooms-"+Date.now();find.setAttribute("list",dl.id);find.placeholder="например: кухня, Святилище, Супермаркет";
  filter.append(field("Быстро открыть по названию",find),dl,field("Этаж",floor),field("Зал / комната",loc));
  const allRooms=()=>FLOORS.flatMap(([f])=>locations(rows,f).map(([v,n])=>({f,v,n,l:(FLOORS.find(x=>x[0]===f)||[,""])[1]+" → "+n})));
  const fillDl=()=>dl.replaceChildren(...allRooms().map(r=>{const o=E("option");o.value=r.l;return o}));
  find.addEventListener("change",()=>{const q=find.value.trim().toLowerCase();if(!q)return;const r=allRooms().find(x=>x.l.toLowerCase()===q)||allRooms().find(x=>x.l.toLowerCase().includes(q));
    if(!r){announce(status,"Такой комнаты не нашлось.",true);return}if(dirty&&!window.confirm("Открыть другую комнату без сохранения?"))return;floor.value=r.f;loadedFloor=r.f;route();loc.value=r.v;get()});
  const controls=nav(button("Моя Галерея года",()=>{if(dirty&&!window.confirm("Закрыть без сохранения?"))return;ds.close();open("day")}));
  body.append(controls,intro,filter,status,editor);
  if(role.owner){
    const details=E("details"),f=E("form"),email=inp("email","",320),state=select([["on","Выдать права"],["off","Отозвать права"]],"on"),act=E("button","Подтвердить");
    act.type="submit";email.required=true;details.append(E("summary","Роль «Редактор музея»"),E("p","Для отдельной зарегистрированной учётной записи. Права владельца и доступ к чужим личным данным не выдаются."));
    f.append(field("Почта аккаунта",email),field("Действие",state),act);details.append(f);
    f.addEventListener("submit",async e=>{e.preventDefault();if(!window.confirm(state.value==="on"?"Выдать роль редактора?":"Отозвать роль редактора?"))return;act.disabled=true;
      try{const yes=await b.editorial.grant(email.value,state.value==="on");announce(status,yes?"Роль обновлена.":"Зарегистрированный аккаунт не найден.",!yes)}catch(err){announce(status,textError(err),true)}finally{act.disabled=false}});
    body.append(details);
  }
  const route=()=>{const old=key;loc.replaceChildren(...locations(rows,floor.value).map(([v,n])=>{const o=E("option",n);o.value=v;return o}));if(old&&Array.from(loc.options).some(o=>o.value===old))loc.value=old};
  const get=async()=>{
    const s=++seq,t=loc.value;key=t;editor.replaceChildren();dirty=false;
    announce(status,"Загружаю…");
    try{const v=await b.editorial.read(t,true);if(s!==seq)return;if(!v)throw new Error("invalid_target");draw(v);announce(status,"")}catch(err){if(s!==seq)return;announce(status,textError(err),true);editor.append(button("Повторить",get))}
  };
  let loadedFloor=floor.value;
  floor.onchange=()=>{if(dirty&&!window.confirm("Сменить этаж без сохранения?")){floor.value=loadedFloor;return}loadedFloor=floor.value;route();get()};
  loc.onchange=()=>{if(dirty&&!window.confirm("Сменить зал без сохранения?")){loc.value=key;return}get()};
  function draw(v) {
    const d=v.draft||blank(),f=E("form"),title=inp("text",d.title,120),copy=area(d.body,6000),list=E("div"),actions=nav(),prev=E("section");
    const editing=()=>{dirty=true;prev.replaceChildren()};
    list.className="me-list";prev.className="me-preview";
    f.addEventListener("input",editing);
    function addRow(o={}){
      if(list.children.length>=20)return;
      const w=E("fieldset"),a=inp("text",o.name,120),c=area(o.caption,1000),img=inp("text",o.asset,180);
      w.className="me-exhibit";w.append(E("legend","Экспонат"),field("Название",a),field("Подпись",c),field("Путь к изображению (необязательно)",img),button("Выше",()=>{if(w.previousElementSibling){list.insertBefore(w,w.previousElementSibling);editing()}}),button("Ниже",()=>{if(w.nextElementSibling){list.insertBefore(w.nextElementSibling,w);editing()}}),button("Убрать из карточки",()=>{w.remove();editing()}));
      if(cardImageRoom(key)&&typeof b.editorial.call==="function"){
        const pick=inp("file");pick.accept="image/jpeg,image/png,image/webp";
        const up=button("Загрузить для этой комнаты",async()=>{
          if(!pick.files[0]){announce(status,"Выберите изображение.",true);return}
          const t=key,s=seq,file=pick.files[0];buttonsDisabled(body,true);
          announce(status,"Готовлю изображение…");
          try{
            const r=await packCardImage(file),asset=await b.editorial.call("card_asset_put",{p_target:t,p_mime:r.mime,p_b64:r.b64});
            if(!savedCardImage(asset))throw new Error("asset_invalid_file");
            if(s!==seq||!ds.isConnected||!w.isConnected)return;
            img.value=asset;pick.value="";editing();announce(status,"Файл загружен отдельно и пока не виден посетителям. Сохраните черновик, чтобы закрепить его за карточкой.");
          }catch(err){if(ds.isConnected&&s===seq)announce(status,textError(err),true)}
          finally{if(ds.isConnected&&s===seq)buttonsDisabled(body,false)}
        });
        w.append(field("Выбрать файл изображения",pick),up,E("p","JPEG, PNG или WebP до 12 МБ; сайт уменьшит изображение. Публикуется только вместе с карточкой."));
      }
      w.values=()=>({name:a.value.trim(),caption:c.value,asset:img.value.trim()});list.append(w);
    }
    function draft(){return {title:title.value.trim(),body:copy.value,exhibits:Array.from(list.children).map(x=>x.values()).filter(o=>o.name||o.caption||o.asset)}}
    async function write(action,revision){
      const t=key,s=seq,value=action==="restore"?null:draft();
      if(action==="publish"&&!window.confirm("Эта карточка станет видна всем посетителям. Опубликовать?"))return;
      if(action==="restore"&&!window.confirm("Заменить текущий черновик этой версией? Публичная карточка не изменится."))return;
      buttonsDisabled(body,true);
      try{const n=await b.editorial.write(t,v.version,action,value,revision);if(s!==seq)return;
        dirty=false;draw(n);announce(status,action==="publish"?"Публичная карточка обновлена.":action==="restore"?"Версия скопирована в черновик.":"Черновик сохранён.");
        if(action==="publish"&&current&&current.key===t){const x=current.location;leave();if(x)enter(x)}
      }catch(err){announce(status,textError(err),true)}finally{buttonsDisabled(body,false)}
    }
    (d.exhibits||[]).forEach(addRow);
    actions.append(button("Сохранить черновик",()=>write("save")),button("Предпросмотр",()=>{prev.replaceChildren(E("h4","Как увидит посетитель после публикации"));content(draft(),prev,key,true)}),button("Посмотреть в 3D до сохранения",()=>show3d(ds,key,draft())),button("Опубликовать",()=>write("publish")));
    {const hs=(v.history||[]);if(hs.length>1)actions.append(button("Отменить последнее изменение",()=>write("restore",hs[1].version)))}
    f.addEventListener("submit",e=>e.preventDefault());
    const pub=E("details");pub.className="me-pub";pub.append(E("summary",v.published?"Сейчас видят посетители (опубликовано)":"Посетители пока ничего не видят"));if(v.published)content(v.published,pub,key);
    f.append(E("p","Ниже — черновик: его видите только вы и другие редакторы, пока не нажмёте «Опубликовать»."),pub,field("Заголовок",title),field("Текст",copy),list,button("Добавить экспонат",()=>{addRow();editing()}),actions,prev);
    const history=E("details");history.append(E("summary","История версий"));
    if(!(v.history||[]).length)history.append(E("p","Изменений пока нет."));
    (v.history||[]).forEach(h=>{const row=E("p");row.append(E("span","№"+h.version+" · "+({save:"черновик",publish:"публикация",restore:"восстановление"}[h.operation]||h.operation)+" · "+new Date(h.changed_at).toLocaleString("ru-RU")+" "),button("Вернуть в черновик",()=>write("restore",h.version)));history.append(row)});
    editor.replaceChildren(f,history);
    if(key.startsWith("hall:")&&b.editorial.placement){
      const hall=rows.find(x=>"hall:"+x.id===key);
      if(hall)editor.prepend(button("Расстановка предметов",()=>openPlacement(hall)));
    }
  }
  const prev=current&&current.key;
  if(prev&&prev.startsWith("floor:"))floor.value=prev.slice(6);
  loadedFloor=floor.value;route();fillDl();if(prev&&Array.from(loc.options).some(o=>o.value===prev))loc.value=prev;get();
  // Author halls already guarded by the existing project read permissions.
  b.halls.load().then(a=>{
    if(!ds.isConnected)return;rows=a.filter(r=>r.kind==="hall"&&r.status==="approved");fillDl();
    if(prev&&prev.startsWith("hall:")&&!dirty){const at=rows.find(x=>"hall:"+x.id===prev);if(at){floor.value=at.floor;loadedFloor=floor.value;route();loc.value=prev;get();return}}
    route();
  }).catch(()=>{});
}
function renderDay(h,me,role){
  const b=own(),{body,ds}=h, date=inp("date",localDay()),result=E("div"),status=E("p");let seq=0,dirty=false,loaded=date.value;
  date.min="2026-12-13";date.max="2027-12-31";if(date.value<date.min)date.value=date.min;if(date.value>date.max)date.value=date.max;
  loaded=date.value;
  status.setAttribute("role","status");status.className="me-status";protect(ds,()=>dirty);
  if(role.editor)body.append(nav(button("Редактор залов",()=>{if(dirty&&!window.confirm("Закрыть без сохранения?"))return;ds.close();open("project")})));
  const go3d=button("Открыть этот день в 3D",()=>{if(dirty&&!window.confirm("Перейти без сохранения?"))return;ds.close();location.hash="#floor-m1/day/"+date.value});
  body.append(E("p","Открывает только твою комнату по дате. Новые записи сохраняются с доступом «только я»."),field("Дата комнаты",date),nav(go3d),status,result);
  date.onchange=()=>{if(dirty&&!window.confirm("Сменить дату без сохранения?")){date.value=loaded;return}load()};
  async function load(){
    if(!date.value||!date.checkValidity()){announce(status,"Выберите дату в диапазоне Галереи года.",true);return}
    const day=date.value,s=++seq;loaded=day;dirty=false;result.replaceChildren();announce(status,"Загружаю…");
    try{
      const data=await b.museum.list({zone:"day",zkey:day,host:"me"});
      if(s!==seq)return;if(data===null)throw new Error("schema");
      const items=data.filter(x=>x.host===me.id&&x.status!=="rejected");result.append(E("h3","Экспонаты ("+items.length+")"));
      items.forEach(item=>{
        const row=E("details"),ownItem=item.owner===me.id&&item.by==="owner"&&item.access==="private";
        row.append(E("summary",(KINDS[item.kind]||item.kind)+(item.caption?" · "+item.caption:"")));
        const text=area(item.text,4000),cap=inp("text",item.caption,300);
        row.append(E("p",item.access==="private"?"Только я":item.access==="close"?"Для близких":"Открыто посетителям"));
        if(ownItem){row.append(field("Текст",text),field("Подпись",cap),button("Сохранить текст и подпись",()=>save(()=>b.museum.update(item.id,{text:text.value,caption:cap.value}))));
          row.addEventListener("input",()=>dirty=true);
        }else if(item.text){const p=E("p",item.text);p.className="me-copy";row.append(p)}
        if(item.file)row.append(button("Открыть файл",async e=>{const trigger=e.currentTarget;trigger.disabled=true;
          try{const url=await b.museum.fileUrl(item.file);if(!url)throw new Error("no_file");const w=dialog(item.caption||"Экспонат");
            const m=E(item.kind==="video"?"video":item.kind==="audio"?"audio":"img");m.src=item.kind==="video"?url+"#t=0.1":url;if(item.kind==="video"||item.kind==="audio"){m.controls=true;m.preload="metadata";m.playsInline=true}else m.alt=item.caption||"Фото";w.body.append(m)}
          catch(err){announce(status,"Файл недоступен.",true)}finally{trigger.disabled=false}}));
        result.append(row);
      });
      const f=E("form"),types=select(Object.entries(KINDS),"thought"),cap=inp("text","",300),copy=area("",4000),file=inp("file"),fileField=field("Файл",file),acts=nav(),preview=E("section");
      preview.className="me-preview";f.append(E("h3","Новый экспонат"),field("Тип",types),field("Текст",copy),field("Подпись",cap),fileField,acts,preview);
      f.addEventListener("input",()=>{dirty=true;preview.replaceChildren()});f.addEventListener("submit",e=>e.preventDefault());
      const media=()=>["photo","audio","video"].includes(types.value);
      function accept(){fileField.hidden=!media();file.accept=types.value==="video"?"video/mp4,.mp4":types.value==="audio"?"audio/*":"image/*";file.value=""}types.onchange=accept;accept();
      acts.append(button("Предпросмотр",()=>{preview.replaceChildren(E("h4",KINDS[types.value]),E("p",cap.value),E("p",copy.value),E("p",file.files[0]?file.files[0].name:""))}),button("Добавить только для себя",()=>{
        const kind=types.value,chosen=media()?file.files[0]:null,slot=SLOTS[kind];
        if(media()&&!chosen){announce(status,"Выберите файл.",true);return}
        if(!media()&&!cap.value.trim()&&!copy.value.trim()){announce(status,"Заполните текст или подпись.",true);return}
        const caps={door:1,lectern:5,note:1,wall:12,audio:3,pedestal:1,desk:5};
        if(items.filter(x=>x.slot===slot).length>=caps[slot]){announce(status,"В этой части комнаты нет свободного места.",true);return}
        save(()=>b.museum.add({zone:"day",zkey:day,slot,kind,text:copy.value,caption:cap.value,access:"private"},chosen));
      }));result.append(f);announce(status,"");
    }catch(err){if(s===seq)announce(status,textError(err),true)}
  }
  async function save(fn){buttonsDisabled(body,true);try{const v=await fn();if(!v)throw new Error("schema");await load();announce(status,"Сохранено в личной комнате.")}
    catch(err){announce(status,textError(err),true)}finally{buttonsDisabled(body,false)}}
  load();
}
async function open(mode){
  if(document.querySelector(".me-workspace[open]"))return;
  const h=dialog("Мастерская музея");h.ds.classList.add("me-workspace");const b=own();
  h.body.append(E("p","Проверяю доступ…"));
  try{
    if(!b||!b.museum)throw new Error("schema");
    const me=b.editorial&&b.editorial.previewGuest&&b.editorial.previewGuest()?null:await b.museum.me();
    if(!h.ds.isConnected)return;
    if(!me||!me.id){h.body.replaceChildren(E("p","Войдите на сайт, чтобы открыть личную Галерею года или редактор."),button("Войти",()=>{h.ds.close();b.login()}));return}
    const role=b.editorial?await b.editorial.account().catch(()=>({editor:false})):({editor:false});
    if(!h.ds.isConnected)return;
    h.body.replaceChildren();
    if(role.editor&&mode!=="day")renderProject(h,role);else renderDay(h,me,role);
  }catch(err){h.body.replaceChildren(E("p",textError(err)))}
}
function start(){if(document.querySelector(".me-launch"))return;const host=document.querySelector(".foot")||document.body,go=button("Мастерская музея",()=>open());go.className="me-launch";
  // Пробная версия: кнопка видна с ?beta=1, а владельцу и редакторам — всегда.
  if(window.SITE_BETA)host.append(go);else{const b=own();if(b&&b.editorial&&b.editorial.account)b.editorial.account().then(r=>{if(r&&(r.editor||r.owner)&&!document.querySelector(".me-launch"))host.append(go)}).catch(()=>{})}
  // A floor summary remains accessible even on 2D floors without WebGL.
  const scan=()=>{const view=document.querySelector("#view");if(!view)return;const m=/^#floor-(m1|-1|17|43|551|inf)(?:\/2d)?$/.exec(location.hash);if(!m)return;
    const floor=m[1]==="m1"?"-1":m[1],k="floor:"+floor,p=view.firstElementChild;if(!p||p.dataset.meFloor===k)return;
    p.dataset.meFloor=k;const b=own();if(!b||!b.editorial)return;b.editorial.read(k).then(d=>{if(!d||!p.isConnected)return;const c=button("Об этом этаже",()=>content(d,dialog("Об этом этаже").body,k));c.className="me-floor-button";p.append(c)}).catch(()=>{})};
  const observer=new MutationObserver(scan);const view=document.querySelector("#view");if(view)observer.observe(view,{childList:true});window.addEventListener("hashchange",scan);scan();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
return {open,enter,leave};
})();
