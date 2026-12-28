const{Pool}=require("pg");let db,ready;
const Q=async(s,a)=>{db??=new Pool({connectionString:process.env.DATABASE_URL});ready??=db.query("create table if not exists math(id bigint primary key,data jsonb not null)");await ready;return(await db.query(s,a)).rows};
const put=(id,d)=>Q("insert into math values($1,$2) on conflict(id) do update set data=$2",[id,JSON.stringify(d)]);
const get=async()=>(await Q("select data from math where id=0"))[0]?.data||{best:{},log:[]};
module.exports=async(url,b,role,send,query)=>{
 if(url=="/api/math")return send(200,{role,...await get(),works:(await Q("select data-'img' as d from math where id>0 order by id desc limit 40")).map(r=>r.d)});
 if(url=="/api/math/img"){const r=await Q("select data->>'img' as img from math where id=$1",[+query.get("t")||0]);return send(200,{img:r[0]?.img})}
 if(url=="/api/math/quiz"&&role=="kid"&&b.p>=0&&b.p<=100&&b.id>=0&&b.id<33){const d=await get();d.best[b.id]=Math.max(+b.p,d.best[b.id]||0);d.log=[{t:Date.now(),id:+b.id,p:+b.p,min:Math.min(240,Math.max(1,+b.min||1)),w:(Array.isArray(b.w)?b.w:[]).slice(0,10).map(r=>[0,1,2].map(i=>String(r?.[i]??"").slice(0,200)))},...d.log].slice(0,100);await put(0,d);return send(200,{})}
 if(url=="/api/math/work"&&role=="kid"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(b.img)){const t=Date.now();await put(t,{t,q:String(b.q).slice(0,300),img:b.img});return send(200,{})}
 if(url=="/api/math/grade"&&role=="admin"&&Number.isInteger(b.score)&&b.score>=0&&b.score<=10){await Q("update math set data=data||$2 where id=$1",[+b.t,JSON.stringify({score:b.score,note:String(b.note).slice(0,300)})]);return send(200,{})}
 if(url=="/api/math/reset"&&role=="admin"&&b.ok){await Q("delete from math");return send(200,{})}
 if(url=="/api/math/del"&&(role=="kid"||role=="admin")&&+b.t>0){const r=await Q("delete from math where id=$1 and ($2 or data->>'score' is null) returning id",[+b.t,role=="admin"]);return r.length?send(200,{}):send(400,{error:"Không xoá được bài này"})}
 send(400,{error:"Yêu cầu không hợp lệ"})};
