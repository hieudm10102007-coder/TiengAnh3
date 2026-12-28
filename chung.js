document.head.insertAdjacentHTML("beforeend",`<style>
.mascot{display:block;width:150px;height:150px;margin:0 auto 6px;border-radius:50%;overflow:hidden;background:#fff;border:5px solid var(--soft);font:80px/140px system-ui;text-align:center;animation:float 3s ease-in-out infinite}
.mascot img{display:block;width:100%;height:100%;object-fit:cover}
@keyframes float{50%{transform:translateY(-10px) rotate(3deg)}}
@keyframes pop{from{opacity:0;transform:scale(.85)}}
@keyframes shake{25%{transform:translateX(-12px)}75%{transform:translateX(12px)}}
.enter .card,.enter .node,.enter .subject,.enter .grid button,.enter .tiles button{animation:pop .45s backwards}
.yes .mascot{animation:float .6s 3}.no .mascot{animation:shake .25s 3}
.fall{position:fixed;top:-40px;font-size:28px;pointer-events:none;z-index:9;animation:fall 2.6s linear forwards}
@keyframes fall{to{transform:translateY(110vh) rotate(360deg)}}
button:active{transform:scale(.95)}
.bar{height:12px;border-radius:9px;background:var(--soft);overflow:hidden;margin:6px 0}.bar i{display:block;height:100%;background:var(--ink)}
.back{display:inline-block;text-decoration:none;color:var(--ink);background:var(--card);border:3px solid var(--soft);border-radius:18px;padding:9px 14px;margin:4px}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tiles button{width:100%;margin:0;text-align:center;box-shadow:0 5px 0 var(--soft)}.tiles span{display:block;font-size:40px}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`);
const pic=(n,e)=>`<span class="mascot"><img src="/anh/${n}" alt="" onerror="this.replaceWith('${e}')"></span>`;
const rain=e=>{for(let i=0;i<18;i++){const s=document.createElement("span");s.className="fall";s.textContent=e[i%e.length];s.style.left=Math.random()*92+"%";s.style.animationDelay=Math.random()+"s";document.body.append(s);setTimeout(()=>s.remove(),3800)}};
let lastH="",lastK="";
const paint=(el,h,k)=>{if(h===lastH)return;lastH=h;const fresh=k!==lastK;lastK=k;el.className=fresh?"enter":"";el.innerHTML=h;if(fresh)scrollTo(0,0)};

/* Trạng thái online: bé gửi tín hiệu mỗi 10 giây, phụ huynh nhận lại để hiện chấm xanh */
document.head.insertAdjacentHTML("beforeend",`<style>#onl{position:fixed;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom,0px));max-width:496px;margin:auto;display:flex;gap:12px;align-items:center;padding:8px 16px;border-radius:30px;background:#fff;color:#222;box-shadow:0 3px 14px #0004;font:600 14px/1.35 system-ui;white-space:pre-line;z-index:20}#onl b{position:relative;font-size:30px;line-height:1.1}#onl i{position:absolute;right:-3px;bottom:0;width:13px;height:13px;border-radius:50%;border:2px solid #fff;background:#999}#onl.on i{background:#31a24c}body:has(#onl){padding-bottom:80px}</style>`);
const doing=()=>{try{const m=location.pathname=="/toan",sub=m?"Toán":"Tiếng Anh";
 if(["learn","topic","write","quiz"].includes(view)){const name=m?T[u][0]:(Q.u.id[0]=="u"?"Unit "+Q.u.n+": ":"")+Q.u.t;let s=view=="write"?"làm tự luận":"đang xem bài";
  if(view=="quiz"){const i=m?Z.i:Q.i,n=m?10:Q.list.length;s=i<n?`câu ${i+1}/${n}`:"vừa làm xong"}return`${sub} · ${name} · ${s}`}
 return view=="end"?sub+" · vừa làm xong":"Đang ở trang chính "+(view=="pick"?"":sub)}catch(e){return""}};
const ping=async()=>{if(typeof view!="undefined"&&view=="login"){document.getElementById("onl")?.remove();return}
 let el=document.getElementById("onl");
 try{const r=await fetch("/api/ping",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({doing:doing(),away:document.hidden}),keepalive:true});
  const j=r.ok?await r.json():{};
  if(!("online"in j)){el?.remove();return}
  if(!el){document.body.insertAdjacentHTML("beforeend",'<div id="onl" role="status"><b>🐱<i></i></b><span></span></div>');el=document.getElementById("onl")}
  const a=j.ago,when=a==null?"chưa thấy bé vào web":a<60?"vừa mới thoát":a<3600?`hoạt động ${Math.floor(a/60)} phút trước`:`hoạt động ${Math.floor(a/3600)} giờ trước`;
  el.className=j.online?"on":"";el.querySelector("span").textContent=j.online?`Bé đang online\n${j.doing}`:`Bé đang offline\n${when}`;
 }catch(e){if(el){el.className="";el.querySelector("span").textContent="Mất kết nối, đang thử lại…"}}};
setTimeout(ping,1500);setInterval(ping,5000);document.addEventListener("click",()=>setTimeout(ping,400));document.addEventListener("visibilitychange",ping);
