/* Сервер сайта вне Claude: тот же интерфейс window.claude.use("user"|"db"|"sample"|"room"),
   но поверх Supabase (вход, база, присутствие) и Cloudflare Worker (ответы двойников).
   Если страница открыта внутри Claude или config.js пуст — файл ничего не делает. */
(function(){
"use strict";
const C=window.SITE_BACKEND||{};
if(window.claude&&typeof window.claude.use==="function")return;
if(!C.supabaseUrl||!C.anonKey)return;
const LIB=["vendor/supabase.js","https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js"];
const TAB=Math.random().toString(36).slice(2,10);
let sbP=null;
function lib(){return new Promise((res,rej)=>{let i=0;(function next(){if(window.supabase&&window.supabase.createClient)return res();if(i>=LIB.length)return rej(new Error("lib"));
  const s=document.createElement("script");s.src=LIB[i++];s.onload=()=>res();s.onerror=next;document.head.appendChild(s)})()})}
/* этап 43: восстановление пароля. Письмо Supabase ведёт на сайт с #access_token=…&type=recovery — забираем токены сразу,
   до роутера (он переписывает адрес), и открываем окно «новый пароль» */
const RECOVERY=(()=>{try{const h=location.hash||"";if(!/type=recovery/.test(h))return null;const q=new URLSearchParams(h.replace(/^#/,""));const r={a:q.get("access_token"),r:q.get("refresh_token")};history.replaceState(null,"",location.pathname+location.search+"#");return r.a?r:null}catch(e){return null}})();
function client(){if(!sbP)sbP=lib().then(()=>window.supabase.createClient(C.supabaseUrl,C.anonKey,{auth:{persistSession:true,autoRefreshToken:true}}));return sbP}
async function session(){const sb=await client();const {data}=await sb.auth.getSession();return data&&data.session||null}
async function uid(){const s=await session();return s?s.user.id:null}

/* ---------- user ---------- */
const user={
  id:uid,
  async isOwner(){const u=await uid();if(!u)return false;const sb=await client();const {data}=await sb.from("admins").select("id").eq("id",u).maybeSingle();return !!data},
  async profiles(ids){const out={};if(!ids||!ids.length)return out;const sb=await client();const {data}=await sb.from("profiles").select("id,name").in("id",ids.slice(0,200));(data||[]).forEach(r=>out[r.id]={name:r.name||""});return out}
};

/* ---------- db: документы по пути, как в Claude ---------- */
function snapDoc(row){return {id:row.path.split("/").pop(),exists:true,data:()=>row.data}}
function doc(path){return {
  async get(){const sb=await client();const {data,error}=await sb.from("docs").select("path,data").eq("path",path).maybeSingle();if(error)throw error;return data?snapDoc(data):{id:path.split("/").pop(),exists:false,data:()=>undefined}},
  async set(value){const sb=await client();const u=await uid();if(!u){const e=new Error("not_permitted");e.code="not_permitted";throw e}
    const {data:cur}=await sb.from("docs").select("owner").eq("path",path).maybeSingle();
    const q=cur?sb.from("docs").update({data:value,updated_at:new Date().toISOString()}).eq("path",path).select("path"):sb.from("docs").insert({path,owner:u,data:value}).select("path");
    const {data,error}=await q;if(error||!data||!data.length){const e=new Error("not_permitted");e.code="not_permitted";throw e}}
}}
function collection(name){const pre=name+"/";return {
  onSnapshot(cb,onErr){let dead=false,ch=null,t=null;
    const pull=async()=>{try{const sb=await client();const {data,error}=await sb.from("docs").select("path,data").like("path",pre+"%").limit(2000);if(error)throw error;if(!dead)cb({docs:(data||[]).filter(r=>r.path.slice(pre.length).indexOf("/")<0).map(snapDoc)})}catch(e){if(onErr)onErr(e)}};
    const soon=()=>{clearTimeout(t);t=setTimeout(pull,250)};
    pull();client().then(sb=>{if(dead)return;ch=sb.channel("docs-"+name+"-"+TAB).on("postgres_changes",{event:"*",schema:"public",table:"docs"},p=>{const path=(p.new&&p.new.path)||(p.old&&p.old.path)||"";if(!path||path.indexOf(pre)===0)soon()}).subscribe()}).catch(()=>{});
    const poll=setInterval(pull,60000);
    return ()=>{dead=true;clearInterval(poll);clearTimeout(t);if(ch)client().then(sb=>sb.removeChannel(ch))}}
}}
const db={doc,collection};

/* ---------- sample: ответы двойников через Worker ---------- */
async function sample(input,opts){try{return await sample0(input,opts)}catch(e){if(e&&e.name==="AbortError"){const x=new Error("cancelled");x.code="cancelled";throw x}throw e}}
async function sample0(input,opts){opts=opts||{};
  if(!C.workerUrl)throw new Error("nosample");const s=await session();if(!s){const e=new Error("login");e.code="login";throw e}
  const messages=typeof input==="string"?[{role:"user",content:input}]:input;
  const r=await fetch(C.workerUrl.replace(/\/$/,"")+"/sample",{method:"POST",signal:opts.signal,headers:{"content-type":"application/json","authorization":"Bearer "+s.access_token,"x-sb-key":C.anonKey},body:JSON.stringify({messages,tier:opts.modelTier==="quick"?"quick":"main"})});
  if(!r.ok){let m="";try{m=(await r.json()).error||""}catch(e){}const e=new Error(m||("http "+r.status));e.code=r.status===429?"limit":"failed";throw e}
  const rd=r.body.getReader(),dec=new TextDecoder();let buf="",text="";
  for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
    while((i=buf.indexOf("\n"))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(line.indexOf("data:")!==0)continue;
      try{const ev=JSON.parse(line.slice(5));if(ev.type==="content_block_delta"&&ev.delta&&typeof ev.delta.text==="string"){text+=ev.delta.text;if(opts.onText)opts.onText({text})}
        if(ev.type==="error")throw new Error("stream")}catch(e){if(e.message==="stream")throw e}}}
  return {text}}

/* ---------- room: кто сейчас на сайте, общий музей ---------- */
function makeRoom(sb,me){const hs={},peerCbs=[];let list=[],ok=false,state={};
  const ch=sb.channel("site",{config:{presence:{key:TAB},broadcast:{self:true}}});
  const wrap=(key,by,presence)=>({peer:key,by:by||null,kind:"viewer",isMe:!!(by&&by===me),sameTab:key===TAB,presence:presence||{}});
  ch.on("presence",{event:"sync"},()=>{const st=ch.presenceState();list=Object.keys(st).map(k=>{const m=st[k][st[k].length-1]||{};return wrap(k,m.by,m.state)});peerCbs.forEach(f=>{try{f({peers:list})}catch(e){}})});
  ch.on("broadcast",{event:"m"},({payload})=>{if(!payload||!hs[payload.e])return;const m={peer:payload.p,by:payload.by||null,kind:"viewer",isMe:!!(payload.by&&payload.by===me),sameTab:payload.p===TAB,data:payload.d};hs[payload.e].forEach(f=>{try{f(m)}catch(e){}})});
  ch.subscribe(async st=>{ok=st==="SUBSCRIBED";if(ok)await ch.track({by:me,state})});
  return {
    onPeers(cb){peerCbs.push(cb);cb({peers:list})},
    on(ev,cb){(hs[ev]=hs[ev]||[]).push(cb)},
    async emit(ev,data){if((ev==="hallchat"||ev==="rtc")&&!me){const e=new Error("not_permitted");e.code="not_permitted";throw e}
      if(ev==="hallchat"&&data&&typeof data.text==="string")data.text=data.text.slice(0,300);
      await ch.send({type:"broadcast",event:"m",payload:{e:ev,p:TAB,by:me,d:data}})},
    async presence(s){state=s||{};if(ok)await ch.track({by:me,state})},
    peers:()=>list,connected:()=>ok}}
let roomP=null;
function room(){if(!roomP)roomP=(async()=>{const sb=await client();return makeRoom(sb,await uid())})();return roomP}

window.claude={use(name){return name==="user"?Promise.resolve(user):name==="db"?Promise.resolve(db):name==="sample"?Promise.resolve(sample):name==="room"?room():Promise.reject(new Error("unknown"))}};

/* ---------- окно входа ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function css(){if(document.getElementById("beCss"))return;const s=document.createElement("style");s.id="beCss";s.textContent=`
.be-ov{position:fixed;inset:0;z-index:90;background:rgba(10,10,10,.5);display:grid;place-items:center;padding:16px}
.be-box{background:var(--sheet);color:var(--ink);border:1px solid var(--ink);width:min(400px,100%);padding:22px;display:grid;gap:12px;font-family:var(--f-ui)}
.be-box h3{margin:0;font-size:22px;font-weight:600}
.be-box label{display:grid;gap:4px;font-size:13px;color:var(--muted)}
.be-box input{font:inherit;font-size:16px;padding:9px 10px;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:2px}
.be-box .go{border:0;background:var(--ink);color:var(--paper);padding:11px;font:inherit;font-weight:600;cursor:pointer;border-radius:2px}
.be-box .go:disabled{opacity:.5}
.be-box .sw,.be-box .x{all:unset;cursor:pointer;color:var(--stamp);font-size:14px}
.be-box .row{display:flex;justify-content:space-between;gap:10px;align-items:center}
.be-msg{font-size:13px;color:var(--warn);min-height:18px}
.be-out{all:unset;cursor:pointer;color:var(--stamp)}`;document.head.appendChild(s)}
function login(m0){css();if(document.querySelector(".be-ov"))return;let mode=m0==="np"||m0==="fg"?m0:"in";const ov=document.createElement("div");ov.className="be-ov";document.body.appendChild(ov);
  const draw=()=>{if(mode==="fg"||mode==="np"){drawAlt();return}ov.innerHTML=`<form class="be-box" novalidate><div class="row"><h3>${mode==="in"?"Вход":"Регистрация"}</h3><button type="button" class="x" aria-label="Закрыть">Закрыть</button></div>
    ${mode==="up"?`<label>Имя, под которым вас увидят другие<input name="nm" maxlength="32" autocomplete="nickname" required></label>`:""}
    <label>Почта<input name="em" type="email" autocomplete="email" required></label>
    <label>Пароль${mode==="up"?" (не короче 8 знаков)":""}<input name="pw" type="password" minlength="8" autocomplete="${mode==="in"?"current-password":"new-password"}" required></label>
    <div class="be-msg" role="alert"></div><button class="go" type="submit">${mode==="in"?"Войти":"Зарегистрироваться"}</button>
    ${mode==="in"?`<button type="button" class="sw fg">Восстановить пароль</button>`:""}<button type="button" class="sw sw0">${mode==="in"?"Впервые здесь? Зарегистрироваться":"Уже есть аккаунт? Войти"}</button></form>`;
    const f=ov.querySelector("form"),msg=ov.querySelector(".be-msg");ov.querySelector(".x").onclick=()=>ov.remove();ov.querySelector(".sw0").onclick=()=>{mode=mode==="in"?"up":"in";draw()};const fgB=ov.querySelector(".fg");if(fgB)fgB.onclick=()=>{const em0=f.em.value.trim();mode="fg";draw();const e2=ov.querySelector('input[name="em"]');if(e2&&em0)e2.value=em0};
    f.querySelector("input").focus();
    f.onsubmit=async ev=>{ev.preventDefault();const em=f.em.value.trim(),pw=f.pw.value,nm=f.nm?f.nm.value.trim():"";msg.textContent="";
      if(!em||pw.length<8||(mode==="up"&&!nm)){msg.textContent=mode==="up"?"Нужны имя, почта и пароль от 8 знаков.":"Нужны почта и пароль.";return}
      const b=f.querySelector(".go");b.disabled=true;try{const sb=await client();
        if(mode==="up"){const {data,error}=await sb.auth.signUp({email:em,password:pw,options:{data:{name:nm}}});if(error)throw error;
          if(!data.session){msg.style.color="var(--ink)";msg.textContent="Мы отправили письмо со ссылкой. Откройте её и вернитесь сюда.";b.disabled=false;return}
          await sb.from("profiles").upsert({id:data.user.id,name:nm.slice(0,32)});try{localStorage.setItem("cv2_onb_new","1")}catch(e){}try{track("signup","")}catch(e){}}
        else{const {data,error}=await sb.auth.signInWithPassword({email:em,password:pw});if(error)throw error;
          const nm2=data.user.user_metadata&&data.user.user_metadata.name;if(nm2)await sb.from("profiles").upsert({id:data.user.id,name:String(nm2).slice(0,32)})}
        location.reload()}catch(e){b.disabled=false;const m=String(e&&e.message||"");
        msg.textContent=/Invalid login/i.test(m)?"Почта или пароль не подходят.":/already registered/i.test(m)?"Такая почта уже зарегистрирована — войдите.":/rate|limit/i.test(m)?"Слишком много попыток. Подождите минуту.":"Не получилось. Попробуйте ещё раз."}}};
  /* «забыли пароль» — письмо со ссылкой; «новый пароль» — после перехода по ссылке из письма */
  const drawAlt=()=>{const fg=mode==="fg";ov.innerHTML=`<form class="be-box" novalidate><div class="row"><h3>${fg?"Восстановить пароль":"Новый пароль"}</h3><button type="button" class="x" aria-label="Закрыть">Закрыть</button></div>
    ${fg?`<p style="margin:0;font-size:14px">Укажите почту, с которой регистрировались. Мы пришлём письмо со ссылкой — по ней можно задать новый пароль.</p><label>Почта<input name="em" type="email" autocomplete="email" required></label>`
       :`<label>Новый пароль (не короче 8 знаков)<input name="pw" type="password" minlength="8" autocomplete="new-password" required></label><label>Ещё раз<input name="pw2" type="password" minlength="8" autocomplete="new-password" required></label>`}
    <div class="be-msg" role="alert"></div><button class="go" type="submit">${fg?"Прислать ссылку":"Сохранить пароль"}</button>${fg?`<button type="button" class="sw sw0">Вспомнили? Войти</button>`:""}</form>`;
    const f=ov.querySelector("form"),msg=ov.querySelector(".be-msg");ov.querySelector(".x").onclick=()=>ov.remove();const b0=ov.querySelector(".sw0");if(b0)b0.onclick=()=>{mode="in";draw()};f.querySelector("input").focus();
    f.onsubmit=async ev=>{ev.preventDefault();msg.textContent="";msg.style.color="";const b=f.querySelector(".go");
      if(fg){const em=f.em.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){msg.textContent="Нужна почта.";return}b.disabled=true;
        try{const sb=await client();const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});if(error)throw error;
          msg.style.color="var(--ink)";msg.textContent="Если эта почта зарегистрирована, письмо уже в пути. Откройте ссылку из него — здесь же откроется окно для нового пароля."}
        catch(e){b.disabled=false;const m=String(e&&e.message||"");msg.textContent=/rate|limit|seconds/i.test(m)?"Письмо уже отправлено недавно. Подождите минуту и попробуйте снова.":"Не получилось отправить письмо. Попробуйте позже."}return}
      const pw=f.pw.value,pw2=f.pw2.value;if(pw.length<8){msg.textContent="Пароль — не короче 8 знаков.";return}if(pw!==pw2){msg.textContent="Пароли не совпадают.";return}
      b.disabled=true;try{const sb=await client();const {error}=await sb.auth.updateUser({password:pw});if(error)throw error;msg.style.color="var(--ink)";msg.textContent="Пароль сохранён. Вы вошли.";setTimeout(()=>location.reload(),900)}
      catch(e){b.disabled=false;msg.textContent=/expired|invalid/i.test(String(e&&e.message))?"Ссылка устарела. Запросите новое письмо: «Восстановить пароль».":"Не получилось сохранить пароль. Попробуйте ещё раз."}}};
  draw();ov.addEventListener("pointerdown",ev=>{if(ev.target===ov)ov.remove()})}
/* пришли по ссылке из письма: войти по токенам восстановления и спросить новый пароль */
if(RECOVERY)client().then(sb=>sb.auth.setSession({access_token:RECOVERY.a,refresh_token:RECOVERY.r})).then(({error})=>{const go=()=>{if(error){login("fg");setTimeout(()=>{const m=document.querySelector(".be-msg");if(m)m.textContent="Ссылка устарела. Запросите новое письмо."},50)}else login("np")};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()}).catch(()=>{});
async function logout(){const sb=await client();await sb.auth.signOut();location.reload()}
let hasSes=false;try{hasSes=Object.keys(localStorage).some(k=>/^sb-.+-auth-token$/.test(k))}catch(e){}
/* ---------- этап 8: пространства посетителей и правка предметов книги ----------
   Права решает база (schema2.sql); здесь только запросы и понятные коды ошибок:
   login, limit_spaces, limit_objects, too_large, bad_type, broken_image, not_permitted, offline, not_found, invalid, failed. */
const SP_FLOORS=["551","43","17","-1"];
const SP_LIM={spaces:3,objects:24,fileBytes:2*1024*1024,maxSide:1600,targetBytes:600*1024,types:["image/jpeg","image/png","image/webp"]};
const SP_MSG={
  museum_video_type:"Выберите видео MP4 (предпочтительно H.264).",
  museum_track_type:"Для трека выберите файл MP3, M4A или OGG.",museum_track_size:"Аудиофайл должен быть не больше 6 МБ.",museum_track_setup:"Для музыки комнат нужно обновить сервер (schema11).",museum_track_title:"Укажите название трека.",museum_archive_size:"Слишком много записей: попробуйте выгрузить их по месяцам.",
  museum_video_size:"Видео должно быть не больше 6 МБ.",
  museum_video_scope:"Видео можно сохранить только для себя, в комнате дня.",
  museum_video_setup:"Хранилище видео ещё не настроено. Выполните server/schema9.sql в Supabase.",
  login:"Войдите, чтобы продолжить.",
  limit_spaces:"У вас уже 3 пространства — это предел. Удалите одно, чтобы создать новое.",
  limit_objects:"В пространстве уже 24 предмета — это предел.",
  limit_halls:"Залов автора уже 40 — это предел. Удалите один, чтобы добавить новый.",
  too_large:"Файл больше 2 МБ. Уменьшите его и попробуйте снова.",
  bad_type:"Подходят только изображения JPEG, PNG или WebP.",
  broken_image:"Не удалось прочитать изображение. Возможно, файл повреждён.",
  not_permitted:"Нет прав на это действие.",
  offline:"Нет связи с сервером. Проверьте интернет и повторите.",
  not_found:"Пространство не найдено или недоступно.",
  invalid:"Проверьте поля: пустое название или слишком длинный текст.",
  failed:"Не получилось. Попробуйте ещё раз."};
function spFail(code,detail){const e=new Error(code);e.code=code;if(detail)e.detail=String(detail).slice(0,300);return e}
function spMap(err){if(err&&err.code&&SP_MSG[err.code]&&!/^\d/.test(err.code))return err;
  const m=String(err&&(err.message||err.error||err.msg)||err||""),st=+(err&&(err.statusCode||err.status))||0,c=String(err&&err.code||"");
  if((typeof navigator!=="undefined"&&navigator.onLine===false)||/Failed to fetch|NetworkError|Load failed|network|fetch failed|ERR_/i.test(m))return spFail("offline",m);
  if(/limit: 3/.test(m))return spFail("limit_spaces",m);
  if(/limit: 24/.test(m))return spFail("limit_objects",m);
  if(/limit: 40/.test(m))return spFail("limit_halls",m);
  if(st===413||/maximum allowed size|too large/i.test(m))return spFail("too_large",m);
  if(st===415||/mime type|invalid_mime/i.test(m))return spFail("bad_type",m);
  if(c==="42501"||st===403||/row-level security|permission denied|not_permitted|Unauthorized/i.test(m))return spFail("not_permitted",m);
  if(c==="23514"||c==="22001"||/check constraint|too long/i.test(m))return spFail("invalid",m);
  if(/JWT|not authenticated/i.test(m))return spFail("login",m);
  return spFail("failed",m)}
async function spRun(q){let r;try{r=await q}catch(e){throw spMap(e)}if(r&&r.error)throw spMap(r.error);return r?r.data:null}
const spRand=()=>{const a=new Uint8Array(9);(crypto.getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*256|0));return Array.from(a,b=>("0"+b.toString(16)).slice(-2)).join("")+Date.now().toString(36)};
const spPathOk=p=>typeof p==="string"&&p.length<=300&&/^(book|[0-9a-f-]{36})\/[A-Za-z0-9_-]{4,80}\.(webp|jpg|png)$/.test(p);
function spUrl(p){return spPathOk(p)?C.supabaseUrl.replace(/\/$/,"")+"/storage/v1/object/public/spaces/"+p:""}
let spMeP=null;
/* этап 25: роль куратора (schema5.sql) и режим «смотреть как посетитель» (sessionStorage cv2_asguest): владелец видит сайт без своих кнопок */
const asGuest=()=>{try{return sessionStorage.getItem("cv2_asguest")==="1"}catch(e){return false}};
let spRealP=null;
function spReal(){if(!spRealP)spRealP=(async()=>{const id=await uid().catch(()=>null);let owner=false,curator=false;if(id){try{owner=await user.isOwner()}catch(e){}
    if(!owner)try{const sb=await client();const {data,error}=await sb.from("curators").select("id").eq("id",id).maybeSingle();curator=!error&&!!data}catch(e){}}return {id,owner,curator}})();return spRealP}
function spMe(){if(!spMeP)spMeP=spReal().then(r=>asGuest()?{id:r.id,owner:false,curator:false,guestView:r.owner||r.curator}:r);return spMeP}
async function spNeedMe(){const me=await spMe();if(!me.id)throw spFail("login");return me}

/* изображение: проверка, уменьшение до 1600 px по длинной стороне, WebP (или JPEG) не больше ~600 КБ, без метаданных */
async function spDecode(file){
  if(window.createImageBitmap){try{return await createImageBitmap(file,{imageOrientation:"from-image"})}catch(e){}}
  return await new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res(im)};im.onerror=()=>{URL.revokeObjectURL(u);rej(spFail("broken_image"))};im.src=u})}
