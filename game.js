'use strict'
const names='Křečák Haďák Mývalák Krokodýlák Kostlivák Zombík Pavoučák Dinosauřák Žraločák Medůzák Chobotničák Dračák Vosák Gorilák Rybák Žabák Želvák'.split(' ')
const worlds=['Strašidelný les','Hrad duchů','Tajemná zátoka','Dračí sopka']
const order=[0,1,2,3,4,5,6,7,8,9,10,14,12,13,15,16,11]
const jokes=['Místo krve saju džus.','Už tři roky si zkouším zavázat tkaničky.','Čaruju jenom v úterý.','Čistím si zuby koštětem.','Při tanci hraju na vlastní žebra.','Mozek mám v opravně.','Na zimu potřebuju osm ponožek.','Na záda si nedosáhnu. Podrbeš mě?','Moje nejoblíbenější hra je kousaná.','V noci dělám lampičku rybám.','Umím si dát čtyřikrát placáka najednou.','Když kýchnu, máme k večeři topinky.','Bzučím i ze spaní.','Loupu banány i v rukavicích.','Bublám plynně třemi jazyky.','Korunu mám. Teď ještě najít království.','Doma jsem vždycky první.']
const game=document.querySelector('#game'),box=document.querySelector('#box'),scene=document.querySelector('#scene')
const key='bubaci-cz-1'
let data={h:{g:0,c:0,s:0,f:0,o:0},sound:true,hard:0,wins:[],pet:-1,item:0,voices:{},pace:1,practice:0,visit:{},spoken:[],coins:0,legends:[],rare:false,difficulty:0},storageOK=true
try{Object.assign(data,JSON.parse(localStorage.getItem(key))||{})}catch{storageOK=false}
const levels=[40,60,80,100]
if(!levels.includes(data.level))data.level=100
// Older saves used one speed for both voices.
function speechRate(lang){
 const auto=lang==='en'&&data.usePack&&shelleyKeys.size>0&&data.pace===1 ? .9 : data.pace
 const rate=data[lang==='en'?'paceEN':'paceCS']??auto
 return Number.isFinite(rate)&&rate>=.7&&rate<=1.2?rate:1
}
function scaled(max,min=1,percent=data.level){return Math.max(min,Math.round(max*percent/100))}
const mathBands={plus:'Sčítání',minus:'Odčítání',other:'Další matematika'}
const mathKey=(band,h)=>Number(h)+'-'+band
function mathLevel(band,h=data.hard){
 if(!band||data.autoMath===false)return data.level
 const last=data.mathProgress?.[mathKey(band,h)]?.level
 return Math.min(data.level,levels.includes(last)?last:h?60:40)
}
// Only a finished problem counts. Listening, replay and time taken never count as a miss.
function recordMath(q){
 if(!q.mathBand||data.autoMath===false||q.scored)return
 q.scored=true
 const key=mathKey(q.mathBand,data.hard),level=q.mathLevel
 const history=data.mathProgress??={}
 const recent=(history[key]?.recent||'').slice(-2)+(q.wrong?'0':'1')
 const change=recent==='111'?20:recent.split('0').length>2?-20:0
 history[key]={level:Math.max(40,Math.min(data.level,level+change)),recent:change?'':recent}
 save()
}
function setLevel(percent){
 if(!levels.includes(percent))return
 data.level=percent
 for(const result of Object.values(data.mathProgress||{})){
  if(result.level>percent){result.level=percent;result.recent=''}
 }
 refreshLevel()
}
function toggleMath(){
 data.autoMath=data.autoMath===false
 refreshLevel()
}
function refreshLevel(){
 save()
 document.getElementById('taskLevel').innerHTML=levelPanel()
}
function levelPanel(){
 const auto=data.autoMath!==false
 const bands=Object.entries(mathBands).map(([k,name])=>'<span>'+name+' <b>'+mathLevel(k)+' %</b></span>').join('')
 const info=auto?'Po třech úlohách bez chyby přidáme 20 bodů. Po chybě ve dvou z posledních tří úloh ubereme 20 bodů. Strop je '+data.level+' %.':'Sčítání a odčítání do '+scaled(data.hard?20:10)+'. Obtížnost měníš ručně.'
 return '<div class="choices levelChoices">'+levels.map(v=>btn('setLevel('+v+')',v+' %','',data.level===v?'on':'')).join('')+
  `</div><div class="mathPrefs"><button role="switch" aria-checked="${auto}" onclick="toggleMath()">Automatická obtížnost matematiky <b>${auto?'Zapnuto':'Vypnuto'}</b></button>
  ${auto?'<div class="bandLevels">'+bands+'</div>':''}<p class="hint">${info}</p></div>`
}
function speedPanel(lang){
 const title=lang==='en'?'Angličtina':'Čeština',rate=speechRate(lang)
 const options=[.7,.8,.9,1,1.1,1.2]
 if(!options.includes(rate))options.push(rate)
 return '<label>'+title+'<select aria-label="Rychlost · '+title+'" onchange="setSpeed(\''+lang+'\',this.value)">'+
  options.sort((a,b)=>a-b).map(v=>'<option value="'+v+'" '+(v===rate?'selected':'')+'>'+Math.round(v*100)+' %</option>').join('')+
  '</select></label>'+circle("testVoice('"+lang+"')",'sound','Poslechnout hlas').replace('<button ','<button '+readAttr(lang==='cs'?'Ahoj! Pomůžeš mi najít ztracenou hvězdičku?':'',lang==='en'?'Hello! Can you find the little star?':'')+' ')
}
function setSpeed(lang,value){
 const v=Number(value)
 if(!(v>=.7&&v<=1.2)||!['cs','en'].includes(lang))return
 data[lang==='en'?'paceEN':'paceCS']=v;save();testVoice(lang)
}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{storageOK=false;toast('Ukládání je vypnuté. Pokrok zůstane jen do zavření hry.')}}
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const pick=a=>a[Math.floor(Math.random()*a.length)]
function mix(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const worldOf=n=>Math.min(3,Math.floor(n/4)),format=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
let world=worldOf(data.wins.length),run=null,toastID,delay,draft
const portrait=matchMedia('(max-aspect-ratio: 9/10)')
const btn=(fn,content,title='',cls='')=>`<button class="${cls}" onclick="${fn}" ${title?`aria-label="${title}" title="${title}"`:''}>${content}</button>`
const circle=(fn,name,title)=>btn(fn,icon(name),title,'round')
function toast(t){let el=document.getElementById('toast');(box.open?box:document.body).append(el);el.innerText=t;el.classList.add('visible');clearTimeout(toastID);toastID=setTimeout(()=>el.classList.remove('visible'),2700)}
const words='🐱:KOČKA:CAT 🐶:PES:DOG 🐟:RYBA:FISH 🦉:SOVA:OWL 🐴:KŮŇ:HORSE 🐸:ŽÁBA:FROG 🐘:SLON:ELEPHANT 🐝:VČELA:BEE 🍎:JABLKO:APPLE 🏠:DŮM:HOUSE 🌞:SLUNCE:SUN 🌙:MĚSÍC:MOON ⭐:HVĚZDA:STAR 🌳:STROM:TREE 🐭:MYŠ:MOUSE 🦆:KACHNA:DUCK 🐰:KRÁLÍK:RABBIT 🐻:MEDVĚD:BEAR 🍌:BANÁN:BANANA 🚗:AUTO:CAR 🐍:HAD:SNAKE 🐢:ŽELVA:TURTLE 🦊:LIŠKA:FOX 🦁:LEV:LION'.split(' ').map(s=>s.split(':'))
const symbols=['⭐','🌙','🎃','👻','🍄','💎','🦇','🍎']
function popup(title,html,wide=false){
 document.body.append(document.querySelector("#toast"))
 box.className=wide?'wide':''
 box.innerHTML=circle('closeBox()','close','Zavřít')+`<h2>${title}</h2>`+html
 if(!box.open)box.showModal()
 box.scrollTop=0
}
function closeBox(){binding=null;hush();box.close();if(run&&run.paused){run.paused=false;run.start=performance.now();readTask();if(task().phase==='live'){paint();animateFight(task())}}}
box.oncancel=e=>{e.preventDefault();closeBox()}
function switchWorld(w){world=w;map();if(w>worldOf(data.wins.length))toast('Nejdřív dokonči předchozí svět.')}
function map(){
 stopFight();clearTimeout(delay);hush();box.close();run=null
 scene.className='w'+world
 document.body.append(document.querySelector("#toast"))
 document.querySelector("#toast").classList.remove("visible")
 const count=data.wins.length,points=balance()
 let n=world===3?5:4
 const pos=portrait.matches?(n===4?[[25,40],[74,38],[74,68],[25,69]]:[[22,36],[76,34],[50,51],[22,70],[78,70]]):(n===4?[[16,65],[39,48],[61,65],[84,48]]:[[12,64],[31,47],[50,64],[69,47],[88,64]])
 let line='M'+pos[0].join(' ')
 for(let k=1;k<n;k++){
 let [x,y]=pos[k-1],[a,b]=pos[k],mx=(x+a)/2,my=(y+b)/2
 line+=Math.abs(x-a)<10?` C${x+19} ${my} ${a+17} ${my} ${a} ${b}`:` C${mx} ${y+4} ${mx} ${b-4} ${a} ${b}`
 }
 game.innerHTML=`<section class="map ${n===5?'five':''}">
 <header>${btn('chooseCharacter()',`<span class="avatar">${player(true)}</span><span class="hide">${petName()}</span>${icon('edit')}`,'Změnit postavu','profile').replace('<button ',`<button ${readAttr('Upravit postavu')} `)}
 ${btn('school()','<span>📚</span><span>Škola</span>','Bubáčí škola a slovníček','schoolEntry')}
 ${btn('legendShop()',icon('star')+points+'<span class="hide"> · Legendy</span>','Legendární příšery za body','pill points')}
 ${circle('toggle()',data.sound?'sound':'mute',data.sound?'Vypnout zvuk':'Zapnout zvuk')}
 ${circle('settings()','gear','Nastavení')}</header>
 <div class="title"><div class="eyebrow">SVĚT ${world+1} / 4</div><h1>${worlds[world]}</h1><div class="worldStory">${worldStories[world]}</div></div>
 <svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${line}" vector-effect="non-scaling-stroke"/></svg>
 ${pos.map(([x,y],j)=>{
 const level=world*4+j,i=order[level],mode=level<count?'won':level===count?'now':'locked'
 return btn(`start(${level})`,`${base(level,mode)}${monster(i,mode==='won'?'C':'A')}<span class="badge">${mode==='locked'?icon('lock'):mode==='won'?icon('check'):level+1}</span><span class="name">${names[i]}</span>${mode==='now'?`<span class="playbtn">${icon('play')}Hrát</span>`:''}`,`${level+1}. ${names[i]} – ${mode==='locked'?'Zamčeno':mode==='won'?'Hrát znovu':'Hrát'}`,`level ${mode}`).replace('<button ',`<button style="left:${x}%;top:${y}%" `)
 }).join('')}
 <footer>${btn('album()',icon('cards')+`<span class="hide">Sbírka</span> <b>${count}/17</b>`,'Moje sbírka','album')}
 <nav aria-label="Světy">${worlds.map((w,j)=>btn(`switchWorld(${j})`,`<span class="thumb w${j}"></span>${j>worldOf(count)?icon('lock'):''}`,w,j===world?'selected':'')).join('')}</nav>
 ${btn('arenaMenu()',icon('duel')+'<span class="hide">Aréna</span>','Kouzelná aréna','album arenaBtn')}</footer>
 </section>`
}
portrait.onchange=()=>{if(!run&&!box.open)map()}
function customize(){draft={...data.h};editor()}
function saveHero(){
 data.h={...draft}
 selectPet(-1)
}
function editor(){
 const group=(title,k,arr,labels)=>`<h3>${title}</h3><div class="choices">${arr.map((val,i)=>btn(`draft.${k}=${i};editor()`,labels?`<span style="background:${val}">${draft[k]===i?icon('check'):''}</span>`:val,labels?labels[i]:'',(labels?'swatch ':'')+(draft[k]===i?'on':''))).join('')}</div>`
 popup('Moje postava',`<div class="custom"><div>${hero(draft)}</div><div>${group('Postava','g',['Kluk','Holka'])}${group('Pleť','s',skin,['Světlá','Zlatá','Hnědá','Tmavá'])}${group('Vlasy','f',hair,['Hnědé','Blond','Černé','Zrzavé','Fialové'])}${group('Oblečení','o',['Triko','Šaty','Lacláče'])}${group('Barva','c',colors,['Modrá','Fialová','Červená','Zelená','Oranžová','Růžová'])}</div></div><div class="actions">${btn('chooseCharacter()','Zpět')}${btn('saveHero()','Uložit a hrát','','primary')}</div>`,true)
}


paths.duel='<path fill="#ffc952" d="M24 1l4 15 15 5-15 4-4 16-5-16L4 21l15-5z" stroke="#542259" stroke-width="2"/><path d="M7 43L35 13" stroke="#fcbbff" stroke-width="6"/><path d="M39 26v14m-7-7h14" stroke="#fff195"/>'
const worldStories=['Za světlem ztracených luceren','Záhada půlnočního zvonu','Výprava za perlou','Tajemství dračího vejce']
const dict=Object.fromEntries(words.map(([e,w])=>[e,w.toLocaleLowerCase('cs')]))
Object.assign(dict,{'🎃':'dýně','👻':'duch','🍄':'houba','💎':'diamant','🦇':'netopýr','🍐':'hruška','🍓':'jahoda','🍇':'hrozny','🥕':'mrkev','🌽':'kukuřice','🥦':'brokolice','🥒':'okurka','🥔':'brambora','🍒':'třešně','🥜':'oříšek','🐚':'mušle','🪶':'pírko','🦋':'motýl','🗝️':'klíč','⚡':'blesk','🔥':'oheň','💧':'kapka','🍃':'lístek','🔵':'modré kolečko','🔴':'červené kolečko','🟢':'zelené kolečko','🟡':'žluté kolečko','🟦':'modrý čtverec','🔺':'trojúhelník','🟨':'žlutý čtverec','🟩':'zelený čtverec','⬆️':'nahoru','➡️':'doprava','⬅️':'doleva','⬇️':'dolů','🪙':'mince','🪨':'kámen','🎁':'dárek','🏆':'pohár','🐾':'stopa','🧪':'lektvar','🧊':'led','🔔':'zvonek','🛡️':'štít','🪄':'hůlka','🫧':'bubliny','🧡':'srdíčko','🧺':'košík','🧀':'sýr','🐣':'kuřátko','🥚':'vajíčko','🌱':'klíček','🌻':'slunečnice','🐛':'housenka','🌸':'květina','🐓':'kohout','🕷️':'pavouk','🧁':'dortík'})
const nums='nula jedna dva tři čtyři pět šest sedm osm devět deset jedenáct dvanáct třináct čtrnáct patnáct šestnáct sedmnáct osmnáct devatenáct dvacet'.split(' ')
const letters={B:'bé',C:'cé',Č:'čé',D:'dé',F:'ef',G:'gé',H:'há',J:'jé',K:'ká',L:'el',M:'em',N:'en',P:'pé',R:'er',Ř:'eř',S:'es',Š:'eš',T:'té',V:'vé',Z:'zet',Ž:'žet',Y:'ypsilon'}
for(const w of lexicon)if(![1,2].includes(w.cat))dict[w.glyph]??=w.cs
for(const w of czechWords)dict[w.g]??=w.text.toLowerCase()
Object.assign(letters,{CH:'chá',Q:'kvé','Ď':'ďé','Ť':'ťé','Ň':'eň','Á':'dlouhé á','É':'dlouhé é','Ě':'é s háčkem','Í':'dlouhé měkké í','Ó':'dlouhé ó','Ú':'ú s čárkou','Ů':'ů s kroužkem','Ý':'dlouhé ypsilon','X':'iks','W':'dvojité vé'})
const label=x=>dict[x]||nums[x]||letters[x]||String(x).toLowerCase()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const readAttr=(t,en='')=>`data-say="${esc(t)}" data-en="${esc(en)}"`
const pic=(x,t=label(x),en='')=>`<span class="listen" tabindex="0" role="button" aria-label="${esc(t||en)}" ${readAttr(t,en)}>${x}</span>`
const soundBtn=(fn,x,t=label(x),cls='tile',en='')=>btn(fn,x,t||en,cls).replace('<button ',`<button ${readAttr(t,en)} `)
// Offline narration. This app only imports finished recordings, never a service credential.
let voicePack=null,activeClip=null,packRev=0
function clipKey(lang,text){
 return lang+'|'+String(text).normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ')
}
function checkPack(p){
 if(p?.format!=='bubaci-eleven-v1'||!p.clips||typeof p.clips!=='object')throw Error('format')
 const list=Object.entries(p.clips)
 if(!list.length||list.length>4000)throw Error('size')
 for(const [id,b64] of list){
  if(!/^(cs|en)\|.{1,450}$/.test(id)||typeof b64!=='string'||b64.length>1550000||b64.length<80||
   b64.length%4||/[^A-Za-z0-9+/=]/.test(b64)||/=.{2}|=[^=]/.test(b64))throw Error('clip')
 }
 return p
}
function packStorage(value){
 return new Promise((ok,fail)=>{
  const req=window.indexedDB.open('bubaci-narration',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('audio')
  req.onerror=()=>fail(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('audio',value?'readwrite':'readonly')
   const store=tx.objectStore('audio'),result=value?store.put(value,'cs-en'):store.get('cs-en')
   tx.oncomplete=()=>{db.close();ok(result.result)}
   tx.onabort=()=>{db.close();fail(tx.error)}
  }
 })
}
// Only pre-rendered MP3 files from this site. No API credentials, microphone or player data.
const releases=[["voices/shelley-01-01.json",55],["voices/start.json",310,335],["voices/shelley-01-02.json",52],["voices/shelley-01-03.json",56],["voices/shelley-01-04.json",53],["voices/shelley-01-05.json",53],["voices/shelley-01-06.json",52],["voices/shelley-01-07.json",39],["voices/shelley-01-08.json",35],["voices/shelley-01-09.json",34],["voices/shelley-01-10.json",32],["voices/shelley-01-11.json",35],["voices/shelley-01-12.json",34],["voices/shelley-01-13.json",35],["voices/shelley-01-14.json",34],["voices/shelley-01-15.json",33],["voices/shelley-01-16.json",32],["voices/shelley-01-17.json",7],["voices/school-01.json",74,180],["voices/school-02.json",88,180],["voices/school-03.json",81,180],["voices/school-04.json",132,180],["voices/school-05.json",180,180],["voices/school-06.json",180,180],["voices/school-07.json",180,180],["voices/school-08.json",91,180],["voices/school-10.json",73,105]]
const plannedClips=releases.reduce((a,p)=>a+p[1],0)
let publicLoading=false,voiceStatus='',voiceRequest=null,localPack=null
if(data.usePack===undefined)data.usePack=true
const stockClips=Object.assign(Object.create(null),voicePack?.clips)
const stockShelley=new Set(voicePack?.voices?.en==='Shelley'&&voicePack.speed===.9?
 Object.keys(stockClips).filter(id=>id.startsWith('en|')):[])
const shelleyKeys=new Set(stockShelley)
const isShelley=p=>p?.voices?.en==='Shelley'&&p.speed===.9
// An old full import must not mask a newly published English voice.
const useLocal=()=>!!localPack&&(data.useLocalPack??(isShelley(localPack)||!Object.keys(localPack.clips).some(k=>k.startsWith('en|'))))
function applyVoices(){
 const override=useLocal()?localPack:null
 const clips=Object.assign(Object.create(null),stockClips,override?.clips)
 shelleyKeys.clear()
 for(const key of Object.keys(clips)){
  if(!key.startsWith('en|'))continue
  if(override?.clips[key] ? isShelley(override) : stockShelley.has(key))shelleyKeys.add(key)
 }
 voicePack={format:'bubaci-eleven-v1',clips}
 speechIndex=null
 updatePackUI()
}
function mergeVoices(pack,local=false){
 if(local)localPack=pack
 else{
  for(const [key,value] of Object.entries(pack.clips)){
   stockClips[key]=value
   if(key.startsWith('en|')&&isShelley(pack))stockShelley.add(key)
   else stockShelley.delete(key)
  }
 }
 applyVoices()
}
function switchVoicePack(){
 if(!localPack)return
 hush()
 data.useLocalPack=!useLocal()
 data.usePack=true
 save()
 applyVoices()
 testVoice('en')
}
function clipRate(lang,id){
 // The source is already spoken at 90%. Keep the slider an absolute rate.
 return speechRate(lang)/(shelleyKeys.has(id) ? .9 : 1)
}
async function requestVoices(retry=false){
 if(publicLoading||typeof window.fetch!=='function'||!releases.length)return
 publicLoading=true;voiceStatus='Stahuji nahrávky pro hru…';updatePackUI()
 let loaded=0
 let failed=0,cached=0
 const pending=releases.slice()
 const workers=appleTouch?1:3
 async function fetchNext(){
  while(pending.length){
   const [url,expected,total]=pending.shift()
   for(let attempt=0;attempt<2;attempt++){
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),45000)
    try{
     const r=await window.fetch(url,{signal:abort.signal,credentials:'omit',cache:retry||attempt?'reload':'force-cache'})
     if(!r.ok)throw Error('voice download')
     const pack=checkPack(await r.json())
     if(total){
      // Older packs still supply Czech. Ignore their retired English tracks
      // even when an old cache responds after the new English files.
      if(Object.keys(pack.clips).length!==total)throw Error('incomplete')
      pack.clips=Object.fromEntries(Object.entries(pack.clips).filter(([id])=>id.startsWith('cs|')))
     }else if(!isShelley(pack)||Object.keys(pack.clips).some(id=>!id.startsWith('en|')))throw Error('wrong voice')
     if(Object.keys(pack.clips).length!==expected)throw Error('incomplete')
     if(r.headers?.get?.('X-Bubaci-Offline')==='1')cached++
     loaded+=expected
     voiceStatus='Staženo '+loaded+' / '+plannedClips
     mergeVoices(pack)
     break
    }catch{
     if(attempt||window.navigator?.onLine===false){failed++;break}
    }finally{clearTimeout(timer)}
   }
  }
 }
 await Promise.all(Array.from({length:Math.min(workers,releases.length)},fetchNext))
 publicLoading=false
 voiceStatus=failed?'Část nahrávek se nepodařilo obnovit. Připoj se k internetu a zkus to znovu.':
  cached?'Používám uložené nahrávky. Balíčky offline '+cached+' / '+releases.length+'.':''
 updatePackUI()
}
function getVoicesAgain(retry=false){if(!publicLoading)voiceRequest=requestVoices(retry)}
if(data.hasVoicePack&&window.indexedDB){
 const rev=packRev
 packStorage().then(p=>{
  if(rev===packRev)mergeVoices(checkPack(p),true)
 }).catch(()=>{if(rev===packRev)toast('Místní balíček se nepodařilo načíst. Použiji hlasy ze hry.')})
}
function voicePreview(){
 const row=(action,photo,word)=>btn(action,`<span aria-hidden="true">${photo}</span><b>${word}</b>${icon('sound')}`)
 return `<div class="voiceDemo"><h3>Poslech hlasů</h3><div>
 ${row("testVoice('cs')",'🇨🇿','Ahoj!')}
 ${data.usePack&&guide?row("say('Povedlo se!','',true)",'⭐','Povedlo se!')+row("say('Máš nového kamaráda!','',true)",'💜','Nový kamarád'):''}
 ${row("testVoice('en')",'🇬🇧','Hello!')}
 ${row("sampleWord('HORSE')",'🐴','Horse')}
 ${row("sampleWord('DOG')",'🐶','Dog')}
 ${row("sampleWord('GIRAFFE')",'🦒','Giraffe')}
 ${row("say('32','',true)",'🔢','32')}
 </div></div>`
}
function sampleWord(name){
 const word=wordById.get(name.toLowerCase())
 if(word)say(word.cs+'. Anglicky se řekne',word.id,true)
}

