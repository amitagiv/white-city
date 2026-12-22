/* White City app service worker: the page itself is network-first (so updates arrive), everything else cache-first (works offline).
   Every build changes V, so a new version empties the old cache and every texture/model is fetched fresh (revalidated past the HTTP cache). */
const V='132-20261222071453',CACHE='white-city-'+V;
const CORE=['./','index.html','three.min.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('white-city-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('followers.json')||u.pathname.endsWith('gmkey.json')){e.respondWith(fetch(r).catch(()=>caches.match(r)));return}
  const page=r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html');
  if(page){e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(/\/(download|diag|govmap)\.html$/.test(u.pathname)?r:'index.html',c))}return res}).catch(()=>caches.match(/\/(download|diag|govmap)\.html$/.test(u.pathname)?r:'index.html')));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok&&res.type==='basic'){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res})))});
