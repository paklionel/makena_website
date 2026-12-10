import re
s=open('src13.html').read()
def rep(a,b):
    global s
    assert a in s,a[:90]
    s=s.replace(a,b,1)
def rx(p,new,fl=re.S):
    global s
    s2,n=re.subn(p,lambda m:new,s,count=1,flags=fl);assert n,p[:60];s=s2
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]

rep('<title>MAKENA — Accueil v13</title>','<title>MAKENA — Accueil v14</title>')
rep('section{position:relative;padding-block:clamp(52px,9vw,110px)}','section{position:relative;padding-block:clamp(26px,5vw,60px)}')

# ---------- HERO ----------
nx=re.search(r'<a class="nx".*?</a>',s,re.S).group(0)
HERO='''<div class="hero" id="hero"><div class="hb" id="hb" aria-hidden="true"><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i></div>
 '''+nx+'''
 <div class="hm"><h1 class="trl" aria-label="One life. Good vibe. Party hard."><span class="ln on" aria-hidden="true">One <i>life.</i></span><span class="ln" aria-hidden="true">Good <i>vibe.</i></span><span class="ln" aria-hidden="true">Party <i>hard.</i></span></h1>
 <div class="bt"><a class="btn r" href="#cal">See what's on →</a><button class="btn o" data-reserve>Reserve</button></div></div></div>'''
rx(r'<div class="hero" id="hero">.*?<button class="btn o" data-reserve>Reserve</button></div></div>',HERO)

# ---------- CAL section + coming up block ----------
rep('<div class="wrap">\n <h2 class="d h2 rv sh2"','<section class="cal" id="cal"><div class="wrap">\n <h2 class="d h2 rv sh2"')
rx(r'<h2 class="d h2 rv" style="margin:clamp\(48px,9vw,90px\) 0 22px">','<h2 class="d h2 rv" style="margin:30px 0 14px">')
rep('<div class="bd2 rv"><div id="board"></div></div>','''<div class="cup rv" id="cup"><div class="cfl" id="cfl" data-v="0" role="group" aria-label="Show"><i class="bb"></i><button type="button" aria-pressed="true" data-f="all">All</button><button type="button" aria-pressed="false" data-f="feat">Featured</button></div><div class="cscr" id="cscr" tabindex="0" role="region" aria-label="Upcoming events, scroll"><div id="board"></div></div></div>''')

# ---------- PAST EVENTS ----------
rx(r'<section class="pst" id="pst">.*?</section>','''<section class="pst" id="pst"><div class="wrap"><h2 class="d h2 rv" style="margin-top:8px">Past <span class="it" style="color:var(--org)">events.</span></h2>
 <div class="pb" id="pb"><div class="rail" id="rail" aria-hidden="true"><i class="rl"><u id="rlf"></u></i><b class="nd"></b><b class="nd"></b><b class="nd"></b><span class="cab" id="cab"></span></div>
 <div class="ps2" id="ps2" tabindex="0" role="region" aria-label="Past events, scroll"><div id="pl"></div></div></div></div></section>''')
