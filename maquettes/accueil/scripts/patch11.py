import re
s=open('src10.html').read()
def rep(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b,1)
def rx(p,new,fl=re.S):
    global s
    s2,n=re.subn(p,lambda m:new,s,count=1,flags=fl);assert n,p[:60];s=s2
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+new+s[j:]
# sticky bar selector restored
rx(r'\nposition:fixed;left:10px;right:10px;bottom:max\(10px,env\(safe-area-inset-bottom\)\)','\n.sb{position:fixed;left:10px;right:10px;bottom:max(10px,env(safe-area-inset-bottom))')
# superfluous texts
rx(r'\s*<p class="mono rv" style="color:var\(--mut\)">What\'s on · 2027</p>','')
rx(r'\s*<p class="mono note rv">.*?</p>','')
rx(r'<div class="bh">.*?</div>(?=<div id="board">)','')
rx(r'<p class="mono rv">Archive</p>','')
rx(r'<p class="mono rv" style="color:var\(--mut\)">About</p>','')
rx(r'<p class="mono rv" style="color:var\(--mut\)">Ask Makena</p>','')
rx(r'<p class="mono">Stay in the loop</p>','')
rx(r'<p class="t">New events.*?</p>','<p class="t">New events and early-access offers, first.</p>')
rx(r'<div class="wbh">.*?</div>','')
rx(r'<p class="mono" style="margin-top:6px">Mockup · nothing sent</p>','')
rx(r'<li>Secure payment through Stripe</li><li>Email confirmation, then the WhatsApp group</li>','')
rep('<span class="mono">Drag right →</span>','')
rep('<p>${t[4]}, ${t[0]} ${t[1]} 2027. Leave your email to hear first when tickets and rooms open.</p>','')
# key cards
rx(r'<span aria-hidden="true">↻</span>','',re.S)
s=s.replace('<span aria-hidden="true">↻</span>','')
s=s.replace('<span class="dots"></span>','<span class="eq"></span>')
rep('<span class="eq"></span></button>\n  <button class="rc c2"','<span class="eq"></span></button>\n  <button class="rc c2"')
rep('<b class="num" data-n="5" data-s="+">0</b><span class="cl2">','<b class="num" data-n="5" data-s="+">0</b><span class="eq"></span><span class="cl2">')
rep('<b class="num" data-n="3" data-s="+">0</b><span class="tl2">','<b class="num" data-n="3" data-s="+">0</b><span class="eq"></span><span class="tl2">')
rep('.c4{background:var(--ink);color:var(--sand)}','.c4{background:var(--ink);color:var(--sand)}.c4 .eq i{background:var(--sand)}')
# footer
rx(r'<div><div class="cc">.*?</p></div>\n <div class="fc">','<div><div class="fc">')
rep('<a href="#">WhatsApp</a></div></div></div></div>','<a href="#">WhatsApp</a><a href="mailto:admin@makenaevents.com">Email</a></div></div></div></div>')
rx(r' <div class="fw" aria-hidden="true">MAKENA</div>\n','')
rx(r"\$\('#cpy'\)\.onclick=.*?\n","")
# hero static photos
rep('<span class="bi kb" data-i="hero,red,villa"></span>','<span class="bi" style="background:var(--p-hero) center/cover"></span>')
rep('<span class="bi kb" data-i="orange,wet,kamer"></span>','<span class="bi" style="background:var(--p-orange) center/cover"></span>')
rep('<span class="bi kb" data-i="boat,roof,white"></span>','<span class="bi" style="background:var(--p-boat) center/cover"></span>')
# mosaic
rx(r'<div class="frames" id="frames" aria-hidden="true"></div>','<div class="mos" id="mos" aria-hidden="true"></div>')
rep('.frames{','.mos{position:relative;height:min(112vw,520px);margin-top:26px}@media(min-width:900px){.mos{height:560px}}.mt{position:absolute;border-radius:14px;background-size:cover;background-position:center;transition:left .95s cubic-bezier(.65,0,.2,1),top .95s cubic-bezier(.65,0,.2,1),width .95s cubic-bezier(.65,0,.2,1),height .95s cubic-bezier(.65,0,.2,1)}\n.frames{')
cut("function kb(el,list)","kb(el,PHO.slice().sort(()=>Math.random()-.5)));\n",'''(function(){const box=$('#mos'),P=['hero','boat','white','wet','orange','roof','villa','red','kamer','dc','fete','amap'].sort(()=>Math.random()-.5),G=6;let W,H,cols,rows,cur=-1,run=false;const T=P.map((n,i)=>{const d=document.createElement('div');d.className='mt';d.style.backgroundImage=`var(--p-${n})`;box.append(d);return d});
function put(t,i){const big=i===cur,r=big?{l:0,t:0,w:W,h:H}:t.cell;t.style.left=r.l+'px';t.style.top=r.t+'px';t.style.width=r.w+'px';t.style.height=r.h+'px'}
function layout(){W=box.clientWidth;H=box.clientHeight;cols=W<700?3:6;rows=W<700?4:2;const cw=(W-G*(cols-1))/cols,ch=(H-G*(rows-1))/rows;T.forEach((t,i)=>{t.cell={l:(i%cols)*(cw+G),t:Math.floor(i/cols)*(ch+G),w:cw,h:ch};put(t,i)})}
function tick(){if(!run)return;let n;do{n=Math.floor(Math.random()*T.length)}while(n===cur);const old=cur;cur=n;T.forEach((t,i)=>t.style.zIndex=i===cur?3:i===old?2:1);if(old>=0)put(T[old],old);put(T[cur],cur)}
layout();addEventListener('resize',layout);if(!RM){new IntersectionObserver(es=>{run=es[0].isIntersecting;if(run&&cur<0)setTimeout(tick,500)}).observe(box);setInterval(tick,2700)}})();
''')
rx(r"\n\$\('#dots'\)[^\n]*",'') if "$('#dots')" in s else None
open('src11.html','w').write(s)
open('index11.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
