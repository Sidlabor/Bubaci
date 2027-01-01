const cacheName="bubaci-v4.6.2"
const pictures='krecak hadak myvalak krokodylak kostlivak zombik pavoucak dinosaurak zralocak meduzak chobotnicak dracak vosak gorilak rybak zabak'.split(' ').flatMap(s=>['A','B','C'].map(p=>'assets/postavy/'+s+'_'+p+'.png'))
const urls=['./','index.html','manifest.webmanifest','style.css','art.js','lexicon.js','letter-audio.js','school.js','school.css','game.js','bg.png','lava.png','worlds.png','zelvak.png','voices/shelley-01-01.json','voices/start.json','voices/shelley-01-02.json','voices/shelley-01-03.json','voices/shelley-01-04.json','voices/shelley-01-05.json','voices/shelley-01-06.json','voices/shelley-01-07.json','voices/shelley-01-08.json','voices/shelley-01-09.json','voices/shelley-01-10.json','voices/shelley-01-11.json','voices/shelley-01-12.json','voices/shelley-01-13.json','voices/shelley-01-14.json','voices/shelley-01-15.json','voices/shelley-01-16.json','voices/shelley-01-17.json','voices/school-01.json','voices/school-02.json','voices/school-03.json','voices/school-04.json','voices/school-05.json','voices/school-06.json','voices/school-07.json','voices/school-08.json','voices/school-10.json',...pictures]
urls.push('shadows.js','guide.js')
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 // Only share the unchanged files used for Czech with older game versions.
 // English has separate immutable, versioned URLs.
 const keys=await caches.keys()
 const old=['bubaci-v4.6.1','bubaci-v4.6','bubaci-v4.5','bubaci-v4.4','bubaci-v4.3','bubaci-v4.2.1','bubaci-v4.2'].find(k=>keys.includes(k))
 const existing=old?await caches.open(old):null
 const pending=urls.slice()
 async function save(){
  while(pending.length){
   const path=pending.shift()
   const voice=path.startsWith('voices/')
   const url=new URL(path,self.registration.scope)
   const reused=voice&&!path.startsWith('voices/shelley-')&&existing&&await existing.match(url.href)
   const r=reused||await fetch(url,{cache:voice?'force-cache':'reload'})
   if(!r.ok)throw Error('Asset not available: '+path)
   await store.put(path,r)
  }
 }
 await Promise.all(Array.from({length:3},save))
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
 e.respondWith(caches.open(cacheName).then(async c=>{
  if(e.request.cache==='reload'&&e.request.url.startsWith(self.registration.scope+'voices/')){
   let fresh
   try{fresh=await fetch(e.request)}catch{}
   if(fresh?.ok){
    try{await c.put(e.request,fresh.clone())}catch{}
    return fresh
   }
   const stored=await c.match(e.request)
   if(stored){
    const headers=new Headers(stored.headers)
    headers.set('X-Bubaci-Offline','1')
    return new Response(stored.body,{status:stored.status,headers})
   }
   return fresh||Response.error()
  }
  return await c.match(e.request,{ignoreSearch:true})||fetch(e.request)
 }))
})




