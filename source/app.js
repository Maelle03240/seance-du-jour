{
const $=i=>document.getElementById(i), KEY='seance.v1', DAY=864e5;
const def={u:0,place:'h',dur:30,zone:'auto',warm:true,stretch:false,skill:true,light:false,vol:2,auto:true,loud:false,rest:{},mine:[],bias:0,kg:{},hidden:{},steps:{pull:4,ls:0,hs:0},
  equip:{h:Object.keys(GEAR),a:[]}};
let S={...def}, H=[], act=null, tab='seance', plan=null, playing=!matchMedia('(prefers-reduced-motion:reduce)').matches, filt='', q='', pick=-1, toastT;
let cloud=null;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({S,H,act}))}catch{}};
{const d=load(); if(d.S)S={...def,...d.S}; if(Array.isArray(d.H))H=d.H; act=d.act||null;
  // Les poids de la maison font 3 kg et non 1,5 : on corrige une fois ce qui a deja ete note
  if(!S.w3){const f=L=>L.forEach(y=>{if(+y.k===1.5)y.k=3});for(const x of H)if(x.place!=='s'){let n=0;for(const i in x.log||{})if(!(E[i]?.need||[]).includes('elast')&&x.log[i].some(y=>+y.k===1.5)){f(x.log[i]);n=1}if(n)x.m=Date.now();}for(const x of S.mine)x.L.forEach(i=>f(i.log||[]));if(S.place!=='s'){act?.L?.forEach(i=>f(i.log||[]))}S.w3=1;if(S.u)S.u=Date.now();keep();}}
const hot=window.claude?.hot; hot?.snapshot?.(()=>({S,H,act,plan,tab}));
if(hot?.data?.S){({S,H,act,plan,tab}=hot.data);}

// ---------- Sauvegarde ----------
let sT;
function saveS(){S.u=Date.now();keep();clearTimeout(sT);sT=setTimeout(pushS,900);}
async function pushS(){if(cloud&&S.u)try{await cloud.db.doc(cloud.base+'/settings').set(JSON.parse(JSON.stringify(S)));state('ok')}catch{state('err')}}
async function pushH(x){if(cloud)try{await cloud.db.doc(cloud.base+'/lists/sessions/'+x.id).set(JSON.parse(JSON.stringify(x)));state('ok')}catch{state('err')}}
function state(s){$('sync').textContent=s==='ok'?'Sauvegardé sur ton compte':s==='err'?'Sauvegarde du compte indisponible, gardé sur cet appareil':'Gardé sur cet appareil';}
async function connect(){
  try{
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); if(!db||!user)return;
    const id=await user.id(); if(!id)return; const base='data/users/'+id;
    const [st,ss]=await Promise.all([db.doc(base+'/settings').get(),db.collection(base+'/lists/sessions').get()]);
    if(st.metadata?.fromCache||ss.metadata?.fromCache)return;
    cloud={db,base};
    if(st.exists&&(st.data().u||0)>(S.u||0)) S={...def,...JSON.parse(JSON.stringify(st.data()))}; else if(S.u) pushS();
    const map=new Map(ss.docs.map(d=>{const x=JSON.parse(JSON.stringify(d.data()));return [x.id,x]}));
    for(const x of H){const c=map.get(x.id);if(!c||(x.m||0)>(c.m||0)){map.set(x.id,x);pushH(x);}}
    H=[...map.values()].filter(x=>x&&x.id&&x.ts); keep(); state('ok'); if(!act&&!plan) render();
  }catch{state('err')}
}
const hist=()=>H.filter(x=>!x.del).sort((a,b)=>b.ts-a.ts);

