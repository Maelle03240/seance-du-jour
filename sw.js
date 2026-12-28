// Marche hors connexion. Page : reseau d'abord, copie locale sinon.
const C='seance-8c67efe2';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('seance-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
  const net=()=>fetch(q).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,k)))}return r});
  e.respondWith(q.mode==='navigate'?net().catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./'))):caches.match(q).then(r=>r||net()));
});
