'use strict'
const courses=[
 ['Angličtina','<span class="abcMark"><i>A</i><i>B</i><i>C</i></span>','300 obrázků, poslech a rozhovory',''],
 ['Matematika','🧮','Od počítání po nákupy','hamster fingers frogLine share feed gap compare more hop measure pay change build steps math groups clock minutes shapes'],
 ['Čeština','🪶','Od písmen k pohádkám','cases initial rhyme clap syllable spell last missingLetter readPic opposite sentence story'],
 ['Logika','🧩','Hlavolamy a paměť','odd trail line pairs sudoku shadow switches rhythm weight mirror pipes maze detective missing towers code hunt order sort mix turn']
]
const visualMath=['hamster','fingers','frogLine']
const newGames={
 hamster:['🐹','Hladový Křečák'],fingers:['🖐️','Prstíky'],frogLine:['🐸','Žabák na ose'],
 share:['🍎','Spravedlivá svačina'],gap:['🕳️','Schované číslo'],compare:['🐊','Hladový krokodýl'],measure:['📏','Měřidlo'],change:['💰','Vrácené mince'],build:['🧱','Desítky a jednotky'],steps:['👣','Číselné stopy'],groups:['🍒','Stejné skupinky'],minutes:['🕰️','Půl a čtvrt'],shapes:['📐','Kolik stran?'],
 cases:['🔠','Písmenka'],rhyme:['🎵','Rýmovačka'],clap:['👏','Vytleskej slovo'],syllable:['🧲','Slabikový vláček'],last:['🐾','Poslední písmeno'],missingLetter:['✏️','Ztracené písmeno'],readPic:['📖','Čtení s obrázky'],opposite:['🌗','Protiklady'],sentence:['💬','Popletené věty'],story:['📜','Krátké pohádky'],
 odd:['🔎','Vetřelec'],trail:['💎','Stezka krystalů'],sudoku:['🍀','Obrázkové sudoku'],switches:['🕯️','Čarovné lampy'],weight:['⚖️','Kdo je těžší?'],pipes:['💧','Vodovod'],detective:['🕵️','Dvě stopy'],towers:['🏰','Tři věže'],turn:['🧭','Otoč šipku'],
 phrase:['💬','Moje první věty'],talk:['👋','Povídání s bubáky']
}
const oldIcons={feed:'🥜',more:'⚖️',hop:'🐸',pay:'🛍️',math:'➕',clock:'🕐',initial:'🅰️',spell:'🪄',line:'📿',pairs:'🃏',shadow:'👻',rhythm:'✨',mirror:'🪞',maze:'🌀',code:'🤖',missing:'❔',hunt:'👀',order:'🌱',sort:'🧺',mix:'🧪'}
const learnModes=[['🪄','Střídat hry'],['👂','Poslech'],['🔎','Pátrání'],['🃏','Pexeso']]
const courseList=s=>courses[s][3].split(' ')
const gameIcon=k=>newGames[k]?.[0]||oldIcons[k]
const bar=(n,max)=>`<span class="starTrack"><i style="width:${Math.round(100*n/max)}%"></i></span>`
const schoolTile=(fn,ico,title,sub,extra='')=>btn(fn,`<span class="lessonIcon">${ico}</span><b>${title}</b><small>${sub}</small>${extra}`,title,'miniGame')
const bookLink=()=>btn('openBook()','📖 Slovníček','Obrázkový slovníček')
const hubLink=()=>btn('school()','‹ Škola','Zpět do školy')
let schoolMode=0
function school(){
 hush()
 const d=notebook(),cnt=lexicon.filter(learned).length
 popup('Bubáčí škola',`<div class="studyHead"><span>⭐ ${d.points} bodů ze školy</span>${bookLink()}</div>
 ${writing.entry()}
 <div class="schGrid major">${courses.map(([name,ico,sub],i)=>{
  const ks=courseList(i),done=i?ks.filter(k=>d.done[k]).length:cnt,total=i?ks.length:300
  return schoolTile(`subject(${i})`,ico,name,sub,bar(done,total)+`<small>${done} / ${total} ${i?'her vyzkoušeno':'slov umím'}</small>`)
 }).join('')}</div>
 <div class="choices">${['Lehčí · 5–6 let','Těžší · 7–8 let'].map((a,i)=>btn(`data.hard=${i};save();school()`,a,a,data.hard===i?'on':'')).join('')}</div>`,true)
}
function subject(s){
 hush()
 if(!s)return englishMenu()
 const list=courseList(s),d=notebook()
 popup(courses[s][0],`<div class="studyHead">${hubLink()}${btn(`study(${s})`,'🎲 Tři různé hry','Tři různé hry','primary')}</div>
 ${s===1||s===2?writing.entry(s-1):''}
 ${s===1?'<div class="mathPractice">'+['plus','minus'].map((op,i)=>btn("study(1,'math',-1,'"+op+"')",(i?'− Odčítání':'+ Sčítání')+' · 🍎','','goldBtn')).join('')+'</div>':''}
 ${s===1?visualMenu(d):s===2?`<button class="alphabetLink" onclick="letterGrid()" aria-label="Písmenka" ${readAttr('Hledej písmenko')}><span class="abcMark"><i>A</i><i>B</i><i>C</i></span> Písmenka <small>⭐ ${Object.keys(d.alphabet||{}).length} / ${alphabet.length}</small></button>`:''}
 <div class="schGrid">${list.filter(k=>k!=='cases'&&!visualMath.includes(k)).map(k=>schoolTile(`study(${s},'${k}')`,gameIcon(k),titles[k],d.done[k]?'⭐ '+d.done[k]:'Hrát')).join('')}</div>`,true)
}
function englishMenu(){
 const count=lexicon.filter(learned).length,fails=lexicon.filter(toReview).length
 popup('Angličtina',`<div class="studyHead">${hubLink()}${bookLink()}${btn("study(0,'english',-1)",'▶ Pokračovat','Další lekce','primary')}</div>
 <p class="hint">${count} z 300 slov už umíš. Každé zkus dvakrát bez chyby. Po čtyřech správných slovíčkách se otevře další sada.</p>
 <div class="choices modesEN">${learnModes.map(([ico,x],i)=>btn(`schoolMode=${i};englishMenu()`,ico+' '+x,x,i===schoolMode?'on':'')).join('')}</div>
 <div class="actions">${fails?btn("study(0,'english',-2)",'↻ Zopakovat · '+fails,'Procvičit slovíčka, která ti dělají potíže'):''}
 ${['phrase','talk'].map(k=>btn(`study(0,'${k}')`,gameIcon(k)+' '+titles[k],titles[k])).join('')}</div>
 <div class="schGrid topics">${topics.map(([title,ico,total],i)=>{
 const set=byTopic[i],done=set.filter(learned).length,n=set.filter(w=>recordOf(w).passed).length
 return schoolTile(`study(0,'english',${i})`,ico,title,`${n} / ${total} správně`,bar(done,total)+`<small>${done} umím ${set.some(toReview)?' · ↻':''}</small>`)
 }).join('')}</div>`,true)
}
function study(s,k='',cat=-1,mode=schoolMode){
 if(run)return
 closeBox()
 const d=notebook(),n=Math.min(data.wins.length,16)
 const list=k?[k]:mix(courseList(s)).sort((a,b)=>(d.done[a]||0)-(d.done[b]||0)).slice(0,3)
 const tasks=list.map(key=>key==='english'?lesson(cat,mode,data.hard):make(key,n,data.hard,k==='cases'?cat:(k==='math'||visualMath.includes(k))&&['minus','plus'].includes(mode)?mode:null))
 run={study:{s,k,cat,mode},tasks,n,i:order[n],step:0,total:0,start:performance.now(),paused:false,locked:false,miss:0,help:0}
 paint();readTask()
}
function finishStudy(){
 const {study:{s,k,cat,mode},tasks,miss,total}=run
 const d=notebook(),num=tasks.reduce((sum,q)=>sum+(q.order?.length||q.seq?.length||1),0)
 const score=tasks.length*15+Math.max(0,10-miss*2)
 d.points+=score
 for(const q of tasks)d.done[q.k]=(d.done[q.k]||0)+1
 const next=cat===-2&&!lexicon.some(toReview)?-1:cat
 const line=k==='english'?`<div class="report">${tasks[0].deck.map(w=>btn(`speakWord(${lexicon.indexOf(w)})`,`<span>${glyph(w)}</span>${w.en} ${learned(w)?'⭐':toReview(w)?'↻':'✓'}`,w.cs)).join('')}</div>
 <p>${lexicon.filter(learned).length} / 300 umím · ${lexicon.filter(toReview).length} k opakování</p>`:''
 save();map()
 popup('Skvělá práce!',`${line}${stats({score,acc:Math.round(100*num/(num+miss)),time:Math.floor(total/1000)})}
 <div class="actions">${k==='cases'?btn("study(2,'cases')",'Další písmenko','Další lekce','primary')+btn("study(2,'cases',"+uniLetters.indexOf(tasks[0].answer)+")",'↻ '+tasks[0].answer,'Zopakovat')+btn('letterGrid()','ABC','Hledej písmenko'):btn(`study(${s},'${k}',${next},${typeof mode==='string'?"'"+mode+"'":mode})`,'Další kolo','','primary')}${btn(`subject(${s})`,'Vybrat hru')}${btn('map()','Na mapu')}</div>`,true)
 // solved() already played the praise. Keep the report quiet.
}