function soundPanel(){
 const mode=mediaMode()?'Média':'Web Audio'
 return `<div class="soundPanel">
 <button class="primary" onclick="testSound()">${icon('sound')}${data.sound?'Vyzkoušet zvuk':'Zapnout a vyzkoušet zvuk'}</button>
 <p class="hint" id="soundMessage" role="status">${data.sound?'Kouzlo · český pozdrav · anglický pozdrav':'Zvuk hry je vypnutý.'}</p>
 <details><summary>Neslyšíš zvuk?</summary>
 <p class="hint">Zvyš hlasitost médií a zkontroluj sluchátka. Pokud nic neslyšíš, vyzkoušej druhý přehrávač.</p>
 <p class="hint">Přehrávač · ${mode}</p>
 ${btn('testSound(true)','Přepnout přehrávač a vyzkoušet')}
 </details></div>`
}
function soundNote(message){
 const note=document.getElementById('soundMessage')
 if(note&&box.open)note.textContent=message
 else toast(message)
}
function testSound(change=false){
 hush()
 if(change){data.audioMode=mediaMode()?'web':'media';resetPlayers();resetContext()}
 const wasOff=!data.sound
 data.sound=true;save()
 if(wasOff){
  const control=game.querySelector?.('header button[onclick="toggle()"]')
  if(control)control.outerHTML=circle('toggle()', 'sound','Vypnout zvuk')
 }
 const panel=document.getElementById('soundTest')
 if(panel&&(change||wasOff))panel.innerHTML=soundPanel()
 wakeVoice(true)
 soundNote(change?'Zkouším přehrávač '+(mediaMode()?'Média':'Web Audio')+'.':'Kouzlo · český pozdrav · anglický pozdrav')
 soundFX('magic')
 const epoch=voiceEpoch
 startSpeech=setTimeout(()=>{
  if(epoch===voiceEpoch&&!document.hidden)say('Ahoj! Pomůžeš mi najít ztracenou hvězdičku?','Hello! Can you find the little star?',true)
 },350)
}
function packUI(){
 const count=voicePack?Object.keys(voicePack.clips).length:0
 const full=count>=2060&&data.usePack
 const status=!data.usePack?'Hlas zařízení':count?'ElevenLabs · '+count+' nahrávek':publicLoading?'Načítám ElevenLabs':'ElevenLabs · bez nahrávek'
 return `<p class="hint"><b>${status}</b><br>${voiceStatus||(full?'Čeština i angličtina jsou připravené.':data.usePack?'Chybějící věty přečte zařízení.':'Názvy hlasů se liší podle zařízení.')}</p>
 ${data.usePack&&shelleyKeys.size?'<p class="hint"><b>Angličtina · Shelley '+shelleyKeys.size+' / 671</b>'+(shelleyKeys.size<671?' · část nahrávek zatím nepoužívá Shelley':'')+'</p>':''}
 ${data.usePack&&guide?'<p class="hint"><b>České pochvaly a pokyny · '+esc(guide.voices.cs)+' · '+Object.keys(guide.clips).length+' nahrávek</b></p>':''}
 ${data.usePack&&localPack?'<p class="hint">'+(useLocal()?'Přednost má vlastní balíček.':'Používáš nahrávky hry.')+'</p>'+btn('switchVoicePack()',useLocal()?'Použít nahrávky hry':'Použít vlastní balíček'):''}
 ${!publicLoading&&releases.length?btn('getVoicesAgain(true)',voiceStatus?'Zkusit stáhnout znovu':'Obnovit nahrávky'):''}
 ${!data.usePack?btn('switchNarration()','Zapnout ElevenLabs','','primary'):''}
 ${voicePreview()}
 ${data.usePack?btn('switchNarration()','Použít hlas zařízení'):'<div class="voiceChoices" id="systemVoices">'+deviceChoices()+'</div>'}
 <div class="actions">${btn("document.getElementById('voiceFile').click()",'Vlastní balíček')}</div>
 <input hidden id="voiceFile" type="file" accept=".json,application/json" onchange="loadVoiceFile(this.files[0]);this.value=''">`
}
function updatePackUI(){
 const panel=document.getElementById('voicePack')
 if(panel&&box.open){
  panel.innerHTML=packUI()
  const select=document.querySelector('.speeds select[aria-label="Rychlost · Angličtina"]')
  if(select)select.value=String(speechRate('en'))
 }
}
function deviceChoices(){return voiceChoice('cs','Čeština')+voiceChoice('en','Angličtina')}
async function loadVoiceFile(file){
 if(!file)return
 const rev=++packRev
 try{
  if(file.size>128000000)throw Error('large')
  const pack=checkPack(JSON.parse(await file.text()))
  if(rev!==packRev)return
   hush();data.usePack=true;data.useLocalPack=true;mergeVoices(pack,true)
  try{
   await packStorage(pack)
   if(rev!==packRev)return
   data.hasVoicePack=true;save();toast('Hlasy ElevenLabs jsou uložené v tomto zařízení.')
  }catch{toast('Nahrávky jsou dostupné jen do zavření hry.')}
 }catch{toast('Vyber platný balíček Bubaci-hlasy.json do 128 MB.')}
}
function switchNarration(){
 hush();data.usePack=!data.usePack;save();updatePackUI()
 if(data.usePack)wakeVoice()
 testVoice('cs')
}
// iPadOS can identify itself as a Mac. Use native media for both speech and effects
// on touch Apple devices. Web Audio is independent and can take over on playback errors.
const device=window.navigator||{}
const appleTouch=/iPad|iPhone|iPod/.test(device.userAgent)||(/Mac/.test(device.platform)&&device.maxTouchPoints>1)
function touchControls(){
 return data.padMode==='simple'||data.padMode!=='full'&&(appleTouch||matchMedia('(pointer:coarse)').matches)
}
function changePad(mode){
 data.padMode=mode;save()
 if(run?.paused&&task().k==='duel'&&!task().lesson)task().simple=touchControls()
 controlsMenu()
}
const mediaMode=()=>!!window.Audio&&(data.audioMode?data.audioMode==='media':appleTouch)
let fxBus,voicePlayer,effectPlayer
function resetContext(){
 const prev=fxBus
 fxBus=null
 try{prev?.close()?.catch(()=>{})}catch{}
}
function mediaSession(active){
 try{
  const session=device.audioSession
  const type=active?'playback':'auto'
  if(session&&session.type!==type)session.type=type
 }catch{}
}
function wakeContext(){
 try{
  const Ctx=window.AudioContext||window.webkitAudioContext
  if(!Ctx)return
  if(fxBus?.state==='closed'||fxBus?.state==='interrupted')resetContext()
  if(!fxBus)fxBus=new Ctx()
  if(fxBus.state!=='running')fxBus.resume()?.catch(()=>{})
 }catch{}
 return fxBus
}
function createAudioPlayer(){
 const audio=new window.Audio()
 audio.preload='auto'
 audio.playsInline=true
 return {audio,ready:false,priming:false,inUse:false,token:0}
}
function getPlayer(effect){
 return effect?(effectPlayer??=createAudioPlayer()):(voicePlayer??=createAudioPlayer())
}
// Safari may require a real tap before the first delayed sound. Authorize the same
// two elements we use afterwards, without a loop, autoplay on page load or a network call.
function primeMedia(slot){
 if(slot.ready||slot.priming||slot.inUse)return
 const token=++slot.token
 slot.priming=true
 const finish=ok=>{
  if(token!==slot.token)return
  slot.ready=ok;slot.priming=false
 }
 try{
  slot.audio.src=wave('quiet')
  Promise.resolve(slot.audio.play()).then(()=>finish(true),()=>finish(false))
 }catch{finish(false)}
}
function wakeVoice(gesture=false){
 if(document.hidden)return
 mediaSession(true)
 if(!mediaMode()||(gesture&&appleTouch&&fxBus?.state!=='running'))wakeContext()
 if(gesture&&window.Audio&&(appleTouch||mediaMode()||!fxBus)){
  try{primeMedia(getPlayer(false));primeMedia(getPlayer(true))}catch{}
 }
}
function unlockSound(){if(data.sound)wakeVoice(true)}
for(const name of ['click','touchend','pointerup','keydown'])document.addEventListener(name,unlockSound,{capture:true,passive:true})
function resetPlayers(){
 for(const slot of [effectPlayer,voicePlayer]){
  if(!slot)continue
  slot.cancel?.()
  slot.token++;slot.ready=slot.priming=false
  slot.audio.pause()
 }
 mediaSession(false)
}
function playMedia(src,effect,current,next,fail,rate=1){
 let slot
 try{slot=getPlayer(effect)}catch{return fail()}
 slot.cancel?.()
 const a=slot.audio,token=++slot.token
 let timer
 const handle={stop:()=>finish()}
 const finish=(callback)=>{
  if(token!==slot.token)return
  slot.token++;clearTimeout(timer)
  a.onended=a.onerror=a.onplaying=null
  slot.inUse=false;slot.cancel=null
  if(activeClip===handle)activeClip=null
  a.pause()
  if(current())callback?.()
 }
 slot.priming=false;slot.inUse=true;slot.cancel=handle.stop
 if(!effect)activeClip=handle
 const error=()=>{if(token===slot.token){slot.ready=false;finish(fail)}}
 const playing=()=>{
  if(token!==slot.token)return
  slot.ready=true
  clearTimeout(timer)
  // Recover if playback was accepted but never actually advanced.
  timer=setTimeout(()=>{
   if(token!==slot.token)return
   if(!a.currentTime&&!a.ended)return error()
   const remaining=Number.isFinite(a.duration)?Math.max(0,a.duration-a.currentTime):30
   timer=setTimeout(()=>finish(next),1000+1000*remaining/a.playbackRate)
  },1100)
 }
 try{
  a.pause()
  a.src=src
  a.defaultPlaybackRate=a.playbackRate=effect?1:rate
  if('preservesPitch' in a)a.preservesPitch=true
  a.onplaying=playing
  a.onended=()=>{if(a.ended)finish(next)}
  a.onerror=()=>{if(a.error)error()}
  timer=setTimeout(error,1800)
  Promise.resolve(a.play()).then(playing,error)
 }catch{error()}
}
async function playWebClip(b64,current,next,fail,rate){
 const ctx=wakeContext()
 if(!ctx)return fail()
 let source,finished=false,timer
 function end(callback){
  if(finished)return
  finished=true;clearTimeout(timer)
  if(source){
   if(activeClip===source)activeClip=null
   source.onended=null
   if(callback===fail)try{source.stop()}catch{}
  }
  if(current())callback()
 }
 try{
  const bytes=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0))
  timer=setTimeout(()=>end(fail),1800)
  const buffer=await ctx.decodeAudioData(bytes.buffer)
  if(!current()||finished){clearTimeout(timer);return}
  if(ctx.state!=='running')await ctx.resume()
  if(!current()||finished){clearTimeout(timer);return}
  if(ctx.state!=='running'||ctx!==fxBus)throw Error('paused')
  source=ctx.createBufferSource()
  source.buffer=buffer;source.playbackRate.value=rate
  source.connect(ctx.destination)
  source.onended=()=>end(next)
  activeClip=source;source.start()
  clearTimeout(timer)
  const startedAt=ctx.currentTime
  if(buffer.duration)timer=setTimeout(()=>{
   if(!current())return
   if(ctx.currentTime===startedAt)return end(fail)
   timer=setTimeout(()=>end(next),1000+1000*buffer.duration/rate)
  },900)
 }catch{end(fail)}
}
function playClip(b64,current,next,fallback,rate=1){
 const media=fail=>playMedia((b64.startsWith('UklGR')?'data:audio/wav;base64,':'data:audio/mpeg;base64,')+b64,false,current,next,fail,rate)
 const web=fail=>playWebClip(b64,current,next,fail,rate)
 if(!window.Audio)return web(fallback)
 if(mediaMode()||!fxBus||rate!==1&&!data.audioMode)media(()=>web(fallback))
 else web(()=>media(fallback))
}
const synth=window.speechSynthesis
let hoverTimer,holdTimer,touchEl,blockTap,voiceEpoch=0,reading=false
const voiceList=lang=>(synth?.getVoices()||[]).filter(v=>v.lang.toLowerCase().startsWith(lang)).sort((a,b)=>rank(b)-rank(a))
function rank(v){return (v.localService?5:0)+(/premium|enhanced|natural|neural|vyšší|rozšířen/i.test(v.name)?10:0)+(/zuzana|serena|samantha|eliska|eliška|sonia/i.test(v.name)?2:0)}
let pendingVoice=null,startSpeech
function hush(){
 clearTimeout(hoverTimer);clearTimeout(holdTimer);clearTimeout(startSpeech)
 voiceEpoch++;reading=false
 if(pendingVoice||synth?.speaking||synth?.pending){
  pendingVoice=null
  try{synth?.cancel()}catch{}
 }
 if(activeClip){const clip=activeClip;activeClip=null;clip.onended=null;try{clip.stop()}catch{}}
}
function englishCard(q){return q.show?q.deck[q.pos]:q.order[q.test]}
// Reuse whole phrases first. Equations and combinations of words use recorded pieces.
const czTens=['','','dvacet','třicet','čtyřicet','padesát','šedesát','sedmdesát','osmdesát','devadesát']
const czHundreds=['','sto','dvě stě','tři sta','čtyři sta','pět set','šest set','sedm set','osm set','devět set']
function readNumber(n){
 if(n<21)return nums[n]
 if(n>=1000000)return String(n).split('').map(v=>nums[v]).join(' ')
 let word='',left=n
 if(left>=1000){
  const i=Math.floor(left/1000)
  word=(i===1?'tisíc':i<=4?nums[i]+' tisíce':readNumber(i)+' tisíc')+' ';left%=1000
 }
 if(left>=100){word+=czHundreds[Math.floor(left/100)]+' ';left%=100}
 if(left>=21){word+=czTens[Math.floor(left/10)]+' ';left%=10}
 return (word+(left?nums[left]:'')).trim()
}
const cleanSpoken=s=>s.toLowerCase().normalize('NFC').replace(/[.,!?;:“”„…·–✦]+/g,' ').replace(/\s+/g,' ').trim()
let speechIndex=null
const letterClips=typeof letterAudio==='undefined'?{}:letterAudio
// Keep the new narrator independent of old vocabulary imports and loading order.
const guide=typeof guidePack==='undefined'?null:guidePack
function guideClip(id){return guide?.clips[id]}
function voiceParts(text,lang,pack){
 const whole=[[text,lang]]
 if(!pack||!text||guideClip(clipKey(lang,text))||letterClips[clipKey(lang,text)]||pack.clips[clipKey(lang,text)]||lang!=='cs')return whole
 if(speechIndex?.pack!==pack){
  const keys=new Map()
  for(const key of [...Object.keys(pack.clips),...Object.keys(letterClips)]){
   if(!key.startsWith('cs|'))continue
   const phrase=key.slice(3),alias=cleanSpoken(phrase).replace(/\d+/g,n=>readNumber(+n))
   if(alias&&(!keys.has(alias)||alias===phrase))keys.set(alias,phrase)
  }
  speechIndex={pack,keys}
 }
 const clean=cleanSpoken(String(text))
 const direct=speechIndex.keys.get(clean)
 if(direct)return [[direct,lang]]
 const normalized=clean.replace(/\d+/g,n=>readNumber(+n))
 const words=normalized.split(' '),at=[]
 at[words.length]=[]
 for(let i=words.length-1;i>=0;i--){
  for(let j=words.length;j>i;j--){
   if(!at[j])continue
   const key=speechIndex.keys.get(words.slice(i,j).join(' '))
   if(key&&(!at[i]||at[i].length>at[j].length+1))at[i]=[[key,lang],...at[j]]
  }
 }
 return at[0]||whole
}

