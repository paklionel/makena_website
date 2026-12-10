s=open('src18.html').read()
def rep(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b,1)
rep('Accueil v18','Accueil v19')
rep('stroke="#F4EDE2" stroke-opacity=".45" stroke-width="1.6"','stroke="#1A1410" stroke-opacity=".55" stroke-width="1.8"')
# past events numbers
rep('<div class="dt"><div class="cnt">','<div class="dt"><div class="nmb"><div class="cnt">')
rep('</div></div><div class="prg" style="--n:${g.days.length}">','</div></div><span class="mono cap">Events per day</span><div class="prg" style="--n:${g.days.length}">')
rep('<span class="mono">${d}</span></div>`).join(\'\')}</div></div><div class="gp">','<b class="dn">${d}</b></div>`).join(\'\')}</div></div></div><div class="gp">')
# community pink
rep('--f:#C93F0A;--l:#FF8A1F','--f:#FF2E93;--l:#F4EDE2')
i=s.index('M0 20V8C30 18 62 -2 100 10V20Z');j=s.index('--l:#C93F0A',i-200)
s=s[:j]+'--l:#FF2E93'+s[j+len('--l:#C93F0A'):]
CSS='''
/* v19 */
.rowb{--sand:#1A1410;--ink:#F4EDE2;--ink2:#EADFCF;--lineL:rgba(26,20,16,.18)}
.rowb::after{background:linear-gradient(90deg,var(--tc),transparent 80%),linear-gradient(180deg,rgba(251,247,239,.55),rgba(251,247,239,.88))}
.stg2::after{display:none}
.nmb{margin-top:14px;padding:16px 16px 14px;border-radius:20px;background:color-mix(in srgb,var(--ac) 10%,#FBF7EF);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ac) 30%,transparent)}
.cnt{gap:0}.cnt>div{flex:1}.cnt>div+div{padding-left:18px;border-left:1px solid color-mix(in srgb,var(--ac) 40%,transparent)}
.cnt b{font-size:clamp(40px,12vw,60px)}.cnt .mono{color:#1A1410;opacity:.7}
.cap{display:block;margin-top:14px;padding-top:12px;border-top:1px dashed color-mix(in srgb,var(--ac) 45%,transparent);color:#6B5B4E}
.prg{margin-top:10px}.stk{height:52px;gap:3px}.stk i{height:12px;border-radius:4px}
.dy .dn{font:700 17px/1 var(--dsp);letter-spacing:-.02em;color:#1A1410}
.stm .it{color:#FF2E93}.sx::after{background:#FF2E93}
.abx{background:#FF2E93;color:#1A1410}
.abx .ab-h,.abx .ab-h span{color:#1A1410}.abx .ab-h{color:#F4EDE2}
.abx .ab-s,.abx .ab-f p{color:#1A1410}
.mood li{background:rgba(26,20,16,.1);color:#1A1410}.mood li i{background:rgba(26,20,16,.12);color:#1A1410}
.mood li.on{background:#F4EDE2}.mood li.on i{background:var(--c)}
.abx .k20{color:#1A1410}
</style>'''
rep('</style>',CSS)
open('src19.html','w').write(s);open('index19.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