cut("(function(){\nconst G=[{c:'D.C.'","Math.round(G[j].e*d)})};\n})();\n",r'''(function(){
const G=[{n:'AfroPlusFest DC',a:'Washington D.C. · United States',d:'Sep 3–7, 2026',days:['3','4','5','6','7'],ev:[1,2,2,2,1],col:'#FF2E93',ph:['white','orange','red','tall']},
{n:'Afronation Portimão',a:'Algarve · Portugal',d:'Jun 30 – Jul 6, 2026',days:['30','1','2','3','4','5','6'],ev:[1,2,3,2,2,2,2],col:'#FF8A1F',ph:['roof','boat','wet','villa']},
{n:'Fête de la Musique',a:'Paris · France',d:'Jun 19–21, 2026',days:['19','20','21'],ev:[1,2,2],col:'#10B5B0',ph:['allacc','night','hero','kamer']}];
const pb=$('#pb'),ps=$('#ps2'),pl=$('#pl'),ez=x=>x*x*(3-2*x);
pl.innerHTML=G.map((g,i)=>{const tot=g.ev.reduce((a,b)=>a+b,0);return `<div class="pg2" style="--ac:${g.col}"><div class="stg2" data-n="${String(i+1).padStart(2,'0')}"><span class="mono kk">${String(i+1).padStart(2,'0')} / 03 · Edition 2026</span><h3>${g.n}</h3><p class="mono">${g.a}</p><p class="mono">${g.d}</p><div class="dt"><div class="cnt"><div><b data-v="${tot}">${tot}</b><span class="mono">events</span></div><div><b data-v="${g.days.length}">${g.days.length}</b><span class="mono">days</span></div></div><div class="prg" style="--n:${g.days.length}">${g.days.map((d,j)=>`<div class="dy"><span class="stk">${Array.from({length:g.ev[j]},()=>'<i></i>').join('')}</span><span class="mono">${d}</span></div>`).join('')}</div></div><div class="gp">${g.ph.map(p=>`<div class="sl"><div class="ph" style="background-image:var(--p-${p})"></div></div>`).join('')}</div></div></div>`}).join('');
const secs=$$('.pg2',pl),rf=$('#rlf'),cab=$('#cab'),nds=$$('#rail .nd');let tk=0;
function size(){const bh=ps.clientHeight;pb.style.setProperty('--bh',bh+'px');const gh=bh*1.9,mx=Math.max(1,3*gh-bh);nds.forEach((n,i)=>n.style.top=(i*gh/mx*100)+'%')}
function upd(){tk=0;if(RM)return;const s=ps.scrollTop,bh=ps.clientHeight,gh=bh*1.9,mx=Math.max(1,ps.scrollHeight-bh),p=clamp(s/mx,0,1);
secs.forEach((sc,g)=>{const t=clamp((s-g*gh)/(gh-bh),0,1),d=ez(clamp((t-.08)/.2,0,1)),n=G[g].days.length;$('.dt',sc).style.setProperty('--d',d.toFixed(3));$$('.dy',sc).forEach((y,j)=>y.style.setProperty('--v',clamp(d*(n+1)-j,0,1).toFixed(3)));$$('.cnt b',sc).forEach(b=>b.textContent=Math.round(+b.dataset.v*d));$$('.ph',sc).forEach((q,m)=>q.style.setProperty('--q',ez(clamp((t-(.38+.14*m))/.12,0,1)).toFixed(3)))});
rf.style.height=(p*100)+'%';cab.style.top=(p*100)+'%';const ga=clamp(Math.floor((s+bh*.5)/gh),0,2);cab.style.background=G[ga].col;nds.forEach((n,i)=>n.classList.toggle('on',s>=i*gh-4))}
ps.addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(upd)},{passive:true});
addEventListener('resize',()=>{size();upd()});size();upd();
})();
''')

# ---------- BOARD ----------
rep("const ALPH='ABCDEFGHIJKLMNOPQRSTUVWXYZ';\n$('#board').innerHTML=EV.map((t,i)=>`<div class=\"rowb\"","const ALPH='ABCDEFGHIJKLMNOPQRSTUVWXYZ';const FT=['Paris','Washington D.C.'];let flt='all';\nfunction board(){const L=EV.map((t,i)=>({t,i,f:FT.includes(t[3])})).filter(o=>flt==='all'||o.f);$('#board').innerHTML=L.map(({t,i,f})=>`<div class=\"rowb${f?' ft':''}\"")
rep('<span class="st2">${t[5]}</span>','<span class="st2${f?\' soon\':\'\'}">${f?\'Featured\':t[5]}</span>')
rep("</div></div></div>`).join('');\n$('#board').addEventListener","</div></div></div>`).join('');sizeCup();$$('.rowb').forEach(watch)}\nfunction sizeCup(){const rs=$$('.rowb');if(!rs.length)return;let h=0;rs.slice(0,3).forEach(r=>h+=r.offsetHeight+10);if(rs.length>3)h+=26;$('#cscr').style.setProperty('--ch',h+'px')}\n$('#board').addEventListener")
cut("$$('.rowb').forEach(r=>{if(RM)return;new IntersectionObserver","observe(r)});","""const watch=r=>{if(RM)return;new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);flipRow(e.target)}),{threshold:.5}).observe(r)};
board();addEventListener('resize',sizeCup);if(document.fonts)document.fonts.ready.then(sizeCup);
$('#cfl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;flt=b.dataset.f;$$('#cfl button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#cfl').dataset.v=flt==='feat'?1:0;$('#cscr').scrollTop=0;board()});
$('#cscr').addEventListener('scroll',()=>{const c=$('#cscr');c.classList.toggle('end',c.scrollTop+c.clientHeight>=c.scrollHeight-4)},{passive:true});""")

