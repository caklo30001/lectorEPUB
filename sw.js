const V='lector-1797799113';
const SHELL=['./','index.html','jszip.min.js','manifest.webmanifest','icon-192.png','icon-512.png','dict.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='lector-fuentes'&&k!=='lector-compartidos').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/compartir')){
    // libros enviados desde «Compartir / Enviar a» de Android
    e.respondWith((async()=>{
      try{const fd=await e.request.formData();const c=await caches.open('lector-compartidos');let i=0;
        for(const f of fd.getAll('libros')){if(f&&f.size){await c.put(new Request('./compartido/'+Date.now()+'-'+(i++)),new Response(f,{headers:{'X-Nombre':encodeURIComponent(f.name||'libro.epub'),'Content-Type':f.type||'application/octet-stream'}}))}}
      }catch(err){}
      return Response.redirect('./?compartido=1',303);
    })());
    return;
  }
  if(e.request.method!=='GET')return;
  if(u.origin===location.origin){
    // red primero para recibir actualizaciones; si no hay conexión, la copia guardada
    // siempre pregunta al servidor si hay versión nueva (evita quedarse con una versión vieja)
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open('lector-fuentes').then(async c=>{const hit=await c.match(e.request);const net=fetch(e.request).then(r=>{c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}));
  }
});