// ---------- Generateur ----------
const gym=()=>S.place==='s';
const has=e=>gym()?e.w.includes('s')&&!S.hidden[e.id]:e.w.includes('h')&&(e.need||[]).every(x=>S.equip[S.place].includes(x));
const last=id=>hist().find(x=>(x.ex||[]).includes(id))?.ts||0;
const lastSlot=s=>hist().find(x=>(x.sl||[]).includes(s))?.ts||0;
const ready=e=>!e.min||S.steps.hs>=e.min;
const pool=s=>Object.values(E).filter(e=>e.sl===s&&has(e)&&ready(e));
// Gros exercices avant les exercices cibles ; on garde ceux deja faits pour pouvoir progresser dessus.
// Elastiques : en dernier choix, et un seul exercice par seance (la traction assistee ne compte pas)
const band=e=>(e.need||[]).includes('elast')&&e.id!=='bandpull';
const best=(s,used)=>pool(s).filter(e=>!used.has(e.id)&&!(band(e)&&[...used].some(i=>band(E[i])))).map((e,i)=>[(band(e)?2:0)+(e.iso||0)+(e.rh&&[...used].some(i=>E[i].rh&&E[i].rh!==e.rh)?1.5:0),-last(e.id),e.lv||0,i,e]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3])[0]?.[4];
function skillEx(g){
  const L=LADDER[g],s=Math.min(S.steps[g],L.length-1);
  if(gym()&&L[s]==='bandpull'&&has(E.assist))return E.assist;
  for(let i=s;i>=0;i--)if(has(E[L[i]]))return E[L[i]];
  return null;
}
const ZONE={
 auto:{n:'Choisis pour moi',c:'#ffd23f',ex:'jacks'},
 tout:{n:'Tout le corps',c:'#ff9d5c',ex:'goblet',seq:['squat','pullH','pushH','hinge','pushV','pullV','glut','core','tri','bic'],w:['jacks','legswing','armcirc'],e:['sPsoas','sHam','sFes','sPec','sDos'],g:['pull','ls','hs'],five:['squat','kneepush','bridge','plank','lunge','bandrow','climbers','deadbug']},
 bas:{n:'Bas du corps',c:'#6cc4ff',ex:'lunge',seq:['squat','hinge','uni','hinge','glut','calf','core'],w:['jacks','legswing','hingebw'],e:['sPsoas','sHam','sFes','sMol'],g:['ls'],five:['squat','lunge','bridge','wallsit','rdlband','calf']},
 fes:{n:'Fessiers',c:'#ff9ccf',ex:'thrust',seq:['hinge:thrust','uni:bulg','hinge:rdl','glut','glut','core'],w:['jacks','legswing','hingebw'],e:['sFes','sPsoas','sHam'],g:['ls'],five:['bridge','lunge','abdband','ballcurl','rdlband','stepup','squat']},
 haut:{n:'Haut du corps',c:'#b8a0ff',ex:'shpress',seq:['pushH','pullH','pushV','pullV','tri','bic','core'],w:['jacks','armcirc','pike'],e:['sPec','sDos','sTri'],g:['pull','hs'],five:['kneepush','bandrow','pike','triband','latraise','plank','incpush']},
 dos:{n:'Épaules et dos',c:'#4fdac6',ex:'pulldown',seq:['pullV','pushV','pullH','pushV:latraise','pullH','bic','core'],w:['jacks','armcirc','pike'],e:['sDos','sPec','sTri'],g:['pull','hs'],five:['bandpd','pike','bandrow','latraise','pullapart','hang','plank']},
 abs:{n:'Abdos',c:'#ffb648',ex:'deadbug',seq:['core','core','core','core','core'],w:['jacks','hingebw'],e:['sDos','sPsoas'],g:['ls'],five:['deadbug','ballcrunch','hollow','plank','kneeraise','ballplank','climbers','compress']}
};
const GOAL5={pull:['hang','ringpull','neg','bandrow','ringrow','pulldown','cabrow','hollow'],hs:['poignets','pike','shtap','ringpike','crow','pikebox','hollow','pikepu','ringsup','wallwalk','ringhs','kickup'],ls:['compress','support','hollow','tuck','ringsup','plank']};
const SCOL={squat:'bas',uni:'bas',calf:'bas',hinge:'fes',glut:'fes',pushH:'haut',pushV:'haut',tri:'haut',hs:'haut',pullV:'dos',pullH:'dos',bic:'dos',pull:'dos',core:'abs',ls:'abs',warm:'auto',cardio:'auto'};
const col=e=>e.sl==='stretch'?'#a3e58a':ZONE[SCOL[e.sl]].c;
const HALF={bas:'b',fes:'b',haut:'h',dos:'h',abs:'a',tout:'t'};
function auto(){
  const h=hist().filter(x=>x.zone!=='abs'&&x.kind!=='five'), l=h[0], z=l&&(ZONE[l.zone]?l.zone:'tout'), days=l?(Date.now()-l.ts)/DAY:99;
  if(days>4)return ['tout',l?'ça fait quelques jours, on reprend en douceur partout':'première séance, on fait le tour'];
  const at=k=>h.find(x=>x.zone===k)?.ts||0;
  let c=['fes','haut','bas','dos'].filter(k=>HALF[k]!==HALF[z]); if(S.light)c=['haut','dos'];
  return [c.sort((a,b)=>at(a)-at(b))[0],'ta dernière séance était « '+ZONE[z].n.toLowerCase()+' »'];
}
// A la maison, jambes et fessiers sans charge : 15 a 25 repetitions, puis une version plus dure
const rng=e=>!gym()&&!isBand(e)&&['squat','uni','hinge','glut','calf'].includes(e.sl)&&e.id!=='bulg'?[15,25]:e.r;
const HARD={squat:['bulg'],sumo:['bulg'],lunge:['bulg'],latlunge:['bulg'],stepup:['bulg'],bridge:['ballcurl','bulg'],heelpress:['ballcurl'],kneellift:['ballcurl'],calf:['calf1'],kneepush:['pushup'],pushup:['ringpush']};
const harder=e=>(HARD[e.id]||[]).map(i=>E[i]).find(has);
const target=e=>e.s?e.s:Math.max(1,rng(e)[1]>5?Math.min(rng(e)[1],rng(e)[0]+S.bias):e.r[0]);
const isBand=e=>(e.need||[]).includes('elast'), weighted=e=>!!e.kg||isBand(e), quick=it=>['warm','stretch','five','circ'].includes(it.slot);
const step=e=>isBand(e)?10:(e.pr?.db||e.pr?.kb)?1:2.5;
const lastLog=id=>{const x=hist().find(x=>x.log?.[id]?.length);return x?{ts:x.ts,L:x.log[id]}:null};
// Seance ecourtee la derniere fois : on complete jusqu'au nombre de series prevu
const pad=(L,n)=>{while(L.length<n)L.push({...L[L.length-1]});return L;};
function logFor(e,sets){
  const p=lastLog(e.id); if(p)return pad(p.L.slice(0,8).map(x=>({k:+x.k||0,r:+x.r||target(e)})),sets);
  const k=isBand(e)?(e.id==='bandpull'?30:10):!gym()&&e.pr?.db&&S.equip[S.place]?.includes('poids')?3:+S.kg[e.id]||0;
  return Array.from({length:sets},()=>({k:weighted(e)?k:0,r:target(e)}));
}
const fam=(e,slot)=>['warm','stretch'].includes(slot)?'':(['five','circ'].includes(slot)?'circ':e.sl==='core'?'abs':'muscu')+(gym()?'_s':'');
const restOf=(e,slot,d)=>S.rest?.[fam(e,slot)]||d;
const item=(e,slot,sets,rest,x={})=>{const it={id:e.id,slot,rest:restOf(e,slot,rest),n:sets,cur:0,tried:[e.id],...x};it.log=quick(it)?Array.from({length:sets},()=>({k:0,r:it.sec||30})):logFor(e,sets);return it;};
const nset=it=>it.log.length, ndone=it=>it.log.filter(x=>x.d).length;
const work=it=>quick(it)?it.sec:it.log.reduce((a,x)=>a+(E[it.id].s?x.r:Math.min(x.r*(E[it.id].d||3),60)),0)/nset(it)*(E[it.id].side?1.7:1);
const secs=L=>L.reduce((a,i)=>a+nset(i)*(work(i)+i.rest)+(quick(i)?0:20),0);
const mins=L=>Math.max(1,Math.round(secs(L)/60));
// Programmes maison : o = version d'origine, b = version amelioree. [exercice, series, valeur]
const PROG={
 jambes:{n:'Jambes et fessiers',zone:'bas',ex:'heelpress',rest:20,
  o:[['lunge',1,25],['sumo',1,50],['latlunge',1,25],['sideleg',1,25],['squat',1,50],['calf1',1,25],['hydrant',1,25],['kneellift',1,25],['heelpress',1,25]],
  b:[['bulg',3,10],['sumo',3,20],['ballcurl',3,12,'bridge'],['latlunge',2,15],['heelpress',2,20],['hydrant',2,20],['calf1',2,15]],
  t:'Moins de répétitions, des mouvements plus durs, l’arrière des cuisses en plus, et sans élastique.'},
 abdos20:{n:'Abdos, ta vidéo',zone:'abs',ex:'bicycle',sec:30,rest:30,
  o:['scissors','flutter','bicycle','heeltap','situp','crunch','oblique*','spknee|1','spleg|1','scissors','flutter','bicycle','crunch','situp','crunch','oblique*','sideplank*','plank'],
  b:['deadbug','bicycle','revcrunch','heeltap','sideplank*','crunch','flutter','hollow','spknee*','plank'],br:15,
  t:'Moitié moins long : moins de repos, sans les doublons, avec le bas des abdos et le gainage.'},
 abdos10:{n:'Abdos 10 min, YouTube',zone:'abs',ex:'vsit',sec:45,rest:15,
  o:['legcircle|s','situp','bicycle','crunch','heeltap','revcrunch','vsit','toetap','scissors','legcircle|s'],
  b:['bicycle','heeltap','revcrunch','deadbug','sideplank*','toetap','hollow','plank'],br:15,
  t:'Plus de gainage et moins de flexions du buste répétées.'}
};
let progNow=null, modeNow='o';
function program(k,m){
  if(k.startsWith('m')&&S.mine[+k.slice(1)])return S.mine[+k.slice(1)].L.filter(x=>E[x.id]).map(x=>({id:x.id,slot:x.slot,rest:restOf(E[x.id],x.slot,x.rest),n:x.n,sec:x.sec,cur:0,tried:[x.id],log:prev('m:'+S.mine[+k.slice(1)].n,x.id,x.log.length)||x.log.map(y=>({k:y.k,r:y.r}))}));
  const P=PROG[k],key=k+m;
  if(P.sec)return P[m].map(s=>{const [id,one]=s.replace('*','').split('|'),n=E[id].side&&!one?2:1;return item(E[id],'circ',n,m==='b'?P.br:P.rest,{sec:P.sec,one:one==='1'});});
  return P[m].map(([id,n,r,alt])=>{const e=alt&&!has(E[id])?E[alt]:E[id];return {id:e.id,slot:e.sl,rest:restOf(e,e.sl,m==='b'?60:P.rest),n,cur:0,tried:[e.id],log:prev(key,e.id,n)||Array.from({length:n},()=>({k:isBand(e)?10:0,r}))};});
}
// Les chiffres de la derniere fois, pour ce programme precis
function prev(key,id,n){const x=hist().find(x=>x.prog===key&&x.log?.[id]?.length);return x&&pad(x.log[id].map(y=>({k:+y.k||0,r:+y.r||0})),n);}
let why='',zoneNow='tout';
const stretches=z=>ZONE[z].e.map(i=>item(E[i],'stretch',E[i].side?2:1,5,{sec:E[i].s}));
function build(){
  const d=S.dur, used=new Set(), out=[]; why='';
  let z=S.zone; if(z==='auto'){if(d===5)z='abs';else [z,why]=auto();} zoneNow=z;
  if(d===5)return five(ZONE[z].five);
  if(S.warm)for(const i of ZONE[z].w.slice(0,d>=30?3:2))out.push(item(E[i],'warm',1,5,{sec:Math.min(40,E[i].s||40)}));
  const end=S.stretch?stretches(z):[], room=d*60+45-secs(end), sets=d===10?2:3;
  const add=(e,s,n,rest)=>{if(!e)return;const it=item(e,s,n,rest);if(secs([...out,it])>room&&out.some(x=>!quick(x)))return;used.add(e.id);out.push(it);};
  if(S.skill&&d>=20){const g=ZONE[z].g.slice().sort((a,b)=>lastSlot(a)-lastSlot(b))[0];add(skillEx(g),g,3,60);}
  let q=ZONE[z].seq; if(S.light)q=q.filter(s=>!['squat','uni','hinge','calf','glut'].includes(s.split(':')[0]));
  if(!q.length)q=ZONE.haut.seq;
  for(const x of [...q,...q]){const [s,id]=x.split(':');const e=id&&has(E[id])&&!used.has(id)?E[id]:best(s,used);if(e)add(e,s,sets,s==='core'?30:d===10?45:gym()&&!e.iso?90:60);}
  // Plus assez d'exercices differents : une 4e serie plutot que du remplissage
  for(const it of out)if(!quick(it)&&nset(it)===3&&secs(out)+work(it)+it.rest<=room){const l=it.log[2];it.log.push({k:l.k,r:l.r});}
  if(mins(out.concat(end))<d-5)why='je n’ai pas plus d’exercices utiles avec ce matériel';
  return out.concat(end);
}
function five(ids){
  let L=ids.map(i=>E[i]).filter(e=>has(e)&&ready(e)).filter(e=>{for(const g in LADDER)if(LADDER[g].indexOf(e.id)>S.steps[g]+1)return false;return true});
  if(!L.length)L=[E.plank,E.deadbug]; L=L.map((e,i)=>[last(e.id),i,e]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
  const b1=L.find(band); if(L.some(e=>!band(e)))L=L.filter(e=>!band(e)||e===b1&&L.filter(x=>!band(x)).length<5);
  const out=[]; for(let i=0;i<12&&secs(out)<280;i++){const e=L[i%L.length];out.push(item(e,'five',1,15,{sec:Math.min(35,e.s||35),ids}));}
  return out;
}
function options(it){
  if(it.slot==='five')return (it.ids||[]).map(i=>E[i]).concat(pool(E[it.id].sl)).filter((e,i,a)=>has(e)&&a.indexOf(e)===i);
  if(it.slot==='circ')return pool('core');
  if(it.slot==='warm')return [E.jacks,E.poignets,E.legswing,E.armcirc,E.hingebw,E.squat,E.bridge,E.pike,E.climbers];
  if(it.slot==='stretch')return Object.values(E).filter(e=>e.sl==='stretch');
  if(LADDER[it.slot])return LADDER[it.slot].map(i=>E[i]).filter(has).concat(it.slot==='pull'?pool('pullV'):it.slot==='ls'?pool('core').concat(pool('ls').filter(e=>!LADDER.ls.includes(e.id))):pool('hs').filter(e=>!LADDER.hs.includes(e.id)).concat(pool('pushV')));
  return pool(it.slot).concat(it.slot==='squat'?pool('uni'):it.slot==='uni'?pool('squat'):it.slot==='glut'?pool('hinge'):it.slot==='pushV'&&!gym()?[E.pikepu,E.pike,E.pikebox].filter(has):[]);
}
function swap(list,i,to){
  const it=list[i], used=list.map(x=>x.id), c=options(it).filter(e=>e.id!==it.id).sort((a,b)=>band(a)-band(b));
  if(ndone(it)&&!quick(it)){ // series deja faites : on les garde et on ajoute le nouvel exercice juste apres
    const f=to?E[to]:c.find(e=>!used.includes(e.id)); if(!f){toast('Pas d’autre option avec ce matériel');return;}
    const left=nset(it)-ndone(it); it.log=it.log.filter(x=>x.d); const nw=item(f,it.slot,left,it.rest); nw.log=nw.log.slice(0,left); list.splice(i+1,0,nw); act.i=i+1; act.t=act.t?.k==='rest'?act.t:null;
    toast('On continue avec « '+f.n+' »',gym()?['hide',it.id,'Pas dans ma salle']:null); keep(); return render();
  }
  if(!to){let f=c.filter(e=>!used.includes(e.id)&&!it.tried.includes(e.id));
    if(!f.length){it.tried=[it.id];f=c.filter(e=>!used.includes(e.id));}
    if(!f.length){toast('Pas d’autre option avec ce matériel');return;} to=f[0].id;}
  const old=it.id,e=E[to],q=quick(it); it.id=to; it.tried.push(to); it.cur=0;
  if(q&&it.slot!=='circ')it.sec=Math.min(it.slot==='five'?35:40,e.s||40);
  it.log=it.slot==='stretch'||it.slot==='circ'?Array.from({length:e.side?2:1},()=>({k:0,r:it.sec})):q?[{k:0,r:it.sec}]:logFor(e,it.n);
  if(act?.t&&act.t.k!=='rest')arm(8);
  toast('Remplacé par « '+e.n+' »',gym()&&!q?['hide',old,'Pas dans ma salle']:null); keep(); render();
}
// Remet au format actuel une seance commencee avec l'ancienne version
if(act&&!act.L.every(x=>x.log&&E[x.id]))act=null; if(plan&&!plan.every(x=>x.log&&E[x.id]))plan=null;

// ---------- Rendu ----------
const nf=x=>String(+(+x).toFixed(2)).replace('.',',');
const thumb=(e,t=1)=>`<svg viewBox="${vbox(e)}" aria-hidden="true" style="background:${col(e)}">${figure(e,t)}</svg>`;
const icPlay=()=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${playing?'M8 6v12M16 6v12':'M8 5l11 7l-11 7z'}"/></svg>`;
const stage=(e,x='')=>`<div class="stage" style="background:${col(e)}">${x}<svg id="fig" data-ex="${e.id}" viewBox="${vbox(e)}" role="img" aria-label="${e.n}">${figure(e,playing?0:1)}</svg><button class="pp" data-a="play" id="play" aria-label="${playing?'Figer':'Animer'} le dessin">${icPlay()}</button></div>`;
const mus=e=>`<p class="mus"><b class="k1"></b>${e.p.map(m=>M[m]).join(', ')}${e.q.length?` <span><b class="k2"></b>${e.q.map(m=>M[m]).join(', ')}</span>`:''}</p>`;
const tips=e=>`<ul class="tips">${e.c.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const chip=(on,a,v,l)=>`<button class="chip" aria-pressed="${!!on}" data-a="${a}" data-v="${v}">${l}</button>`;
const setTxt=(e,x)=>(weighted(e)&&+x.k?(isBand(e)?'élast. '+nf(x.k):nf(x.k)+' kg')+' × ':'')+nf(x.r)+(e.s?' s':weighted(e)&&+x.k?'':' rép.');
const logTxt=(e,L)=>L.map(x=>setTxt(e,x)).join('  ·  ');
const amt=it=>{const e=E[it.id];if(quick(it))return it.sec+' s'+(nset(it)>1?' par côté':'');const a=it.log.map(x=>x.r),k=it.log.map(x=>+x.k);const same=new Set(a).size===1;return nset(it)+' × '+(same?a[0]:Math.min(...a)+' à '+Math.max(...a))+(e.s?' s':'')+(e.side?' par côté':'')+(weighted(e)&&k[0]?(isBand(e)?', élastique '+nf(k[0]):', '+nf(Math.max(...k))+' kg'):'')};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()};
const CW=['#ff5a4e','#ff9d5c','#ffd23f','#5fd68b','#4fdac6','#6cc4ff','#b8a0ff'];
const active=()=>{const s=new Set(hist().map(x=>dayKey(x.ts))),n=new Date();return Array.from({length:7},(_,j)=>{const d=new Date(n.getFullYear(),n.getMonth(),n.getDate()-6+j);return [d.toLocaleDateString('fr-FR',{weekday:'narrow'}),s.has(dayKey(d)),j===6]})};
function week(){const o=active();return `<div class="week" role="img" aria-label="${o.filter(x=>x[1]).length} jours actifs sur les 7 derniers">${o.map((x,i)=>`<i class="${x[2]?'td':''}" ${x[1]?`style="background:${CW[i]};color:#2a1440"`:''}>${x[0]}</i>`).join('')}</div>`;}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const figs=id=>{const e=E[id]||E.squat;return `<svg viewBox="${vbox(e)}" aria-hidden="true">${figure(e,1)}</svg>`};
const sons=()=>`<div class="seg">${VOL.map((_,v)=>chip(S.vol===v,'vol',v,['Muet','Doux','Normal','Fort'][v])).join('')}</div>`;
function vSeance(){
  const z=S.zone==='auto'?ZONE.auto:ZONE[S.zone], n=active().filter(x=>x[1]).length, today=active()[6][1];
  const e=E[z.ex], au=S.zone==='auto'&&S.dur!==5?auto():null;
  return `<header class="hero" style="background:${z.c}"><div><h1>${today?'Fait pour aujourd’hui\u00a0!':S.dur===5?'5 minutes, c’est déjà bien':n?'On remet ça\u00a0?':'On s’y met\u00a0?'}</h1></div><svg id="fig" data-ex="${e.id}" viewBox="${vbox(e)}" aria-hidden="true">${figure(e,1)}</svg></header>
  <section class="pad">${week()}
  <h2>Tu es où ?</h2><div class="seg">${[['h','Chez moi'],['s','À la salle'],['a','Ailleurs']].map(x=>chip(S.place===x[0],'place',...x)).join('')}</div>
  ${gym()?'':`<details ${gearOpen?'open':''} id="gear"><summary>Mon matériel (${S.equip[S.place].length})</summary><div class="chips">${Object.keys(GEAR).map(k=>chip(S.equip[S.place].includes(k),'gear',k,GEAR[k])).join('')}</div></details>`}
  <h2>Combien de minutes ?</h2><div class="seg six">${[5,10,20,30,45,60].map(d=>chip(S.dur===d,'dur',d,d)).join('')}</div>
  <h2>On travaille quoi ?</h2><div class="zones">${Object.keys(ZONE).map(k=>`<button data-a="zone" data-v="${k}" aria-pressed="${S.zone===k}" style="background:${ZONE[k].c}"><b>${ZONE[k].n}${k==='auto'&&au?`<small>${ZONE[au[0]].n}</small>`:''}</b><svg viewBox="${vbox(E[ZONE[k].ex])}" aria-hidden="true">${figure(E[ZONE[k].ex],1)}</svg></button>`).join('')}</div>
  <h2>Mes programmes</h2><div class="progs">${Object.keys(PROG).map(k=>`<button data-a="prog" data-v="${k}" style="background:${ZONE[PROG[k].zone].c}">${figs(PROG[k].ex)}<span><b>${PROG[k].n}</b><small>${[...new Set([mins(program(k,'o')),mins(program(k,'b'))])].join(' ou ')} min</small></span></button>`).join('')}${S.mine.map((x,i)=>`<button data-a="prog" data-v="m${i}" style="background:${(ZONE[x.zone]||ZONE.tout).c}">${figs(x.L[0]?.id)}<span><b>${esc(x.n)}</b><small>${x.L.length} exercices</small></span></button>`).join('')}</div>
  ${S.dur===5?'':`<h2>J’ajoute</h2><div class="chips">${chip(S.warm,'tog','warm','Échauffement')}${chip(S.stretch,'tog','stretch','Étirements')}${chip(S.skill,'tog','skill','Tractions, L-sit, handstand')}${chip(S.light,'tog','light','Jambes légères')}</div>`}
  <h2>Chrono</h2>${sons()}<div class="chips one" style="margin-top:10px">${chip(S.auto,'tog','auto','Départ automatique')}${navigator.audioSession?chip(S.loud,'loud','','Sonner en silencieux (coupe la musique)'):''}</div>
  </section><div class="cta"><button class="go" data-a="make">Voir ma séance</button></div>`;
}
function vPlan(){
  return `<header class="hero slim" style="background:${ZONE[zoneNow].c}"><div><button class="link" data-a="unplan">Retour</button><h1>${progNow?esc(progNow[0]==='m'?S.mine[+progNow.slice(1)]?.n:PROG[progNow].n):goalNow?'Objectif '+GOALN[goalNow]:ZONE[zoneNow].n}</h1><p>${mins(plan)} min</p></div></header><section class="pad">${progNow&&PROG[progNow]?`<div class="seg">${chip(modeNow==='o','mode','o','Comme avant')}${chip(modeNow==='b','mode','b','Améliorée')}</div>`:''}
  <ol class="list">${plan.map((it,i)=>{const e=E[it.id];return `<li><button class="th" data-a="opts" data-v="${i}" aria-label="Voir ${e.n}">${thumb(e)}</button><div><b>${e.n}</b><span>${amt(it)}</span></div><button class="sw" data-a="swap" data-v="${i}">Changer</button></li>`}).join('')}</ol>
  <div class="row">${progNow?'':'<button class="link" data-a="remake">Autres exercices</button>'}${progNow?.[0]==='m'?'<button class="link" data-a="delmine">Supprimer</button>':'<button class="link" data-a="savemine">Garder</button>'}</div></section><div class="cta"><button class="go" data-a="start">C’est parti !</button></div>`;
}
const stepper=(f,v,l,st)=>`<div class="st"><label for="in-${f}">${l}</label><div><button data-a="adj" data-f="${f}" data-v="${-st}" aria-label="${l.replace(/<.*/,'')} : moins">−</button><input id="in-${f}" data-f="${f}" inputmode="decimal" autocomplete="off" value="${+v?nf(v):''}" placeholder="0"><button data-a="adj" data-f="${f}" data-v="${st}" aria-label="${l.replace(/<.*/,'')} : plus">+</button></div></div>`;
function editor(it,e){
  const c=it.log[it.cur],p=lastLog(e.id),top=p&&!e.s&&weighted(e)&&!isBand(e)&&p.L.every(x=>+x.r>=e.r[1])&&!ndone(it)&&!it.up;
  const hd=!gym()&&p&&!e.s&&!ndone(it)&&!p.L.some(x=>+x.k)&&p.L.every(x=>+x.r>=rng(e)[1])&&harder(e);
  return `
  ${top?`<button class="up" data-a="up">Passer à +${nf(step(e))} kg</button>`:''}
  ${hd?`<button class="up" data-a="harder" data-v="${hd.id}">Plus dur : ${hd.n}</button>`:''}
  <div class="ed">${weighted(e)?stepper('k',c.k,isBand(e)?'Élastique':'Poids (kg)',step(e)):''}${stepper('r',c.r,e.s?'Secondes':`Répétitions <i>${rng(e).join(' à ')}</i>`,e.s?5:1)}</div>
  <ol class="sets">${it.log.map((x,j)=>`<li><button data-a="sel" data-v="${j}" class="${x.d?'d':''}" aria-label="Série ${j+1}, ${setTxt(e,x)}${x.d?', faite':''}" aria-pressed="${j===it.cur}"><small>Série ${j+1}</small><b id="s${j}">${setTxt(e,x)}</b></button></li>`).join('')}<li><button data-a="addset" class="pl" aria-label="Ajouter une série">+</button></li>${nset(it)>1&&!it.log[nset(it)-1].d?'<li><button data-a="rmset" class="pl" aria-label="Retirer une série">−</button></li>':''}</ol>`;
}
const tile=(a,l,p,x='')=>`<button data-a="${a}" ${x}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>${l}</button>`;
function vAct(){
  const it=act.L[act.i],e=E[it.id],k=act.t?.k,r=k==='rest',w=k==='work',g=k==='ready',pz=act.t?.paused!=null,q=quick(it),timed=q||e.s,c=it.log[it.cur];
  const tot=act.L.reduce((a,x)=>a+nset(x),0),dn=act.L.reduce((a,x)=>a+ndone(x),0),firstKg=act.L.find(x=>!quick(x)&&E[x.id].kg)===it;
  const two='<button class="go alt2" data-a="pause">Pause</button>';
  return `<div class="bar"><i style="width:${dn/tot*100}%"></i></div>`+stage(e,`<button class="pp snd" data-a="vol" data-v="next" aria-label="Son : ${VN[S.vol]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10z${['M17 9.5l5 5M22 9.5l-5 5','M16.5 10a3 3 0 0 1 0 4','M16.5 10a3 3 0 0 1 0 4M18.8 7.5a6.5 6.5 0 0 1 0 9','M16.5 10a3 3 0 0 1 0 4M18.8 7.5a6.5 6.5 0 0 1 0 9M21 5a10 10 0 0 1 0 14'][S.vol]}"/></svg></button>`)+`<section class="pad act">
  ${k?`<div class="rest ${w&&!pz?'on':''}"><div><span>${pz?'En pause':g?'Place-toi':w?'C’est parti':'Repos'}</span><strong id="clock"></strong></div>${r?'<button data-a="add" data-v="-15" aria-label="15 secondes de repos en moins">−15</button><button data-a="add" data-v="15" aria-label="15 secondes de repos en plus">+15</button>':''}</div>`:''}
  <h1>${e.n}</h1>${(x=>x?`<p class="sub">${x}</p>`:'')([q&&nset(it)>1&&`Côté ${it.cur+1} sur 2`,!q&&e.side&&'Les deux côtés',(q||g)&&!w&&c.r+' s'].filter(Boolean).join(', '))}
  ${flips(it)?`<p class="last" id="side">${act.t?.half?'Change de côté':'Change de côté à la moitié'}</p>`:''}
  
  ${q||w||g?'':editor(it,e)}
  ${gym()&&firstKg&&!ndone(it)?'<p class="note">Commence par 1 ou 2 séries légères.</p>':''}
  ${tips(e)}${mus(e)}
  <button class="alt" data-a="stop">Terminer la séance</button></section>
  <div class="cta ctact"><div class="tiles">${tile('prev','Précédent','M15 5l-7 7l7 7',act.i||ndone(it)?'':'disabled')}${tile('list','Programme','M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01')}${tile('opts','Changer','M4 9h14l-4-4M20 15H6l4 4',`data-v="${act.i}"`)}${tile('next','Passer','M9 5l7 7l-7 7')}</div>${pz?'<button class="go" data-a="unpause">Reprendre</button>':r?(flows()?two:'')+`<button class="go" data-a="skiprest">${timed?'Commencer':'Je reprends'}</button>`:g?'<button class="go alt2" data-a="unready">Attendre</button><button class="go" data-a="now">Commencer</button>':w?two+'<button class="go" data-a="did">Fini</button>':timed?'<button class="go" data-a="work">Lancer le chrono</button>':'<button class="go" data-a="did">Série faite</button>'}</div>`;
}
const real=()=>act.L.filter(x=>ndone(x));
function vEnd(){
  const L=real(),n=L.length,m=Math.max(1,Math.round((act.end-act.start)/6e4)),series=L.filter(x=>!quick(x));
  return (n?`<header class="hero win" style="background:#ffd23f"><div><h1>Bravo, c’est dans la poche !</h1><p>${m} min, ${n} exercice${n>1?'s':''}</p></div><svg id="fig" data-ex="jacks" viewBox="${vbox(E.jacks)}" aria-hidden="true">${figure(E.jacks,1)}</svg>${playing?Array.from({length:22},(_,i)=>`<u style="left:${(i*41)%100}%;background:${CW[i%7]};animation-delay:${(i%8)*.12}s"></u>`).join(''):''}</header>`:'')+`<section class="pad end">${n?`${series.length?`<ul class="sum">${series.map(x=>`<li><b>${E[x.id].n}</b><span>${logTxt(E[x.id],x.log.filter(y=>y.d))}</span></li>`).join('')}</ul>`:''}
  ${act.L.some(x=>x.slot==='stretch')?'':'<button class="alt" data-a="relax">Ajouter des étirements</button>'}<h2>C’était comment ?</h2><div class="seg">${[['-','Trop dur'],['=','Bien'],['+','Trop facile']].map(x=>`<button class="chip" data-a="feel" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`:'<h1>Rien de validé pour l’instant</h1>'}<div class="row"><button class="link" data-a="resume">Reprendre</button><button class="link" data-a="drop">Quitter</button></div></section>`;
}
function vGoals(){
  return `<section class="pad"><h1>Tes trois objectifs</h1>${Object.keys(LADDER).map(g=>{const s=S.steps[g],L=LADDER[g];return `<article><h2>${GOALN[g]}</h2><ol class="lad">${L.map((id,i)=>`<li class="${i<s?'ok':i===s?'cur':''}"><button data-a="step" data-g="${g}" data-v="${i}" aria-pressed="${i===s}">${thumb(E[id])}<b>${E[id].n}</b><small>${i<s?'Validé':E[id].goal||'3 × 10'}</small></button></li>`).join('')}</ol><div class="two">${s<L.length-1?`<button class="alt" data-a="step" data-g="${g}" data-v="${s+1}">Palier réussi</button>`:''}<button class="alt" data-a="goal5" data-v="${g}">M’entraîner 5 min</button></div></article>`}).join('')}<p class="note">Vérifie toujours la fixation de la barre et des anneaux.</p></section>`;
}
// Materiel de chaque exercice, pour le filtre de la liste (deduit de need, du lieu et du dessin)
const MAT={sans:'Sans matériel',tapis:'Tapis de yoga',poids:'Poids 3 kg',elast:'Élastiques',ballon:'Grand ballon',anneaux:'Anneaux',barre:'Barre de traction',appui:'Chaise ou support',halt:'Haltères et barres (salle)',mach:'Machines (salle)',poulie:'Poulies (salle)',cardio:'Cardio (salle)'};
const mats=e=>{
  if(e._m)return e._m; const p=e.pr||{},n=e.need||[],o=[...n.filter(x=>x!=='tapis')],home=e.w.includes('h'),salle=e.w.includes('s');
  if(p.mat)o.push('tapis');
  if((p.bench||p.blocks)&&home)o.push('appui'); else if(home&&!n.length)o.push('sans');
  if(home&&e.kg&&!n.length)o.push('poids');
  if(e.id==='scap')o.push('barre');
  if(salle&&(p.db||p.kb||p.hipw||e.kg&&home))o.push('halt');
  if(p.cable&&e.sl!=='cardio'||p.cableF||p.cabF)o.push('poulie');
  if(e.sl==='cardio'&&!home)o.push('cardio');
  else if(!home&&!o.length)o.push('mach');
  return e._m=[...new Set(o)];
};
let matF=[];
const inGoal=(e,g)=>LADDER[g].includes(e.id)||GOAL5[g].includes(e.id)||e.sl===g;
function vLib(){
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const L=Object.values(E).filter(e=>(!filt||(LADDER[filt]?inGoal(e,filt):e.p.includes(filt)||e.q.includes(filt)))&&(!matF.length||mats(e).some(m=>matF.includes(m)))&&(!q||norm(e.n).includes(norm(q))));
  return `<section class="pad"><h1>${L.length} exercice${L.length>1?'s':''}</h1><input id="q" type="search" placeholder="Chercher un exercice" aria-label="Chercher un exercice"><p class="flab" id="lmu">Muscle ou objectif</p><div class="chips scroll" role="group" aria-labelledby="lmu">${chip(!filt,'filt','','Tous')}${Object.keys(LADDER).map(g=>chip(filt===g,'filt',g,GOALN[g])).join('')}${Object.keys(M).map(m=>chip(filt===m,'filt',m,M[m])).join('')}</div><p class="flab" id="lma">Matériel</p><div class="chips scroll" role="group" aria-labelledby="lma">${chip(!matF.length,'matf','','Tout')}${Object.keys(MAT).map(m=>chip(matF.includes(m),'matf',m,MAT[m])).join('')}</div><div class="grid">${L.map(e=>`<button data-a="show" data-v="${e.id}">${thumb(e)}<b>${e.n}</b></button>`).join('')||'<p>Aucun exercice avec ces filtres.</p><button class="alt" data-a="clearf">Tout effacer</button>'}</div>${Object.keys(S.hidden).some(k=>S.hidden[k])?'<button class="link" data-a="unhide">Remettre les machines absentes de ma salle</button>':''}</section>`;
}
function vHist(){
  const h=hist(),seen={}; for(const x of h)for(const i in x.log||{})if(E[i]&&weighted(E[i])&&!isBand(E[i])){const k=Math.max(...x.log[i].map(y=>+y.k||0));if(k)(seen[i]=seen[i]||[]).push(k);}
  const ch=Object.keys(seen);
  return `<section class="pad"><h1>${h.length?h.length+(h.length>1?' séances':' séance'):'Ta première séance t’attend'}</h1>${week()}
  ${ch.length?`<h2>Mes charges</h2><ul class="load">${ch.map(i=>{const a=seen[i],mx=Math.max(...a),d=a[0]-a[a.length-1];return `<li><button data-a="show" data-v="${i}">${E[i].n}</button><div><i style="width:${a[0]/mx*100}%;background:${col(E[i])}"></i></div><b>${nf(a[0])} kg</b><small>${d>0?'+'+nf(d)+' kg depuis le début':a.length>1?'stable':'première fois'}</small></li>`}).join('')}</ul>`:''}
  ${h.length?`<h2>Journal</h2><ul class="hist">${h.slice(0,60).map(x=>`<li><div><b>${new Date(+x.ts).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</b><span>${ZONE[x.zone]?.n||'Séance'}, ${+x.dur||1} min, ${({s:'salle',h:'chez toi',a:'ailleurs'})[x.place]||''}</span><details><summary>Détail</summary><small>${(x.ex||[]).filter(i=>E[i]).map(i=>E[i].n+(x.log?.[i]?' ('+logTxt(E[i],x.log[i])+')':'')).join(', ')}</small></details></div><button class="link" data-a="del" data-v="${H.indexOf(x)}">Supprimer</button></li>`).join('')}</ul>`:'<p>Cinq minutes suffisent pour colorier la case du jour.</p><button class="alt" data-a="five">Faire 5 min d’abdos</button>'}</section>`;
}
function render(top){
  const ys=[...document.querySelectorAll('.scroll')].map(x=>x.scrollLeft);
  const v=act?(act.end?vEnd():vAct()):plan?vPlan():{seance:vSeance,goals:vGoals,lib:vLib,hist:vHist}[tab]();
  $('app').innerHTML=v; $('nav').hidden=!!(act||plan);$('sync').hidden=act||plan||tab!=='hist';
  document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===tab?'page':'false'));
  document.querySelectorAll('.lad .cur').forEach(c=>c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-60);
  document.querySelectorAll('.scroll').forEach((x,i)=>{if(ys.length)x.scrollLeft=ys[i]||0;else{const o=x.querySelector('[aria-pressed=true]');if(o)x.scrollLeft=o.offsetLeft-x.offsetLeft-16;}});
  if($('q'))$('q').value=q; clock(); if(top)scrollTo(0,0);
}
let undo=null;
function toast(m,b){const t=$('toast');t.textContent=m;if(b){const x=document.createElement('button');x.dataset.a=b[0];x.dataset.v=b[1];x.textContent=b[2];t.append(' ',x);}t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,6000);}
function sheet(h){$('sheet').innerHTML=h+'<button class="alt" data-a="close">Fermer</button>';$('dlg').showModal();$('dlg').scrollTop=0;}

