s=open('src6.html').read()
def rep(a,b,c=1):
    global s
    assert a in s,a[:50]
    s=s.replace(a,b,c)
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]
rep('<div class="in3" id="in3" aria-hidden="true"><i></i><i></i><i></i></div><div class="il" id="il" aria-hidden="true"><div></div></div>\n','')
cut('/* intro */\nsetTimeout','RM?0:1400);\n','document.body.classList.add("go");\n')
cut('<svg id="rib"','</svg>','<svg id="rib" aria-hidden="true"><defs><linearGradient id="rg" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x1="0" y1="0" x2="0" y2="1500"><stop offset="0" stop-color="#FF2E93"/><stop offset=".5" stop-color="#FF8A1F"/><stop offset="1" stop-color="#10B5B0"/></linearGradient></defs><path id="cp0" stroke="rgba(26,20,16,.2)" stroke-width="10"/><path id="cp" stroke="url(#rg)" stroke-width="6"/></svg>')
cut('/* intro */','/* ribbon */')
cut('.halo{','@keyframes hd{to{stroke-dashoffset:0}}')
rep('#head{position:absolute;left:0;top:0;width:58px;height:58px;margin:-29px 0 0 -29px;','#head{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;')
rep('box-shadow:0 0 0 3px var(--ink),0 14px 30px -8px rgba(26,20,16,.5)','box-shadow:0 0 0 2px var(--ink),0 8px 16px -6px rgba(26,20,16,.5)')
rep('#head::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:2px solid var(--pink);animation:pg 1.8s ease-out infinite}@keyframes pg{from{transform:scale(.8);opacity:1}to{transform:scale(1.5);opacity:0}}','')
rep('.nd{position:absolute;width:30px;height:30px;','.nd{position:absolute;width:24px;height:24px;')
rep('.st .nd{top:50%;margin-top:-15px;left:calc(100% + 14.5% - 15px)}.st.r .nd{left:auto;right:calc(100% + 14.5% - 15px)}','.st .nd{top:50%;margin-top:-12px;left:calc(100% + 14.5% - 12px)}.st.r .nd{left:auto;right:calc(100% + 14.5% - 12px)}')
rep('.nd.on{background:var(--rib);transform:scale(1.35);box-shadow:inset 0 0 0 3px var(--ink),0 0 0 6px rgba(255,46,147,.18)}','.nd.on{background:var(--rib);transform:scale(1.25);box-shadow:inset 0 0 0 2.5px var(--ink)}')
cut('/* hero */','/* bands */','''/* hero */
.hero{position:relative;overflow-x:clip;padding:84px var(--pad) 20px;max-width:1320px;margin-inline:auto;isolation:isolate}
.glow{position:absolute;left:50%;top:0;width:130vw;max-width:1000px;aspect-ratio:1;transform:translateX(-50%);z-index:-1;background:radial-gradient(circle,rgba(255,138,31,.22),rgba(255,46,147,.1) 40%,transparent 66%)}
.pic{position:relative;width:100%;height:min(47svh,440px);border-radius:28px;overflow:hidden;z-index:3}
.pic .im{position:absolute;inset:-8% 0;background:var(--p-hero) center/cover;will-change:transform}.pic::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(26,20,16,.08),transparent 35%,rgba(26,20,16,.6))}
.pic .l1{position:absolute;left:20px;bottom:14px;z-index:2;color:#fff;font-size:clamp(46px,14vw,86px);line-height:1}
.chip{position:absolute;top:16px;left:16px;z-index:2;padding:7px 14px;border-radius:99px;background:rgba(244,237,226,.94);color:var(--ink);white-space:nowrap}.chip b{color:#C93F0A}
.ht{position:relative;z-index:4}
.hero h1{margin-top:16px;font-size:clamp(46px,13.4vw,128px)}
.hero .sub{max-width:34ch;color:var(--mut);font-size:17px;margin-top:12px}
.hero .bt{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;max-width:440px}.hero .bt .btn{flex:1 1 150px}
@media(min-width:900px){.hero{display:grid;grid-template-columns:1.1fr 1fr;gap:56px;align-items:center;min-height:100svh;padding-top:96px}.pic{height:min(74svh,640px)}.hero h1{margin-top:0}}
''')
rep('section{position:relative;padding-block:clamp(80px,13vw,150px)}','section{position:relative;padding-block:clamp(52px,9vw,110px)}')
rep('margin-bottom:46px}','margin-bottom:30px}')
rep('.stops{display:flex;flex-direction:column;gap:30px}','.stops{display:flex;flex-direction:column;gap:20px}')
rep('z-index:4;margin-top:20px}.band','z-index:4;margin-top:6px}.band')
cut('<div class="hero" id="hero">','<div class="bands"','''<div class="hero" id="hero"><div class="glow"></div>
 <div class="pic" id="arch"><div class="im" id="aim"></div><span class="chip mono">Afriskii <b id="dd"></b></span><p class="l1 it" aria-hidden="true">One life,</p></div>
 <div class="ht"><h1 class="d" aria-label="One life, good vibe, party hard."><span class="gt it" style="font-size:1.06em" aria-hidden="true">Good vibe,</span><br><span aria-hidden="true">Party hard.</span></h1>
 <p class="sub">Afrobeats &amp; Caribbean events, group travel and festival experiences.</p>
 <div class="bt"><a class="btn" href="#cal">See what's on →</a><a class="btn o" href="#ski">Group trips</a></div></div>
</div>
<div class="bands"''')
cut('.stats{','.reels{','''.arc{overflow-x:clip}
.stack{margin-top:30px;position:relative;z-index:3}
.sk{position:sticky;top:calc(80px + var(--i)*14px);border-radius:28px;padding:18px 20px 20px;min-height:300px;margin-bottom:16px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;transform:rotate(var(--r));box-shadow:0 -12px 30px -18px rgba(26,20,16,.5)}
.sk .lb{display:flex;justify-content:space-between;color:inherit;opacity:.8}
.sk .num{display:block;font-family:var(--ser);font-style:italic;font-weight:400;font-size:clamp(120px,40vw,230px);line-height:.8;letter-spacing:-.06em;margin:6px 0 10px}
.c1{background:var(--pink);color:var(--ink)}.c2{background:var(--org);color:var(--ink)}.c3{background:var(--sand);color:var(--ink)}.c4{background:var(--ink);color:var(--sand)}
.dots{display:grid;grid-template-columns:repeat(24,1fr);gap:4px}.dots i{aspect-ratio:1;border-radius:50%;background:rgba(26,20,16,.2);transition:background .3s,transform .4s var(--e)}.dots i.on{background:var(--ink);transform:scale(1.1)}
.eq{display:flex;gap:4px;align-items:flex-end;height:70px}.eq i{flex:1;background:var(--ink);border-radius:3px;height:var(--h);animation:eq 1.1s ease-in-out infinite alternate;animation-delay:var(--d)}@keyframes eq{to{height:calc(var(--h)*.25)}}
.route{position:relative;display:flex;justify-content:space-between;padding-top:24px;font:700 17px/1 var(--dsp);letter-spacing:-.03em}.route::before{content:"";position:absolute;left:5px;right:5px;top:6px;border-top:2px dashed rgba(26,20,16,.45)}.route span{position:relative}.route span::before{content:"";position:absolute;left:0;top:-24px;width:12px;height:12px;border-radius:50%;background:var(--ink);transform:scale(0);transition:transform .5s var(--e);transition-delay:var(--d)}.route.on span::before{transform:scale(1)}
.trl{display:grid;font:700 clamp(22px,6.4vw,32px)/1 var(--dsp);letter-spacing:-.04em}.trl div{display:flex;justify-content:space-between;border-top:1px solid rgba(244,237,226,.3);padding:11px 0}.trl span{font:500 12px var(--mono);letter-spacing:.1em;color:var(--org);padding-top:6px}
.reels{''')
rep('.reels{margin-top:64px;','.reels{margin-top:44px;')
rep('.ph{flex:none;width:clamp(110px,30vw,190px);aspect-ratio:3/4;border-radius:999px 999px 18px 18px;','.ph{flex:none;width:clamp(120px,34vw,210px);aspect-ratio:4/5;border-radius:16px;')
rep(';box-shadow:0 0 0 3px rgba(244,237,226,.9)}.reel:nth-child(2) .ph{border-radius:18px 18px 999px 999px;aspect-ratio:1/1.15}','}.reel:nth-child(2) .ph{aspect-ratio:1/1}')
rep('.past{margin-top:60px;','.past{margin-top:44px;')
cut('<div class="stats" id="stats">','</div></div>\n','''<div class="stack" id="stack">
 <article class="sk c1" style="--i:0;--r:-1deg"><p class="lb mono"><span>01 · Guests</span><span>and counting</span></p><b class="num" data-n="10" data-s="K+">0</b><div class="dots" id="dots"></div></article>
 <article class="sk c2" style="--i:1;--r:1deg"><p class="lb mono"><span>02 · Events</span><span>on repeat</span></p><b class="num" data-n="20" data-s="+">0</b><div class="eq" id="eq"></div></article>
 <article class="sk c3" style="--i:2;--r:-.8deg"><p class="lb mono"><span>03 · Destinations</span><span>so far</span></p><b class="num" data-n="5" data-s="+">0</b><div class="route" id="route"><span style="--d:.1s">D.C.</span><span style="--d:.3s">Portimão</span><span style="--d:.5s">Paris</span><span style="--d:.7s">London</span><span style="--d:.9s">Berlin</span></div></article>
 <article class="sk c4" style="--i:3;--r:.8deg"><p class="lb mono"><span>04 · Group trips</span><span>and more</span></p><b class="num" data-n="3" data-s="+">0</b><div class="trl"><div>Pennsylvania<span>Ski</span></div><div>Jamaica<span>Sun</span></div><div>Portugal<span>Festival</span></div></div></article>
</div></div>
''')
cut("new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);$$('b',e.target)","observe($('#stats'));",'''$('#dots').innerHTML='<i></i>'.repeat(72);$('#eq').innerHTML=Array.from({length:24},(_,i)=>`<i style="--h:${20+Math.round(Math.random()*50)}px;--d:${(i*.07).toFixed(2)}s"></i>`).join('');
const so=new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);const k=e.target,b=$('.num',k),n=+b.dataset.n,s=b.dataset.s;$$('.dots i',k).forEach((d,i)=>setTimeout(()=>d.classList.add('on'),RM?0:i*22));const r=$('.route',k);r&&r.classList.add('on');if(RM){b.textContent=n+s;return}let t0;const st=t=>{t0??=t;const p=Math.min(1,(t-t0)/1400);b.textContent=Math.round(n*(1-Math.pow(1-p,3)))+(p>.98?s:'');if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)}),{threshold:.5});$$('.sk').forEach(k=>so.observe(k));''')
# ribbon JS
cut("const S=[$('#s0')","const HO=[12,24,36],BASE=[-12,0,12],PH=[0,2.094,4.188];","const cp=$('#cp'),cp0=$('#cp0'),head=$('#head');let SM=[],L=0,sy=0,eased=0,rW=0;\n")
cut("const a=$('#arch').getBoundingClientRect(),ar=a.right","const sx=ar+24,P=[[sx,yB]];","const a=$('#arch').getBoundingClientRect(),yB=a.bottom+scrollY,sx=a.right-26,P=[[sx,yB-4]];")
cut(" cp.setAttribute('d',d);L=cp.getTotalLength();"," sy=P[0][1];"," cp.setAttribute('d',d);cp0.setAttribute('d',d);L=cp.getTotalLength();$('#rg').setAttribute('y2',1500);const step=12,n=Math.ceil(L/step);SM=[];for(let j=0;j<=n;j++){const s=Math.min(L,j*step),p=cp.getPointAtLength(s);SM.push({s,x:p.x,y:p.y,nx:0,ny:1})}\n sy=P[0][1];")
rep("eased+=(p-eased)*(f||RM?1:.16);const e=eased;S.forEach((el,i)=>{el.style.strokeDasharray=`${Math.max(0,e-i*16)} ${L*2}`});","eased+=(p-eased)*(f||RM?1:.16);const e=eased;cp.style.strokeDasharray=`${e} ${L*2}`;cp0.style.strokeDasharray=`${e} ${L*2}`;")
rep("translate3d(${m.x}px,${m.y}px,0) rotate(${(Math.atan2(m.ny,m.nx)*57.3+90).toFixed(0)}deg)","translate3d(${m.x}px,${m.y}px,0)")
rep("for(let i=0;i<2;i++)PR.push","for(let i=0;i<1;i++)PR.push")
open('src7.html','w').write(s)
open('index7.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
