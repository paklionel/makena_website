s=open('src19.html').read()
assert s.count('</style>')==1
s=s.replace('Accueil v19','Accueil v20')
CSS='''
/* v20 footer */
footer .fc h4{color:#C93F0A;margin-bottom:2px}
footer .fc a{min-height:48px;font-size:18px;border-top:1px solid rgba(26,20,16,.2)}
footer .fc a::after{content:"↗";font:700 18px var(--mono);color:#07788A;transition:transform .3s var(--e)}
@media(hover:hover){footer .fc a:hover::after{transform:translate(3px,-3px)}}
footer .fb{flex-direction:column;align-items:flex-start;gap:0;margin-top:14px;border-top:1px solid rgba(26,20,16,.2);color:#6B5B4E;font-size:14px}
footer .fb>span:first-child{padding-top:2px}
footer .fb a{color:#1A1410;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;padding-right:4px}
</style>'''
s=s.replace('</style>',CSS)
open('src20.html','w').write(s);open('index20.html','w').write(s.replace('/*ASSETS*/',open('assets.css').read()))