// Four-word chapters. Keep a slot for a delayed review without crowding out new words.
function lesson(cat,mode,h){
 const d=notebook(),review=cat===-2&&lexicon.some(toReview)
 if(cat<0&&!review){
  const cycle=topics.map((_,i)=>(i+d.chapter)%topics.length)
  cat=cycle.find(i=>byTopic[i].some(w=>toReview(w)&&recordOf(w).due<=d.round))
   ??cycle.find(i=>byTopic[i].some(w=>!recordOf(w).passed))
   ??cycle.find(i=>byTopic[i].some(w=>!learned(w)))??cycle[0]
 }
 const pool=mix(review?lexicon:availableWords(cat)),cap=scaled(h?4:3,2)
 const deck=[],add=w=>{if(w&&deck.length<cap&&!deck.includes(w)&&!deck.some(x=>x.glyph===w.glyph))deck.push(w)}
 const ready=w=>(recordOf(w).due||0)<=d.round
 const oldest=(a,b)=>(recordOf(a).last||0)-(recordOf(b).last||0)
 pool.sort(oldest)
 if(review)pool.filter(toReview).forEach(add)
 else{
  add(pool.find(w=>toReview(w)&&ready(w)))
  add(pool.find(w=>!learned(w)&&seen(w)&&ready(w)))
 }
 pool.filter(w=>!recordOf(w).passed&&(!review||seen(w))).forEach(add)
 pool.filter(w=>!learned(w)&&(!review||seen(w))).forEach(add)
 pool.filter(w=>seen(w)).forEach(add)
 pool.forEach(add)
 if(!mode)mode=1+d.round%3
 return {k:'english',cat,mode,deck:mix(deck),order:mix(deck),pos:0,test:0,wrong:false,show:true,msg:'Poslechni si slovíčka.',list:[],taken:[],face:[],missed:[],pairs:mode===3}
}
function wordProgress(w){
 return notebook().log[w.id]??={streak:0}
}
function speakEN(q,force){
 const w=englishCard(q)
 if(q.show)return say(w.cs+'. Anglicky se řekne',w.id,force)
 if(q.pairs)return say('Otoč obrázek a najdi k němu anglické slovíčko na kartičce s uchem.','',force)
 const text=q.clue?'Najdi obrázek. '+w.cs+'. Anglicky':q.mode===2?'':'Kde je'
 return say(text,q.mode===2&&!q.clue?command(w):w.id,force)
}
function command(w){
 const noun=![1,2,12,13].includes(w.cat)&&!(w.cat===14&&w.index>=5)
 return noun?'Find the '+w.en+'.':'Find “'+w.en+'”.'
}
function renderEnglish(q){
 const w=englishCard(q)
 if(q.show)return `<div class="enCard">${soundBtn('readTask(true)',`<span class="enPic">${glyph(w)}</span><b>${w.cs}</b><strong>${w.en}</strong>${icon('sound')}`,w.cs,'enFlip',w.id)}</div>
 <div class="steps">${q.deck.map((v,i)=>i===q.pos?'●':'○').join(' ')}</div>
 ${q.mode===2?soundBtn("say('Najdi','Find',true)",'🔎 Find = najdi','najdi','enCue','Find'):''}
 ${btn('learn()',q.pos===q.deck.length-1?'▶ Zkusím to!':'Další slovíčko ➜',q.pos===q.deck.length-1?'Zkusím to!':'Další slovíčko', 'primary')}`
 const replay=btn('repeatLesson()','Ukázat znovu','Zopakovat kartičky','subtle')
 if(q.pairs){
  const size=q.deck.length
  return `<div class="pairEN" style="--cells:${size}">${q.list.map((x,i)=>{
   const up=q.face.includes(i)||q.taken.includes(i),isPic=i<size
   return soundBtn(`act(${i})`,up?isPic?glyph(x):`<b>${x.en}</b>`:isPic?'🖼️':'👂',up?isPic?x.cs:'':isPic?'Obrázek':'Slovíčko','pairTile '+(up?'up ':'')+(q.taken.includes(i)?'matched':''),up&&!isPic?x.id:'')
  }).join('')}</div>${replay}`
 }
 const hunt=q.mode===2,commandText=hunt?command(w):w.en
 return `<div class="enPrompt">${pic(commandText,'',commandText)}${q.clue?' · '+w.cs:''}</div>
 <div class="enBoard ${hunt?'shelf':''}" style="--cells:${q.list.length}">${q.list.map((x,i)=>optionButton(q,i,glyph(x),x.cs,'pickEN')).join('')}</div>
 <div class="steps">${q.order.map((v,i)=>i<q.test?'✓':i===q.test?'●':'○').join(' ')}</div>${replay}`
}
function hearWord(q){
 q.clue=false;q.show=false;q.face=[];q.taken=[];delete q.preview
 if(q.pairs){
  q.msg='Spoj obrázek se slovem.'
  q.list=mix(q.deck).concat(mix(q.deck))
 }else{
  q.msg=q.mode===2?'Najdi na poličce.':'Kde je obrázek?'
  const bonus=q.mode===2?mix(lexicon.filter(w=>seen(w)&&!q.deck.some(x=>x.glyph===w.glyph)&&w.cat===englishCard(q).cat)).slice(0,Math.max(0,scaled(6,2)-q.deck.length)):[]
  q.list=mix(q.deck.concat(bonus))
  q.answer=englishCard(q)
 }
}
function learn(){
 if(!active())return
 const q=task()
 if(q.k!=='english'||!q.show)return
 wordProgress(englishCard(q)).seen=true;save()
 if(++q.pos===q.deck.length){hearWord(q);run.start=performance.now()}
 paint();readTask()
}
function repeatLesson(){
 if(!active()||task().k!=='english')return
 const q=task();delete q.preview;run.total=elapsed();q.show=true;q.pos=0;q.msg='Poslechni si slovíčka.';paint();readTask()
}
function englishPick(q,i){
 const x=q.list[i]
 if(q.show||!x||q.face.includes(i)||q.taken.includes(i))return
 if(q.pairs){
  const isPic=i<q.deck.length
  if(q.face.length&&(q.face[0]<q.deck.length)===isPic)q.face=[]
  q.face.push(i);paint()
  if(isPic)say(x.cs)
  else say('',x.id)
  if(q.face.length===2){
   const ok=q.list[q.face[0]]===x
   run.locked=true
   delay=setTimeout(()=>{
    if(!run||task()!==q)return
    run.locked=false
    if(ok)q.taken.push(...q.face)
    q.face=[]
    if(q.taken.length===q.list.length){q.pairs=false;hearWord(q);paint();readTask()}
    else{paint();feedback(ok?'Výborně!':'Zkus jinou dvojici.',false)}
    if(document.hidden)pauseGame()
   },1400)
  }
  return
 }
 const w=englishCard(q),r=wordProgress(w),d=notebook()
 if(x!==w){
  q.clue=true
  if(!q.wrong)run.help++
  q.wrong=true;run.miss++;q.missed.push(w.id)
  Object.assign(r,{retry:true,streak:0,due:d.round+1})
  save();paint();feedback('Hledej obrázek · '+w.cs,false);readTask();return
 }
 const success=!q.missed.includes(w.id)
 r.passed=true;r.last=d.round+1;r.retry=!success
 r.streak=success?Math.min(5,r.streak+1):0
 r.due=r.last+(success?Math.min(12,2**r.streak):1)
 if(++q.test===q.order.length){
  d.round++
  if(q.cat>=0)d.chapter=(q.cat+1)%topics.length
  save();return solved()
 }
 save();hearWord(q);paint();readTask()
}


const phrases=[
 ['🐱','I see a cat.','Vidím kočku.'],['🦉','This is an owl.','Tohle je sova.'],['🚗','My car is red.','Moje auto je červené.'],['🍎','I like apples.','Mám rád jablka.'],['🏊','I can swim.','Umím plavat.'],['🌞','The sun is yellow.','Slunce je žluté.'],['☁️','Look at the cloud.','Podívej se na mrak.'],['🐴','The horse can run.','Kůň umí běhat.'],['🐶','This is my dog.','Tohle je můj pes.'],['🌳','I see a tree.','Vidím strom.'],['😃','I am happy.','Mám radost.'],['🧀','I like cheese.','Mám rád sýr.'],['🦋','A butterfly can fly.','Motýl umí létat.'],['👋','Wave goodbye to mum.','Zamávej mamince na rozloučenou.'],['👂','Touch your ear.','Dotkni se ucha.'],['🍌','I want a banana.','Chci banán.'],['🐟🐟','I see two fish.','Vidím dvě ryby.'],['🚪','Open the door.','Otevři dveře.'],['🧸','This is my teddy bear.','Tohle je můj medvídek.'],['🌙','Look at the moon.','Podívej se na měsíc.']
]
const chats=[
 ['👋','Hello!','Ahoj!','Hi!','Ahoj!'],
 ['😃','How are you?','Jak se máš?','I am fine.','Mám se dobře.'],
 ['🧒','What is your name?','Jak se jmenuješ?','My name is Sam.','Jmenuji se Sam.'],
 ['🎂','How old are you?','Kolik ti je let?','I am six.','Je mi šest.'],
 ['🐶','What animal is this?','Jaké je to zvíře?','It is a dog.','Je to pes.'],
 ['💛','What colour is it?','Jakou to má barvu?','It is yellow.','Je to žluté.'],
 ['🍎','What do you like to eat?','Co rád jíš?','I like apples.','Mám rád jablka.'],
 ['🛏️','Where do you sleep?','Kde spíš?','In my bed.','Ve své posteli.'],
 ['💧','What would you like to drink?','Co by sis dal k pití?','Water, please.','Vodu, prosím.'],
 ['🦶','What is on your foot?','Co máš na noze?','A shoe.','Botu.'],
 ['🌛','Good night!','Dobrou noc!','Sweet dreams!','Sladké sny!'],
 ['🧮','How many stars can you see?','Kolik vidíš hvězdiček?','Three stars.','Tři hvězdičky.'],
 ['🚲','How do you get to school?','Jak jezdíš do školy?','By bike.','Na kole.'],
 ['🌧️','What is the weather like?','Jaké je počasí?','It is raining.','Prší.'],
 ['🎸','What do you play?','Na co hraješ?','I play the guitar.','Hraju na kytaru.']
]
function nextExample(k,arr){
 const d=notebook();d.bags??={}
 if(!d.bags[k]?.length)d.bags[k]=mix(times(arr.length,i=>i))
 return arr[d.bags[k].pop()]
}
function makePhrase(q,h){
 const talk=q.k==='talk',lines=talk?chats:phrases
 q.line=nextExample(q.k,lines)
 q.show=true;q.msg='Poslechni si '+(talk?'rozhovor.':'větu.')
 if(talk){
  q.cards=mix([q.line,...mix(chats.filter(c=>c!==q.line)).slice(0,h&&data.level>=80?2:1)])
  // Use real colour choices for the heart instead of unrelated dialogue lines.
  if(!h&&q.line[0]==='💛'){
   const [,question,translation]=q.line
   const other=mix([['🔴','red','červená'],['🔵','blue','modrá'],['🟢','green','zelená']])
   q.cards=mix([q.line,...other.slice(0,wrongCount(h)).map(([g,en,cs])=>[g,question,translation,en,cs])])
  }
  q.list=q.cards.map(c=>c[3]);q.answer=q.line[3]
 }else{
  q.seq=q.line[1].replace(/[.?!]/g,'').split(' ')
  scramble(q)
 }
 return q
}
function sayPhrase(q,force=false){
 const index=q.show&&q.k==='talk'&&q.pos===1?3:1
 say(q.show||!data.hard||q.wrong?q.line[index+1]:'',q.line[index],force)
}
function phraseNext(){
 if(!active()||!task().show)return
 const q=task()
 if(q.k==='talk'&&q.pos===0){q.pos=1;paint();sayPhrase(q);return}
 q.pos=0;q.show=false;q.msg=q.k==='talk'?'Co odpovíš?':'Slož větu.'
 run.start=performance.now();paint();readTask()
}
function renderPhrase(q){
 const [ic,a,cs,b,reply]=q.line
 const speech=(en,cz)=>soundBtn(`say('${cz}','${en}',true)`,`${icon('sound')} ${en}<small>${cz}</small>`,cz,'speaker',en)
 const clue=ic==='🧮'?'<span class="starTrio">⭐⭐⭐</span>':ic
 if(q.show)return `<div class="cuePic">${clue}</div>${speech(a,cs)}${q.pos?speech(b,reply):''}<div>${btn('phraseNext()',b&&!q.pos?'🔊 Poslechni odpověď':'▶ Zkusím to!','','primary')}</div>`
 if(b)return `<div class="cuePic">${clue}</div><div class="enPrompt">${pic(a,'',a)}</div>`+row(q.cards.map((c,i)=>optionButton(q,i,(data.hard?'':'<span class="answerPic">'+(c[0]==='💛'?'🟡':c[0])+'</span>')+c[3]+(q.wrong?`<small>${c[4]}</small>`:''),data.hard?'':c[4],'choiceChip',c[3])))
 return `<div class="cuePic">${clue}</div><p>${pic(cs,cs)}</p>`+assembleView(q,true)
}