function say(t,en='',force=false,after=''){
 if(!force&&!data.sound){hush();return}
 const interrupted=!!(reading||synth?.speaking||synth?.pending)
 hush()
 if(data.usePack)wakeVoice(force)
 const epoch=voiceEpoch,q=run&&task(),card=q?.k==='english'&&englishCard(q)
 const current=()=>epoch===voiceEpoch&&(!card||run&&task()===q&&englishCard(q)===card)
 let queue=[[t,'cs'],[en,'en'],[after,'cs']].filter(v=>v[0])
 function next(){
  if(!current())return
  if(!queue.length){reading=false;pendingVoice=null;return}
  const [sentence,lang]=queue.shift()
  const id=clipKey(lang,sentence)
  // Inside a compound prompt "a" is usually the conjunction, not the letter.
  const isolated=id!=='cs|a'||clipKey('cs',t)===id||after===sentence
  const b64=data.usePack&&(guideClip(id)||isolated&&letterClips[id]||voicePack?.clips[id])
  if(b64){
   reading=true
   playClip(b64,current,next,()=>{
    soundNote('Nahrávku se nepodařilo přehrát. Zkus druhý přehrávač v nastavení.')
    systemVoice(sentence,lang)
   },clipRate(lang,id))
  }else systemVoice(sentence,lang)
 }
 function systemVoice(sentence,lang){
  if(!current())return
  if(!synth||typeof SpeechSynthesisUtterance!=='function'){if(force)soundNote('Hlas zařízení není dostupný.');next();return}
  const voices=voiceList(lang)
  const v=voices.find(x=>x.name===data.voices[lang])||voices[0]
  const u=new SpeechSynthesisUtterance(sentence)
  if(v)u.voice=v
  u.lang=v?.lang||(lang==='cs'?'cs-CZ':'en-GB')
  u.rate=(lang==='cs'?.96:.83)*speechRate(lang);u.pitch=1.04
  u.onend=()=>{if(current()&&pendingVoice===u)next()}
  u.onerror=e=>{
   if(!current()||pendingVoice!==u)return
   pendingVoice=null;reading=false
   if(!['interrupted','canceled'].includes(e.error)){
    if(queue.length)next()
    else toast('Zkontroluj hlas v nastavení zařízení.')
   }
  }
  pendingVoice=u;reading=true
  try{synth.speak(u)}catch{u.onerror({error:'unavailable'})}
 }
 // Let mobile speech engines clear the cancelled phrase before starting a new card.
 function begin(){
  if(!current())return
  if(data.usePack&&voicePack)queue=queue.flatMap(([value,lang])=>voiceParts(value,lang,voicePack))
  if(interrupted||card){reading=true;startSpeech=setTimeout(next,85)}
  else next()
 }
 const needAudio=()=>queue.some(([x,l])=>voiceParts(x,l,voicePack).some(([s,lang])=>{
  const id=clipKey(lang,s)
  return !guideClip(id)&&!letterClips[id]&&!voicePack?.clips[id]
 }))
 if(data.usePack&&publicLoading&&voiceRequest&&needAudio()){
  // Wait only for this card's recordings. Never start a stale or unrelated card.
  reading=true
  let tries=0
  function ready(){
   if(!current())return
   if(!publicLoading||!needAudio()||++tries>=150)return begin()
   startSpeech=setTimeout(ready,100)
  }
  ready()
 }else begin()
}
synth?.getVoices()
synth?.addEventListener?.('voiceschanged',()=>{
 const voices=document.getElementById('systemVoices')
 if(voices&&box.open&&!data.usePack)voices.innerHTML=deviceChoices()
})
function listen(el,force=false){
 if(!el||run?.locked||el.isConnected===false)return
 if(run&&!run.paused&&task().k==='english'&&el.classList?.contains('enFlip'))return readTask(force)
 say(el.dataset.say??el.getAttribute('aria-label')??'',el.dataset.en||'',force)
}
const target=e=>e.target.closest?.('[data-say],button[aria-label]')
let hoverEl,mouseX,mouseY
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||e.clientX===mouseX&&e.clientY===mouseY)return
 mouseX=e.clientX;mouseY=e.clientY
 const el=target(e)
 if(hoverEl===el)return
 hoverEl=el;clearTimeout(hoverTimer)
 if(!el||run&&!run.paused&&task().phase==='live')return
 const epoch=voiceEpoch
 hoverTimer=setTimeout(()=>{if(!el.classList?.contains?.('hearPrompt')&&epoch===voiceEpoch&&el===hoverEl&&el.isConnected&&data.sound&&!el.disabled&&!reading)listen(el)},340)
})
document.addEventListener('pointerout',e=>{if(!target(e)?.contains(e.relatedTarget)){hoverEl=null;clearTimeout(hoverTimer)}})
document.addEventListener('pointerdown',e=>{
 clearTimeout(hoverTimer);clearTimeout(holdTimer);blockTap=null;touchEl=target(e)
 if(run&&!run.paused&&task().phase==='live')return
 if(e.pointerType==='mouse'||!touchEl||!data.sound)return
 holdTimer=setTimeout(()=>{if(touchEl){blockTap=touchEl;touchEl.classList?.contains?.('hearPrompt')?readTask(true):listen(touchEl)}},370)
},true)
for(let event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{clearTimeout(holdTimer);touchEl=null},true)
document.addEventListener('contextmenu',e=>{if(target(e))e.preventDefault()})
document.addEventListener('click',e=>{
 const el=target(e)
 if(el&&el===blockTap){e.preventDefault();e.stopImmediatePropagation();blockTap=null;return}
 if(el?.classList.contains('listen'))listen(el)
},true)
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('listen')){e.preventDefault();listen(e.target)}})
function toggle(){
 if(run?.locked)return
 data.sound=!data.sound;save();hush()
 if(data.sound)wakeVoice(true)
 else resetPlayers()
 if(run){paint();readTask();if(task().phase==='live')animateFight(task())}
 else{map();say('Jsem tady. Pojďme si hrát!')}
}
const gameVersion='4.6.3'
let offlineText='Pro hraní offline otevři hru z její webové adresy.'
function offline(s){offlineText=s;let el=document.querySelector('#offline');if(el)el.textContent=s}
function help(){
 const t='Vyber zářícího bubáka. Když na obrázku chvilku podržíš prst, řeknu ti, co to je. V souboji se můžeš hýbat a skákat. Pěstí bouchni zblízka, hůlkou čaruj z dálky. Kouzlo nebo vlnu přeskoč, nebo zvedni štít!'
 popup('Jak hrát?',`<p>${t}</p><p>Před každým soubojem na mapě splň pět úkolů. U odpovědí s reproduktorem klepnutím posloucháš, zelenou fajfkou odpovídáš.</p><p>Stiskni štít včas a odrazíš střelu. Modrá ochrana trvá 1,2 sekundy, další štít můžeš zvednout po 3,2 sekundách.</p><p>Ve sbírce si vyber kamaráda na další cestu. Za hvězdičky si můžeš vybrat svítící legendu. V aréně si vyzkoušej údery a kouzla.</p><p>Každý úkol přinese 100 bodů a dalších 20 za první pokus. Za každé tři sekundy pod minutu a půl získáš bod navíc. Učení slovíček a souboj se do času nepočítají.</p>${btn('closeBox()','Jdeme na to!','','primary')}`);say(t)
}
function voiceChoice(lang,title){
 return `<label>${title}<select onchange="data.voices['${lang}']=this.value;save();testVoice('${lang}')"><option value="">Automaticky</option>${voiceList(lang).map(v=>`<option value="${esc(v.name)}" ${data.voices[lang]===v.name?'selected':''}>${esc(v.name)}${v.localService?' · offline':''}</option>`).join('')}</select></label>${circle(`testVoice('${lang}')`,'sound','Poslechnout hlas').replace('<button ','<button '+readAttr(lang==='cs'?'Ahoj! Pomůžeš mi najít ztracenou hvězdičku?':'',lang==='en'?'Hello! Can you find the little star?':'')+' ')} `
}
function testVoice(l){say(l==='cs'?'Ahoj! Pomůžeš mi najít ztracenou hvězdičku?':'',l==='en'?'Hello! Can you find the little star?':'',true)}
function settings(){
 popup('Nastavení',`<section class="updates" aria-label="Aktualizace hry">
 <div class="versionLine"><strong>Bubáci · ${gameVersion}</strong><span id="lastCheck"></span></div>
 <div id="updateStatus" role="status" aria-live="polite"></div>
 <progress hidden id="updateProgress" aria-label="Stahování hry"></progress>
 <button hidden id="updateButton" onclick="gameUpdates.act()"></button>
 <p id="offline" class="hint">${offlineText}</p></section>
 <div class="quickSelect">
 <button class="switchHero" onclick="chooseCharacter('settings')" ${readAttr('Upravit postavu')}><span>${player(true)}</span><span>Změnit postavu<small>${petName()}</small></span>${icon('edit')}</button>
 ${lessonButton()}</div>
 <div id="soundTest">${soundPanel()}</div>
 <h3>Obtížnost úkolů</h3><div class="choices">${['Lehčí · 5–6 let','Těžší · 7–8 let'].map((a,i)=>btn(`data.hard=${i};save();settings()`,a,'',data.hard===i?'on':'')).join('')}</div>
  <div id="taskLevel">${levelPanel()}</div>
 <h3>Obtížnost soubojů</h3>${difficultyChoices('settings')}
 <div class="actions">${btn('controlsMenu()','⌨ Ovládání souboje')}</div>
 <h3>Rychlost výslovnosti</h3><div class="voiceChoices speeds">${speedPanel('cs')}${speedPanel('en')}</div>
 <h3>Předčítání</h3><div id="voicePack">${packUI()}</div>
 <p class="hint">U odpovědí s reproduktorem klepni pro poslech a potvrď zelenou fajfkou. Ostatní obrázky si poslechneš podržením prstu nebo najetím myší.</p>
 <div class="actions">${btn('help()','Jak hrát?')}${btn('closeBox()','Hotovo','','primary')}</div>`)
 window.gameUpdates?.render()
}


