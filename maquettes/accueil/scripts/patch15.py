import re
s=open('src14.html').read()
def rep(a,b):
    global s
    assert a in s,a[:90]
    s=s.replace(a,b,1)
def rx(p,new,fl=re.S):
    global s
    s2,n=re.subn(p,lambda m:new,s,count=1,flags=fl);assert n,p[:60];s=s2
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]
def sep(fill,d): return f'<svg class="sep" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" style="--f:{fill}"><path d="{d}"/></svg>'
INK='#1A1410';SAND='#F4EDE2';TIDE='#07788A'
rep('<title>MAKENA — Accueil v14</title>','<title>MAKENA — Accueil v15</title>')

# hero sep
rep('data-reserve>Reserve</button></div></div></div>','data-reserve>Reserve</button></div></div>'+sep(SAND,'M0 20V10C28 2 58 17 100 4V20Z')+'</div>')
# split sale / coming
rep('<div class="dts" id="dts" aria-hidden="true"><i class="on"></i><i></i><i></i></div>\n <h2 class="d h2 rv" style="margin:30px 0 14px">Coming <span class="gt it">up.</span></h2>',
 '<div class="dts" id="dts" aria-hidden="true"><i class="on"></i><i></i><i></i></div></div>'+sep(INK,'M0 20V13Q30 13 50 3Q70 13 100 13V20Z')+'</section>\n<section class="cmg dk" id="cmg"><div class="wrap">\n <h2 class="d h2 rv" style="margin:6px 0 14px">Coming <span class="gt it">up.</span></h2>')
i=s.index('<div class="cup rv" id="cup">');j=s.index('</div></section>',i)
s=s[:j]+'</div>'+sep(TIDE,'M0 20V6Q55 -2 100 12V20Z')+'</section>'+s[j+len('</div></section>'):]
i=s.index('<section class="arc"');j=s.index('</section>',i)
s=s[:j]+sep(INK,'M0 20V4Q30 4 50 16Q70 4 100 4V20Z')+s[j:]
i=s.index('<section class="pst"');j=s.index('</section>',i)
s=s[:j]+sep(SAND,'M0 20V3C38 6 70 18 100 11V20Z')+s[j:]
i=s.index('<section class="faq"');j=s.index('</section>',i)
s=s[:j]+sep(INK,'M0 20V12Q60 -4 100 9V20Z')+s[j:]

rep('.sl{border-radius:14px;box-shadow:inset 0 0 0 1.5px rgba(244,237,226,.18);min-height:0;min-width:0}','.sl{min-height:0;min-width:0}')

ABOUT='''<section class="ab"><div class="wrap"><p class="stm" id="stm" data-t="More than entertainment. <i>A movement.</i>"></p>
 <div class="abl">
  <p class="l rv">Makena brings people together through <mark class="m1">music</mark>, <mark class="m2">culture</mark> and <mark class="m3">celebration</mark>.</p>
  <div class="spec rv" id="sp1" data-n="0"><p class="spl"><span class="mono">From</span> <b class="e0">Afrobeats</b> <span class="mono">to</span> <b class="e1">Amapiano</b></p><svg class="wv" id="wv" viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true"><path stroke="#FF2E93"/><path stroke="#FF8A1F"/><path stroke="#10B5B0"/></svg></div>
  <div class="spec rv" id="sp2" data-n="0"><p class="spl"><span class="mono">from</span> <b class="e0">an intimate party</b> <span class="mono">to</span> <b class="e1">a festival weekend</b></p><canvas class="fld" id="fld" aria-hidden="true"></canvas></div>
  <div class="rv fin"><p class="l" style="margin:0">Experiences that pulse with <b>authenticity and joy.</b></p><svg class="ecg" viewBox="0 0 300 44" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="bs" pathLength="200" d="M0 24H70L80 24L88 6L99 40L110 14L117 24H190L198 24L206 4L217 42L228 16L235 24H300"/><path class="sc" pathLength="200" d="M0 24H70L80 24L88 6L99 40L110 14L117 24H190L198 24L206 4L217 42L228 16L235 24H300"/></svg></div>
 </div></div></section>'''
rx(r'<section class="ab">.*?</section>',ABOUT)

