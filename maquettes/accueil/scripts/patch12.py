import re
s=open('src11.html').read()
def rep(a,b):
    global s
    assert a in s,a[:80]
    s=s.replace(a,b,1)
def rx(p,new,fl=re.S):
    global s
    s2,n=re.subn(p,lambda m:new,s,count=1,flags=fl);assert n,p[:60];s=s2
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]

rep('<title>MAKENA — Home concept v8</title>','<title>MAKENA — Accueil v12</title>')
rx(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Maquette mobile de l\'accueil MAKENA v12 : barre Next live, trois piliers, billets à déchirer, calendrier, chiffres clés animés, paquet de photos, manifeste.">')

# ---------- CSS ----------
rx(r'\n\.nx\{.*?\n(?=\.tri\{)','\n')
rx(r'\n\.mos\{[^\n]*','')
rx(r'\n\.past\{[^\n]*','')
rep('height:clamp(140px,21svh,260px)','height:clamp(124px,17.5svh,230px)')
rx(r'\.dots\{[^\n]*\n','')
rx(r'\.stm\{[^\n]*\n','')
CSS=r'''
/* v12 — next bar */
.nx{display:flex;align-items:center;gap:12px;margin:0 var(--pad) 16px;max-width:520px;padding:8px 14px 8px 8px;border-radius:24px;background:var(--ink);color:var(--sand);text-decoration:none;min-height:64px}
.nx .nth{flex:none;position:relative;width:48px;height:48px;border-radius:16px;background:var(--p-ski) center/cover}
.nx .nth::after{content:"";position:absolute;right:-3px;top:-3px;width:12px;height:12px;border-radius:50%;background:var(--pink);box-shadow:0 0 0 3px var(--ink);animation:pu 1.6s infinite}
@keyframes pu{50%{transform:scale(1.5);opacity:.5}}
.nx .nm{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.nx .nm b{font:700 24px/1 var(--dsp);letter-spacing:-.04em}.nx .nm .mono{color:#C9B9A8}
.cd{display:flex;gap:2px}.cd span{display:flex;flex-direction:column;align-items:center;min-width:29px;font:500 12px/1 var(--mono);color:#C9B9A8;letter-spacing:.04em}.cd b{font:500 19px/1.1 var(--mono);color:var(--org);font-variant-numeric:tabular-nums;letter-spacing:0}
/* pillars */
.pil{list-style:none;padding:0;margin:20px var(--pad) 0;max-width:520px}.pil li{border-top:1.5px solid var(--line)}.pil li:last-child{border-bottom:1.5px solid var(--line)}
.pil a{display:flex;align-items:center;gap:14px;min-height:68px;padding:8px 0;text-decoration:none}
.pil .gl{flex:none;width:52px;height:52px;border-radius:16px;display:grid;place-items:center;color:var(--ink);overflow:hidden}.g1{background:var(--pink)}.g2{background:var(--teal)}.g3{background:var(--org)}
.pil .gl svg{width:36px;height:36px;overflow:visible}
.pil b{flex:1;font:700 clamp(21px,6.2vw,28px)/1.05 var(--dsp);letter-spacing:-.04em}.pil .ar{font:500 18px var(--mono);transition:transform .35s var(--e)}
@media(hover:hover) and (pointer:fine){.pil a:hover .ar{transform:translateX(5px)}}
.ring{transform-box:fill-box;transform-origin:center;animation:rg 2s ease-out infinite}.ring.b{animation-delay:1s}@keyframes rg{0%{transform:scale(.8);opacity:1}100%{transform:scale(2.6);opacity:0}}
.mer{transform-box:fill-box;transform-origin:center;animation:mr 3.6s ease-in-out infinite alternate}.mer.b{animation-delay:-1.8s}@keyframes mr{from{transform:scaleX(1)}to{transform:scaleX(.06)}}
.rays{transform-origin:17px 17px;animation:rot 10s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}
.sun{transform-box:fill-box;transform-origin:center;animation:sn 2s ease-in-out infinite alternate}@keyframes sn{to{transform:scale(1.25)}}
/* key figures */
.rc .viz,.rc .eq{margin-top:auto}.viz{position:relative;height:40px;width:100%;display:flex;align-items:flex-end}
.crowd{gap:3px;padding-top:12px}.crowd i{flex:1;max-width:15px;height:15px;border-radius:99px 99px 4px 4px;background:var(--ink);position:relative;animation:wv 1.6s ease-in-out infinite;animation-delay:calc(var(--i)*-.13s)}
.crowd i::before{content:"";position:absolute;left:50%;top:-9px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--ink)}
@keyframes wv{0%,100%{transform:translateY(0)}30%{transform:translateY(-13px)}60%{transform:translateY(0)}}
.pins{border-radius:8px;background:radial-gradient(circle,rgba(26,20,16,.3) 1.1px,transparent 1.6px) 0 0/9px 9px}
.pin{position:absolute;width:16px;height:36px;margin-left:-8px}.pin u{position:absolute;left:1px;bottom:8px;width:14px;height:14px;border-radius:50% 50% 50% 0;rotate:-45deg;background:var(--c);opacity:0;animation:pd 4.8s infinite;animation-delay:calc(var(--i)*.35s)}
.pin u::before{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--sand)}
.pin s{position:absolute;left:-5px;right:-5px;bottom:2px;height:8px;border-radius:50%;border:1.5px solid var(--c);opacity:0;animation:rp 4.8s infinite;animation-delay:calc(var(--i)*.35s)}
@keyframes pd{0%{transform:translateY(-30px);opacity:0}7%{opacity:1}13%{transform:translateY(0)}16%{transform:translateY(-6px)}19%{transform:translateY(0)}86%{opacity:1}100%{opacity:0;transform:translateY(0)}}
@keyframes rp{0%,12%{transform:scale(.3);opacity:0}14%{opacity:1}36%{transform:scale(1.5);opacity:0}100%{opacity:0}}
.flt svg{display:block;width:100%;height:40px}
.rc .cl2,.rc .tl2{margin-top:2px}
/* archive */
.arch{margin-top:30px;display:grid;gap:22px}@media(min-width:900px){.arch{grid-template-columns:minmax(0,430px) 1fr;gap:70px;align-items:center}}
.deck{position:relative;height:min(112vw,468px);margin:0 auto;max-width:430px;outline-offset:6px}
.dc{position:absolute;left:50%;top:0;width:min(74vw,310px);height:min(98vw,406px);margin-left:calc(min(74vw,310px)/-2);border-radius:22px;overflow:hidden;background:var(--ink) center/cover;color:#fff;transition:transform .7s var(--e),opacity .5s;cursor:grab;will-change:transform;box-shadow:0 26px 50px -26px rgba(0,0,0,.5);touch-action:pan-y;user-select:none;-webkit-user-select:none}
.dc::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 52%,rgba(26,20,16,.82))}
.dc .cap{position:absolute;z-index:2;left:18px;right:18px;bottom:16px;display:flex;flex-direction:column;gap:5px}.dc .cap b{font:700 clamp(26px,7.6vw,34px)/.98 var(--dsp);letter-spacing:-.04em}.dc .cap .mono{color:#E8F7F7}
.seg{display:flex;gap:4px;max-width:430px;margin:0 auto;width:100%}.sgb{flex:1;min-height:44px;display:flex;align-items:center}.sgb i{display:block;width:100%;height:4px;border-radius:2px;background:rgba(244,237,226,.28);position:relative;overflow:hidden}.sgb i::after{content:"";position:absolute;inset:0;background:var(--org);transform:scaleX(0);transform-origin:left}.sgb.on i::after{animation:sf 3.6s linear forwards}@keyframes sf{to{transform:scaleX(1)}}
.pe{display:grid;position:relative;z-index:3}
.pr{display:grid;grid-template-columns:64px 1fr 22px;align-items:center;gap:14px;text-align:left;min-height:84px;padding:10px 0;border-top:1px solid rgba(244,237,226,.35);width:100%}.pr:last-child{border-bottom:1px solid rgba(244,237,226,.35)}
.pr .pt{width:64px;height:64px;border-radius:16px;background:var(--ink) center/cover;transition:transform .5s var(--e),box-shadow .3s}
.pr .pn{display:flex;flex-direction:column;gap:4px;min-width:0}.pr .pn b{font:700 clamp(23px,6.6vw,32px)/1.02 var(--dsp);letter-spacing:-.04em;transition:color .3s}.pr .mono{color:#CDEFEF}
.pr .pk{width:14px;height:14px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(244,237,226,.55);transition:background .3s,box-shadow .3s}
.pr[aria-pressed=true] .pn b{color:var(--org)}.pr[aria-pressed=true] .pt{transform:scale(1.07) rotate(-3deg);box-shadow:0 0 0 3px var(--org)}.pr[aria-pressed=true] .pk{background:var(--org);box-shadow:none;animation:pu 1.6s infinite}
/* manifesto */
.stm{font:700 clamp(40px,11.4vw,112px)/1 var(--dsp);letter-spacing:-.05em;max-width:14ch}.stm .w{opacity:.16;transition:opacity .3s}.stm .w.on{opacity:1}.stm .it{color:#C93F0A}
.sx{position:relative}.sx::after{content:"";position:absolute;left:-2%;right:-2%;top:56%;height:.09em;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .8s var(--e) .15s}.stm .sx.on::after{transform:scaleX(1)}.stm .sx.dead.on{opacity:.3}
.stm .mv{display:inline-block}.stm .mv.on{animation:trl 2.4s ease-in-out infinite}@keyframes trl{0%,100%{text-shadow:0 0 0 rgba(201,63,10,0)}50%{text-shadow:-.14em 0 0 rgba(201,63,10,.3),-.3em 0 0 rgba(201,63,10,.15)}}
.abl{margin-top:34px;display:grid;gap:30px;max-width:620px}.abl p.l{margin:0}
mark{color:inherit;background:linear-gradient(var(--mc),var(--mc)) 0 90%/0% 44% no-repeat;transition:background-size .9s var(--e) .35s;padding:0 .08em}.in mark,.rv.in mark{background-size:100% 44%}.m1{--mc:rgba(255,46,147,.55)}.m2{--mc:rgba(255,138,31,.7)}.m3{--mc:rgba(16,181,176,.6)}
.spec label{display:block;font:700 clamp(21px,6vw,28px)/1.12 var(--dsp);letter-spacing:-.035em}.spec label .mono{color:var(--mut);font-family:var(--mono);font-weight:500;letter-spacing:.1em;margin-inline:2px}
.spec label b{opacity:.4;transition:opacity .3s,color .3s}.spec[data-n="0"] .e0,.spec[data-n="1"] .e1{opacity:1;color:#C93F0A}
.sv{margin-top:14px}
.bars{display:flex;gap:3px;align-items:flex-end;height:56px}.bars i{flex:1;height:var(--h,60%);border-radius:3px;transform-origin:bottom;animation:bz var(--sp,.8s) ease-in-out infinite alternate;animation-delay:var(--d)}@keyframes bz{from{transform:scaleY(1)}to{transform:scaleY(.22)}}
.cw2{display:grid;grid-template-columns:repeat(15,1fr);gap:5px}.cw2 i{aspect-ratio:1;border-radius:50%;background:rgba(26,20,16,.13);transition:background .3s,transform .4s var(--e)}.cw2 i.on{background:#C93F0A;transform:scale(1.06)}
.spec input{-webkit-appearance:none;appearance:none;display:block;width:100%;height:44px;margin:4px 0 0;background:transparent;cursor:pointer;--v:0%}
.spec input::-webkit-slider-runnable-track{height:10px;border-radius:99px;background:linear-gradient(90deg,var(--ink) var(--v),rgba(26,20,16,.16) var(--v))}
.spec input::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:34px;margin-top:-12px;border-radius:50%;border:3px solid var(--ink);background:var(--org)}
.spec input::-moz-range-track{height:10px;border-radius:99px;background:rgba(26,20,16,.16)}.spec input::-moz-range-progress{height:10px;border-radius:99px;background:var(--ink)}
.spec input::-moz-range-thumb{width:28px;height:28px;border-radius:50%;border:3px solid var(--ink);background:var(--org)}
.fin b{color:#C93F0A;font-weight:700}.ecg{display:block;width:100%;max-width:340px;height:44px;margin-top:14px;overflow:visible}.ecg .bs{stroke:rgba(26,20,16,.16)}.ecg .sc{stroke:#C93F0A;stroke-dasharray:34 166;animation:ec 2.4s linear infinite}@keyframes ec{from{stroke-dashoffset:34}to{stroke-dashoffset:-166}}
@media(prefers-reduced-motion:reduce){.sgb.on i::after{transform:scaleX(1)}}
'''
rep('</style>',CSS+'</style>')

