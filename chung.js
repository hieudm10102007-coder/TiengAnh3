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