SPEC=r'''(function(){
const lerp=(a,b,t)=>a+(b-a)*t,wv=$('#wv'),wp=$$('path',wv),fld=$('#fld'),cx=fld.getContext('2d'),s1=$('#sp1'),s2=$('#sp2');
let tp=[0,0],cp=[0,0],vis=[false,false],ph=0,W=0,H=0,run=false;
function sizeF(){const d=Math.min(2,devicePixelRatio||1);W=fld.clientWidth;H=fld.clientHeight;fld.width=W*d;fld.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function drawW(){const p=cp[0],N=90;wp.forEach((el,k)=>{let d='';const f=lerp(7+k*.5,3.2+k*.3,p);for(let i=0;i<=N;i++){const x=i/N,a=x*Math.PI*2*f+ph*(1+k*.18)+k*1.3;let y=Math.sin(a)+.35*Math.sin(2*a+k)*(1-p);const pu=Math.pow(Math.max(0,Math.sin(Math.PI*3.2*x-ph*.7)),8);y-=p*1.7*pu*(k===0?1:.5);d+=(i?'L':'M')+(x*360).toFixed(1)+' '+(48+y*(16-k*3.5)).toFixed(1)}el.setAttribute('d',d)})}
function drawF(){cx.clearRect(0,0,W,H);const p=cp[1],cols=Math.max(8,Math.round(W/12)),rows=Math.max(4,Math.round(H/12)),sx=W/cols,sy=H/rows,x0=W/2,y0=H/2,Rm=Math.hypot(x0,y0),R=(.05+1.05*p)*Rm*1.08+Math.sin(ph*2)*2.5;
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=(c+.5)*sx,y=(r+.5)*sy,d=Math.hypot(x-x0,(y-y0)*1.25),k=clamp((R-d)/36,0,1);cx.beginPath();if(k>0){cx.fillStyle=`rgba(201,63,10,${(.4+.6*k).toFixed(2)})`;cx.arc(x,y,1.3+2.3*k*(1-d/Rm*.3),0,6.283)}else{cx.fillStyle='rgba(26,20,16,.13)';cx.arc(x,y,1.3,0,6.283)}cx.fill()}}
function frame(){if(!(vis[0]||vis[1])){run=false;return}ph+=.022;cp[0]+=(tp[0]-cp[0])*.08;cp[1]+=(tp[1]-cp[1])*.08;if(vis[0])drawW();if(vis[1])drawF();requestAnimationFrame(frame)}
function go(){if(!run&&!RM){run=true;requestAnimationFrame(frame)}}
[s1,s2].forEach((el,k)=>new IntersectionObserver(es=>{vis[k]=es[0].isIntersecting;if(vis[k])go()}).observe(el));
window.specs=function(){[s1,s2].forEach((el,k)=>{const r=el.getBoundingClientRect(),p=clamp((innerHeight*.9-r.top)/(innerHeight*.55),0,1);tp[k]=p;el.dataset.n=p>.5?1:0})};
sizeF();addEventListener('resize',()=>{sizeF();if(RM){drawW();drawF()}});
if(RM){tp=[.5,.6];cp=[.5,.6];drawW();drawF()}else{specs();cp=[tp[0],tp[1]];drawW();drawF()}
})();'''
cut("(function(){\nconst bars=$('#bars')","g(0);s2(0);\n})();",SPEC)

CSS=r'''
/* v15 */
.hero{clip-path:none;padding-bottom:calc(clamp(34px,9vw,70px) + 22px)}
.sep{position:absolute;left:0;right:0;bottom:-1px;width:100%;height:clamp(34px,9vw,70px);display:block;pointer-events:none;z-index:3}.sep path{fill:var(--f)}
.hero>.sep{position:absolute;z-index:3}
.cal{margin-top:0;padding-top:30px;padding-bottom:calc(clamp(34px,9vw,70px) + 16px);z-index:1}
.cmg{padding-top:34px;padding-bottom:calc(clamp(34px,9vw,70px) + 30px);z-index:2}
.bandw{margin:-30px 0 -34px;padding:0;z-index:7;position:relative}.band{background:var(--sand);color:var(--ink)}
.arc{clip-path:none;padding-top:46px;padding-bottom:calc(clamp(34px,9vw,70px) + 20px);z-index:3}
.pst{margin-top:0;clip-path:none;padding-top:22px;padding-bottom:calc(clamp(34px,9vw,70px) + 24px);z-index:2}
.ab{margin-top:0;padding-top:30px;padding-bottom:6px;z-index:1}
.faq{padding-bottom:calc(clamp(34px,9vw,70px) + 18px)!important}
.join{margin-top:0;clip-path:none;padding-top:34px;z-index:1}
.dk .cfl{box-shadow:inset 0 0 0 1.5px var(--lineL)}.dk .cfl .bb{background:var(--sand)}.dk .cfl button[aria-pressed=true]{color:var(--ink)}
.cup{border:0;padding:0;border-radius:0;margin-inline:calc(var(--pad)*-1 + 6px);max-width:none}
.cup .cfl{margin-left:calc(var(--pad) - 6px)}
.cscr{margin-inline:0;padding-inline:0}
.pb{border:0;border-radius:0;margin-inline:calc(var(--pad)*-1);overflow:hidden}
.rail{left:16px}.ps2{padding-left:44px}.stg2{padding-right:14px}
/* about v15 */
.stm{font-size:clamp(46px,13vw,124px);max-width:12ch;line-height:.96}
.sx::after{background:#C93F0A;height:.07em}
.abl{display:grid;gap:0;margin-top:26px;max-width:700px}.abl p.l{margin:0 0 24px}
.spec{border-top:1px solid var(--line);padding:18px 0 24px}.spec .spl{font:700 clamp(25px,7.4vw,36px)/1.08 var(--dsp);letter-spacing:-.04em}
.wv{display:block;width:100%;height:98px;margin-top:12px;overflow:visible}.wv path{fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.fld{display:block;width:100%;height:128px;margin-top:12px}
.fin{border-top:1px solid var(--line);padding-top:20px}
</style>'''
rep('</style>',CSS)
open('src15.html','w').write(s)
open('index15.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
print(len(s))