# ---------- HTML ----------
rx(r'<a class="nx mono" href="#cal">.*?</a>','<a class="nx" href="#cal" aria-label="Next: Afriskii, February 4 to 7"><span class="nth" aria-hidden="true"></span><span class="nm"><b>Afriskii</b><span class="mono">Next · Feb 4–7</span></span><span class="cd" aria-hidden="true"><span><b id="cdD">57</b>d</span><span><b id="cdH">00</b>h</span><span><b id="cdM">00</b>m</span><span><b id="cdS">00</b>s</span></span></a>')
SV='<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">'
PIL=f'''<ul class="pil" aria-label="What Makena does">
  <li class="rv"><a href="#cal"><span class="gl g1">{SV}<circle cx="18" cy="18" r="4.5" fill="currentColor" stroke="none"/><circle class="ring" cx="18" cy="18" r="7"/><circle class="ring b" cx="18" cy="18" r="7"/></svg></span><b>Afrobeats &amp; Caribbean events</b><span class="ar" aria-hidden="true">→</span></a></li>
  <li class="rv" style="transition-delay:.12s"><a href="#cal"><span class="gl g2">{SV}<circle cx="18" cy="18" r="13"/><ellipse class="mer" cx="18" cy="18" rx="13" ry="13" stroke-width="2"/><ellipse class="mer b" cx="18" cy="18" rx="13" ry="13" stroke-width="2"/><path d="M5 18h26" stroke-width="2"/></svg></span><b>Group travel</b><span class="ar" aria-hidden="true">→</span></a></li>
  <li class="rv" style="transition-delay:.24s"><a href="#cal"><span class="gl g3">{SV}<circle class="sun" cx="18" cy="18" r="5" fill="currentColor" stroke="none"/><g class="rays"><path d="M18 3v6M18 27v6M3 18h6M27 18h6M7.4 7.4l4.2 4.2M24.4 24.4l4.2 4.2M28.6 7.4l-4.2 4.2M11.6 24.4l-4.2 4.2"/></g></svg></span><b>Festival experiences</b><span class="ar" aria-hidden="true">→</span></a></li>
 </ul>'''
