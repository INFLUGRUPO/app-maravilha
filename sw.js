// Busca a versão nova quando há internet; sem sinal (ou com sinal lento), abre a última salva.
const C='maravilha-v1', A=['./','dados.js','logo.svg','maravilha-sun.png','maravilha-waves.png','icon-192.png','fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-500-normal.woff2','fonts/barlow-latin-700-normal.woff2','fonts/big-shoulders-display-latin-800-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('maravilha-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin) return;
  const rede=fetch(r).then(async x=>{if(x.ok)(await caches.open(C)).put(r,x.clone());return x});
  e.waitUntil(rede.catch(()=>{}));
  const salvo=()=>caches.match(r,{ignoreSearch:true});
  const limite=new Promise(ok=>setTimeout(ok,2500)).then(salvo);
  e.respondWith(Promise.race([rede,limite.then(x=>x||rede)]).catch(async()=>await salvo()||Response.error()));
});
