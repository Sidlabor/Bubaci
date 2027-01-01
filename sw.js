const cacheName="bubaci-v4.6.3"
const version=cacheName.slice('bubaci-v'.length)
const pictures='krecak hadak myvalak krokodylak kostlivak zombik pavoucak dinosaurak zralocak meduzak chobotnicak dracak vosak gorilak rybak zabak'.split(' ').flatMap(s=>['A','B','C'].map(p=>'assets/postavy/'+s+'_'+p+'.png'))
const urls=['./','index.html','manifest.webmanifest','style.css','art.js','lexicon.js','letter-audio.js','school.js','school.css','game.js','bg.png','lava.png','worlds.png','zelvak.png','voices/shelley-01-01.json','voices/start.json','voices/shelley-01-02.json','voices/shelley-01-03.json','voices/shelley-01-04.json','voices/shelley-01-05.json','voices/shelley-01-06.json','voices/shelley-01-07.json','voices/shelley-01-08.json','voices/shelley-01-09.json','voices/shelley-01-10.json','voices/shelley-01-11.json','voices/shelley-01-12.json','voices/shelley-01-13.json','voices/shelley-01-14.json','voices/shelley-01-15.json','voices/shelley-01-16.json','voices/shelley-01-17.json','voices/school-01.json','voices/school-02.json','voices/school-03.json','voices/school-04.json','voices/school-05.json','voices/school-06.json','voices/school-07.json','voices/school-08.json','voices/school-10.json',...pictures]
urls.push('shadows.js','guide.js','updates.js')
async function progress(downloaded){
 const clients=await self.clients.matchAll({includeUncontrolled:true,type:'window'})
 for(const client of clients)if(client.url.startsWith(self.registration.scope))
  client.postMessage({type:'bubaci-progress',version,downloaded,total:urls.length})
}
let repairing
async function fillCache(repair=false){
 const store=await caches.open(cacheName)
 // Only share the unchanged files used for Czech with older game versions.
 // English has separate immutable, versioned URLs.
 const keys=await caches.keys()
 const old=keys.filter(k=>/^bubaci-v\d+(?:\.\d+)+$/.test(k)&&k!==cacheName).pop()
 const existing=old?await caches.open(old):null
 const pending=repair?await missing(store):urls.slice()
 let downloaded=urls.length-pending.length
 async function save(){
  while(pending.length){
   const path=pending.shift()
   const voice=path.startsWith('voices/')
   const url=new URL(path,self.registration.scope)
   const reused=voice&&!path.startsWith('voices/shelley-')&&existing&&await existing.match(url.href)
   const r=reused||await fetch(url,{cache:voice?'force-cache':'reload'})
   if(!r.ok||r.redirected)throw Error('Asset not available: '+path)
   if(path==='game.js'&&!(await r.clone().text()).includes("const gameVersion='"+version+"'"))
    throw Error('Game revision differs from worker')
   if((path==='./'||path==='index.html')&&!(await r.clone().text()).includes('src="updates.js"'))
    throw Error('Incomplete game page')
   if(/\.js$/.test(path)&&!/(javascript|ecmascript)/i.test(r.headers.get('content-type')||''))
    throw Error('Invalid script: '+path)
   await store.put(path,r)
   if(++downloaded%5===0||downloaded===urls.length)await progress(downloaded).catch(()=>{})
  }
 }
 // A failed download must never replace the active offline copy.
 const results=await Promise.allSettled(Array.from({length:3},save))
 const failure=results.find(r=>r.status==='rejected')
 if(failure){
  if(!repair)await caches.delete(cacheName)
  throw failure.reason
 }
 if((await missing(store)).length)throw Error('Offline cache incomplete')
}
async function missing(store){
 const saved=new Set((await store.keys()).map(r=>r.url||r))
 return urls.filter(path=>!saved.has(new URL(path,self.registration.scope).href))
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 await fillCache()
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('bubaci-')&&k!==cacheName).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{
 if(!e.ports[0]||!['check','repair'].includes(e.data))return
 e.waitUntil((async()=>{
  try{
   if(e.data==='repair'){
    if(!repairing)repairing=fillCache(true).finally(()=>{repairing=null})
    await repairing
   }
   const absent=await missing(await caches.open(cacheName))
   e.ports[0].postMessage({ready:!absent.length,version})
  }catch{e.ports[0].postMessage({ready:false,version})}
 })())
})
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 if(new URL(e.request.url).pathname.endsWith('/sw.js'))return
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




