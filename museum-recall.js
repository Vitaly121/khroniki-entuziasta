/* Private listening and recall extension for the Gallery of the Year. */
(function(root){
  "use strict";
  const START="2026-12-13", END="2027-12-31", PREF="cv2_day_music_enabled";
  const pad=n=>String(n).padStart(2,"0"),monthLabel=new Intl.DateTimeFormat("ru",{month:"long",year:"numeric",timeZone:"UTC"}),dayLabel=new Intl.DateTimeFormat("ru",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  const stamp=d=>d+"T12:00:00Z";
  const valid=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=START&&d<=END&&Number.isFinite(Date.parse(stamp(d)))&&new Date(stamp(d)).toISOString().slice(0,10)===d;
  const months=Array.from({length:13},(_,i)=>i?"2027-"+pad(i):"2026-12");
  function bounds(period){
    if(period==="2026"||period==="2027")return period==="2026"?[START,"2026-12-31"]:["2027-01-01",END];
    if(!months.includes(period))throw Error("Некорректный период.");
    const [y,m]=period.split("-").map(Number),last=new Date(Date.UTC(y,m,0)).getUTCDate();
    return [period==START.slice(0,7)?START:period+"-01",period+"-"+pad(last)];
  }
  const label=t=>t?t.title+(t.artist?" — "+t.artist:""):"";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function archive(period,data,now=new Date()){
    const [from,to]=bounds(period),days=new Map();
    const day=d=>{if(!days.has(d))days.set(d,{date:d,entries:[],media:[],track:null});return days.get(d)};
    for(const i of data.entries||[]){
      if(!valid(i.zkey)||i.zkey<from||i.zkey>to||i.status==="rejected")continue;
      const d=day(i.zkey),entry={kind:i.kind||"note",title:i.caption||"",text:i.text||"",person:i.who||"",time:i.at||i.created_at||null,visibility:i.access||"private",status:i.status||"published"};
      if(i.file){entry.media=d.media.length+1;d.media.push({number:entry.media,kind:entry.kind,title:entry.title,mime:i.mime||""})}
      d.entries.push(entry);
    }
    for(const t of data.tracks||[])if(valid(t.day)&&t.day>=from&&t.day<=to)day(t.day).track={title:t.title,artist:t.artist||"",audio:!!(t.has_audio||t.audio_path)};
    return {format:"khroniki-diary-index",version:1,period,from,to,generatedAt:now.toISOString(),mediaIncluded:false,days:[...days.values()].sort((a,b)=>a.date.localeCompare(b.date))};
  }
  function download(period,data){
    const summary=archive(period,data);
    const url=URL.createObjectURL(new Blob([JSON.stringify(summary,null,2)+"\n"],{type:"application/json;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="khroniki-diary-"+period+".json";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  // One opt-in spans all day rooms. One request generation per transition cancels late file URLs and play.
  function player({getTrack,getUrl,sound,context,output,unlock,onState,onPlay,storage,AudioClass=root.Audio}){
    let enabled=false;
    try{enabled=storage.getItem(PREF)==="1"}catch(_){}
    let ref=null,current=null,stampId=0,hidden=false,closed=false,retry=false,failed=false;
    const decks=new Set();
    function state(){onState?.({enabled,waiting:retry,unavailable:failed})}
    function ramp(d,v,seconds){
      if(!d.gain)return;
      const g=d.gain.gain,at=d.ctx.currentTime;
      try{g.cancelScheduledValues(at);g.setValueAtTime(g.value,at);g.linearRampToValueAtTime(v,at+seconds)}catch(_){}
    }
    function destroy(d){
      if(!d||!decks.has(d))return;decks.delete(d);clearTimeout(d.timer);
      try{d.el.pause();d.el.removeAttribute("src");d.el.load();d.src?.disconnect();d.gain?.disconnect()}catch(_){}
    }
    let playing=false;const playState=v=>{if(v!==playing){playing=v;try{onPlay?.(v)}catch(_){}}};
    function stop(fade){
      playState(false);
      for(const d of decks){if(d.timer&&fade)continue;if(!fade||d.el.paused||!d.gain){destroy(d);continue}ramp(d,0,1.2);d.timer=setTimeout(()=>destroy(d),1250)}
      current=null;
    }
    function play(d,id){
      if(d!==current||id!==stampId||!enabled||hidden||!sound())return;
      retry=false;failed=false;state();
      try{
        Promise.resolve(d.el.play()).then(()=>{
          if(d!==current||id!==stampId){if(!d.timer)destroy(d);return}playState(true);ramp(d,.62,1.2);
        }).catch(e=>{if(d===current&&id===stampId){retry=e?.name==="NotAllowedError";failed=!retry;state()}});
      }catch(_){if(d===current){retry=true;state()}}
    }
    function sync(fade=true){
      const id=++stampId,r=ref;
      stop(fade);retry=false;failed=false;state();
      if(closed||!r||!enabled||hidden||!sound())return;
      Promise.resolve().then(()=>getTrack(r.day)).then(t=>{
        if(id!==stampId||!t?.audio_path)return null;
        return getUrl(t.audio_path);
      }).then(url=>{
        if(id!==stampId||!url)return;
        const el=new AudioClass(),d={el,ctx:null,src:null,gain:null,timer:0};
        el.crossOrigin="anonymous";el.preload="none";el.loop=true;el.playsInline=true;
        const c=context?.();
        if(c&&c.state!=="closed"&&output?.())try{
          d.ctx=c;d.src=c.createMediaElementSource(el);d.gain=c.createGain();d.gain.gain.value=0;d.src.connect(d.gain);d.gain.connect(output());
        }catch(_){try{d.src?.disconnect();d.gain?.disconnect()}catch(_e){}d.gain=null}
        if(!d.gain)el.volume=.55;
        el.addEventListener("error",()=>{if(d===current&&id===stampId){retry=false;failed=true;state()}});
        decks.add(d);current=d;el.src=url;play(d,id);
      }).catch(()=>{if(id===stampId){failed=true;state()}});
    }
    return {
      get enabled(){return enabled},get waiting(){return retry},
      enter(day,owner){const next=valid(day)&&owner?{day,owner}:null;if(next?.day===ref?.day&&next?.owner===ref?.owner)return;ref=next;sync(!!owner)},
      refresh(day){if(ref?.day===day)sync()},
      toggle(){enabled=!enabled;try{storage.setItem(PREF,enabled?"1":"0")}catch(_){}if(enabled)unlock?.();sync(false)},
      retry(){if(!ref||!current||!retry)return;unlock?.();play(current,stampId)},
      muteChanged(){sync(false)},
      visible(yes){if(hidden===!yes)return;hidden=!yes;sync(false)},
      close(){closed=true;ref=null;++stampId;stop(false)}
    };
  }
  function calendar(opts){
    let period=months.includes(opts.day.slice(0,7))?opts.day.slice(0,7):months[0],ticket=0,data=null,busy=false;
    opts.dialog(`<h3>Календарь Галереи года</h3><p class="pm-s">${esc(opts.mode)} · выберите день, чтобы открыть его карточку.</p>
      <label>Месяц<select data-month>${months.map(m=>`<option value="${m}">${esc(monthLabel.format(new Date(stamp(m+"-15"))))}</option>`).join("")}</select></label>
      <div role="status" class="pm-s" data-status></div><div class="pm-recall-grid" data-days aria-label="Дни месяца"></div>
      <div class="pm-row"><button type="button" class="gh" data-today>Сегодня</button><button type="button" class="gh" data-mode>${esc(opts.switchLabel)}</button><button type="button" class="gh" data-x>Закрыть</button></div>
      ${opts.exportable?`<fieldset class="pm-recall-export"><legend>Выгрузить личный дневник</legend><p class="pm-s">Тексты, мысли, список медиа и названия треков в JSON. Сами файлы и ссылки доступа не включаются.</p>
      <label>Период<select data-period><option value="month">Выбранный месяц</option><option value="2026">2026 год</option><option value="2027">2027 год</option></select></label><div class="pm-row"><button type="button" data-export>Скачать архив</button></div><p role="status" class="pm-msg" data-report></p></fieldset>`:""}`,(b,close)=>{
      const mo=b.querySelector("[data-month]"),grid=b.querySelector("[data-days]"),status=b.querySelector("[data-status]");
      function render(){
        const [from,to]=bounds(period),counts=new Map(),titles=new Map();
        for(const i of data?.entries||[])if(i.status!=="rejected")counts.set(i.zkey,(counts.get(i.zkey)||0)+1);
        for(const t of data?.tracks||[])titles.set(t.day,t.title);
        const headers=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(x=>`<span aria-hidden="true">${x}</span>`).join(""),first=(new Date(stamp(period+"-01")).getUTCDay()+6)%7;
        grid.innerHTML=headers+"<span aria-hidden=\"true\"></span>".repeat(first)+Array.from({length:+to.slice(-2)},(_,i)=>{
          const d=period+"-"+pad(i+1),n=counts.get(d)||0,has=n||titles.has(d),info=data?(has?("записей: "+n+(titles.has(d)?", есть трек":"")):"нет записей"):"заполненность неизвестна";
          return d<from?`<span aria-hidden="true">${i+1}</span>`:`<button type="button" data-day="${d}" class="${has?"filled":""}" aria-label="${esc(dayLabel.format(new Date(stamp(d)))+", "+info)}"${d===opts.day?' aria-current="date"':""}>${i+1}</button>`;
        }).join("");
      }
      async function load(){
        const request=++ticket,m=period;data=null;status.textContent="Загружаем месяц…";render();
        try{const p=await opts.load(...bounds(m));if(request!==ticket||!b.isConnected)return;data=p;render();status.textContent=p.trackOffline?"Записи загружены; треки временно недоступны.":"● Есть записи или трек · ○ Пустой день";}
        catch(_){if(request===ticket&&b.isConnected)status.textContent="Записи не удалось загрузить. Нужную дату всё равно можно открыть."}
      }
      mo.value=period;mo.onchange=()=>{period=mo.value;load()};load();
      grid.addEventListener("click",ev=>{const x=ev.target.closest("[data-day]");if(x){const entries=data?.entries?.filter(i=>i.zkey===x.dataset.day);close();opts.openDay(x.dataset.day,entries)}});
      b.querySelector("[data-today]").onclick=()=>{close();opts.openDay(opts.today())};
      b.querySelector("[data-mode]").onclick=()=>{close();opts.switchMode()};
      const bt=b.querySelector("[data-export]");
      if(bt)bt.onclick=async()=>{if(busy)return;busy=true;bt.disabled=true;const report=b.querySelector("[data-report]");
        const pick=b.querySelector("[data-period]").value,p=pick==="month"?period:pick;
        report.textContent="Собираем архив…";
        try{const found=await opts.load(...bounds(p));if(!b.isConnected)return;if(found.trackOffline)throw Error("Не удалось прочитать треки. Повторите выгрузку позже.");
          download(p,found);report.textContent="Архив скачан.";
        }catch(e){if(b.isConnected)report.textContent=e?.message||"Не удалось скачать архив."}
        finally{busy=false;bt.disabled=false}
      };
    });
  }
  root.MuseumRecall={START,END,valid,bounds,archive,calendar,player,label};
})(typeof window==="undefined"?globalThis:window);
