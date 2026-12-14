/* Guarda la app en el dispositivo para que funcione sin internet.
   Al cambiar cualquier archivo, sube la VERSION para que se actualice. */
const VERSION='juegos-lourdes-v1';
const FILES=['./','index.html','estilos.css','manifest.webmanifest','icono-192.png','icono-512.png','icono-maskable-512.png',
  'js/base.js','js/cuentas.js','js/series.js','js/parejas.js','js/compra.js','js/rapido.js','js/intruso.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  // fuentes de Google: se guardan la primera vez que se usan
  if(url.hostname.endsWith('googleapis.com')||url.hostname.endsWith('gstatic.com')){
    e.respondWith(caches.open(VERSION).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{c.put(e.request,res.clone());return res}))));
    return;
  }
  // archivos de la app: primero internet (para coger novedades) y si no hay, lo guardado
  e.respondWith(fetch(e.request).then(res=>{const copy=res.clone();caches.open(VERSION).then(c=>c.put(e.request,copy));return res}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
