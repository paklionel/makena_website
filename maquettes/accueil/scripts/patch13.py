import re
s=open('src12.html').read()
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

rep('<title>MAKENA — Accueil v12</title>','<title>MAKENA — Accueil v13</title>')
# hero
rep('.hero{position:relative;padding:92px 0 24px','.hero{position:relative;padding:70px 0 24px')
rep('height:clamp(124px,17.5svh,230px)','height:clamp(136px,20svh,250px)')
rx(r'<ul class="pil".*?</ul>','')
# footer logo
rep('.f1 .logo{background-color:var(--sand)}','.f1 .logo{background-color:transparent}')
# guests slower
rep('animation:wv 1.6s ease-in-out infinite;animation-delay:calc(var(--i)*-.13s)','animation:wv 3.4s ease-in-out infinite;animation-delay:calc(var(--i)*-.27s)')
# plane
rx(r"c4:k=>\{.*?\}\};\n",r'''c4:k=>{const PL='M11 0 L3 -1.8 L-1.5 -9 L-4.5 -9 L-2.5 -1.6 L-8 -1.6 L-9.5 -4.4 L-12 -4.4 L-10.5 0 L-12 4.4 L-9.5 4.4 L-8 1.6 L-2.5 1.6 L-4.5 9 L-1.5 9 L3 1.8Z';const pl=RM?`<path transform="translate(75 9)" d="${PL}" fill="#FF8A1F"/>`:`<path d="${PL}" fill="#FF8A1F"><animateMotion dur="3.8s" repeatCount="indefinite" rotate="auto"><mpath href="#fp"/></animateMotion></path>`;$('.viz',k).innerHTML=`<svg viewBox="0 0 150 40" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path id="fp" d="M8 34 Q75 -16 142 34" fill="none" stroke="#F4EDE2" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="3 5"/>${pl}</svg>`}};
''')
# archive: remove deck html, add pst section
cut('<div class="wrap"><div class="arch">','</section>','</section>\n@@PST@@')
PST='''<section class="pst" id="pst"><div class="wrap"><h2 class="d h2 rv" style="margin-top:12px">Past <span class="it" style="color:var(--org)">events.</span></h2></div>
<div class="fw" id="fw"><div class="stg"><div class="wl"><div class="wh" id="wh" aria-hidden="true"></div></div><div class="gs" id="gs"></div></div></div></section>'''
rep('@@PST@@',PST)
# deck js out
cut("(function(){\nconst DK=[['white'","render();restart();\n})();")
# about: replace sliders
rx(r'<div class="spec rv" id="sp1".*?</div>\s*<div class="spec rv" id="sp2".*?</div>\s*<div class="rv fin">',
'''<div class="spec rv" id="sp1" data-n="0"><p class="spl"><span class="mono">From</span> <b class="e0">Afrobeats</b> <span class="mono">to</span> <b class="e1">Amapiano</b></p><div class="sv bars" id="bars" aria-hidden="true"></div><i class="tk" id="t1" aria-hidden="true"><u></u></i></div>
  <div class="spec rv" id="sp2" data-n="0"><p class="spl"><span class="mono">from</span> <b class="e0">an intimate party</b> <span class="mono">to</span> <b class="e1">a festival weekend</b></p><div class="sv cw2" id="crowd" aria-hidden="true"></div><i class="tk" id="t2" aria-hidden="true"><u></u></i></div>
  <div class="rv fin">''')