const routes=[
 ['Hladový Křečák','feed hunt duel english'],
 ['Hadí taneček','rhythm line duel pairs'],
 ['Zloděj písmen','shadow initial english duel spell'],
 ['Most přes bažinu','hop more duel maze'],
 ['Kostěný klíč','pairs pay code duel missing'],
 ['Rozlitý lektvar','mix sort duel english'],
 ['Pavučina zrcadel','mirror missing initial duel line'],
 ['Dinosauří školka','order feed duel code math'],
 ['Závody mušlí','hunt english hop duel more'],
 ['Světélka v hlubinách','rhythm mirror duel maze'],
 ['Osm rukou','sort spell pay duel mix'],
 ['Perlový poklad','math shadow english duel code'],
 ['Medová stezka','maze initial duel order feed'],
 ['Banánový obchod','pay more pairs duel spell'],
 ['Skákací koncert','line rhythm duel hop english'],
 ['Ostrov pomalých hodin','code clock missing duel mirror'],
 ['Dračí vejce','mix math english maze duel order']
]
const titles={feed:'Hostina',hunt:'Pátrání',duel:'Kouzelný souboj',english:'Slovíčka',rhythm:'Světlušky',line:'Korálky',pairs:'Pexeso',shadow:'Stíny',initial:'První písmeno',spell:'Slovní kouzlo',hop:'Skoky po kamenech',more:'Váhy',maze:'Bludiště',pay:'Obchůdek',code:'Malý programátor',missing:'Co zmizelo?',mix:'Lektvary',sort:'Třídění',mirror:'Zrcadlo',order:'Co bylo dřív?',math:'Počítání',clock:'Hodiny'}
const variants={feed:['pay','math'],hunt:['shadow','missing'],pairs:['missing','rhythm'],initial:['spell','shadow'],spell:['initial','line'],line:['mirror','rhythm'],pay:['feed','more'],more:['math','hop'],maze:['code','mirror'],code:['maze','hop'],order:['sort','line'],shadow:['hunt','pairs'],hop:['more','math'],missing:['pairs','hunt'],mix:['sort','feed'],sort:['order','hunt'],mirror:['line','maze'],rhythm:['pairs','missing'],math:['clock','pay'],clock:['math','pay']}
for(const [k,[ico,title]] of Object.entries(newGames))titles[k]=title
const bonusChallenges=['share','turn','rhyme','compare','sudoku','cases','clap','groups','trail','switches','syllable','steps','detective','change','last','minutes','pipes']
function pathFor(n){
 let route=routes[n][1].split(' '),v=data.visit[n]||0
 if(v){
  let j=(v-1)%route.length
  while(!variants[route[j]])j=(j+1)%route.length
  let choices=variants[route[j]].filter(k=>!route.includes(k))
  if(choices.length)route[j]=choices[(v-1)%choices.length]
  for(let side of [0,1]){
   let list=route.map((k,i)=>i).filter(i=>side?i>route.indexOf('duel'):i<route.indexOf('duel'))
   if(list.length>1&&v%2)[route[list[0]],route[list.at(-1)]]=[route[list.at(-1)],route[list[0]]]
  }
 }
 const extra=bonusChallenges[n]
 const options=Object.keys(newGames).filter(k=>k!==extra&&!route.includes(k))
 const next=v?options[(v-1+n*7)%options.length]:extra
 route.splice(route.indexOf('duel')+(n%2?1:0),0,next)
 // Keep the story's post-fight reward task and put five distinct lessons before every encounter.
 const demo=visualMath[(n+v)%visualMath.length]
 if(route.indexOf('duel')<5&&!route.some(k=>visualMath.includes(k)))route.splice(route.indexOf('duel'),0,demo)
 const pool=['cases','initial','odd','more','rhyme','line','feed','clap','shadow','hop','pairs','sort','order','detective','gap','turn','spell']
 for(let j=0;route.indexOf('duel')<5&&j<pool.length;j++){
  const k=pool[(n*5+v*3+j)%pool.length]
  if(!route.includes(k))route.splice(route.indexOf('duel'),0,k)
 }
 return route
}
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const fruits=['🍎','🍐','🍓','🍇','🍌','🍒'],veggies=['🥦','🌽','🥒','🥕','🥔']
const arrows=['⬆️','➡️','⬇️','⬅️']
const magic=['🔥','💧','🍃','🧊']
const animals=words.filter((_,i)=>![8,9,10,11,12,13,18,19].includes(i))
const foods=['🥜','🍎','🥕','🍌','🍓','🧀']
const palette=['🔴','🔵','🟢','🟡']
function make(k,n,h,operation){
 const arithmetic=k==='math'||visualMath.includes(k)
 const mathBand=arithmetic?(k==='hamster'?'minus':operation||pick(['plus','minus'])):courseList(1).includes(k)?'other':null
 const level=mathLevel(mathBand,h),scale=(max,min)=>scaled(max,min,level)
 let q={k,pos:0,taken:[],wrong:false,seq:[],list:[],msg:'',hint:'Zkus to ještě jednou.'}
 if(mathBand)Object.assign(q,{mathBand,mathLevel:level})
 if(arithmetic)q.sub=mathBand==='minus'
 if(k==='cases')return makeLetter(q,h,operation)
 if(visualMath.includes(k))return makeVisualMath(q,h)
 if(newGames[k])return makeExtra(q,h)
 const choice=(v,all)=>options(q,v,all,h)
 const w=['initial','spell'].includes(k)?(()=>{const x=pick(czechWords.filter(v=>v.text.length<=scale(h?7:4,3)));return [x.g,x.text]})():null
 switch(k){
 case 'feed':q.food=n===0?'🥜':n===7?'🥕':pick(foods);q.goal=rand(h&&level>=80?5:2,scale(h?10:5,2));q.msg='Naplň misku.';q.say='Mám hlad! Dej mi do misky tolik kousků, kolik vidíš teček. Pak ťukni na fajfku.';break
 case 'hunt':{
 let set=mix([...symbols,...fruits.slice(1)]);q.goal=rand(2,scale(h?5:3,2));q.answer=set.shift();q.list=mix([...Array(q.goal).fill(q.answer),...set.slice(0,(h?12:9)-q.goal)]);q.msg='Najdi všechny stejné obrázky.';q.say='Který obrázek hledáme? '+label(q.answer)+'. Najdi je všechny!';break}
 case 'english':return lesson(-1,0,h)
 case 'pairs':q.list=mix(mix([...symbols,...fruits.slice(1)]).slice(0,scale(h?6:3,2)).flatMap(x=>[x,x]));q.face=[];q.msg='Najdi dvojice.';q.say='Otoč dvě kartičky. Kde se schovává stejný obrázek?';break
 case 'shadow':{
 q.list=mix(times(names.length,i=>i)).slice(0,1+wrongCount(h));q.answer=pick(q.list);q.msg='Čí je to stín?';q.hint='Podívej se na uši, nožky a ocásek.';break}
 case 'initial':q.word=w;choice(w[1][0],Array.from('AEIOUKLMNPSTVRZŽŠ'));q.msg='Čím slovo začíná?';q.say=label(w[0])+'. Slyšíš první písmenko?';q.hint='Hledej písmenko '+label(q.answer)+'.';break
 case 'spell':q.word=w;q.seq=wordLetters(w[1]);q.list=mix(q.seq);if(q.seq.join('')===q.list.join(''))q.list.push(q.list.shift());q.msg='Poskládej slovo.';q.say=label(w[0])+'. Vyber písmenka po pořádku.';break
 case 'line':{
 let [a,b,c]=mix(symbols),pat=h&&level>60?pick([[a,b,c],[a,a,b],[a,b,b]]):[a,b];q.row=[...pat,...pat];q.list=mix([a,b,c]);q.seq=pat;q.msg='Prodluž řadu.';q.say='Podívej, jak se obrázky opakují. Jak bude řada pokračovat?';break}
 case 'hop':{let x=h?rand(1,scale(12)):1,step=h&&level>=80?pick([1,2]):1;q.seq=times(scale(h?5:4,3),i=>x+step*i);if(h&&pick([0,1]))q.seq.reverse();q.list=mix(q.seq);q.msg=q.seq[0]<q.seq[1]?'Od nejmenšího čísla.':'Od největšího čísla.';q.say='Přeskákej kameny. '+q.msg+' Začni číslem '+label(q.seq[0])+'.';break}
 case 'order':{
 q.seq=pick([['🥚','🐣','🐓'],['🌱','🌻','🍂'],['🐛','🟤','🦋']]);q.list=mix(q.seq);if(q.seq.join()===q.list.join())q.list.reverse()
 q.msg='Co bylo nejdřív?';q.say='Jak to šlo za sebou? Začni úplně od začátku.';break}
 case 'more':{let a=rand(1,scale(h?8:4,2)),b=a+rand(1,h?2:scale(3));q.list=mix([a,b]);q.food=pick(['🍌','🐚','🍎','💎']);q.answer=pick(q.list);q.msg=q.answer===a?'Kde je toho méně?':'Kde je toho víc?';q.hint='Zkus spočítat obě hromádky.';break}
 case 'math':{
 const max=scale(h?20:10),total=rand(2,max)
 q.b=rand(1,Math.min(total-1,h?max:scale(5)))
 q.a=q.sub?total:total-q.b
 const result=q.sub?total-q.b:total
 choice(result,times(max+1,i=>i).filter(x=>Math.abs(x-result)<4))
 q.msg=q.sub?'Kolik zbude?':'Kolik je to dohromady?'
 q.say='Kolik je '+label(q.a)+(q.sub?' mínus ':' plus ')+label(q.b)+'?'
 q.hint=!h||level<100?'Zkus to ještě jednou.':'Spočítej svítící tečky.'
 if(!h||level<100)countingBoard(q,q.a,q.b,q.sub)
 break}
 case 'clock':{let t=rand(1,12);choice(t,times(12,j=>j+1));q.msg='Kolik je hodin?';q.say='Kolik je hodin? Dívej se na krátkou ručičku.';q.hint='Hledej číslo, na které ukazuje žlutá ručička.';break}
 case 'pay':q.goal=rand(h&&level>=80?7:2,scale(h?20:8,3));q.list=(h?[1,2,5,10]:[1,2,5]).filter(x=>x<=q.goal);q.food=pick(['🍎','🧁','🍓','🧀']);q.msg='Zaplať přesně.';q.say='Přidej mince, ať máš přesně '+label(q.goal)+'. Pak klepni na fajfku.';break
 case 'sort':q.seq=mix([...mix(fruits).slice(0,scale(h?4:2)),...mix(veggies).slice(0,scale(h?4:2))]);q.list=['🍎','🥕'];q.msg='Ovoce, nebo zelenina?';q.say='Vlevo je košík na ovoce, vpravo na zeleninu. Kam patří '+label(q.seq[0])+'?';break
 case 'mix':q.seq=mix(magic).slice(0,scale(h?4:3,2));if(h&&level===100)q.seq.push(pick(magic));q.list=mix(magic);q.msg='Uvař lektvar podle receptu.';q.say='Přidej do kotlíku přísady zleva doprava.';break
 case 'rhythm':q.list=palette;q.seq=times(scale(h?5:3,2),()=>rand(0,3));q.msg='Zopakuj světýlka.';q.show=true;q.lit=-1;break
 case 'missing':q.list=mix([...fruits.slice(1),...symbols]).slice(0,scale(h?6:4,3));q.answer=pick(q.list);q.show=true;q.msg='Zapamatuj si obrázky.';break
 case 'mirror':{
 q.size=h?4:3;q.left=mix(times(q.size*q.size,i=>i)).slice(0,scale(h?6:3,2));q.seq=q.left.map(i=>i+q.size-1-2*(i%q.size));q.msg='Doplň zrcadlový obrázek.';q.say='Na pravé straně rozsviť stejná okénka jako v zrcadle. Začni u zlaté čáry.';break}
 case 'maze':{
 q.size=scale(h?6:4,3);q.at=0;q.edges=times(q.size**2,()=>[]);q.trail=[0]
 const visit=p=>{for(const v of mix([p-1,p+1,p-q.size,p+q.size])){
 if(v<0||v>=q.edges.length||v===0||q.edges[v].length||Math.abs(p%q.size-v%q.size)>1)continue
 q.edges[p].push(v);q.edges[v].push(p);visit(v)}}
 visit(0);q.msg='Najdi cestu ke hvězdě.';q.say='Klepej na zelená políčka. Najdi cestu ke hvězdičce.';break}
 case 'code':{
 q.size=scale(h?4:3,2);q.at=0;q.goal=q.size**2-1;q.list=arrows;q.moves=[]
 let road=[0];for(let d of mix([...Array(q.size-1).fill(1),...Array(q.size-1).fill(q.size)]))road.push(road.at(-1)+d)
 q.blocks=times(q.goal,i=>i).filter(i=>!road.includes(i)&&pick([1,1,0]));q.msg='Naprogramuj cestu.';q.say='Šipkami naplánuj cestu ke hvězdě. Vyhni se kamenům. Pak stiskni zelené tlačítko.';break}
 case 'duel':return newDuel(n)
 }
 return q
}
dict['🍂']='suché listí';dict['🟤']='kukla'


const gear=[
 [0,'🧪','Malinový lektvar','Vrátí dvě srdíčka a nabije kouzlo.'],
 [1,'🪶','Pírko','Odrazí střely a srazí soupeře o dva body.'],
 [3,'🧊','Ledová kostka','Zmrazí soupeře na čtyři sekundy.'],
 [5,'🔔','Zvonek','Zvuková vlna sebere tři body.'],
 [8,'🐚','Mušle','Na šest sekund tě ochrání.'],
 [12,'💎','Dračí krystal','Výbuch sebere čtyři body a nabije kouzlo.']]
const elements=[
 ['❄','Mráz','#55efff','Kouzlo na chvíli zmrazí soupeře.'],
 ['🔥','Plamen','#ff9d38','Ohnivá koule má větší sílu.'],
 ['⚡','Blesk','#faf352','Hůlka čaruje rychleji.'],
 ['♥','Život','#66ffaa','Třetí úder v řadě vrací srdíčko.']]
const elementOf=i=>[2,3,0,1,0,3,2,1,0,2,3,1,2,1,0,3,0][i]
const prices=[200,250,300,350,400,400,450,450,500,500,500,550,550,600,600,650,800]
const price=i=>prices[order.indexOf(i)]
const balance=()=>data.wins.reduce((a,b)=>a+b.score,0)+data.practice*25+(data.study?.points||0)-data.legends.reduce((n,i)=>n+price(i),0)
const rareArt=i=>monster(i,'B').replace('monster phaseB', 'monster phaseB luminous').replace('style="','style="--glow:'+elements[elementOf(i)][2]+';')
const petName=()=>data.pet>=0?(data.rare?'✦ ':'')+names[data.pet]:(data.h.g?'Hrdinka':'Hrdina')
const player=(head=false)=>data.pet<0?hero(data.h,head):data.rare?rareArt(data.pet):monster(data.pet,'C')
const trait=i=>i<0?'':(['Začíná s jiskrou navíc.','Má jedno srdíčko navíc.','Odrazí první zásah i bez štítu.'])[i%3]
function chooseCharacter(from='map'){
 if(run)return
 hush()
 const arena=from==='arena'
 const back=arena?'arenaMenu()':from==='settings'?'settings()':'closeBox()'
 const cardFor=(i,rare=false)=>{
  const active=data.pet===i&&data.rare===rare
  const title=i<0?(data.h.g?'Hrdinka':'Hrdina'):names[i]
  const art=i<0?hero(data.h):rare?rareArt(i):monster(i,'C')
  const label=title+(rare?', legenda':'')
  const [symbol,power]=rare?elements[elementOf(i)]:[]
  return `<button class="rosterCard ${rare?'shiny':''}" aria-pressed="${active}" aria-label="${label}" ${readAttr(label)} onclick="selectPet(${i},${rare},${arena})">
   ${active?`<span class="picked">${icon('check')}</span>`:''}
   <span class="portraitArt">${art}</span><b>${title}</b>${rare?`<small>${symbol} ${power}</small>`:''}</button>`
 }
 const legends=order.filter(i=>data.legends.includes(i))
 const friends=order.filter((i,n)=>data.wins[n])
 popup('Změnit postavu',`<div class="roster">
  <div class="myHero">${cardFor(-1)}<div>
  <span>Hraješ za</span><strong>${petName()}</strong>
  ${btn('customize()',icon('edit')+' Upravit vzhled','Upravit postavu')}</div></div>
  <h3>✦ Koupené legendy</h3>
  ${legends.length?`<div class="rosterGrid">${legends.map(i=>cardFor(i,true)).join('')}</div>`:
   `<p>Za hvězdičky si můžeš vybrat první legendu.</p>${btn('legendShop()',icon('star')+' Vybrat legendu','','goldBtn')}`}
  <h3>Kamarádi z výprav</h3>
  ${friends.length?`<div class="rosterGrid">${friends.map(i=>cardFor(i)).join('')}</div>`:'<p>Dokonči výpravu a přibude ti kamarád.</p>'}
  <div class="actions">${btn(back,'Zpět')}${legends.length?btn('legendShop()',icon('star')+' Další legendy','','goldBtn'):''}</div></div>`,true)
 if(legends.length||friends.length)say('Vyber si bubáka. S kým si chceš zakouzlit?')
}
const modes=[
 {name:'Lehká',note:'Pomalý soupeř. Poslední srdíčko ti zůstane.',life:5,speed:295,warning:1.35,rest:1.75,hp:14},
 {name:'Střední',note:'Štít prorazíš kouzlem. Přeskoč soupeřovy útoky.',life:5,speed:400,warning:.92,rest:1.18,hp:18},
 {name:'Těžká',note:'Rychlé výpady a dvojité střely. Máš čtyři srdíčka.',life:4,speed:525,warning:.65,rest:.83,hp:25}]