rx(r'<p class="sub">.*?</p>',PIL)

CARDS='''<button class="rc c1" type="button" aria-label="Guests, 10K plus. Tap to replay"><span class="lb mono"><span>Guests</span></span><b class="num" data-n="10" data-s="K+">0</b><span class="viz crowd"></span></button>
  <button class="rc c2" type="button" aria-label="Events, 20 plus. Tap to replay"><span class="lb mono"><span>Events</span></span><b class="num" data-n="20" data-s="+">0</b><span class="eq"></span></button>
  <button class="rc c3" type="button" aria-label="Destinations, 5 plus. Tap to replay"><span class="lb mono"><span>Destinations</span></span><b class="num" data-n="5" data-s="+">0</b><span class="viz pins"></span><span class="cl2"><span>D.C.</span><span>Portimão</span><span>Paris</span><span>London</span><span>Berlin</span></span></button>
  <button class="rc c4" type="button" aria-label="Group trips, 3 plus. Tap to replay"><span class="lb mono"><span>Group trips</span></span><b class="num" data-n="3" data-s="+">0</b><span class="viz flt"></span><span class="tl2"><span>Pennsylvania</span><span>Jamaica</span><span>Portugal</span></span></button>'''
rx(r'<button class="rc c1".*?<button class="rc c4".*?</button>',CARDS)

