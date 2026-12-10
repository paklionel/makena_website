s=open('src17.html').read()
def rep(a,b,n=1):
    global s
    assert a in s,a[:60]
    s=s.replace(a,b)
rep('class="pr rv"','class="ab-h rv"');rep('.abx .pr{','.abx .ab-h{');rep('.abx .pr span{','.abx .ab-h span{')
rep('<i class="dt"','<i class="mdot"');rep('.mo .dt{','.mo .mdot{');rep('.mo li.on .dt{','.mo li.on .mdot{')
rep('class="pl rv"','class="ab-s rv"');rep('.abx .pl{','.abx .ab-s{')
rep('class="pf rv"','class="ab-f rv"');rep('.abx .pf{','.abx .ab-f{');rep('.pf span{','.ab-f span{');rep('.pf strong{','.ab-f strong{')
rep('.k20{font:700 clamp(56px,18vw,110px)/.9 var(--dsp);letter-spacing:-.05em;color:var(--ink);min-width:2.6ch}','.k20{flex:none;font:700 clamp(46px,14vw,96px)/.9 var(--dsp);letter-spacing:-.05em;color:var(--ink);white-space:nowrap}')
rep('.abx .ab-f{display:flex;align-items:center;gap:16px;','.abx .ab-f{display:flex;align-items:center;gap:18px;')
rep('Accueil v17','Accueil v17')
open('src17.html','w').write(s);open('index17.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
