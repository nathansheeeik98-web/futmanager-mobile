const CACHE="fm-pwa-p4-1";
const ASSETS=[
  "./","./index.html","./css/fm-ui.css",
  "./js/core/store.js","./js/core/sim.js","./js/core/cup.js","./js/core/save.js",
  "./js/ui/ui.js","./js/data/data.json","./manifest.webmanifest",
  "./assets/audio/click.wav","./assets/audio/whistle.wav","./assets/audio/goal.wav","./assets/audio/menu.wav","./assets/audio/crowd.wav"
];
self.addEventListener("install",(e)=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS);self.skipWaiting();})())});
self.addEventListener("activate",(e)=>{e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.map(k=>k!==CACHE?caches.delete(k):null));self.clients.claim();})())});
self.addEventListener("fetch",(e)=>{e.respondWith((async()=>{const cached=await caches.match(e.request);if(cached)return cached;try{const fresh=await fetch(e.request);const c=await caches.open(CACHE);c.put(e.request,fresh.clone());return fresh;}catch(_){return cached||new Response("Offline",{status:200});}})())});
