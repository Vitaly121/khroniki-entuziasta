const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {PGlite} = require("@electric-sql/pglite");
const {pgcrypto} = require("@electric-sql/pglite/contrib/pgcrypto");
const schema = n => fs.readFileSync(path.join(__dirname, "..", "server", "schema"+n+".sql"), "utf8");
(async () => {
  const db = new PGlite({extensions:{pgcrypto}});
  try {
    await db.exec([
      "create role authenticated; create role anon;",
      "create schema auth; create schema extensions; create schema storage;",
      "grant usage on schema auth,storage to authenticated,anon;",
      "create table auth.users(id uuid primary key,email text);",
      "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.actor',true),'')::uuid $$;",
      "create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;",
      "create table public.admins(id uuid primary key);",
      "create function public.is_admin() returns boolean language sql stable security definer as $$ select exists(select 1 from public.admins where id=auth.uid()) $$;",
      "create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);",
      "create table storage.objects(bucket_id text references storage.buckets,name text,primary key (bucket_id,name));",
      "create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;",
      "alter table storage.objects enable row level security;",
      "grant select,insert,update,delete on storage.objects to authenticated,anon;",
      "create table public.spaces(id uuid primary key, kind text,status text,room jsonb);",
      "create table public.space_objects(id uuid primary key,space uuid references public.spaces, place jsonb);"
    ].join("\n"));
    await db.exec(schema(8));
    for (let pass = 0; pass < 2; pass++) for (let n = 9; n <= 13; n++) await db.exec(schema(n));
    const buckets = (await db.query("select id,public from storage.buckets")).rows;
    assert.ok(buckets.length >= 3);
    assert.ok(buckets.every(x => !x.public), "every museum media bucket remains private");
    for (const t of ["museum_items", "museum_editors", "museum_day_tracks", "museum_project_placement", "museum_card_assets"]) {
      const row = (await db.query("select relrowsecurity from pg_class where oid=to_regclass($1)",["public."+t])).rows[0];
      assert.equal(row?.relrowsecurity, true, t);
    }
    console.log("PASS: schema8 then schema9–13 together twice; museum RLS and private media buckets remain enabled.");
  } finally { await db.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
