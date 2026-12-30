'use strict'
const names='Křečák Haďák Mývalák Krokodýlák Kostlivák Zombík Pavoučák Dinosauřák Žraločák Medůzák Chobotničák Dračák Vosák Gorilák Rybák Žabák Želvák'.split(' ')
const worlds=['Strašidelný les','Hrad duchů','Tajemná zátoka','Dračí sopka']
const order=[0,1,2,3,4,5,6,7,8,9,10,14,12,13,15,16,11]
const jokes=['Místo krve saju džus.','Už tři roky si zkouším zavázat tkaničky.','Čaruju jenom v úterý.','Čistím si zuby koštětem.','Při tanci hraju na vlastní žebra.','Mozek mám v opravně.','Na zimu potřebuju osm ponožek.','Na záda si nedosáhnu. Podrbeš mě?','Moje nejoblíbenější hra je kousaná.','V noci dělám lampičku rybám.','Umím si dát čtyřikrát placáka najednou.','Když kýchnu, máme k večeři topinky.','Bzučím i ze spaní.','Loupu banány i v rukavicích.','Bublám plynně třemi jazyky.','Korunu mám. Teď ještě najít království.','Doma jsem vždycky první.']
const game=document.querySelector('#game'),box=document.querySelector('#box'),scene=document.querySelector('#scene')
const key='bubaci-cz-1'
let data={h:{g:0,c:0,s:0,f:0,o:0},sound:true,hard:0,wins:[],pet:-1,item:0,voices:{},pace:1,practice:0,visit:{},spoken:[],coins:0},storageOK=true
try{Object.assign(data,JSON.parse(localStorage.getItem(key))||{})}catch{storageOK=false}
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
function closeBox(){hush();box.close();if(run&&run.paused){run.paused=false;run.start=performance.now();readTask()}}
box.oncancel=e=>{e.preventDefault();closeBox()}
function switchWorld(w){world=w;map();if(w>worldOf(data.wins.length))toast('Nejdřív dokonči předchozí svět.')}
function map(){
 clearTimeout(delay);hush();box.close();run=null
 scene.className='w'+world
 document.body.append(document.querySelector("#toast"))
 document.querySelector("#toast").classList.remove("visible")
 const count=data.wins.length,points=data.wins.reduce((a,b)=>a+b.score,0)+data.practice*25
 let n=world===3?5:4
 const pos=portrait.matches?(n===4?[[25,40],[74,38],[74,68],[25,69]]:[[22,36],[76,34],[50,51],[22,70],[78,70]]):(n===4?[[16,65],[39,48],[61,65],[84,48]]:[[12,64],[31,47],[50,64],[69,47],[88,64]])
 let line='M'+pos[0].join(' ')
 for(let k=1;k<n;k++){
 let [x,y]=pos[k-1],[a,b]=pos[k],mx=(x+a)/2,my=(y+b)/2
 line+=Math.abs(x-a)<10?` C${x+19} ${my} ${a+17} ${my} ${a} ${b}`:` C${mx} ${y+4} ${mx} ${b-4} ${a} ${b}`
 }
 game.innerHTML=`<section class="map ${n===5?'five':''}">
 <header>${btn('customize()',`<span class="avatar">${data.pet>=0?monster(data.pet,"C"):hero(data.h,true)}</span><span class="hide">${petName()}</span>${icon('edit')}`,'Upravit postavu','profile')}
 <div class="pill points" title="Celkem bodů">${icon('star')} ${points}</div>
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
function editor(){
 const group=(title,k,arr,labels)=>`<h3>${title}</h3><div class="choices">${arr.map((val,i)=>btn(`draft.${k}=${i};editor()`,labels?`<span style="background:${val}">${draft[k]===i?icon('check'):''}</span>`:val,labels?labels[i]:'',(labels?'swatch ':'')+(draft[k]===i?'on':''))).join('')}</div>`
 popup('Moje postava',`<div class="custom"><div>${hero(draft)}</div><div>${group('Postava','g',['Kluk','Holka'])}${group('Pleť','s',skin,['Světlá','Zlatá','Hnědá','Tmavá'])}${group('Vlasy','f',hair,['Hnědé','Blond','Černé','Zrzavé','Fialové'])}${group('Oblečení','o',['Triko','Šaty','Lacláče'])}${group('Barva','c',colors,['Modrá','Fialová','Červená','Zelená','Oranžová','Růžová'])}</div></div>${btn('data.h=draft;data.pet=-1;save();map()','Uložit postavu','','primary')}`,true)
}


paths.duel='<path fill="#ffc952" d="M24 1l4 15 15 5-15 4-4 16-5-16L4 21l15-5z" stroke="#542259" stroke-width="2"/><path d="M7 43L35 13" stroke="#fcbbff" stroke-width="6"/><path d="M39 26v14m-7-7h14" stroke="#fff195"/>'
const worldStories=['Za světlem ztracených luceren','Záhada půlnočního zvonu','Výprava za perlou','Tajemství dračího vejce']
const dict=Object.fromEntries(words.map(([e,w])=>[e,w.toLocaleLowerCase('cs')]))
Object.assign(dict,{'🎃':'dýně','👻':'duch','🍄':'houba','💎':'diamant','🦇':'netopýr','🍐':'hruška','🍓':'jahoda','🍇':'hrozny','🥕':'mrkev','🌽':'kukuřice','🥦':'brokolice','🥒':'okurka','🥔':'brambora','🍒':'třešně','🥜':'oříšek','🐚':'mušle','🪶':'pírko','🦋':'motýl','🗝️':'klíč','⚡':'blesk','🔥':'oheň','💧':'kapka','🍃':'lístek','🔵':'modré kolečko','🔴':'červené kolečko','🟢':'zelené kolečko','🟡':'žluté kolečko','🟦':'modrý čtverec','🔺':'trojúhelník','🟨':'žlutý čtverec','🟩':'zelený čtverec','⬆️':'nahoru','➡️':'doprava','⬅️':'doleva','⬇️':'dolů','🪙':'mince','🪨':'kámen','🎁':'dárek','🏆':'pohár','🐾':'stopa','🧪':'lektvar','🧊':'led','🔔':'zvonek','🛡️':'štít','🪄':'hůlka','🫧':'bubliny','🧡':'srdíčko','🧺':'košík','🧀':'sýr','🐣':'kuřátko','🥚':'vajíčko','🌱':'klíček','🌻':'slunečnice','🐛':'housenka','🌸':'květina','🐓':'kohout','🕷️':'pavouk','🧁':'dortík'})
const nums='nula jedna dva tři čtyři pět šest sedm osm devět deset jedenáct dvanáct třináct čtrnáct patnáct šestnáct sedmnáct osmnáct devatenáct dvacet'.split(' ')
const letters={B:'bé',C:'cé',Č:'čé',D:'dé',F:'ef',G:'gé',H:'há',J:'jé',K:'ká',L:'el',M:'em',N:'en',P:'pé',R:'er',Ř:'eř',S:'es',Š:'eš',T:'té',V:'vé',Z:'zet',Ž:'žet',Y:'ypsilon'}
const label=x=>dict[x]||nums[x]||letters[x]||String(x).toLowerCase()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const readAttr=(t,en='')=>`data-say="${esc(t)}" data-en="${esc(en)}"`
const pic=(x,t=label(x),en='')=>`<span class="listen" tabindex="0" role="button" aria-label="${esc(t||en)}" ${readAttr(t,en)}>${x}</span>`
const soundBtn=(fn,x,t=label(x),cls='tile',en='')=>btn(fn,x,t||en,cls).replace('<button ',`<button ${readAttr(t,en)} `)
const synth=window.speechSynthesis
let hoverTimer,holdTimer,touchEl,blockTap,voiceEpoch=0,reading=false
const voiceList=lang=>(synth?.getVoices()||[]).filter(v=>v.lang.toLowerCase().startsWith(lang)).sort((a,b)=>rank(b)-rank(a))
function rank(v){return (v.localService?5:0)+(/premium|enhanced|natural|neural|vyšší|rozšířen/i.test(v.name)?10:0)+(/zuzana|serena|samantha|eliska|eliška|sonia/i.test(v.name)?2:0)}
function hush(){clearTimeout(hoverTimer);clearTimeout(holdTimer);voiceEpoch++;reading=false;synth?.cancel()}
function say(t,en='',force=false){
 if(!force&&!data.sound)return
 hush()
 if(!synth){if(force)toast('Hlas v tomto prohlížeči není dostupný.');return}
 const epoch=voiceEpoch
 let queue=[[t,'cs'],[en,'en']].filter(v=>v[0])
 function next(){
  if(epoch!==voiceEpoch)return
  if(!queue.length){reading=false;return}
  const [sentence,lang]=queue.shift(),voices=voiceList(lang)
  const v=voices.find(x=>x.name===data.voices[lang])||voices[0]
  let u=new SpeechSynthesisUtterance(sentence)
  if(v)u.voice=v
  u.lang=v?.lang||(lang==='cs'?'cs-CZ':'en-GB')
  u.rate=(lang==='cs'?.96:.83)*data.pace;u.pitch=1.04
  u.onend=()=>{if(epoch===voiceEpoch)next()}
  u.onerror=e=>{if(epoch!==voiceEpoch)return;reading=false;if(!['interrupted','canceled'].includes(e.error))toast('Zkontroluj hlas v nastavení zařízení.')}
  reading=true;synth.speak(u)
 }
 next()
}
synth?.getVoices()
function listen(el,force=false){if(!el||run?.locked)return;say(el.dataset.say??el.getAttribute('aria-label')??'',el.dataset.en||'',force)}
const target=e=>e.target.closest?.('[data-say],button[aria-label]')
document.addEventListener('pointerover',e=>{
 let el=target(e);if(!el||e.pointerType!=='mouse'||el.contains(e.relatedTarget))return
 clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(el.isConnected&&data.sound&&!el.disabled)listen(el)},340)
})
document.addEventListener('pointerout',e=>{if(!target(e)?.contains(e.relatedTarget))clearTimeout(hoverTimer)})
document.addEventListener('pointerdown',e=>{
 clearTimeout(hoverTimer);blockTap=null;touchEl=target(e)
 if(e.pointerType==='mouse'||!touchEl||!data.sound)return
 holdTimer=setTimeout(()=>{if(touchEl){blockTap=touchEl;listen(touchEl)}},370)
},true)
for(let event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{clearTimeout(holdTimer);touchEl=null},true)
document.addEventListener('contextmenu',e=>{if(target(e))e.preventDefault()})
document.addEventListener('click',e=>{
 const el=target(e)
 if(el&&el===blockTap){e.preventDefault();e.stopImmediatePropagation();blockTap=null;return}
 if(el?.classList.contains('listen'))listen(el)
},true)
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('listen')){e.preventDefault();listen(e.target)}})
function toggle(){if(run?.locked)return;data.sound=!data.sound;save();hush();if(run){paint();readTask()}else{map();say('Jsem tady. Pojďme si hrát!')}}
let offlineText='Pro hraní offline otevři hru z její webové adresy.'
function offline(s){offlineText=s;let el=document.querySelector('#offline');if(el)el.textContent=s}
function help(){
 const t='Vyber zářícího bubáka. Když na obrázku chvilku podržíš prst, řeknu ti, co to je. Až uvidíš blesk, zvedni štít. Když bubák odpočívá, zkus hůlku.'
 popup('Jak hrát?',`<p>${t}</p><p>Ve sbírce si vyber kamaráda na další cestu. V aréně můžeš kouzlit s kýmkoliv.</p><p>Každý úkol přinese 100 bodů a dalších 20 za první pokus. Za každé tři sekundy pod minutu a půl získáš bod navíc. Učení slovíček a souboj se do času nepočítají.</p>${btn('closeBox()','Jdeme na to!','','primary')}`);say(t)
}
function voiceChoice(lang,title){
 return `<label>${title}<select onchange="data.voices['${lang}']=this.value;save();testVoice('${lang}')"><option value="">Automaticky</option>${voiceList(lang).map(v=>`<option value="${esc(v.name)}" ${data.voices[lang]===v.name?'selected':''}>${esc(v.name)}${v.localService?' · offline':''}</option>`).join('')}</select></label>${circle(`testVoice('${lang}')`,'sound','Poslechnout hlas')}`
}
function testVoice(l){say(l==='cs'?'Ahoj! Pomůžeš mi najít ztracenou hvězdičku?':'',l==='en'?'Hello! Can you find the little star?':'',true)}
function settings(){
 popup('Nastavení',`<div class="choices">${['5–6 let','7–8 let'].map((a,i)=>btn(`data.hard=${i};save();settings()`,a,'',data.hard===i?'on':'')).join('')}</div>
 <h3>Předčítání</h3><div class="voiceChoices">${voiceChoice('cs','Čeština')}${voiceChoice('en','Angličtina')}</div>
 <div class="choices">${[.84,1,1.12].map((p,i)=>btn(`data.pace=${p};save();settings();testVoice('cs')`,['Pomalu','Běžně','Svižně'][i],'',data.pace===p?'on':'')).join('')}</div>
 <p class="hint">Na počítači najeď myší na obrázek, písmeno nebo číslo. Na mobilu na něm podrž prst.</p>
 <p id="offline" class="hint">${offlineText}</p><div class="actions">${btn('help()','Jak hrát?')}${btn('closeBox()','Hotovo','','primary')}</div>`)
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
 return route
}
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const fruits=['🍎','🍐','🍓','🍇','🍌','🍒'],veggies=['🥦','🌽','🥒','🥕','🥔']
const arrows=['⬆️','➡️','⬇️','⬅️']
const magic=['🔥','💧','🍃','🧊']
const animals=words.filter((_,i)=>![8,9,10,11,12,13,18,19].includes(i))
const foods=['🥜','🍎','🥕','🍌','🍓','🧀']
const palette=['🔴','🔵','🟢','🟡']
function make(k,n,h){
 let q={k,pos:0,taken:[],wrong:false,seq:[],list:[],msg:'',hint:'Zkus to ještě jednou.'}
 const choice=(v,all)=>{q.answer=v;q.list=mix([v,...mix([...new Set(all)].filter(x=>x!==v)).slice(0,h?3:2)])}
 const w=pick(words.filter(x=>x[1].length<=(h?7:4)))
 switch(k){
 case 'feed':q.food=n===0?'🥜':n===7?'🥕':pick(foods);q.goal=rand(h?5:2,h?10:5);q.msg='Naplň misku.';q.say='Mám hlad! Dej mi do misky tolik kousků, kolik vidíš teček. Pak ťukni na fajfku.';break
 case 'hunt':{
 let set=mix([...symbols,...fruits.slice(1)]);q.goal=rand(2,h?5:3);q.answer=set.shift();q.list=mix([...Array(q.goal).fill(q.answer),...set.slice(0,(h?12:9)-q.goal)]);q.msg='Najdi všechny stejné obrázky.';q.say='Který obrázek hledáme? '+label(q.answer)+'. Najdi je všechny!';break}
 case 'english':{
 const groups=[[0,1,2,4],[8,18,13,9],[3,15,7,10],[2,21,5,11],[16,17,14,22],[6,19,23,20]]
 let lesson=[0,2,5,8,11,14,16].indexOf(n)
 const indices=groups[(lesson+(data.visit[n]||0))%groups.length]
 q.deck=mix(indices.map(j=>words[j])).slice(0,h?4:3);q.show=true;q.msg='Poslechni si slovíčka.';q.order=mix(q.deck);q.test=0;break}
 case 'pairs':q.list=mix(mix([...symbols,...fruits.slice(1)]).slice(0,h?6:3).flatMap(x=>[x,x]));q.face=[];q.msg='Najdi dvojice.';q.say='Otoč dvě kartičky. Kde se schovává stejný obrázek?';break
 case 'shadow':{
 q.choices=mix(times(17,i=>i)).slice(0,h?4:3);q.answer=pick(q.choices);q.list=q.choices;q.msg='Čí je to stín?';q.hint='Podívej se na uši, nožky a ocásek.';break}
 case 'initial':q.word=w;choice(w[1][0],Array.from('AEIOUKLMNPSTVRZŽŠ'));q.msg='Čím slovo začíná?';q.say=label(w[0])+'. Slyšíš první písmenko?';q.hint='Hledej písmenko '+label(q.answer)+'.';break
 case 'spell':q.word=w;q.seq=Array.from(w[1]);q.list=mix(q.seq);if(q.seq.join('')===q.list.join(''))q.list.push(q.list.shift());q.msg='Poskládej slovo.';q.say=label(w[0])+'. Vyber písmenka po pořádku.';break
 case 'line':{
 let [a,b,c]=mix(symbols),pat=h?pick([[a,b,c],[a,a,b],[a,b,b]]):[a,b];q.row=[...pat,...pat];q.list=mix([a,b,c]);q.seq=pat;q.msg='Prodluž řadu.';q.say='Podívej, jak se obrázky opakují. Jak bude řada pokračovat?';break}
 case 'hop':{let x=h?rand(2,12):1,step=h?pick([1,2]):1;q.seq=times(h?5:4,i=>x+step*i);if(h&&pick([0,1]))q.seq.reverse();q.list=mix(q.seq);q.msg=q.seq[0]<q.seq[1]?'Od nejmenšího čísla.':'Od největšího čísla.';q.say='Přeskákej kameny. '+q.msg+' Začni číslem '+label(q.seq[0])+'.';break}
 case 'order':{
 q.seq=pick([['🥚','🐣','🐓'],['🌱','🌻','🍂'],['🐛','🟤','🦋']]);q.list=mix(q.seq);if(q.seq.join()===q.list.join())q.list.reverse()
 q.msg='Co bylo nejdřív?';q.say='Jak to šlo za sebou? Začni úplně od začátku.';break}
 case 'more':{let a=rand(2,h?8:4),b=a+rand(1,h?2:3);q.list=mix([a,b]);q.food=pick(['🍌','🐚','🍎','💎']);q.answer=pick(q.list);q.msg=q.answer===a?'Kde je toho méně?':'Kde je toho víc?';q.hint='Zkus spočítat obě hromádky.';break}
 case 'math':{
 const a=rand(1,h?15:6),b=rand(1,(h?20:10)-a);q.sub=pick([true,false]);q.a=q.sub?a+b:a;q.b=b;let result=q.sub?a:a+b
 choice(result,times(21,i=>i).filter(x=>Math.abs(x-result)<4&&x<=(h?20:10)))
 q.msg=q.sub?'Kolik zbude?':'Kolik je to dohromady?';q.say='Kolik je '+label(q.a)+(q.sub?' mínus ':' plus ')+label(q.b)+'?';q.hint='Spočítej svítící tečky.';break}
 case 'clock':{let t=rand(1,12);choice(t,times(12,j=>j+1));q.msg='Kolik je hodin?';q.say='Kolik je hodin? Dívej se na krátkou ručičku.';q.hint='Hledej číslo, na které ukazuje žlutá ručička.';break}
 case 'pay':q.goal=rand(h?7:3,h?20:8);q.list=h?[1,2,5,10]:[1,2,5];q.food=pick(['🍎','🧁','🍓','🧀']);q.msg='Zaplať přesně.';q.say='Přidej mince, ať máš přesně '+label(q.goal)+'. Pak klepni na fajfku.';break
 case 'sort':q.seq=mix([...mix(fruits).slice(0,h?4:2),...mix(veggies).slice(0,h?4:2)]);q.list=['🍎','🥕'];q.msg='Ovoce, nebo zelenina?';q.say='Vlevo je košík na ovoce, vpravo na zeleninu. Kam patří '+label(q.seq[0])+'?';break
 case 'mix':q.seq=mix(magic).slice(0,h?4:3);if(h)q.seq.push(pick(magic));q.list=mix(magic);q.msg='Uvař lektvar podle receptu.';q.say='Přidej do kotlíku přísady zleva doprava.';break
 case 'rhythm':q.list=palette;q.seq=times(h?5:3,()=>rand(0,3));q.msg='Zopakuj světýlka.';q.show=true;q.lit=-1;break
 case 'missing':q.list=mix([...fruits.slice(1),...symbols]).slice(0,h?6:4);q.answer=pick(q.list);q.show=true;q.msg='Zapamatuj si obrázky.';break
 case 'mirror':{
 q.size=h?4:3;q.left=mix(times(q.size*q.size,i=>i)).slice(0,h?6:3);q.seq=q.left.map(i=>i+q.size-1-2*(i%q.size));q.msg='Doplň zrcadlový obrázek.';q.say='Na pravé straně rozsviť stejná okénka jako v zrcadle. Začni u zlaté čáry.';break}
 case 'maze':{
 q.size=h?6:4;q.at=0;q.edges=times(q.size**2,()=>[]);q.trail=[0]
 const visit=p=>{for(const v of mix([p-1,p+1,p-q.size,p+q.size])){
 if(v<0||v>=q.edges.length||v===0||q.edges[v].length||Math.abs(p%q.size-v%q.size)>1)continue
 q.edges[p].push(v);q.edges[v].push(p);visit(v)}}
 visit(0);q.msg='Najdi cestu ke hvězdě.';q.say='Klepej na zelená políčka. Najdi cestu ke hvězdičce.';break}
 case 'code':{
 q.size=h?4:3;q.at=0;q.goal=q.size**2-1;q.list=arrows;q.moves=[]
 let road=[0];for(let d of mix([...Array(q.size-1).fill(1),...Array(q.size-1).fill(q.size)]))road.push(road.at(-1)+d)
 q.blocks=times(q.goal,i=>i).filter(i=>!road.includes(i)&&pick([1,1,0]));q.msg='Naprogramuj cestu.';q.say='Šipkami naplánuj cestu ke hvězdě. Vyhni se kamenům. Pak stiskni zelené tlačítko.';break}
 case 'duel':return newDuel(n,h)
 }
 return q
}
dict['🍂']='suché listí';dict['🟤']='kukla'


const gear=[
 [0,'🧪','Malinový lektvar','Vrátí dvě srdíčka a doplní jiskry.'],
 [1,'🪶','Pírko','Odrazí kouzlo a vezme dvě bubliny.'],
 [3,'🧊','Ledová kostka','Na dvě kola uspí soupeře.'],
 [5,'🔔','Zvonek','Prasknou tři bubliny i pod štítem.'],
 [8,'🐚','Mušle','Dvě kola tě ochrání a přidá jiskru.'],
 [12,'💎','Dračí krystal','Vezme čtyři bubliny a doplní sílu.']]
const petName=()=>data.pet>=0?names[data.pet]:(data.h.g?'Hrdinka':'Hrdina')
const player=()=>data.pet>=0?monster(data.pet,'C'):hero(data.h)
const trait=i=>i<0?'':(['Začíná s jiskrou navíc.','Má jedno srdíčko navíc.','Odrazí první kouzlo i bez štítu.'])[i%3]
function pack(){
 return `<h3>Výbava na cestu</h3><div class="choices items">${gear.map(([at,e,t],j)=>data.wins.length>=at?soundBtn(`equip(${j})`,e,t,data.item===j?'on':''):btn(`unlock(${at})`,icon('lock'),`Odemkne se po ${at}. vítězství`)).join('')}</div>
 <p class="hint"><b>${gear[data.item][2]}</b> · ${gear[data.item][3]}</p>`
}
function equip(j){if(data.wins.length<gear[j][0])return;data.item=j;save();album();say(gear[j][2]+'. '+gear[j][3])}
function unlock(at){const s='Nejdřív dokonči výpravu číslo '+at+'.';toast(s);say(s)}
function album(){
 popup(`Moje sbírka · ${data.wins.length}/17`,`<div class="actions">${btn('customize()','Upravit hrdinu')}${btn('arenaMenu()',icon('duel')+'Aréna','','primary')}</div>${pack()}
 <p>Doprovází tě ${petName()}. ${trait(data.pet)}</p><div class="collection">
 ${soundBtn('selectPet(-1)',hero(data.h)+'Hrdina','Vybrat vlastní postavu',data.pet<0?'collected selectedPet':'collected')}
 ${order.map((i,n)=>soundBtn(`card(${n})`,monster(i,data.wins[n]?'C':'A')+`<span>${names[i]}</span>`+(data.wins[n]?`<b>${icon('star')}${data.wins[n].score}</b>`:icon('lock')),names[i],data.wins[n]?'collected '+(data.pet===i?'selectedPet':''):'missing')).join('')}</div>`,true)
}
function selectPet(i){if(i!==-1&&!data.wins[order.indexOf(i)])return;data.pet=i;save();map();say(petName()+'. Jdeme na to!')}
function stats(r){return `<div class="stats"><span><strong>${pic(r.score)}</strong>Body</span><span><strong>${format(r.time)}</strong>Čas</span><span><strong>${r.acc} %</strong>Přesnost</span></div>`}
function card(n){
 let i=order[n],r=data.wins[n]
 if(!r)return unlock(n+1)
 popup(names[i],`<div class="forms">${['A','B','C'].map((f,j)=>pic(monster(i,f)+['Soupeř','Kouzlo','Kamarád'][j],names[i])).join('')}</div><p>„${jokes[i]}“</p><p>${trait(i)}</p>${stats(r)}<div class="actions">${btn('album()','Sbírka')}${btn(`selectPet(${i})`,'Vybrat bojovníka','','primary')}${btn(`start(${n})`,'Hrát znovu')}</div>`)
 say(names[i]+'. '+jokes[i])
}
function arenaMenu(){
 popup('Kouzelná aréna',`<div class="ready"><div>${player()}</div><span>${petName()}<br>${gear[data.item][1]} ${gear[data.item][2]}</span>${btn('album()','Změnit')}</div><p>Vyber si soupeře. Za trénink získáš 25 bodů. Karty získáš na mapě.</p>
 <div class="collection">${order.map((i,n)=>i===data.pet?'':soundBtn(`start(${n},true)`,monster(i,'B')+names[i],names[i],'collected')).join('')}</div>`,true)
 say('Vyber si bubáka. S kým si chceš zakouzlit?')
}
function newDuel(n,h){
 const stage=worldOf(n),hp=3+(data.pet>=0&&data.pet%3===1?1:0)
 const max=4+stage+h
 return {k:'duel',life:hp,hp,max,hits:max,power:data.pet>=0&&data.pet%3===0?2:1,guard:data.pet>=0&&data.pet%3===2?1:0,turn:0,ice:0,used:false,turns:pick([['nap','zap','nap','zap','block'],['nap','zap','block','nap','zap'],['nap','zap','zap','nap','block']]),msg:'Praskni kouzelné bubliny.'}
}
const intent=q=>q.ice?'nap':q.turns[q.turn%q.turns.length]
const tell=q=>({nap:['💤','Bubák odpočívá. Použij hůlku!'],zap:['⚡','Pozor, letí kouzlo! Zvedni štít.'],block:['🛡️','Bubák se kryje. Nabij si duhu štítem.']})[intent(q)]
function duelView(q){
 const [e,t]=tell(q),[at,g,name,tip]=gear[data.item]
 let options=[['🪄','Hůlka','Praskne jedna bublina.'],['🛡️','Štít','Odrazí kouzlo a přidá jiskru.'],['🌈','Duha','Za dvě jiskry prasknou tři bubliny.'],[g,name,tip]]
 const row=(size,num,v)=>times(size,i=>`<i class="${i<num?'':'empty'}">${v}</i>`).join('')
 return `<div class="duel"><div class="forecast">${pic(e,t)} ${t}</div>
 <div class="field"><div class="battler">${player()}<b>${petName()} ${q.guard?'🛡️':''}</b><div>${row(q.hp,q.life,'🧡')}</div></div>
 <div class="battler rival">${monster(run.i,'B')}<b>${names[run.i]} ${q.ice?'❄️':''}</b><div>${row(q.max,q.hits,'●')}</div></div></div>
 <div class="moves">${options.map(([ico,text,what],j)=>soundBtn(`cast(${j})`,`<span>${ico}</span>${text}${j===2?`<b>${row(2,q.power,'✦')}</b>`:''}`,text+'. '+what,'spell '+((j===0&&intent(q)==='nap')||(j===1&&intent(q)!=='nap')?'suggest':'')+((j===2&&q.power<2)||(j===3&&q.used)?' spent':''))).join('')}</div></div>`
}
function cast(j){
 if(!active()||task().k!=='duel')return
 let q=task(),move=intent(q),hit=0,shield=false,fx=['⭐','🛡️','🌈',gear[data.item][1]][j]
 if(j===2&&q.power<2)return feedback('Nejdřív nabij duhu štítem.')
 if(j===3&&q.used)return feedback('Předmět se dobije v dalším souboji.')
 if(j===0){hit=move==='block'?0:1;q.power++}
 if(j===1){shield=true;q.power++;if(move==='zap')hit=1}
 if(j===2){hit=3;q.power=0}
 if(j===3){
 q.used=true;shield=true
 switch(data.item){
 case 0:q.life+=2;q.power=2;break
 case 1:hit=2;break
 case 2:q.ice=3;break
 case 3:hit=3;break
 case 4:q.guard+=2;q.power++;break
 case 5:hit=4;q.power=2;break
 }}
 q.hits=Math.max(0,q.hits-hit)
 if(move==='zap'&&!shield&&q.hits){if(q.guard)q.guard--;else q.life--}
 q.life=Math.min(q.hp,q.life);q.power=Math.min(2,q.power);q.ice=Math.max(0,q.ice-1);q.turn++
 run.locked=true;hush()
 const field=document.querySelector('.field')
 field.insertAdjacentHTML('beforeend',`<span class="spark ${j===1?'guard':''}">${fx}</span>${move==='zap'?'<span class="spark incoming">⚡</span>':''}`)
 delay=setTimeout(()=>{
 run.locked=false
 if(q.life<=0){q.life=q.hp;q.power=2;paint();feedback('Chvilka na oddech. Máš zase sílu!');return}
 paint()
 if(!q.hits){if(run.practice)return practiceDone();run.friendly=true;return solved('Kouzlo je pryč!')}
 readTask()
 },680)
}
function practiceDone(){
 const i=run.i,n=run.n
 data.practice++;save();map();popup('Vyhráno!',`<div class="prize">${monster(i,'C')}</div><p>${names[i]} ti dává 25 bodů!</p><div class="actions">${btn('arenaMenu()','Další souboj')}${btn('map()','Na mapu','','primary')}</div>`);say('To byla jízda! Máš dvacet pět bodů.')
}


const task=()=>run.tasks[run.step]
const active=()=>run&&!run.paused&&!run.locked
function elapsed(){return run.total+(run.paused||run.locked||training()?0:performance.now()-run.start)}
function training(){let q=task();return q.k==='duel'||q.k==='english'&&q.show}
function start(n,practice=false){
 if(!practice&&n>data.wins.length)return unlock(n)
 clearTimeout(delay);box.close();hush()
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
 if(q.k==='duel')return say(tell(q)[1],'',force)
 if(q.k==='english'){
 let [e,w,en]=q.show?q.deck[q.pos]:q.order[q.test]
 return say(q.show?label(e)+'. Anglicky se řekne':'Kde je',en.toLowerCase(),force)
 }
 say(q.say||q.msg,'',force)
}
function topbar(q){
 const route=run.tasks.map((t,i)=>`<i class="${i<run.step?'hit':i===run.step?'present':''}">${i<run.step?'✓':t.k==='duel'?'✦':''}</i>`).join('')
 return `<header>${circle('pauseGame()','pause','Pozastavit')}<div class="journey"><b>${run.practice?'Kouzelná aréna':routes[run.n][0]}</b>${run.practice?'':`<div class="meter">${route}</div>`}</div>${circle('toggle()',data.sound?'sound':'mute',data.sound?'Ztlumit':'Zapnout předčítání')}</header>`
}
function paint(){
 const q=task(),duel=q.k==='duel'
 let body=duel?duelView(q):`<div class="arena">
 <div class="fighter" ${readAttr(petName())}>${player()}<b>${petName()}</b></div>
 <div class="panel quiz"><div class="topic">${titles[q.k]}</div><h2>${q.msg} ${circle('readTask(true)','sound','Zopakovat zadání')}</h2>
 ${render(q)}<div id="feedback" aria-live="polite">${!data.hard?'Podrž obrázek nebo číslo a poslechni si ho.':''}</div></div>
 <div class="fighter foe" ${readAttr(names[run.i])}>${monster(run.i,run.friendly?'C':'A')}<b>${names[run.i]}</b></div></div>`
 game.innerHTML=`<section class="battle play-${q.k}">${topbar(q)}${body}${duel?'<div id="feedback" aria-live="polite"></div>':''}</section>`
}
const row=(a,cls='')=>`<div class="tiles ${cls}">${a.join('')}</div>`
const tiles=(q,cls='')=>row(q.list.map((x,j)=>soundBtn(`act(${j})`,x,label(x),'tile '+(q.taken.includes(j)?'taken':''))),cls)
const submit=()=>btn('verifyCount()',icon('check'),'Zkontrolovat','primary confirm')
const undo=()=>btn('undoLast()','↶','Vzít poslední krok zpět','undo')
const dots=(n,f=n)=>`<div class="beads">${times(n,i=>`<i class="${i<f?'':'crossed'}"></i>`).join('')}</div>`
const slots=q=>row(q.seq.map((x,i)=>i<q.pos?pic(x):`<b class="slot ${i===q.pos?'next':''}">${q.k==='spell'&&(!data.hard||q.wrong)?pic(x):'?'}</b>`),'sequence')
function render(q){
 switch(q.k){
 case 'feed':case 'pay':{
 const food=q.k==='feed',t=food?q.pos:q.taken.reduce((a,b)=>a+b,0)
 return `<div class="bill">${pic(food?'🧺':q.food)} ${pic(q.goal)} ${dots(q.goal)}</div>
 <div class="dish">${food?times(q.pos,()=>pic(q.food)).join(''):q.taken.map(v=>pic(v)).join('')}${!t?'<i>···</i>':''}</div>
 ${row([undo(),...(food?[soundBtn('act(0)',q.food,label(q.food),'tile snack')]:q.list.map((x,i)=>soundBtn(`act(${i})`,x,label(x),'tile coin'))),submit()])}`
 }
 case 'hunt':return row([pic(q.answer),pic(q.taken.length),'/ ',pic(q.goal)],'sequence')+tiles(q,'hunt grid'+(q.list.length===9?3:4))
 case 'english':{
 if(q.show){
 const [e,w,en]=q.deck[q.pos]
 return `<div class="lesson">${soundBtn('readTask(true)',`<span>${e}</span><b>${w}</b><strong>${en}</strong>${icon('sound')}`,label(e),'flash',en.toLowerCase())}</div>
 <div class="steps">${q.deck.map((v,i)=>i===q.pos?'●':'○').join(' ')}</div>${btn('learn()',q.pos===q.deck.length-1?'Zkusím to!':'Další slovíčko','','primary')}`
 }
 return `<div class="prompt">${pic(q.order[q.test][2],'',q.order[q.test][2].toLowerCase())}</div>${tiles(q)}${btn('repeatLesson()','Ukázat znovu','','subtle')}`
 }
 case 'pairs':return row(q.list.map((x,i)=>{
 let open=q.face.includes(i)||q.taken.includes(i)
 return soundBtn(`act(${i})`,open?x:'✦',open?label(x):'Zavřená karta','tile flip '+(open?'open ':'')+(q.taken.includes(i)?'paired':''))
 }),'grid'+(q.list.length===6?3:4))
 case 'shadow':return `<div class="shade">${monster(q.answer,'A')}</div>`+row(q.list.map((i,j)=>soundBtn(`act(${j})`,monster(i,'A'),names[i],'tile figure')))
 case 'spell':return `<div class="bigPic">${pic(q.word[0])}</div>`+slots(q)+tiles(q,'compact')
 case 'initial':return `<div class="bigPic">${pic(q.word[0])}</div>`+tiles(q)
 case 'line':return row(q.row.map(x=>pic(x)),'sequence')+slots(q)+tiles(q)
 case 'mix':return row(q.seq.map((x,i)=>`<b class="${i<q.pos?'done':i===q.pos?'next':''}">${pic(x)}</b>`),'sequence')+`<div class="cauldron">${pic('🧪')} ${q.seq.slice(0,q.pos).map(x=>pic(x)).join('')}</div>`+tiles(q)
 case 'order':case 'hop':return slots(q)+tiles(q,q.k==='hop'?'rocks':'')
 case 'more':return row(q.list.map((v,i)=>soundBtn(`act(${i})`,q.food.repeat(v),label(v)+'. '+label(q.food),'tile heap')))
 case 'math':return row([pic(q.a),q.sub?'−':'+',pic(q.b),'= ?'],'equation')+(!data.hard||q.wrong?dots(q.sub?q.a:q.a+q.b,q.answer):'')+tiles(q)
 case 'clock':return `<div class="clock">${times(12,j=>`<span style="--x:${50+41*Math.sin((j+1)*Math.PI/6)}%;--y:${50-41*Math.cos((j+1)*Math.PI/6)}%">${pic(j+1)}</span>`).join('')}<i></i><i style="transform:rotate(${q.answer*30}deg)"></i></div>`+tiles(q)
 case 'sort':return `<div class="bigPic">${pic(q.seq[q.pos])}</div>`+row(['Ovoce','Zelenina'].map((l,i)=>soundBtn(`act(${i})`,`<span>${q.list[i]}🧺</span>${l}`,l,'tile bin')))+row(q.seq.slice(0,q.pos).map(x=>pic(x)),'sequence')
 case 'rhythm':return row(q.list.map((x,i)=>soundBtn(`act(${i})`,x,label(x),'tile lamp '+(i===q.lit?'lit':''))),'grid2')+`<p class="steps">${q.seq.map((x,i)=>q.pos>i?'●':'○').join(' ')}</p>${btn('lights()',q.show?'Rozsviť':'Zopakovat','','primary')}`
 case 'missing':return q.show?row(q.list.map(e=>pic(e)),'sequence')+btn('hideOne()','Schovej jeden!','','primary'):row(q.remain.map(x=>x==='?'?'?':pic(x)),'sequence')+tiles(q,'compact')
 case 'mirror':return `<div class="mirrors" style="--cols:${q.size}">${[0,1].map(side=>`<div>${times(q.size*q.size,i=>side?soundBtn(`act(${i})`,q.taken.includes(i)?'✦':'','Okénko '+(i+1),'window '+(q.taken.includes(i)?'lit':'')):`<div class="window ${q.left.includes(i)?'lit':''}">${q.left.includes(i)?'✦':''}</div>`).join('')}</div>`).join('')}</div>`
 case 'maze':case 'code':{
 const robot=q.k==='code'
 const board=`<div class="maze ${robot?'robot':''}" style="--cells:${q.size}">${times(q.size**2,i=>{
 let borders=robot?'#573491':[-q.size,1,q.size,-1].map(d=>q.edges[i].includes(i+d)?'transparent':'#ad9ee2').join(' ')
 let playerHere=i===q.at,goal=i===q.size**2-1,rock=robot&&q.blocks.includes(i)
 return `<button aria-label="${playerHere?petName():goal?'hvězda':rock?'kámen':'políčko '+(i+1)}" style="border-color:${borders}" class="${q.trail?.includes(i)?'trail':''} ${q.edges?.[q.at].includes(i)?'open':''}" onclick="${robot?'listen(this)':`act(${i})`}">${playerHere?(data.pet>=0?monster(data.pet,'C'):hero(data.h,true)):goal?icon('star'):rock?'🪨':''}</button>`
 }).join('')}</div>`
 if(!robot)return board
 return board+row(q.moves.length?q.moves.map(x=>pic(arrows[x])):['···'],'program')+row([undo(),...arrows.map((x,i)=>soundBtn(`act(${i})`,x,label(x),'direction')),btn('goRobot()',icon('play'),'Spustit cestu','primary confirm')],'control')
 }}
}


function feedback(s,voice=true){const el=document.querySelector('#feedback');if(el)el.textContent=s;if(voice)say(s)}
function error(s){let q=task();if(!q.wrong)run.help++;q.wrong=true;run.miss++;feedback(s||q.hint)}
function hearWord(q){const a=q.order[q.test];q.list=mix(q.deck.map(x=>x[0]));q.answer=a[0];q.msg='Kde je obrázek?'}
function learn(){
 if(!active())return
 let q=task()
 if(++q.pos===q.deck.length){q.show=false;hearWord(q);run.start=performance.now()}
 paint();readTask()
}
function repeatLesson(){
 if(!active())return
 let q=task();run.total=elapsed();q.show=true;q.pos=0;q.msg='Poslechni si slovíčka.';paint();readTask()
}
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
 delay=setTimeout(()=>{q.lit=-1;paint();delay=setTimeout(flash,220)},data.hard?570:820)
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
 if(q.taken.includes(i)&&['hunt','pairs','mirror','spell','hop','order'].includes(q.k))return
 switch(q.k){
 case 'feed':q.pos=Math.min(12,q.pos+1);paint();say(label(q.pos));return
 case 'pay':{let total=q.taken.reduce((a,b)=>a+b,0)+v;if(total>q.goal)return error('Tahle mince je moc velká.');q.taken.push(v);paint();say(label(total));return}
 case 'hunt':if(v!==q.answer)return error('Hledej stejný obrázek jako nahoře.');q.taken.push(i);paint();if(q.taken.length===q.goal)return solved();say(label(q.taken.length));return
 case 'english':if(q.show)return
 if(v!==q.answer){error('To je '+label(v)+'. Poslechni si slovíčka znovu.');run.total=elapsed();q.show=true;q.pos=0;q.msg='Poslechni si slovíčka.';paint();readTask();return}
 if(++q.test===q.order.length)return solved()
 hearWord(q);paint();readTask();return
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
 const msg=text||pick(['Paráda!','Skvělá práce!','Povedlo se!','Výborně!'])
 feedback(msg);game.insertAdjacentHTML('beforeend',`<div class="celebrate">${icon('star')} ${msg}</div>`)
 delay=setTimeout(()=>{
 if(++run.step===run.tasks.length)return finish()
 run.locked=false;run.start=performance.now();paint();readTask();if(document.hidden)pauseGame()
 },1200)
}
function pauseGame(){
 if(!active())return
 run.total=elapsed();run.paused=true;hush()
 popup('Pauza',`<p>${names[run.i]} · ${titles[task().k]}</p><p>Při návratu na mapu začneš tuto výpravu znovu.</p><div class="actions">${btn('map()','Na mapu')}${btn('closeBox()','Pokračovat','','primary')}</div>`)
}
document.addEventListener('keydown',e=>{
 if(!active()||box.open)return
 if(e.key==='Escape')return pauseGame()
 let q=task(),d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
 if(d>=0&&['maze','code'].includes(q.k)){e.preventDefault();act(q.k==='maze'?q.at+[-q.size,1,q.size,-1][d]:d)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();pauseGame()}})
function finish(){
 const {n,i,miss,help,total}=run,time=Math.floor(total/1000),bonus=Math.max(0,Math.floor((90-time)/3)),num=run.tasks.length-1
 const r={time,score:100*(num+1)+(num-help)*20+bonus,acc:Math.round(100*num/(num+miss)),hard:data.hard},old=data.wins[n]
 if(!old||r.score>old.score||r.score===old.score&&time<old.time)data.wins[n]=r
 const gift=!old&&gear.find(g=>g[0]===n+1)
 if(gift)data.item=gear.indexOf(gift)
 save();world=worldOf(n+1);map()
 const title=n===16?'Všech 17 karet je tvých!':old?'Výprava splněna!':'Nový kamarád!'
 popup(title,`<div class="prize">${monster(i,'C')}<strong>${names[i]}</strong></div><p>${gift?gift[1]+' '+gift[2]+'! '+gift[3]:'„'+jokes[i]+'“'}</p>${stats(r)}<div class="actions">${btn('album()','Sbírka')}${btn(`selectPet(${i})`,'Vzít s sebou','','primary')}${btn('map()','Na mapu')}</div>`)
 say(title+' '+names[i]+'. '+(gift?'Získáváš předmět. '+gift[2]+'.':jokes[i]))
}
map()

