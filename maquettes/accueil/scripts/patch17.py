s=open('src16.html').read()
def rep(a,b):
    global s
    assert a in s,a[:80]
    s=s.replace(a,b,1)
rep('Accueil v16','Accueil v17')
rep('aria-label="Guests, 10K plus. Tap to replay"','aria-label="Guests, 20K plus. Tap to replay"')
rep('<b class="num" data-n="10" data-s="K+">','<b class="num" data-n="20" data-s="K+">')
i=s.index('<section class="abx">');j=s.index('<svg class="sep"',i)
NEW='''<section class="abx" id="abx"><div class="wrap">
 <h2 class="pr rv">Some nights you remember. <span>Others change you.</span></h2>
 <p class="pl rv">You arrive as a guest. You leave with a crew, a playlist and a story you'll tell for years.</p>
 <ul class="mo" id="mo">
  <li><i class="dt" style="--c:#FF8A1F"></i><span>Afrobeats <em>at sunrise.</em></span></li>
  <li><i class="dt" style="--c:#FF2E93"></i><span>Amapiano <em>under the stars.</em></span></li>
  <li><i class="dt" style="--c:#10B5B0"></i><span>Snow, sea, <em>city lights.</em></span></li>
 </ul>
 <p class="pf rv"><b class="k20" id="k20" aria-label="20K+">0</b><span><strong>guests have already said yes.</strong> The next one is yours.</span></p>
 <button class="btn w kick" data-reserve>Get your spot <span aria-hidden="true">→</span></button>
</div>'''
s=s[:i]+NEW+s[j:]
rep("window.specs=function(){};","""window.specs=function(){const m=document.getElementById('mo');if(!m)return;const r=m.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.88-r.top)/(innerHeight*.5)));[...m.children].forEach((li,k)=>li.classList.toggle('on',RM||p>k/3+.04));};
(function(){const k=document.getElementById('k20');if(!k)return;const set=v=>k.textContent=v+'K+';if(RM){set(20);return}set(0);new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();(function f(t){const q=Math.min(1,(t-t0)/1600);set(Math.round(20*(1-Math.pow(1-q,3))));if(q<1)requestAnimationFrame(f)})(t0)},{threshold:.6}).observe(k)})();""")
CSS='''
/* v17 */
.abx{padding-top:34px}
.abx .pr{margin:0;font:700 clamp(36px,10.4vw,84px)/1 var(--dsp);letter-spacing:-.05em;color:var(--sand);max-width:13ch}.abx .pr span{display:block;color:var(--ink)}
.abx .pl{margin:18px 0 0;font-size:19px;line-height:1.4;max-width:34ch;color:var(--sand)}
.mo{list-style:none;margin:26px 0 0;padding:0;border-top:1px solid rgba(244,237,226,.3)}
.mo li{display:flex;align-items:center;gap:14px;padding:16px 0;border-bottom:1px solid rgba(244,237,226,.3);font:700 clamp(24px,7vw,40px)/1.05 var(--dsp);letter-spacing:-.04em;color:var(--sand);opacity:.3;transform:translateX(-10px);transition:opacity .6s var(--e),transform .6s var(--e)}
.mo li.on{opacity:1;transform:none}.mo em{font-style:normal;color:var(--ink)}
.mo .dt{flex:none;width:14px;height:14px;border-radius:50%;background:var(--c);box-shadow:0 0 0 0 var(--c);transform:scale(.4);transition:transform .6s var(--e) .1s}.mo li.on .dt{transform:scale(1);box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 28%,transparent)}
.abx .pf{display:flex;align-items:center;gap:16px;margin:26px 0 24px}
.k20{font:700 clamp(56px,18vw,110px)/.9 var(--dsp);letter-spacing:-.05em;color:var(--ink);min-width:2.6ch}
.pf span{font-size:17px;line-height:1.3;color:var(--sand)}.pf strong{display:block;font-size:19px}
.kick{animation:kick 2s ease-in-out infinite}
@keyframes kick{0%,40%,100%{transform:scale(1)}10%{transform:scale(1.06)}20%{transform:scale(1)}30%{transform:scale(1.035)}}
@media (prefers-reduced-motion:reduce){.kick{animation:none}.mo li{transition:none}}
</style>'''
rep('</style>',CSS)
open('src17.html','w').write(s)
open('index17.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
