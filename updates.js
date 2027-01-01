// Updates are scoped to this copy of Bubáci, including installations below /Bubaci/.
'use strict'
window.gameUpdates=(()=>{
 const sw=navigator.serviceWorker
 const site=location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)
 const stampKey='bubaci-last-check'
 const script='./sw.js'
 const labels={check:'Zkontrolovat aktualizace',checking:'Kontroluji…',current:'Zkontrolovat znovu',
  available:'Stáhnout aktualizaci',downloading:'Stahuji…',ready:'Spustit novou verzi',error:'Zkusit znovu'}
 const paths={check:'M20 6v5h-5 M4 18v-5h5 M5 9a7.5 7.5 0 0 1 14.5 1 M19 15A7.5 7.5 0 0 1 4.5 14',
  available:'M12 3v12 M6 10l6 6 6-6 M4 16v5h16v-5',ready:'M6 4l13 8-13 8z'}
 let state='check',text='',target='',last=0,progress=null,timer,operation=0
 const watching=new WeakSet()
 try{last=Number(localStorage.getItem(stampKey))||0}catch{}
 function render(){
  const el=document.getElementById('updateButton')
  if(!el)return
  const root=el.closest('.updates')
  root.dataset.step=state
  document.getElementById('lastCheck').textContent=last?'Kontrola '+new Date(last).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}):''
  document.getElementById('updateStatus').textContent=text
  const bar=document.getElementById('updateProgress')
  bar.hidden=state!=='downloading'
  if(progress){bar.max=progress.total;bar.value=progress.downloaded}
  else bar.removeAttribute('value')
  el.hidden=!site||!sw
  el.disabled=state==='checking'||state==='downloading'
  el.className=state==='ready'||state==='available'?'primary':''
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[state]||paths.check)+'"/></svg>'+labels[state]
 }
 function show(step,message){
  clearTimeout(timer)
  state=step;text=message
  if(step==='downloading')timer=setTimeout(()=>fail('Stažení trvá příliš dlouho. Zkontroluj připojení a zkus to znovu.'),90000)
  render()
 }
 function fail(message){
  ++operation
  show('error',message)
 }
 function timeout(promise,limit){
  let id
  return Promise.race([promise,new Promise((_,reject)=>{id=setTimeout(()=>reject(Error('timeout')),limit)})]).finally(()=>clearTimeout(id))
 }
 function checkCache(worker){
  const pair=new MessageChannel()
  const answer=new Promise((resolve,reject)=>{
   pair.port1.onmessage=e=>resolve(e.data)
   pair.port1.onmessageerror=reject
   worker.postMessage('check',[pair.port2])
  })
  return timeout(answer,8000).finally(()=>pair.port1.close())
 }
 function newer(v){
  const here=gameVersion.split('.').map(Number),there=v.split('.').map(Number)
  for(let i=0;i<3;i++)if(here[i]!==there[i])return there[i]>here[i]
  return false
 }
 function stamp(){
  last=Date.now()
  try{localStorage.setItem(stampKey,String(last))}catch{}
 }
 async function verify(worker,auto=false){
  if(!worker)return
  try{
   const info=await checkCache(worker)
   if(sw.controller&&worker!==sw.controller)return
   offline(info.ready?'✓ Hra i hlasy jsou uložené offline.':'Hra zatím není celá uložená offline.')
   if(info.version&&newer(info.version)){
    if(!info.ready){fail('Aktualizace není úplná. Připoj se a zkus to znovu.');return}
    const manual=['checking','available','downloading','error'].includes(state)
    ++operation
    target=info.version
    show('ready','Verze '+target+' je připravená.')
    if(auto&&!manual&&!run&&!box.open&&!document.hidden)location.reload()
    else if(!box.open)toast('Nová verze je připravená v Nastavení.')
   }
   return info
  }catch{
   if(sw.controller===worker)offline('Uložení pro hraní offline se nepodařilo ověřit.')
  }
 }
 function watch(worker){
  if(!worker||watching.has(worker))return
  watching.add(worker)
  function changed(){
   if(worker.state==='redundant'){
    if(state==='downloading')fail('Stažení se nezdařilo. Zkontroluj připojení a volné místo.')
    if(!sw.controller)offline('Stažení pro hraní offline se nezdařilo.')
   }
   if(worker.state==='activated'&&state==='downloading')verify(worker)
  }
  worker.addEventListener('statechange',changed)
  changed()
 }
 function observe(reg){
  if(!watching.has(reg)){
   watching.add(reg)
   reg.addEventListener('updatefound',()=>watch(reg.installing))
  }
  watch(reg.installing||reg.waiting)
  return reg
 }
 async function register(){
  return observe(await sw.register(script,{updateViaCache:'none'}))
 }
 async function check(){
  const id=++operation
  show('checking','Hledám novou verzi hry.')
  const abort=new AbortController(),limit=setTimeout(()=>abort.abort(),15000)
  try{
   // This URL is never served from the offline cache. The browser still installs only sw.js.
   const response=await fetch(script+'?check='+Date.now(),{cache:'no-store',signal:abort.signal,redirect:'error'})
   if(!response.ok)throw Error('offline')
   const version=(await response.text()).match(/^const cacheName="bubaci-v(\d+\.\d+\.\d+)"/)?.[1]
   if(!version)throw Error('invalid version')
   if(id!==operation)return
   const info=await verify(sw.controller)
   if(id!==operation)return
   stamp()
   if(newer(version)){
    target=version
    show('available','Dostupná verze '+version)
   }else if(version!==gameVersion){
    fail('Server zatím nabízí starší verzi. Zkus to později.')
   }else if(!sw.controller||!info?.ready){
    target=gameVersion
    show('available','Verze je aktuální. Dokonči stažení pro hraní offline.')
   }else show('current','✓ Máš nejnovější verzi.')
  }catch{
   if(id===operation)fail('Aktualizace se nepodařilo ověřit. Zkontroluj připojení k internetu.')
  }finally{clearTimeout(limit)}
 }
 async function download(){
  const id=++operation
  progress=null
  show('downloading','Stahuji verzi '+target+'…')
  try{
   let reg=await timeout(sw.getRegistration('./'),10000)
   if(id!==operation)return
   if(!reg||reg.scope!==new URL('./',location.href).href)reg=await timeout(register(),30000)
   else observe(reg)
   if(id!==operation)return
   if(target===gameVersion&&reg.active){
    const channel=new MessageChannel()
    try{
     const answer=new Promise(resolve=>{
      channel.port1.onmessage=e=>resolve(e.data)
      reg.active.postMessage('repair',[channel.port2])
     })
     const result=await timeout(answer,90000)
     if(id!==operation)return
     if(!result.ready)throw Error('partial')
    }finally{channel.port1.close()}
   }else if(!reg.installing&&!reg.waiting){
    await timeout(reg.update(),30000)
   }
   if(id!==operation)return
   const next=reg.installing||reg.waiting
   if(next){watch(next);return}
   const info=await verify(reg.active)
   if(id!==operation)return
   if(info?.ready&&target===gameVersion)show('current','✓ Máš nejnovější verzi.')
   else fail('Nová verze zatím není na serveru připravená. Zkus to za chvíli.')
  }catch{
   if(id===operation)fail('Stažení se nezdařilo. Zkontroluj připojení a volné místo.')
  }
 }
 function act(){
  if(state==='ready'){
   if(run){toast('Nejdřív dokonči rozehranou hru.');return}
   location.reload()
  }else if(state==='available')download()
  else if(state!=='checking'&&state!=='downloading')check()
 }
 if(site&&sw){
  offline('Ověřuji uložení hry pro hraní offline…')
  sw.addEventListener('message',e=>{
   const msg=e.data
   if(state!=='downloading'||msg?.type!=='bubaci-progress'||msg.version!==target)return
   progress=msg
   show('downloading','Stahuji verzi '+target+' · '+msg.downloaded+' / '+msg.total+' souborů')
  })
  sw.addEventListener('controllerchange',async()=>{
   const info=await verify(sw.controller,true)
   if(info?.ready&&info.version===gameVersion&&state==='downloading'&&target===gameVersion){
    ++operation
    show('current','✓ Máš nejnovější verzi.')
   }
  })
  if(sw.controller)verify(sw.controller)
  register().then(reg=>{
   if(!sw.controller&&reg.active)verify(reg.active)
  }).catch(()=>{if(!sw.controller)offline('Uložení hry se nezdařilo. Zkus to znovu s připojením k internetu.')})
 }else if(site)offline('Tento prohlížeč nepodporuje offline aktualizace.')
 return {act,render}
})()