ARCH='''<div class="wrap"><div class="arch">
  <div><div class="deck" id="deck" role="group" aria-roledescription="carousel" aria-label="Photo archive" tabindex="0"></div><div class="seg" id="seg"></div></div>
  <div class="pe" id="pe" role="group" aria-label="Past events">
   <button class="pr" type="button" data-r="0" aria-pressed="true"><span class="pt" style="background-image:var(--p-white)"></span><span class="pn"><b>AfroPlusFest DC</b><span class="mono">Washington D.C. · Sep 3–7, 2026</span></span><span class="pk"></span></button>
   <button class="pr" type="button" data-r="1" aria-pressed="false"><span class="pt" style="background-image:var(--p-roof)"></span><span class="pn"><b>Afronation Portimão</b><span class="mono">Portugal</span></span><span class="pk"></span></button>
   <button class="pr" type="button" data-r="2" aria-pressed="false"><span class="pt" style="background-image:var(--p-fete)"></span><span class="pn"><b>Fête de la Musique</b><span class="mono">Paris</span></span><span class="pk"></span></button>
  </div></div></div></section>'''
cut('<div class="wrap"><div class="mos"','</section>',ARCH)

ABOUT='''<section class="ab"><div class="wrap"><p class="stm" id="stm" style="margin-top:14px" data-t="More than entertainment. <i>A movement.</i>"></p>
 <div class="abl">
  <p class="l rv">Makena brings people together through <mark class="m1">music</mark>, <mark class="m2">culture</mark> and <mark class="m3">celebration</mark>.</p>
  <div class="spec rv" id="sp1" data-n="0"><label for="r1"><span class="mono">From</span> <b class="e0">Afrobeats</b> <span class="mono">to</span> <b class="e1">Amapiano</b></label><div class="sv bars" id="bars" aria-hidden="true"></div><input id="r1" type="range" min="0" max="100" value="0"></div>
  <div class="spec rv" id="sp2" data-n="0"><label for="r2"><span class="mono">from</span> <b class="e0">an intimate party</b> <span class="mono">to</span> <b class="e1">a festival weekend</b></label><div class="sv cw2" id="crowd" aria-hidden="true"></div><input id="r2" type="range" min="0" max="100" value="0"></div>
  <div class="rv fin"><p class="l" style="margin:0">Experiences that pulse with <b>authenticity and joy.</b></p><svg class="ecg" viewBox="0 0 300 44" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="bs" pathLength="200" d="M0 24H70L80 24L88 6L99 40L110 14L117 24H190L198 24L206 4L217 42L228 16L235 24H300"/><path class="sc" pathLength="200" d="M0 24H70L80 24L88 6L99 40L110 14L117 24H190L198 24L206 4L217 42L228 16L235 24H300"/></svg></div>
 </div></div></section>'''
