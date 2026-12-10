s=open('src12.html').read()
def rep(a,b):
    global s
    assert a in s,a[:80]
    s=s.replace(a,b,1)
rep('.band span:nth-child(even){font-family:var(--ser);font-style:italic;font-weight:400}','')
rep("w0[w0.length-1].classList.add('mv')}","w0[w0.length-1].classList.add('mv');const wa=w0.find(w=>w.textContent==='A');if(wa)wa.before(document.createElement('br'))}")
open('src12.html','w').write(s)
open('index12.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
