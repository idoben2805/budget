'use strict';
/* מאפשר לפתוח את האפליקציה בלי אינטרנט. הנתונים והחיבור לגיליון לא עוברים כאן. */
const CACHE='app-v1',FILES=['./','icon.png'];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE&&n.startsWith('app-')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  if(e.request.mode==='navigate')e.respondWith(page(e));
  else if(u.pathname.endsWith('/icon.png'))e.respondWith(caches.match('icon.png').then(r=>r||fetch(e.request)));
});
/* קודם הגרסה החדשה מהרשת, ואם אין תשובה תוך 4 שניות אז העותק השמור */
async function page(e){
  const c=await caches.open(CACHE),saved=await c.match('./');
  const net=fetch(new Request('./',{cache:'no-cache'})).then(async r=>{if(!r.ok)throw 0;await c.put('./',r.clone());return r});
  if(!saved)return net;
  e.waitUntil(net.catch(()=>{}));
  return Promise.race([net.catch(()=>saved),new Promise(ok=>setTimeout(()=>ok(saved),4000))]);
}