rx(r'<section class="ab">.*?</section>',ABOUT)

# ---------- JS ----------
rx(r"\(function\(\)\{const d=Math\.ceil\(\(new Date\('2027-02-04T00:00:00'\)-new Date\(\)\)/864e5\);\$\('#dd'\)\.textContent=d>0\?`D–\$\{d\}`:'now'\}\)\(\);",
"""(function(){const T=new Date('2027-02-04T00:00:00'),p=n=>String(n).padStart(2,'0');const f=()=>{let q=Math.max(0,Math.floor((T-new Date())/1000));const d=Math.floor(q/86400);q-=d*86400;const h=Math.floor(q/3600);q-=h*3600;const m=Math.floor(q/60);q-=m*60;$('#cdD').textContent=d;$('#cdH').textContent=p(h);$('#cdM').textContent=p(m);$('#cdS').textContent=p(q)};f();if(!RM)setInterval(f,1000)})();""")

DECK=r'''(function(){
const DK=[['white','AfroPlusFest DC','Washington D.C.',0],['roof','Afronation Portimão','Portugal',1],['fete','Fête de la Musique','Paris',2],['orange','All Orange party','',-1],['villa','Villa welcome party','',-1],['boat','Boat party','',-1],['wet','Wet Dreams','',-1]];
const deck=$('#deck'),seg=$('#seg'),rows=$$('#pe .pr');let ord=DK.map((_,i)=>i),auto=null,hold=false,vis=false,dr=null;
const cs=DK.map(c=>{const d=document.createElement('div');d.className='dc';d.style.backgroundImage=`var(--p-${c[0]})`;d.innerHTML=`<div class="cap"><b>${c[1]}</b>${c[2]?`<span class="mono">${c[2]}</span>`:''}</div>`;deck.append(d);return d});
seg.innerHTML=DK.map(c=>`<button type="button" class="sgb" aria-label="Show ${c[1]}"><i></i></button>`).join('');const sg=$$('.sgb',seg);
const POS=[{x:0,y:0,r:0,s:1,o:1},{x:16,y:12,r:4.5,s:.965,o:1},{x:-16,y:22,r:-5,s:.93,o:1}];
function pose(el,p){const q=POS[p]||{x:0,y:36,r:0,s:.9,o:0};el.style.transform=`translate(${q.x}px,${q.y}px) rotate(${q.r}deg) scale(${q.s})`;el.style.opacity=q.o;el.style.zIndex=20-p}
function render(skip){cs.forEach((el,i)=>{if(i!==skip)pose(el,ord.indexOf(i))});const top=ord[0];sg.forEach((b,i)=>b.classList.toggle('on',i===top));rows.forEach(r=>r.setAttribute('aria-pressed',DK[top][3]===+r.dataset.r))}
function fly(i,dir){const el=cs[i];el.style.transition='transform .55s cubic-bezier(.5,0,.8,.4),opacity .55s';el.style.transform=`translate(${dir*130}%,-30px) rotate(${dir*26}deg)`;el.style.opacity=0;setTimeout(()=>{el.style.transition='none';pose(el,ord.indexOf(i));void el.offsetWidth;el.style.transition=''},RM?0:570)}
function restart(){clearInterval(auto);if(RM)return;auto=setInterval(()=>{if(!hold&&vis)next(1)},3600)}
function next(dir){const t=ord[0];ord.push(ord.shift());fly(t,dir||1);render(t);restart()}
function prev(){ord.unshift(ord.pop());render();restart()}
function go(i){if(ord[0]===i)return;while(ord[0]!==i)ord.push(ord.shift());render();restart()}
deck.addEventListener('pointerdown',e=>{if(!cs[ord[0]].contains(e.target))return;dr={x:e.clientX,y:e.clientY,id:e.pointerId,m:false};hold=true});
deck.addEventListener('pointermove',e=>{if(!dr)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;if(!dr.m){if(Math.abs(dx)<8)return;dr.m=true;deck.setPointerCapture(dr.id)}const el=cs[ord[0]];el.style.transition='none';el.style.transform=`translate(${dx}px,${dy*.25}px) rotate(${dx/16}deg)`});
deck.addEventListener('pointerup',e=>{if(!dr)return;const dx=e.clientX-dr.x,m=dr.m;dr=null;hold=false;const el=cs[ord[0]];el.style.transition='';if(!m){next(1);return}if(Math.abs(dx)>90)next(Math.sign(dx));else pose(el,0)});
deck.addEventListener('pointercancel',()=>{dr=null;hold=false;cs[ord[0]].style.transition='';render()});
deck.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();next(1)}if(e.key==='ArrowLeft'){e.preventDefault();prev()}});
sg.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
rows.forEach(r=>r.addEventListener('click',()=>go(DK.findIndex(c=>c[3]===+r.dataset.r))));
new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(deck);
render();restart();
})();'''
cut('(function(){const box=$(\'#mos\')','setInterval(tick,2700)}})();',DECK)

