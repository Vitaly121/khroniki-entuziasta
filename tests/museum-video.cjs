// Local integration smoke: requires Playwright, Chromium and ffmpeg with libx264.
// Nothing contacts the live site or Supabase.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync, mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { chromium } = require("playwright");

const root = join(__dirname, "..");
const museum = readFileSync(join(root, "museum.js"), "utf8");
const back = readFileSync(join(root, "backend.js"), "utf8");
const section = (src, start, end) => src.slice(src.indexOf(start), src.indexOf(end, src.indexOf(start)));
const line = (src, start) => src.split("\n").find(x => x.trimStart().startsWith(start));
const testCode = [
  section(back, "const SP_MSG={", "const spPathOk="),
  section(back, "const MZ_URL={};", "/* этап 38"),
  line(museum, "const PMK="), line(museum, "const pmEsc="),
  section(museum, "function pmSlotFor", "const pmDayIdx"),
  section(museum, "async function pmForm", "function pmAlbum"),
  "window.testMuseum=museum; window.testForm=pmForm; window.testCard=pmCard;"
];
testCode[1] = back.slice(back.indexOf("const MZ_URL={};"), back.indexOf("}}};", back.indexOf("const MZ_URL={};"))+4);
const mocks = `
const who = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
window.SITE_BETA = true; window.actor = who; window.state = {uploads:[], rows:[], removed:[], signs:0};
const spMe = async () => ({id:window.actor, owner:true});
const spNeedMe = spMe;
const noSchema = e => e.code === "42P01";
const client = async()=>({
  storage:{from:bucket=>({
    async upload(path,file,opt){window.state.uploads.push({bucket,path,len:file.size,type:opt.contentType});return {data:{path}}},
    async createSignedUrl(path,expires){window.state.signs++;return {data:{signedUrl:"/sample.mp4"}}},
    async remove(paths){window.state.removed.push(...paths);return {data:[]}}
  })},
  from:()=>({insert:r=>({select:()=>({single:async()=>{
    if(window.rejectRow)return {error:{code:"23514",message:"test constraint"}};
    const row={...r,id:"fixture"};window.state.rows.push(row);return {data:row}
  }})})})
});
const PM={local:false, people:[], me:{id:who,owner:true},items:{top:[]},view:"me"};
const pmInit=async()=>({add:museum.add,url:museum.fileUrl});
const pmKeyHere=()=>"gy", pmCurPid=()=>"", pmCurDay=()=>"2026-12-13", pmInRange=()=>true;
const pmFill=()=>{}, pmLabels=()=>{}, pmKeyOf=x=>x;
const pmErr=e=>SP_MSG[e.code]||e.message;
const pmToast=x=>window.state.toast=x;
function pmDlg(html,wire){document.body.innerHTML='<section>'+html+'</section>';wire(document.querySelector('section'),()=>document.body.innerHTML="")}
window.setLocal=x=>PM.local=x;`;

(async()=>{
  const dir=mkdtempSync(join(tmpdir(),"museum-video-"));
  let browser;
  try {
    const mp4=join(dir,"test.mp4");
    execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-f","lavfi","-i","color=c=gold:s=256x144:r=24","-t","2","-c:v","libx264","-pix_fmt","yuv420p","-movflags","+faststart",mp4]);
    const image=readFileSync(mp4);
    // Pad with a valid MP4 'free' atom so the test matches the scale of a phone clip.
    const expectedSize=4_718_951;
    const free=Buffer.alloc(expectedSize-image.length);
    free.writeUInt32BE(free.length); free.write("free",4);
    const payload={name:"sample.mp4",mimeType:"video/mp4",buffer:Buffer.concat([image,free])};
    browser=await chromium.launch({executablePath:process.env.CHROMIUM || "/usr/bin/chromium",args:["--no-sandbox"]});
    const page=await browser.newPage();
    await page.route("https://example.test/**", route=>route.request().url().endsWith("/sample.mp4")
      ? route.fulfill({contentType:"video/mp4",body:payload.buffer})
      : route.fulfill({contentType:"text/html",body:"<html><body></body></html>"}));
    await page.goto("https://example.test/");
    await page.addScriptTag({content:mocks+"\n"+testCode.join("\n")});
    const open=()=>page.evaluate(()=>window.testForm({day:"2026-12-13"}));
    const pick=()=>page.getByRole("button",{name:"Видео",exact:true}).click();
    const file=()=>page.locator('input[name=file]');
    const submit=()=>page.getByRole("button",{name:"Положить",exact:true}).click();
    await open(); await pick();
    assert.equal(await file().getAttribute("accept"),"video/mp4,.mp4");
    assert.equal(await page.locator("[data-f=access]").isVisible(),false);
    await file().setInputFiles({...payload,buffer:Buffer.alloc(6_000_001)}); await submit();
    assert.match(await page.getByRole("status").textContent(),/6 МБ/);
    await file().setInputFiles({...payload,buffer:Buffer.from("not actually MP4")}); await submit();
    await page.getByText("Выберите видео MP4 (предпочтительно H.264).",{exact:true}).waitFor();
    await file().setInputFiles({...payload,mimeType:"application/octet-stream"});
    await page.locator("textarea").fill("Тестовая панорама");
    await submit(); await page.locator("section").waitFor({state:"detached"});
    const state=await page.evaluate(()=>window.state);
    assert.deepEqual(state.uploads.map(x=>[x.bucket,x.len,x.type]),[["museum-video",expectedSize,"video/mp4"]]);
    assert.deepEqual(state.rows.map(r=>[r.zone,r.zkey,r.kind,r.access,r.caption,r.by]),[["day","2026-12-13","video","private","Тестовая панорама","owner"]]);
    await page.evaluate(()=>window.testCard(window.state.rows[0]));
    assert.equal(await page.locator("[data-acc]").count(),0);
    const video=page.locator("video");
    assert.equal(await video.getAttribute("autoplay"),null);
    assert.equal(await video.getAttribute("playsinline"),"");
    await video.evaluate(el=>el.play());
    await page.waitForFunction(()=>document.querySelector("video")?.currentTime>0.15);
    assert.equal(await page.evaluate(async()=>{window.actor="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";return window.testMuseum.fileUrl(window.state.rows[0].file)}),"");
    assert.equal(await page.evaluate(()=>window.state.signs),1);
    await page.evaluate(()=>{window.actor="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";window.rejectRow=true});
    await open(); await pick(); await file().setInputFiles(payload); await submit();
    await page.getByText("Проверьте поля: пустое название или слишком длинный текст.",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.state.removed.length),1);
    await page.evaluate(()=>window.setLocal(true));
    await open(); await pick();
    assert.equal(await file().isDisabled(),true);
    await submit(); await page.getByText(/Видео требует входа и доступа/).waitFor();
    assert.equal(await page.evaluate(()=>window.state.uploads.length),2);
    console.log("PASS: MP4 capacity/type, owner-only day upload and playback, cross-account rejection, cleanup, no local fallback.");
  } finally { if(browser) await browser.close(); rmSync(dir,{recursive:true,force:true}); }
})().catch(err=>{console.error(err);process.exitCode=1;});
