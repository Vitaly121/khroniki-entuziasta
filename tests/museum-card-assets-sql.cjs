const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const {PGlite}=require("@electric-sql/pglite");

const id=(a)=>a.repeat(8)+"-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const owner=id("a"),ed1=id("b"),ed2=id("c"),ordinary=id("d"),project=id("e"),visitor=id("f");
const png="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO6+YioAAAAASUVORK5CYII=";
const svg=Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'><script>x</script></svg>").toString("base64");
const T="book:pr",B="book:kv",newDoc=(asset="",title="Настоящий экспонат")=>({title,body:"",exhibits:asset?[{name:"Фото",caption:"",asset}]:[]});
(async()=>{
  const db=new PGlite();
  try{
    await db.exec([
      "create role authenticated; create role anon; create schema auth;",
      "grant usage on schema auth to authenticated,anon;",
      "create table auth.users(id uuid primary key,email text);",
      "insert into auth.users values ('"+owner+"','owner@example.test'), ('"+ed1+"','e1@example.test'), ('"+ed2+"','e2@example.test'), ('"+ordinary+"','other@example.test');",
      "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.actor',true),'')::uuid $$;",
      "create function public.is_admin() returns boolean language sql stable as $$ select auth.uid()='"+owner+"'::uuid $$;",
      "create table public.spaces(id uuid primary key, kind text,status text);",
      "insert into public.spaces values ('"+project+"','hall','approved'), ('"+visitor+"','visitor','approved');"
    ].join("\n"));
    const schema=n=>readFileSync(path.join(__dirname,"..","server","schema"+n+".sql"),"utf8");
    await db.exec(schema(10)); await db.exec(schema(13)); await db.exec(schema(13));
    const set=(role,actor)=>db.exec("reset role; set role "+role+"; set app.actor='"+actor+"'");
    const call=async(name,args)=>{const p=args.map((_,i)=>"$"+(i+1)).join(",");return (await db.query("select public.museum_"+name+"("+p+") as v",args)).rows[0].v};
    const get=(target,asset,ed=false)=>call("card_asset_get",[target,asset,ed]);
    const put=(target,mime="image/png",base=png)=>call("card_asset_put",[target,mime,base]);
    const write=(target,ver,action,d=null,rev=null)=>call("editorial_write",[target,ver,action,d===null?null:JSON.stringify(d),rev]);
    await set("authenticated",owner);
    assert.equal(await call("editor_grant",["e1@example.test",true]),true);
    assert.equal(await call("editor_grant",["e2@example.test",true]),true);
    await set("authenticated",ordinary);
    await assert.rejects(put(T),/not_permitted/);
    await set("authenticated",ed1);
    await assert.rejects(put("floor:17"),/asset_not_allowed/);
    await assert.rejects(put("day:2026-12-13"),/asset_not_allowed/);
    await assert.rejects(put("hall:"+visitor),/asset_not_allowed/);
    await assert.rejects(put(T,"image/svg+xml",svg),/asset_invalid_file/);
    await assert.rejects(put(T,"image/png",svg),/asset_invalid_file/);
    await assert.rejects(put(T,"image/png","Z"),/asset_invalid_file/);
    await assert.rejects(put(T,"image/png",Buffer.alloc(524289).toString("base64")),/asset_too_large/);
    const asset=await put(T),annex=await put("hall:"+project);
    assert.match(asset,/^dbimg:[0-9a-f-]{36}$/);assert.notEqual(asset,annex); assert.equal(await put(T),asset);
    assert.equal(await get(T,asset),null);
    assert.deepEqual(await get(T,asset,true),{mime:"image/png",b64:png});
    await assert.rejects(db.query("select * from public.museum_card_assets"),{code:"42501"});
    await assert.rejects(write(B,0,"save",newDoc(asset)),/invalid_asset/);
    await assert.rejects(write(T,0,"save",newDoc("https://example.test/a.png")),/invalid_asset/);
    assert.equal((await write(T,0,"save",newDoc(asset))).published,null);

    await set("authenticated",ed2);
    assert.equal(await get(B,asset,true),null);
    assert.deepEqual(await get(T,asset,true),{mime:"image/png",b64:png});
    await assert.rejects(db.query("delete from public.museum_card_assets"),{code:"42501"});
    await set("anon","");
    assert.equal(await get(T,asset),null);
    await assert.rejects(get(T,asset,true),/not_permitted/);
    await assert.rejects(put(T),{code:"42501"});
    await set("authenticated",ordinary);
    assert.equal(await get(T,asset),null);
    await assert.rejects(get(T,asset,true),/not_permitted/);

    await set("authenticated",ed2);
    assert.equal((await write(T,1,"publish",newDoc(asset))).version,2);
    await set("anon",""); assert.deepEqual(await get(T,asset),{mime:"image/png",b64:png});
    assert.equal(await get(B,asset),null);
    assert.equal(await get("hall:"+project,annex),null);

    await set("authenticated",owner);
    assert.equal(await call("editor_grant",["e1@example.test",false]),true);
    await set("authenticated",ed1);
    await assert.rejects(get(T,asset,true),/not_permitted/);
    await assert.rejects(put(T),/not_permitted/);
    // Revoked editors are only visitors, and can still see public cards.
    assert.deepEqual(await get(T,asset),{mime:"image/png",b64:png});
    await set("authenticated",ed2);
    assert.equal((await write(T,2,"publish",newDoc("img/clock.png"))).version,3);
    await set("anon",""); assert.equal(await get(T,asset),null);
    await set("authenticated",ed1); assert.equal(await get(T,asset),null);
    await assert.rejects(get(T,asset,true),/not_permitted/);
    await set("authenticated",ed2);
    const restored=await write(T,3,"restore",null,2);
    assert.equal(restored.draft.exhibits[0].asset,asset);
    assert.equal(restored.published.exhibits[0].asset,"img/clock.png");
    assert.deepEqual(await get(T,asset,true),{mime:"image/png",b64:png});
    await set("anon",""); assert.equal(await get(T,asset),null);
    await set("authenticated",ed2);
    assert.equal((await write(T,4,"publish",newDoc(asset))).version,5);
    await set("anon",""); assert.deepEqual(await get(T,asset),{mime:"image/png",b64:png});
    await set("authenticated",ed2);
    assert.equal((await write(T,5,"publish",newDoc("",""))).published,null);
    await set("anon","");assert.equal(await get(T,asset),null);
    console.log("PASS: schema13 twice, raster signatures/size, room qualification, cross-target rejection, editor handoff/revocation, anonymous publication gating, restored previews, and removed/unpublished denial.");
  }finally{await db.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