function difficultyChoices(where){
 return `<div class="choices difficulties">${modes.map((m,i)=>btn(`setDifficulty(${i},'${where}')`,m.name,m.name+' obtížnost',i===data.difficulty?'on':'')).join('')}</div><p class="modeNote">${modes[data.difficulty].note}</p>`
}
function setDifficulty(i,where){
 if(!modes[i])return
 data.difficulty=i;save()
 if(where==='settings')settings()
 else if(where==='arena')arenaMenu()
 else if(active()&&task().phase!=='live')paint()
 say(modes[i].note)
}
function legendShop(){
 popup('Legendární příšery',`<div class="actions">${btn('album()',icon('cards')+'Sbírka')}<span class="wallet">${icon('star')} ${balance()} bodů</span></div>
 <p class="hint">Vyber si zářící podobu na cestu i do arény. Máš ${data.legends.length} ze 17.</p>
 <div class="collection legends">${order.map(i=>{
  const [emoji,title,color]=elements[elementOf(i)],owned=data.legends.includes(i),chosen=data.rare&&data.pet===i
  const cost=owned?(chosen?'✓ Hraješ':'Vybrat'):icon('star')+price(i)
  return soundBtn(`legendCard(${i})`,`<small style="color:${color}">${emoji} ${title}</small>${rareArt(i)}<span>${names[i]}</span><b>${cost}</b>`,names[i]+'. '+title+(owned?'':'. '+price(i)+' bodů'),'legend '+(chosen?'selectedPet':owned?'collected':''))
 }).join('')}</div>`,true)
}
function legendCard(i){
 const [emoji,name,c,tip]=elements[elementOf(i)],owned=data.legends.includes(i),left=balance()-price(i)
 const choose=owned?btn(`selectPet(${i},true)`,'Vzít s sebou','','primary'):left<0?btn("arenaMenu()","Získat body v aréně"):btn(`buyLegend(${i})`,`Vyměnit ${price(i)} ${icon('star')}`, 'Vyměnit body za legendu','primary')
 const note=owned?'Tahle legenda je tvoje.':left<0?'Chybí ti '+(-left)+' bodů.':'Máš '+balance()+' bodů. Po výměně ti zbude '+left+'.'
 popup(names[i],`<div class="prize">${rareArt(i)}<strong style="color:${c}">${emoji} ${name}</strong></div><p>${tip}</p><p>${note}</p><div class="actions">${btn("legendShop()","Zpět")}${choose}</div>`)
 say(names[i]+'. '+tip+' '+note)
}
function buyLegend(i){
 if(run||!order.includes(i)||data.legends.includes(i)||balance()<price(i))return
 data.legends.push(i);selectPet(i,true)
 toast('✦ '+names[i]+' je tvůj! Zbývá '+balance()+' bodů.')
}
function pack(){
 return `<h3>Výbava na cestu</h3><div class="choices items">${gear.map(([at,e,t],j)=>data.wins.length>=at?soundBtn(`equip(${j})`,e,t,data.item===j?'on':''):btn(`unlock(${at})`,icon('lock'),`Odemkne se po ${at}. vítězství`)).join('')}</div>
 <p class="hint"><b>${gear[data.item][2]}</b> · ${gear[data.item][3]}</p>`
}
function equip(j){if(data.wins.length<gear[j][0])return;data.item=j;save();album();say(gear[j][2]+'. '+gear[j][3])}
function unlock(at){const s='Nejdřív dokonči výpravu číslo '+at+'.';toast(s);say(s)}
function album(){
 popup(`Moje sbírka · ${data.wins.length}/17`,`<div class="actions">${btn('customize()','Upravit hrdinu')}${btn('legendShop()',icon('star')+'Legendy · '+balance(),'','goldBtn')}${btn('arenaMenu()',icon('duel')+'Aréna','','primary')}</div>${pack()}
 <p>Doprovází tě ${petName()}. ${trait(data.pet)} ${data.rare?elements[elementOf(data.pet)][3]:''}</p><div class="collection">
 ${data.legends.map(i=>soundBtn(`selectPet(${i},true)`,rareArt(i)+'✦ '+names[i],names[i]+', legenda','collected '+(data.pet===i&&data.rare?'selectedPet':''))).join('')}
 ${soundBtn('selectPet(-1)',hero(data.h)+(data.h.g?'Hrdinka':'Hrdina'),'Vybrat vlastní postavu',data.pet<0?'collected selectedPet':'collected')}
 ${order.map((i,n)=>soundBtn(`card(${n})`,monster(i,data.wins[n]?'C':'A')+`<span>${names[i]}</span>`+(data.wins[n]?`<b>${icon('star')}${data.wins[n].score}</b>`:icon('lock')),names[i],data.wins[n]?'collected '+(data.pet===i&&!data.rare?'selectedPet':''):'missing')).join('')}</div>`,true)
}
function selectPet(i,rare=false,arena=false){
 if(run||!Number.isInteger(i)||i< -1||i>=names.length)return
 if(rare?!data.legends.includes(i):i!==-1&&!data.wins[order.indexOf(i)])return
 data.pet=i;data.rare=rare;save();map()
 if(arena)arenaMenu()
 else say(petName()+'. Jdeme na to!')
}
function stats(r){return `<div class="stats"><span><strong>${pic(r.score)}</strong>Body</span><span><strong>${format(r.time)}</strong>Čas</span><span><strong>${r.acc} %</strong>Přesnost</span></div>`}
function card(n){
 let i=order[n],r=data.wins[n]
 if(!r)return unlock(n+1)
 popup(names[i],`<div class="forms">${['A','B','C'].map((f,j)=>pic(monster(i,f)+['Soupeř','Legenda','Kamarád'][j],names[i])).join('')}</div><p>„${jokes[i]}“</p><p>${trait(i)}</p>${stats(r)}<div class="actions">${btn('album()','Sbírka')}${btn(`selectPet(${i})`,'Vybrat bojovníka','','primary')}${btn(`legendCard(${i})`,'✦ Legenda')}${btn(`start(${n})`,'Hrát znovu')}</div>`)
 say(names[i]+'. '+jokes[i])
}
function arenaMenu(){
 popup('Kouzelná aréna',`<div class="ready"><div>${player()}</div><span>${petName()}<br>${gear[data.item][1]} ${gear[data.item][2]}</span>${btn("chooseCharacter('arena')",'Změnit')}</div>${lessonButton()}${difficultyChoices('arena')}<div class="actions">${btn('legendShop()',icon('star')+'Legendy · '+balance(),'','goldBtn')}</div><p>Vyber si soupeře. Za běžný souboj v aréně získáš 25 bodů. Karty získáš na mapě.</p>
 <div class="collection">${order.map((i,n)=>i===data.pet?'':soundBtn(`start(${n},true)`,monster(i,'B')+names[i],names[i],'collected')).join('')}</div>`,true)
 say('Vyber si bubáka. S kým si chceš zakouzlit?')
}
// A short, untimed preview. It uses the arena's real movement, projectiles
// and hit detection without changing progress, equipment, difficulty or points.
const lessonMoves=['hit','spell','shield']
const lessonIcons={hit:'🥊',spell:'🪄',shield:'🛡️'}
function lessonButton(){
 return `<button class="lessonEntry" onclick="startTouchLesson()" ${readAttr('Úder. Kouzlo. Štít.')}><span aria-hidden="true">🥊 🪄 🛡️</span>Trénink jedním prstem</button>`
}
function startTouchLesson(){
 if(run)return
 stopFight();hush();clearTimeout(delay);box.close()
 const n=data.pet===order[0]?1:0
 const q=newDuel(n,0)
 q.simple=false;q.phase='live';q.lesson={step:0,busy:false,wait:0}
 q.foe.max=q.foe.life=5+Number(q.elem===1)
 q.spawn=Infinity
 run={n,i:order[n],tasks:[q],step:0,practice:true,total:0,start:performance.now(),paused:false,locked:false,miss:0,help:0}
 paint();animateFight(q);lessonPrompt(q)
}
function lessonPrompt(q){
 const t=q.lesson
 if(!t.busy)say(keyTitles[lessonMoves[t.step]])
}
function lessonTarget(q){
 const t=q.lesson
 return t&&!t.busy?lessonMoves[t.step]:null
}
function stepLesson(q,dt){
 const t=q.lesson,f=q.foe
 if(t.step===1)f.x=Math.min(810,f.x+dt*420)
 if(t.step===2&&f.life&&t.busy){
  // Give the child a full parry, even if they noticed the cue early.
  q.parry=1;q.me.shield=1
 }
 if(!t.busy||t.step===2)return
 if((t.step===0&&f.life===f.max)||(t.step===1&&f.life>2))return
 t.wait+=dt
 if(t.wait<.68)return
 t.step++;t.wait=0;t.busy=false
 if(t.step===2){
  f.cast=.32
  launch(q,f,'shot',1,235,26,'#ff79ef')
 }
 lessonPrompt(q)
}
function finishTouchLesson(){
 map()
 popup('Skvělá práce!',`<div class="lessonPrize">${player()}</div>
  <div class="lessonStars">★★★</div>
  <div class="actions">${soundBtn('startTouchLesson()','↻ Znovu','Hrát znovu','')}${btn('map()','Na mapu','','primary')}</div>`)
 say('Skvělá práce!')
}
// Duels use a fixed simulation step. All distances are in arena units.
const limit=(v,min,max)=>Math.max(min,Math.min(max,v))
const defaultKeys=Object.freeze({left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp',shield:'KeyA',spell:'KeyS',hit:'KeyD',item:'KeyL'})
const keyTitles={left:'Vlevo',right:'Vpravo',jump:'Skok',shield:'Štít',spell:'Kouzlo',hit:'Úder',item:'Výbava'}
const keyLabels={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Mezerník'}
const allCodes=[...Object.keys(keyLabels),...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',c=>'Key'+c),...Array.from('1234567890',c=>'Digit'+c)]
const moves=Object.keys(defaultKeys)
function validKeys(keys){
 return keys&&moves.every(m=>allCodes.includes(keys[m]))&&new Set(moves.map(m=>keys[m])).size===moves.length
}
if(!validKeys(data.keys))data.keys={...defaultKeys}
const keyLabel=code=>keyLabels[code]||code.slice(-1)
const hotkey=m=>keyLabel(data.keys[m])
let binding=null
function controlsMenu(){
 binding=null;hush()
 popup('Ovládání souboje',`<div class="choices">${[['auto','Automaticky'],['simple','Jedním prstem'],['full','Všechna tlačítka']].map(([value,label])=>btn("changePad('"+value+"')",label,'',(data.padMode||'auto')===value?'on':'')).join('')}</div>
 <p class="hint">Jedním prstem · klepni na soupeře pro úder, na zem pro pohyb nebo na svou postavu pro skok. Při lehkém souboji hra přeskočí vlnu a použije výbavu sama.</p>
 <h3>Klávesnice</h3><p class="hint">Vyber akci a stiskni novou klávesu. Obsazené klávesy si vymění místa.</p>
 <div class="keyList">${moves.map(m=>btn(`pickBinding('${m}')`,keyTitles[m]+`<kbd>${hotkey(m)}</kbd>`,keyTitles[m]+' · '+hotkey(m)).replace('<button ', '<button '+readAttr(keyTitles[m])+' ')).join('')}</div>
 <p class="hint">Esc pozastaví hru. Změny se ukládají do tohoto zařízení.</p>
 <div class="actions">${btn('resetBindings()','Výchozí klávesy')}${btn(run?.paused?'resumeMenu()':'settings()','Hotovo','','primary')}</div>`)
}
function pickBinding(m){
 if(!moves.includes(m))return
 binding=m
 popup(keyTitles[m],`<p>Stiskni klávesu nebo ji vyber dole.</p>
 <div class="keyPicker">${allCodes.map(code=>btn(`assignKey('${code}')`,keyLabel(code),'',data.keys[m]===code?'chosen':'')).join('')}</div>
 <div class="actions">${btn('controlsMenu()','Zrušit')}</div>`)
}
function assignKey(code){
 if(!binding||!allCodes.includes(code))return
 const previous=moves.find(m=>data.keys[m]===code)
 if(previous)data.keys[previous]=data.keys[binding]
 data.keys[binding]=code
 save();controlsMenu()
}
function resetBindings(){data.keys={...defaultKeys};save();controlsMenu()}
function inputCode(e){
 if(e.code==='Space'||e.key===' '||e.key==='Spacebar')return 'Space'
 if(/^[a-z]$/i.test(e.key||''))return 'Key'+e.key.toUpperCase()
 return e.code||e.key
}
const fightersKeys=new Map()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let frameId
function stopFight(){
 fightersKeys.clear()
 if(frameId!=null)cancelAnimationFrame(frameId)
 frameId=null
}
const effectSounds={
  punch:[185,43,.13,.21,'triangle'],smash:[235,30,.21,.23,'triangle'],magic:[355,1210,.22,.07,'sine'],
  hop:[170,450,.13,.06,'sine'],gem:[660,1520,.17,.075,'sine'],bump:[275,75,.18,.1,'triangle'],whoosh:[430,135,.19,.05,'triangle']
}
const waves=new Map()
// Render the short combat effects as PCM once for the native player. Keep them
// local so the exact same sound test and battles also work in airplane mode.
function wave(type){
 if(waves.has(type))return waves.get(type)
 const [a,b,len,level,shape]=type==='quiet'?[1,1,.04,0]:effectSounds[type]
 const rate=22050,n=Math.round(len*rate),buffer=new ArrayBuffer(44+n*2)
 const view=new DataView(buffer)
 const put=(at,text)=>{for(let i=0;i<text.length;i++)view.setUint8(at+i,text.charCodeAt(i))}
 put(0,'RIFF');view.setUint32(4,36+2*n,true);put(8,'WAVEfmt ')
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true)
 view.setUint32(24,rate,true);view.setUint32(28,rate*2,true)
 view.setUint16(32,2,true);view.setUint16(34,16,true);put(36,'data');view.setUint32(40,n*2,true)
 let phase=0
 for(let i=0;i<n;i++){
  phase+=a*Math.pow(b/a,i/n)/rate
  const amp=level*Math.min(1,i/(.012*rate))*Math.pow(1-i/n,2)
  const value=shape==='triangle'?1-4*Math.abs(phase%1-.5):Math.sin(2*Math.PI*phase)
  view.setInt16(44+i*2,Math.round(32767*amp*value),true)
 }
 const url='data:audio/wav;base64,'+btoa(String.fromCharCode(...new Uint8Array(buffer)))
 waves.set(type,url)
 return url
}
function soundFX(type){
 if(!data.sound||document.hidden)return
 function blocked(){if(box.open)soundNote('Efekt se nepodařilo přehrát. Zkus druhý přehrávač.')}
 function native(fail){
  if(!window.Audio)return fail()
  try{playMedia(wave(type),true,()=>data.sound&&!document.hidden,()=>{},fail)}catch{fail()}
 }
 function web(fail){
  try{
   const ctx=wakeContext()
   if(!ctx||ctx.state!=='running')return fail()
   const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
   const [a,b,len,level,shape]=effectSounds[type]
   osc.type=shape;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+len)
   gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(level,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+len)
   osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+len+.01)
  }catch{fail()}
 }
 if(mediaMode())native(()=>web(blocked))
 else web(()=>native(blocked))
}
function newDuel(n,d=data.difficulty){
 const m=modes[d],pet=data.pet
 const actor=(x,dir,max)=>({x,y:0,vy:0,knock:0,dir,life:max,max,hurt:0,inv:0,swing:0,cast:0,walk:0,shield:0,ice:0})
 const me=actor(200,1,m.life+Number(pet>=0&&pet%3===1)),foe=actor(800,-1,m.hp+worldOf(n)*2)
 return {k:'duel',phase:'ready',simple:touchControls(),d,m,me,foe,time:0,used:false,hitCD:0,spellCD:0,shieldCD:0,parry:0,chain:0,combo:0,
  elem:data.rare?elementOf(pet):-1,guard:pet>=0&&pet%3===2,power:pet>=0&&pet%3===0?1:0,
  plan:'roam',timer:1.55,turn:0,pattern:[],style:order[n]%4,stage:worldOf(n),chase:0,
  bolts:[],particles:[],pickup:null,spawn:3.6,shake:0,freeze:0,aim:null,flash:0}
}
function beginFight(){
 if(!active()||task().k!=='duel'||!['ready','lost'].includes(task().phase))return
 stopFight();hush()
 if(data.sound)wakeVoice(true)
 const q=newDuel(run.n)
 run.tasks[run.step]=q;q.phase='live';paint();animateFight(q)
}
function duelView(q){
 const [at,g,name,tip]=gear[data.item]
 if(q.phase!=='live'){
  const retry=q.phase==='lost'
  return `<div class="lobby"><div class="panel fightIntro">
  <h2>${retry?'Odveta?':'Kouzelný souboj'}</h2>
  <div class="lineup"><div>${player()}<b>${petName()}</b></div><strong>VS</strong><div>${monster(run.i,'B')}<b>${names[run.i]}</b></div></div>
  <div class="miniGuide">${(q.simple?lessonMoves:['shield','spell','hit']).map(m=>`<span>${lessonIcons[m]} ${keyTitles[m]} ${q.simple?'':'<kbd>'+hotkey(m)+'</kbd>'}</span>`).join('')}</div>
  ${difficultyChoices('lobby')}
  <div class="actions">${btn('beginFight()',icon('play')+(retry?'Znovu':'Do boje!'),'','primary')}${circle('readTask(true)','sound','Jak bojovat')}</div>
  </div></div>`
 }
 const hud=(side,title)=>`<div class="status ${side}"><b>${title}</b><strong id="${side}HP"></strong><div><i id="${side}Bar"></i></div></div>`
 const actor=(id,art)=>`<div class="actor" id="${id}"><div class="sprite">${art}</div></div>`
 const control=(key,ico,help=keyTitles[key])=>`<button data-move="${key}" aria-label="${help}" title="${help} (${hotkey(key)})"><span>${ico}</span><b>${keyTitles[key]}</b><kbd>${data.keys[key]==='Space'?'␣':hotkey(key)}</kbd><i></i></button>`
 const item=q.simple&&q.d?control('item',g,name+'. '+tip):''
 return `<div class="fightHUD">${hud('me',petName())}<div class="charge"><div id="energy" aria-label="Síla kouzla"></div>${item}</div>${hud('foe',names[run.i])}</div>
 <div class="ring" id="ring" tabindex="-1" aria-label="Bojová plocha">
 <div class="runway"></div><div class="shadowSpot" id="foot1"></div><div class="shadowSpot" id="foot2"></div>
 ${actor('mine',player())}${actor('theirs',monster(run.i,'B'))}
 <canvas id="sparks" aria-hidden="true"></canvas>
 <div class="danger" id="danger"></div>
 </div>
  ${q.lesson||q.simple?`<div class="pad lessonPad ${q.lesson?'guided':'touchPad'}">${lessonMoves.map(k=>control(k,lessonIcons[k])).join('')}</div>`:`<div class="pad">
 ${control('left','◀')}${control('right','▶')}${control('jump','⬆')}
 ${control('shield','🛡️','Štít. Zachyť útok a odraz střelu.')}${control('spell',q.elem<0?'🪄':elements[q.elem][0])}${control('hit','🥊','Doběhni a bouchni')}${control('item',g,name+'. '+tip)}
 </div>`}`
}
function handleMove(q,key){
 const a=q.me
 if(q.phase!=='live'||a.life<=0)return
 if(q.lesson){
  if(key!==lessonTarget(q)){
   if(!q.lesson.busy&&!reading)lessonPrompt(q)
   return
  }
  q.lesson.busy=true
  hush()
 }
 if(key==='jump'&&a.y<=0&&a.vy<=0){
  a.vy=790;soundFX('hop');burst(q,a.x,8,'#ccfcff',7);return
 }
 if(key==='shield'&&!q.shieldCD&&!a.shield){
  q.shieldCD=3.2;a.shield=1.2;q.parry=q.simple?1.2:.45;q.chase=0;q.aim=null
  burst(q,a.x,68,'#85eeff',9);soundFX('whoosh')
  return
 }
 if(key==='hit'&&!q.hitCD){q.chase=1.5;q.aim=null}
 if(key==='spell'&&!q.spellCD){
  const max=q.power===3
  if(q.simple){a.dir=a.x<=q.foe.x?1:-1;q.aim=null}
  q.chase=0;q.spellCD=q.elem===2?.86:1.26;a.cast=.28
  const damage=(max?5:2)+Number(q.elem===1)
  if(max)q.power=0
  launch(q,a,'star',damage,max?900:745,max?44:28,max?'#ffeb5d':elements[q.elem]?.[2]||'#5ffaff')
  a.knock=-a.dir*105;soundFX('magic')
 }
 if(key==='item'&&!q.used){
  q.used=true;q.flash=.42
  switch(data.item){
   case 0:a.life=Math.min(a.max,a.life+2);q.power=3;break
   case 1:for(const b of q.bolts)if(!b.ally){b.ally=true;b.v=-b.v;b.color='#ffdf6e'};hurtEnemy(q,2);break
   case 2:q.foe.ice=4;break
   case 3:hurtEnemy(q,3);break
   case 4:a.shield=6;break
   case 5:hurtEnemy(q,4);q.power=3;break
  }
  burst(q,a.x,70,'#99ffc9',22,gear[data.item][1]);soundFX('gem')
 }
}
function fightLive(){return active()&&!box.open&&task().phase==='live'}
function holdMove(id,k){
 if(!fightLive()||fightersKeys.has(id))return
 fightersKeys.set(id,k);handleMove(task(),k)
}
// A held key can outlive a fight, a focus change or a pause dialog.
const capturedKeys=new Set()
function consumeKey(e){
 e.preventDefault();e.stopImmediatePropagation()
}
document.addEventListener('keydown',e=>{
 const code=inputCode(e)
 if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
 if(capturedKeys.has(code)&&e.repeat){consumeKey(e);return}
 if(binding&&box.open){
  if(code==='Tab')return
  if(code==='Enter')return
  consumeKey(e);capturedKeys.add(code)
  if(e.repeat)return
  if(code==='Escape')controlsMenu()
  else if(allCodes.includes(code))assignKey(code)
  else toast('Vyber písmeno, číslo, šipku nebo mezerník.')
  return
 }
 const combat=run&&task()?.k==='duel'
 if(!combat)return
 const live=fightLive()
 const move=live&&moves.find(m=>data.keys[m]===code)
 if(!move&&code!=='Space'&&!(live&&code==='Escape'))return
 consumeKey(e);capturedKeys.add(code)
 if(e.repeat)return
 if(code==='Escape'){pauseGame();return}
 if(move)holdMove(code,move)
},true)
document.addEventListener('keyup',e=>{
 const code=inputCode(e)
 fightersKeys.delete(code)
 if(capturedKeys.delete(code)||code==='Space'&&run&&task()?.k==='duel')consumeKey(e)
},true)
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,e=>fightersKeys.delete(e.pointerId),true)
document.addEventListener('pointerdown',e=>{
 if(!fightLive()||e.button!==0)return
 const btn=e.target.closest('[data-move]'),ring=e.target.closest('#ring')
 if(btn){
  e.preventDefault();btn.setPointerCapture?.(e.pointerId)
  holdMove(e.pointerId,btn.dataset.move)
 }else if(ring&&!task().lesson){
  const bounds=ring.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width*1000,q=task()
   const onActor=(id,pos)=>{
    const rect=document.getElementById(id)?.getBoundingClientRect?.()
    return rect?.width?e.clientX>=rect.left-6&&e.clientX<=rect.right+6&&e.clientY>=rect.top-6&&e.clientY<=rect.bottom+6:Math.abs(x-pos)<105
   }
   if(q.simple){
    const enemy=onActor('theirs',q.foe.x),mine=onActor('mine',q.me.x)
    if(enemy&&(!mine||Math.abs(x-q.foe.x)<=Math.abs(x-q.me.x)))handleMove(q,'hit')
    else if(mine)handleMove(q,'jump')
    else {q.chase=0;q.aim=limit(x,95,905)}
   }else if(Math.abs(x-q.foe.x)<125)handleMove(q,'hit')
   else if(Math.abs(x-q.me.x)<90)handleMove(q,'jump')
   else {q.chase=0;q.aim=limit(x,95,905)}
 }
})
document.addEventListener('click',e=>{
 if(fightLive()&&e.detail===0){
  const key=e.target.closest?.('[data-move]')?.dataset.move
  if(key)handleMove(task(),key)
 }
})
window.addEventListener?.('blur',()=>{if(fightLive())pauseGame()})
function burst(q,x,y,color,n,text=''){
 for(let i=0;i<(reduced.matches?3:n);i++){
  const angle=i*6.283/n,v=rand(110,395)
  q.particles.push({x,y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v+65,color,life:.42,size:rand(3,10)})
 }
 if(text)q.particles.push({x,y:y+75,vx:0,vy:100,color,text,life:.8,size:32})
}
function launch(q,a,type,damage,speed,r,color){
 const dir=a.dir
 q.bolts.push({ally:a===q.me,x:a.x+dir*60,y:type==='wave'?24:a.y+72,v:dir*speed,r,type,damage,color,t:0})
}
function hurtEnemy(q,damage,heavy=false){
 const f=q.foe
 if(f.life<=0)return
 f.life=Math.max(0,f.life-damage);f.hurt=.23
 f.knock=(Math.sign(f.x-q.me.x)||1)*(heavy?740:285)
 if(heavy){
  if(q.plan!=='leap')f.vy=460
  if(!q.d&&q.plan==='dash'){q.plan='roam';q.timer=.7}
 }
 q.shake=heavy?.23:.12;q.freeze=heavy?.074:.036
 burst(q,f.x,f.y+80,heavy?'#ffda46':'#e3ffff',heavy?24:12,heavy?'PRÁSK!':'−'+damage)
 soundFX(heavy?'smash':'punch')
}
function hurtPlayer(q){
 const a=q.me
 if(a.inv||q.foe.life<=0||!a.life)return
 const safe=a.shield||q.guard
 if(!a.shield)q.guard=false
 a.inv=safe?.63:1.13
 if(!safe){
  a.life=Math.max(q.d?0:1,a.life-1)
  a.hurt=.27;a.knock=(Math.sign(a.x-q.foe.x)||-1)*535;q.shake=.16
  q.combo=0;soundFX('bump')
 }
 burst(q,a.x,a.y+70,safe?'#56faff':'#ffb295',13,safe?'ŠTÍT':'BUM!')
}
function stepBot(q,dt){
 const b=q.foe,p=q.me,m=q.m,dist=Math.abs(b.x-p.x)
 if(b.ice)return
 q.timer-=dt
 if(q.plan==='roam'){
  // Different monsters favour close combat, long shots, jumps or ground waves.
  const target=[185,480,350,410][q.style]
  const direction=dist>target+45?1:dist<target-45?-1:0
  b.walk=direction*b.dir
  b.x+=b.walk*dt*(130+36*q.d+q.stage*10)
  if(q.timer<=0){
   if(!q.pattern.length){
    const special=['dash','shot','leap','wave'][q.style]
    q.pattern=mix(['dash','wave','shot','leap',special])
    if(q.pattern.at(-1)===q.kind)q.pattern.reverse()
   }
   q.turn++;q.kind=q.pattern.pop();q.plan='wind';q.timer=m.warning
   b.walk=0;q.goal=limit(p.x,95,905)
  }
 }else if(q.plan==='wind'&&q.timer<=0){
  q.plan='roam';q.timer=m.rest
  if(q.kind==='dash'){
   q.plan='dash';q.timer=.62;q.rush=b.dir;b.swing=.48;soundFX('whoosh')
  }else if(q.kind==='leap'){
   q.plan='leap';b.vy=795;q.from=b.x;q.timer=.76;soundFX('hop')
  }else{
   const wave=q.kind==='wave'
   launch(q,b,q.kind,1,m.speed*(wave?.92:1),wave?34:27,wave?'#ffc65a':'#ff79ef')
   b.cast=.32;soundFX('whoosh')
   if(q.d===2&&!wave){q.plan='again';q.timer=.56}
  }
 }else if(q.plan==='again'&&q.timer<=0){
  launch(q,b,'shot',1,m.speed,26,'#ff79ef');b.cast=.28;q.plan='roam';q.timer=m.rest
 }else if(q.plan==='dash'){
  b.x+=q.rush*dt*(745+q.d*155)
  if(dist<145&&p.y<86){hurtPlayer(q);q.timer=0}
  if(q.timer<=0||b.x<85||b.x>915){q.plan='roam';q.timer=m.rest;b.swing=0}
 }else if(q.plan==='leap'){
  b.x=q.from+(q.goal-q.from)*limit(1-q.timer/.76,0,1)
  if(q.timer<=0){
   if(Math.abs(b.x-p.x)<166&&p.y<82)hurtPlayer(q)
   burst(q,b.x,12,'#ffc77a',20);soundFX('smash')
   q.plan='roam';q.timer=m.rest
  }
 }
}
// A tap during the highlighted window must be early enough for the
// normal shield duration. Only slow projectiles while the child can react.
function incoming(q,s){
 return !s.ally&&(q.me.x-s.x)*s.v>=0
}
function nearAttack(q){
 if(!q.simple||q.shieldCD||q.me.shield)return false
 if(!q.foe.ice&&(q.plan==='dash'||q.plan==='leap'))return true
 if(!q.foe.ice&&q.plan==='wind'&&q.timer<.32){
  if(q.kind==='dash'||q.kind==='leap')return true
  if(Math.abs(q.foe.x-q.me.x)<235)return true
 }
 return q.bolts.some(s=>incoming(q,s)&&Math.abs(s.x-q.me.x)<Math.abs(s.v)*.94)
}
function assistTouch(q){
 const p=q.me
 if(q.d||!q.simple||!q.foe.life)return
 const wave=q.bolts.find(s=>s.type==='wave'&&incoming(q,s)&&Math.abs(s.x-p.x)<175)
 if(wave&&!p.shield&&!p.y&&p.vy<=0)handleMove(q,'jump')
 if(q.used||q.time<1||q.lesson)return
 const need=data.item===0?p.life<=p.max-2:
  data.item===1?q.bolts.some(s=>incoming(q,s)):
  data.item===4?nearAttack(q):q.foe.life<=q.foe.max*.55
 if(need)handleMove(q,'item')
}
function stepFight(q,dt){
 if(q.phase!=='live')return
 if(q.freeze>0){q.freeze-=dt;return}
 const a=q.me,b=q.foe
 q.time+=dt
 const tick=(obj,keys)=>{for(const k of keys)obj[k]=Math.max(0,obj[k]-dt)}
 tick(q,['hitCD','spellCD','shieldCD','parry','chain','chase','shake','flash'])
 for(const f of [a,b]){
  tick(f,['shield','ice','inv','hurt','swing','cast'])
  f.x+=f.knock*dt;f.knock*=Math.exp(-9*dt)
  if(!f.ice){
   f.vy-=2060*dt;f.y=Math.max(0,f.y+f.vy*dt)
   if(!f.y&&f.vy<0)f.vy=0
  }
  f.walk=0
 }
 if(q.simple)assistTouch(q)
 const held=q.lesson?new Set():new Set(fightersKeys.values())
 if(held.has('hit')&&!q.chase&&!q.hitCD)handleMove(q,'hit')
 if(held.has('spell')&&!q.spellCD)handleMove(q,'spell')
 if(held.has('jump')&&!a.y)handleMove(q,'jump')
 const direct=Number(held.has('right'))-Number(held.has('left'))
 if(direct)q.aim=null
 if(q.aim!=null&&Math.abs(q.aim-a.x)<6)q.aim=null
 a.walk=direct||(q.aim!=null?Math.sign(q.aim-a.x):0)
 if(q.chase){
  const gap=Math.abs(b.x-a.x)
  a.walk=gap>171?a.dir:0
  if(gap<=190&&Math.abs(a.y-b.y)<111){
   q.combo=q.chain?q.combo%3+1:1;q.chain=1.42
   const big=q.combo===3
   a.swing=.26;q.hitCD=big?.96:.54;q.chase=0
   if(b.shield>0){
    burst(q,b.x,b.y+80,'#8efaff',9,'ŠTÍT')
    a.knock=-a.dir*1050;q.combo=0;soundFX('whoosh')
   }else{
   q.power=Math.min(3,q.power+1)
   if(q.elem===3&&big)a.life=Math.min(a.max,a.life+1)
   hurtEnemy(q,big?3:1,big)
   if(big&&q.d)b.shield=q.d===1?2.45:3.1
   }
  }
 }
 a.x+=a.walk*dt*(q.chase?745:438)
 if(q.lesson)stepLesson(q,dt)
 else if(b.life>0)stepBot(q,dt)
 if(Math.abs(a.y-b.y)<75&&Math.abs(a.x-b.x)<138&&q.plan!=='leap'){
  const spacing=(a.x<=b.x?1:-1)*(138-Math.abs(a.x-b.x))*.5
  a.x-=spacing;b.x+=spacing
 }
 a.x=limit(a.x,93,907);b.x=limit(b.x,93,907)
 a.dir=a.x<=b.x?1:-1;b.dir=-a.dir
 q.bolts=q.bolts.filter(s=>{
  if(q.lesson&&!s.ally&&!q.lesson.busy&&Math.abs(s.x-a.x)<145)return true
   s.t+=dt
   if(q.simple&&s.ally&&s.type==='star'){
    // A small vertical correction keeps a tap aimed at a jumping monster.
    s.y+=limit(b.y+65-s.y,-dt*680,dt*680)
   }
   const slow=q.simple&&!a.shield&&incoming(q,s)&&Math.abs(s.x-a.x)<Math.abs(s.v)*.94
   s.x+=s.v*dt*(slow?[.46,.65,.82][q.d]:1)
  const to=s.ally?b:a
  if(Math.abs(s.x-to.x)<56+s.r&&Math.abs(s.y-to.y-65)<53+s.r){
   if(s.ally){if(b.shield){burst(q,b.x,b.y+80,'#83edff',20);b.shield=0}
    hurtEnemy(q,s.damage,s.damage>=5);if(q.elem===0)b.ice=Math.max(b.ice,.55)}
   else if(q.parry&&a.shield){
    s.ally=true;s.v=-s.v;s.damage=2;s.color='#85eeff';s.type='star'
    q.parry=0;q.power=Math.min(3,q.power+1)
    burst(q,s.x,s.y,s.color,12,'ODRAZ!');soundFX('gem');return true
   }else hurtPlayer(q)
   burst(q,s.x,s.y,s.color,14);return false
  }
  return s.x>-80&&s.x<1080
 })
 if(!q.pickup&&(q.spawn-=dt)<=0){
  q.pickup={x:a.x<500?rand(555,820):rand(180,445),life:5}
 }
 if(q.pickup){
  if(Math.abs(q.pickup.x-a.x)<83&&a.y<95){
   q.power=3;burst(q,a.x,80,'#ffd748',20,'SUPER!');soundFX('gem')
   q.pickup=null;q.spawn=4.5
  }else if((q.pickup.life-=dt)<=0){q.pickup=null;q.spawn=2}
 }
 q.particles=q.particles.filter(p=>{
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.text)p.vy-=595*dt
  p.life-=dt;return p.life>0
 })
 if(!b.life||!a.life)q.phase=b.life?'lost':'won'
}
function endFight(q){
 stopFight()
 if(q.phase==='lost'){paint();readTask();if(document.hidden)pauseGame();return}
 run.locked=true
 delay=setTimeout(()=>{
  if(!run||task()!==q)return
  if(q.lesson)return finishTouchLesson()
  if(run.practice)return practiceDone()
  run.friendly=true
  solved(data.wins[run.n]?'Výborně!':'Máš nového kamaráda!')
 },520)
}
function animateFight(q){
 stopFight()
 const by=id=>document.getElementById(id)
 by('ring').focus?.({preventScroll:true})
 const canvas=by('sparks'),ctx=canvas.getContext('2d')
 const ui={ring:by('ring'),mine:by('mine'),theirs:by('theirs'),foot1:by('foot1'),foot2:by('foot2'),
  danger:by('danger'),meHP:by('meHP'),foeHP:by('foeHP'),meBar:by('meBar'),foeBar:by('foeBar'),energy:by('energy'),
  controls:[...game.querySelectorAll('[data-move]')]}
 let previous,acc=0,width,height
 function frame(stamp){
  if(!fightLive()||task()!==q)return
  acc+=Math.min(.075,Math.max(0,(stamp-(previous??stamp))/1000));previous=stamp
  while(acc>=1/90&&q.phase==='live'){stepFight(q,1/90);acc-=1/90}
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w&&h){
   if(w!==width||h!==height){
    width=w;height=h
    const ratio=Math.min(2,window.devicePixelRatio||1)
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
   }
   drawFight(q,ctx,ui,w,h)
  }
  if(q.phase!=='live'){endFight(q);return}
  frameId=requestAnimationFrame(frame)
 }
 frameId=requestAnimationFrame(frame)
}
function drawFight(q,c,ui,w,h){
 const a=q.me,b=q.foe,time=q.time,quiet=reduced.matches
 const X=x=>w*x/1000,Y=y=>h*(.8-y/445),r=Math.min(w/860,h/398),unit=Math.max(.56,r)
 const write=(node,s)=>{if(node.textContent!==s)node.textContent=s}
 const push=(el,prop,v)=>{if(el.style[prop]!==v)el.style[prop]=v}
 const wind=q.plan==='wind'&&!b.ice,danger=q.plan==='leap'||wind&&q.kind==='leap'
 const shake=quiet?0:q.shake*unit
 ui.ring.style.transform=`translate(${Math.sin(time*135)*shake*21}px,${Math.cos(time*102)*shake*13}px)`
 write(ui.meHP,'♥'.repeat(a.life)+(a.shield||q.guard?' 🛡':''))
 write(ui.foeHP,b.life+' / '+b.max)
 push(ui.meBar,'width',(a.life/a.max*100)+'%')
 push(ui.foeBar,'width',(b.life/b.max*100)+'%')
 const cue=q.lesson?lessonTarget(q):nearAttack(q)?'shield':q.simple&&b.shield&&!q.spellCD?'spell':null
 if(q.lesson){
  const stars=q.phase==='won'?3:q.lesson.step
  write(ui.energy,'★'.repeat(stars)+'☆'.repeat(3-stars))
  write(ui.danger,cue?lessonIcons[cue]+' '+keyTitles[cue]:q.phase==='won'?'★★★':'')
 }else{
  write(ui.energy,'✦'.repeat(q.power)+'✧'.repeat(3-q.power))
  write(ui.danger,cue==='shield'?'🛡️ Štít!':b.shield?'🛡 Použij kouzlo!':b.ice?'❄ Led!':wind?({dash:'🥊 Výpad!',shot:'☄ Střela!',wave:'〰 Vlna!',leap:'⬇ Pozor!'})[q.kind]:q.plan==='again'?'☄ Ještě jedna!':q.power===3?'✦ Superkouzlo!':q.time<2?(q.simple?'🥊 Úder':'🥊 Drž pěst pro sérii úderů'):'')
 }
 for(const button of ui.controls){
  const k=button.dataset.move
  if(q.lesson||q.simple)button.classList.toggle('hintMove',k===cue)
  button.classList.toggle('pressed',[...fightersKeys.values()].includes(k))
  button.classList.toggle('charged',k==='spell'&&q.power===3)
  button.classList.toggle('guarding',k==='shield'&&a.shield>0)
  const wait=k==='shield'?q.shieldCD/3.2:k==='spell'?q.spellCD/(q.elem===2?.86:1.26):k==='hit'?q.hitCD/.96:k==='item'&&q.used?1:0
  button.lastElementChild.style.transform='scaleY('+wait+')'
 }
 c.clearRect(0,0,w,h)
 function oval(x,y,rx,ry,fill,stroke,sw=2){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke()}
 }
 function star(x,y,r,color,n=4,spin=0){
  c.beginPath()
  for(let i=0;i<2*n;i++){
   const angle=spin+Math.PI*i/n,size=i%2?r*.42:r
   c.lineTo(x+Math.cos(angle)*size,y+Math.sin(angle)*size)
  }
  c.closePath();c.fillStyle=color;c.fill()
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col+'00');oval(x,y,r,r,g)
 }
 if(danger)oval(X(q.goal),Y(0),X(157),15*unit,'#ffb64355','#ffd776',3)
 if(wind){
  const pct=1-q.timer/q.m.warning
  oval(X(b.x),Y(0),X(115*pct),17*unit,'#ffab4266','#ffce46',3)
  if(q.kind==='dash'){
   const tip=X(b.x+b.dir*(220+pct*180))
   c.beginPath();c.moveTo(X(b.x),Y(0)-8);c.lineTo(tip,Y(0));c.lineTo(X(b.x),Y(0)+8);c.fillStyle='#ffcb59aa';c.fill()
  }
 }
 if(q.pickup){
  const x=X(q.pickup.x),y=Y(68+8*Math.sin(time*4))
  glow(x,y,56*unit,'#ffd651');star(x,y,33*unit,'#ffae22',5,-1.57);star(x,y,27*unit,'#fff479',5,-1.57)
 }
 function playerArt(f,el,spot,enemy){
  const x=X(f.x),y=Y(f.y),dir=f.dir
  const bounce=quiet||f.y?0:f.walk?Math.abs(Math.sin(time*14))*12:Math.sin(time*4+(enemy?1:0))*3
  const punch=f.swing?Math.max(0,Math.sin(Math.PI*f.swing/(enemy?.48:.26))):0
  const lean=(quiet?0:(f.hurt?-19:f.cast?-10:enemy&&wind?-12:punch*21)*dir+f.walk*6)
  el.style.left=f.x/10+'%';el.style.top=(80-f.y/4.45)+'%'
  el.style.transform=`translate(-50%,calc(-92% - ${bounce*r}px)) rotate(${lean}deg)`
  el.style.filter=f.ice?'sepia(.7) hue-rotate(135deg) saturate(3)':f.hurt?'brightness(1.7)':!enemy&&f.inv&&Math.sin(time*25)>0?'opacity(.65)':''
  spot.style.left=f.x/10+'%';spot.style.transform=`translate(-50%,-50%) scale(${1-f.y/400})`
  if(f.shield||!enemy&&q.guard||f.ice){
   oval(x,y-78*r,98*r,100*r,'#52dfff25','#affdff',2*unit)
   if(f.ice)star(x,y-116*r,39*r,'#cafaffcc',6,time)
   if(f.shield&&enemy){
    c.fillStyle='#8defff';c.strokeStyle='#1c578f';c.lineWidth=3*unit
    c.beginPath();c.moveTo(x,y-125*r);c.lineTo(x+31*r,y-110*r);c.lineTo(x+26*r,y-70*r)
    c.lineTo(x,y-50*r);c.lineTo(x-26*r,y-70*r);c.lineTo(x-31*r,y-110*r);c.closePath()
    c.fill();c.stroke();star(x,y-91*r,18*r,'#fff')
   }
  }
  if(f.cast)glow(x+dir*X(72),Y(f.y+72),unit*80*f.cast/.28,enemy?'#ef68ff':'#8cffff')
  if(f.swing||enemy&&q.plan==='dash'){
   const extent=enemy?1:punch,big=!enemy&&q.combo===3
   c.save();c.translate(x+dir*X(59+extent*49),Y(f.y+(big?85:63)+extent*13));c.scale(dir*unit,unit)
   c.rotate(-.16-(big?.46:0))
   const col=enemy?'#e374ff':big?'#ffcd3c':'#ff7b32'
   if(big)c.scale(1.27,1.27)
   for(let j=-1;j<=1;j++){
    c.strokeStyle='#fff4ae';c.lineWidth=4;c.beginPath();c.moveTo(-72-Math.abs(j)*8,j*12);c.lineTo(-18,j*7);c.stroke()
   }
   oval(-18,1,18,18,'#fff1c7','#321340',4)
   oval(9,-3,27,25,col,'#321340',4);oval(-1,12,16,10,col,'#321340',3)
   oval(14,-15,10,5,'#fff5');c.restore()
  }
 }
 playerArt(a,ui.mine,ui.foot1,false);playerArt(b,ui.theirs,ui.foot2,true)
 if(q.flash)oval(X(a.x),Y(a.y+68),X(350*(1-q.flash/.42)),100*unit*(1-q.flash/.42),null,'#b3ffdb',q.flash*12)
 for(const s of q.bolts){
  const x=X(s.x),y=Y(s.y),rad=s.r*unit,col=s.color
  for(let j=7;j>=1;j--){
   const f=(8-j)/8
   c.globalAlpha=f*.76;oval(x-Math.sign(s.v)*rad*.53*j,y+Math.sin(time*25-j)*4,rad*f,rad*f*.7,col)
  }
  c.globalAlpha=1;glow(x,y,rad*1.95,col)
  if(s.type==='wave'){
   for(let j=0;j<3;j++)oval(x-Math.sign(s.v)*rad*j,Y(0)-rad*.64,rad*.66,rad*(1.12-.19*j),col,'#fff1bc',2)
  }else{
   star(x,y,rad*1.24,col,s.ally?5:7,s.t*7)
   star(x,y,rad*.79,'#fff9d8',s.ally?5:7,s.t*7)
  }
 }
 for(const p of q.particles){
  c.globalAlpha=limit(p.life*4,0,1)
  if(p.text){
   const x=limit(X(p.x),54*unit,w-54*unit),y=Math.max(26*unit,Y(p.y))
   c.font='1000 '+p.size*unit+'px system-ui';c.textAlign='center';c.lineWidth=6*unit
   c.strokeStyle='#2c104d';c.strokeText(p.text,x,y);c.fillStyle=p.color;c.fillText(p.text,x,y)
  }else star(X(p.x),Y(p.y),p.size*unit,p.color,4,time*6)
 }
 c.globalAlpha=1
}
function practiceDone(){
 const i=run.i,n=run.n
 data.practice++;save();map();popup('Vyhráno!',`<div class="prize">${monster(i,'C')}</div><p>${names[i]} ti dává 25 bodů!</p><div class="actions">${btn('arenaMenu()','Další souboj')}${btn('legendShop()',icon('star')+'Legendy · '+balance())}${btn('map()','Na mapu','','primary')}</div>`);say('To byla jízda! Máš dvacet pět bodů.')
}


