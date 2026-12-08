const NAME="pwa-facture-ln-ia-v1";
const FILES=["./","./index.html","./style.css","./app.js","./core.js","./manifest.webmanifest","./icone-192.png","./icone-512.png","./exemples/F-103-scan-fictif.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("pwa-facture-ln-ia-")&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==self.location.origin||!FILES.some(f=>new URL(f,self.registration.scope).href===u.href))return;
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
});
