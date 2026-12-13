// Browser smoke for the real site controls, using simulated RPC and synthetic pixels.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const { chromium }=require("playwright");
const root=path.resolve(__dirname,"..");
const fixture=`
const M=window.mock={editor:true,uid:"owner-fixture",docs:{},blobs:{},calls:[]};
const clone=x=>JSON.parse(JSON.stringify(x));
const A="dbimg:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
window.Backend={
  guest:true,login:()=>{},isAdmin:async()=>false,user:async()=>null,halls:{load:async()=>[]},
  museum:{me:async()=>({id:M.uid}),list:async()=>[]},
  editorial:{
    account:async()=>({editor:M.editor,owner:false}),
    read:async(k,p)=>{const a=M.docs[k]||{version:0,draft:null,published:null,history:[]};return clone(p?a:a.published)},
    write:async(k,v,act,d)=>{
      const a=M.docs[k]||{version:0,draft:null,published:null,history:[]};
      const n=M.docs[k]={version:v+1,draft:d,published:act==="publish"?d:a.published,history:[]};return clone(n)
    },
    call:async(n,p)=>{
      M.calls.push([n,p.p_target,p.p_asset||p.p_mime,p.p_editor||false]);
      if(n==="card_asset_put"){
        if(!M.editor||!p.p_b64.startsWith("/9j/"))throw new Error("not_permitted");
        M.blobs[A]={mime:p.p_mime,b64:p.p_b64};return A;
      }
      if(n==="card_asset_get"){
        if(p.p_editor&&!M.editor)throw new Error("not_permitted");
        if(!p.p_editor&&!M.docs[p.p_target]?.published?.exhibits?.some(x=>x.asset===p.p_asset))return null;
        return M.blobs[p.p_asset]||null;
      }
      throw new Error("invalid");
    }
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
    const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement("canvas");c.width=64;c.height=32;const x=c.getContext("2d");x.fillStyle="#c09322";x.fillRect(0,0,64,32);return c.toDataURL("image/png").split(",")[1]}),"base64");
    await p.getByRole("button",{name:"Мастерская музея",exact:true}).click();
    const w=p.getByRole("dialog",{name:"Мастерская музея"});
    await w.getByLabel("Зал / комната").selectOption("book:pr");
    await w.getByLabel("Заголовок").fill("Тестовая карточка");
    await w.getByRole("button",{name:"Добавить экспонат"}).click();
    await w.getByLabel("Название",{exact:true}).fill("<b>Объект</b>");
    const input=w.getByLabel("Выбрать файл изображения"),upload=w.getByRole("button",{name:"Загрузить для этой комнаты",exact:true});
    await input.setInputFiles({name:"evil.png",mimeType:"image/png",buffer:Buffer.from("<svg><script>alert()</script></svg>")});
    await upload.click();await w.getByText(/SVG не поддерживается/).waitFor();
    assert.equal(await p.evaluate(()=>mock.calls.length),0);
    await input.setInputFiles({name:"fixture.png",mimeType:"image/png",buffer:png});
    await upload.click();await w.getByText(/Файл загружен отдельно/).waitFor();
    assert.equal(await p.evaluate(()=>Object.keys(mock.docs).length),0);
    await w.getByRole("button",{name:"Предпросмотр"}).click();
    const pic=w.getByRole("img",{name:"<b>Объект</b>",exact:true});await pic.waitFor();
    assert.equal(await pic.evaluate(im=>im.decode().then(()=>im.naturalWidth)),64);
    assert.match(await pic.getAttribute("src"),/^blob:/);
    assert.equal(await w.locator("figure b").count(),0);
    await w.getByRole("button",{name:"Сохранить черновик"}).click();
    await w.getByText("Черновик сохранён.").waitFor();
    assert.deepEqual(await p.evaluate(()=>mock.calls.map(c=>[c[0],c[1],c[3]])),[["card_asset_put","book:pr",false],["card_asset_get","book:pr",true]]);
    assert.equal(await p.evaluate(()=>mock.docs["book:pr"].published),null);
    await w.getByRole("button",{name:"Опубликовать"}).click();await w.getByText("Публичная карточка обновлена.").waitFor();
    await w.getByRole("button",{name:"Закрыть",exact:true}).click();
    await p.evaluate(()=>{mock.editor=false;mock.uid=null;const wrap=document.createElement("div");wrap.style.cssText="position:relative;min-height:320px";document.body.prepend(wrap);wrap.scrollIntoView({block:"start"});MuseumEditor.enter({key:"pr",floor:"-1",mount:wrap})});
    await p.getByRole("button",{name:"Карточка зала",exact:true}).click();
    const d=p.getByRole("dialog",{name:"Тестовая карточка"}),pi=d.getByRole("img",{name:"<b>Объект</b>",exact:true});await pi.waitFor();
    assert.equal(await pi.evaluate(im=>im.decode().then(()=>im.naturalWidth)),64);
    assert.equal(await p.evaluate(()=>mock.calls.at(-1)[3]),false);
    assert.match(await pi.getAttribute("src"),/^blob:/);
    console.log("PASS: actual index project editor, spoofed SVG rejected, PNG compressed then uploaded privately, editor preview and anonymous published card render blob.");
  }finally{if(browser)await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
