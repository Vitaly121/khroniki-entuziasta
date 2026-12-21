// Этап 59: журнал сбоев — пишут все, читает и удаляет только администратор, не больше 30 в минуту с браузера.
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");const path=require("node:path");
const {PGlite}=require("@electric-sql/pglite");
const adm="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",usr="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
(async()=>{const db=new PGlite();
  await db.exec(["create role authenticated; create role anon;","create schema auth;",
    "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.actor',true),'')::uuid $$;",
    "create table public.admins(id uuid primary key); insert into public.admins values ('"+adm+"');",
    "create function public.is_admin() returns boolean language sql stable security definer as $$ select exists(select 1 from public.admins where id=auth.uid()) $$;"].join("\n"));
  const sql=readFileSync(path.join(__dirname,"..","server","schema15.sql"),"utf8");await db.exec(sql);await db.exec(sql);
  const as=async(role,actor,q)=>{await db.exec("reset role; select set_config('app.actor','"+(actor||"")+"',false); set role "+role);try{return await db.query(q)}finally{await db.exec("reset role")}};
  await as("anon","","insert into public.client_log(kind,msg,vid) values ('error','x is not defined','v1')");
  await as("authenticated",usr,"insert into public.client_log(kind,fps,q,hall,vid) values ('perf',41.5,'mid','Святилище','v2')");
  for(let i=0;i<40;i++)await as("anon","","insert into public.client_log(kind,msg,vid) values ('error','spam','v3')");
  const all=(await db.query("select kind,vid,uid from public.client_log")).rows;
  assert.equal(all.filter(r=>r.vid==="v3").length,30,"limit 30/min");
  assert.equal(all.find(r=>r.vid==="v2").uid,usr,"uid set by db");
  await assert.rejects(as("anon","","select * from public.client_log"));
  assert.equal((await as("authenticated",usr,"select * from public.client_log")).rows.length,0,"user sees nothing");
  assert.equal((await as("authenticated",adm,"select * from public.client_log")).rows.length,32,"admin sees all");
  await as("authenticated",usr,"delete from public.client_log");assert.equal((await db.query("select count(*)::int n from public.client_log")).rows[0].n,32,"user cannot delete");
  await as("authenticated",adm,"delete from public.client_log where vid='v3'");assert.equal((await db.query("select count(*)::int n from public.client_log")).rows[0].n,2,"admin deletes");
  await assert.rejects(as("anon","","insert into public.client_log(kind,msg,vid) values ('other','','v9')"));
  console.log("client-log-sql: PASS");await db.close()})().catch(e=>{console.error(e);process.exit(1)});