// ---------- Seance en cours ----------
let ac;
// Sons doux a l'attaque, un peu plus aigus que la musique pour ressortir sans crier, plafonnes a 55 %
const VOL=[0,.12,.3,.55], VN=['muet','doux','normal','fort'];
const sound=()=>{try{if(navigator.audioSession)navigator.audioSession.type=S.loud?'playback':'ambient';}catch{}try{ac=ac||new AudioContext();ac.resume();}catch{}awake();};
const NOTE={tick:[[880,0]],go:[[784,0],[1175,.22]],end:[[1175,0],[784,.22]],half:[[988,0],[988,.28]],win:[[784,0],[988,.22],[1175,.44]]};
function play(n){
  const v=VOL[S.vol]??VOL[1]; if(v&&ac)try{if(ac.state!=='running')ac.resume();for(const [f,d] of NOTE[n]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(n==='tick'?v*.7:v,t+.03);g.gain.linearRampToValueAtTime(0,t+.24);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.26);}}catch{}
  if(n==='tick')return; try{navigator.vibrate?.(n==='half'?[80,80,80]:150)}catch{}
  const f=$('flash');f.className='';void f.offsetWidth;f.className=n;
}
let lock=null; async function awake(){try{if(act&&!act.end&&!lock&&document.visibilityState==='visible'){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null);}}catch{lock=null}}
const sleep=()=>{try{lock?.release()}catch{}lock=null};
document.addEventListener('visibilitychange',awake);
const timer=(k,s)=>{act.t={k,end:Date.now()+s*1000,tot:s};lastS=0;}; let lastS=0;
const flows=()=>S.auto&&act&&!act.end&&(quick(act.L[act.i])||!!E[act.L[act.i].id].s);
const arm=s=>{if(flows())timer('ready',s);else act.t=null;};
// Exercice a deux cotes fait en une seule fois : on change a mi-temps
const flips=it=>quick(it)&&E[it.id].side&&nset(it)===1&&!it.one;
const go=()=>{const it=act.L[act.i];timer('work',it.log[it.cur].r||10);};
function did(){
  const it=act.L[act.i],c=it.log[it.cur]; c.d=1; let j=it.log.findIndex(x=>!x.d);
  if(j>=0)it.cur=j; else {
    const lf=x=>ndone(x)<nset(x)&&!x.skip;let n=act.L.findIndex((x,k)=>k>act.i&&lf(x));if(n<0)n=act.L.findIndex(lf);
    if(n<0){act.t=null;act.end=Date.now();play('win');sleep();keep();return render(true);} act.i=n;
  }
  timer('rest',it.rest);act.t.f=fam(E[it.id],it.slot); keep(); render(true);
}
function clock(){
  const t=act?.t; if(!t||act.end)return; const s=Math.ceil((t.paused??t.end-Date.now())/1000);
  if(s<=0&&!t.paused){
    if(t.k==='work'){play('end');did();return;}
    play('go');
    if(t.k==='ready'||flows()){go();keep();render();return;}
    act.t=null;keep();if(document.activeElement?.dataset?.f){document.querySelector('.rest')?.remove();document.querySelector('.go').textContent='Je reprends';}else render();
    return;
  }
  const c=$('clock'); if(c)c.textContent=s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s+' s';
  if(t.paused||s===lastS)return; lastS=s;
  if(s<=3)play('tick');
  if(t.k==='work'&&flips(act.L[act.i])&&!t.half&&s<=t.tot/2){t.half=1;play('half');const h=$('side');if(h)h.textContent='Change de côté';}
}
setInterval(clock,250);
function finish(f){
  const n=real(), now=Date.now(), log={};
  for(const i of n)if(!quick(i))log[i.id]=(log[i.id]||[]).concat(i.log.filter(x=>x.d).map(x=>({k:+x.k||0,r:+x.r||0})));
  const x={id:'s'+now.toString(36),ts:act.end,m:now,place:S.place,zone:act.zone||'tout',kind:act.L[0].slot==='five'?'five':'full',prog:act.prog||'',dur:Math.max(1,Math.round((act.end-act.start)/6e4)),ex:[...new Set(n.map(i=>i.id))],sl:[...new Set(n.map(i=>quick(i)?E[i.id].sl:i.slot))],log,feel:f};
  H.push(x); S.bias=Math.max(-2,Math.min(4,S.bias+(f==='+'?2:f==='-'?-2:0))); act=null; tab='hist'; saveS(); pushH(x); render(true); toast('Séance enregistrée');
}
// Modifie la serie affichee ; la premiere fois, la valeur se reporte sur les series suivantes identiques
function setv(f,v){
  const it=act.L[act.i],c=it.log[it.cur],o=c[f]; c[f]=Math.max(0,Math.min(999,v)); if(f==='r'&&!c.r)c.r=0;
  if(f==='k'&&!lastLog(it.id))it.log.forEach((x,j)=>{if(j>it.cur&&!x.d&&x.k===o)x.k=c[f];});
  it.log.forEach((x,j)=>{if($('s'+j))$('s'+j).textContent=setTxt(E[it.id],x);}); if($('num'))$('num').textContent=c.r+' s'; keep();
}
let gearOpen=false, goalNow='';
const cur=()=>act.L[act.i];
const A={
  place(v){S.place=v;saveS();render()}, dur(v){S.dur=+v;saveS();render()}, zone(v){S.zone=v;saveS();render()}, tog(v){S[v]=!S[v];saveS();render()},
  gear(v){gearOpen=true;const L=S.equip[S.place];S.equip={...S.equip,[S.place]:L.includes(v)?L.filter(x=>x!==v):[...L,v]};saveS();render()},
  prog(v){progNow=v;modeNow='o';goalNow='';why='';zoneNow=PROG[v]?PROG[v].zone:ZONE[S.mine[+v.slice(1)].zone]?S.mine[+v.slice(1)].zone:'tout';plan=program(v,'o');render(true)},
  mode(v){modeNow=v;plan=program(progNow,v);render()},
  savemine(){sheet(`<h2>Garder ce programme</h2><label for="pname">Son nom</label><input id="pname" maxlength="40" value="${progNow?esc(PROG[progNow].n)+', ma version':ZONE[zoneNow].n}"><button class="go" data-a="saveok">Enregistrer</button>`)},
  saveok(){const n=$('pname').value.trim()||'Mon programme';$('dlg').close();S.mine=[...S.mine,{n,zone:zoneNow,L:plan.map(x=>({id:x.id,slot:x.slot,rest:x.rest,n:x.n,sec:x.sec||0,log:x.log.map(y=>({k:y.k,r:y.r}))}))}];saveS();toast('Ajouté à tes programmes')},
  delmine(){const i=+progNow.slice(1);S.gone=S.mine[i];S.mine=S.mine.map((x,j)=>j===i?null:x).filter(Boolean);plan=null;progNow=null;saveS();render(true);toast('Programme supprimé',['backmine','','Annuler'])},
  backmine(){if(S.gone){S.mine=[...S.mine,S.gone];S.gone=null;saveS();$('toast').hidden=true;render()}},
  make(){goalNow='';progNow=null;plan=build();render(true)}, unplan(){plan=null;render(true)},
  remake(){plan.forEach((it,i)=>{if(LADDER[it.slot]||quick(it)&&it.slot!=='five')return;const c=options(it).filter(e=>e.id!==it.id&&!it.tried.includes(e.id)&&!plan.some(x=>x.id===e.id)&&!e.iso===!E[it.id].iso);if(!c.length){it.tried=[it.id];return;}const e=c[0];it.id=e.id;it.tried.push(e.id);if(quick(it)){it.sec=Math.min(35,e.s||35);it.log=[{k:0,r:it.sec}];}else it.log=logFor(e,it.n);});render(true)},
  start(){act={L:plan,i:0,t:null,start:Date.now(),end:0,zone:zoneNow,prog:progNow?(PROG[progNow]?progNow+modeNow:'m:'+S.mine[+progNow.slice(1)].n):''};plan=null;sound();keep();render(true)},
  five(){zoneNow='abs';why='';goalNow='';progNow=null;plan=five(ZONE.abs.five);tab='seance';render(true)},
  goal5(v){goalNow=v;progNow=null;why='';zoneNow=v==='ls'?'abs':v==='hs'?'haut':'dos';plan=five(GOAL5[v]);render(true)},
  list(){sheet(`<h2>Programme</h2><ol class="list prg">${act.L.map((x,i)=>{const e=E[x.id],f=ndone(x)===nset(x);return `<li class="${i===act.i?'cur':''}"><button data-a="goto" data-v="${i}" ${f?'disabled':''}>${thumb(e)}<span><b>${e.n}</b><small>${f?'Fait':ndone(x)?ndone(x)+' sur '+nset(x)+' faites':amt(x)}</small></span></button></li>`}).join('')}</ol>`)},
  goto(v){$('dlg').close();const on=act.t;act.i=+v;const it=cur();delete it.skip;it.cur=Math.max(0,it.log.findIndex(x=>!x.d));if(on)arm(8);keep();render(true)},
  swap(v){sound();swap(act?act.L:plan,+v)},
  opts(v){if(act?.t&&act.t.paused==null&&(act.t.k!=='rest'||flows()))A.pause();pick=+v;const L=act?act.L:plan,it=L[pick],e=E[it.id],us=L.map(x=>x.id),alt=options(it).filter(x=>x.id!==it.id).sort((a,b)=>us.includes(a.id)-us.includes(b.id)||band(a)-band(b));sheet((act?'<h2>Remplacer par</h2>':`<h2>${e.n}</h2><div class="stage" style="background:${col(e)}"><svg id="fig2" data-ex="${e.id}" viewBox="${vbox(e)}">${figure(e,1)}</svg></div>${mus(e)}${tips(e)}<h2>Remplacer par</h2>`)+`<div class="grid">${alt.map(x=>`<button data-a="pick" data-v="${x.id}">${thumb(x)}<b>${x.n}</b></button>`).join('')||'<p>Pas d’autre option avec ce matériel.</p>'}</div>${!act&&L.length>1?'<button class="link" data-a="rm">Retirer cet exercice de la séance</button>':''}`)},
  rm(){$('dlg').close();plan.splice(pick,1);render()},
  pick(v){$('dlg').close();swap(act?act.L:plan,pick,v)},
  hide(v){S.hidden={...S.hidden,[v]:true};saveS();toast('« '+E[v].n+' » ne sera plus proposé à la salle',['show1',v,'Annuler'])},
  show1(v){S.hidden={...S.hidden,[v]:false};saveS();$('toast').hidden=true}, unhide(){S.hidden={};saveS();render()},
  work(){sound();timer('ready',5);keep();render()}, now(){sound();go();keep();render()}, unready(){act.t=null;keep();render()},
  pause(){const t=act.t;if(t&&t.paused==null)t.paused=Math.max(1000,t.end-Date.now());keep();render()},
  unpause(){sound();const t=act.t;if(t?.paused!=null){t.end=Date.now()+t.paused;delete t.paused;}lastS=0;keep();render()},
  loud(){S.loud=!S.loud;saveS();render();sound();setTimeout(()=>play('go'),150)},
  vol(v){S.vol=v==='next'?(S.vol+1)%4:+v;saveS();render();sound();if(act)toast('Son '+VN[S.vol]);setTimeout(()=>play('go'),60)},
  did(){sound();did()}, skiprest(){sound();arm(3);keep();render()}, add(v){
    const t=act.t,n=Math.max(10,Math.min(240,(t.tot===10&&+v>0?0:t.tot)+ +v)),dx=n-t.tot;t.tot=n;
    if(t.paused!=null)t.paused=Math.max(1000,t.paused+dx*1000);else t.end+=dx*1000;lastS=0;
    if(t.f){S.rest={...S.rest,[t.f]:n};act.L.forEach(x=>{if(fam(E[x.id],x.slot)===t.f)x.rest=n});saveS();toast('Repos : '+n+' s pour la suite');}
    keep();clock()},
  adj(v,b){const f=b.dataset.f,it=cur();setv(f,(+it.log[it.cur][f]||0)+ +v);$('in-'+f).value=nf(it.log[it.cur][f])},
  sel(v){const it=cur();it.cur=+v;delete it.log[+v].d;keep();render()},
  addset(){const it=cur(),l=it.log[nset(it)-1];it.log.push({k:l.k,r:l.r});if(it.log[it.cur].d)it.cur=nset(it)-1;keep();render()},
  rmset(){const it=cur();it.log.pop();it.cur=Math.min(it.cur,nset(it)-1);keep();render()},
  harder(v){swap(act.L,act.i,v)},
  up(){const it=cur(),e=E[it.id];it.up=1;it.log.forEach(x=>{x.k=+x.k+step(e);x.r=e.r[0]});keep();render()},
  prev(){act.t=null;let it=cur();if(!ndone(it)&&act.i){act.i--;it=cur();}for(let j=nset(it)-1;j>=0;j--)if(it.log[j].d){delete it.log[j].d;it.cur=j;break;}keep();render(true)},
  next(){const on=act.t;act.t=null;cur().skip=1;const n=act.L.findIndex((x,k)=>k>act.i&&ndone(x)<nset(x));if(n>=0){act.i=n;delete cur().skip;if(on)arm(5);}else{act.end=Date.now();sleep();}keep();render(true)},
  stop(){act.t=null;act.end=Date.now();sleep();keep();render(true)},
  resume(){act.end=0;const i=act.L.findIndex(x=>ndone(x)<nset(x));if(i<0){act.i=act.L.length-1;A.prev();}else{act.i=i;cur().cur=cur().log.findIndex(x=>!x.d);}keep();render(true)},
  relax(){act.L=real().concat(stretches(ZONE[act.zone]?act.zone:'tout'));act.i=act.L.findIndex(x=>x.slot==='stretch');act.end=0;keep();render(true)},
  drop(){act=null;keep();render(true)}, feel(v){finish(v)},
  step(v,b){S.steps={...S.steps,[b.dataset.g]:+v};saveS();render()}, filt(v){filt=v;render()}, matf(v){matF=!v?[]:matF.includes(v)?matF.filter(x=>x!==v):[...matF,v];render()}, clearf(){filt='';matF=[];q='';render()},
  show(v){const e=E[v],p=lastLog(v);sheet(`<h2>${e.n}</h2><div class="stage" style="background:${col(e)}"><svg id="fig2" data-ex="${v}" viewBox="${vbox(e)}">${figure(e,1)}</svg></div>${p?`<p class="last">La dernière fois : ${logTxt(e,p.L)}</p>`:''}${mus(e)}${tips(e)}`)},
  del(v){const x=H[+v];x.del=true;x.m=Date.now();keep();pushH(x);render();undo=x;toast('Séance supprimée',['undel','','Annuler'])},
  undel(){if(undo){undo.del=false;undo.m=Date.now();keep();pushH(undo);undo=null;$('toast').hidden=true;render()}},
  play(){playing=!playing;$('play').innerHTML=icPlay();$('play').ariaLabel=(playing?'Figer':'Animer')+' le dessin'}, close(){$('dlg').close()},
  tab(v){tab=v;$('toast').hidden=true;render(true)}
};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.v,b);else if(ev.target===$('dlg'))$('dlg').close();});
document.addEventListener('input',ev=>{
  const f=ev.target.dataset?.f; if(f&&act)setv(f,parseFloat(ev.target.value.replace(',','.'))||0);
  if(ev.target.id==='q'){q=ev.target.value;const p=ev.target.selectionStart;render();$('q').focus();try{$('q').setSelectionRange(p,p)}catch{}}
});
document.addEventListener('focusin',ev=>{if(ev.target.dataset?.f)ev.target.select();});
document.addEventListener('toggle',ev=>{if(ev.target.id==='gear')gearOpen=ev.target.open;},true);
$('dlg').addEventListener('close',()=>$('sheet').replaceChildren());

// ---------- Animation ----------
let ph=0,lt=0;
function frame(now){
  const dt=Math.min(.1,(now-lt)/1000);lt=now;
  const s=$('fig2')||$('fig'); if(s&&playing){const e=E[s.dataset.ex];ph+=dt/(e.d||(e.s?4:2.8));
    const x=ph%1; s.innerHTML=figure(e,e.loop?x:e.id==='neg'?(x<.85?x/.85:1-(x-.85)/.15):(1-Math.cos(x*2*Math.PI))/2);}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if(act?.t&&act.t.paused==null&&act.t.end<Date.now())act.t=null;
render(); state(); if(window.claude?.use)connect();
}