const spBlob=(c,type,q)=>new Promise(r=>c.toBlob(b=>r(b),type,q));
async function spPrepare(file,onProgress,lim){lim=lim||{};const MAXS=lim.maxSide||SP_LIM.maxSide,TGT=lim.targetBytes||SP_LIM.targetBytes;
  if(!file||typeof file.size!=="number")throw spFail("bad_type");
  if(SP_LIM.types.indexOf(String(file.type).toLowerCase())<0)throw spFail("bad_type");
  if(file.size>SP_LIM.fileBytes)throw spFail("too_large");
  if(onProgress)onProgress({stage:"prepare",p:.1});
  let bm;try{bm=await spDecode(file)}catch(e){throw spFail("broken_image")}
  const W0=bm.width||bm.naturalWidth,H0=bm.height||bm.naturalHeight;if(!W0||!H0)throw spFail("broken_image");
  let k=Math.min(1,MAXS/Math.max(W0,H0)),out=null,type="image/webp";
  for(let pass=0;pass<5&&!out;pass++){const w=Math.max(1,Math.round(W0*k)),h=Math.max(1,Math.round(H0*k));
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");
    g.fillStyle="#ffffff";g.fillRect(0,0,w,h);g.drawImage(bm,0,0,w,h);
    for(const q of [.86,.76,.64,.52]){let b=await spBlob(c,"image/webp",q);if(!b||b.type!=="image/webp"){b=await spBlob(c,"image/jpeg",q);type="image/jpeg"}else type="image/webp";
      if(b&&b.size<=TGT){out={blob:b,w,h,type};break}}
    k*=.8}
  if(bm.close)try{bm.close()}catch(e){}
  if(!out)throw spFail("too_large");
  if(onProgress)onProgress({stage:"prepare",p:.4});
  return out}
