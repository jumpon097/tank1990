const base=self.registration.scope;
const prefix='tank90:'+base+':';
const version=prefix+'3.2-ios-audio-personal';
const files=['index.html','snes9x.js','snes9x.wasm','manifest.webmanifest','icon-192.png','icon-512.png','maskable-512.png'].map(f=>new URL(f,base).href);
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',ev=>{
 if(ev.request.method!=='GET')return;
 const url=new URL(ev.request.url);url.search='';url.hash='';
 const key=url.href===base?files[0]:url.href;
 if(!files.includes(key))return;
 ev.respondWith((async()=>{
  const c=await caches.open(version);
  const match=await c.match(key);
  if(match)return match;
  const reply=await fetch(ev.request);
  if(reply.ok)await c.put(key,reply.clone());
  return reply;
 })());
});