// Shared interactions for short challenges.
// The age band chooses the kind of exercise. The percentage controls its size.
function wrongCount(h,level=data.level){return Math.max(1,Math.round((h?3:2)*level/100))}
function options(q,answer,all,h=data.hard){
 q.answer=answer
 q.list=mix([answer,...mix([...new Set(all)].filter(x=>x!==answer)).slice(0,wrongCount(h,q.mathLevel))])
}
function numeric(q,n,min=0,max=100){
 options(q,n,times(11,i=>n+i-5).filter(i=>i>=min&&i<=max))
 q.hint='Zkus to znovu. Hledej číslo '+label(n)+'.'
}
function scramble(q){
 q.list=mix(q.seq)
 if(q.seq.join()===q.list.join())q.list.push(q.list.shift())
}
function assembleView(q,en=false){
 const show=q.wrong||!data.hard&&['syllable','phrase'].includes(q.k)
 const slot=(x,i)=>`<span class="piece ${i<q.pos?'filled':i===q.pos?'current':''}">${i<q.pos||show?pic(x,en?'':x.toLowerCase(),en?x:''):'…'}</span>`
 return row(q.seq.map(slot),'parts')+row(q.list.map((x,i)=>optionButton(q,i,x,en?'':x.toLowerCase(),'choiceChip '+(q.taken.includes(i)?'usedChip':''),en?x:'')))
}
const bigCue=(s,cs)=>`<div class="cuePic">${pic(s,cs)}</div>`
const focusLine=s=>`<div class="focusLine">${s}</div>`
const trainingDots=(n,ico='●')=>`<span class="units">${ico.repeat(n)}</span>`
const toolBtn=(f,s,t)=>btn(f,s,t,'studyTool')
function visualMenu(d){
 const voice=['Křečák','prst','Žabák']
 return '<div class="schGrid showMath">'+visualMath.map((k,i)=>{
  const art=i===1?handArt(4,0):monster(i?15:0,'C')
  const launch=(mode,body,name,spoken)=>`<button onclick="study(1,'${k}',-1,'${mode}')" aria-label="${name}" ${readAttr(spoken)}>${body}</button>`
  const main=launch('',`<span class="mathArt">${art}</span><b>${titles[k]}</b>${d.done[k]?'<small>⭐ '+d.done[k]+'</small>':''}`,titles[k],voice[i])
  const signs=i?launch('plus','+',titles[k]+' – sčítání','plus')+launch('minus','−',titles[k]+' – odčítání','mínus'):launch('minus','− 🍎','Krmit Křečáka','mínus')
  return '<div class="mathCard">'+main+'<div>'+signs+'</div></div>'
 }).join('')+'</div>'
}
// A small shuffled deck avoids repeating the same sum in successive rounds.
const sums=new Map()
function makeVisualMath(q,h){
 const frog=q.k==='frogLine',limit=scaled(frog&&h?20:10,2,q.mathLevel)
 const stride=scaled(h?6:5,1,q.mathLevel),key=[limit,stride,q.sub].join('/')
 let pairs=sums.get(key)
 if(!pairs?.length){
  pairs=[]
  for(let total=2;total<=limit;total++){
   for(let b=1;b<=Math.min(stride,total-1);b++)pairs.push([q.sub?total:total-b,b])
  }
  if(q.sub&&q.mathLevel>=60)pairs.push([stride,stride])
  sums.set(key,mix(pairs))
 }
 const [a,b]=sums.get(key).pop(),result=q.sub?a-b:a+b
 Object.assign(q,{a,b,limit,counted:[],eaten:[]})
 options(q,result,times(limit+1,i=>i).filter(x=>Math.abs(x-result)<=4),h)
 q.msg=q.sub?'Kolik zbude?':'Kolik je to dohromady?'
 const intro=frog?'Přeskákej kameny. '+(q.sub?'Doleva. ':'Doprava. '):q.k==='hamster'?'Křečák. ':''
 q.say=intro+'Kolik je '+label(a)+(q.sub?' mínus ':' plus ')+label(b)+'?'
 return q
}
const shownValue=q=>q.a+(q.sub?-q.pos:q.pos)
function visualView(q){
 const equation=row([pic(q.a),pic(q.sub?'−':'+',q.sub?'mínus':'plus'),pic(q.b),'= ?'],'equation')
 return equation+'<div class="mathLab" id="mathLab">'+labView(q)+'</div>'+tiles(q,'mathAnswers')
}
function labView(q,motion=false){
 const done=q.pos===q.b,frog=q.k==='frogLine',feed=q.k==='hamster'
 const sign=q.sub?'−':'+',cue=frog?(q.sub?'←':'→'):sign+(feed?' 🍎':' 1')
 const spoken=done?'Teď vyber':frog?(q.sub?'doleva':'doprava'):q.sub?'odečítej':'přičítej'
 const checks=times(q.b,i=>'<i class="'+(i<q.pos?'filled':'')+'">'+(i<q.pos?'✓':sign)+'</i>').join('')
 const scene=frog?frogView(q,motion):feed?appleView(q,motion):fingerView(q,motion)
 return `<div class="mathScene ${done?'allDone':''}">${scene}</div>
 <div class="labControls"><button class="labStep" aria-label="${spoken}" ${readAttr(spoken)} onclick="visualStep()">
 <strong>${done?'👇':cue}</strong><span class="goalMarks" style="--marks:${q.b}">${checks}</span></button>
 <button class="labReset" onclick="resetVisual()" aria-label="Zopakovat">↻</button></div>`
}
function redrawLab(q,motion=false){
 delete q.preview
 highlightAnswer(q)
 document.getElementById('mathLab').innerHTML=labView(q,motion)
 const feedback=document.getElementById('feedback')
 if(feedback)feedback.textContent=''
}
function resetVisual(){
 if(!active()||!visualMath.includes(task().k))return
 const q=task()
 q.pos=0;q.eaten=[];q.counted=[]
 redrawLab(q);readTask()
}
function visualStep(index){
 if(!active()||!visualMath.includes(task().k))return
 const q=task(),feed=q.k==='hamster'
 if(index!=null&&(!feed||!Number.isInteger(index)||index<0||index>=q.a||q.eaten.includes(index)))return
 if(q.pos===q.b){
  if(feed&&index!=null){
   if(!q.counted.includes(index))q.counted.push(index)
   redrawLab(q)
   return say(label(q.counted.indexOf(index)+1))
  }
  return say(label(shownValue(q)),'',false,'Teď vyber')
 }
 if(feed)q.eaten.push(index??times(q.a,i=>q.a-1-i).find(i=>!q.eaten.includes(i)))
 q.pos++
 redrawLab(q,true)
 // Speak the new quantity, not the number of moves.
 say(label(shownValue(q)),'',false,q.pos===q.b?'Teď vyber':'')
}
function appleView(q,motion){
 const cols=Math.min(5,q.a),rows=Math.ceil(q.a/cols)
 const apples=times(q.a,i=>{
  const gone=q.eaten.includes(i),mark=q.counted.indexOf(i)
  const x=(i%cols+.5)*100/cols,y=(Math.floor(i/cols)+.5)*100/rows
  const body=gone?'':'🍎'+(mark<0?'':'<b>'+(mark+1)+'</b>')
  const style=`style="--x:${x}%;--y:${y}%"`
  if(gone)return motion&&i===q.eaten.at(-1)?`<span class="bite" ${style}>🍎</span>`:''
  return `<button class="treeApple" ${style} aria-label="jablko" ${readAttr('jablko')} onclick="visualStep(${i})">${body}</button>`
 }).join('')
 return `<div class="picnic"><button class="feedPet ${motion?'chew':''}" ${readAttr('Křečák')} aria-label="Křečák" onclick="visualStep()">${monster(0,'C')}</button>
 <div class="orchard" style="--cols:${cols}">${apples}${shownValue(q)===0?pic(0):''}</div></div>`
}
function frogView(q,motion){
 const n=shownValue(q),span=Math.min(10,q.limit)
 // Keep both ends visible and the origin stable during the entire jump sequence.
 const origin=Math.min(q.limit-span,Math.max(0,Math.floor((q.a+q.answer-span)/2)))
 const at=i=>3+(i-origin+.5)*94/(span+1)+'%'
 const marks=times(span+1,i=>{
  const x=i+origin,reached=x>=Math.min(n,q.a)&&x<=Math.max(n,q.a)
  return `<span class="lily ${x===n?'here':reached?'passed':''} ${x===q.a?'startPad':''}">${pic(x)}</span>`
 }).join('')
 const dir=q.sub?'doleva':'doprava'
 return `<div class="river"><div class="stones">${marks}</div>
 <button class="jumper ${motion?'leap':''}" style="left:${at(n)};--from:${at(n+(q.sub?1:-1))}" aria-label="Žabák" ${readAttr('Žabák')} onclick="visualStep()">${monster(15,'C')}</button>
 <span class="way ${q.sub?'leftWay':''}" ${readAttr(dir)} aria-hidden="true">${q.sub?'←':'→'}</span></div>`
}
// Count from the thumb outwards on each hand. Folded fingertips rest on the palm.
function handArt(n,side,changed=-1){
 const thumb=n>=1,skin='#ffc18a',line='#873e42',nail='#ffe3bb'
 const fingers=[27,13,22,42].map((y,i)=>{
  const up=i+2<=n,x=39+i*19,top=up?y:78+i*1.6
  const cls=(up?'openDigit':'bentDigit')+(changed===i+2?' flexDigit':'')
  return `<g class="${cls}"><rect x="${x}" y="${top}" width="19" height="${up?102-y:29}" rx="9.5" fill="${up?skin:'#f3a268'}"/>
   <path d="M${x+5} ${top+11} v-2 q4-7 9 0 v2" stroke="${nail}" stroke-width="3" fill="none"/></g>`
 })
 const palm='<path fill="'+skin+'" d="M39 82 Q77 74 115 85 V111 Q115 131 103 141 V151 H55 V141 Q39 128 39 111 Z"/>'
 const cuff=`<rect x="49" y="141" width="60" height="19" rx="8" fill="${side?'#a481fa':'#48dcc4'}" stroke="#382764"/><path d="M60 148H85" stroke="#ffffff99"/>`
 const thumbShape=thumb?'M48 124 Q34 119 9 81 C1 66 16 60 25 71 L46 92':'M48 128 Q30 119 38 107 L77 94 C91 90 95 108 82 114 L60 123'
 return `<svg class="handArt side${side}" aria-hidden="true" viewBox="0 0 124 164">
 <g stroke="${line}" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
 ${fingers.slice(0,Math.max(0,n-1)).join('')}${palm}
 <path d="M41 101V83Q74 76 113 86V111" stroke="${skin}" stroke-width="4" fill="${skin}"/>
 ${fingers.slice(Math.max(0,n-1)).join('')}
 <g class="${(thumb?'openDigit':'bentDigit')+(changed===1?' flexDigit':'')}">
 <path fill="${skin}" d="${thumbShape}"/><path d="${thumb?'M12 75Q14 70 19 74':'M78 100Q85 99 84 105'}" fill="none" stroke="${nail}"/></g>
 ${cuff}</g></svg>`
}
function fingerView(q,motion){
 const n=shownValue(q),changed=motion?n+(q.sub?1:0):-1
 const hands=[0,1].map(side=>handArt(Math.max(0,Math.min(5,n-side*5)),side,changed-side*5)).join('')
 return `<button class="hands" aria-label="prst" ${readAttr('prst')} onclick="visualStep()">${hands}</button>`
}

