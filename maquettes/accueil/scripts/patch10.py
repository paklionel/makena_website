import re
s=open('src9.html').read()
def rep(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b,1)
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]
def rx(p,new,fl=re.S):
    global s
    s2,n=re.subn(p,lambda m:new,s,count=1,flags=fl);assert n,p[:50];s=s2
# fonts / type
rx(r'&family=Fraunces:ital,opsz,wght@0,9\.\.144,400;1,9\.\.144,400','')
rx(r'\.it\{font-family:var\(--ser\);[^}]*\}','.it{font-style:normal}')
rx(r'\.gt\{background:var\(--rib\).*?@keyframes gs\{to\{background-position:100% 0\}\}','.gt{color:#C93F0A}.dk .gt,.arc .gt,footer .gt{color:var(--org)}')
rep('.h2 .it{font-size:1.06em}','')
rx(r'\.tb \.tx i\{[^}]*\}','.tb .tx i{font-style:normal}')
rep('.stm .it{font-size:1.06em}','.stm .it{color:#C93F0A}')
rx(r'\.tot b\{font:italic 400[^}]*\}','.tot b{font:700 clamp(54px,16vw,80px)/.9 var(--dsp);letter-spacing:-.05em}')
# thread removal
rx(r'<svg id="rib".*?</svg>\n','')
rx(r'#rib\{[^\n]*\n','')
cut("/* manifesto */\nconst man=$('#man')","/* header + sticky */")
rep('wr();mf()}','wr()}')
rx(r'let rt;const rb=.*?setTimeout\(ribB,900\);\n','')
# manifesto removal
cut('/* manifesto */\n.man{','.mnav i.on{background:var(--ink)}\n')
cut('<section class="man" id="man"','</section>\n')
rep('<a href="#man">Story</a>','<a href="#faq">FAQ</a>');rep('<a class="m" href="#man">Story</a>','<a class="m" href="#faq">FAQ</a>');rep('<a href="#man">Our story</a>','<a href="#faq">FAQ</a>')
# tickets
rep('.pass{position:relative;max-width:440px;margin:0 auto}','.pass{position:relative;max-width:440px;margin:0 auto}.tks{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(var(--pad)*-1);padding:6px var(--pad) 10px;scrollbar-width:none;position:relative;z-index:3}.tks::-webkit-scrollbar{display:none}.tks .pass{flex:0 0 min(82vw,340px);max-width:none;margin:0;scroll-snap-align:center}@media(min-width:1000px){.tks{overflow:visible}.tks .pass{flex:1 1 0}}.dts{display:flex;justify-content:center;gap:8px;margin-top:6px}.dts i{width:8px;height:8px;border-radius:4px;background:var(--line);transition:width .3s var(--e),background .3s}.dts i.on{width:24px;background:var(--ink)}.adm.smp{background:var(--org)!important}')
cut('<div class="pass rv" id="pass">','Choose your room →</button></div></div>','<div class="tks rv" id="tks"></div><div class="dts" id="dts" aria-hidden="true"><i class="on"></i><i></i><i></i></div>')
cut('/* tear */','/* rooms + sheet */','''/* tickets */
const TKS=[{n:'Afriskii ski trip',p:'Camelback Resort, Pennsylvania',d:'Feb 4–7, 2027',t:'Skiing · dinners · nights out',img:'--p-ski',adm:'ON SALE · 21+'},{n:'Jamaica group trip',p:'Jamaica',d:'Apr 14–19, 2027',t:'Sun, sea, community',img:'--p-orange',adm:'SAMPLE'},{n:'Afronation Portugal',p:'Portimão, Algarve coast',d:'Jun 5–13, 2027',t:'Pool, boat and night events',img:'--p-boat',adm:'SAMPLE'}];
$('#tks').innerHTML=TKS.map(t=>`<div class="pass" data-ev="${t.n} · ${t.d}"><i class="nb"></i><i class="nb r2"></i><div class="pm"><div class="im" style="background-image:var(${t.img})" role="img" aria-label="${t.n}"></div><span class="adm ${t.adm==='SAMPLE'?'smp':''}">${t.adm}</span><div class="bd"><h3>${t.n}</h3><p class="mono">${t.p}</p><div class="row"><span>${t.d}</span><span>${t.t}</span></div></div></div><div class="ps" tabindex="0" role="button" aria-label="Tear ticket to reserve: ${t.n}"><div><b>Tear to reserve</b><span class="mono">Drag right →</span></div><span class="ar" aria-hidden="true">→</span></div><div class="rs"><button class="btn r" data-reserve data-ev="${t.n} · ${t.d}">Choose your room →</button></div></div>`).join('');
(function(){const tk=$('#tks');tk.addEventListener('scroll',()=>{const w=tk.firstElementChild.offsetWidth+14,i=clamp(Math.round(tk.scrollLeft/w),0,2);$$('#dts i').forEach((d,k)=>d.classList.toggle('on',k===i))},{passive:true});
$$('.pass',tk).forEach(pass=>{const ps=$('.ps',pass);let d=null;const done=()=>{ps.classList.add('gone');pass.classList.add('torn');ps.style.transition='transform .9s cubic-bezier(.5,0,.9,.4),opacity .9s';ps.style.transform='translate(60vw,160px) rotate(40deg)';ps.style.opacity='0';if(navigator.vibrate)navigator.vibrate([14,30,14]);setTimeout(()=>{ps.style.display='none';openSheet(pass.dataset.ev)},RM?0:700)};
ps.addEventListener('pointerdown',e=>{d={x:e.clientX,id:e.pointerId,m:false}});ps.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;if(!d.m){if(Math.abs(dx)<8)return;d.m=true;ps.setPointerCapture(d.id)}const x=Math.max(0,dx);ps.style.transition='none';ps.style.transform=`translateX(${x*.6}px) rotate(${x/22}deg)`;ps.style.opacity=1-clamp(x/360,0,.4)});
const end=e=>{if(!d)return;const dx=e.clientX-d.x,m=d.m;d=null;if(!m)return;if(dx>130)done();else{ps.style.transition='transform .6s var(--e),opacity .4s';ps.style.transform='';ps.style.opacity=1}};ps.addEventListener('pointerup',end);ps.addEventListener('pointercancel',end);
ps.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();done()}})})})();
/* rooms + sheet */''')
rep("$('#pass')","$('#tks')")
rep("let lastF=null;function openSheet(){","let lastF=null;function openSheet(ev){if(ev)$('#shev').textContent=ev+' · Makena';")
rep("document.addEventListener('click',e=>{if(e.target.closest('[data-reserve]'))openSheet()})","document.addEventListener('click',e=>{const r=e.target.closest('[data-reserve]');if(r)openSheet(r.dataset.ev)})")
rep('<p class="mono" style="color:var(--mut)">Afriskii × Makena · Feb 4–7, 2027</p><h2 id="sht"','<p class="mono" id="shev" style="color:var(--mut)">Afriskii ski trip · Feb 4–7, 2027 · Makena</p><h2 id="sht"')
# board
cut('.bd2{','.dtl .btn{margin:0 2px 16px;min-height:48px}\n','''.bd2{position:relative;z-index:3;max-width:760px}
.bh{display:flex;justify-content:space-between;align-items:center;font:500 11px var(--mono);letter-spacing:.14em;color:var(--mut);padding:0 2px 12px;text-transform:uppercase}.bh span:first-child::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--teal);margin-right:8px;animation:pu 1.6s infinite}
.rowb{position:relative;border-radius:22px;overflow:hidden;margin-bottom:10px;isolation:isolate;background:var(--ink);color:var(--sand)}
.rowb::before{content:"";position:absolute;inset:0;z-index:-2;background:var(--bgi) center/cover;transition:transform 6s ease-out}.rowb:has([aria-expanded=true])::before{transform:scale(1.12)}
.rowb::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--tc),transparent 80%),linear-gradient(180deg,rgba(26,20,16,.25),rgba(26,20,16,.82))}
.bk2{display:block;width:100%;text-align:left;padding:16px 16px 14px;color:var(--sand);min-height:44px}
.bk2 .tp{display:flex;justify-content:space-between;align-items:center;gap:10px;font:500 12px var(--mono);letter-spacing:.1em;text-transform:uppercase}
.st2{display:inline-flex;align-items:center;gap:7px}.st2::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--teal)}.st2.soon::before{background:var(--org)}
.tiles{display:flex;flex-wrap:wrap;gap:3px 14px;margin-top:12px}.wdg{display:inline-flex;gap:3px}
.tl{width:clamp(20px,6vw,30px);height:clamp(32px,9.4vw,46px);border-radius:5px;background:rgba(26,20,16,.72);display:grid;place-items:center;font:700 clamp(17px,5.2vw,26px) var(--mono);position:relative;overflow:hidden;color:#fff;box-shadow:inset 0 -2px 0 rgba(0,0,0,.3)}.tl::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.7)}.tl.fl{animation:fl .14s ease-out}@keyframes fl{from{transform:rotateX(80deg);opacity:.4}to{transform:none;opacity:1}}
.bk2 .ev2{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;font-size:15px}.bk2 .ev2::after{content:"+";width:32px;height:32px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(244,237,226,.6);display:grid;place-items:center;font:500 18px var(--mono);flex:none;transition:transform .4s var(--e),background .3s}.bk2[aria-expanded=true] .ev2::after{transform:rotate(45deg);background:var(--org);color:var(--ink);box-shadow:none}
.dtl{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s var(--e)}.dtl.open{grid-template-rows:1fr}.dtl>div{overflow:hidden;padding-inline:16px}.dtl p{font-size:15px;padding:2px 0 14px;max-width:46ch}.dtl .btn{margin:0 0 16px;min-height:48px}
''')
rx(r"const EV=\[\[.*?\]\];","const EV=[['14–17','May',4,'Berlin','Makena × KDK','Get notified','kamer','255,46,147'],['18–22','Jun',5,'Paris','Fête de la Musique','Get notified','roof','255,138,31'],['29–02','Jul',6,'Albania','Summer Celebration','Get notified','villa','16,181,176'],['26–30','Aug',7,'London','Notting Hill Carnival','Get notified','red','255,46,147'],['02–06','Sep',8,'Washington D.C.','AfroFest','Get notified','white','16,181,176']];")
cut("const ALPH=","{threshold:.5}).observe(r)});\n",'''const ALPH='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
$('#board').innerHTML=EV.map((t,i)=>`<div class="rowb" style="--bgi:var(--p-${t[6]});--tc:rgba(${t[7]},.55)"><button class="bk2" aria-expanded="false" aria-controls="dt${i}"><span class="tp"><b>${t[1]} ${t[0]}</b><span class="st2">${t[5]}</span></span><span class="tiles" aria-label="${t[3]}">${t[3].toUpperCase().split(' ').map(w=>`<span class="wdg" aria-hidden="true">${[...w].map(c=>`<span class="tl" data-c="${c}">${RMq?c:' '}</span>`).join('')}</span>`).join('')}</span><span class="ev2"><span>${t[4]}</span></span></button><div class="dtl" id="dt${i}"><div><p>${t[4]}, ${t[0]} ${t[1]} 2027. Leave your email to hear first when tickets and rooms open.</p><button class="btn r">Get notified →</button></div></div></div>`).join('');
$('#board').addEventListener('click',e=>{const b=e.target.closest('.bk2');if(!b)return;const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);b.nextElementSibling.classList.toggle('open',o)});
function flipRow(row){$$('.tl',row).forEach((t,i)=>{const f=t.dataset.c;let n=0;const steps=5+(i%4);const tick=()=>{if(n++<steps){t.textContent=ALPH[Math.random()*26|0]}else{t.textContent=f;t.classList.remove('fl');void t.offsetWidth;t.classList.add('fl');return}t.classList.remove('fl');void t.offsetWidth;t.classList.add('fl');setTimeout(tick,60)};setTimeout(tick,i*45)})}
$$('.rowb').forEach(r=>{if(RM)return;new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);flipRow(e.target)}),{threshold:.5}).observe(r)});
''')
# records
cut('.arc{background:var(--tide)','.past{margin-top:44px;','''/* records */
.arc{background:var(--tide);color:var(--sand);overflow-x:clip}.arc .mono{color:#CDEFEF}
.rg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:26px}@media(min-width:900px){.rg{grid-template-columns:repeat(4,1fr)}}
.rc{border-radius:20px;padding:12px 12px 14px;display:flex;flex-direction:column;gap:8px;text-align:left;width:100%;transition:transform .35s var(--e)}.rc:active{transform:scale(.96)}.rc.pop{animation:pop .5s var(--e)}@keyframes pop{40%{transform:scale(1.05) rotate(-1.2deg)}}
.rc .lb{display:flex;justify-content:space-between;opacity:.9;color:inherit!important}.rc .num{display:block;font-family:'Unbounded',var(--dsp);font-weight:700;font-size:clamp(34px,10.4vw,62px);line-height:1;letter-spacing:-.05em}
.c1{background:var(--pink);color:var(--ink)}.c2{background:var(--org);color:var(--ink)}.c3{background:var(--sand);color:var(--ink)}.c4{background:var(--ink);color:var(--sand)}
.dots{display:grid;grid-template-columns:repeat(12,1fr);gap:3px}.dots i{aspect-ratio:1;border-radius:50%;background:rgba(26,20,16,.2);transition:background .3s}.dots i.on{background:var(--ink)}
.eq{display:flex;gap:3px;align-items:flex-end;height:32px}.eq i{flex:1;background:var(--ink);border-radius:2px;height:var(--h);animation:eq 1.1s ease-in-out infinite alternate;animation-delay:var(--d)}@keyframes eq{to{height:calc(var(--h)*.25)}}
.cl2,.tl2{display:flex;flex-wrap:wrap;gap:1px 8px;font:700 13.5px/1.3 var(--dsp);letter-spacing:-.02em}.cl2 span,.tl2 span{opacity:.4;transition:opacity .3s}.cl2 span.hl,.tl2 span.hl{opacity:1}
.frames{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:28px;align-items:start}@media(min-width:900px){.frames{grid-template-columns:repeat(3,1fr)}}
.fr{position:relative;border-radius:14px;overflow:hidden;aspect-ratio:4/5;background:var(--ink)}.fr:nth-child(3n+2){aspect-ratio:1/1}.fr:nth-child(3n){aspect-ratio:5/6}
.kl{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;will-change:transform,opacity}
.past{margin-top:44px;''')
cut('<div class="rg" id="rg">','</article></div>','''<div class="rg" id="rg">
  <button class="rc c1" type="button" aria-label="Guests, 10K plus. Tap to replay"><span class="lb mono"><span>Guests</span><span aria-hidden="true">↻</span></span><b class="num" data-n="10" data-s="K+">0</b><span class="dots"></span></button>
  <button class="rc c2" type="button" aria-label="Events, 20 plus. Tap to replay"><span class="lb mono"><span>Events</span><span aria-hidden="true">↻</span></span><b class="num" data-n="20" data-s="+">0</b><span class="eq"></span></button>
  <button class="rc c3" type="button" aria-label="Destinations, 5 plus. Tap to replay"><span class="lb mono"><span>Destinations</span><span aria-hidden="true">↻</span></span><b class="num" data-n="5" data-s="+">0</b><span class="cl2"><span>D.C.</span><span>Portimão</span><span>Paris</span><span>London</span><span>Berlin</span></span></button>
  <button class="rc c4" type="button" aria-label="Group trips, 3 plus. Tap to replay"><span class="lb mono"><span>Group trips</span><span aria-hidden="true">↻</span></span><b class="num" data-n="3" data-s="+">0</b><span class="tl2"><span>Pennsylvania</span><span>Jamaica</span><span>Portugal</span></span></button></div>
''')
cut('<div class="reels" aria-hidden="true">','data-k="c"></div></div></div>','<div class="wrap"><div class="frames" id="frames" aria-hidden="true"></div></div>')
rx(r"\$\$\('\.reels \.rt'\)\.forEach.*?\.join\(''\)\}\);\n","")
cut("$('#dots').innerHTML","$$('.rc').forEach(k=>so.observe(k));",'''const mkEq=k=>{$('.eq',k).innerHTML=Array.from({length:14},(_,i)=>`<i style="--h:${8+Math.round(Math.random()*24)}px;--d:${(i*.07).toFixed(2)}s"></i>`).join('')};
$$('.rc').forEach(k=>{if($('.dots',k))$('.dots',k).innerHTML='<i></i>'.repeat(24);if($('.eq',k))mkEq(k)});
function run(k){const b=$('.num',k),n=+b.dataset.n,s=b.dataset.s;const ds=$$('.dots i',k);ds.forEach(d=>d.classList.remove('on'));ds.forEach((d,i)=>setTimeout(()=>d.classList.add('on'),RM?0:i*35));if($('.eq',k))mkEq(k);$$('.cl2 span,.tl2 span',k).forEach((c,i)=>{c.classList.remove('hl');setTimeout(()=>c.classList.add('hl'),RM?0:i*200)});if(RM){b.textContent=n+s;return}let t0;const st=t=>{t0??=t;const p=Math.min(1,(t-t0)/1300);b.textContent=Math.round(n*(1-Math.pow(1-p,3)))+(p>.98?s:'');if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
const so=new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){o.unobserve(e.target);run(e.target)}}),{threshold:.5});
$$('.rc').forEach(k=>{so.observe(k);k.addEventListener('click',()=>{run(k);k.classList.remove('pop');void k.offsetWidth;k.classList.add('pop');if(navigator.vibrate)navigator.vibrate(8)})});''')
# kenburns
rep("const IM={","""function kb(el,list){const L=[0,1].map(()=>{const d=document.createElement('div');d.className='kl';el.append(d);return d});let cur=-1,top=0;function show(first){let n;do{n=Math.floor(Math.random()*list.length)}while(n===cur&&list.length>1);cur=n;const inn=L[top],out=L[1-top];top=1-top;const dur=6+Math.random()*3,zin=Math.random()<.5;inn.style.transition='none';inn.style.opacity=first?1:0;inn.style.backgroundImage=`var(--p-${list[n]})`;inn.style.transform=`scale(${zin?1:1.22})`;inn.style.zIndex=2;out.style.zIndex=1;void inn.offsetWidth;inn.style.transition=`transform ${dur}s ease-in-out,opacity 1.1s ease`;inn.style.opacity=1;inn.style.transform=`scale(${zin?1.22:1})`;out.style.opacity=0;if(!RM)setTimeout(()=>show(false),2800+Math.random()*3400)}
setTimeout(()=>show(true),RM?0:Math.random()*700)}
const PHO=['hero','boat','white','wet','orange','roof','villa','red','kamer','dc','fete'];
$$('.kb[data-i]').forEach(el=>kb(el,el.dataset.i.split(',')));
$('#frames').innerHTML=Array.from({length:6},()=>'<div class="fr kb"></div>').join('');$$('#frames .fr').forEach(el=>kb(el,PHO.slice().sort(()=>Math.random()-.5)));
const IM={""")
rx(r'<span class="bi"></span><span class="tx">One','<span class="bi kb" data-i="hero,red,villa"></span><span class="tx">One')
rx(r'<span class="bi"></span><span class="tx">Good','<span class="bi kb" data-i="orange,wet,kamer"></span><span class="tx">Good')
rx(r'<span class="bi"></span><span class="tx">Party','<span class="bi kb" data-i="boat,roof,white"></span><span class="tx">Party')
rx(r'\.tb \.bi\{[^}]*\}','.tb .bi{position:absolute;inset:-8% -9%;will-change:transform}')
# FAQ + join
cut('.faq details{','/* footer */','''.faq{padding-top:0!important}
.chat{background:var(--ink);color:var(--sand);border-radius:28px;padding:16px;max-width:660px}
.cmsgs{display:flex;flex-direction:column;gap:10px;min-height:96px}
.bub{max-width:88%;padding:12px 16px;border-radius:20px;font-size:16px;line-height:1.4;animation:bi .45s var(--e)}@keyframes bi{from{opacity:0;transform:translateY(10px) scale(.96)}}
.bub.b{background:var(--ink2);border-bottom-left-radius:6px;align-self:flex-start;box-shadow:inset 0 0 0 1px var(--lineL)}.bub.u{background:var(--org);color:var(--ink);align-self:flex-end;border-bottom-right-radius:6px;font-weight:700}
.bub.t{display:flex;gap:5px;padding:16px}.bub.t i{width:7px;height:7px;border-radius:50%;background:var(--sand);opacity:.5;animation:ty 1s infinite}.bub.t i:nth-child(2){animation-delay:.15s}.bub.t i:nth-child(3){animation-delay:.3s}@keyframes ty{50%{transform:translateY(-5px);opacity:1}}
.qs{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;padding-top:14px;border-top:1px solid var(--lineL)}.qs button{min-height:44px;padding:8px 16px;border-radius:99px;box-shadow:inset 0 0 0 1.5px rgba(244,237,226,.45);text-align:left;font-weight:500;transition:opacity .3s,background .3s}.qs button:disabled{opacity:.3;cursor:default}@media(hover:hover){.qs button:not(:disabled):hover{background:var(--ink2)}}
.join{background:var(--ink);color:var(--sand);overflow:hidden}.join .h2{margin-top:12px}.join p.t{max-width:40ch;margin-top:16px;font-size:18px;color:#D8CBBA}
@media(min-width:900px){.join .wrap{display:grid;grid-template-columns:1fr 520px;gap:60px;align-items:center}}
.wb{position:relative;background:var(--org);color:var(--ink);border-radius:26px;padding:22px 20px 0;margin-top:30px;max-width:520px;rotate:-1.2deg;overflow:hidden}
.wb .wbh{display:flex;justify-content:space-between;margin-bottom:16px}.wb fieldset{border:0;padding:0;min-inline-size:0}.wb legend{margin-bottom:8px;padding:0}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{min-height:44px;padding:0 16px;border-radius:99px;box-shadow:inset 0 0 0 2px var(--ink);font-weight:700;transition:background .25s,color .25s}.chips button[aria-pressed=true]{background:var(--ink);color:var(--org)}
.wb label{display:block;margin-top:16px}.wb input{width:100%;min-height:56px;border-radius:14px;border:0;background:var(--sand);padding:0 18px;font:500 17px var(--body);color:var(--ink);margin:6px 0 12px}.wb .btn{width:100%}.wb .msg{min-height:22px;margin-top:8px;font-weight:700;font-size:14px}
.wb .bar{height:70px;margin:12px -20px 0;border-top:2px dashed var(--ink);background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 5px,var(--ink) 5px 6px,transparent 6px 10px,var(--ink) 10px 14px,transparent 14px 17px,var(--ink) 17px 18px,transparent 18px 22px);background-clip:content-box;padding:14px 20px}
.wb .dn2{display:none;padding-bottom:6px}.wb.ok .fm2{display:none}.wb.ok .dn2{display:block}.dn2 h3{font:700 clamp(44px,13vw,64px)/.92 var(--dsp);letter-spacing:-.05em}.dn2 p{margin-top:10px;font-weight:500}.dn2 .mono{margin-top:14px;display:block}
''')
cut('<section class="faq"','</section>\n','''<section class="faq" id="faq"><div class="wrap"><p class="mono rv" style="color:var(--mut)">Ask Makena</p><h2 class="d h2 rv" style="margin:12px 0 26px">Questions.</h2>
 <div class="chat rv"><div class="cmsgs" id="msgs" role="log" aria-live="polite"><div class="bub b">Hey! What would you like to know?</div></div><div class="qs" id="qs"></div></div></div></section>
''')
cut('<section class="join" id="join">','</section>\n','''<section class="join" id="join"><div class="wrap"><div><p class="mono">Stay in the loop</p><h2 class="d h2">Get on the list.</h2><p class="t">New events and early-access offers, first. First-time buyers may receive exclusive offers.</p></div>
 <form class="wb" id="jf" novalidate><div class="fm2"><div class="wbh"><span class="mono">Early access</span><span class="mono">Makena · 2027</span></div>
  <fieldset><legend class="mono">I want news about</legend><div class="chips" id="chips"><button type="button" aria-pressed="true">Events</button><button type="button" aria-pressed="false">Group trips</button><button type="button" aria-pressed="false">Festivals</button></div></fieldset>
  <label class="mono" for="je">Email</label><input id="je" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com"><button class="btn" type="submit">Get my wristband →</button><p class="msg" id="jm" role="status"></p></div>
  <div class="dn2"><h3>You're in.</h3><p>We'll email you first when new events open.</p><span class="mono" id="wn"></span><p class="mono" style="margin-top:6px">Mockup · nothing sent</p></div><div class="bar" aria-hidden="true"></div></form></div></section>
''')
rx(r"\$\('#jf'\)\.addEventListener.*?nothing sent\.\)\"\}\);\n",'''$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')});
$('#jf').addEventListener('submit',e=>{e.preventDefault();const m=$('#jm');if(!mail($('#je').value)){m.textContent='Please enter a valid email.';return}$('#wn').textContent='Wristband № '+String(Math.floor(Math.random()*9000)+1000);$('#jf').classList.add('ok');$('#jf').style.rotate='0deg'});
const QA=[['What is Makena?','A premier event company for Afrobeats, Amapiano, Dancehall, Soca and R&B events across the United States and Europe. One Life, Good Vibe, Party Hard.'],['Where are the events?','Washington D.C. with the AfroPlusFest DC series, and Portimão, Portugal, during Afro Nation week: pool parties, boat parties and night events along the Algarve coast.'],['How do I book a trip?','Choose your room type, enter guest details, then pay a $250 non-refundable deposit per person or in full through Stripe. You get an email confirmation and join the WhatsApp group.'],['How can I reach you?','Email admin@makenaevents.com, message @makena_entertainment on Instagram, or write to us on WhatsApp.']];
$('#qs').innerHTML=QA.map((q,i)=>`<button type="button" data-i="${i}">${q[0]}</button>`).join('');
$('#qs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;b.disabled=true;const q=QA[+b.dataset.i],box=$('#msgs'),u=document.createElement('div');u.className='bub u';u.textContent=q[0];box.append(u);const t=document.createElement('div');t.className='bub b t';t.innerHTML='<i></i><i></i><i></i>';box.append(t);setTimeout(()=>{t.className='bub b';t.textContent=q[1]},RM?0:900)});
''')
open('src10.html','w').write(s)
open('index10.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