s=s.replace('.spec label','.spec .spl')
rep('</style>','''.spec .tk{display:block;height:4px;border-radius:2px;background:rgba(26,20,16,.16);margin-top:14px;overflow:hidden}.spec .tk u{display:block;height:100%;width:var(--v,0%);background:var(--ink)}
.spec .spl{margin:0}
/* ferris */
.pst{background:var(--ink);color:var(--sand);padding-bottom:0;overflow:clip}.pst .h2{margin-bottom:6px}
.fw{height:calc(3*170svh + 100svh);position:relative}
.stg{position:sticky;top:0;height:100svh;overflow:hidden;display:flex;flex-direction:column;padding-top:56px}
.wl{--R:clamp(74px,min(29vw,13.5svh),122px);position:relative;flex:none;height:calc(var(--R)*3.3)}
.wh{position:absolute;left:50%;top:0;width:calc(var(--R)*2);height:calc(var(--R)*2);margin-left:calc(var(--R)*-1);margin-top:calc(var(--R)*.55)}
.wh .rim,.wh .rim2{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(244,237,226,.55)}.wh .rim2{inset:34%;border-width:1.5px;border-color:rgba(244,237,226,.25)}
.wh .spk{position:absolute;inset:0;will-change:transform}.wh .sp{position:absolute;left:0;right:0;top:50%;height:1.5px;margin-top:-.75px;background:rgba(244,237,226,.28)}
.wh .bl{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--c);transform:rotate(calc(var(--a)*1deg)) translateY(calc(var(--R)*-1));animation:tw 1.8s ease-in-out infinite alternate;animation-delay:calc(var(--a)*-.02s)}@keyframes tw{from{opacity:.3}to{opacity:1}}
.wh .hub{position:absolute;left:50%;top:50%;width:16px;height:16px;margin:-8px;border-radius:50%;background:var(--org)}
.lg{position:absolute;left:50%;top:calc(var(--R)*1.55);width:calc(var(--R)*1.6);height:calc(var(--R)*1.7);margin-left:calc(var(--R)*-.8);overflow:visible}
.cb{position:absolute;left:50%;top:50%;width:22px;height:18px;margin-left:-11px;border-radius:5px;background:rgba(244,237,226,.32);transform-origin:50% 0;will-change:transform}
.cb::before{content:"";position:absolute;left:50%;top:-7px;width:2px;height:7px;margin-left:-1px;background:rgba(244,237,226,.5)}
.cb.g{width:90px;height:40px;margin-left:-45px;border-radius:12px;background:var(--cc);color:var(--ink);display:grid;place-items:center;font:700 16px/1 var(--dsp);letter-spacing:-.02em;opacity:.5}
.gs{position:relative;flex:1;min-height:0}
.grp{position:absolute;inset:0;padding:0 var(--pad);visibility:hidden;opacity:var(--o,0);max-width:640px;margin-inline:auto;width:100%}.grp.on{visibility:visible}
.gd{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;opacity:var(--d,0);transform:translateY(calc((1 - var(--d,0))*22px))}
.gd h3{font:700 clamp(30px,9vw,52px)/.95 var(--dsp);letter-spacing:-.045em}.gd .mono{display:block;margin-top:8px;color:#C9B9A8}.gd .mono+.mono{margin-top:3px}
.gn{text-align:right;flex:none}.gn b{display:block;font:700 clamp(40px,12vw,64px)/.9 'Unbounded',var(--dsp);letter-spacing:-.05em;color:var(--ac)}.gn .mono{margin-top:6px}
.gp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}
.ph{aspect-ratio:16/10;border-radius:14px;background:var(--ink2) center/cover;opacity:var(--q,0);transform:translateY(calc((1 - var(--q,0))*30px)) scale(calc(.82 + .18*var(--q,0))) rotate(calc((1 - var(--q,0))*-3deg))}
@media(min-width:900px){.stg{flex-direction:row;align-items:center;padding:0 var(--pad)}.wl{--R:min(190px,22svh);flex:0 0 46%}.gs{align-self:stretch}.grp{display:flex;flex-direction:column;justify-content:center;max-width:none;padding:0}}
@media(prefers-reduced-motion:reduce){.fw{height:auto}.stg{position:static;height:auto;display:block}.wl{display:none}.gs{position:static}.grp{position:static;visibility:visible;opacity:1;padding-block:28px}.gd,.ph{opacity:1;transform:none}}
</style>''')
# sticky bar hide while pinned
rep('const jn=','const fr=$(\'#fw\').getBoundingClientRect(),ps=fr.top<innerHeight*.3&&fr.bottom>innerHeight*.6,jn=')
rep('&&!jn&&','&&!jn&&!ps&&')
rep('wr()}\naddEventListener(\'scroll\',onS','wr();window.specs&&specs();window.ferris&&ferris()}\naddEventListener(\'scroll\',onS')

# spec js replace
cut("(function(){\nconst bars=$('#bars')","g(0);s2(0);demo(r1,g,100,30,200);demo(r2,s2,100,40,900);\n})();",'''(function(){
const bars=$('#bars'),cr=$('#crowd'),N=30,M=60,lerp=(a,b,t)=>a+(b-a)*t;
bars.innerHTML=Array.from({length:N},(_,i)=>`<i style="--d:${(-i*.07).toFixed(2)}s"></i>`).join('');
cr.innerHTML=Array.from({length:M},()=>'<i></i>').join('');
const rank=Array.from({length:M},(_,i)=>i).sort(()=>Math.random()-.5);
const bi=$$('i',bars),ci=$$('i',cr),mix=t=>{const a=[255,46,147],b=[16,181,176];return `rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')})`};
function g(v){const t=v/100;$('#sp1').dataset.n=t>.5?1:0;bars.style.setProperty('--sp',lerp(.55,1.5,t).toFixed(2)+'s');bi.forEach((b,i)=>{b.style.setProperty('--h',Math.round(lerp([.95,.4,.65][i%3],[1,.2,.45,.2][i%4],t)*100)+'%');b.style.background=mix(t)})}
function s2(v){const t=v/100;$('#sp2').dataset.n=t>.5?1:0;const n=Math.round(lerp(3,M,t));ci.forEach((c,i)=>c.classList.toggle('on',rank[i]<n))}
const L=[[$('#sp1'),g,$('#t1')],[$('#sp2'),s2,$('#t2')]];let last=[-1,-1];
window.specs=function(){L.forEach(([el,fn,tk],k)=>{const r=el.getBoundingClientRect(),p=clamp((innerHeight*.92-r.top)/(innerHeight*.5),0,1),v=Math.round(p*50)*2;if(v===last[k])return;last[k]=v;fn(v);tk.style.setProperty('--v',v+'%')})};
g(0);s2(0);
})();''')

