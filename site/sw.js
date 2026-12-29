// Only registered when a visitor requests an offline copy. Never caches user-selected files.
const prefix='bedroom-soul-site-',version=prefix+'54bb43ea82a5e7a';
const files=[
  "assets/01_Drums.wav",
  "assets/02_Keys.wav",
  "assets/03_Bass.wav",
  "assets/artA4.webp",
  "assets/artF1.webp",
  "assets/artF6.webp",
  "assets/artL1.webp",
  "assets/artL10.webp",
  "assets/artL4.webp",
  "assets/artL8.webp",
  "assets/artM1.webp",
  "assets/artP4.webp",
  "assets/artR9.webp",
  "assets/artV2.webp",
  "assets/artX5.webp",
  "assets/BricolageGrotesque-OFL.txt",
  "assets/ComicNeue-Regular.ttf",
  "assets/ComicNeue-Bold.ttf",
  "assets/ComicNeue-OFL.txt",
  "assets/common.js",
  "assets/DMMono-OFL.txt",
  "assets/DMMono-Regular.ttf",
  "assets/ZhiMangXing-OFL.txt",
  "assets/fonts.css",
  "assets/home.css",
  "assets/home.js",
  "assets/icon-180.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/lamp.svg",
  "assets/reader.css",
  "assets/reader.js",
  "assets/studio-sm.webp",
  "assets/studio.webp",
  "index.html",
  "manifest.webmanifest",
  "read.html"
];
const root=self.registration.scope;
const pages=new Set(files.map(path=>new URL(path,root).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 try{
   await cache.addAll([...pages].map(url=>new Request(url,{cache:'reload'})));
   await self.skipWaiting()
 }catch(error){await caches.delete(version);throw error}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const url=new URL(req.url);
 url.hash='';url.search='';
 const target=url.href===root?root+'index.html':url.href;
 if(!pages.has(target))return;
 event.respondWith((async()=>{
   const cache=await caches.open(version);
   const cached=await cache.match(target);
   return cached||fetch(req)
 })())
})
