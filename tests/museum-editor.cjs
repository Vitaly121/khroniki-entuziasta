const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const { chromium }=require("playwright");
const root=path.resolve(__dirname,"..");
const fixture=`
window.mock={editor:true,owner:false,uid:"owner-fixture",docs:{},placements:{},day:[],calls:[],latest:null};
const M=window.mock, clone=x=>JSON.parse(JSON.stringify(x));
window.Backend={
  guest:true,login:()=>{M.login=true}, inGuestMode:()=>false, isAdmin:async()=>false,
  user:async()=>null, halls:{load:async()=>[{id:"fixture",kind:"hall",floor:"17",title:"Стенд этаж 17",status:"approved",objects:[{id:"fixture-object",name:"Глобус",place:{kind:"wall",wall:"n",u:0,y:1.55}}]}]},
  museum:{
    me:async()=>({id:M.uid}),list:async(q)=>{M.latest=q;return clone(M.day)},pub:async()=>[],
    add:async d=>{const x={...d,id:"item-"+M.day.length,owner:M.uid,host:M.uid,status:"published",by:"owner"};M.day.push(x);return x},
    update:async(id,d)=>Object.assign(M.day.find(x=>x.id===id),d),
  },
  editorial:{
    account:async()=>({editor:M.editor,owner:M.owner}),
    read:async(k,p)=>{const a=M.docs[k]||{version:0,draft:null,published:null,history:[]}; return clone(p?a:a.published)},
    write:async(k,v,act,d,i)=>{
      const a=M.docs[k]||{version:0,draft:null,published:null,history:[]};
      if(a.version!==v)throw new Error("edit_conflict");
      M.calls.push([k,v,act]); if(act==="restore")d=a.history.find(e=>e.version===i).doc;
      const n=M.docs[k]={version:v+1,draft:d,published:act==="publish"?d:a.published,
        history:[{version:v+1,operation:act,changed_at:new Date().toISOString(),doc:d},...a.history]};return clone(n)
    },
    placement:async(k,o)=>clone(M.placements[o]||{version:0,draft:null,published:null,history:[]}),
    place:async(k,o,v,act,pos,rev)=>{
      const s=M.placements[o]||{version:0,draft:null,published:null,history:[]};
      if(s.version!==v)throw new Error("edit_conflict");
      if(act==="restore")pos=s.history.find(h=>h.version===rev).doc;
      const n=M.placements[o]={version:v+1,draft:pos,published:act==="publish"?(pos.kind==="legacy"?null:pos):s.published,
        history:[{version:v+1,action:act,doc:pos},...s.history]};
      return clone(n)
    },
    grant:async()=>true
  }
};
`;
(async()=>{
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM || "/usr/bin/chromium",args:["--no-sandbox"]});
    const p=await browser.newPage({viewport:{width:414,height:845}});
    const content={".html":"text/html",".js":"application/javascript",".css":"text/css",".json":"application/json"};
    await p.route("**/*",route=>{
      const u=new URL(route.request().url());if(u.origin!=="https://example.test")return route.abort();
      const f=u.pathname==="/"?"/index.html":u.pathname;
      if(f==="/backend.js")return route.fulfill({contentType:"application/javascript",body:fixture});
      const local=path.resolve(root,"."+f);if(!local.startsWith(root+path.sep)||!fs.existsSync(local)||!fs.statSync(local).isFile())return route.fulfill({status:404,body:"not found"});
      return route.fulfill({body:fs.readFileSync(local),contentType:content[path.extname(local)]||"application/octet-stream"});
    });
    p.on("dialog",d=>d.accept());p.setDefaultTimeout(7500);
    await p.goto("https://example.test/#floor-m1",{waitUntil:"domcontentloaded"});
    await p.getByRole("button",{name:"Мастерская музея",exact:true}).click();
    let w=p.getByRole("dialog",{name:"Мастерская музея"});
    await w.getByLabel("Зал / комната").selectOption("book:pr");
    await w.getByLabel("Заголовок").fill("Тестовая карточка");
    await w.getByLabel("Текст",{exact:true}).fill("<b>Видно как текст</b>");
    await w.getByRole("button",{name:"Добавить экспонат"}).click();
    await w.getByLabel("Название",{exact:true}).fill("Часы");
    await w.getByRole("button",{name:"Предпросмотр"}).click();
    await w.getByText("<b>Видно как текст</b>",{exact:true}).waitFor();
    assert.equal(await w.locator(".me-preview b").count(),0);
    await w.getByRole("button",{name:"Сохранить черновик"}).click();
    await w.getByText("Черновик сохранён.").waitFor();
    assert.equal(await p.evaluate(()=>mock.docs["book:pr"].published),null);
    await w.getByRole("button",{name:"Опубликовать"}).click();
    await w.getByText("Публичная карточка обновлена.").waitFor();
    assert.equal(await p.evaluate(()=>mock.docs["book:pr"].published.title),"Тестовая карточка");
    await w.getByText("История версий",{exact:true}).click();
    await w.getByRole("button",{name:"Вернуть в черновик"}).last().click();
    await w.getByText("Версия скопирована в черновик.").waitFor();
    await w.getByLabel("Этаж",{exact:true}).selectOption("17");
    await w.getByLabel("Зал / комната").selectOption("hall:fixture");
    await w.getByLabel("Заголовок").fill("Зал автора");
    await w.getByRole("button",{name:"Сохранить черновик"}).click();
    await w.getByText("Черновик сохранён.").waitFor();
    assert.equal(await p.evaluate(()=>mock.docs["hall:fixture"].draft.title),"Зал автора");
    await w.getByRole("button",{name:"Расстановка предметов"}).click();
    const placement=p.getByRole("dialog",{name:"Расстановка · Стенд этаж 17"});
    await placement.getByLabel("Способ размещения").selectOption("wall");
    await placement.getByLabel("Сторона",{exact:true}).selectOption("e");
    await placement.getByLabel("Смещение от центра стены, м").fill("0.8");
    await placement.getByRole("button",{name:"Предпросмотр координат"}).click();
    await placement.getByText("стена e, смещение 0.8 м, высота 1.55 м",{exact:true}).waitFor();
    await placement.getByRole("button",{name:"Сохранить черновик позиции"}).click();
    await placement.getByText("Черновик расстановки сохранён.").waitFor();
    assert.equal(await p.evaluate(()=>mock.placements["fixture-object"].published),null);
    await placement.getByRole("button",{name:"Опубликовать позицию"}).click();
    await placement.getByText("Расстановка опубликована.",{exact:false}).waitFor();
    assert.equal(await p.evaluate(()=>mock.placements["fixture-object"].published.u),.8);
    await placement.getByText("История расстановки",{exact:true}).click();
    await placement.getByRole("button",{name:"Вернуть позицию в черновик"}).last().click();
    await placement.getByText("Версия скопирована в черновик расстановки.").waitFor();
    await placement.getByRole("button",{name:"Закрыть",exact:true}).click();
    await w.getByRole("button",{name:"Моя Галерея года"}).click();
    await w.getByLabel("Дата комнаты").fill("2026-12-13");
    await w.getByLabel("Текст",{exact:true}).fill("Только мне");
    await w.getByRole("button",{name:"Добавить только для себя"}).click();
    await w.getByText("Сохранено в личной комнате.").waitFor();
    const [day,call]=await p.evaluate(()=>[mock.day[0],mock.latest]);
    assert.deepEqual(call,{zone:"day",zkey:"2026-12-13",host:"me"});
    assert.equal(day.access,"private");assert.equal(day.text,"Только мне");assert.equal(day.zkey,"2026-12-13");
    await w.getByRole("button",{name:"Закрыть",exact:true}).click();
    await p.evaluate(()=>{let wrap=document.querySelector("#mus .hallwrap");if(!wrap){wrap=document.createElement("div");wrap.className="hallwrap";wrap.style.cssText="position:relative;min-height:320px";document.querySelector("#view").prepend(wrap)}wrap.scrollIntoView({block:"start"});MuseumEditor.enter({key:"pr",floor:"-1",mount:wrap})});
    await p.getByRole("button",{name:"Карточка зала",exact:true}).click();
    await p.getByRole("dialog",{name:"Тестовая карточка"}).getByText("Часы",{exact:true}).waitFor();
    await p.getByRole("dialog",{name:"Тестовая карточка"}).getByRole("button",{name:"Закрыть",exact:true}).click();
    await p.evaluate(()=>{MuseumEditor.leave();mock.editor=false;mock.uid=null});
    await p.getByRole("button",{name:"Мастерская музея",exact:true}).click();
    await p.getByRole("dialog",{name:"Мастерская музея"}).getByText("Войдите на сайт, чтобы открыть личную Галерею года или редактор.").waitFor();
    console.log("PASS: actual index navigation; project drafts, mobile preview, public card, restore, author hall, private date editor, guest login and placement UI.");
  }finally{if(browser)await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