async function spUpload(file,opts){opts=opts||{};const me=await spNeedMe();const onP=opts.onProgress;
  const prep=await spPrepare(file,onP,opts.lim);
  const folder=opts.book?"book":me.id;if(opts.book&&!me.owner&&!(await spEditor()))throw spFail("not_permitted");
  const path=folder+"/"+spRand()+(prep.type==="image/webp"?".webp":".jpg");
  if(onP)onP({stage:"upload",p:.5});
  const sb=await client();
  await spRun(sb.storage.from("spaces").upload(path,prep.blob,{contentType:prep.type,cacheControl:"31536000",upsert:false}));
  if(onP)onP({stage:"done",p:1});
  return {path,url:spUrl(path),w:prep.w,h:prep.h,bytes:prep.blob.size,type:prep.type}}
async function spRemoveFiles(paths){const ps=[...new Set((paths||[]).filter(p=>spPathOk(p)||(typeof p==="string"&&/^halls\/[a-z]{1,3}\/[A-Za-z0-9_-]{4,80}\.(webp|jpg|png)$/.test(p))))];if(!ps.length)return {requested:0,removed:0};
  const sb=await client();const d=await spRun(sb.storage.from("spaces").remove(ps));return {requested:ps.length,removed:Array.isArray(d)?d.length:0}}

/* room: общие поля комнаты (форма описана в server/SPACES.md) */
const SP_SIZES={s:{room:[6,6],gallery:[10,4]},m:{room:[9,7],gallery:[14,5]},l:{room:[12,9],gallery:[20,6]}};
const SP_HEX=/^#[0-9a-fA-F]{6}$/;
function spSurf(s,defColor){s=s&&typeof s==="object"?s:{};return {img:spPathOk(s.img)?s.img:"",fit:s.fit==="stretch"?"stretch":"tile",color:SP_HEX.test(s.color||"")?s.color:defColor,tile:Math.min(6,Math.max(.5,+s.tile||2))}}
function spRoom(r){r=r&&typeof r==="object"?r:{};const size=SP_SIZES[r.size]?r.size:"m",shape=r.shape==="gallery"?"gallery":"room";const wd=SP_SIZES[size][shape];
  const h=[3,3.5,4].indexOf(+r.h)>=0?+r.h:3.5;const W=r.walls&&typeof r.walls==="object"?r.walls:{};
  const walls={mode:W.mode==="each"?"each":"one",all:spSurf(W.all,"#E9E4DA")};["n","e","s","w"].forEach(k=>{if(W[k])walls[k]=spSurf(W[k],walls.all.color)});
  return {v:1,size,shape,w:wd[0],d:wd[1],h,walls,floor:spSurf(r.floor,"#8B6F55"),ceil:spSurf(r.ceil,"#F4F2EE")}}
function spRoomImgs(r){r=r||{};const W=r.walls||{};return [W.all,W.n,W.e,W.s,W.w,r.floor,r.ceil].map(s=>s&&s.img).filter(spPathOk)}
function spCover(r){r=r||{};const W=r.walls||{};const c=[W.all,W.n,W.e,W.w,W.s].find(s=>s&&spPathOk(s.img));return c?spUrl(c.img):""}
function spPlace(p){p=p&&typeof p==="object"?p:{};const o={kind:p.kind==="ped"?"ped":"wall"};
  if(o.kind==="wall"&&["n","e","s","w"].indexOf(p.wall)>=0&&isFinite(+p.u)){o.wall=p.wall;o.u=+(+p.u).toFixed(2);o.y=isFinite(+p.y)?+(+p.y).toFixed(2):1.5}
  if(o.kind==="ped"&&isFinite(+p.x)&&isFinite(+p.z)){o.x=+(+p.x).toFixed(2);o.z=+(+p.z).toFixed(2);o.r=isFinite(+p.r)?Math.round(+p.r)%360:0}
  return o}
const SP_COLS0="id,owner,floor,title,descr,room,status,note,created_at,updated_at";let SP_COLS=SP_COLS0+",kind,hall";
/* этап 13: поля kind/hall появляются после server/schema4.sql. Пока их нет в базе — запросы идут с прежним набором полей (сайт не ломается) */
let spColsP=null;function spCols(){if(!spColsP)spColsP=(async()=>{try{const sb=await client();const r=await sb.from("spaces").select("id,kind,hall").limit(1);const e=r&&r.error;
  if(e){const m=String(e.message||"");if(String(e.code)==="42703"||/column/i.test(m))SP_COLS=SP_COLS0;else spColsP=null}}catch(e){spColsP=null}return SP_COLS})();return spColsP}
const OB_COLS="id,space,owner,name,descr,img,place,sort,updated_at";
const spIsHall=r=>!!r&&r.kind==="hall";
async function spDecorate(rows){rows=rows||[];if(!rows.length)return rows;const sb=await client();
  const objs=await spRun(sb.from("space_objects").select("space").in("space",rows.map(r=>r.id)));const cnt={};(objs||[]).forEach(o=>cnt[o.space]=(cnt[o.space]||0)+1);
  let names={};try{names=await user.profiles([...new Set(rows.map(r=>r.owner))])}catch(e){}
  return rows.map(r=>Object.assign({},r,{room:spRoom(r.room),kind:spIsHall(r)?"hall":"visitor",hall:spIsHall(r)?haNorm(r.hall):{},count:cnt[r.id]||0,author:spIsHall(r)?"автор сайта":(names[r.owner]&&names[r.owner].name)||"посетитель",cover:spCover(r.room)}))}
