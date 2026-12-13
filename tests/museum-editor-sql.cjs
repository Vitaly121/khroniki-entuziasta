const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const {PGlite}=require("@electric-sql/pglite");

const id=(a)=>a.repeat(8)+"-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const owner=id("a"),editor=id("b"),other=id("c"),project=id("d"),visitor=id("e");
const doc=(title,body="",exhibits=[])=>({title,body,exhibits});
(async()=>{
  const db=new PGlite();
  try{
    await db.exec([
      "create role authenticated; create role anon; create schema auth;",
      "grant usage on schema auth to authenticated,anon;",
      "create table auth.users(id uuid primary key,email text);",
      `insert into auth.users values ('${owner}','owner@example.test'), ('${editor}','editor@example.test'), ('${other}','other@example.test');`,
      "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.actor',true),'')::uuid $$;",
      `create function public.is_admin() returns boolean language sql stable as $$ select auth.uid()='${owner}'::uuid $$;`,
      "create table public.spaces(id uuid primary key, kind text,status text);",
      `insert into public.spaces values ('${project}','hall','approved'), ('${visitor}','visitor','approved');`
    ].join("\n"));
    const sql=readFileSync(path.join(__dirname,"..","server","schema10.sql"),"utf8");
    await db.exec(sql);await db.exec(sql);
    const set=(role,actor)=>db.exec("reset role; set role "+role+"; set app.actor='"+actor+"'");
    const call=async(name,args)=>{
      const p=args.map((_,i)=>"$"+(i+1)).join(",");
      return (await db.query("select public.museum_"+name+"("+p+") as v",args)).rows[0].v;
    };
    const get=(target,edit)=>call("editorial_read",[target,edit]);
    const write=(target,ver,action,d=null,rev=null)=>call("editorial_write",[target,ver,action,d===null?null:JSON.stringify(d),rev]);
    await set("authenticated",editor);
    assert.deepEqual(await call("editor_account",[]),{owner:false,editor:false});
    await assert.rejects(call("editor_grant",["editor@example.test",true]),/not_permitted/);
    await assert.rejects(write("book:pr",0,"save",doc("Forbidden")),/not_permitted/);
    await set("authenticated",owner);
    assert.equal(await call("editor_grant",["EDITOR@example.test",true]),true);
    await set("authenticated",editor);
    assert.deepEqual(await call("editor_account",[]),{owner:false,editor:true});
    await assert.rejects(db.query("select * from public.museum_editors"),{code:"42501"});
    await assert.rejects(write("hall:"+visitor,0,"save",doc("Visitor")),/invalid_target/);
    await assert.rejects(write("day:2026-12-13",0,"save",doc("Diary")),/invalid_target/);
    await assert.rejects(write("book:pr",0,"save",doc("Bad","",[{name:"X",asset:"https://tracker.test/pixel.png"}])),/invalid_asset/);
    assert.equal((await write("hall:"+project,0,"save",doc("Project annex"))).version,1);
    assert.equal((await write("flat:f2k",0,"save",doc("Kitchen"))).version,1);
    assert.equal((await write("book:pr",0,"save",doc("First draft"))).version,1);
    assert.equal(await get("book:pr",false),null);
    const published=doc("On display","Description",[{name:"Clock",caption:"Caption",asset:"img/props/clock.png"}]);
    assert.deepEqual((await write("book:pr",1,"publish",published)).published,published);
    await assert.rejects(write("book:pr",1,"save",doc("Stale tab")),/edit_conflict/);
    const restored=await write("book:pr",2,"restore",null,1);
    assert.equal(restored.draft.title,"First draft");
    assert.equal(restored.published.title,"On display");
    assert.equal(restored.history.length,3);
    await set("authenticated",other);
    assert.deepEqual(await get("book:pr",false),published);
    await assert.rejects(get("book:pr",true),/not_permitted/);
    await assert.rejects(write("book:pr",3,"publish",doc("Forbidden")),/not_permitted/);
    await set("anon","");
    assert.deepEqual(await get("book:pr",false),published);
    await assert.rejects(get("book:pr",true),/not_permitted/);
    await assert.rejects(write("book:pr",3,"publish",doc("Forbidden")),{code:"42501"});
    await set("authenticated",owner);
    assert.equal(await call("editor_grant",["editor@example.test",false]),true);
    await set("authenticated",editor);
    await assert.rejects(write("book:pr",3,"save",doc("Revoked")),/not_permitted/);
    console.log("PASS: schema10 twice; owner-only role assignment and revocation, project target allowlist, isolation, drafts, conflict protection, publish and restore.");
  }finally{await db.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
