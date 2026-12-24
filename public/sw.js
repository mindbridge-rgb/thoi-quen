self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return
e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open('v1').then(k=>k.put(r,c));return x}).catch(()=>caches.match(r,{ignoreSearch:true})))})

self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(clients.claim()))
self.addEventListener('push',e=>{const d=e.data?.json()||{}
 e.waitUntil(self.registration.showNotification(d.title||'Thói quen',{body:d.body,data:{url:d.url||'/'}}))})
self.addEventListener('notificationclick',e=>{e.notification.close();const url=e.notification.data?.url||'/'
 e.waitUntil(clients.matchAll({type:'window'}).then(async l=>{if(!l[0])return clients.openWindow(url)
  await l[0].focus();return l[0].navigate(url)}))})