const task=()=>run.tasks[run.step]
const active=()=>run&&!run.paused&&!run.locked
function elapsed(){return run.total+(run.paused||run.locked||training()?0:performance.now()-run.start)}
function training(){let q=task();return q.k==='duel'||['english','phrase','talk'].includes(q.k)&&q.show}
function start(n,practice=false){
 if(!practice&&n>data.wins.length)return unlock(n)
 stopFight();clearTimeout(delay);box.close();hush()
 world=worldOf(n);scene.className='w'+world
 const list=practice?['duel']:pathFor(n)
 run={n,i:order[n],tasks:list.map(k=>make(k,n,data.hard)),step:0,total:0,start:performance.now(),paused:false,locked:false,miss:0,help:0}
 run.practice=practice
 if(!practice){data.visit[n]=(data.visit[n]||0)+1;save()}
 paint();readTask()
}
function readTask(force=false){
 if(!active())return
 let q=task()
 if(q.lesson)return lessonPrompt(q)
 if(q.k==='cases')return sayLetter(q,force)
 if(q.k==='duel')return q.phase!=='live'&&say(q.phase==='lost'?'Zkus to znovu. Můžeš si vybrat lehčí souboj.':'Pěstí se rozběhneš a bouchneš. Hůlkou vystřelíš kouzlo. Štítem se na chvilku ochráníš. Když ho zvedneš těsně před zásahem, střela se odrazí!','',force)
 if(q.k==='english')return speakEN(q,force)
 if(q.k==='phrase'||q.k==='talk')return sayPhrase(q,force)
 say(q.say||q.msg,'',force)
}
function topbar(q){
 if(q.lesson)return `<header>${circle('pauseGame()','pause','Pozastavit')}<div class="journey">Trénink jedním prstem</div>${circle('toggle()',data.sound?'sound':'mute',data.sound?'Ztlumit':'Zapnout předčítání')}</header>`
 const route=run.tasks.map((t,i)=>`<i class="${i<run.step?'hit':i===run.step?'present':''}">${i<run.step?'✓':t.k==='duel'?'✦':''}</i>`).join('')
 return `<header>${circle('pauseGame()','pause','Pozastavit')}<div class="journey"><b>${run.study?courses[run.study.s][0]:run.practice?'Kouzelná aréna':routes[run.n][0]}</b>${run.practice?'':`<div class="meter">${route}</div>`}</div>${circle('toggle()',data.sound?'sound':'mute',data.sound?'Ztlumit':'Zapnout předčítání')}</header>`
}
function paint(){
 const q=task(),duel=q.k==='duel'
 if(q.k==='english')hush()
 let body=duel?duelView(q):`<div class="arena">
 <div class="fighter" ${readAttr(petName())}>${player()}<b>${petName()}</b></div>
 <div class="panel quiz"><div class="topic">${titles[q.k]}</div><h2><button class="hearPrompt" onclick="readTask(true)" aria-label="Zopakovat zadání" ${readAttr('Zopakovat zadání')}>${q.msg} ${icon('sound')}</button></h2>
 ${render(q)}${previewBar(q)}<div id="feedback" aria-live="polite"></div></div>
 <div class="fighter foe" ${readAttr(names[run.i])}>${monster(run.i,run.friendly?'C':'A')}<b>${names[run.i]}</b></div></div>`
 game.innerHTML=`<section class="battle play-${q.k}">${topbar(q)}${body}${duel?'<div id="feedback" aria-live="polite"></div>':''}</section>`
}
const row=(a,cls='')=>`<div class="tiles ${cls}">${a.join('')}</div>`
// Only word, letter and number choices require a separate check. Direct
// actions like feeding, turning a card or moving on a board stay one tap.
const listeningTasks=new Set([...visualMath,'talk','phrase','syllable','sentence','story','readPic','opposite','rhyme','cases','clap','initial','spell','last','missingLetter','math','compare','measure','groups','change','gap','build','steps','shapes','minutes','clock','hop'])
const needsCheck=q=>!data.hard&&!q.show&&(listeningTasks.has(q.k)||q.k==='english'&&!q.pairs&&englishCard(q)?.cat===2)
const isUsed=(q,i)=>['phrase','sentence','syllable','spell','hop'].includes(q.k)&&q.taken.includes(i)
function optionButton(q,i,body,cz,cls='tile',en=''){
 if(!needsCheck(q))return soundBtn('act('+i+')',body,cz,cls,en)
 const selected=q.preview===i,used=isUsed(q,i)
 const mark=({zelenou:'🟢',modrou:'🔵',bílou:'⚪',žlutou:'🟡'})[cz]||''
 const amount=typeof q.list[i]==='number'&&q.list[i]>0&&q.list[i]<=10&&!['clock','minutes','compare','cases'].includes(q.k)
 const units=amount?'<span class="countDots" style="--dots:'+Math.min(5,q.list[i])+'" aria-hidden="true">'+('<i></i>'.repeat(q.list[i]))+'</span>':''
 return `<button class="${cls} hearOption${selected?' chosen':''}" aria-pressed="${selected}" aria-label="${esc(cz||en)}" ${readAttr(cz,en)} onclick="previewAnswer(${i},this)" ${used?'disabled':''}>${icon('sound')}<span>${mark}${body}</span>${units}</button>`
}
function previewBar(q){
 if(!needsCheck(q))return ''
 return `<div class="approve"><button class="primary" id="acceptAnswer" aria-label="Zkontrolovat" ${readAttr('Zkontrolovat')} onclick="acceptAnswer()" ${q.preview==null?'disabled':''}>${icon('check')}</button></div>`
}
function highlightAnswer(q){
 const accept=document.getElementById('acceptAnswer')
 if(accept)accept.disabled=q.preview==null
 for(const [i,el] of [...(game.querySelectorAll?.('.hearOption')||[])].entries()){
  el.classList.toggle('chosen',q.preview===i)
  el.setAttribute('aria-pressed',String(q.preview===i))
 }
}
function previewAnswer(i,el){
 if(!active()||!needsCheck(task())||!Number.isInteger(i)||i<0||i>=task().list.length||isUsed(task(),i))return
 const q=task()
 q.preview=i;highlightAnswer(q)
 const help=q.checkHint?'':'Pak klepni na fajfku.'
 q.checkHint=true
 say(el.dataset.say||'',el.dataset.en||'',true,help)
}
function acceptAnswer(){
 if(!active()||!needsCheck(task()))return
 const q=task(),i=q.preview
 if(!Number.isInteger(i)||i<0||i>=q.list.length||isUsed(q,i))return
 delete q.preview;highlightAnswer(q)
 act(i)
}
const tiles=(q,cls='')=>row(q.list.map((x,j)=>optionButton(q,j,x,label(x),'tile '+(x==='CH'?'doubleGlyph ':'')+(q.taken.includes(j)?'taken':''))),cls)
const submit=()=>btn('verifyCount()',icon('check'),'Zkontrolovat','primary confirm')
const undo=()=>btn('undoLast()','↶','Vzít poslední krok zpět','undo')
const dots=(n,f=n)=>`<div class="beads">${times(n,i=>`<i class="${i<f?'':'crossed'}"></i>`).join('')}</div>`
function countingBoard(q,a,b,sub,unit='🍎'){
 q.counter={a,b,sub,unit,moved:[],counted:[]}
}
// Objects stay in their original slots so small fingers never chase a moving target.
function counterView(q){
 const {a,b,sub,unit,moved,counted}=q.counter
 const size=sub?a:a+b,done=moved.length===b
 const tokens=times(size,i=>{
  const gone=sub&&moved.includes(i),added=!sub&&i>=a,empty=added&&!moved.includes(i)
  const mark=counted.indexOf(i),lit=mark!==-1
  const cls=gone?'gone':empty?'waiting':added?'added':''
  const title=gone?'Vrátit krok':empty?'plus':label(unit)
  return `<button class="counterToken ${cls} ${lit?'counted':''}" onclick="countTap(${i})" ${readAttr(title)} aria-label="${title}"><span>${empty?'+':unit}</span>${lit?'<b>'+(mark+1)+'</b>':''}</button>`
 }).join('')
 const goal=times(b,i=>'<i class="'+(i<moved.length?'filled':'')+'">'+(i<moved.length?'✓':sub?'−':'+')+'</i>').join('')
 const tip=done?'Teď vyber':sub?'mínus':'plus'
 return `<div class="countLab"><div class="countAction"><button onclick="countTap()" class="moveOne" ${readAttr(tip)} aria-label="${tip}">${done?'👆':sub?'−':'+'} ${unit} <span class="goalMarks" style="--marks:${Math.min(5,b)}">${goal}</span></button>
 <button class="again" onclick="resetCount()" aria-label="Zopakovat">↻</button></div>
 <div class="countTray" style="--columns:${Math.min(size,5)}">${tokens}</div></div>`
}
function resetCount(){
 if(!active()||!task().counter)return
 const q=task();q.counter.counted=[];q.counter.moved=[];delete q.preview;paint();readTask()
}
function countTap(i){
 if(!active()||!task().counter)return
 const q=task(),{a,b,sub,moved,counted}=q.counter,size=sub?a:a+b
 delete q.preview
 if(i!==undefined&&(!Number.isInteger(i)||i<0||i>=size))return
 if(sub&&moved.includes(i)){
  moved.splice(moved.indexOf(i),1);counted.length=0;paint();return say(label(moved.length))
 }
 if(moved.length<b){
  const next=times(size,x=>x).find(x=>(sub||x>=a)&&!moved.includes(x))
  const idx=i!=null&&(sub||i>=a)&&!moved.includes(i)?i:next
  moved.push(idx);paint()
  return say(label(moved.length))
 }
 const left=times(size,x=>x).filter(x=>!sub||!moved.includes(x))
 if(i==null)i=left.find(x=>!counted.includes(x))
 if(i==null){counted.length=0;i=left[0]}
 if(!counted.includes(i))counted.push(i)
 paint();say(label(counted.indexOf(i)+1))
}
const slots=q=>row(q.seq.map((x,i)=>i<q.pos?pic(x):`<b class="slot ${i===q.pos?'next':''}">${q.k==='spell'&&(!data.hard||q.wrong)?pic(x):'?'}</b>`),'sequence')
function shadowView(q){
 // Both images are embedded, including the first frame of the turtle sprite.
 // No CSS compositor effects or additional requests are needed during play.
 function frame(i,col){
  if(typeof shadowCards==='undefined')return monster(i,'A')
  return `<img src="${shadowCards[i][col]}" alt="" width="320" height="320" draggable="false" decoding="sync">`
 }
 return `<div class="shade" role="img" aria-label="Stín příšerky">${frame(q.answer,0)}</div>`+
  row(q.list.map((i,j)=>soundBtn(`act(${j})`,frame(i,1),names[i],'tile figure')),'shadowChoices')
}
function render(q){
 if(newGames[q.k])return renderExtra(q)
 switch(q.k){
 case 'feed':case 'pay':{
 const food=q.k==='feed',t=food?q.pos:q.taken.reduce((a,b)=>a+b,0)
 return `<div class="bill">${pic(food?'🧺':q.food)} ${pic(q.goal)} ${dots(q.goal)}</div>
 <div class="dish">${food?times(q.pos,()=>pic(q.food)).join(''):q.taken.map(v=>pic(v)).join('')}${!t?'<i>···</i>':''}</div>
 ${row([undo(),...(food?[soundBtn('act(0)',q.food,label(q.food),'tile snack')]:q.list.map((x,i)=>soundBtn(`act(${i})`,x,label(x),'tile coin'))),submit()])}`
 }
 case 'hunt':return row([pic(q.answer),pic(q.taken.length),'/ ',pic(q.goal)],'sequence')+tiles(q,'hunt grid'+(q.list.length===9?3:4))
 case 'english':return renderEnglish(q)
 case 'pairs':return row(q.list.map((x,i)=>{
 let open=q.face.includes(i)||q.taken.includes(i)
 return soundBtn(`act(${i})`,open?x:'✦',open?label(x):'Zavřená karta','tile flip '+(open?'open ':'')+(q.taken.includes(i)?'paired':''))
 }),'grid'+(q.list.length<=6?3:4))
 case 'shadow':return shadowView(q)
 case 'spell':return `<div class="bigPic">${pic(q.word[0])}</div>`+slots(q)+tiles(q,'compact')
 case 'initial':return `<div class="bigPic">${pic(q.word[0])}</div>`+tiles(q)
 case 'line':return row(q.row.map(x=>pic(x)),'sequence')+slots(q)+tiles(q)
 case 'mix':return row(q.seq.map((x,i)=>`<b class="${i<q.pos?'done':i===q.pos?'next':''}">${pic(x)}</b>`),'sequence')+`<div class="cauldron">${pic('🧪')} ${q.seq.slice(0,q.pos).map(x=>pic(x)).join('')}</div>`+tiles(q)
 case 'order':case 'hop':return slots(q)+tiles(q,q.k==='hop'?'rocks':'')
 case 'more':return row(q.list.map((v,i)=>soundBtn(`act(${i})`,q.food.repeat(v),label(v)+'. '+label(q.food),'tile heap')))
 case 'math':return row([pic(q.a),pic(q.sub?'−':'+',q.sub?'mínus':'plus'),pic(q.b),'= ?'],'equation')+(q.counter?counterView(q):q.wrong?dots(q.sub?q.a:q.a+q.b,q.answer):'')+tiles(q)
 case 'clock':return `<div class="clock">${times(12,j=>`<span style="--x:${50+41*Math.sin((j+1)*Math.PI/6)}%;--y:${50-41*Math.cos((j+1)*Math.PI/6)}%">${pic(j+1)}</span>`).join('')}<i></i><i style="transform:rotate(${q.answer*30}deg)"></i></div>`+tiles(q)
 case 'sort':return `<div class="bigPic">${pic(q.seq[q.pos])}</div>`+row(['Ovoce','Zelenina'].map((l,i)=>soundBtn(`act(${i})`,`<span>${q.list[i]}🧺</span>${l}`,l,'tile bin')))+row(q.seq.slice(0,q.pos).map(x=>pic(x)),'sequence')
 case 'rhythm':return row(q.list.map((x,i)=>soundBtn(`act(${i})`,x,label(x),'tile lamp '+(i===q.lit?'lit':''))),'grid2')+`<p class="steps">${q.seq.map((x,i)=>q.pos>i?'●':'○').join(' ')}</p>${btn('lights()',q.show?'💡 Rozsviť':'↻ Zopakovat','','primary')}`
 case 'missing':return q.show?row(q.list.map(e=>pic(e)),'sequence')+btn('hideOne()','🙈 Schovej jeden!','','primary'):row(q.remain.map(x=>x==='?'?'?':pic(x)),'sequence')+tiles(q,'compact')
 case 'mirror':return `<div class="mirrors" style="--cols:${q.size}">${[0,1].map(side=>`<div>${times(q.size*q.size,i=>side?soundBtn(`act(${i})`,q.taken.includes(i)?'✦':'','Okénko '+(i+1),'window '+(q.taken.includes(i)?'lit':'')):`<div class="window ${q.left.includes(i)?'lit':''}">${q.left.includes(i)?'✦':''}</div>`).join('')}</div>`).join('')}</div>`
 case 'maze':case 'code':{
 const robot=q.k==='code'
 const board=`<div class="maze ${robot?'robot':''}" style="--cells:${q.size}">${times(q.size**2,i=>{
 let borders=robot?'#573491':[-q.size,1,q.size,-1].map(d=>q.edges[i].includes(i+d)?'transparent':'#ad9ee2').join(' ')
 let playerHere=i===q.at,goal=i===q.size**2-1,rock=robot&&q.blocks.includes(i)
 return `<button aria-label="${playerHere?petName():goal?'hvězda':rock?'kámen':'políčko '+(i+1)}" style="border-color:${borders}" class="${q.trail?.includes(i)?'trail':''} ${q.edges?.[q.at].includes(i)?'open':''}" onclick="${robot?'listen(this)':`act(${i})`}">${playerHere?(player(true)):goal?icon('star'):rock?'🪨':''}</button>`
 }).join('')}</div>`
 if(!robot)return board
 return board+row(q.moves.length?q.moves.map(x=>pic(arrows[x])):['···'],'program')+row([undo(),...arrows.map((x,i)=>soundBtn(`act(${i})`,x,label(x),'direction')),btn('goRobot()',icon('play'),'Spustit cestu','primary confirm')],'control')
 }}
}