/* Optional presentation overlay: no writes to visitor or source objects. */
async function publishedPlacement(sb,rows){
  const ids=rows.filter(s=>spIsHall(s)&&s.status==="approved").map(s=>s.id);
  if(!ids.length)return {};
  let timeout;
  try{return (await Promise.race([spRun(sb.rpc("museum_project_placement_read",{p_halls:ids})),new Promise(r=>timeout=setTimeout(()=>r(null),550))]))||{}}
  catch(_){return {}}finally{clearTimeout(timeout)}
}
const spaces={
  FLOORS:SP_FLOORS,LIMITS:SP_LIM,SIZES:SP_SIZES,message:c=>SP_MSG[c&&c.code||c]||SP_MSG.failed,url:spUrl,pathOk:spPathOk,normRoom:spRoom,normPlace:spPlace,roomImages:spRoomImgs,
  me:spMe,
  async list(floor){if(SP_FLOORS.indexOf(String(floor))<0)throw spFail("invalid");const sb=await client();
    await spCols();return (await spDecorate(await spRun(sb.from("spaces").select(SP_COLS).eq("floor",String(floor)).eq("status","approved").order("updated_at",{ascending:false}).limit(200)))).filter(r=>!spIsHall(r))},
  async mine(){const me=await spNeedMe();const sb=await client();await spCols();return spDecorate(await spRun(sb.from("spaces").select(SP_COLS).eq("owner",me.id).order("created_at",{ascending:true})))},
  async get(id){const sb=await client();await spCols();const rows=await spRun(sb.from("spaces").select(SP_COLS).eq("id",String(id)).limit(1));if(!rows||!rows.length)throw spFail("not_found");
    const [s]=await spDecorate(rows);const [objs,placements]=await Promise.all([spRun(sb.from("space_objects").select(OB_COLS).eq("space",s.id).order("sort",{ascending:true})),publishedPlacement(sb,[s])]);
    s.objects=(objs||[]).map(o=>Object.assign({},o,{place:spPlace(placements[o.id]||o.place),url:spUrl(o.img)})).sort((a,b)=>(a.sort-b.sort)||String(a.id).localeCompare(String(b.id)));
    const me=await spMe();s.mine=!!me.id&&(s.owner===me.id);s.canEdit=s.mine||me.owner;return s},
  async create(f){await spNeedMe();f=f||{};const sb=await client();await spCols();
    const row={floor:String(f.floor),title:String(f.title||"").trim().slice(0,60),descr:String(f.descr||"").slice(0,600),room:spRoom(f.room)};
    if(SP_FLOORS.indexOf(row.floor)<0||!row.title)throw spFail("invalid");
    const d=await spRun(sb.from("spaces").insert(row).select(SP_COLS));if(!d||!d.length)throw spFail("not_permitted");return d[0]},
  async update(id,patch){const me=await spNeedMe();patch=patch||{};const row={};
    if("floor" in patch){if(SP_FLOORS.indexOf(String(patch.floor))<0)throw spFail("invalid");row.floor=String(patch.floor)}
    if("title" in patch){row.title=String(patch.title||"").trim().slice(0,60);if(!row.title)throw spFail("invalid")}
    if("descr" in patch)row.descr=String(patch.descr||"").slice(0,600);
    if("room" in patch)row.room=spRoom(patch.room);
    if(!me.owner&&!me.curator&&("status" in patch&&patch.status!=="pending"||"note" in patch))throw spFail("not_permitted");
    if(me.owner||me.curator){if("status" in patch&&["pending","approved","hidden"].indexOf(patch.status)>=0)row.status=patch.status;if("note" in patch)row.note=String(patch.note||"").slice(0,300)}
    if(!Object.keys(row).length)throw spFail("invalid");const sb=await client();await spCols();
    const d=await spRun(sb.from("spaces").update(row).eq("id",String(id)).select(SP_COLS));if(!d||!d.length)throw spFail("not_permitted");return d[0]},
  async remove(id){await spNeedMe();const s=await spaces.get(id);if(!s.canEdit)throw spFail("not_permitted");const sb=await client();
    const files=s.kind==="hall"?[]:spRoomImgs(s.room).concat(s.objects.map(o=>o.img),haImgs(s.hall));
    const d=await spRun(sb.from("spaces").delete().eq("id",s.id).select("id"));if(!d||!d.length)throw spFail("not_permitted");
    let f={requested:0,removed:0};try{f=await spRemoveFiles(files)}catch(e){f.error=e.code}return {id:s.id,files:f}},
  async addObject(space,o){await spNeedMe();o=o||{};const sb=await client();
    const row={space:String(space),name:String(o.name||"").trim().slice(0,80),descr:String(o.descr||"").slice(0,1200),img:spPathOk(o.img)?o.img:"",place:spPlace(o.place),sort:Number.isFinite(+o.sort)?Math.round(+o.sort):0};
    if(!row.name)throw spFail("invalid");
    const d=await spRun(sb.from("space_objects").insert(row).select(OB_COLS));if(!d||!d.length)throw spFail("not_permitted");return d[0]},
  async updateObject(id,patch){await spNeedMe();patch=patch||{};const row={};
    if("name" in patch){row.name=String(patch.name||"").trim().slice(0,80);if(!row.name)throw spFail("invalid")}
    if("descr" in patch)row.descr=String(patch.descr||"").slice(0,1200);
    if("img" in patch)row.img=spPathOk(patch.img)?patch.img:"";
    if("place" in patch)row.place=spPlace(patch.place);
    if("sort" in patch)row.sort=Math.round(+patch.sort)||0;
    const sb=await client();const d=await spRun(sb.from("space_objects").update(row).eq("id",String(id)).select(OB_COLS));if(!d||!d.length)throw spFail("not_permitted");return d[0]},
  async removeObject(id){const me=await spNeedMe();const sb=await client();
    const cur=await spRun(sb.from("space_objects").select(OB_COLS).eq("id",String(id)).limit(1));if(!cur||!cur.length)throw spFail("not_found");
    const d=await spRun(sb.from("space_objects").delete().eq("id",String(id)).select("id"));if(!d||!d.length)throw spFail("not_permitted");
    /* в базе удаление предмета не возвращает пространство на проверку (триггер только на insert/update) — просим сами */
    if(!me.owner){try{await spRun(sb.from("spaces").update({status:"pending"}).eq("id",cur[0].space).eq("status","approved").select("id"))}catch(e){}}
    try{await spRemoveFiles([cur[0].img])}catch(e){}return {id:String(id)}},
  async reorder(space,ids){await spNeedMe();const sb=await client();
    const cur=await spRun(sb.from("space_objects").select("id,sort").eq("space",String(space)));const by={};(cur||[]).forEach(o=>by[o.id]=o.sort);
    for(let i=0;i<ids.length;i++){if(by[ids[i]]===i)continue;const d=await spRun(sb.from("space_objects").update({sort:i}).eq("id",ids[i]).select("id"));if(!d||!d.length)throw spFail("not_permitted")}return true},
  /* часть 2: всё для 3D-этажа — одобренные пространства этажа и свои (любого статуса), с предметами; порядок — по времени создания */
  async world(floor){floor=String(floor);if(SP_FLOORS.indexOf(floor)<0)throw spFail("invalid");const sb=await client();const me=await spMe();await spCols();
    const pub=await spRun(sb.from("spaces").select(SP_COLS).eq("floor",floor).eq("status","approved").order("created_at",{ascending:true}).limit(200));
    const own=me.id?await spRun(sb.from("spaces").select(SP_COLS).eq("floor",floor).eq("owner",me.id).order("created_at",{ascending:true})):[];
    const by=new Map();(pub||[]).concat(own||[]).forEach(r=>by.set(r.id,r));
    const rows=(await spDecorate([...by.values()])).filter(r=>!(spIsHall(r)&&r.hall.dock&&r.hall.dock.hall)).sort((a,b)=>String(a.created_at||"").localeCompare(String(b.created_at||""))||String(a.id).localeCompare(String(b.id)));
    if(!rows.length)return [];
    const [objs,placements]=await Promise.all([spRun(sb.from("space_objects").select(OB_COLS).in("space",rows.map(r=>r.id))),publishedPlacement(sb,rows)]);const os={};
    (objs||[]).forEach(o=>(os[o.space]=os[o.space]||[]).push(Object.assign({},o,{place:spPlace(placements[o.id]||o.place),url:spUrl(o.img)})));
    return rows.map(s=>Object.assign(s,{objects:(os[s.id]||[]).sort((a,b)=>(a.sort-b.sort)||String(a.id).localeCompare(String(b.id))),mine:!!me.id&&s.owner===me.id,canEdit:(!!me.id&&s.owner===me.id)||me.owner}))},
  /* часть 2: расстановка в 3D — записать place предмета и вернуть статус пространства (база сама возвращает на проверку) */
  async place(id,place){const o=await spaces.updateObject(id,{place});const sb=await client();
    const s=await spRun(sb.from("spaces").select("id,status").eq("id",o.space).limit(1));return {obj:Object.assign({},o,{place:spPlace(o.place)}),status:s&&s[0]?s[0].status:""}},
  uploadImage:spUpload,removeImages:spRemoveFiles,prepareImage:spPrepare,
  /* модерация: база пускает только админов, интерфейс лишь отражает */
  async review(status){const me=await spNeedMe();if(!me.owner&&!me.curator)throw spFail("not_permitted");const sb=await client();
    await spCols();let q=sb.from("spaces").select(SP_COLS);if(status)q=q.eq("status",status);return (await spDecorate(await spRun(q.order("updated_at",{ascending:false}).limit(500)))).filter(r=>!spIsHall(r))},
  async pendingCount(){const me=await spMe();if(!me.owner&&!me.curator)return 0;const sb=await client();const d=await spRun(sb.from("spaces").select("id").eq("status","pending").limit(500));return (d||[]).length},
  approve(id){return spaces.update(id,{status:"approved",note:""})},
  hide(id,note){return spaces.update(id,note==null?{status:"hidden"}:{status:"hidden",note})},
  returnWithNote(id,note){return spaces.update(id,{status:"pending",note:String(note||"").slice(0,300)})}
};
/* ---------- этап 13: залы автора сайта — строки spaces с kind='hall' (server/schema4.sql; форма hall — server/SPACES.md) ----------
   Читают все (зал всегда «опубликован»), создаёт, правит и удаляет только админ (решает база). Предметы зала — space_objects, картинки — папка автора в бакете spaces */
const HA_LIM={halls:40,bytes:7000,paintings:12,maxSide:2048,targetBytes:1200*1024};
const HA_BOOK=["kv","pr","id","sv","dv","ot","se","n","kl","kr"];
const haImgOk=p=>spPathOk(p)||hsSiteOk(p);
function haNorm(h){h=h&&typeof h==="object"&&!Array.isArray(h)?h:{};const o={},d=h.dock;
  if(d&&typeof d==="object"&&!Array.isArray(d)){if(HA_BOOK.indexOf(d.hall)>=0&&["n","e","s","w"].indexOf(d.wall)>=0&&isFinite(+d.at)&&d.at!==null&&d.at!=="")o.dock={hall:d.hall,wall:d.wall,at:+(+d.at).toFixed(2)};
    else if(!d.hall)o.dock={after:typeof d.after==="string"&&/^(start|[0-9a-f-]{36})$/.test(d.after)?d.after:null,side:d.side==="l"||d.side==="r"?d.side:"auto"}}
  if(Array.isArray(h.paintings)){const P=[];h.paintings.forEach(p=>{if(P.length>=HA_LIM.paintings||!p||typeof p!=="object"||!haImgOk(p.img))return;
      P.push({img:p.img,title:typeof p.title==="string"?p.title.trim().slice(0,120):"",wall:["n","s","e","w"].indexOf(p.wall)>=0?p.wall:"n",u:hsNum(p.u,-40,40,0),w:hsNum(p.w,.2,6,1.4),h:hsNum(p.h,.2,6,1.05),y:hsNum(p.y,.3,8,1.5)})});
    if(P.length)o.paintings=P}
  if(["warm","cool","neutral"].indexOf(h.light)>=0)o.light=h.light;
  if(typeof h.note==="string"&&h.note.trim())o.note=h.note.trim().slice(0,300);
  return o}
const haImgs=h=>((h&&h.paintings)||[]).map(p=>p.img).filter(spPathOk);
async function haNeedAdmin(){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");return me}
let haP=null;
const halls={
  LIMITS:HA_LIM,BOOK:HA_BOOK,norm:haNorm,images:haImgs,imgOk:haImgOk,url:p=>spPathOk(p)?spUrl(p):hsSiteOk(p)?p:"",
  /* все залы автора (все этажи) с предметами; без полей schema4 в базе — пусто */
  load(opts){opts=opts||{};if(haP&&!opts.fresh)return haP;haP=(async()=>{const sb=await client();const cols=await spCols();if(cols===SP_COLS0)return [];
      const rows=await spDecorate(await spRun(sb.from("spaces").select(SP_COLS).eq("kind","hall").order("created_at",{ascending:true}).limit(200)));if(!rows.length)return [];
      const [objs,placements]=await Promise.all([spRun(sb.from("space_objects").select(OB_COLS).in("space",rows.map(r=>r.id))),publishedPlacement(sb,rows)]);const os={};(objs||[]).forEach(o=>(os[o.space]=os[o.space]||[]).push(Object.assign({},o,{place:spPlace(placements[o.id]||o.place),url:spUrl(o.img)})));
      const me=await spMe();return rows.filter(spIsHall).map(s=>Object.assign(s,{objects:(os[s.id]||[]).sort((a,b)=>(a.sort-b.sort)||String(a.id).localeCompare(String(b.id))),mine:!!me.id&&s.owner===me.id,canEdit:!!me.owner}))})();
    haP.catch(()=>{haP=null});return haP},
  async create(f){await haNeedAdmin();f=f||{};const sb=await client();await spCols();
    const row={floor:String(f.floor),title:String(f.title||"").trim().slice(0,60),descr:String(f.descr||"").slice(0,600),room:spRoom(f.room),kind:"hall",status:"approved",hall:haNorm(f.hall)};
    if(SP_FLOORS.indexOf(row.floor)<0||!row.title)throw spFail("invalid");if(JSON.stringify(row.hall).length>HA_LIM.bytes)throw spFail("invalid");
    const d=await spRun(sb.from("spaces").insert(row).select(SP_COLS));if(!d||!d.length)throw spFail("not_permitted");haP=null;if(!spIsHall(d[0]))throw spFail("not_permitted");return (await spDecorate(d))[0]},
  /* правка зала: название, подпись, этаж, комната (размер, поверхности), hall (стыковка, картины, свет, подпись при входе); ненужные картинки удаляются */
  async save(id,f){await spNeedEditor();f=f||{};const cur=await spaces.get(id);if(!spIsHall(cur))throw spFail("not_permitted");const row={};
    if("floor" in f){if(SP_FLOORS.indexOf(String(f.floor))<0)throw spFail("invalid");row.floor=String(f.floor)}
    if("title" in f){row.title=String(f.title||"").trim().slice(0,60);if(!row.title)throw spFail("invalid")}
    if("descr" in f)row.descr=String(f.descr||"").slice(0,600);
    if("room" in f)row.room=spRoom(f.room);
    if("hall" in f){row.hall=haNorm(f.hall);if(JSON.stringify(row.hall).length>HA_LIM.bytes)throw spFail("invalid")}
    if(!Object.keys(row).length)throw spFail("invalid");const sb=await client();
    const d=await spRun(sb.from("spaces").update(row).eq("id",String(id)).select(SP_COLS));if(!d||!d.length)throw spFail("not_permitted");haP=null;
    const n=(await spDecorate(d))[0];const keep=new Set(spRoomImgs(n.room).concat(haImgs(n.hall),cur.objects.map(o=>o.img)));
    void keep;return n},
  /* удалить зал: строка, предметы и все картинки (стены, картины, предметы) */
  async remove(id){await haNeedAdmin();const s=await spaces.get(id);if(!spIsHall(s))throw spFail("not_permitted");const r=await spaces.remove(id);haP=null;return r},
  uploadImage(file,opts){opts=opts||{};return spNeedEditor().then(()=>spUpload(file,{onProgress:opts.onProgress,lim:{maxSide:HA_LIM.maxSide,targetBytes:HA_LIM.targetBytes}}))},
  removeImages(paths){return spRemoveFiles((paths||[]).filter(spPathOk))}
};
/* правки предметов книги: читают все, пишут только админы */
let oeP=null;
const objEdits={
  url:spUrl,
  load(opts){opts=opts||{};if(oeP&&!opts.fresh)return oeP;oeP=(async()=>{const sb=await client();const d=await spRun(sb.from("obj_edits").select("id,data,updated_at").limit(5000));const out={};(d||[]).forEach(r=>{if(r&&typeof r.id==="string"&&r.data&&typeof r.data==="object")out[r.id]=r.data});return out})();
    oeP.catch(()=>{oeP=null});return oeP},
  async save(id,data){const me=await spNeedEditor();id=String(id);if(!id||id.length>40)throw spFail("invalid");
    if(JSON.stringify(data).length>7000)throw spFail("invalid");const sb=await client();
    const ex=await spRun(sb.from("obj_edits").select("id").eq("id",id).limit(1));
    const d=await spRun(ex&&ex.length?sb.from("obj_edits").update({data,updated_by:me.id,updated_at:new Date().toISOString()}).eq("id",id).select("id,data"):sb.from("obj_edits").insert({id,data,updated_by:me.id}).select("id,data"));
    if(!d||!d.length)throw spFail("not_permitted");oeP=null;return d[0]},
  async remove(id){const me=await spNeedEditor();const sb=await client();
    const d=await spRun(sb.from("obj_edits").delete().eq("id",String(id)).select("id"));oeP=null;return {id:String(id),removed:(d||[]).length}},
  /* часть 2: место предмета книги в 3D-музее (data.pos); pos=null — вернуть автоматическое; остальные правки сохраняются */
  async setPos(id,pos){const me=await spNeedEditor();id=String(id);const sb=await client();
    const cur=await spRun(sb.from("obj_edits").select("id,data").eq("id",id).limit(1));const data=Object.assign({},cur&&cur[0]&&cur[0].data||{});
    if(pos&&isFinite(+pos.x)&&isFinite(+pos.z)&&typeof pos.h==="string")data.pos={h:pos.h.slice(0,4),x:+(+pos.x).toFixed(2),z:+(+pos.z).toFixed(2),r:isFinite(+pos.r)?Math.round(+pos.r)%360:0};else delete data.pos;
    if(!Object.keys(data).length){if(cur&&cur.length)await objEdits.remove(id);oeP=null;return {id,data:null}}
    const r=await objEdits.save(id,data);return {id,data:r.data}}
};
/* ---------- этап 12: оформление залов музея книги (таблица hall_styles, server/schema3.sql; форма data — server/SPACES.md) ----------
   Читают все, пишет только админ (решает база). Картинки — бакет spaces, папка halls/<код зала>/. */
const HS_IDS=["kv","pr","id","sv","dv","ot","se","n","kl","kr","hb"];
const HS_LIM={paintings:12,bytes:7000,maxSide:2048,targetBytes:1200*1024};
const hsPathOk=(p,k)=>typeof p==="string"&&p.length<=300&&/^halls\/(kv|pr|id|sv|dv|ot|se|n|kl|kr|hb)\/[A-Za-z0-9_-]{4,80}\.(webp|jpg|png)$/.test(p)&&(!k||p.split("/")[1]===k);
const hsSiteOk=p=>typeof p==="string"&&p.length<=200&&/^img\/[A-Za-z0-9_\-/]+\.(webp|jpg|jpeg|png)$/.test(p)&&p.indexOf("..")<0;
const hsImgOk=(p,k)=>hsPathOk(p,k)||hsSiteOk(p);
function hsUrl(p){return hsPathOk(p)?C.supabaseUrl.replace(/\/$/,"")+"/storage/v1/object/public/spaces/"+p:hsSiteOk(p)?p:""}
const hsNum=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,+v.toFixed(2))):d};
function hsSurf(s,k){if(!s||typeof s!=="object"||Array.isArray(s))return null;const o={};if(SP_HEX.test(s.color||""))o.color=s.color.toUpperCase();if(hsImgOk(s.img,k))o.img=s.img;
  if(!o.color&&!o.img)return null;o.mode=s.mode==="stretch"?"stretch":"tile";return o}