FER=r'''(function(){
const G=[{c:'D.C.',n:'AfroPlusFest DC',a:'Washington D.C. · United States',d:'Sep 3–7, 2026',e:9,col:'#FF2E93',ph:['dcwelcome','dcrnb','dcbrunch','dclast']},
{c:'Portimão',n:'Afronation Portimão',a:'Algarve · Portugal',d:'Jun 30 – Jul 6, 2026',e:14,col:'#FF8A1F',ph:['roof','boat','wet','villa']},
{c:'Paris',n:'Fête de la Musique',a:'Paris · France',d:'Jun 19–21, 2026',e:5,col:'#10B5B0',ph:['fete','night','paris','allacc']}];
const fw=$('#fw'),wh=$('#wh'),gs=$('#gs'),COL=['#FF2E93','#FF8A1F','#10B5B0'];
wh.innerHTML='<i class="rim"></i><i class="rim2"></i><span class="spk">'+[0,1,2,3,4,5].map(i=>`<i class="sp" style="transform:rotate(${i*30}deg)"></i>`).join('')+'</span>'+Array.from({length:24},(_,i)=>`<i class="bl" style="--a:${i*15};--c:${COL[i%3]}"></i>`).join('')+'<i class="hub"></i>';
wh.insertAdjacentHTML('beforebegin','<svg class="lg" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="rgba(244,237,226,.5)" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M50 0 L8 100M50 0 L92 100"/></svg>');
const cabs=Array.from({length:12},(_,k)=>{const g=k%4===0?G[k/4]:null,d=document.createElement('span');d.className='cb'+(g?' g':'');if(g){d.style.setProperty('--cc',g.col);d.textContent=g.c}wh.append(d);return d});
gs.innerHTML=G.map(g=>`<article class="grp" style="--ac:${g.col}"><div class="gd"><div><h3>${g.n}</h3><span class="mono">${g.a}</span><span class="mono">${g.d}</span></div><div class="gn"><b>${g.e}</b><span class="mono">events</span></div></div><div class="gp">${g.ph.map(p=>`<div class="ph" style="background-image:var(--p-${p})"></div>`).join('')}</div></article>`).join('');
const gr=$$('.grp',gs),ez=x=>x*x*(3-2*x),sp=$('.spk',wh);
window.ferris=function(){if(RM)return;const r=fw.getBoundingClientRect(),H=fw.offsetHeight-innerHeight;if(r.bottom<-50||r.top>innerHeight+50)return;
const P=clamp(-r.top/H,0,1)*3,gi=Math.min(2,Math.floor(P)),t=P-gi,rr=gi+(gi<2?ez(clamp((t-.84)/.16,0,1)):0),R=wh.offsetWidth/2;
cabs.forEach((c,k)=>{const th=(k*30-120*rr)*Math.PI/180,act=k%4===0?clamp(1-Math.abs(rr-k/4),0,1):0;c.style.transform=`translate(${(R*Math.sin(th)).toFixed(1)}px,${(-R*Math.cos(th)).toFixed(1)}px) scale(${1+.12*act})`;if(k%4===0)c.style.opacity=.5+.5*act});
sp.style.transform=`rotate(${-120*rr}deg)`;
gr.forEach((el,j)=>{const on=j===gi;el.classList.toggle('on',on);if(!on){el.style.setProperty('--o',0);return}
const d=ez(clamp((t-.1)/.14,0,1));el.style.setProperty('--o',gi<2?1-clamp((t-.86)/.1,0,1):1);el.style.setProperty('--d',d);
$$('.ph',el).forEach((p,m)=>p.style.setProperty('--q',ez(clamp((t-(.3+.14*m))/.1,0,1)).toFixed(3)));$('.gn b',el).textContent=Math.round(G[j].e*d)})};
})();
'''
rep("const hdr=$('#hdr')",FER+"const hdr=$('#hdr')")
open('src13.html','w').write(s)
open('index13.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
print(len(s))
s=open('src13.html').read()
s=s.replace('.fw{height:calc(3*170svh','.fer{height:calc(3*170svh').replace('.fw{height:auto}','.fer{height:auto}').replace('<div class="fw" id="fw">','<div class="fer" id="fw">')
s=re.sub(r'\n\.fw\{[^\n]*','',s)
open('src13.html','w').write(s)
open('index13.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
