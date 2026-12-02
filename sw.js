/* Lingua Pro – scope-specific offline cache */
const PREFIX='linguapro-'+self.registration.scope+'-';
const CACHE=PREFIX+'v1.0.1';
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
  if(r.mode==='navigate'){
    event.respondWith(fetch(r).then(async response=>{if(response.ok){const c=await caches.open(CACHE);await c.put('./index.html',response.clone());return response}return (await caches.match('./index.html',{cacheName:CACHE}))||response}).catch(()=>caches.match('./index.html',{cacheName:CACHE})));return;
  }
  if(ASSETS.some(x=>new URL(x,self.registration.scope).href===u.href))event.respondWith(caches.match(r,{cacheName:CACHE}).then(c=>c||fetch(r)));
});
