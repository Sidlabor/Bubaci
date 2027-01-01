'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope='https://sidlabor.github.io/Bubaci/'
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8')
const worker=read('sw.js')
const current=worker.match(/^const cacheName="(bubaci-v\d+\.\d+\.\d+)"/)[1]
assert.equal(current,'bubaci-v'+read('game.js').match(/const gameVersion='([^']+)'/)[1])
const releases=JSON.parse(read('game.js').match(/const releases=(.*)/)[1])
const handlers={},cached=new Map(),requested=[],previous=new Map(),deleted=[]
const urlOf=input=>new URL(input.url||input,scope).href
const response=body=>new Response(body,{headers:{'Content-Type':'application/json'}})
for(const [url,,old] of releases)if(old)previous.set(urlOf(url),response(read(url)))
let online=true
const store={
 put:async(k,v)=>cached.set(urlOf(k),v),
 match:async k=>cached.get(urlOf(k))?.clone(),
 keys:async()=>[...cached.keys()]
}
const ctx={
 URL,Headers,Response,
 self:{registration:{scope},clients:{claim(){}},addEventListener:(name,f)=>handlers[name]=f,skipWaiting(){}},
 caches:{keys:async()=>['stringrr-test','bubaci-v4.6.2',current],delete:async k=>deleted.push(k),
  open:async name=>name==='bubaci-v4.6.2'?{match:async k=>previous.get(urlOf(k))}:store},
 fetch:async input=>{
  if(!online)throw Error('offline')
  const name=urlOf(input).slice(scope.length)
  if(name.startsWith('voices/')){requested.push(name);return response(read(name))}
  if(name.endsWith('.js'))return new Response(read(name),{headers:{'Content-Type':'text/javascript'}})
  return new Response(name===''||name==='index.html'?read('index.html'):'asset')
 }
}
vm.runInNewContext(worker,ctx)
function event(name,fields={}){
 return new Promise(resolve=>handlers[name]({waitUntil:resolve,respondWith:resolve,...fields}))
}
;(async()=>{
 await event('install')
 await event('activate')
 assert.deepEqual(deleted,['bubaci-v4.6.2'])
 for(const path of ['shadows.js','guide.js','updates.js'])assert(cached.has(urlOf(path)))
 async function status(data){
  let answer
  await event('message',{data,ports:[{postMessage:value=>{answer=value}}]})
  assert.equal('bubaci-v'+answer.version,current)
  return answer.ready
 }
 assert.equal(await status('check'),true)
 cached.delete(urlOf('updates.js'))
 cached.set(urlOf('extra.txt'),new Response('extra'))
 assert.equal(await status('check'),false)
 online=false
 assert.equal(await status('repair'),false)
 assert.deepEqual(deleted,['bubaci-v4.6.2'])
 online=true
 assert.equal(await status('repair'),true)
 assert(cached.has(urlOf('updates.js')))
 assert.deepEqual(requested.sort(),releases.filter(([,n,total])=>!total).map(([url])=>url).sort())
 const ids=new Set()
 online=false
 for(const [name,count,total] of releases){
  const request={url:urlOf(name),cache:'reload',method:'GET'}
  const stored=await event('fetch',{request})
  assert.equal(stored.headers.get('X-Bubaci-Offline'),'1')
  const data=await stored.json()
  if(!total)assert(data.voices.en==='Shelley'&&data.speed===.9)
  const keys=Object.keys(data.clips).filter(id=>id.startsWith(total?'cs|':'en|'))
  assert.equal(keys.length,count)
  keys.forEach(id=>ids.add(id))
 }
 assert.equal(ids.size,2060)
 assert.equal([...ids].filter(k=>k.startsWith('en|')).length,671)
 const request={url:urlOf(releases[0][0]),cache:'reload',method:'GET'}
 ctx.fetch=async()=>new Response('busy',{status:503})
 assert.equal((await event('fetch',{request})).headers.get('X-Bubaci-Offline'),'1')
 ctx.fetch=async()=>response('restored')
 assert.equal(await (await event('fetch',{request})).text(),'restored')
 online=false
 ctx.fetch=async()=>{throw Error('offline')}
 assert.equal(await (await event('fetch',{request:{...request,cache:'default'}})).text(),'restored')
 assert.equal((await event('fetch',{request:{...request,url:scope+'voices/missing.json'}})).ok,false)
 console.log('PASS 4.6.2 → '+current+', cache check and repair, guide, silhouettes, offline Shelley 671/671, Czech 1389, 503 fallback, online retry')
})().catch(err=>{console.error(err);process.exitCode=1})