/* нормализация: неверное и лишнее отбрасывается; пусто → {} (= прежний вид зала) */
function hsNorm(d,k){d=d&&typeof d==="object"&&!Array.isArray(d)?d:{};const o={};
  ["wall","floor","ceil"].forEach(n=>{const x=hsSurf(d[n],k);if(x)o[n]=x});
  if(Array.isArray(d.paintings)){const P=[];d.paintings.forEach(p=>{if(P.length>=HS_LIM.paintings||!p||typeof p!=="object"||!hsImgOk(p.img,k))return;
      P.push({img:p.img,title:typeof p.title==="string"?p.title.trim().slice(0,120):"",wall:["n","s","e","w"].indexOf(p.wall)>=0?p.wall:"n",u:hsNum(p.u,-40,40,0),w:hsNum(p.w,.2,6,1.4),h:hsNum(p.h,.2,6,1.05),y:hsNum(p.y,.3,8,1.5)})});
    if(P.length)o.paintings=P}
  if(["warm","cool","neutral"].indexOf(d.light)>=0)o.light=d.light;
  if(typeof d.note==="string"&&d.note.trim())o.note=d.note.trim().slice(0,300);
  return o}
const hsImgs=d=>{d=d||{};const a=[];["wall","floor","ceil"].forEach(n=>{if(d[n]&&d[n].img)a.push(d[n].img)});(d.paintings||[]).forEach(p=>a.push(p.img));return a.filter(p=>hsPathOk(p))};
/* для музея: те же данные, но img — готовый адрес */
function hsResolve(map){const out={};Object.keys(map||{}).forEach(k=>{if(HS_IDS.indexOf(k)<0)return;const d=hsNorm(map[k],k),r=JSON.parse(JSON.stringify(d));
  ["wall","floor","ceil"].forEach(n=>{if(r[n]&&r[n].img)r[n].img=hsUrl(r[n].img)});(r.paintings||[]).forEach(p=>p.img=hsUrl(p.img));if(Object.keys(r).length)out[k]=r});return out}
let hsP=null;
/* этап 57: «Редактор музея» (schema10 + schema14) правит все залы проекта так же, как владелец; без роли — только владелец */
let edP=null;
function spEditor(){if(!edP)edP=(async()=>{const me=await spMe();if(!me.id)return false;if(me.owner)return true;if(asGuest())return false;
  try{const sb=await client();const {data,error}=await sb.rpc("museum_editor_account");if(error)return false;return !!(data&&data.editor)}catch(_){return false}})();return edP}
