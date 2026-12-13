// Test the shipped calendar and music controller plus the site track form / upload wrapper.
// All audio and records are synthetic; no production requests.
const assert=require("node:assert/strict");
const { execFileSync }=require("node:child_process");
const { readFileSync,mkdtempSync,rmSync }=require("node:fs");
const { tmpdir }=require("node:os");
const { join }=require("node:path");
const { chromium }=require("playwright");
const root=join(__dirname,".."),read=name=>readFileSync(join(root,name),"utf8"),
  back=read("backend.js"),museum=read("museum.js");
function cut(src,a,b){const x=src.indexOf(a),y=src.indexOf(b,x);assert.ok(x>=0&&y>x);return src.slice(x,y)}
const methods=[
  cut(back,"const SP_MSG={","const spPathOk="),
  cut(back,"const MZ_TRACK_BUCKET=","const museum={"),
  museum.split("\n").find(x=>x.trimStart().startsWith("const pmEsc=")),
  cut(museum,"async function pmTrackEditor","/* ---- «Положить в музей»"),
].join("\n");
const harness=`
const who="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
window.actor=who;window.rows={};window.uploads=[];window.removed=[];window.signed=0;window.deck=[];window.rowReads=0;
window.sound=true;let pCount=0;
const spMe=async()=>({id:actor});
const spNeedMe=async()=>{if(!actor)throw spFail("login");return spMe()};
const noSchema=e=>e?.code==="42P01";
const client=async()=>({
 from(table){let query={day:"",owner:who};let action="read",payload;
  const proxy={select(){return proxy},eq(k,v){query[k]=v;return proxy},gte(k,v){query.from=v;return proxy},lte(k,v){query.to=v;return proxy},
  limit(){return proxy},order(){return proxy},neq(){return proxy},
  range(a,b){return Promise.resolve({data:Array.from({length:Math.max(0,Math.min(700,b+1)-a)},(_,i)=>({zkey:"2026-12-13",kind:"note",text:"Fixture "+(a+i)}))})},
  upsert(row){action="write";payload=row;return proxy},delete(){action="delete";return proxy},
  maybeSingle(){rowReads++;
    if(query.owner!==actor)return Promise.resolve({data:null});
    const old=rows[query.day];if(action==="delete")delete rows[query.day];
    return Promise.resolve({data:old??null});},
  single(){if(payload.owner!==actor)return Promise.resolve({error:{code:"42501"}});
    if(action==="write")return Promise.resolve({data:rows[payload.day]={...(rows[payload.day]||{audio_path:""}),...payload}});
    return Promise.resolve({data:null});},
  then(resolve){resolve({data:Object.values(rows).filter(r=>r.owner===actor&&r.day>=query.from&&r.day<=query.to)})}
  };return proxy;
 },
 storage:{from(bucket){return {async upload(path,file,opt){uploads.push({bucket,path,len:file.size,type:opt.contentType});return {data:{path}}},
  async remove(paths){removed.push(...paths);return {data:[]}},async createSignedUrl(){signed++;return {data:{signedUrl:"/sample.mp3"}}}}}}
});
const PM={local:false,view:"me",me:{id:who}};
const pmInit=async()=>{},pmHuman=d=>d,pmErr=e=>SP_MSG[e.code]||e.message,pmToast=s=>window.notice=s;
function pmDlg(html,wire){const host=document.querySelector("main");host.innerHTML="<section>"+html+"</section>";wire(host.firstChild,()=>host.innerHTML="")}
`;
const bindings=`
window.Backend={museum:{dayTracks}};
window.edit=pmTrackEditor;
window.getDiary=mzDiaryItems;
window.track=dayTracks;
const LiveAudio=class extends Audio{constructor(){super();deck.push(this)}};
let ac=null;const gainTargets=[];
function startContext(){if(!ac)ac=new AudioContext();return ac.resume()}
window.playback=MuseumRecall.player({AudioClass:LiveAudio,getTrack:dayTracks.get,getUrl:dayTracks.url,sound:()=>sound,storage:localStorage,unlock:startContext,
  context:()=>ac&&({createMediaElementSource:e=>ac.createMediaElementSource(e),createGain(){const node=ac.createGain(),g=node.gain,orig=g.linearRampToValueAtTime.bind(g);g.linearRampToValueAtTime=(value,end)=>{gainTargets.push(value);return orig(value,end)};return node},get state(){return ac.state},get currentTime(){return ac.currentTime}}),
  output:()=>ac?.destination});
window.gainTargets=gainTargets;
document.querySelector("#opt").onclick=()=>playback.toggle();
window.openCal=()=>MuseumRecall.calendar({dialog:pmDlg,day:"2026-12-13",today:()=>"2026-12-14",load:async (from,to)=>({entries:[{zkey:from,kind:"photo",caption:"Fixture",text:"Тест",file:"https://private.example.test/path?secret=hidden",mime:"image/jpeg"}],tracks:await dayTracks.range(from,to)}),
  openDay:(date,entries)=>window.opened={date,n:entries?.length},exportable:true,mode:"Ваш год",switchLabel:"Смотреть год автора",switchMode:()=>{}});
`;
(async()=>{
  const dir=mkdtempSync(join(tmpdir(),"museum-recall-media-"));let browser;
  try{
    const mp3=join(dir,"test.mp3");
    execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-f","lavfi","-i","sine=frequency=220","-t","2","-c:a","libmp3lame",mp3]);
    const payload={name:"sample.mp3",mimeType:"audio/mpeg",buffer:readFileSync(mp3)};
    browser=await chromium.launch({executablePath:process.env.CHROMIUM || "/usr/bin/chromium",args:["--no-sandbox"]});
    const page=await browser.newPage({acceptDownloads:true});
    page.on("pageerror", e=>console.error("PAGE ERROR",e));
    await page.route("https://example.test/**",rt=>rt.request().url().endsWith("/sample.mp3")
      ?rt.fulfill({contentType:"audio/mpeg",body:payload.buffer})
      :rt.fulfill({contentType:"text/html",body:"<html><body><button id='opt'>Toggle playback</button><main></main></body></html>"}));
    await page.goto("https://example.test/");
    await page.addScriptTag({content:read("museum-recall.js")});
    await page.addScriptTag({content:harness+"\n"+methods+"\n"+bindings});
    const edit=()=>page.evaluate(()=>window.edit("2026-12-13"));
    const save=()=>page.getByRole("button",{name:"Сохранить"}).click();
    const file=()=>page.locator("input[type=file]");
    await edit();await page.getByLabel("Название",{exact:true}).fill("Тестовая мелодия");await page.getByLabel("Исполнитель").fill("Тестовый артист");
    await save();await page.locator("main section").waitFor({state:"detached"});
    assert.equal(await page.evaluate(()=>rows["2026-12-13"].audio_path),"");
    assert.equal(await page.evaluate(()=>uploads.length),0);
    await edit();await file().setInputFiles({...payload,buffer:Buffer.alloc(6_000_001)});await save();
    await page.getByText("Аудиофайл должен быть не больше 6 МБ.").waitFor();
    await file().setInputFiles({...payload,buffer:Buffer.from("fake mp3")});await save();
    await page.getByText("Для трека выберите файл MP3, M4A или OGG.").waitFor();
    await file().setInputFiles(payload);await save();await page.locator("main section").waitFor({state:"detached"});
    const got=await page.evaluate(()=>({upload:uploads[0],track:rows["2026-12-13"]}));
    assert.equal(got.upload.bucket,"museum-day-audio");assert.equal(got.upload.type,"audio/mpeg");assert.equal(got.track.title,"Тестовая мелодия");
    const noOwn=await page.evaluate(async p=>{const a=actor;actor="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";const u=await track.url(p);actor=a;return u},got.track.audio_path);
    assert.equal(noOwn,"");

    await page.evaluate(()=>playback.enter("2026-12-13",actor));
    assert.equal(await page.evaluate(()=>signed),0);
    await page.getByRole("button",{name:"Toggle playback"}).click();
    await page.waitForFunction(()=>deck[0]?.currentTime>.08);
    assert.equal(await page.evaluate(()=>signed),1);
    await page.evaluate(()=>playback.enter("2026-12-14",actor));
    await page.waitForFunction(()=>deck[0].paused);
    assert.deepEqual(await page.evaluate(()=>gainTargets.slice(0,2)),[.62,0]);
    await page.evaluate(()=>playback.enter("2026-12-13",actor));
    await page.waitForFunction(()=>deck[1]?.currentTime>.08);
    await page.evaluate(()=>playback.visible(false));
    await page.waitForFunction(()=>deck[1].paused);
    await page.evaluate(()=>playback.close());

    assert.equal(await page.evaluate(async()=> (await getDiary("2026-12-13","2026-12-31")).length),700);
    await page.evaluate(()=>openCal());
    await page.getByRole("status").filter({hasText:"Есть записи"}).waitFor();
    const start=page.getByRole("button",{name:/13 декабря 2026 г.*есть трек/});
    assert.equal(await start.count(),1);
    assert.equal(await page.getByRole("button",{name:/12 декабря 2026/}).count(),0);
    await start.click();
    assert.deepEqual(await page.evaluate(()=>opened),{date:"2026-12-13",n:1});

    for(const [val,period] of [["month","2026-12"],["2027","2027"]]){
      await page.evaluate(()=>openCal());
      await page.getByLabel("Период").selectOption(val);
      const event=page.waitForEvent("download");
      await page.getByRole("button",{name:"Скачать архив"}).click();
      const dl=await event;
      assert.equal(dl.suggestedFilename(),"khroniki-diary-"+period+".json");
      const data=readFileSync(await dl.path(),"utf8"),j=JSON.parse(data);
      assert.equal(j.mediaIncluded,false);assert.equal(j.period,period);
      assert.equal(j.days[0].media[0].mime,"image/jpeg");
      assert.equal(j.days[0].entries[0].text,"Тест");
      assert.doesNotMatch(data,/private\.example|secret=hidden|audio_path|aaaaaaaa-aaaa/);
      if(val==="month")assert.deepEqual(j.days[0].track,{title:"Тестовая мелодия",artist:"Тестовый артист",audio:true});
      await page.getByRole("button",{name:"Закрыть",exact:true}).click();
    }
    await edit();await page.getByLabel("Убрать аудио, оставить название").check();await save();
    await page.locator("main section").waitFor({state:"detached"});
    assert.equal(await page.evaluate(()=>removed.length),1);
    assert.equal(await page.evaluate(()=>rows["2026-12-13"].audio_path),"");
    console.log("PASS: track metadata, upload validation + owner signing, real MP3 playback only after opt-in, switching/hide stops, calendar navigation, paged archive, two export periods, no URL leaks, detach audio.");
  }finally{if(browser)await browser.close();rmSync(dir,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1;});
