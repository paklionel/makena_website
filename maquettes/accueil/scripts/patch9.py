s=open('src8.html').read()
def rep(a,b):
    global s
    assert a in s,a[:60]
    s=s.replace(a,b,1)
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]
rep('family=Fraunces:ital','family=Unbounded:wght@600;700&family=Fraunces:ital')
rep('.btn.r{background:var(--rib);color:var(--ink)}','.btn.r{background:var(--org);color:var(--ink)}')
rep('.sb .btn{min-height:48px;padding:0 24px;background:var(--rib);color:var(--ink)}','.sb .btn{min-height:48px;padding:0 24px;background:var(--org);color:var(--ink)}')
rep('margin-left:-9px;border:3px solid var(--sand);background:var(--rib)}','margin-left:-9px;border:3px solid var(--sand);background:var(--ink)}')
# HERO css
cut('/* hero */','/* calendar */','''/* hero */
.hero{position:relative;padding:92px 0 24px;overflow:clip;background:var(--sand)}
.nx{display:flex;align-items:center;gap:10px;width:fit-content;margin:0 var(--pad) 14px;padding:9px 16px;border-radius:99px;background:var(--ink);color:var(--sand);text-decoration:none;min-height:44px}.nx b{color:var(--org)}.nx::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--pink);animation:pu 1.6s infinite}@keyframes pu{50%{transform:scale(1.8);opacity:.35}}
.tri{display:block;max-width:1500px;margin-inline:auto}
.tb{display:block;position:relative;height:clamp(140px,21svh,260px);margin-bottom:-12px;container-type:inline-size;overflow:hidden;color:#fff;clip-path:polygon(0 7%,100% 0,100% 93%,0 100%)}
.tb:nth-child(even){clip-path:polygon(0 0,100% 7%,100% 100%,0 93%)}
.tb .bi{position:absolute;inset:-8% -9%;background:var(--bgi) center/cover;will-change:transform}
.tb::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,var(--tc),transparent 78%),linear-gradient(180deg,transparent 40%,rgba(26,20,16,.5))}
.tb .tx{position:absolute;z-index:2;left:var(--pad);right:var(--pad);bottom:20px;font:700 calc((100cqw - 2 * var(--pad))/var(--k))/.85 var(--dsp);letter-spacing:-.06em;white-space:nowrap}
.tb:nth-child(even) .tx{text-align:right}
.t1{--bgi:var(--p-hero);--tc:rgba(255,46,147,.62);--k:4.9}.t2{--bgi:var(--p-orange);--tc:rgba(255,138,31,.7);--k:5.15}.t3{--bgi:var(--p-boat);--tc:rgba(16,181,176,.66);--k:5.4}
.tb .tx i{font-style:italic;font-family:var(--ser);font-weight:400;letter-spacing:-.04em}
.hero .sub{margin:22px var(--pad) 0;max-width:36ch;font-size:17px;color:var(--mut)}
.hero .bt{display:flex;gap:10px;flex-wrap:wrap;margin:18px var(--pad) 0;max-width:440px}.hero .bt .btn{flex:1 1 150px}
''')
cut('<div class="hero" id="hero">','<section id="cal">','''<div class="hero" id="hero">
 <a class="nx mono" href="#cal">Next · Afriskii · Feb 4–7 · <b id="dd"></b></a>
 <h1 class="tri" aria-label="One life. Good vibe. Party hard."><span class="tb t1" aria-hidden="true"><span class="bi"></span><span class="tx">One <i>life.</i></span></span><span class="tb t2" aria-hidden="true"><span class="bi"></span><span class="tx">Good <i>vibe.</i></span></span><span class="tb t3" aria-hidden="true"><span class="bi"></span><span class="tx">Party <i>hard.</i></span></span></h1>
 <p class="sub">Afrobeats &amp; Caribbean events · Group travel · Festival experiences</p>
 <div class="bt"><a class="btn" href="#cal">See what's on →</a><button class="btn o" data-reserve>Reserve</button></div></div>

''')
# CALENDAR css
cut('.yr{display:grid','.list{max-width:900px}}','''.bd2{background:var(--ink);color:var(--sand);border-radius:24px;padding:14px 14px 4px;position:relative;z-index:3;max-width:760px}
.bh{display:flex;justify-content:space-between;align-items:center;font:500 11px var(--mono);letter-spacing:.14em;color:#C9B9A8;padding:4px 2px 12px;text-transform:uppercase}.bh span:first-child::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--teal);margin-right:8px;animation:pu 1.6s infinite}
.bk2{display:block;width:100%;text-align:left;padding:14px 2px 12px;border-top:1px solid var(--lineL);color:var(--sand);min-height:44px}
.bk2 .tp{display:flex;justify-content:space-between;align-items:center;gap:10px;font:500 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:#C9B9A8}.bk2 .tp b{color:var(--sand);font-weight:500}
.st2{display:inline-flex;align-items:center;gap:7px}.st2::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--teal)}.st2.soon::before{background:var(--org)}
.tiles{display:flex;flex-wrap:wrap;gap:3px 14px;margin-top:10px}.wdg{display:inline-flex;gap:3px}
.tl{width:clamp(20px,6vw,30px);height:clamp(32px,9.4vw,46px);border-radius:5px;background:#33261D;display:grid;place-items:center;font:700 clamp(17px,5.2vw,26px) var(--mono);position:relative;overflow:hidden;color:var(--sand);box-shadow:inset 0 -2px 0 rgba(0,0,0,.3)}.tl::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.7)}.tl.fl{animation:fl .14s ease-out}@keyframes fl{from{transform:rotateX(80deg);opacity:.4}to{transform:none;opacity:1}}
.bk2 .ev2{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;font-size:14.5px;color:#D8CBBA}.bk2 .ev2::after{content:"+";width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--lineL);display:grid;place-items:center;font:500 18px var(--mono);flex:none;transition:transform .4s var(--e),background .3s}.bk2[aria-expanded=true] .ev2::after{transform:rotate(45deg);background:var(--org);color:var(--ink);box-shadow:none}
.dtl{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s var(--e)}.dtl.open{grid-template-rows:1fr}.dtl>div{overflow:hidden}.dtl p{color:#D8CBBA;font-size:15px;padding:2px 2px 14px;max-width:46ch}.dtl .btn{margin:0 2px 16px;min-height:48px}
''')
cut('<h2 class="d h2 rv" style="margin:clamp(48px,9vw,90px) 0 22px">Coming','<div class="list" id="list"></div>','''<h2 class="d h2 rv" style="margin:clamp(48px,9vw,90px) 0 22px">Coming <span class="gt it">up.</span></h2>
 <div class="bd2 rv"><div class="bh"><span>Departures 2027</span><span>Tap a row</span></div><div id="board"></div></div>''')