REC=r'''const mkEq=k=>{$('.eq',k).innerHTML=Array.from({length:14},(_,i)=>`<i style="--h:${8+Math.round(Math.random()*24)}px;--d:${(i*.07).toFixed(2)}s"></i>`).join('')};
const VZ={
c1:k=>{$('.viz',k).innerHTML=Array.from({length:13},(_,i)=>`<i style="--i:${i}"></i>`).join('')},
c2:mkEq,
c3:k=>{$('.viz',k).innerHTML=[8,28,47,68,89].map((x,i)=>`<span class="pin" style="left:${x}%;--i:${i};--c:${['#FF2E93','#FF8A1F','#10B5B0','#07788A','#1A1410'][i]};bottom:${i%2?9:1}px"><u></u><s></s></span>`).join('')},
c4:k=>{const pl=RM?'<path transform="translate(75 9) rotate(0)" d="M-7 -4 L8 0 L-7 4 L-4 0Z" fill="#FF8A1F"/>':'<path d="M-7 -4 L8 0 L-7 4 L-4 0Z" fill="#FF8A1F"><animateMotion dur="3.4s" repeatCount="indefinite" rotate="auto"><mpath href="#fp"/></animateMotion></path>';$('.viz',k).innerHTML=`<svg viewBox="0 0 150 40" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path id="fp" d="M6 34 Q75 -16 144 34" fill="none" stroke="#F4EDE2" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="3 5"/><circle cx="6" cy="34" r="3.2" fill="#F4EDE2"/><circle cx="75" cy="9" r="3.2" fill="#F4EDE2"/><circle cx="144" cy="34" r="3.2" fill="#F4EDE2"/>${pl}</svg>`}};
const kid=k=>[...k.classList].find(c=>/^c\d$/.test(c));
$$('.rc').forEach(k=>VZ[kid(k)](k));
function run(k){const b=$('.num',k),n=+b.dataset.n,s=b.dataset.s;VZ[kid(k)](k);$$('.cl2 span,.tl2 span',k).forEach((c,i)=>{c.classList.remove('hl');setTimeout(()=>c.classList.add('hl'),RM?0:i*200)});if(RM){b.textContent=n+s;return}let t0;const st=t=>{t0??=t;const p=Math.min(1,(t-t0)/1300);b.textContent=Math.round(n*(1-Math.pow(1-p,3)))+(p>.98?s:'');if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
'''
i=s.index('const mkEq=');j=s.index('const so=new IntersectionObserver',i);s=s[:i]+REC+s[j:]