function feedback(s,voice=true){const el=document.querySelector('#feedback');if(el)el.textContent=s;if(voice)say(s)}
function error(s){let q=task();if(!q.wrong)run.help++;q.wrong=true;run.miss++;feedback(s||q.hint)}
function hideOne(){if(!active())return;let q=task();q.remain=q.list.map(x=>x===q.answer?'?':x);q.list=mix(q.list);q.show=false;q.msg='Který obrázek zmizel?';paint();readTask()}
function undoLast(){
 if(!active())return
 let q=task()
 if(q.k==='feed')q.pos=Math.max(0,q.pos-1)
 if(q.k==='pay')q.taken.pop()
 if(q.k==='code')q.moves.pop()
 paint()
}
function verifyCount(){
 if(!active())return
 let q=task(),t=q.k==='feed'?q.pos:q.taken.reduce((a,b)=>a+b,0)
 if(t===q.goal)return solved()
 error(t>q.goal?'Je tam moc. Odeber poslední kousek.':'Ještě kousek chybí.')
}
function lights(){
 if(!active())return
 let q=task(),j=0;hush();q.pos=0;q.show=false;q.msg='Dívej se…';run.locked=true
 function flash(){
 if(j===q.seq.length){q.lit=-1;q.msg='Teď je řada na tobě!';run.locked=false;paint();return}
 q.lit=q.seq[j++];paint()
 delay=setTimeout(()=>{q.lit=-1;paint();delay=setTimeout(flash,220)},(data.hard?570:820)+(100-data.level)*5)
 }
 flash()
}
function nextCell(p,d,q){
 let v=p+[-q.size,1,q.size,-1][d]
 return v<0||v>q.goal||Math.abs(v%q.size-p%q.size)>1||q.blocks.includes(v)?-1:v
}
function goRobot(){
 if(!active())return
 let q=task();if(!q.moves.length)return feedback('Nejdřív přidej šipky.')
 let i=0;q.at=0;run.locked=true;hush()
 function advance(){
 let next=i<q.moves.length?nextCell(q.at,q.moves[i++],q):-1
 if(next<0){q.at=0;q.moves=[];run.locked=false;paint();error('Zkus novou cestu. Šipka znamená jeden krok.');return}
 q.at=next;paint()
 if(q.at===q.goal){run.locked=false;solved();return}
 delay=setTimeout(advance,420)
 }
 advance()
}
function act(i){
 if(!active())return
 let q=task(),v=q.list[i]
 if(newGames[q.k])return extraPick(q,i)
 if(q.taken.includes(i)&&['hunt','pairs','mirror','spell','hop','order'].includes(q.k))return
 switch(q.k){
 case 'feed':q.pos=Math.min(12,q.pos+1);paint();say(label(q.pos));return
 case 'pay':{let total=q.taken.reduce((a,b)=>a+b,0)+v;if(total>q.goal)return error('Tahle mince je moc velká.');q.taken.push(v);paint();say(label(total));return}
 case 'hunt':if(v!==q.answer)return error('Hledej stejný obrázek jako nahoře.');q.taken.push(i);paint();if(q.taken.length===q.goal)return solved();say(label(q.taken.length));return
 case 'english':return englishPick(q,i)
 case 'pairs':
 if(q.face.includes(i))return
 q.face.push(i);paint();say(label(v))
 if(q.face.length===2){
 if(q.list[q.face[0]]===v){q.taken.push(...q.face);q.face=[];paint();if(q.taken.length===q.list.length)return solved()}
 else{run.locked=true;delay=setTimeout(()=>{q.face=[];run.locked=false;paint();error('Zkus si zapamatovat, kde byly.')},1100)}
 }
 return
 case 'sort':
 if(i!==Number(veggies.includes(q.seq[q.pos])))return error('Zkus druhý košík.')
 if(++q.pos===q.seq.length)return solved()
 q.say='Kam patří '+label(q.seq[q.pos])+'?';paint();readTask();return
 case 'rhythm':
 if(q.show)return lights()
 if(q.seq[q.pos]!==i){error('Podíváme se znovu.');q.pos=0;q.show=true;paint();return}
 if(++q.pos===q.seq.length)return solved()
 q.lit=i;paint();clearTimeout(delay);delay=setTimeout(()=>{if(task()===q){q.lit=-1;paint()}},260);return
 case 'mirror':if(!q.seq.includes(i))return error('Zkus počítat od zlaté čáry.');q.taken.push(i);paint();if(q.taken.length===q.seq.length)return solved();return
 case 'line':case 'order':case 'spell':case 'hop':case 'mix':
 if(v!==q.seq[q.pos]){paint();return error('Zkus najít '+label(q.seq[q.pos])+'.')}
 if(!['line','mix'].includes(q.k))q.taken.push(i)
 if(++q.pos===q.seq.length)return solved()
 if(q.k==='order')q.msg='A co dál?'
 paint();say(label(v));return
 case 'maze':
 if(!q.edges[q.at].includes(i)){feedback('Ťukni na zelené políčko.');return}
 q.at=i;q.trail.push(i);paint();if(i===q.edges.length-1)return solved();return
 case 'code':
 if(q.moves.length>=12)return feedback('Spusť cestu nebo vrať krok.')
 q.moves.push(i);paint();say(label(v));return
 default:
 if(v===q.answer)return solved()
 if(!q.wrong)run.help++;q.wrong=true;run.miss++;paint();feedback(q.hint);return
 }
}
function solved(text=''){
 let q=task();clearTimeout(delay);run.total=elapsed();run.locked=true
 recordMath(q)
 if(q.k==='cases')markLetter(q)
 const reward=q.k==='duel'&&!data.wins[run.n]
 const msg=text||pick(['Paráda!','Skvělá práce!','Povedlo se!','Výborně!'].filter(m=>m!==run.lastPraise))
 run.lastPraise=msg
 feedback(msg)
 game.insertAdjacentHTML('beforeend',`<div class="celebrate${reward?' friend':''}">${reward?monster(run.i,'C'):icon('star')} ${msg}</div>`)
 const epoch=voiceEpoch,duration=guide?.durations[clipKey('cs',msg)]||0
 const hold=Math.max(reward?1850:1200,data.sound&&data.usePack?duration/speechRate('cs')+120:0)
 // Allow for slow playback startup. A stalled player cannot lock a round.
 let remaining=20
 delay=setTimeout(function advance(){
 if(!run||task()!==q)return
 if(epoch===voiceEpoch&&reading&&remaining>0){remaining--;delay=setTimeout(advance,100);return}
 if(++run.step===run.tasks.length)return finish()
 // Runs are prepared ahead of time. Update the next problem only if its band changed.
 const next=task()
 if(next.mathBand&&next.mathLevel!==mathLevel(next.mathBand))
  run.tasks[run.step]=make(next.k,run.n,data.hard,next.mathBand)
 run.locked=false;run.start=performance.now();paint();readTask();if(document.hidden)pauseGame()
 },hold)
}
function pauseGame(){
 if(!active())return
 run.total=elapsed();run.paused=true;stopFight();hush()
 resumeMenu()
}
function resumeMenu(){
 if(!run?.paused)return
 if(task().lesson)return popup('Pauza',`<div class="actions">${btn('closeBox()','Pokračovat','','primary')}${btn('map()','Na mapu')}</div>`)
 if(run.study)return popup('Pauza',`<div class="actions">${btn('closeBox()','Pokračovat','','primary')}${btn('map();school()','Škola')}${btn('map()','Na mapu')}</div>`)
 const combat=task().k==='duel'
 popup('Pauza',`<p>${names[run.i]} · ${titles[task().k]}</p>
 ${combat?'':'<p>Při návratu na mapu začneš tuto výpravu znovu.</p>'}
 <div class="actions">${btn('closeBox()','Pokračovat','','primary')}${combat?btn('controlsMenu()','Ovládání'):''}${btn(combat?'askLeave()':'map()','Na mapu')}</div>`)
 box.querySelector?.('.primary')?.focus?.({preventScroll:true})
}
function askLeave(){
 if(!run?.paused)return
 popup('Ukončit souboj?',`<p>${run.practice?'Tento trénink skončí bez bodů.':'Tuto výpravu začneš od začátku.'}</p>
 <div class="actions">${btn('closeBox()','Pokračovat v boji','','primary')}${btn('map()','Ukončit a odejít')}</div>`)
 box.querySelector?.('.primary')?.focus?.({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(!active()||box.open)return
 if(e.key==='Escape')return pauseGame()
 let q=task(),d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
 if(d>=0&&['maze','code'].includes(q.k)){e.preventDefault();act(q.k==='maze'?q.at+[-q.size,1,q.size,-1][d]:d)}
})
function onBackground(){
 hush();pauseGame();resetPlayers()
 if(appleTouch)resetContext()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)onBackground()})