# calendar JS
cut("$('#list').innerHTML=EV.map","$$('.row2').forEach(r=>r.addEventListener('click',e=>e.preventDefault()));",'''const ALPH='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
$('#board').innerHTML=EV.map((t,i)=>{const soon=t[5]==='Coming soon';return `<div class="rowb"><button class="bk2" aria-expanded="false" aria-controls="dt${i}"><span class="tp"><b>${t[1]} ${t[0]}</b><span class="st2 ${soon?'soon':''}">${t[5]}</span></span><span class="tiles" aria-label="${t[3]}">${t[3].toUpperCase().split(' ').map(w=>`<span class="wdg" aria-hidden="true">${[...w].map(c=>`<span class="tl" data-c="${c}">${RMq?c:' '}</span>`).join('')}</span>`).join('')}</span><span class="ev2"><span>${t[4]}</span></span></button><div class="dtl" id="dt${i}"><div><p>${t[4]}. Dates ${t[0]} ${t[1]} 2027. Leave your email to hear first when tickets and rooms open.</p><button class="btn r">${soon?'Join the interest list':'Get notified'} →</button></div></div></div>`}).join('');
$('#board').addEventListener('click',e=>{const b=e.target.closest('.bk2');if(!b)return;const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);b.nextElementSibling.classList.toggle('open',o);setTimeout(ribB,520)});
function flipRow(row,k){$$('.tl',row).forEach((t,i)=>{const f=t.dataset.c;let n=0;const steps=5+(i%4);const tick=()=>{if(n++<steps){t.textContent=ALPH[Math.random()*26|0]}else{t.textContent=f;t.classList.remove('fl');void t.offsetWidth;t.classList.add('fl');return}t.classList.remove('fl');void t.offsetWidth;t.classList.add('fl');setTimeout(tick,60)};setTimeout(tick,i*45+k*60)})}
new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);if(!RM)flipRow(e.target,0)}),{threshold:.4}).observe;
$$('.rowb').forEach(r=>{if(RM)return;new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);flipRow(e.target,0)}),{threshold:.5}).observe(r)});
''')
rep("const mail=v=>","const RMq=matchMedia('(prefers-reduced-motion: reduce)').matches;const mail=v=>")
# MANIFESTO
cut('/* manifesto */','/* records */','''/* manifesto */
.man{height:360vh;padding:0;z-index:5}
.mpin{position:sticky;top:0;height:100svh;overflow:hidden;background:var(--ink)}
.ms{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:96px var(--pad) clamp(28px,6svh,60px);color:var(--ink);will-change:transform;transform-origin:50% 100%;border-radius:0}
.s1{background:var(--pink)}.s2{background:var(--org)}.s3{background:var(--teal)}
.ms .n{display:flex;justify-content:space-between}
.ms .wd{font:700 clamp(96px,32vw,330px)/.8 var(--dsp);letter-spacing:-.07em}.ms .wd span{display:block}.ms .wd span+span{font-family:var(--ser);font-style:italic;font-weight:400;letter-spacing:-.04em;margin-top:.02em}
.ms .bt3{display:flex;justify-content:space-between;align-items:flex-end;gap:16px}
.ms p{max-width:20ch;font-size:19px;line-height:1.35;font-weight:500}
.ms .pc{flex:none;width:clamp(120px,38vw,260px);aspect-ratio:4/5;border-radius:14px;background:var(--bgi) center/cover;transform:rotate(var(--r,5deg));box-shadow:0 20px 40px -20px rgba(26,20,16,.7)}
.s1 .pc{--bgi:var(--p-white);--r:5deg}.s2 .pc{--bgi:var(--p-wet);--r:-5deg}.s3 .pc{--bgi:var(--p-roof);--r:4deg}
.mnav{position:absolute;right:var(--pad);top:104px;z-index:5;display:flex;gap:6px}.mnav i{width:34px;height:4px;border-radius:2px;background:rgba(26,20,16,.3);transition:background .4s}.mnav i.on{background:var(--ink)}
''')
cut('<section class="man" id="man"','</section>\n','''<section class="man" id="man" aria-label="Our story"><div class="mpin">
 <article class="ms s1"><p class="n mono"><span>01 / 03</span><span>Makena</span></p><h2 class="wd"><span>One</span><span>life.</span></h2><div class="bt3"><p>Group trips and festival weekends, built to be remembered.</p><span class="pc" role="img" aria-label="Makena all-white party"></span></div></article>
 <article class="ms s2"><p class="n mono"><span>02 / 03</span><span>Makena</span></p><h2 class="wd"><span>Good</span><span>vibe.</span></h2><div class="bt3"><p>Music, culture and community. Afrobeats, Amapiano, Dancehall, Soca, R&amp;B.</p><span class="pc" role="img" aria-label="Makena pool party"></span></div></article>
 <article class="ms s3"><p class="n mono"><span>03 / 03</span><span>Makena</span></p><h2 class="wd"><span>Party</span><span>hard.</span></h2><div class="bt3"><p>Events across the United States and Europe, from pool parties to night events.</p><span class="pc" role="img" aria-label="Makena rooftop party"></span></div></article>
 <div class="mnav" aria-hidden="true"><i></i><i></i><i></i></div>
</div></section>
''')
cut("const man=$('#man')","/* thread */","""const man=$('#man'),ms=$$('.ms'),mn=$$('.mnav i');function mf(){const r=man.getBoundingClientRect(),p=clamp(-r.top/(r.height-innerHeight),0,1),t=RM?2:clamp((p-.08)/.84*2,0,2);ms.forEach((m,i)=>{if(i===0)return;const y=RM?0:clamp(1-(t-(i-1)),0,1);m.style.transform=`translate3d(0,${(y*100).toFixed(2)}%,0)`});ms.forEach((m,i)=>{if(i>=ms.length-1||RM)return;const k=clamp(t-i,0,1);m.style.transform=(i===0?'':m.style.transform)+` scale(${(1-.06*k).toFixed(3)})`;});mn.forEach((m,i)=>m.classList.toggle('on',i<=Math.round(t)))}
/* thread */""")
# numbers font
cut('.rc .lb{opacity:.85}','.c1{','.rc .lb{opacity:.85}.rc .num{display:block;font-family:\'Unbounded\',var(--dsp);font-style:normal;font-weight:700;font-size:clamp(34px,10.4vw,74px);line-height:1;letter-spacing:-.05em;margin:14px 0}\n.c1{')
rep('.arc .rc .mono{color:inherit}','.arc .rc .mono{color:inherit}')
# hero parallax JS
rep("if(!RM)$('#aim').style.transform=`translateY(${Math.min(y,innerHeight)*.18}px)`;","if(!RM)$$('.tb .bi').forEach((b,i)=>b.style.transform=`translate3d(${(i%2?-1:1)*Math.min(y,innerHeight)*.1}px,0,0)`);")
# FOOTER
cut('/* footer */','.sb{','''/* footer */
footer{background:var(--ink);color:var(--sand);padding:40px 0 24px;overflow:hidden;position:relative;z-index:4}
.f1{display:flex;align-items:center;justify-content:space-between;gap:14px}.f1 .logo{background-color:var(--sand)}
.f1 .tp2{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 18px;border-radius:99px;box-shadow:inset 0 0 0 1.5px var(--lineL);text-decoration:none;font-weight:700}
.fg{display:grid;gap:36px;margin-top:44px}
.fcta{font-size:clamp(46px,13.4vw,130px)}.fcta .it{display:block;font-size:1.04em}
.fbt{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.cc{border-radius:24px;background:var(--ink2);padding:20px 20px 16px}.cc .mono{color:var(--org)}
.cc .cm{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;min-height:64px;padding:0 6px 0 22px;border-radius:99px;background:var(--sand);color:var(--ink);text-decoration:none;font:700 clamp(22px,6.4vw,30px) var(--dsp);letter-spacing:-.04em}.cc .cm span{width:52px;height:52px;border-radius:50%;background:var(--ink);color:var(--sand);display:grid;place-items:center;font-size:22px}
.cc .ca{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;color:#C9B9A8;font-size:14px;overflow-wrap:anywhere}.cc .ca button{min-height:44px;padding:0 14px;border-radius:99px;box-shadow:inset 0 0 0 1.5px var(--lineL);font-weight:700;color:var(--sand);flex:none}
.fc{display:grid;grid-template-columns:1fr 1fr;gap:28px 16px;margin-top:24px}.fc h4{font:500 12px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--org);margin-bottom:6px}
.fc a{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:50px;border-top:1px solid var(--lineL);text-decoration:none;font:700 19px var(--dsp);letter-spacing:-.03em}.fc a::after{content:"↗";font:500 16px var(--mono);color:var(--teal)}@media(hover:hover){.fc a:hover{color:var(--org)}}
@media(min-width:900px){.fg{grid-template-columns:1.2fr 1fr;gap:70px;align-items:start}}
.fw{font:700 24vw/1 var(--dsp);letter-spacing:-.06em;text-align:center;margin-top:44px;user-select:none;padding:.02em 0 .08em;background:var(--p-hero) center 40%/cover;-webkit-background-clip:text;background-clip:text;color:transparent;filter:saturate(1.3) brightness(1.15)}
.fb{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:18px;padding-top:16px;border-top:1px solid var(--lineL);color:#C9B9A8;font-size:14px}.fb a{display:inline-flex;align-items:center;min-height:44px}
''')
cut('<footer id="foot">','</footer>','''<footer id="foot"><div class="wrap">
 <div class="f1"><a class="logo" href="#main" aria-label="Makena home"></a><a class="tp2" href="#main">Back to top ↑</a></div>
 <div class="fg"><div><h2 class="d fcta">See you on <span class="gt it">the dance floor.</span></h2>
  <div class="fbt"><button class="btn r" data-reserve>Reserve Afriskii →</button><a class="btn o" href="#cal">2027 calendar</a></div></div>
 <div><div class="cc"><p class="mono">Write to us</p><a class="cm" href="mailto:admin@makenaevents.com">Say hello<span aria-hidden="true">↗</span></a><p class="ca"><span id="em">admin@makenaevents.com</span><button id="cpy">Copy</button></p></div>
 <div class="fc"><div><h4>Explore</h4><a href="#cal">2027 calendar</a><a href="#man">Our story</a><a href="#arc">Archive</a><a href="#join">Newsletter</a></div><div><h4>Follow</h4><a href="#">Instagram</a><a href="#">Eventbrite</a><a href="#">WhatsApp</a></div></div></div></div>
 <div class="fw" aria-hidden="true">MAKENA</div>
 <div class="fb"><span>© Makena Entertainment · One Life, Good Vibe, Party Hard</span><span><a href="#">Privacy</a> · <a href="#">Terms</a> · <a href="#">Refunds</a></span></div>
</div></footer>''')
rep("onS();\n</script>","$('#cpy').onclick=async()=>{try{await navigator.clipboard.writeText($('#em').textContent)}catch(e){}$('#cpy').textContent='Copied';setTimeout(()=>$('#cpy').textContent='Copy',1600)};\nonS();\n</script>")
open('src9.html','w').write(s)
open('index9.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
