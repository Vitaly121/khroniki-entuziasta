// Local PostgreSQL smoke using disposable PGlite; tests actual schema8/9.
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const {PGlite}=require("@electric-sql/pglite");
const {pgcrypto}=require("@electric-sql/pglite/contrib/pgcrypto");

const schema=n=>readFileSync(path.join(__dirname,"..","server","schema"+n+".sql"),"utf8");
const who="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",other="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const f=who+"/abcdef567890abcdef.mp4";
(async()=>{
  const db=new PGlite({extensions:{pgcrypto}});
  try {
    await db.exec([
      "create role authenticated; create role anon;",
      "create schema auth; create schema extensions; create schema storage;",
      "grant usage on schema auth,storage to authenticated,anon;",
      "create table auth.users(id uuid primary key);",
      "insert into auth.users values ('"+who+"'),('"+other+"');",
      "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.actor',true),'')::uuid $$;",
      "create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;",
      "create table public.admins(id uuid primary key); insert into public.admins values ('"+other+"');",
      "create function public.is_admin() returns boolean language sql stable security definer as $$ select exists(select 1 from public.admins where id=auth.uid()) $$;",
      "create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);",
      "create table storage.objects(bucket_id text references storage.buckets,name text,primary key (bucket_id,name));",
      "create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;",
      "alter table storage.objects enable row level security;",
      "grant select,insert,update,delete on storage.objects to authenticated,anon;",
      "create policy prior_unrelated_select on storage.objects for select using (true);"
    ].join("\n"));
    await db.exec(schema(8)); await db.exec(schema(9)); await db.exec(schema(9));
    const query=(sql,args)=>db.query(sql,args);
    const count=async(sql,args)=>(await query(sql,args)).rows.length;
    const set=(role,actor)=>db.exec("reset role; set role "+role+"; set app.actor='"+actor+"'");
    const obj=(name)=>query("insert into storage.objects values ('museum-video',$1)",[name]);
    const row=(name,zone="day",access="private",kind="video",host=who)=>query(
      "insert into public.museum_items(owner,host,zone,zkey,slot,kind,file,mime,access) values($1,$2,$3,'2026-12-13','wall',$4,$5,'video/mp4',$6)",
      [who,host,zone,kind,"museum-video:"+name,access]);
    const bucket=(await query("select public,file_size_limit,allowed_mime_types from storage.buckets where id='museum-video'")).rows[0];
    assert.equal(bucket.public,false); assert.equal(Number(bucket.file_size_limit),6_000_000);
    assert.deepEqual(bucket.allowed_mime_types,["video/mp4"]);
    await set("authenticated",who);
    await obj(f); await row(f);
    await assert.rejects(obj(other+"/abcdef567890abcdef.mp4"),{code:"42501"});
    await assert.rejects(row(f,"person"),{code:"23514"});
    await assert.rejects(row(f,"day","close"),{code:"23514"});
    await assert.rejects(row(other+"/abcdef567890abcdef.mp4"),{code:"23514"});
    await query("update public.museum_items set caption='fixture'");
    assert.equal(await count("select * from public.museum_log"),1);
    assert.equal(await count("select * from public.museum_items"),1);
    assert.equal(await count("select * from storage.objects where bucket_id='museum-video'"),1);
    await set("authenticated",other);
    assert.equal(await count("select * from public.museum_items"),0);
    assert.equal(await count("select * from public.museum_log"),0);
    assert.equal(await count("select * from storage.objects where bucket_id='museum-video'"),0);
    await assert.rejects(obj(who+"/111111111111111111.mp4"),{code:"42501"});
    await db.exec("begin");
    const attempted=await query("delete from public.museum_items");
    await db.exec("rollback");
    assert.equal(attempted.affectedRows,0);
    await set("anon","");
    assert.equal(await count("select * from public.museum_items"),0);
    assert.equal(await count("select * from storage.objects where bucket_id='museum-video'"),0);
    await assert.rejects(obj(other+"/abcdef567890abcdef.mp4"),{code:"42501"});
    console.log("PASS: schema8 then schema9 twice; owner access, cross-account/admin/public read denial, path/visibility/day constraints.");
  } finally {await db.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