window.addEventListener?.('pagehide',onBackground)
function finish(){
 if(run.study)return finishStudy()
 const {n,i,miss,help,total}=run,time=Math.floor(total/1000),bonus=Math.max(0,Math.floor((90-time)/3)),num=run.tasks.length-1
 const r={time,score:100*(num+1)+(num-help)*20+bonus,acc:Math.round(100*num/(num+miss)),hard:data.hard},old=data.wins[n]
 if(!old||r.score>old.score||r.score===old.score&&time<old.time)data.wins[n]=r
 const gift=!old&&gear.find(g=>g[0]===n+1)
 if(gift)data.item=gear.indexOf(gift)
 save();world=worldOf(n+1);map()
 const title=n===16?'Všech 17 karet je tvých!':old?'Výprava splněna!':'Nový kamarád!'
 const extra=gift?'Získáváš předmět. '+gift[2]+'.':jokes[i]
 popup(title,`<div class="prize">${monster(i,'C')}<strong>${names[i]}</strong></div><p>${gift?gift[1]+' '+gift[2]+'! '+gift[3]:'„'+jokes[i]+'“'}</p>${stats(r)}<div class="actions">${btn('album()','Sbírka')}${btn(`selectPet(${i})`,'Vzít s sebou','','primary')}${btn('map()','Na mapu')}</div>`)
 say(n===16?'Všech sedmnáct karet je tvých!':'Výprava splněna!','',false,names[i]+'. '+extra)
}
map()



getVoicesAgain()


