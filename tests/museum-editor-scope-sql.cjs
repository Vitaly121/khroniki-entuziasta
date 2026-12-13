// schema14: «Редактор музея» правит все залы проекта (предметы книги, оформление, залы автора),
// но не пространства посетителей, не роли и не личные комнаты. Все данные синтетические.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const {PGlite}=require("@electric-sql/pglite");
const {pgcrypto}=require("@electric-sql/pglite/contrib/pgcrypto");
const schema=n=>fs.readFileSync(path.join(__dirname,"..","server","schema"+n+".sql"),"utf8");
const id=a=>a.repeat(8)+"-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const owner=id("a"),ed=id("b"),visitor=id("c"),stranger=id("d");
(async()=>{
  const db=new PGlite({extensions:{pgcrypto}});
  try{
    await db.exec([
      "create role authenticated; create role anon; create role service_role; create publication supabase_realtime;",
      "create schema auth; create schema extensions; create schema storage;",
      "grant usage on schema auth,storage to authenticated,anon;",
      "create table auth.users(id uuid primary key,email text);",
      `insert into auth.users values ('${owner}','owner@example.test'),('${ed}','ed@example.test'),('${visitor}','v@example.test'),('${stranger}','s@example.test');`,
      "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.actor',true),'')::uuid $$;",
      "create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;",
      "create function auth.role() returns text language sql stable as $$ select 'authenticated' $$;",
      "create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);",
      "create table storage.objects(bucket_id text references storage.buckets,name text,owner uuid,primary key (bucket_id,name));",
      "create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;",
      "alter table storage.objects enable row level security;",
      "grant select,insert,update,delete on storage.objects to authenticated,anon;"
    ].join("\n"));
    for(const n of ["",2,3,4,5,6,7,8,9,10,11,12,13,14,14])await db.exec(schema(n));
    await db.query("insert into public.admins values ($1)",[owner]);
    const set=(role,actor)=>db.exec("reset role; set role "+role+"; set app.actor='"+actor+"'");
    const one=async(sql,a)=>(await db.query(sql,a)).rows[0];
    // залы: один зал автора (одобрен) и одно пространство посетителя
    await set("authenticated",owner);
    const hall=(await one("insert into public.spaces(floor,title,descr,room,kind,status) values ('17','Зал автора','', '{}','hall','approved') returning id")).id;
    await set("authenticated",visitor);
    const room=(await one("insert into public.spaces(floor,title,descr,room) values ('17','Моя комната','', '{}') returning id")).id;
    await set("authenticated",owner);
    await db.query("update public.spaces set status='approved' where id=$1",[room]);
    assert.equal(await one("select public.museum_editor_grant('ed@example.test',true) as x").then(r=>r.x),true);
    // редактор: предметы книги, оформление, зал автора — да
    await set("authenticated",ed);
    await db.query("insert into public.obj_edits(id,data) values ('o1','{\"name\":\"Тетрадь\"}')");
    await db.query("update public.obj_edits set data='{\"name\":\"Тетрадь отца\",\"pos\":{\"h\":\"ot\",\"x\":1,\"z\":-3,\"r\":0}}' where id='o1'");
    await db.query("insert into public.hall_styles(id,data) values ('pr','{}') on conflict (id) do update set data=excluded.data");
    await db.query("insert into storage.objects(bucket_id,name) values ('spaces','halls/pr/wall.webp')");
    await db.query("update public.spaces set title='Зал автора · правка редактора' where id=$1",[hall]);
    let h=await one("select title,status from public.spaces where id=$1",[hall]);
    assert.equal(h.title,"Зал автора · правка редактора");assert.equal(h.status,"approved","зал не уходит на проверку");
    await db.query("insert into public.space_objects(space,name,descr,place) values ($1,'Экспонат','','{}')",[hall]);
    assert.equal((await one("select status from public.spaces where id=$1",[hall])).status,"approved");
    // редактор: пространство посетителя, роли, создание зала — нет
    assert.equal((await db.query("update public.spaces set title='чужое' where id=$1",[room])).affectedRows,0);
    await assert.rejects(db.query("insert into public.space_objects(space,name,descr,place) values ($1,'x','','{}')",[room]),/row-level security/);
    await assert.rejects(one("select public.museum_editor_grant('s@example.test',true) as x"),/not_permitted/);
    await assert.rejects(db.query("insert into storage.objects(bucket_id,name) values ('spaces',$1)",[visitor+"/x.webp"]),/row-level security/);
    const k=(await one("insert into public.spaces(floor,title,descr,room,kind) values ('17','Новый зал','','{}','hall') returning kind"));
    assert.equal(k.kind,"visitor","редактор не создаёт залы автора");
    // обычный посетитель — по-прежнему ничего в проекте
    await set("authenticated",stranger);
    await assert.rejects(db.query("insert into public.obj_edits(id,data) values ('o2','{}')"),/row-level security/);
    assert.equal((await db.query("update public.spaces set title='x' where id=$1",[hall])).affectedRows,0);
    // отзыв роли
    await set("authenticated",owner);await one("select public.museum_editor_grant('ed@example.test',false) as x");
    await set("authenticated",ed);
    await assert.rejects(db.query("insert into public.obj_edits(id,data) values ('o3','{}')"),/row-level security/);
    console.log("PASS: schema…14 (twice); editor edits book objects, hall styles, project files and the author hall without re-moderation; no visitor rooms, roles or new halls; revocation works.");
  }finally{await db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