# ---------- onS cleanup ----------
rep("const fr=$('#fw').getBoundingClientRect(),ps=fr.top<innerHeight*.3&&fr.bottom>innerHeight*.6,jn=","const pq=$('#pb').getBoundingClientRect(),pw=pq.top<innerHeight*.9&&pq.bottom>innerHeight*.1,jn=")
rep('&&!jn&&!ps&&','&&!jn&&!pw&&')
rep(';window.ferris&&ferris()','')

# ---------- ABOUT tighten ----------
s=s.replace('<i class="tk" id="t1" aria-hidden="true"><u></u></i>','').replace('<i class="tk" id="t2" aria-hidden="true"><u></u></i>','')
rep("const L=[[$('#sp1'),g,$('#t1')],[$('#sp2'),s2,$('#t2')]];","const L=[[$('#sp1'),g],[$('#sp2'),s2]];")
rep("L.forEach(([el,fn,tk],k)=>","L.forEach(([el,fn],k)=>")
rep("fn(v);tk.style.setProperty('--v',v+'%')})","fn(v)})")

# ---------- HERO JS ----------
HJS=r'''(function(){const h=$('#hero'),hb=$('#hb'),L=$$('.ln',h),AC=['255,46,147','255,138,31','16,181,176'];
let x=.5,y=.6,tx=.5,ty=.6,idx=0,manual=0,vis=true;
L.forEach((l,i)=>l.style.setProperty('--ac','rgb('+AC[i]+')'));
const pos=i=>{const hr=h.getBoundingClientRect(),r=L[i].getBoundingClientRect();return[(r.left+r.width*(i===1?.62:.38)-hr.left)/hr.width,((r.top+r.height/2-hr.top)/hr.height)*.62+.2]};
function light(i){idx=i;L.forEach((l,k)=>l.classList.toggle('on',k===i));hb.style.setProperty('--acr',AC[i])}
light(0);
if(RM){L.forEach(l=>l.classList.add('on'));const p=pos(0);hb.style.setProperty('--x',(p[0]*100)+'%');hb.style.setProperty('--y',(p[1]*100)+'%');return}
setInterval(()=>{if(vis&&performance.now()>manual)light((idx+1)%3)},2800);
(function f(){if(vis){if(performance.now()>manual)[tx,ty]=pos(idx);x+=(tx-x)*.06;y+=(ty-y)*.06;hb.style.setProperty('--x',(x*100).toFixed(2)+'%');hb.style.setProperty('--y',(y*100).toFixed(2)+'%')}requestAnimationFrame(f)})();
const mv=e=>{if(e.target.closest('a,button'))return;const r=h.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;manual=performance.now()+3500;let b=0,bd=1e9;L.forEach((l,i)=>{const q=l.getBoundingClientRect(),d=Math.abs(e.clientY-(q.top+q.height/2));if(d<bd){bd=d;b=i}});if(b!==idx)light(b)};
h.addEventListener('pointermove',mv);h.addEventListener('pointerdown',mv);
new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(h);
})();
'''
rep("const hdr=$('#hdr')",HJS+"const hdr=$('#hdr')")

