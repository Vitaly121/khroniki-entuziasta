// Local PostgreSQL smoke for the private soundtrack migration.
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const {PGlite}=require("@electric-sql/pglite");
const {pgcrypto}=require("@electric-sql/pglite/contrib/pgcrypto");
const schema=n=>readFileSync(path.join(__dirname,"..","server","schema"+n+".sql"),"utf8");
const who="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",other="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const f=who+"/abcdef567890abcdef.mp3";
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
    await db.exec(schema(8)); await db.exec(schema(9)); await db.exec(schema(11)); await db.exec(schema(11));
    const query=(sql,args)=>db.query(sql,args);
    const count=async(sql,args)=>(await query(sql,args)).rows.length;
    const set=(role,actor)=>db.exec("reset role; set role "+role+"; set app.actor='"+actor+"'");
    const obj=(name)=>query("insert into storage.objects values ('museum-day-audio',$1)",[name]);
    const row=(path,day="2026-12-13",owner=who,title="Fixture")=>query(
      "insert into public.museum_day_tracks(owner,day,title,audio_path) values ($1,$2,$3,$4)",[owner,day,title,path]);
    const info=(await query("select public,file_size_limit,allowed_mime_types from storage.buckets where id='museum-day-audio'")).rows[0];
    assert.equal(info.public,false);assert.equal(Number(info.file_size_limit),6_000_000);
    assert.deepEqual(info.allowed_mime_types,["audio/mpeg","audio/mp4","audio/ogg"]);
    await db.exec("create policy synthetic_bad_prior on public.museum_day_tracks for all to authenticated using(true) with check (true);");
    await set("authenticated",who);
    await obj(f);await row(f);await row("","2026-12-14");
    await assert.rejects(row("","2026-12-12"),{code:"23514"});
    await assert.rejects(row("","2026-12-15",who,""),{code:"23514"});
    await assert.rejects(row(other+"/abcdef567890abcdef.mp3","2026-12-15"),{code:"23514"});
    await assert.rejects(row("","2026-12-15",other),{code:"42501"});
    await assert.rejects(row(f),{code:"23505"});
    assert.equal(await count("select * from public.museum_day_tracks"),2);
    assert.equal(await count("select * from storage.objects where bucket_id='museum-day-audio'"),1);
    await set("authenticated",other);
    assert.equal(await count("select * from public.museum_day_tracks"),0);
    assert.equal(await count("select * from storage.objects where bucket_id='museum-day-audio'"),0);
    assert.equal((await query("delete from public.museum_day_tracks")).affectedRows,0);
    assert.equal((await query("update public.museum_day_tracks set title = 'not yours'")).affectedRows,0);
    await assert.rejects(obj(f),{code:"42501"});
    await set("anon","");
    await assert.rejects(query("select * from public.museum_day_tracks"),{code:"42501"});
    assert.equal(await count("select * from storage.objects where bucket_id='museum-day-audio'"),0);
    await set("authenticated",who);
    const saved=(await query("select title from public.museum_day_tracks where day='2026-12-13'")).rows[0];
    assert.equal(saved.title,"Fixture");
    assert.equal((await query("delete from public.museum_day_tracks where day='2026-12-14'")).affectedRows,1);
    console.log("PASS: schema8/9 → schema11 twice; metadata without audio; owner-only track rows and storage, admin/anon denial, invalid path/day/type and ownership uniqueness.");
  } finally {await db.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
