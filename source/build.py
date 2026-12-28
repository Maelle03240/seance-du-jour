r=lambda f:open(f,encoding='utf8').read()
s=r('page.html').replace('/*EXOS*/',r('exos.js')).replace('/*APP*/',r('app.js'))
open('index.html','w',encoding='utf8').write(s)
# planche de controle : pose A et B de chaque exercice
css=s[s.index('<style>'):s.index('</style>')]
open('planche.html','w',encoding='utf8').write('<meta charset=utf-8>'+css+'#g{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;font-size:11px}#g div{background:#ffd23f}#g svg{width:49%}</style><div id=g></div><script>'+r('exos.js')+'g.innerHTML=Object.values(E).map(e=>`<div>${e.id}<br>${[0,1].map(t=>`<svg viewBox="0 -35 300 250">${figure(e,e.loop?t/2:t)}</svg>`).join("")}</div>`).join("")</script>')
