const cacheName="bubaci-v4.2"
const pictures='krecak hadak myvalak krokodylak kostlivak zombik pavoucak dinosaurak zralocak meduzak chobotnicak dracak vosak gorilak rybak zabak'.split(' ').flatMap(s=>['A','B','C'].map(p=>'assets/postavy/'+s+'_'+p+'.png'))
const urls=['./','index.html','manifest.webmanifest','style.css','art.js','lexicon.js','school.js','school.css','game.js','bg.png','lava.png','worlds.png','zelvak.png','voices/start.json','voices/school-01.json','voices/school-02.json','voices/school-03.json','voices/school-04.json','voices/school-05.json','voices/school-06.json','voices/school-07.json','voices/school-08.json','voices/school-09.json','voices/school-10.json',...pictures]
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 const pending=urls.slice()
 async function save(){
  while(pending.length){
   const path=pending.shift()
   const r=await fetch(new URL(path,self.registration.scope),{cache:path.startsWith('voices/')?'force-cache':'reload'})
   if(!r.ok)throw Error('Asset not available: '+path)
   await store.put(path,r)
  }
 }
 await Promise.all(Array.from({length:5},save))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('bubaci-')&&k!==cacheName).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{
 if(e.data==='check')e.waitUntil(caches.open(cacheName).then(c=>c.keys()).then(list=>e.ports[0].postMessage({ready:list.length===urls.length})))
})
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})