# ---------- CSS ----------
CSS=r'''
/* v14 */
.hero{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;padding:76px 0 82px;color:var(--sand);background:var(--ink);overflow:clip;clip-path:polygon(0 0,100% 0,100% calc(100% - 56px),0 100%);z-index:6;touch-action:pan-y}
.hb{position:absolute;inset:0;z-index:0;--x:50%;--y:60%;--r:clamp(210px,66vw,520px);--acr:255,46,147}
.hb i{position:absolute;inset:0;background:var(--p-hero) center 35%/cover}
.hb .l0{filter:grayscale(.9) brightness(.46) contrast(1.15)}
.hb .l1{filter:saturate(1.15);-webkit-mask-image:radial-gradient(circle var(--r) at var(--x) var(--y),#000 0,#000 30%,transparent 100%);mask-image:radial-gradient(circle var(--r) at var(--x) var(--y),#000 0,#000 30%,transparent 100%)}
.hb .l2{background:radial-gradient(circle calc(var(--r)*1.1) at var(--x) var(--y),rgba(var(--acr),.42),transparent 70%);mix-blend-mode:screen}
.hb .l3{background:linear-gradient(180deg,rgba(26,20,16,.7),transparent 24%,transparent 44%,rgba(26,20,16,.82))}
.hero>:not(.hb){position:relative;z-index:2}
.hero .nx{margin:0 var(--pad);background:rgba(244,237,226,.95);color:var(--ink)}.hero .nx .nm .mono,.hero .nx .cd span{color:var(--mut)}.hero .nx .cd b{color:#C93F0A}.hero .nx .nth::after{box-shadow:0 0 0 3px var(--sand)}
.trl{display:block;margin:0 var(--pad);container-type:inline-size}
.ln{display:block;font:700 calc(100cqw/var(--k))/.9 var(--dsp);letter-spacing:-.06em;color:rgba(255,255,255,.5);white-space:nowrap;transition:color .6s var(--e);text-shadow:0 2px 26px rgba(26,20,16,.4)}.ln i{font-style:normal;transition:color .6s}
.ln:nth-child(1){--k:4.9}.ln:nth-child(2){--k:5.15;text-align:right}.ln:nth-child(3){--k:5.4}
.ln.on{color:#fff}.ln.on i{color:var(--ac)}
.hero .bt{margin:20px 0 0;max-width:440px}
@media(prefers-reduced-motion:reduce){.ln{color:#fff}.ln i{color:var(--ac)}}
/* oblique sections */
.cal{margin-top:-56px;padding-top:calc(56px + 22px);z-index:1}
.bandw{margin-top:-6px}
.arc{z-index:4;clip-path:polygon(0 0,100% 0,100% calc(100% - 54px),50% 100%,0 calc(100% - 54px));padding-bottom:calc(54px + 26px)}
.pst{margin-top:-54px;padding-top:calc(54px + 22px);padding-bottom:calc(64px + 24px);z-index:3;clip-path:polygon(0 0,100% 0,100% 100%,0 calc(100% - 64px));overflow:visible;background:var(--ink);color:var(--sand)}
.ab{margin-top:-64px;padding-top:calc(64px + 18px);padding-bottom:10px;z-index:2}
.faq{z-index:2}
.join{margin-top:-58px;padding-top:calc(58px + 30px);clip-path:polygon(0 58px,62% 0,100% 50px,100% 100%,0 100%);z-index:5}
.sh2{margin-bottom:16px}
/* coming up block */
.cup{border:1.5px solid var(--line);border-radius:28px;padding:10px 10px 0;background:transparent;max-width:760px}
.cfl{position:relative;display:inline-flex;margin:0 0 10px;padding:4px;border-radius:99px;box-shadow:inset 0 0 0 1.5px var(--line)}
.cfl button{position:relative;z-index:1;width:112px;min-height:44px;border-radius:99px;font-weight:700;transition:color .3s}.cfl button[aria-pressed=true]{color:var(--sand)}
.cfl .bb{position:absolute;z-index:0;left:4px;top:4px;bottom:4px;width:112px;border-radius:99px;background:var(--ink);transition:transform .45s var(--e)}.cfl[data-v="1"] .bb{transform:translateX(112px)}
.cscr{height:var(--ch,430px);overflow-y:auto;scrollbar-width:none;margin-inline:-2px;padding-inline:2px;padding-bottom:10px;-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 34px),transparent);mask-image:linear-gradient(180deg,#000 calc(100% - 34px),transparent)}.cscr::-webkit-scrollbar{display:none}.cscr.end{-webkit-mask-image:none;mask-image:none}
.rowb.ft{box-shadow:0 0 0 2px var(--org)}
/* past events */
.pb{--bh:600px;position:relative;height:min(80svh,700px);min-height:540px;margin-top:14px;border:1.5px solid rgba(244,237,226,.3);border-radius:28px;overflow:hidden;background:transparent}
.rail{position:absolute;left:21px;top:24px;bottom:24px;width:2px;z-index:3}
.rail .rl{position:absolute;inset:0;background:rgba(244,237,226,.22);border-radius:1px}.rail .rl u{position:absolute;left:0;top:0;width:100%;height:0;background:var(--org);display:block;border-radius:1px}
.rail .nd{position:absolute;left:-6px;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:var(--ink);box-shadow:inset 0 0 0 2px rgba(244,237,226,.5);transition:background .3s,box-shadow .3s}.rail .nd.on{background:var(--org);box-shadow:none}
.rail .cab{position:absolute;left:-10px;width:22px;height:17px;margin-top:-8px;border-radius:5px;background:var(--org);box-shadow:0 0 0 3px var(--ink);transition:background .4s}
.ps2{height:100%;overflow-y:auto;scrollbar-width:none;padding-left:48px}.ps2::-webkit-scrollbar{display:none}
.pg2{height:calc(var(--bh)*1.9)}
.stg2{position:sticky;top:0;height:var(--bh);padding:18px 16px 16px 0;display:flex;flex-direction:column;overflow:hidden}
.stg2 .kk{color:var(--ac)}.stg2 h3{margin-top:8px;font:700 clamp(32px,9.6vw,54px)/.95 var(--dsp);letter-spacing:-.045em}.stg2 p.mono{margin-top:6px;color:#C9B9A8}.stg2 p.mono+p.mono{margin-top:2px}
.dt{margin-top:16px;opacity:var(--d,0);transform:translateY(calc((1 - var(--d,0))*20px))}
.cnt{display:flex;gap:26px}.cnt b{display:block;font:700 clamp(34px,10vw,52px)/.95 'Unbounded',var(--dsp);letter-spacing:-.05em;color:var(--ac)}.cnt .mono{display:block;margin-top:5px;color:#C9B9A8}
.prg{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:6px;margin-top:16px;align-items:end}
.dy{display:flex;flex-direction:column;gap:6px;align-items:stretch;text-align:center}.dy .mono{color:#C9B9A8}
.stk{display:flex;flex-direction:column-reverse;gap:3px;height:42px;justify-content:flex-start}.stk i{display:block;height:11px;border-radius:3px;background:var(--ac);transform:scaleY(var(--v,0));opacity:var(--v,0);transform-origin:bottom}
.gp{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:10px;margin-top:18px;flex:1;min-height:0}.sl{border-radius:14px;box-shadow:inset 0 0 0 1.5px rgba(244,237,226,.18);min-height:0;min-width:0}.stg2{position:sticky}.stg2::after{content:attr(data-n);position:absolute;right:14px;top:4px;font:700 110px/1 'Unbounded',var(--dsp);color:transparent;-webkit-text-stroke:1.5px rgba(244,237,226,.14);pointer-events:none}
.stg2 .ph{width:100%;height:100%;border-radius:14px;background:var(--ink2) center/cover;opacity:var(--q,0);transform:translateY(calc((1 - var(--q,0))*30px)) scale(calc(.82 + .18*var(--q,0))) rotate(calc((1 - var(--q,0))*-3deg))}
@media(min-width:900px){.stg2{padding-right:30px}.gp{grid-template-columns:repeat(4,1fr);grid-template-rows:1fr}.pb{min-height:560px}}
@media(prefers-reduced-motion:reduce){.pb{height:auto}.ps2{height:auto;overflow:visible}.pg2{height:auto}.stg2{position:static;height:auto}.rail{display:none}.dt,.stg2 .ph,.stk i{opacity:1;transform:none}.cnt b{}}
/* about tighten */
.abl{margin-top:20px;gap:18px}.sv{margin-top:8px}.bars{height:44px}.fin .ecg{margin-top:6px}.stm{margin-top:6px!important}
</style>'''
rep('</style>',CSS)
open('src14.html','w').write(s)
open('index14.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
print(len(s))
