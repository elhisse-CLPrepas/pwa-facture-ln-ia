const NAME="pwa-facture-ln-ia-v6";
const FILES=["./","./index.html","./style.css","./assets/logo-LN-IA.png","./assets/prof-el-hisse.png","./app.js","./navigation.js","./core.js","./documents.js","./workshop.js","./manifest.webmanifest","./icone-192.png","./icone-512.png","./exemples/F-103-scan-fictif.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("pwa-facture-ln-ia-")&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 u.hash=""; // La navigation par étapes ne change pas la ressource à mettre en cache.
 if(e.request.method!=="GET"||u.origin!==self.location.origin||!(FILES.some(f=>new URL(f,self.registration.scope).href===u.href)||u.href.startsWith(new URL("./vendor/",self.registration.scope).href)))return;
 e.respondWith((async()=>{
  const cache=await caches.open(NAME);
  try{
   const response=await fetch(e.request,{cache:"no-cache"});
   if(response.ok){try{await cache.put(u.href,response.clone());}catch{/* La réponse réseau reste utilisable si le cache est plein. */}}
   return response;
  }catch{
   const saved=await cache.match(u.href);
   return saved||new Response("Ressource hors connexion indisponible.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
  }
 })());
});
