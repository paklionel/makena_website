import re
s=open('src15.html').read()
def rep(a,b):
    global s
    assert a in s,a[:80]
    s=s.replace(a,b,1)
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]
rep('Accueil v15','Accueil v16')
SUN='#C93F0A'
# premium separators: fill curve + hairline + echo
def fix(m):
    f,d=m.group(1),m.group(2)
    if f=='#F4EDE2' and 'C38 6' in d.replace(' ','') or d=='M0 20V3C38 6 70 18 100 11V20Z': pass
    ln=d.replace('M0 20V','M0 ').replace('V20Z','')
    col={'#07788A':'#FF2E93','#C93F0A':'#F4EDE2'}.get(f,'#FF8A1F')
    return (f'<svg class="sep" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" style="--f:{f};--l:{col}"><path d="{d}"/>'
            f'<path class="ec" d="{ln}" transform="translate(0 -2.4)"/><path class="ln" d="{ln}"/></svg>')
s=re.sub(r'<svg class="sep"[^>]*--f:(#[0-9A-Fa-f]+)"><path d="([^"]+)"/></svg>',fix,s)
# about: split into statement (sand) + body (sun)
i=s.index('<section class="ab">');j=s.index('</section>',i)+len('</section>')
sep=lambda f,d,l:f'<svg class="sep" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" style="--f:{f};--l:{l}"><path d="{d}"/><path class="ec" d="{d[:0]}" /></svg>'
def mk(f,d,l):
    ln=d.replace('M0 20V','M0 ').replace('V20Z','')
    return f'<svg class="sep" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" style="--f:{f};--l:{l}"><path d="{d}"/><path class="ec" d="{ln}" transform="translate(0 -2.4)"/><path class="ln" d="{ln}"/></svg>'
ABOUT=('<section class="ab"><div class="wrap"><p class="stm" id="stm" data-t="More than entertainment. <i>A community.</i>"></p></div>'
 +mk(SUN,'M0 20V9Q50 -1 100 9V20Z','#FF8A1F')+'</section>\n'
 '<section class="abx"><div class="wrap"><div class="abl">\n'
 '  <p class="l">Makena brings people together through <b>music</b>, <b>culture</b> and <b>celebration</b>.</p>\n'
 '  <p class="spl"><span class="mono">From</span> <b>Afrobeats</b> <span class="mono">to</span> <b>Amapiano</b></p>\n'
 '  <p class="spl"><span class="mono">From</span> <b>an intimate party</b> <span class="mono">to</span> <b>a festival weekend</b></p>\n'
 '  <p class="l fin">Experiences that pulse with <b>authenticity and joy.</b></p>\n'
 ' </div></div>'+mk('#F4EDE2','M0 20V8C30 18 62 -2 100 10V20Z','#C93F0A')+'</section>')
s=s[:i]+ABOUT+s[j:]
# remove heavy about JS
cut("(function(){\nconst lerp=","})();","window.specs=function(){};")
# cards: room for halo
rep('let h=0;rs.slice(0,3)','let h=14;rs.slice(0,3)')
CSS='''
/* v16 */
.sep{overflow:visible}.sep .ln{fill:none;stroke:var(--l);stroke-width:1.6;vector-effect:non-scaling-stroke;stroke-linecap:round}
.sep .ec{fill:none;stroke:var(--l);stroke-width:1;opacity:.4;vector-effect:non-scaling-stroke}
.cscr{padding:14px 20px 10px;margin-inline:0}
.rowb.ft{box-shadow:0 0 12px 1px rgba(255,138,31,.4),0 0 28px 4px rgba(255,138,31,.14);animation:halo 3s ease-in-out infinite}
@keyframes halo{50%{box-shadow:0 0 20px 3px rgba(255,138,31,.7),0 0 44px 9px rgba(255,138,31,.28)}}
@media (prefers-reduced-motion:reduce){.rowb.ft{animation:none}}
.stm .mv.on{animation:none}
.ab{padding-bottom:calc(clamp(34px,9vw,70px) + 6px)}.ab,.abx{position:relative}
.abx{background:#C93F0A;color:var(--sand);padding:26px 0 calc(clamp(34px,9vw,70px) + 22px);margin-top:0;z-index:1}
.abx .abl{display:grid;gap:0;max-width:700px;margin:0}
.abx p.l{font-size:21px;line-height:1.35;margin:0 0 22px;color:var(--sand)}.abx p.l b{color:var(--ink)}
.abx .spl{margin:0;padding:18px 0;border-top:1px solid rgba(244,237,226,.3);font:700 clamp(25px,7.4vw,36px)/1.08 var(--dsp);letter-spacing:-.04em;color:var(--sand)}
.abx .spl b{color:var(--ink)}.abx .spl .mono{color:rgba(244,237,226,.75)}
.abx .fin{border-top:1px solid rgba(244,237,226,.3);padding-top:20px;margin:0}
</style>'''
rep('</style>',CSS)
open('src16.html','w').write(s)
open('index16.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