function makeExtra(q,h){
 const easy=!h,k=q.k,level=q.mathLevel??data.level,scale=(max,min)=>scaled(max,min,level)
 switch(k){
 case 'phrase':case 'talk':return makePhrase(q,h)
 case 'share':{
  const bowls=h?rand(2,scale(4,2)):2
  q.goal=rand(1,scale(h?5:3,2));q.stock=q.goal*bowls;q.piles=Array(bowls).fill(0)
  q.fruit=pick(['🍎','🍐','🍓','🥕'])
  q.msg='Rozděl svačinu stejně.'
  q.say='Rozděl všechno jídlo mezi kamarády. Klepni na misku a přidej jeden kousek. Každý má dostat stejně.'
  break}
 case 'gap':{
  const n=rand(3,scale(h?50:10,3)),a=rand(1,n-1),sub=h&&rand(0,1)
  q.msg='Co se schovalo?'
  q.say=label(sub?n:a)+(sub?' mínus kolik je ':' plus kolik je ')+label(sub?a:n)+'?'
  q.cue=focusLine(pic(sub?n:a)+(sub?' − ':' + ')+' ? = '+pic(sub?a:n))+(easy?dots(n,a):'')
  numeric(q,n-a,1,n);break}
 case 'compare':{
  const max=scale(h?99:8),a=rand(1,max),b=rand(0,3)?rand(1,max):a
  q.msg='Porovnej čísla.'
  q.say=label(a)+' a '+label(b)+'. Tlama se vždycky otvírá k většímu číslu. Když jsou stejná, vyber rovná se.'
  q.cue=focusLine(pic(a)+'  🐊  '+pic(b))+(easy?row([pic(trainingDots(a),label(a)),'·',pic(trainingDots(b),label(b))]):'')
  q.list=['<','=','>'];q.answer=a===b?'=':a>b?'>':'<'
  q.labels=['menší než','rovná se','větší než'];q.hint=a===b?'Obě čísla jsou stejná.':'Otevři tlamu '+(a>b?'doleva.':'doprava.');break}
 case 'measure':{
  const n=rand(2,scale(h?10:6,2)),start=h&&level>=80?rand(1,4):0
  q.msg='Jak je červík dlouhý?';q.say='Spočítej dílky mezi oběma konci červíka.'
  q.cue=`<div class="ruler" style="--units:${n+start+1};--worm:${n}"><b style="grid-column:${start+1}/span ${n}">••</b>${times(start+n+1,i=>`<span style="grid-column:${i+1}">${pic(i)}</span>`).join('')}</div>`
  numeric(q,n,1,12);break}
 case 'change':{
  const pay=h?(level<80?10:pick(level===80?[20]:[20,50])):level<100?5:10,a=rand(1,pay-1),w=pick(byTopic[3].slice(0,6))
  q.msg='Kolik dostaneš zpátky?'
  q.say='Nákup stojí '+a+(a===1?' korunu.':a<=4?' koruny.':' korun.')+' Platíš '+pay+' korun. Kolik ti vrátí?'
  q.cue=focusLine(pic(w.glyph,w.cs)+' '+pic(a)+' Kč')+row(['💰',pic(pay),'Kč − ',pic(a),'Kč = ?'],'equation')+(easy?dots(pay,a):'')
  numeric(q,pay-a,1,pay)
  if(pay<=10){
   q.cue=focusLine(pic(w.glyph,w.cs)+' '+pic(a)+' Kč')+row([pic(pay),'Kč − ',pic(a),'Kč = ?'],'equation')
   countingBoard(q,pay,a,true,'🪙')
  }
  break}
 case 'build':{
  const t=rand(1,scale(h?9:2)),u=rand(0,scale(9)),n=t*10+u
  q.msg='Kolik kostek vidíš?';q.say='V každém modrém sloupku je deset kostek. Žluté přičti po jedné.'
  q.cue=`<div class="baseTen">${times(t,()=>`<b ${readAttr('deset')}></b>`).join('')}${u?`<b style="height:${10*u}%" ${readAttr(label(u))}></b>`:''}</div>`+(easy?focusLine(t*10+' + '+u+' = ?'):'')
  options(q,n,[t+u,10*u+t,n+1,n-1,n-10,n+10].filter(x=>x>0&&x<100));q.hint=`${t*10} plus ${u}.`;break}
 case 'steps':{
  const inc=h?pick([2,3,5,10].slice(0,scale(4))):level>=100?pick([1,2]):1,start=rand(0,scale(h?20:2))
  const list=times(5,i=>start+i*inc)
  if(h&&rand(0,1))list.reverse()
  const i=h?rand(1,4):4
  q.msg='Doplň číselnou řadu.'
  q.cue=focusLine(list.map((x,j)=>j===i?'?':pic(x)).join(' · '))
  numeric(q,list[i]);q.say=list.map((x,j)=>j===i?'co sem patří':label(x)).join(', ')+'.'
  q.hint=(list[0]<list[1]?'Přičítej ':'Odečítej ')+label(inc)+'.';break}
 case 'groups':{
  const a=rand(2,scale(h?5:3,2)),b=rand(2,scale(h?5:3,2))
  q.msg='Kolik je všech jahod?'
  q.cue=row(times(a,()=>pic(trainingDots(b,'🍓'),label(b))))+(h?focusLine(pic(a)+' × '+pic(b)+' = ?'):focusLine(times(a,()=>pic(b)).join(' + ')+' = ?'))
  q.say='Každá miska má stejně jahod. Kolik jich je dohromady?'
  numeric(q,a*b,1);break}
 case 'minutes':{
  const hour=rand(1,12),minutes=h&&level>=80?pick([15,30,45]):30,show=(hr,m)=>hr+':'+m
  q.msg='Kolik je hodin?';q.say='Krátká ručička ukazuje hodiny. Dlouhá ukazuje minuty.'
  q.cue=`<div class="clock">${times(12,j=>`<span style="--x:${50+41*Math.sin((j+1)*Math.PI/6)}%;--y:${50-41*Math.cos((j+1)*Math.PI/6)}%">${pic(j+1)}</span>`).join('')}<i style="transform:rotate(${minutes*6}deg)"></i><i style="transform:rotate(${hour*30+minutes/2}deg)"></i></div>`
  options(q,show(hour,minutes),[show(hour%12+1,minutes),show((hour+10)%12+1,minutes),...(h?[15,30,45].map(m=>show(hour,m)):[])])
  q.labels=q.list.map(x=>{const [hour,m]=x.split(':');return hour+(hour==1?' hodina':hour<=4?' hodiny':' hodin')+' a '+m+' minut'});q.hint='Dlouhá ručička ukazuje '+minutes+' minut. Krátká už přešla číslo '+hour+'.';break}
 case 'shapes':{
  const n=rand(3,scale(h?8:5,3)),off=h?Math.random():0
  const xy=times(n,i=>{let a=off+2*Math.PI*i/n;return [50+43*Math.sin(a),50-43*Math.cos(a)]})
  q.msg='Kolik stran má tvar?';q.say='Začni u červeného puntíku. Spočítej strany po obvodu.'
  q.cue=`<svg class="polygon" viewBox="0 0 100 100"><polygon points="${xy.join(' ')}" fill="#68eacb" stroke="#fffcd6" stroke-width="3"/>${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="${i?'#6139a7':'#fa4049'}"/>`).join('')}</svg>`
  numeric(q,n,3,9);break}
 default:if(courseList(2).includes(k))makeCzech(q,h)
 else makeLogic(q,h)
 }
 return q
}
function shareView(q){
 return row([pic(q.fruit),pic(q.stock)],'equation')+`<div class="bowls">${q.piles.map((n,i)=>soundBtn(`act(${i})`,`<span>${['🐻','🐸','🦊','🐭'][i]}</span><b>${q.fruit.repeat(n)||'·'}</b>${n}`,label(n),'bowl')).join('')}</div>`+toolBtn('undoShare()','↶','Vzít poslední kousek zpět')
}
function undoShare(){
 if(!active()||task().k!=='share'||!task().taken.length)return
 const q=task();q.piles[q.taken.pop()]--;q.stock++;paint()
}


const czechWords=`🐱 KOČ-KA
🐟 RY-BA
🐸 ŽÁ-BA
🦉 SO-VA
🐭 MYŠ
🦁 LEV
🐶 PES
🦊 LIŠ-KA
🐘 SLON
🐴 KŮŇ
🐔 SLE-PI-CE
🐢 ŽEL-VA
🐵 O-PI-CE
🦒 ŽI-RA-FA
🐑 OV-CE
🦋 MO-TÝL
🐧 TUČ-ŇÁK
🐌 ŠNEK
🐐 KO-ZA
🐻 MED-VĚD
🍏 JAB-LÍČ-KO
🍌 BA-NÁN
🍐 HRUŠ-KA
🍓 JA-HO-DA
🍉 ME-LOUN
🥝 KI-WI
🥕 MR-KEV
🍅 RAJ-ČE
🥔 BRAM-BO-RA
🥛 MLÉ-KO
🧀 SÝR
🍦 ZMRZ-LI-NA
🍫 ČO-KO-LÁ-DA
🎂 DORT
🥧 KO-LÁČ
🍋 CIT-RON
🧅 CI-BU-LE
🍯 MED
🌙 MĚ-SÍC
🌳 STROM
🌲 SMRK
🌈 DU-HA
🌸 KVĚ-TI-NA
🌋 SOP-KA
🍄 HOU-BA
🔥 O-HEŇ
💧 VO-DA
⛄ SNĚ-HU-LÁK
🧊 LED
🚗 AU-TO
🚲 KO-LO
🚂 VLAK
🚀 RA-KE-TA
✈️ LE-TA-DÉL-KO
🚁 VR-TUL-NÍK
🛴 KO-LO-BĚŽ-KA
🏠 DŮM
🪟 OK-NO
🪑 ŽID-LE
🍒 TŘEŠ-NĚ
🔑 KLÍČ
🎈 BA-LÓ-NEK
🎸 KY-TA-RA
🥁 BU-BEN
🧩 SKLÁ-DAČ-KA
🎒 BA-TOH
👁️ O-KO
👂 U-CHO
👃 NOS
🦷 ZUB
👄 ÚS-TA
👕 TRIČ-KO
👒 KLO-BOUK
🧤 RU-KA-VI-CE
👟 BO-TA
🧣 ŠÁ-LA`.split('\n').map(l=>{
 const [g,s]=l.split(' ');return {g,s:s.split('-'),text:s.replaceAll('-','')}
})
const rhymes=[
 ['🐭','myš','plyš','dům','sen','koš'],['🌲','les','pes','rak','sýr','míč'],['🦞','rak','drak','pes','los','mlýn'],['🌙','noc','moc','nos','den','vůz'],
 ['🐱','kočka','vločka','mísa','ryba','bota'],['🐸','žába','bába','sova','rána','louka'],['💧','voda','škoda','ryba','pole','dveře'],
 ['🐐','koza','póza','kolo','louka','kámen'],['🌻','květ','svět','dům','kůň','stůl'],['👄','pusa','husa','koza','banán','les'],
 ['🧀','sýr','výr','nos','les','drak'],['🦷','zub','dub','vlk','dům','med'],['⚽','míč','klíč','slon','mrak','dort'],
 ['🚂','vlak','mrak','most','list','sníh'],['🦊','liška','šiška','třešeň','kolo','dráha'],['👃','nos','kos','les','máma','led']
]
const opposites=[
 ['☀️','den','noc','čas','ráno','světlo'],['🔥','horký','studený','rychlý','teplý','červený'],['🐘','velký','malý','modrý','obří','hezký'],
 ['🐢','pomalý','rychlý','kulatý','zelený','šikovný'],['⬆️','nahoře','dole','vedle','tady','blízko'],['⬅️','vlevo','vpravo','nahoře','daleko','tady'],
 ['😃','veselý','smutný','milý','ospalý','šťastný'],['🌵','suchý','mokrý','žlutý','dlouhý','tenký'],['🎈','lehký','těžký','kulatý','velký','tichý'],
 ['🦒','dlouhý','krátký','nízký','hnědý','vysoký'],['⚫','černý','bílý','žlutý','šedý','tmavý'],['🐝','malá','velká','pruhovaná','rychlá','pilná']
]
const sentences=[
 ['🐶','Pes hlídá dům'],['🦉','Sova tiše létá'],['🐟','Ryba plave ve vodě'],['🐱','Kočka pije mléko'],['🍎','Jablko roste na stromě'],['🦋','Motýl má pestrá křídla'],['🧙','Kouzelník má modrý klobouk'],['🐭','Myška hledá sýr'],['🐻','Medvěd spí v lese'],['🐸','Žába skáče do vody'],['🐰','Králík chroupe mrkev'],['🌙','Měsíc svítí na cestu'],['🚂','Vlak jede po kolejích'],['🦔','Ježek má bodliny'],['🐢','Želva nese svůj domeček'],['⚽','Petr kope do míče']
]
const stories=[
 ['🌰','Křečák schoval oříšek pod list. Veverka ho našla.','Kdo našel oříšek?','veverka','Křečák','sova','ježek'],
 ['🗝️','Na stole byl klíč a pod stolem bota. V botě spala myš.','Kde byla myš?','v botě','na stole','u klíče','v trávě'],
 ['🦉','Sova letěla pro vodu. Žabák čekal u studny.','Pro co letěla sova?','pro vodu','pro jablko','pro knihu','pro míč'],
 ['🧁','Bára upekla dort a Kuba koláč. Dračák ochutnal jen koláč.','Kdo upekl dobrotu pro Dračáka?','Kuba','Bára','Dračák','máma'],
 ['🌦️','Začalo pršet. Rybák plaval dál, ale Želvák se schoval.','Kdo se schoval?','Želvák','Rybák','Žabák','nikdo'],
 ['🐾','Po cestě šla liška, za ní pes a úplně vzadu ježek.','Kdo šel uprostřed?','pes','ježek','liška','kočka'],
 ['🎨','Víla obarvila loď na modro a dům na zeleno.','Jakou barvu měl dům?','zelenou','modrou','bílou','žlutou'],
 ['🍓','Ema našla jahody. Dala jednu bratrovi a dvě babičce.','Kdo dostal více jahod?','babička','bratr','tatínek','děda'],
 ['🌛','Ráno si drak hrál. Večer si vyčistil zuby a pak usnul.','Co udělal těsně před spaním?','vyčistil si zuby','snídal','hrál si','letěl'],
 ['🛶','Kočka nastoupila do loďky. Pes zůstal na břehu s myškou.','Kdo odplul?','kočka','pes','myška','všichni'],
 ['🎁','V červené krabici byl vláček. V zelené spalo kotě.','Co bylo v červené krabici?','vláček','kotě','klubíčko','auto'],
 ['🌳','Dva vrabci seděli na větvi. Jeden pak odletěl na střechu.','Kde seděli na začátku?','na větvi','na střeše','u vody','v trávě']
]
// The existing "cases" key preserves completion records in older saves.
const alphabet=[
 ['A','🚗','AUTO'],['Á','🍌','BANÁN'],['B','🥁','BUBEN'],['C','🍋','CITRON'],['Č','🍵','ČAJ'],
 ['D','🏠','DŮM'],['Ď','⛵','LOĎ'],['E','🦁','LEV'],['É','🥛','MLÉKO'],['Ě','🌙','MĚSÍC'],
 ['F','🟣','FIALOVÁ'],['G','🥭','MANGO'],['H','🐍','HAD'],['CH','🍞','CHLÉB'],
 ['I','🦊','LIŠKA'],['Í','🔑','KLÍČ'],['J','🍎','JABLKO'],['K','🐱','KOČKA'],['L','🦁','LEV'],
 ['M','🐭','MYŠ'],['N','👃','NOS'],['Ň','🐴','KŮŇ'],['O','👁️','OKO'],['Ó','🎈','BALÓNEK'],
 ['P','🐶','PES'],['Q','⌨️','Q'],['R','🐟','RYBA'],['Ř','🍒','TŘEŠNĚ'],['S','🦉','SOVA'],
 ['Š','🐌','ŠNEK'],['T','👕','TRIČKO'],['Ť','🌧️','DÉŠŤ'],['U','👂','UCHO'],['Ú','👄','ÚSTA'],
 ['Ů','🏠','DŮM'],['V','🚂','VLAK'],['W','🥝','KIWI'],['X','🚕','TAXÍK'],['Y','🐟','RYBA'],
 ['Ý','🧀','SÝR'],['Z','🦷','ZUB'],['Ž','🐸','ŽÁBA']
]
const uniLetters=alphabet.map(x=>x[0])
const firstLetters='AMOTLESPIKUNRVDJBHYZC'
const letterOrder=[...firstLetters,...uniLetters.filter(c=>!firstLetters.includes(c))]
const wordLetters=word=>word.match(/CH|./gu)
function letterGrid(){
 hush()
 const done=notebook().alphabet||{}
 const cells=alphabet.map(([c],i)=>`<button onclick="study(2,'cases',${i})" ${readAttr(label(c))} aria-label="${c}" class="${done[c]?'hasStar':''}">${c}${done[c]?'<small>★</small>':''}</button>`)
 popup('Písmenka',`<div class="studyHead">${btn('subject(2)','‹ Čeština','Čeština')}<b>⭐ ${uniLetters.filter(c=>done[c]).length} / ${alphabet.length}</b>${btn("study(2,'cases')",'▶ Učit se','Zkusím to!','primary')}</div>
 <div class="allLetters">${cells.join('')}</div>`,true)
}
function makeLetter(q,h,index=-1){
 const done=notebook().alphabet||{}
 const c=alphabet[index]?.[0]||letterOrder.find(x=>!done[x])||nextExample('allLetters',letterOrder)
 const pool=h?uniLetters:[...firstLetters]
 // A child can open any letter. Beginners do not need to tell similar accents apart yet.
 const distinct=x=>x.normalize('NFD')[0]
 options(q,c,h?pool:pool.filter(x=>distinct(x)!==distinct(c)),h)
 q.show=true;q.msg='Poslechni si písmenko.'
 q.say=label(c)
 q.hint='Zkus to ještě jednou.'
 return q
}
function sayLetter(q,force=false){
 const [c,,word]=alphabet[uniLetters.indexOf(q.answer)]
 if(q.show)return say(label(c),'',force,word===c?'':word.toLowerCase())
 say('Hledej písmenko','',force,label(c))
}
function quizLetter(back=false){
 if(!active()||task().k!=='cases')return
 const q=task()
 delete q.preview
 q.show=back
 q.msg=back?'Poslechni si písmenko.':'Kde je písmenko?'
 paint();readTask()
}
function markLetter(q){
 const d=notebook()
 d.alphabet??={}
 d.alphabet[q.answer]=true
 save()
}
function letterView(q){
 const [c,g,word]=alphabet[uniLetters.indexOf(q.answer)],name=label(c)
 if(!q.show){
  const help=soundBtn('quizLetter(true)','↻ '+g,'Zopakovat kartičky','showAgain')
  return `<div class="recall">${help}${soundBtn('readTask(true)',icon('sound'),'Zopakovat zadání','repeatLetter')}</div>`+
   row(q.list.map((x,i)=>optionButton(q,i,x,label(x),'letterTile'+(x==='CH'?' doubleGlyph':''))),'letterChoices')
 }
 const highlighted=c==='Q'?'<mark>Q</mark> W E R':wordLetters(word).map(x=>x===c?'<mark>'+x+'</mark>':x).join('')
 const sample=word===c?name:word.toLowerCase()
 return `<div class="learnLetter">
  <button class="letterFront ${c==='CH'?'doubleGlyph':''}" onclick="say('${name}','',true)" aria-label="${c}" ${readAttr(name)}>${icon('sound')}${c}</button>
  <button class="letterWord" onclick="say('${sample}','',true)" aria-label="${word}" ${readAttr(sample)}><span>${g}</span><b>${highlighted}</b></button></div>
  ${btn('quizLetter()','▶ Zkusím to!','Zkusím to!','primary letterGo')}`
}
function makeCzech(q,h){
 const k=q.k
 const pool=czechWords.filter(w=>(h&&data.level===100||w.text.length<=scaled(h?8:5,4))&&(k!=='syllable'||w.s.length>1&&new Set(w.s).size>1))
 const {g,text,s}=['rhyme','opposite','story','sentence'].includes(k)?pool[0]:nextExample('picture'+k+h+'-'+data.level,pool),word=text.toLowerCase(),abc=uniLetters
 q.cue=bigCue(g,word)
 switch(k){

 case 'rhyme':case 'opposite':{
  const [g,x,a,...wrong]=nextExample(k,k==='rhyme'?rhymes:opposites)
  q.msg=k==='rhyme'?'Co se rýmuje?':'Najdi opak.'
  q.cue=bigCue(g,x)+focusLine(pic(x,x));q.say=q.msg+' '+x+'.'
  options(q,a,wrong);q.hint=x+' a '+a+'.';break}
 case 'clap':q.msg='Kolikrát tleskneš?';q.say=word+'. Vytleskej slabiky a spočítej je.';q.cue+=focusLine(pic(text,word));numeric(q,s.length,1,4);q.hint=s.join(', ')+'. Zkus to znovu.';break
 case 'syllable':q.msg='Spoj slabiky.';q.say='Slož ze slabik slovo '+word+'.';q.seq=s;scramble(q);break
 case 'last':case 'missingLetter':{
  const letters=wordLetters(text),end=k==='last',i=end?letters.length-1:h?rand(0,letters.length-1):0
  q.msg=end?'Jaké písmeno je na konci?':'Které písmenko chybí?'
  q.say=word+'. '+q.msg;q.cue+=focusLine(pic(letters.map((c,j)=>i===j?'_':c).join(''),word))
  options(q,letters[i],abc);q.hint=word+'. Hledej písmeno '+label(q.answer)+'.';break}
 case 'readPic':q.msg='Vyber správné slovo.';q.say=q.msg+' Co je na obrázku?';options(q,text,pool.map(x=>x.text));q.hint=word+'. Začni písmenem '+label(text[0])+'.';break
 case 'sentence':{
  const [g,x]=nextExample(k+h,sentences.filter(a=>h||a[1].split(' ').length<=3))
  q.msg='Slož větu podle poslechu.';q.say=q.msg+' '+x+'.';q.cue=bigCue(g,x);q.seq=x.split(' ');scramble(q);break}
 case 'story':{
  const [g,x,ask,a,...wrong]=nextExample(k,stories)
  q.msg='Poslechni si příběh.';q.say=x+' '+ask
  q.cue=`<div class="tale">${pic(g+' '+x,x)}<b>${pic(ask,ask)}</b></div>`
  options(q,a,wrong);q.hint=q.say;break}
 }
}


// Small constructive puzzles. Each board starts from a known valid solution.
const around=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1
function newPath(n){
 let route=[],start=rand(0,n*n-1)
 function walk(at){
  route.push(at)
  if(route.length===n*n)return true
  const next=mix(times(n*n,i=>i)).filter(i=>!route.includes(i)&&around(at,i,n))
  for(const i of next)if(walk(i))return true
  route.pop()
  return false
 }
 if(!walk(start))walk(0)
 return route
}
const flowTurn=m=>((m<<1)&15)|(m>>3)
const ports=[1,2,4,8] // north, east, south, west
function flow(q){
 const wet=new Set([0]),todo=[0],n=q.n
 while(todo.length){
  const i=todo.pop()
  for(let d=0;d<4;d++){
   const j=i+[-n,1,n,-1][d]
   if(j<0||j>=n*n||!around(i,j,n)||wet.has(j))continue
   if((q.board[i]&ports[d])&&(q.board[j]&ports[(d+2)%4])){wet.add(j);todo.push(j)}
  }
 }
 return wet
}
function flipLamp(q,i){
 q.board.forEach((v,j)=>{if(i===j||around(i,j,q.n))q.board[j]=!v})
 if(q.fix.has(i))q.fix.delete(i);else q.fix.add(i)
}
function makeLogic(q,h){
 const k=q.k,n=q.n=h&&data.level>=80?4:3,cells=times(n*n,i=>i)
 switch(k){
 case 'odd':{
  const [a,b]=mix([0,3,7,8,5]),w=pick(byTopic[b])
  q.msg='Který obrázek sem nepatří?';q.say='Jeden obrázek je z jiné skupiny. Najdeš ho?'
  q.list=mix([w,...mix(byTopic[a]).slice(0,scaled(h?5:3,2))])
  q.answer=w;q.hint='Ostatní obrázky patří do skupiny '+topics[a][0]+'.'
  break}
 case 'trail':{
  q.path=newPath(n);q.taken=[q.path[0]]
  q.msg='Posbírej všechny krystaly.'
  q.say='Vyjdi od hvězdy. Choď po sousedních políčkách, ne šikmo. Na každé smíš jen jednou. Šipkou se můžeš vrátit.'
  break}
 case 'sudoku':{
  q.icons=mix(['🍎','🍐','🍓','🍌','🍇','🥕','🍄']).slice(0,n)
  const rows=mix(times(n,i=>i)),cols=mix(rows)
  q.solution=cells.map(i=>q.icons[(rows[Math.floor(i/n)]+cols[i%n])%n])
  q.board=q.solution.slice()
  // Remove only values that can be restored by a single missing row or column entry in reverse.
  for(const i of mix(cells)){
   if(q.seq.length>=scaled(h?6:3))break
   const blanks=cells.filter(j=>!q.board[j])
   if(!blanks.some(j=>j%n===i%n)||!blanks.some(j=>Math.floor(i/n)===Math.floor(j/n))){
    q.seq.unshift(i);q.board[i]=null
   }
  }
  q.list=q.icons
  q.msg='Co patří do zlatého políčka?';q.say='V každém řádku i sloupci musí být každý obrázek právě jednou. Doplň zvýrazněné políčko.'
  break}
 case 'switches':{
  q.n=h&&data.level>=80?3:2;q.board=Array(q.n*q.n).fill(true);q.fix=new Set()
  const selected=mix(q.board.map((_,i)=>i)).slice(0,h&&data.level>=80?rand(2,scaled(4)):1)
  selected.forEach(i=>flipLamp(q,i));q.original=selected
  q.msg='Rozsviť všechny lampy.'
  q.say='Klepni na lampu. Přepne se i její soused nahoře, dole, vlevo a vpravo. Žárovka ti poradí.'
  break}
 case 'weight':{
  const items=mix(['🐶','🐱','🐰','🐻','🐸','🦉']).slice(0,n),heavy=rand(0,1)
  q.msg=heavy?'Kdo má nejtěžší batoh?':'Kdo má nejlehčí batoh?'
  q.list=mix(items);q.answer=heavy?items[0]:items.at(-1)
  const info=times(n-1,i=>[items[i],items[i+1]])
  const hints=h?mix(info):info
  q.cue=`<div class="weight">${hints.map(([a,b])=>`<div>${pic(a)} <b>›</b> ${pic(b)}</div>`).join('')}</div>`
  q.say='Vlevo je vždy těžší batoh. '+hints.map(([a,b])=>label(a)+' má těžší batoh než '+label(b)+'.').join(' ')+q.msg
  q.hint=heavy?'Hledej zvířátko, které je jen vlevo.':'Hledej zvířátko, které je jen vpravo.';break}
 case 'pipes':{
  q.n=h&&data.level>=80?3:2
  const m=q.n
  const path=[0,...mix([...Array(m-1).fill(1),...Array(m-1).fill(m)])]
  for(let i=1;i<path.length;i++)path[i]+=path[i-1]
  q.solution=times(m*m,()=>pick([3,5,6,9,10,12]))
  path.forEach((i,j)=>{
   q.solution[i]=(j===0?8:i-path[j-1]===1?8:1)|(j===path.length-1?2:path[j+1]-i===1?2:4)
  })
  q.path=path
  q.board=q.solution.map(x=>times(rand(0,3),()=>0).reduce(a=>flowTurn(a),x))
  q.board[0]=flowTurn(q.solution[0]);q.startBoard=q.board.slice()
  q.msg='Doveď vodu ke květině.'
  q.say='Voda přitéká zleva nahoře. Klepáním otáčej trubky. Vodu doveď vpravo dolů ke květině.'
  break}
 case 'detective':{
  const colors=['červená','modrá','žlutá','zelená'],icons=['●','▲','■','♥'],names=['kolečko','trojúhelník','čtverec','srdce']
  const col=rand(0,3),form=rand(0,3)
  q.msg='Najdi podle dvou stop.'
  q.say='Barva je '+colors[col]+'. Tvar je '+names[form]+'.';q.hint=q.say
  q.cue=focusLine(pic(['🔴','🔵','🟡','🟢'][col],colors[col])+' + '+pic(icons[form],names[form]))
  const others=mix(times(16,i=>i).filter(i=>i%4!==form&&Math.floor(i/4)!==col))
  q.answer=col*4+form
  q.list=mix([q.answer,col*4+(form+1)%4,(col+1)%4*4+form,...others.slice(0,scaled(h?5:1,0))])
  q.labels=q.list.map(x=>colors[x>>2]+' barva, '+names[x%4])
  q.display=q.list.map(x=>`<span class="shapeKey" style="color:${['#f24451','#3282ff','#ffdb27','#38c951'][x>>2]}">${icons[x%4]}</span>`);break}
 case 'towers':{
  q.n=h&&data.level>=80?3:2;q.from=-1;q.pegs=[times(q.n,i=>q.n-i),[],[]]
  q.msg='Přestěhuj věž doprava.'
  q.say='Vyber věž a pak místo, kam přemístíš horní kámen. Velký kámen nesmí ležet na menším. Celou věž přesuň k vlajce.'
  break}
 case 'turn':{
  const a=rand(0,3),step=pick([1,3]),len=h?3:2
  q.seq=times(len,i=>arrows[(a+i*step)%4])
  q.msg='Kam se šipka otočí?';q.cue=focusLine(q.seq.map(x=>pic(x)).join(' · ')+' · ?')
  q.list=arrows;q.answer=arrows[(a+len*step)%4]
  q.say='Šipka se pokaždé otočí o čtvrt kola '+(step===1?'doprava.':'doleva.')+' '+q.msg;q.hint=q.say;break}
 }
}
function renderBoard(q){
 const k=q.k,n=q.n,water=k==='pipes'?flow(q):null
 const cell=(i,mark,desc,cls='')=>soundBtn(`act(${i})`,mark,desc,`puzzleCell ${cls} ${i===q.highlight?'highlight':''}`)
 let html=`<div class="puzzleGrid ${k}" style="--cells:${n}">`
 if(k==='towers')return `<div class="towerRow">${q.pegs.map((arr,i)=>btn(`act(${i})`,`<em>${i===2?'🚩':' '}</em>${arr.map(x=>`<b style="width:${32*x}%" class="disc${x}">${x}</b>`).join('')}`,['Levá věž','Prostřední věž','Pravá věž'][i],'tower '+(q.from===i?'raised':''))).join('')}</div>`+puzzleTools(q)
 html+=times(n*n,i=>{
  if(k==='sudoku'){
   const v=q.board[i],here=q.seq[q.pos]===i
   return `<span class="puzzleCell ${here?'highlight':''}" ${readAttr(v?label(v):'prázdné políčko')}>${v||'?'}</span>`
  }
  if(k==='trail'){
   const t=q.taken.indexOf(i),at=i===q.taken.at(-1)
   return cell(i,at?'⭐':t<0?'💎':t+1,at?'Tady stojíš':t<0?'Krystal':'Už máš',at?'lit':t<0?'':'walked')
  }
  if(k==='switches')return cell(i,q.board[i]?'💡':'○',q.board[i]?'Svítí':'Nesvítí',q.board[i]?'lit':'')
  const mask=q.board[i],wet=water.has(i)&&!!(q.board[0]&8)
  const lines=ports.map((p,j)=>mask&p?`<path d="M25 25 L${['25 0','50 25','25 50','0 25'][j]}"/>`:'').join('')
  return cell(i,`<svg viewBox="0 0 50 50" fill="none" stroke="#382054" stroke-width="16" stroke-linecap="round">${lines}<g stroke="${wet?'#46e9ff':'#d6a5ff'}" stroke-width="9">${lines}</g></svg>`,wet?'Voda':'Otočit trubku')
 }).join('')+'</div>'
 if(k==='sudoku')return html+row(q.list.map((x,i)=>soundBtn(`act(${i})`,x,label(x),'choiceChip fruit')))
 return html+puzzleTools(q)
}
function puzzleTools(q){
 return row([toolBtn('resetPuzzle()','⟲','Začít hlavolam znovu'),...(q.k==='trail'?[toolBtn('undoTrail()','↶','Vrátit krok')]:[]),toolBtn('puzzleHint()','💡','Nápověda')])
}
function undoTrail(){
 if(!active()||task().k!=='trail'||task().taken.length<2)return
 task().taken.pop();task().highlight=-1;paint()
}
function resetPuzzle(){
 if(!active())return
 const q=task();q.highlight=-1
 if(q.k==='trail')q.taken=[q.path[0]]
 if(q.k==='towers'){q.pegs=[times(q.n,i=>q.n-i),[],[]];q.from=-1}
 if(q.k==='pipes')q.board=q.startBoard.slice()
 if(q.k==='switches'){q.board.fill(true);q.fix.clear();q.original.forEach(i=>flipLamp(q,i))}
 paint()
}
function towerMove(q){
 // The largest unsettled disc must move once the smaller discs are out of its way.
 function move(size,to){
  if(!size)return null
  const at=q.pegs.findIndex(p=>p.includes(size))
  if(at===to)return move(size-1,to)
  const smaller=move(size-1,3-at-to)
  return smaller||[at,to]
 }
 return move(q.n,2)
}
function puzzleHint(){
 if(!active())return
 const q=task()
 let msg='Klepni na označené políčko.'
 if(q.k==='towers'){
  const [a,b]=towerMove(q);q.from=a
  msg='Polož kámen na '+['levou','prostřední','pravou'][b]+' věž.'
 }else if(q.k==='switches')q.highlight=Array.from(q.fix)[0]
 else if(q.k==='pipes')q.highlight=q.path.find(i=>q.board[i]!==q.solution[i])
 else{
  const i=q.taken.findIndex((v,j)=>q.path[j]!==v)
  if(i>=0){q.taken.length=i;msg='Vrátíme se o kousek. Zkus zlaté políčko.'}
  q.highlight=q.path[q.taken.length]
 }
 paint();feedback(msg)
}
function boardPick(q,i){
 const k=q.k
 q.highlight=-1
 if(k==='towers'){
  if(q.from===i)q.from=-1
  else if(q.from<0){
   if(!q.pegs[i].length)return feedback('Vyber věž s kamenem.')
   q.from=i
  }else{
   const a=q.pegs[q.from],b=q.pegs[i]
   if(b.at(-1)<a.at(-1))return error('Na menší kámen velký nepoložíš.')
   b.push(a.pop());q.from=-1
  }
  paint();if(q.pegs[2].length===q.n)solved()
 }else if(k==='pipes'){
  q.board[i]=flowTurn(q.board[i]);paint()
  if((q.board[0]&8)&&(q.board.at(-1)&2)&&flow(q).has(q.board.length-1))solved()
 }else if(k==='trail'){
  if(i===q.taken.at(-2))return undoTrail()
  if(q.taken.includes(i)||!around(i,q.taken.at(-1),q.n))return feedback('Jdi o jedno políčko vedle.')
  q.taken.push(i);paint()
  if(q.taken.length===q.n*q.n)return solved()
  if(!times(q.n**2,j=>j).some(j=>!q.taken.includes(j)&&around(i,j,q.n)))feedback('Slepá ulička. Šipkou se vrať.')
 }else if(k==='sudoku'){
  const at=q.seq[q.pos]
  if(q.solution[at]!==q.list[i])return error('Podívej se, co ještě chybí v řádku nebo sloupci.')
  q.board[at]=q.list[i];q.pos++;paint()
  if(q.pos===q.seq.length)solved()
 }else{
  flipLamp(q,i);paint()
  if(q.board.every(Boolean))solved()
 }
}


const boardTypes=['towers','switches','pipes','sudoku','trail']
function renderExtra(q){
 if(q.k==='cases')return letterView(q)
 if(visualMath.includes(q.k))return visualView(q)
 if(q.k==='share')return shareView(q)
 if(boardTypes.includes(q.k))return renderBoard(q)
 if(['phrase','talk'].includes(q.k))return renderPhrase(q)
 if(['syllable','sentence'].includes(q.k))return q.cue+assembleView(q)
 if(q.k==='odd')return row(q.list.map((x,i)=>soundBtn(`act(${i})`,glyph(x),x.cs,'choiceChip fruit')))
 return q.cue+(q.counter?counterView(q):'')+row(q.list.map((x,i)=>optionButton(q,i,q.display?.[i]??(x==='<'?'&lt;':x),q.labels?.[i]||label(x),'choiceChip '+(q.k==='weight'?'fruit':''))))
}
function extraPick(q,i){
 if(boardTypes.includes(q.k))return boardPick(q,i)
 if(q.k==='share'){
  if(!q.stock)return feedback('Šipkou vezmi kousek zpět.')
  q.piles[i]++;q.stock--;q.taken.push(i);paint()
  if(q.stock)return say(label(q.piles[i]))
  if(q.piles.every(n=>n===q.goal))return solved()
  return error('Ještě nemají stejně. Šipkou vrať poslední kousek.')
 }
 if(q.show||!Number.isInteger(i)||i<0||i>=q.list.length||q.taken.includes(i))return
 if(q.k==='cases'&&q.list[i]!==q.answer){error(q.hint);quizLetter(true);return}
 const x=q.list[i]
 if(['syllable','sentence','phrase'].includes(q.k)){
  if(x!==q.seq[q.pos]){
   error('Zkus to podle nápovědy.');paint()
   if(q.k==='phrase')say('Teď vyber',q.seq[q.pos])
   else feedback('Hledej '+q.seq[q.pos]+'.')
   return
  }
  q.taken.push(i);q.pos++;paint()
  if(q.pos===q.seq.length)return solved()
  if(q.k==='phrase')say('',x);else say(x.toLowerCase())
  return
 }
 if(x!==q.answer){
  if(q.k==='talk'){error('Vzpomeň si na odpověď.');paint();say(q.line[4],q.line[3])}
  else error(q.hint)
  return
 }
 solved()
}

// Psaní – independent, untimed practice in the school dialog.
const writing=(()=>{
 // The order of paths is the order in which the child lifts the pencil.
 // Coordinates share a top line at 54 and a baseline at 190.
 const digits=[...'0123456789']
 const paths={
  0:['M100 54C36 54 36 190 100 190S164 54 100 54'],
  1:['M65 91L111 54V190'],
  2:['M53 88C60 41 142 42 143 88Q143 112 112 138L52 190H150'],
  3:['M54 76C78 38 145 52 140 87Q138 117 96 118C168 115 157 190 99 190Q66 190 51 165'],
  4:['M115 54L45 150H158','M130 105V190'],
  5:['M144 54H65L58 115C105 90 148 111 146 150C143 195 80 204 51 166'],
  6:['M134 54Q51 91 55 151C59 205 146 203 146 149C146 94 55 97 55 151'],
  7:['M48 54H153L82 190','M79 119H144'],
  8:['M100 119C43 93 60 54 100 54C140 54 157 93 100 119C33 150 54 190 100 190C146 190 167 150 100 119'],
  9:['M145 94C145 41 55 40 55 94C55 149 143 149 145 94Q149 153 68 190'],
  A:['M100 54L43 190','M100 54L157 190','M63 143H137'],
  B:['M55 54V190','M55 54H101C156 54 156 119 101 119H55','M55 119H106C162 119 162 190 106 190H55'],
  C:['M151 76C110 28 44 61 46 122C44 184 110 214 151 168'],
  CH:['M83 69C49 28 20 73 20 122S49 216 83 175','M114 54V190','M180 54V190','M114 122H180'],
  D:['M54 54V190','M54 54H86C170 54 170 190 86 190H54'],
  E:['M56 54V190','M56 54H146','M56 120H131','M56 190H146'],
  F:['M56 54V190','M56 54H146','M56 120H131'],
  G:['M150 76C111 28 44 61 46 122C44 184 110 214 153 168V128H109'],
  H:['M49 54V190','M151 54V190','M49 122H151'],
  I:['M100 54V190'],
  J:['M140 54V148C140 205 57 202 57 151'],
  K:['M52 54V190','M147 54L52 140','M90 106L154 190'],
  L:['M56 54V190H148'],
  M:['M36 190V54L100 149L164 54V190'],
  N:['M48 190V54L152 190V54'],
  O:['M100 54C24 54 24 190 100 190S176 54 100 54'],
  P:['M55 54V190','M55 54H103C163 54 163 129 103 129H55'],
  Q:['M100 54C24 54 24 190 100 190S176 54 100 54','M115 150L162 197'],
  R:['M55 54V190','M55 54H103C163 54 163 129 103 129H55','M102 129L153 190'],
  S:['M145 75C120 37 51 54 57 89C64 129 147 111 145 154C143 196 77 203 51 168'],
  T:['M41 54H159','M100 54V190'],
  U:['M47 54V139C47 207 153 207 153 139V54'],
  V:['M41 54L100 190L159 54'],
  W:['M24 54L62 190L100 86L138 190L176 54'],
  X:['M48 54L152 190','M152 54L48 190'],
  Y:['M43 54L100 124L157 54','M100 124V190'],
  Z:['M48 54H152L48 190H152']
 }
 const accents={'\u0301':'M87 31L115 12','\u030C':'M78 12L100 32L122 12','\u030A':'M100 10C83 10 83 34 100 34S117 10 100 10'}
 function strokes(c){
  if(paths[c])return paths[c]
  const [base,accent]=c.normalize('NFD')
  return [...paths[base],accents[accent]]
 }

 const group=letters=>letters?uniLetters:digits
 const earned=chars=>chars.filter(c=>notebook().writing?.[c]).length
 const back=fn=>`<button class="penBack" onclick="${fn}" aria-label="Zpět" ${readAttr('Zpět do školy')}>‹</button>`
 const mark=()=>`<span class="penMedal">${icon('star')}</span>`
 let returnTo='school()',current
 function entry(mode){
  const chars=mode===undefined?[...digits,...uniLetters]:group(mode)
  const title=mode===undefined?'Psaní':mode?'Psaní písmen':'Psaní číslic'
  return `<button class="penEntry" onclick="writing.menu(${mode||0},'${mode===undefined?'school()':`subject(${mode?2:1})`}')" ${readAttr('psát')}>
   ${icon('edit')} ${title} <small>${icon('star')} ${earned(chars)} / ${chars.length}</small></button>`
 }
 function menu(letters=0,from){
  hush()
  current=null
  if(from)returnTo=from
  const chars=group(letters),done=notebook().writing||{}
  const tabs=['Číslice','Písmena'].map((name,i)=>`<button onclick="writing.menu(${i})" aria-pressed="${letters===i}" ${readAttr(i?'Hledej písmenko':'čísla')}><b>${i?'ABC':'123'}</b> ${name}</button>`)
  const keys=chars.map(c=>`<button onclick="writing.start('${c}')" ${readAttr(label(c))} aria-label="${c}" class="${done[c]?'hasStar':''}">${c}${done[c]?mark():''}</button>`)
  popup('Psaní',`${back(returnTo)}<div class="penTabs">${tabs.join('')}</div>
   <div class="allLetters penKeys ${letters?'':'penNumbers'}">${keys.join('')}</div>
   <div class="penScore">${icon('star')} ${earned(chars)} / ${chars.length}</div>`,true)
  box.classList.add('penMenu')
 }
 function start(c){
  hush()
  const letters=+uniLetters.includes(c),lines=strokes(c)
  const paths=lines.map(d=>`<path class="penGuide" d="${d}"/>`)
  const arrow='<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16H27M16 5L27 16L16 27" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  popup('Psaní',`${back(`writing.menu(${letters})`)}
   <div class="penHeader">
    <button class="penVoice" onclick="say(label('${c}'),'',true)" aria-label="Poslechnout ${c}" ${readAttr(label(c))}>${icon('sound')} ${c}</button>
    <div class="penSteps">${lines.map(()=>'<i></i>').join('')}</div>
   </div>
   <div class="penBoard">
    <svg class="penPaper" viewBox="0 0 200 220" role="img" aria-label="Obtáhni ${c}" fill="none" stroke-linejoin="round" stroke-linecap="round">
     <path stroke="#bce7e7" opacity=".21" stroke-width=".8" d="M-500 54H700M-500 190H700"/>
     <path stroke="#bce7e7" opacity=".18" stroke-width=".7" stroke-dasharray="3 4" d="M-500 122H700"/>
     ${paths.join('')}
     <path class="penLane"/><path class="penDashes"/><path class="penInk"/>
     <g class="penGoal"><path stroke="#7b471e" stroke-width="1" fill="#ffe565" d="M0 -10L3 -3L10 -3L5 2L6 10L0 6L-6 10L-5 2L-10 -3L-3 -3Z"/></g>
     <g class="penTip"><circle r="10.5" fill="#ffda54" stroke="#573537" stroke-width="1.2"/><path d="M-2 -4L2 0L-2 4" stroke="#49215a" stroke-width="3"/></g>
     <g class="penShow" visibility="hidden"><circle r="6" fill="#fffdf3" stroke="#ffac28" stroke-width="2"/></g>
    </svg>
    <div class="penWin" hidden>${icon('star')}<strong>Paráda!</strong></div>
   </div>
   <div class="penTools">
    <button class="penAgain" onclick="writing.start('${c}')" aria-label="Začít znovu" ${readAttr('Zopakovat')}>↻</button>
    <button class="penPlay" onclick="writing.demo()" aria-label="Ukázat tah" ${readAttr('Nápověda')}>${icon('play')} <span>Ukázat</span></button>
    <button class="penNext" onclick="writing.next()" aria-label="Další znak" ${readAttr('Další lekce')} disabled><span>Další</span>${arrow}</button>
   </div>`,true)
  box.classList.add('penRoom')
  const svg=box.querySelector('.penPaper')
  current={c,letters,svg,lines:[...svg.querySelectorAll('.penGuide')],step:0,pointer:null}
  // Fit narrow shapes to a portrait phone without cropping wide ones such as CH.
  const bounds=current.lines.map(line=>line.getBBox())
  const half=Math.max(77,...bounds.map(r=>Math.max(100-r.x,r.x+r.width-100)+14))
  svg.setAttribute('viewBox',`${100-half} 0 ${half*2} 220`)
  const q=current
  svg.onpointerdown=e=>begin(q,e)
  svg.onpointermove=e=>move(q,e)
  svg.onpointerup=e=>{move(q,e);release(q,e)}
  svg.onpointercancel=svg.onlostpointercapture=e=>release(q,e)
  svg.oncontextmenu=e=>e.preventDefault()
  // A browser can discard a click immediately after a swipe. Accept a short
  // direct tap as well, but never a drag that began on the drawing surface.
  const advance=box.querySelector('.penNext')
  let tap
  advance.onpointerdown=e=>{
   tap=e.pointerType==='touch'&&q.done?e:null
  }
  advance.onpointercancel=()=>{tap=null}
  advance.onpointerup=e=>{
   if(tap?.pointerId!==e.pointerId||e.timeStamp-tap.timeStamp>350||
      Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>12)return
   tap=null
   advance.onclick=null
   next()
  }
  prepare(q)
  say(label(c),'',false,'Najdi cestu ke hvězdě.')
 }
 function next(){
  const q=current
  if(!q||!q.done)return
  const chars=group(q.letters)
  const ordered=chars.slice(chars.indexOf(q.c)+1).concat(chars.slice(0,chars.indexOf(q.c)))
  const todo=ordered.find(c=>!notebook().writing[c])
  if(todo)start(todo)
  else menu(q.letters)
 }

 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const at=(el,p,angle=0)=>el.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle})`)
 function prepare(q){
  const line=q.lines[q.step],d=line.getAttribute('d')
  q.length=Math.ceil(line.getTotalLength())
  q.route=Array.from({length:q.length+1},(_,i)=>line.getPointAtLength(i))
  q.pos=0
  q.pointer=null
  q.tip=q.svg.querySelector('.penTip')
  q.goal=q.svg.querySelector('.penGoal')
  q.ink=q.svg.querySelector('.penInk')
  q.dot=q.svg.querySelector('.penShow')
  for(const path of q.svg.querySelectorAll('.penLane,.penDashes,.penInk'))path.setAttribute('d',d)
  at(q.goal,q.route[q.length])
  box.querySelectorAll('.penSteps i').forEach((el,i)=>el.className=i<q.step?'passed':i===q.step?'active':'')
  render(q)
  if(!reduced.matches)demo()
 }
 function render(q){
  const p=q.route[q.pos],ahead=q.route[Math.min(q.length,q.pos+10)]
  at(q.tip,p,Math.atan2(ahead.y-p.y,ahead.x-p.x)*180/Math.PI)
  q.goal.setAttribute('visibility',dist(p,q.route[q.length])>18?'visible':'hidden')
  q.ink.setAttribute('stroke-dasharray',`${q.pos} ${q.length+1}`)
  q.ink.setAttribute('visibility',q.pos?'visible':'hidden')
 }
 function stopDemo(q){
  cancelAnimationFrame(q.frame)
  q.dot.setAttribute('visibility','hidden')
 }
 function demo(){
  const q=current
  if(!q||q.done||q.pointer!==null)return
  stopDemo(q)
  const from=q.pos,start=performance.now()+240,duration=Math.max(850,(q.length-from)*8)
  function tick(now){
   if(current!==q||!box.open||!q.svg.isConnected)return
   const t=(now-start)/duration
   if(t>=1)return stopDemo(q)
   if(t>=0){
    q.dot.setAttribute('visibility','visible')
    at(q.dot,q.route[Math.round(from+(q.length-from)*t)])
   }
   q.frame=requestAnimationFrame(tick)
  }
  q.frame=requestAnimationFrame(tick)
 }
 function complete(q){
  q.lines[q.step++].classList.add('finished')
  q.pointer=null
  if(q.step<q.lines.length){
   soundFX('gem')
   return prepare(q)
  }
  q.done=true
  q.svg.classList.add('written')
  box.querySelectorAll('.penSteps i').forEach(el=>el.className='passed')
  box.querySelector('.penWin').hidden=false
  box.querySelector('.penNext').disabled=false
  box.querySelector('.penPlay').disabled=true
  const d=notebook()
  d.writing??={}
  d.writing[q.c]=true
  save()
  soundFX('gem')
  say('Paráda!')
 }
 function point(q,e){
  const p=q.svg.createSVGPoint()
  p.x=e.clientX
  p.y=e.clientY
  return p.matrixTransform(q.svg.getScreenCTM().inverse())
 }
 function begin(q,e){
  if(q!==current||q.done||q.pointer!==null||e.button!==0||!box.open)return
  e.preventDefault()
  const p=point(q,e)
  if(dist(p,q.route[q.pos])>(q.length<100?11:16)){
   demo()
   return
  }
  stopDemo(q)
  q.pointer=e.pointerId
  q.last=p
  // Capture an active touch even when the fingertip moves beyond the board.
  if(e.isTrusted)q.svg.setPointerCapture(e.pointerId)
 }
 function release(q,e){
  if(q.pointer===e.pointerId)q.pointer=null
 }
 function move(q,e){
  if(current!==q||q.done||q.pointer!==e.pointerId||!box.open)return
  e.preventDefault()
  const end=point(q,e),p=q.last,travel=dist(end,p)
  if(travel<.35)return
  // Follow each segment in short steps. A distant crossing or the other
  // side of a loop can never become the next target by proximity alone.
  const steps=Math.ceil(travel/2)
  for(let n=1;n<=steps;n++){
   const here={x:p.x+(end.x-p.x)*n/steps,y:p.y+(end.y-p.y)*n/steps}
   let best=q.pos,delta=dist(here,q.route[best])
   for(let i=q.pos+1;i<=Math.min(q.length,q.pos+22);i++){
    const d=dist(here,q.route[i])
    if(d<delta){best=i;delta=d}
   }
   if(delta>(q.length<100?11:15)){
    release(q,e)
    render(q)
    return
   }
   q.pos=best
   if(q.pos>=q.length-Math.min(7,q.length*.12)&&dist(here,q.route[q.length])<12)return complete(q)
  }
  q.last=end
  render(q)
 }
 return {menu,entry,start,next,demo}
})()
