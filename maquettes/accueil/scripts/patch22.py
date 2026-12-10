s=open('src21.html').read()
def rep(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b,1)
rep('Accueil v21','Accueil v22')
# tiles with photos
import re
i=s.index('<ul class="mood" id="mo">');j=s.index('</ul>',i)+5
ICON={'sun':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 22h22M9 22a7 7 0 0114 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M16 6v4M5.5 11.5l2.8 2.8M26.5 11.5l-2.8 2.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
'star':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="currentColor"/><path d="M25 20l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor"/></svg>',
'snow':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'}
T=lambda c,ph,ic,a,b:f'<li style="--c:{c}"><span class="mp" style="background-image:var(--p-{ph})"><i>{ICON[ic]}</i></span><span class="ml">{a} <em>{b}</em></span></li>'
s=s[:i]+'<ul class="mood" id="mo">'+T('#FF8A1F','boat','sun','Afrobeats','at sunrise.')+T('#FF2E93','night','star','Amapiano','under the stars.')+T('#10B5B0','ski','snow','Snow, sea,','city lights.')+'</ul>'+s[j:]
# proof with faces + cta tied to next event
i=s.index('<div class="ab-f rv">');j=s.index('</button>',s.index('data-reserve>',i) if False else s.index('class="btn w kick"',i))+9
NEW='''<div class="ab-f rv"><b class="k20" id="k20" aria-label="20K+">0</b><div class="afc"><span class="faces" aria-hidden="true"><i style="background-image:var(--p-white)"></i><i style="background-image:var(--p-orange)"></i><i style="background-image:var(--p-red)"></i><i style="background-image:var(--p-tall)"></i><i style="background-image:var(--p-kamer)"></i></span><p><strong>guests have already said yes.</strong> The next one is yours.</p></div></div>
 <button class="btn w kick" data-reserve><span>Get your spot · Afriskii</span> <span aria-hidden="true">→</span></button>
 <p class="ab-cd" aria-live="off"><span class="mono">Feb 4–7 · starts in</span> <b id="c2D">57</b>d <b id="c2H">00</b>h <b id="c2M">00</b>m</p>'''
s=s[:i]+NEW+s[j:]
rep("(function(){const k=document.getElementById('k20');","""(function(){const T=new Date('2027-02-04T00:00:00'),p=n=>String(n).padStart(2,'0'),g=id=>document.getElementById(id);const f=()=>{let q=Math.max(0,Math.floor((T-new Date())/1000));const d=Math.floor(q/86400);q-=d*86400;const h=Math.floor(q/3600);q-=h*3600;if(g('c2D')){g('c2D').textContent=d;g('c2H').textContent=p(h);g('c2M').textContent=p(Math.floor(q/60))}};f();setInterval(f,30000)})();
(function(){const k=document.getElementById('k20');""")
CSS='''
/* v22 */
.rowb::after{background:linear-gradient(90deg,var(--tc),transparent 65%),linear-gradient(180deg,rgba(251,247,239,.06) 0%,rgba(251,247,239,.1) 45%,rgba(251,247,239,.6) 72%,rgba(251,247,239,.93) 100%)}
.rowb .bk2{text-shadow:none;color:#1A1410}
.rowb .tp>b,.rowb .tp .st2{background:rgba(251,247,239,.9);color:#1A1410;padding:4px 10px;border-radius:99px}
.rowb .ev2{font-weight:600}
.mood li{padding:0 0 12px;gap:0;overflow:hidden}
.mood .mp{position:relative;display:block;width:100%;aspect-ratio:1/.78;background-size:cover;background-position:center top;border-radius:18px 18px 0 0}
.mood .mp i{position:absolute;left:8px;bottom:-14px;width:30px;height:30px;border-radius:50%;background:var(--c);color:#1A1410;display:grid;place-items:center;box-shadow:0 0 0 3px #FF2E93;transition:transform .5s var(--e)}
.mood .mp i svg{width:18px;height:18px}
.mood li i{width:30px;height:30px}
.mood .ml{display:block;padding:20px 10px 0 10px;font:700 clamp(14px,3.9vw,19px)/1.1 var(--dsp);letter-spacing:-.03em}
.mood .mp{filter:saturate(.7);opacity:.75;transition:filter .6s var(--e),opacity .6s var(--e)}.mood li.on .mp{filter:none;opacity:1}
.mood li.on{background:#F4EDE2}.mood li.on i{transform:scale(1.1)}
.abx .afc{display:flex;flex-direction:column;gap:8px}
.faces{display:flex}.faces i{width:34px;height:34px;border-radius:10px;background-size:cover;background-position:center 20%;box-shadow:0 0 0 2.5px #FF2E93;margin-left:-8px}.faces i:first-child{margin-left:0}
.abx .btn.kick{width:100%;justify-content:center;gap:8px}
.ab-cd{margin:12px 0 0;font:500 13px var(--mono);color:#1A1410;letter-spacing:.04em}.ab-cd b{font-weight:700;font-variant-numeric:tabular-nums}.ab-cd .mono{margin-right:4px}
</style>'''
rep('</style>',CSS)
open('src22.html','w').write(s);open('index22.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
