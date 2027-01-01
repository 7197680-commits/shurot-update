const V='sofer-mycqh8pk',A=["index.html","desk.html","app.webmanifest","icon.svg","icon.png","voice.js?mycqh8pk","voice-near.js?mycqh8pk","voice-talk.js?mycqh8pk","heebo.ttf","stam.ttf","stam-wide.ttf","scene.webp","roll.webp","index.bin?mycqh8pk","index-gate.js?mycqh8pk","desk.bin?mycqh8pk","desk-gate.js?mycqh8pk"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(A)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sofer-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const hit=()=>caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(r=>r||(u.pathname.endsWith('/')?caches.match('index.html'):undefined));
if(/\?/.test(u.href)||/\.(ttf|webp)$/.test(u.pathname))return e.respondWith(hit().then(r=>r||fetch(e.request)));
e.respondWith(fetch(e.request).catch(()=>hit().then(r=>r||Response.error())))});
