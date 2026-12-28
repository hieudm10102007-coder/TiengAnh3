const http=require("http"),fs=require("fs"),crypto=require("crypto");
const E=process.env,need=["KID_USER","KID_PASS","ADMIN_USER","ADMIN_PASS","SESSION_SECRET"];
if(E.RENDER)need.push("DATABASE_URL");
const lack=need.filter(k=>!E[k]);
if(lack.length){console.error("Thiếu biến môi trường: "+lack.join(", "));process.exit(1)}
const blank=()=>({open:1,best:{},log:[],miss:{},days:[]});
let read,write;
if(E.DATABASE_URL){const{Pool}=require("pg"),db=new Pool({connectionString:E.DATABASE_URL});let ready=false;
 db.on("error",e=>console.error(e.message));
 read=async()=>{if(!ready){await db.query("create table if not exists progress(id int primary key,data jsonb not null)");ready=true}
  return(await db.query("select data from progress where id=1")).rows[0]?.data||blank()};
 write=d=>db.query("insert into progress values(1,$1) on conflict(id) do update set data=$1",[JSON.stringify(d)]);
}else{read=async()=>fs.existsSync("data.json")?JSON.parse(fs.readFileSync("data.json")):blank();write=async d=>fs.writeFileSync("data.json",JSON.stringify(d))}
const acc={kid:[E.KID_USER,E.KID_PASS],admin:[E.ADMIN_USER,E.ADMIN_PASS]},fails=new Map();
let clips;
let seen={t:0,on:false,doing:""};
const sign=(r,exp)=>crypto.createHmac("sha256",E.SESSION_SECRET+acc[r][1]).update(r+"."+exp).digest("hex");
const hash=x=>crypto.createHash("sha256").update(String(x)).digest(),same=(a,b)=>crypto.timingSafeEqual(hash(a),hash(b));
const who=q=>{const m=/(?:^|; )s=(kid|admin)\.(\d+)\.(\w+)/.exec(q.headers.cookie||"");return m&&+m[2]>Date.now()&&same(m[3],sign(m[1],m[2]))?m[1]:null};
const cookie=(v,age)=>`s=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${E.RENDER?"; Secure":""}`;
let chain=Promise.resolve();
const change=fn=>{const p=chain.then(async()=>{const d=await read();fn(d);await write(d);return d});chain=p.catch(()=>{});return p};
http.createServer(async(q,res)=>{
 const send=(code,obj,head={})=>{res.writeHead(code,{"Content-Type":"application/json","Cache-Control":"no-store",...head});res.end(JSON.stringify(obj))};
 try{
  const url=q.url.split("?")[0];
  if(q.method=="GET"&&url=="/"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});return res.end(fs.readFileSync(__dirname+"/index.html"))}
  if(q.method=="GET"&&url=="/toan"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});return res.end(fs.readFileSync(__dirname+"/toan.html"))}
  if(q.method=="GET"&&url=="/chung.js"){res.writeHead(200,{"Content-Type":"text/javascript; charset=utf-8"});return res.end(fs.readFileSync(__dirname+"/chung.js"))}
  const im=q.method=="GET"&&/^\/anh\/(meo-[a-z]+)$/.exec(url);
  if(im){const f=fs.readdirSync(__dirname).find(f=>new RegExp("^"+im[1]+"\\.(png|jpe?g|webp|gif)$","i").test(f));if(!f){res.writeHead(404);return res.end()}
   const x=f.split(".").pop().toLowerCase();res.writeHead(200,{"Content-Type":"image/"+(x=="jpg"?"jpeg":x),"Cache-Control":"max-age=600"});return res.end(fs.readFileSync(__dirname+"/"+f))}
  if(q.method=="GET"&&url=="/am"){clips??=JSON.parse(fs.readFileSync(__dirname+"/am-thanh.json"));
   const t=new URL(q.url,"http://x").searchParams.get("t");if(!Object.hasOwn(clips,t)){res.writeHead(404);return res.end()}
   const buf=Buffer.from(clips[t],"base64"),r=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||""),head={"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Cache-Control":"max-age=604800"};
   if(r){const x=+r[1],z=r[2]?Math.min(+r[2],buf.length-1):buf.length-1;if(x>z){res.writeHead(416);return res.end()}
    res.writeHead(206,{...head,"Content-Range":`bytes ${x}-${z}/${buf.length}`,"Content-Length":z-x+1});return res.end(buf.subarray(x,z+1))}
   res.writeHead(200,{...head,"Content-Length":buf.length});return res.end(buf)}
  let b={};
  if(q.method=="POST"){if(!String(q.headers["content-type"]).startsWith("application/json"))return send(415,{});
   let s="";for await(const c of q){s+=c;if(s.length>(url=="/api/math/work"?3e6:1e4))return send(413,{})}b=JSON.parse(s||"{}")}
  if(url=="/api/login"){const ip=String(q.headers["x-forwarded-for"]||q.socket.remoteAddress).split(",")[0];
   let f=fails.get(ip);if(!f||f.until<Date.now())f={n:0,until:Date.now()+9e5};
   if(f.n>=10)return send(429,{error:"Sai quá nhiều lần, thử lại sau 15 phút."});
   const role=Object.keys(acc).find(r=>same(b.u,acc[r][0])&&same(b.p,acc[r][1]));
   if(!role){f.n++;fails.set(ip,f);return send(401,{error:"Sai tên đăng nhập hoặc mật khẩu."})}
   const exp=Date.now()+180*864e5;return send(200,{role},{"Set-Cookie":cookie(`${role}.${exp}.${sign(role,exp)}`,15552000)})}
  if(url=="/api/logout")return send(200,{},{"Set-Cookie":cookie("",0)});
  const role=who(q);if(!role)return send(401,{});
  if(url=="/api/ping"&&q.method=="POST"){
   if(role=="kid"){seen={t:Date.now(),on:!b.away,doing:String(b.doing||"").slice(0,120)};return send(200,{})}
   const ago=seen.t?Math.round((Date.now()-seen.t)/1000):null;
   return send(200,{online:seen.on&&ago<30,ago,doing:seen.doing})}
  if(url.startsWith("/api/math"))return await require("./math")(url,b,role,send,new URL(q.url,"http://x").searchParams);
  if(url=="/api/me")return send(200,{role,data:await read()});
  if(url=="/api/result"&&role=="kid"){const{t,id,p,min,res:list}=b;
   if(!/^(u([1-9]|1\d|20)|r[1-4]|t[1-5])$/.test(id)||!(p>=0&&p<=100)||!(min>=1)||!(t>0&&t<4e12)||!Array.isArray(list))return send(400,{});
   return send(200,await change(d=>{if(d.log.some(x=>x.t===t))return;
    d.best[id]=Math.max(+p,d.best[id]||0);d.log=[{t:+t,id,p:+p,min:+min},...d.log].slice(0,200);
    for(const[w,ok]of list.slice(0,40))if(/^[a-z' ]{1,30}$/i.test(w))d.miss[w]=Math.max(0,(Object.hasOwn(d.miss,w)?d.miss[w]:0)+(ok?-1:1));
    const day=new Date(t).toLocaleDateString("en-CA",{timeZone:"Asia/Ho_Chi_Minh"});if(!d.days.includes(day))d.days=[...d.days,day].slice(-365)}))}
  if(url=="/api/open"&&role=="admin"&&Number.isInteger(b.open)&&b.open>=1&&b.open<=20)return send(200,await change(d=>{d.open=b.open}));
  if(url=="/api/reset"&&role=="admin"&&q.method=="POST")return send(200,await change(d=>{d.best={};d.log=[];d.miss={};d.days=[]}));
  send(404,{});
 }catch(e){console.error(e.message);if(!res.headersSent)send(500,{error:"Lỗi máy chủ, thử lại nhé."})}
}).listen(E.PORT||3000);