rep('function wr(){','''{const w0=$$('.w',stm);w0.forEach(w=>{if(w.textContent==='entertainment.')w.classList.add('sx')});w0[w0.length-1].classList.add('mv')}
function wr(){''')
rep("ws.forEach((w,i)=>w.classList.toggle('on',RM||i<=p*ws.length*1.05))}","ws.forEach((w,i)=>w.classList.toggle('on',RM||i<=p*ws.length*1.05));const x=$('.sx',stm),m=$('.mv',stm);if(x&&m)x.classList.toggle('dead',m.classList.contains('on'))}")

SPEC=r'''(function(){
const bars=$('#bars'),cr=$('#crowd'),r1=$('#r1'),r2=$('#r2'),N=30,M=60,lerp=(a,b,t)=>a+(b-a)*t;
bars.innerHTML=Array.from({length:N},(_,i)=>`<i style="--d:${(-i*.07).toFixed(2)}s"></i>`).join('');
cr.innerHTML=Array.from({length:M},()=>'<i></i>').join('');
const rank=Array.from({length:M},(_,i)=>i).sort(()=>Math.random()-.5);
const bi=$$('i',bars),ci=$$('i',cr),mix=t=>{const a=[255,46,147],b=[16,181,176];return `rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')})`};
function g(v){const t=v/100;$('#sp1').dataset.n=t>.5?1:0;r1.style.setProperty('--v',v+'%');bars.style.setProperty('--sp',lerp(.55,1.5,t).toFixed(2)+'s');bi.forEach((b,i)=>{b.style.setProperty('--h',Math.round(lerp([.95,.4,.65][i%3],[1,.2,.45,.2][i%4],t)*100)+'%');b.style.background=mix(t)})}
function s2(v){const t=v/100;$('#sp2').dataset.n=t>.5?1:0;r2.style.setProperty('--v',v+'%');const n=Math.round(lerp(3,M,t));ci.forEach((c,i)=>c.classList.toggle('on',rank[i]<n))}
const demo=(el,fn,peak,end,delay)=>{let touched=false;el.addEventListener('input',()=>{touched=true;fn(+el.value)});el.addEventListener('pointerdown',()=>touched=true);
if(RM){el.value=end;fn(end);return}
new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();setTimeout(()=>{let t0;const f=t=>{t0??=t;if(touched)return;const p=Math.min(1,(t-t0)/4200),e=x=>x*x*(3-2*x),v=p<.55?lerp(0,peak,e(p/.55)):lerp(peak,end,e((p-.55)/.45));const q=Math.round(v);el.value=q;fn(q);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)},delay)},{threshold:.7}).observe(el)};
g(0);s2(0);demo(r1,g,100,30,200);demo(r2,s2,100,40,900);
})();
'''
rep('const hdr=$(\'#hdr\')',SPEC+"const hdr=$('#hdr')")
open('src12.html','w').write(s)
open('index12.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
print(len(s))
