import re
s=open('src17.html').read()
def rep(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b,1)
rep('Accueil v17','Accueil v18')
# separators fills by order
fills=['#F4EDE2','#EADFCF','#07788A','#F4EDE2','#EADFCF','#C93F0A','#F4EDE2','#EADFCF']
it=iter(fills)
def sf(m):
    f=next(it)
    return m.group(1)+f+m.group(2)
s,n=re.subn(r'(<svg class="sep"[^>]*--f:)#[0-9A-Fa-f]+(;)',sf,s)
print('seps',n)
# compact about body
i=s.index('<section class="abx"');j=s.index('<svg class="sep"',i)
ICON={'sun':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 22h22M9 22a7 7 0 0114 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M16 6v4M5.5 11.5l2.8 2.8M26.5 11.5l-2.8 2.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
'star':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="currentColor"/><path d="M25 20l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor"/></svg>',
'snow':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'}
NEW=f'''<section class="abx" id="abx"><div class="wrap">
 <h2 class="ab-h rv">Some nights you remember. <span>Others change you.</span></h2>
 <p class="ab-s rv">You arrive as a guest. You leave with a crew, a playlist and a story you'll tell for years.</p>
 <ul class="mood" id="mo">
  <li style="--c:#FF8A1F"><i>{ICON['sun']}</i><span>Afrobeats <em>at sunrise.</em></span></li>
  <li style="--c:#FF2E93"><i>{ICON['star']}</i><span>Amapiano <em>under the stars.</em></span></li>
  <li style="--c:#10B5B0"><i>{ICON['snow']}</i><span>Snow, sea, <em>city lights.</em></span></li>
 </ul>
 <div class="ab-f rv"><b class="k20" id="k20" aria-label="20K+">0</b><p><strong>guests have already said yes.</strong> The next one is yours.</p></div>
 <button class="btn w kick" data-reserve>Get your spot <span aria-hidden="true">→</span></button>
</div>'''
s=s[:i]+NEW+s[j:]
CSS='''
/* v18 light theme */
.cmg,.pst,.chat,.join,footer,.sb,.menu,.pm,.c4,.cc{--sand:#1A1410;--ink:#F4EDE2;--ink2:#EADFCF;--lineL:rgba(26,20,16,.18);--mut:#6B5B4E}
.rowb,.wb,.hero,.pm .stub,.pm .tr{--sand:#F4EDE2;--ink:#1A1410;--ink2:#2A1F18;--lineL:rgba(244,237,226,.22)}
.cmg.dk{background:#EADFCF}.join{background:#EADFCF}.ab{background:#EADFCF}
footer{background:#F4EDE2;box-shadow:inset 0 1px 0 var(--line)}
.chat{background:#FBF7EF;box-shadow:inset 0 0 0 1px var(--line)}
.chat .bub.u,.btn.r,.sb .btn{color:#1A1410}
.qs button{box-shadow:inset 0 0 0 1.5px rgba(26,20,16,.35)}
.sb{background:#FBF7EF;box-shadow:0 14px 40px -12px rgba(26,20,16,.35),inset 0 0 0 1px var(--line)}
.pb{border:0}.rail .rl{background:rgba(26,20,16,.16)}.rail .nd{box-shadow:inset 0 0 0 2px rgba(26,20,16,.35)}.rail .nd.on{box-shadow:none}
.join p.t{color:var(--mut)}
.c4{background:#FBF7EF}
/* about v18 compact */
.abx{padding:22px 0 calc(clamp(34px,9vw,70px) + 8px)}
.abx .ab-h{font-size:clamp(32px,8.8vw,68px);max-width:15ch}
.abx .ab-s{margin:12px 0 0;font-size:17px;max-width:36ch}
.mood{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mood li{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:12px 10px 12px 12px;border-radius:18px;background:rgba(244,237,226,.14);color:var(--sand);font:700 clamp(14px,3.9vw,19px)/1.1 var(--dsp);letter-spacing:-.03em;opacity:1;transform:none;border:0;transition:background .5s var(--e),color .5s var(--e)}
.mood li i{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:rgba(244,237,226,.2);color:var(--sand);transition:background .5s var(--e),color .5s var(--e),transform .5s var(--e)}.mood li i svg{width:22px;height:22px}
.mood li em{display:block;font-style:normal;opacity:.8}
.mood li.on{background:#F4EDE2;color:#1A1410}.mood li.on i{background:var(--c);color:#1A1410;transform:scale(1.08)}
.abx .ab-f{display:flex;align-items:center;gap:14px;margin:18px 0 16px}
.abx .ab-f p{margin:0;font-size:15px;line-height:1.3;color:var(--sand)}.abx .ab-f strong{display:block;font-size:17px}
.abx .k20{font-size:clamp(44px,13vw,80px)}
.abx .btn{min-height:50px}
@media (prefers-reduced-motion:reduce){.mood li,.mood li i{transition:none}}
</style>'''
rep('</style>',CSS)
open('src18.html','w').write(s);open('index18.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
