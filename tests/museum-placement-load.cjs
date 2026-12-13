const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const backend=fs.readFileSync(path.join(__dirname,"..","backend.js"),"utf8");
const hall={id:"hall-one",floor:"17",kind:"hall",status:"approved",room:{},hall:{},owner:"a"};
const room={id:"visitor",floor:"17",kind:"visitor",status:"approved",room:{},owner:"visitor"};
const hidden={id:"hidden",floor:"17",kind:"hall",status:"hidden",room:{},owner:"a"};
const original={kind:"wall",wall:"n",u:0,y:1.5};
const placements={a:{kind:"ped",x:2,z:0.5,r:40}};
const objects=[{id:"a",space:hall.id,place:original,sort:1},{id:"b",space:room.id,place:original,sort:1},{id:"c",space:hidden.id,place:original,sort:0}];
const rpcCalls=[];let oldSchema=false;
function query(table){
  let rows=table==="spaces"?[hall,room,hidden]:table==="space_objects"?objects:[];
  let single=false;
  const self={select:()=>self,eq:(key,v)=>(rows=rows.filter(x=>x[key]===v),self),
    in:(key,vs)=>(rows=rows.filter(x=>vs.includes(x[key])),self),
    order:()=>self,limit:n=>(rows=rows.slice(0,n),self),maybeSingle:()=>(single=true,self),
    then:resolve=>Promise.resolve({data:single?rows[0]||null:rows}).then(resolve)};
  return self
}
const sb={from:query,auth:{getSession:async()=>({data:{session:null}})},rpc:async(name,p)=>{
  assert.equal(name,"museum_project_placement_read");rpcCalls.push([...p.p_halls]);
  return oldSchema?{error:{code:"PGRST202",message:"Unable to find schema function"}}:{data:placements}
}};
const ctx={crypto:require("node:crypto").webcrypto,setTimeout,clearTimeout,document:{addEventListener(){}},location:{hash:""},SITE_BACKEND:{supabaseUrl:"https://example.test",anonKey:"fixture"},
  supabase:{createClient:()=>sb},sessionStorage:{getItem:()=>null}};
ctx.window=ctx;vm.runInNewContext(backend,ctx);
const flatten=x=>JSON.parse(JSON.stringify(x));
(async()=>{
  const b=ctx.Backend;
  assert.deepEqual(flatten((await b.halls.load()).find(h=>h.id===hall.id).objects[0].place),placements.a);
  assert.deepEqual(flatten((await b.spaces.world("17")).find(h=>h.id===hall.id).objects[0].place),placements.a);
  assert.deepEqual(flatten((await b.spaces.world("17")).find(h=>h.id===room.id).objects[0].place),original);
  assert.deepEqual(flatten((await b.spaces.get(hall.id)).objects[0].place),placements.a);
  assert.deepEqual(flatten((await b.spaces.get(room.id)).objects[0].place),original);
  assert.ok(rpcCalls.every(ids=>ids.length===1&&ids[0]===hall.id));
  oldSchema=true;
  assert.deepEqual(flatten((await b.halls.load({fresh:true})).find(h=>h.id===hall.id).objects[0].place),original);
  assert.deepEqual(flatten((await b.spaces.world("17")).find(h=>h.id===hall.id).objects[0].place),original);
  console.log("PASS: actual backend load/get/world applies published project placements and preserves visitor/source positions and legacy fallback.");
})().catch(err=>{console.error(err);process.exitCode=1});
