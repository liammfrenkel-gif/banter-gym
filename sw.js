/* Banter Gym offline support: keeps a copy of the game on the phone. */
const C='banter-gym-1';
const keep=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','apple-touch-icon.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')){
   /* the page itself: newest copy when there is signal, saved copy when there is not */
   const net=fetch(u.href,{cache:'no-store'}).then(res=>keep('./',res));
   const slow=new Promise((_,no)=>setTimeout(no,4000));
   e.respondWith(Promise.race([net,slow]).catch(()=>caches.match('./').then(m=>m||net)));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>keep(r,res))));return}
 if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>keep(r,res))));
});
