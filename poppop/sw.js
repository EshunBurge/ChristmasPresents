const CACHE='poppop-0a401530',FILES=["./", "app.js?v=4", "config.js?v=4", "hero_autumn.png", "hero_spring.png", "hero_summer.png", "hero_winter.png", "icon-192.png", "icon-512.png", "icon-mask.png", "icon.png", "index.html", "manifest.json", "photos.js?v=4", "photos/001.jpg", "photos/002.jpg", "photos/003.jpg", "photos/004.jpg", "pixelify-sans-latin-400-normal.woff2", "pixelify-sans-latin-600-normal.woff2", "pwa.js?v=4", "style.css?v=4", "upgrade.js?v=4", "wall.png", "music_winter.mp3", "music_year.mp3"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('poppop-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
/* photos come from the cache; everything else checks for updates first and falls back offline */
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range'))return;
 const keep=res=>{if(res.ok&&res.status===200){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res};
 if(r.url.includes('/photos/')||r.url.endsWith('.mp3'))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(keep)));
 else e.respondWith(fetch(r,{cache:'no-cache'}).then(keep).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('./'))))});
