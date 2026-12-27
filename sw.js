// Busca a versão nova quando há internet; sem sinal (ou com sinal lento), abre a última salva.
const C='maravilha-v25', A=['./','estilo.css','app.js','dados.js','guia.js','formularios.js','patrocinadores.svg','img/van-dia.jpg','img/van-noite.jpg','vendor/leaflet.js','vendor/leaflet.css','logo.svg','espiral.svg','folhas.svg','coral.svg','ondas.svg','icon-192.png','fonts/kamino.woff2','fonts/comum-regular.woff2','fonts/comum-bold.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('maravilha-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url); if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')) return;
  const rede=fetch(r).then(async x=>{if(x.ok)await (await caches.open(C)).put(r,x.clone());return x});
  e.waitUntil(rede.catch(()=>{}));
  const salvo=()=>caches.match(r,{ignoreSearch:true});
  const limite=new Promise(ok=>setTimeout(ok,2500)).then(salvo);
  e.respondWith(Promise.race([rede,limite.then(x=>x||rede)]).catch(async()=>await salvo()||Response.error()));
});