async function spNeedEditor(){const me=await spNeedMe();if(!me.owner&&!(await spEditor()))throw spFail("not_permitted");return me}
async function hsNeedAdmin(){return spNeedEditor()}
const hallStyles={
  IDS:HS_IDS,LIMITS:HS_LIM,url:hsUrl,pathOk:hsPathOk,imgOk:hsImgOk,norm:hsNorm,resolve:hsResolve,images:hsImgs,
  load(opts){opts=opts||{};if(hsP&&!opts.fresh)return hsP;hsP=(async()=>{const sb=await client();const d=await spRun(sb.from("hall_styles").select("id,data,updated_at").limit(50));const out={};
      (d||[]).forEach(r=>{if(r&&HS_IDS.indexOf(r.id)>=0&&r.data&&typeof r.data==="object"){const n=hsNorm(r.data,r.id);if(Object.keys(n).length)out[r.id]=n}});return out})();
    hsP.catch(()=>{hsP=null});return hsP},
  /* сохранить оформление зала; пустое — удалить строку. Картинки, которые больше не нужны, удаляются из хранилища */
  async save(id,data){const me=await hsNeedAdmin();id=String(id);if(HS_IDS.indexOf(id)<0)throw spFail("invalid");const nd=hsNorm(data,id);
    if(!Object.keys(nd).length)return hallStyles.remove(id);if(JSON.stringify(nd).length>HS_LIM.bytes)throw spFail("invalid");const sb=await client();
    const ex=await spRun(sb.from("hall_styles").select("id,data").eq("id",id).limit(1));
    const d=await spRun(ex&&ex.length?sb.from("hall_styles").update({data:nd}).eq("id",id).select("id,data"):sb.from("hall_styles").insert({id,data:nd}).select("id,data"));
    if(!d||!d.length)throw spFail("not_permitted");hsP=null;
        return {id,data:hsNorm(d[0].data,id)}},
  async remove(id){await hsNeedAdmin();id=String(id);const sb=await client();const ex=await spRun(sb.from("hall_styles").select("id,data").eq("id",id).limit(1));
    const d=await spRun(sb.from("hall_styles").delete().eq("id",id).select("id"));hsP=null;
        if(ex&&ex.length&&!(d&&d.length))throw spFail("not_permitted");return {id,removed:(d||[]).length}},
  /* картинка для зала: проверка, уменьшение до 2048 px, WebP/JPEG ≤ ~1,2 МБ, папка halls/<зал>/ */
  async uploadImage(file,hall,opts){opts=opts||{};await hsNeedAdmin();hall=String(hall);if(HS_IDS.indexOf(hall)<0)throw spFail("invalid");const onP=opts.onProgress;
    const prep=await spPrepare(file,onP,{maxSide:HS_LIM.maxSide,targetBytes:HS_LIM.targetBytes});
    const path="halls/"+hall+"/"+spRand()+(prep.type==="image/webp"?".webp":".jpg");if(onP)onP({stage:"upload",p:.5});
    const sb=await client();await spRun(sb.storage.from("spaces").upload(path,prep.blob,{contentType:prep.type,cacheControl:"31536000",upsert:false}));
    if(onP)onP({stage:"done",p:1});return {path,url:hsUrl(path),w:prep.w,h:prep.h,bytes:prep.blob.size,type:prep.type}},
  removeImages(paths){return spRemoveFiles((paths||[]).filter(p=>hsPathOk(p)))}
};
/* ---------- этап 27: ролики в повествовании (server/schema6.sql). Без него — пустой список ---------- */
let smP=null;
const SM_URL=/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|instagram\.com|vimeo\.com)\/[^\s"'<>]{3,300}$/i;
function smClean(r){const c=Array.isArray(r.comments)?r.comments.filter(x=>x&&typeof x.text==="string").slice(0,40).map(x=>({who:String(x.who||"").slice(0,60),text:String(x.text).slice(0,600)})):[];
  return {n:r.n==null||r.n===""?null:Math.max(0,Math.min(999,Math.round(+r.n)||0)),ym:r.ym?Math.round(+r.ym)||null:null,url:String(r.url||"").trim(),title:String(r.title||"").slice(0,160),who:String(r.who||"").slice(0,60),note:String(r.note||"").slice(0,1200),comments:c,sort:Math.round(+r.sort||0)}}
/* этап 37: личный музей (schema8.sql) — вещи Галереи года, комнат людей и Вершины; близкие; ключи агента дня */
const MZ_URL={};
const MZ_VIDEO_BUCKET="museum-video",MZ_VIDEO_MAX=6_000_000;
async function mzCheckVideo(file){
  if(!file||!(/\.mp4$/i.test(file.name||""))||!["video/mp4","","application/octet-stream"].includes(file.type||""))throw spFail("museum_video_type");
  if(file.size>MZ_VIDEO_MAX)throw spFail("museum_video_size");
  const sig=new Uint8Array(await file.slice(0,12).arrayBuffer());
  if(sig.length<12||String.fromCharCode(...sig.subarray(4,8))!=="ftyp")throw spFail("museum_video_type");
}
/* Private day tracks and streamed index of an owner's diary; never used by a public view. */
const MZ_TRACK_BUCKET="museum-day-audio",MZ_TRACK_MAX=6_000_000;
const MZ_TRACK_FIELDS="day,title,artist,audio_path";
const mzTrackMime={mp3:"audio/mpeg",m4a:"audio/mp4",ogg:"audio/ogg"};
function mzTrackDate(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>="2026-12-13"&&d<="2027-12-31"}
function mzTrackPath(p,id){return !!id&&typeof p==="string"&&p.startsWith(id+"/")&&/^[0-9a-z]{16,48}\.(mp3|m4a|ogg)$/.test(p.slice(id.length+1))}
function mzTrackFail(e){if(noSchema(e)||/bucket not found/i.test(e&&(e.message||e.detail)||""))throw spFail("museum_track_setup");throw spMap(e)}
async function mzTrackType(file){
  const ext=((file&&file.name||"").match(/\.(mp3|m4a|ogg)$/i)||[])[1];
  if(!ext)throw spFail("museum_track_type");
  if(file.size>MZ_TRACK_MAX)throw spFail("museum_track_size");
  const e=ext.toLowerCase(),s=new Uint8Array(await file.slice(0,12).arrayBuffer()),four=(i,n)=>String.fromCharCode(...s.slice(i,i+n));
  if(e==="mp3"?!((s[0]===255&&(s[1]&224)===224)||four(0,3)==="ID3"):e==="m4a"?four(4,4)!=="ftyp":four(0,4)!=="OggS")throw spFail("museum_track_type");
  return {e,mime:mzTrackMime[e]};
}
async function mzReadTrack(sb,id,day){
  const {data,error}=await sb.from("museum_day_tracks").select(MZ_TRACK_FIELDS).eq("owner",id).eq("day",day).maybeSingle();
  if(error)mzTrackFail(error);return data||null;
}
async function mzRemoveTrackFile(sb,id,path){
  if(!mzTrackPath(path,id))return true;
  try{const r=await sb.storage.from(MZ_TRACK_BUCKET).remove([path]);return !r.error}catch(_){return false}
}
const dayTracks={
  async get(day){const me=await spNeedMe();if(!mzTrackDate(day))throw spFail("invalid");return mzReadTrack(await client(),me.id,day)},
  async range(from,to){
    const me=await spNeedMe();if(!mzTrackDate(from)||!mzTrackDate(to)||from>to)throw spFail("invalid");const sb=await client();
    const {data,error}=await sb.from("museum_day_tracks").select(MZ_TRACK_FIELDS).eq("owner",me.id).gte("day",from).lte("day",to).order("day").limit(384);
    if(error)mzTrackFail(error);return (data||[]).map(t=>({day:t.day,title:t.title,artist:t.artist,has_audio:!!t.audio_path}));
  },
  async url(path){const me=await spNeedMe();if(!mzTrackPath(path,me.id))return "";
    const {data,error}=await (await client()).storage.from(MZ_TRACK_BUCKET).createSignedUrl(path,900);
    if(error)mzTrackFail(error);return data&&data.signedUrl||"";
  },
  async save(day,meta,file,{removeAudio=false}={}){
    const me=await spNeedMe();if(!mzTrackDate(day))throw spFail("invalid");const sb=await client();
    const title=String(meta.title||"").trim().slice(0,150),artist=String(meta.artist||"").trim().slice(0,150);
    if(!title)throw spFail("museum_track_title");
    const row={owner:me.id,day,title,artist};let added="",previous=null;
    if(file||removeAudio)previous=await mzReadTrack(sb,me.id,day);
    if(file){const {e,mime}=await mzTrackType(file);const path=me.id+"/"+spRand()+"."+e;let r;
      try{r=await sb.storage.from(MZ_TRACK_BUCKET).upload(path,file,{contentType:mime,cacheControl:"60",upsert:false})}catch(err){mzTrackFail(err)}
      if(r.error)mzTrackFail(r.error);row.audio_path=added=path;
    }else if(removeAudio)row.audio_path="";
    const {data,error}=await sb.from("museum_day_tracks").upsert(row,{onConflict:"owner,day",defaultToNull:false}).select(MZ_TRACK_FIELDS).single();
    if(error){if(added&&/^(2[23][0-9A-Z]{3}|42501|42P01|PGRST20[02])$/.test(String(error.code||"")))await mzRemoveTrackFile(sb,me.id,added);mzTrackFail(error)}
    const cleanup=previous&&previous.audio_path!==data.audio_path?await mzRemoveTrackFile(sb,me.id,previous.audio_path):true;
    return {track:data,cleanup};
  },
  async remove(day){
    const me=await spNeedMe();if(!mzTrackDate(day))throw spFail("invalid");const sb=await client();
    const {data,error}=await sb.from("museum_day_tracks").delete().eq("owner",me.id).eq("day",day).select("audio_path").maybeSingle();
    if(error)mzTrackFail(error);return {cleanup:!data||await mzRemoveTrackFile(sb,me.id,data.audio_path)};
  }
};
async function mzDiaryItems(from,to){
  const me=await spNeedMe();if(!mzTrackDate(from)||!mzTrackDate(to)||from>to)throw spFail("invalid");const sb=await client(),all=[];
  // Ordered pagination: provider row caps must not turn a year export into an incomplete one.
  for(let offset=0;;offset+=500){
    const {data,error}=await sb.from("museum_items").select("zkey,kind,text,caption,who,at,created_at,status,access,mime,file")
      .eq("host",me.id).eq("zone","day").neq("status","rejected").gte("zkey",from).lte("zkey",to).order("zkey").order("id").range(offset,offset+499);
    if(error)mzTrackFail(error);all.push(...(data||[]));
    if(!data||data.length<500)return all;
    if(offset>=49500)throw spFail("museum_archive_size");
  }
}
const museum={
  dayTracks,diaryItems:mzDiaryItems,
  async me(){const m=await spMe();return {id:m.id||null,owner:!!m.owner,email:(m.email||"")}},
  async list(q){q=q||{};const me=await spMe();if(!me.id&&!q.public)return [];const sb=await client();let r=sb.from("museum_items").select("*").order("created_at",{ascending:true}).limit(q.limit||500);
    if(q.zone)r=r.eq("zone",q.zone);if(q.zkey)r=r.eq("zkey",q.zkey);if(q.host)r=r.eq("host",q.host==="me"?me.id:q.host);if(q.status)r=r.eq("status",q.status);if(q.like)r=r.like("zkey",q.like);
    const {data,error}=await r;if(error){if(noSchema(error))return null;throw spMap(error)}return data||[]},
  async add(it,file,onP){const me=await spNeedMe();const sb=await client();let f="",mime="";
    if(it.kind==="video"){
      if(it.zone!=="day"||it.slot!=="wall"||(it.host&&it.host!==me.id)||(it.access&&it.access!=="private"))throw spFail("museum_video_scope");
      if(file){await mzCheckVideo(file);const path=me.id+"/"+spRand()+".mp4";
        try{await spRun(sb.storage.from(MZ_VIDEO_BUCKET).upload(path,file,{contentType:"video/mp4",cacheControl:"60",upsert:false}))}catch(e){if(/bucket not found/i.test(e.detail||""))throw spFail("museum_video_setup");throw e}
        f=MZ_VIDEO_BUCKET+":"+path;mime="video/mp4";
      }else if(!it.file||it.mime!=="video/mp4"||!it.file.startsWith(MZ_VIDEO_BUCKET+":"+me.id+"/"))throw spFail("museum_video_type");
    }else if(file){if(/^audio\//.test(file.type)){if(file.size>8*1024*1024)throw spFail("too_large");const path=me.id+"/"+spRand()+"."+(file.type.split("/")[1]||"bin").replace(/[^a-z0-9]/g,"");
        await spRun(sb.storage.from("personal").upload(path,file,{contentType:file.type,upsert:false}));f="personal:"+path;mime=file.type}
      else{const prep=await spPrepare(file,onP,{fileBytes:20*1024*1024,maxSide:2400,targetBytes:900*1024});const path=me.id+"/"+spRand()+(prep.type==="image/webp"?".webp":".jpg");
        await spRun(sb.storage.from("personal").upload(path,prep.blob,{contentType:prep.type,cacheControl:"31536000",upsert:false}));f="personal:"+path;mime=prep.type}}
    const row=Object.assign({zone:"day",zkey:"",slot:"",kind:"note",text:"",caption:"",who:"",access:"private",status:"published",by:"owner",source_id:""},it,{owner:me.id});if(f){row.file=f;row.mime=mime}
    if(!row.host||row.host===me.id){row.host=me.id;row.by="owner";if(row.access==="all"&&!me.owner)row.status="pending"}else{row.by="visitor";row.status="pending"}delete row.id;delete row.created_at;delete row.updated_at;
    const {data,error}=await sb.from("museum_items").insert(row).select().single();if(error){
      if(it.kind==="video"){
        // Only clean up on a definitive DB rejection; a failed network response may hide a successful insert.
        if(f&&/^(2[23][0-9A-Z]{3}|42501)$/.test(String(error.code||"")))try{await sb.storage.from(MZ_VIDEO_BUCKET).remove([f.slice(MZ_VIDEO_BUCKET.length+1)])}catch(_){}
        if(noSchema(error)||/museum_items_kind_check/.test(error.message||""))throw spFail("museum_video_setup");
      }
      if(noSchema(error))return null;throw spMap(error)
    }return data},
  async update(id,patch){const sb=await client();const {data,error}=await sb.from("museum_items").update(patch).eq("id",id).select().single();if(error)throw spMap(error);return data},
  async del(id){const sb=await client();const {error}=await sb.from("museum_items").delete().eq("id",id);if(error)throw spMap(error);return true},
  async pub(zone,zkey,like){const sb=await client();const {data,error}=await sb.rpc("museum_public",{p_zone:zone,p_zkey:zkey||null,p_like:like||null});if(error){if(noSchema(error))return null;throw spMap(error)}return data||[]},
  async log(limit){const sb=await client();const {data,error}=await sb.from("museum_log").select("*").order("id",{ascending:false}).limit(limit||200);if(error){if(noSchema(error))return null;throw spMap(error)}return data||[]},
  async restore(id){const sb=await client();const {data,error}=await sb.rpc("museum_restore",{p_log:id});if(error)throw spMap(error);return data},
  /* ссылка на файл вещи: personal:… — подписанная на час; blob:… — base64 от сервера (только владельцу) */
  async fileUrl(f){if(!f)return "";if(MZ_URL[f]&&MZ_URL[f].t>Date.now())return MZ_URL[f].u;const sb=await client();let u="";
    if(f.startsWith("personal:")){const {data,error}=await sb.storage.from("personal").createSignedUrl(f.slice(9),3600);if(!error&&data)u=data.signedUrl}
    else if(f.startsWith(MZ_VIDEO_BUCKET+":")){
      const me=await spMe(),path=f.slice(MZ_VIDEO_BUCKET.length+1);
      if(!me.id||!path.startsWith(me.id+"/"))return "";
      const {data,error}=await sb.storage.from(MZ_VIDEO_BUCKET).createSignedUrl(path,600);return !error&&data?data.signedUrl:"";
    }
    else if(f.startsWith("blob:")){const {data,error}=await sb.rpc("museum_blob",{p_id:f.slice(5)});if(!error&&data)u="data:"+data.mime+";base64,"+data.b64}
    else if(/^https:\/\//.test(f))u=f;
    if(u)MZ_URL[f]={u,t:Date.now()+50*60*1000};return u},
  people:{
    async list(){const me=await spMe();if(!me.id)return [];const sb=await client();const {data,error}=await sb.from("museum_people").select("*").order("created_at");if(error){if(noSchema(error))return null;throw spMap(error)}return data||[]},
    async save(p){const me=await spNeedMe();const sb=await client();const row=Object.assign({},p,{owner:me.id});let r;if(row.id)r=await sb.from("museum_people").update(row).eq("id",row.id).select().single();else{delete row.id;r=await sb.from("museum_people").insert(row).select().single()}
      if(r.error)throw spMap(r.error);return r.data},
    async del(id){const sb=await client();const {error}=await sb.from("museum_people").delete().eq("id",id);if(error)throw spMap(error);return true}},
  close:{
    async list(){const me=await spMe();if(!me.id)return [];const sb=await client();const {data,error}=await sb.from("museum_close").select("email").order("email");if(error){if(noSchema(error))return null;throw spMap(error)}return (data||[]).map(x=>x.email)},
    async add(email){const me=await spNeedMe();const sb=await client();const {error}=await sb.from("museum_close").insert({owner:me.id,email:String(email).trim().toLowerCase()});if(error&&!/duplicate/.test(error.message||""))throw spMap(error);return true},
    async del(email){const sb=await client();const {error}=await sb.from("museum_close").delete().eq("email",email);if(error)throw spMap(error);return true}},
  agent:{
    async list(){const me=await spMe();if(!me.id)return [];const sb=await client();const {data,error}=await sb.from("agent_keys").select("id,name,created_at,last_used,revoked_at").order("created_at",{ascending:false});if(error){if(noSchema(error))return null;throw spMap(error)}return data||[]},
    async create(name){await spNeedMe();const sb=await client();const {data,error}=await sb.rpc("agent_key_create",{p_name:name||"Агент дня"});if(error)throw spMap(error);return data},
    async revoke(id){const sb=await client();const {error}=await sb.from("agent_keys").update({revoked_at:new Date().toISOString()}).eq("id",id);if(error)throw spMap(error);return true},
    info(){return {url:C.supabaseUrl.replace(/\/$/,"")+"/rest/v1/rpc/",anon:C.anonKey||""}}}};
/* заметки разработчика (F9): только администратор; таблица dev_notes — server/schema7.sql */
const devNotes={
  async list(){const me=await spMe();if(!me.owner)return null;const sb=await client();const {data,error}=await sb.from("dev_notes").select("*").order("created_at",{ascending:false}).limit(500);if(error){if(noSchema(error))return null;throw spMap(error)}return (data||[]).map(r=>Object.assign(r,{pri:r.ctx&&r.ctx.pri||2,els:r.ctx&&r.ctx.els||[],shot:r.ctx&&r.ctx.shot||""}))},
  async save(n){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const sb=await client();const r={id:String(n.id).slice(0,40),route:String(n.route||"").slice(0,200),text:String(n.text||"").slice(0,4000),kind:String(n.kind||"").slice(0,20),status:String(n.status||"").slice(0,20),marks:n.marks||[],ctx:Object.assign({},n.ctx||{},{pri:n.pri||2,els:n.els||[],shot:String(n.shot||"").slice(0,250000)}),created_at:n.created_at||new Date().toISOString()};
    const {error}=await sb.from("dev_notes").upsert(r);if(error){if(noSchema(error))return false;throw spMap(error)}return true},
  async del(id){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const sb=await client();const {error}=await sb.from("dev_notes").delete().eq("id",id);if(error&&!noSchema(error))throw spMap(error);return true}};
const storyMedia={
  async load(o){if(o&&o.fresh)smP=null;if(!smP)smP=(async()=>{const sb=await client();const {data,error}=await sb.from("story_media").select("*").order("n",{ascending:true,nullsFirst:false}).order("sort",{ascending:true}).limit(2000);
      if(error){if(noSchema(error))return [];throw spMap(error)}return data||[]})().catch(e=>{smP=null;throw e});return smP},
  async save(row){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const r=smClean(row);if(!SM_URL.test(r.url))throw spFail("invalid");const sb=await client();
    const q=row.id?sb.from("story_media").update(r).eq("id",row.id).select("*"):sb.from("story_media").insert(r).select("*");const d=await adRun(q);smP=null;return d&&d[0]},
  async remove(id){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const sb=await client();await adRun(sb.from("story_media").delete().eq("id",id).select("id"));smP=null}
};
/* ---------- этап 25: Мастерская автора (server/schema5.sql). Без schema5 методы отвечают кодом "no_schema" ---------- */
const noSchema=e=>{const s=String(e&&(e.message||e.code)||"");return /does not exist|schema cache|42P01|42883|PGRST20[02]|Could not find/i.test(s)};
async function adRun(q){try{return await spRun(q)}catch(e){if(noSchema(e&&e.detail||e))throw spFail("no_schema");throw e}}
async function adRpc(fn,args){const sb=await client();const {data,error}=await sb.rpc(fn,args||{});if(error){if(noSchema(error))throw spFail("no_schema");throw spMap(error)}return data}
const VID=(()=>{try{let v=localStorage.getItem("cv2_vid");if(!v||!/^[a-z0-9]{8,24}$/.test(v)){v=spRand().slice(0,16);localStorage.setItem("cv2_vid",v)}return v}catch(e){return "t"+spRand().slice(0,12)}})();
let trOff=false;const trSeen=new Map();
/* событие для статистики: анонимно (номер браузера), без текста и без личных данных */
function track(kind,ref){if(trOff)return;ref=String(ref||"").slice(0,80);const k=kind+"|"+ref,now=Date.now();if(now-(trSeen.get(k)||0)<20000)return;trSeen.set(k,now);
  client().then(sb=>sb.from("events").insert({kind,ref,vid:VID})).then(r=>{if(r&&r.error&&noSchema(r.error))trOff=true}).catch(()=>{})}
const HLIB_FOLDERS=["book","halls/kv","halls/pr","halls/id","halls/sv","halls/dv","halls/ot","halls/se","halls/n","halls/kl","halls/kr","halls/hb"];
const admin={
  me:spMe,real:spReal,asGuest,setGuest(v){try{if(v)sessionStorage.setItem("cv2_asguest","1");else sessionStorage.removeItem("cv2_asguest")}catch(e){}spMeP=null},
  async staffIds(){return (await adRpc("staff_ids"))||[]},
  async staff(){return (await adRpc("list_staff"))||[]},
  async setCurator(email,on){return adRpc("set_curator",{p_email:String(email||"").trim(),p_on:!!on})},
  async history(f){f=f||{};const sb=await client();let q=sb.from("edit_history").select("id,tbl,row_id,op,data,by,at").order("at",{ascending:false}).limit(f.limit||200);
    if(f.tbl)q=q.eq("tbl",f.tbl);if(f.row)q=q.eq("row_id",String(f.row));return (await adRun(q))||[]},
  /* вернуть строку к состоянию из записи истории (data = как было ДО правки; null — строки тогда не было) */
  async restore(h){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const sb=await client();const d=h.data;
    if(h.tbl==="obj_edits"){if(!d){await spRun(sb.from("obj_edits").delete().eq("id",h.row_id));oeP=null;return "deleted"}return objEdits.save(h.row_id,d.data).then(r=>{oeP=null;return r})}
    if(h.tbl==="hall_styles"){if(!d){await spRun(sb.from("hall_styles").delete().eq("id",h.row_id));hsP=null;return "deleted"}
      const ex=await spRun(sb.from("hall_styles").select("id").eq("id",h.row_id).limit(1));await spRun(ex&&ex.length?sb.from("hall_styles").update({data:d.data}).eq("id",h.row_id).select("id"):sb.from("hall_styles").insert({id:h.row_id,data:d.data}).select("id"));hsP=null;return "ok"}
    if(h.tbl==="spaces"){if(!d){await spRun(sb.from("spaces").delete().eq("id",h.row_id).select("id"));haP=null;return "deleted"}
      const ex=await spRun(sb.from("spaces").select("id").eq("id",h.row_id).limit(1));const row={floor:d.floor,title:d.title,descr:d.descr,room:d.room,hall:d.hall||{},status:"approved"};
      await spRun(ex&&ex.length?sb.from("spaces").update(row).eq("id",h.row_id).select("id"):sb.from("spaces").insert(Object.assign({id:h.row_id,kind:"hall"},row)).select("id"));haP=null;return "ok"}
    if(h.tbl==="space_objects"){if(!d){await spRun(sb.from("space_objects").delete().eq("id",h.row_id).select("id"));haP=null;return "deleted"}
      const ex=await spRun(sb.from("space_objects").select("id").eq("id",h.row_id).limit(1));const row={name:d.name,descr:d.descr,img:d.img,place:d.place,sort:d.sort};
      await spRun(ex&&ex.length?sb.from("space_objects").update(row).eq("id",h.row_id).select("id"):sb.from("space_objects").insert(Object.assign({id:h.row_id,space:d.space},row)).select("id"));haP=null;return "ok"}
    if(h.tbl==="story_media"){if(!d){await spRun(sb.from("story_media").delete().eq("id",h.row_id).select("id"));smP=null;return "deleted"}
      const ex=await spRun(sb.from("story_media").select("id").eq("id",h.row_id).limit(1));const row=smClean(d);
      await spRun(ex&&ex.length?sb.from("story_media").update(row).eq("id",h.row_id).select("id"):sb.from("story_media").insert(Object.assign({id:h.row_id},row)).select("id"));smP=null;return "ok"}
    throw spFail("invalid")},
  async reports(status){const sb=await client();let q=sb.from("reports").select("id,at,by,kind,target,excerpt,reason,status").order("at",{ascending:false}).limit(200);if(status)q=q.eq("status",status);return (await adRun(q))||[]},
  async setReport(id,status){const sb=await client();return adRun(sb.from("reports").update({status,handled_by:await uid()}).eq("id",id).select("id"))},
  async report(kind,target,excerpt,reason){await spNeedMe();const sb=await client();return adRun(sb.from("reports").insert({kind,target:String(target||"").slice(0,120),excerpt:String(excerpt||"").slice(0,400),reason:String(reason||"").slice(0,500),by:await uid()}).select("id"))},
  async blockedIds(){const sb=await client();const d=await adRun(sb.from("blocks").select("user_id,until").limit(1000));const now=Date.now();return (d||[]).filter(b=>!b.until||Date.parse(b.until)>now).map(b=>b.user_id)},
  async blocks(){const sb=await client();return (await adRun(sb.from("blocks").select("user_id,until,reason,at").order("at",{ascending:false}).limit(500)))||[]},
  async block(user,days,reason){const sb=await client();const until=days?new Date(Date.now()+days*864e5).toISOString():null;
    return adRun(sb.from("blocks").upsert({user_id:user,until,reason:String(reason||"").slice(0,300),by:await uid()}).select("user_id"))},
  async unblock(user){const sb=await client();return adRun(sb.from("blocks").delete().eq("user_id",user).select("user_id"))},
  async stats(days){return adRpc("stats_summary",{p_days:days||30})},
  /* библиотека картинок автора: book/, halls/<зал>/ и личная папка владельца (картинки залов автора); used — где используется */
  async library(){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const sb=await client();const out=[];
    for(const f of HLIB_FOLDERS.concat([me.id])){const {data,error}=await sb.storage.from("spaces").list(f,{limit:1000,sortBy:{column:"created_at",order:"desc"}});if(error)continue;
      (data||[]).filter(x=>x&&x.name&&x.id).forEach(x=>{const path=f+"/"+x.name;out.push({path,url:C.supabaseUrl.replace(/\/$/,"")+"/storage/v1/object/public/spaces/"+path,size:x.metadata&&x.metadata.size||0,at:x.created_at||x.updated_at||""})})}
    const used=new Map();const mark=(p,where)=>{if(typeof p!=="string"||!p)return;const a=used.get(p)||[];a.push(where);used.set(p,a)};
    const walk=(v,where)=>{if(!v)return;if(typeof v==="string"){if(/^(book|halls|[0-9a-f-]{36})\//.test(v))mark(v,where);return}if(typeof v==="object")Object.values(v).forEach(x=>walk(x,where))};
    try{const e=await objEdits.load({fresh:true});Object.keys(e).forEach(id=>walk(e[id],"предмет "+id))}catch(e){}
    try{const s=await hallStyles.load({fresh:true});Object.keys(s).forEach(id=>walk(s[id],"оформление зала "+id))}catch(e){}
    try{const h=await halls.load({fresh:true});h.forEach(r=>{walk(r.room,"зал «"+r.title+"»");walk(r.hall,"зал «"+r.title+"»");(r.objects||[]).forEach(o=>walk(o.img,"зал «"+r.title+"»"))})}catch(e){}
    return out.map(x=>Object.assign(x,{used:used.get(x.path)||[]}))},
  async removeFiles(paths){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const ps=(paths||[]).filter(p=>typeof p==="string"&&/^(book|halls\/[a-z]{1,3}|[0-9a-f-]{36})\/[A-Za-z0-9_.-]{4,90}$/.test(p));if(!ps.length)return {removed:0};
    const sb=await client();const d=await spRun(sb.storage.from("spaces").remove(ps));return {removed:Array.isArray(d)?d.length:0}},
  /* резервная копия: правки предметов, оформление залов, залы автора с предметами — одним JSON */
  async exportAll(){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const sb=await client();
    const [oe,hs,hl]=await Promise.all([spRun(sb.from("obj_edits").select("*").limit(5000)),spRun(sb.from("hall_styles").select("*").limit(100)),halls.load({fresh:true}).catch(()=>[])]);
    return {kind:"khroniki-backup",version:1,at:new Date().toISOString(),obj_edits:oe||[],hall_styles:hs||[],halls:(hl||[]).map(h=>({id:h.id,floor:h.floor,title:h.title,descr:h.descr,room:h.room,hall:h.hall,objects:(h.objects||[]).map(o=>({id:o.id,name:o.name,descr:o.descr,img:o.img,place:o.place,sort:o.sort}))}))}},
  /* восстановить из копии правки предметов и оформление залов (залы автора — через «Историю», по одному) */
  async importEdits(b,opts){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");if(!b||b.kind!=="khroniki-backup")throw spFail("invalid");opts=opts||{};let n=0;
    for(const r of (b.obj_edits||[]))if(r&&r.id&&r.data){await objEdits.save(r.id,r.data);n++;if(opts.onProgress)opts.onProgress(n)}
    const sb=await client();for(const r of (b.hall_styles||[]))if(r&&r.id&&r.data){const ex=await spRun(sb.from("hall_styles").select("id").eq("id",r.id).limit(1));await spRun(ex&&ex.length?sb.from("hall_styles").update({data:r.data}).eq("id",r.id).select("id"):sb.from("hall_styles").insert({id:r.id,data:r.data}).select("id"));n++;if(opts.onProgress)opts.onProgress(n)}
    oeP=null;hsP=null;return {restored:n}},
  names:ids=>user.profiles(ids),
  async pending(){return spaces.pendingCount()},
  track
};
const isAdmin=()=>spMe().then(m=>!!m.owner).catch(()=>false);
/* этап 24: кто вошёл — для показа новичку (onboard.js) */
const authUser=()=>session().then(s=>s?s.user:null).catch(()=>null);
const editorial={
  async call(name,args){return spRun((await client()).rpc("museum_"+name,args||{}))},
  previewGuest:asGuest,
  async account(){return asGuest()?{owner:false,editor:false}:this.call("editor_account")},
  async read(target,editor=false){return this.call("editorial_read",{p_target:target,p_editor:editor})},
  async write(target,expected,action,doc=null,revision=null){if(asGuest())throw spFail("not_permitted");return this.call("editorial_write",{p_target:target,p_expected:expected,p_action:action,p_doc:doc,p_revision:revision})},
  async grant(email,enabled){if(asGuest())throw spFail("not_permitted");return this.call("editor_grant",{p_email:email,p_enabled:enabled})},
  async placement(hall,object){if(asGuest())throw spFail("not_permitted");return this.call("project_placement_state",{p_hall:hall,p_object:object})},
  async place(hall,object,expected,action,pos=null,revision=null){if(asGuest())throw spFail("not_permitted");const d=await this.call("project_placement_write",{p_hall:hall,p_object:object,p_expected:expected,p_action:action,p_pos:pos,p_revision:revision});if(action==="publish")haP=null;return d}
};
/* этап 59: журнал сбоев и скорости у посетителей (server/schema15.sql). Без личных данных; читает только администратор */
let clOff=false,clN=0;const clSeen=new Set();
const clVer=()=>{try{const m=(document.querySelector('script[src*="museum.js"]')||{}).src||"";return (m.match(/v=(\d+)/)||[])[1]||""}catch(e){return ""}};
let clGpuV=null;function clGpu(){if(clGpuV!==null)return clGpuV;clGpuV="";try{const g=document.createElement("canvas").getContext("webgl");const x=g&&g.getExtension("WEBGL_debug_renderer_info");clGpuV=String(g?(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)):"нет WebGL").slice(0,120);const l=g&&g.getExtension("WEBGL_lose_context");if(l)l.loseContext()}catch(e){}return clGpuV}
function clDev(){const u=navigator.userAgent||"";const os=/iPhone|iPad|iPod/.test(u)?"iOS "+((u.match(/OS (\d+)_/)||[])[1]||""):/Android ([\d.]+)/.test(u)?"Android "+RegExp.$1:/Windows/.test(u)?"Windows":/Mac OS X/.test(u)?"Mac":/Linux/.test(u)?"Linux":"?";
  const br=/Edg\/(\d+)/.test(u)?"Edge "+RegExp.$1:/YaBrowser\/(\d+)/.test(u)?"Яндекс "+RegExp.$1:/Firefox\/(\d+)/.test(u)?"Firefox "+RegExp.$1:/CriOS\/(\d+)|Chrome\/(\d+)/.test(u)?"Chrome "+(RegExp.$1||RegExp.$2):/Version\/(\d+).*Safari/.test(u)?"Safari "+RegExp.$1:"?";
  const mob=/Mobi|iPhone|Android/.test(u)||(navigator.maxTouchPoints>1&&/Mac/.test(u));
  return `${mob?"телефон/планшет":"компьютер"} · ${os} · ${br} · ${screen.width}×${screen.height}@${devicePixelRatio||1}${navigator.deviceMemory?" · "+navigator.deviceMemory+" ГБ":""}${navigator.hardwareConcurrency?" · "+navigator.hardwareConcurrency+" ядер":""}`.slice(0,160)}
function clog(kind,o){if(clOff)return;o=o||{};if(kind==="error"){if(clN>=12)return;clN++}
  const row={kind,msg:String(o.msg||"").slice(0,300),src:String(o.src||"").slice(0,200),stack:String(o.stack||"").slice(0,1500),route:String(location.hash||"").slice(0,80),hall:String(o.hall||window.__MZ_HALL||"").slice(0,40),dev:clDev(),gpu:clGpu(),ver:clVer(),q:String(o.q||"").slice(0,12),data:o.data||{},vid:VID};if(o.fps!=null)row.fps=o.fps;
  client().then(sb=>sb.from("client_log").insert(row)).then(r=>{if(r&&r.error&&noSchema(r.error))clOff=true}).catch(()=>{})}
/* что не считаем сбоем сайта: расширения браузера, обрывы сети, «Script error» с чужих доменов, служебный шум */
const CL_SKIP=/^Script error\.?$|ResizeObserver loop|Failed to fetch|NetworkError|Load failed|network error|AbortError|The operation was aborted|Fetch is aborted|cancelled|Non-Error promise rejection|play\(\) (request|failed)|NotAllowedError|The play\(\) request|AudioContext|Lock (was )?broken|pointer lock|requestPointerLock|The user has exited the lock/i;
function clErr(msg,src,line,col,err){msg=String(msg||(err&&err.message)||"");src=String(src||"");if(!msg||CL_SKIP.test(msg))return;if(/^(chrome|moz|safari)(-web)?-extension:|^webkit-masked-url/.test(src))return;
  const stack=String(err&&err.stack||"");if(/(chrome|moz)-extension:\/\//.test(stack))return;
  const key=msg+"|"+src+"|"+line;if(clSeen.has(key))return;clSeen.add(key);
  clog("error",{msg,src:(src.replace(location.origin,"")+(line?":"+line+":"+(col||0):"")),stack:stack.replace(new RegExp(location.origin.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"g"),"")})}
window.addEventListener("error",e=>{if(e&&e.target&&e.target!==window&&e.target.tagName){const t=e.target,u=t.src||t.href||"";if(/\.(js|css)(\?|$)/.test(u)&&u.indexOf(location.origin)===0)clog("error",{msg:"Не загрузился файл",src:u.replace(location.origin,"")});return}clErr(e.message,e.filename,e.lineno,e.colno,e.error)},true);
window.addEventListener("unhandledrejection",e=>{const r=e&&e.reason;clErr(r&&r.message||String(r||""),"(promise)",0,0,r)});
const clientLog={
  async list(kind,days){const me=await spMe();if(!me.owner)return null;const sb=await client();let q=sb.from("client_log").select("id,at,kind,msg,src,stack,route,hall,dev,gpu,ver,fps,q,data,vid").gte("at",new Date(Date.now()-(days||14)*864e5).toISOString()).order("at",{ascending:false}).limit(1000);if(kind)q=q.eq("kind",kind);
    const {data,error}=await q;if(error){if(noSchema(error))return false;throw spMap(error)}return data||[]},
  async del(ids){const me=await spNeedMe();if(!me.owner)throw spFail("not_permitted");const sb=await client();const {error}=await sb.from("client_log").delete().in("id",ids.slice(0,500));if(error&&!noSchema(error))throw spMap(error);return true}};
window.Backend={canEditProject:()=>spEditor().catch(()=>false),login,logout,configured:true,guest:!hasSes,spaces,objEdits,hallStyles,halls,isAdmin,devNotes,museum,editorial,user:authUser,admin,track,clog,clientLog,storyMedia,isStaff:()=>spMe().then(m=>!!(m.owner||m.curator)).catch(()=>false)};
/* кнопка «Войти» в шапке и в подсказках открывает окно входа, а не Claude */
document.addEventListener("click",ev=>{const a=ev.target.closest&&ev.target.closest(".whoin");if(a){ev.preventDefault();login()}},true);
/* «Выйти» в подвале */
document.addEventListener("DOMContentLoaded",async()=>{try{if(!(await uid()))return;css();const f=document.querySelector(".foot");if(!f)return;const b=document.createElement("button");b.type="button";b.className="be-out";b.textContent="Выйти из аккаунта";b.onclick=logout;f.appendChild(b)}catch(e){}});
})();
