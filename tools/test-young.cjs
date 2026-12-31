'use strict'
// No purchases or real player data. Run with node tools/test-young.cjs.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const app=['art.js','lexicon.js','letter-audio.js','school.js','game.js'].map(x=>fs.readFileSync(path.resolve(__dirname,'..',x),'utf8')).join('\n')
function device(navigator,coarse){
 let saved=JSON.stringify({pace:.84,sound:false}),timer
 const nodes={},handlers={},node=()=>({classList:{add(){},remove(){}},querySelectorAll:()=>[],getContext(){return {}},append(){},insertAdjacentHTML(){},close(){this.open=false},showModal(){this.open=true}})
 const document={body:node(),getElementById:s=>nodes[s]??=node(),querySelector:s=>nodes[s.slice(1)]??=node(),
  addEventListener:(name,f)=>(handlers[name]??=[]).push(f)}
 const context=vm.createContext({document,window:{navigator},performance,matchMedia:q=>({matches:coarse&&q.includes('coarse')}),assert,
  localStorage:{getItem:()=>saved,setItem:(k,v)=>{saved=v}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  clearTimeout(){},setTimeout(fn){timer=fn},flush(){timer()},console,
  touch(move,x){
   const ring={getBoundingClientRect:()=>({left:0,width:1000})}
   const target={closest:s=>s==='[data-move]'&&move?{dataset:{move}}:s==='#ring'&&!move?ring:null}
   for(const name of ['pointerdown','pointerup'])for(const fn of handlers[name])fn({button:0,pointerId:11,pointerType:'touch',clientX:x,clientY:100,preventDefault(){},target})
  }})
 vm.runInContext(app,context)
 return script=>vm.runInContext(script,context)
}
function learning(){
 assert.equal(speechRate('en'),.84);assert.equal(speechRate('cs'),.84)
 setSpeed('en','.9');assert.equal(speechRate('en'),.9);assert.equal(speechRate('cs'),.84)
 let heard=[]
 say=(...args)=>{heard=args}
 for(const level of levels){
  setLevel(level)
  for(const hard of [0,1]){
   data.hard=hard
   for(let n=0;n<17;n++)for(let v=0;v<24;v++){
    data.visit[n]=v
    const list=pathFor(n)
    assert.equal(list.indexOf('duel'),5)
    assert(list.at(-1)!=='duel')
    assert.equal(list.length,new Set(list).size)
    assert(list.every(k=>titles[k]))
   }
   for(const k in titles){
    for(let i=0;i<20;i++){
     const q=make(k,i%17,hard)
     run={n:0,i:0,tasks:[q],step:0,start:0,total:0,help:0,miss:0}
     if(['talk','phrase'].includes(k))q.show=false
     paint()
     if(needsCheck(q)){
      assert(!game.innerHTML.includes('onclick="act('),k)
      assert(game.innerHTML.includes('id="acceptAnswer"'),k)
     }
     assert(!game.innerHTML.includes('undefined'),k)
    }
   }
   for(const op of ['plus','minus'])for(let i=0;i<40;i++){
    map();study(1,'math',-1,op)
    const q=task()
    assert.equal(q.sub,op==='minus')
    assert.equal(q.answer,q.sub?q.a-q.b:q.a+q.b)
    assert(Math.max(q.answer,q.a,q.b)<=scaled(hard?20:10))
    if(q.counter){
     for(let j=0;j<q.b;j++)countTap()
     assert.equal(q.counter.moved.length,q.b)
     for(let j=0;j<q.answer;j++)countTap()
     assert.equal(q.counter.counted.length,q.answer)
     if(q.sub){countTap(q.counter.moved[0]);assert.equal(q.counter.moved.length,q.b-1)}
     resetCount();assert.equal(q.counter.moved.length,0)
    }
    if(!hard){
     const idx=q.list.indexOf(q.answer)
     const el={dataset:{say:label(q.answer)}}
     previewAnswer(idx,el);previewAnswer(idx,el);assert(!run.locked)
     assert.equal(run.miss,0)
     acceptAnswer();assert(run.locked)
    }else act(q.list.indexOf(q.answer))
    flush();assert(box.innerHTML.includes("'"+op+"'"))
   }
  }
 }
 map();data.hard=0;data.level=100
 notebook().bags={talk:[chats.findIndex(c=>c[0]==='💛')]}
 study(0,'talk');phraseNext();phraseNext()
 const q=task()
 assert.equal(q.line[0],'💛');assert(game.innerHTML.includes('🟡'))
 function preview(i){
  const button=game.innerHTML.split('<button ').find(b=>b.includes('previewAnswer('+i+',this)'))
  assert(button)
  const [,say,en]=button.match(/data-say="([^"]*)" data-en="([^"]*)"/)
  previewAnswer(i,{dataset:{say,en}})
  assert.equal(heard[0],q.cards[i][4]);assert.equal(heard[1],q.cards[i][3])
 }
 const wrong=q.list.findIndex(x=>x!==q.answer)
 preview(wrong);assert.equal(run.miss,0);assert(!run.locked)
 preview(q.list.indexOf(q.answer));assert(!run.locked)
 acceptAnswer();assert(run.locked);assert.equal(run.miss,0)
 console.log('PASS 4 sizes, 3264 routes, 640 additions/subtractions, preview then confirm, yellow heart')
}
function battle(){
 assert(touchControls())
 start(0,true);beginFight()
 let q=task()
 assert.equal(game.innerHTML.split('data-move=').length-1,3)
 touch(null,420);assert.equal(q.aim,420)
 touch(null,800);assert(q.chase>0)
 for(let t=0;t<100;t++)stepFight(q,1/90)
 assert(q.foe.life<q.foe.max)
 pauseGame();changePad('full');closeBox()
 assert.equal(game.innerHTML.split('data-move=').length-1,7)
 pauseGame();changePad('auto');closeBox();assert(q.simple)
 q.foe.x=800;q.me.x=200;q.foe.dir=-1;q.plan='roam';q.timer=10
 launch(q,q.foe,'shot',1,295,26,'#fff')
 for(let j=0;j<130&&!nearAttack(q);j++)stepFight(q,1/90)
 assert(nearAttack(q))
 const s=q.bolts[0],x=s.x
 stepFight(q,1/90);assert(x-s.x<s.v/-90)
 touch('shield');for(let j=0;j<100;j++)stepFight(q,1/90)
 assert(s.ally);assert.equal(q.me.life,q.me.max)
 q.me.shield=0;q.me.life=q.me.max-2;q.used=false
 stepFight(q,1/90);assert(q.used);assert.equal(q.me.life,q.me.max)
 q.bolts=[];q.me.x=400;q.foe.x=600
 launch(q,q.foe,'wave',1,270,34,'#fff')
 stepFight(q,1/90);assert(q.me.vy>0)
 map()
 for(const d of [0,1,2])for(let n=0;n<17;n++){
  data.difficulty=d
  start(n,true);beginFight();q=task()
  assert.equal(game.innerHTML.split('data-move=').length-1,d?4:3)
  for(let i=0;i<4500&&q.phase==='live';i++){
   if(i%30===0)touch(nearAttack(q)?'shield':!q.spellCD?'spell':'hit')
   stepFight(q,1/90)
  }
  assert.notEqual(q.phase,'live')
  if(!d)assert.equal(q.phase,'won')
  map()
 }
 start(0);run.step=5;beginFight();assert(task().simple)
 console.log('PASS campaign, 51 one-finger battles, tap to run/hit, shield, wave, item, switching layouts')
}
function mathGames(){
 let heard
 say=(...args)=>{heard=args}
 subject(1)
 for(const k of visualMath)assert(box.innerHTML.includes("study(1,'"+k+"'"))
 assert.equal(courseList(1).length,19)
 assert.equal(mathLevel('minus',0),40);assert.equal(mathLevel('plus',1),60)
 toggleMath()
 let count=0,sawZero=false
 for(const h of [0,1])for(const level of levels){
  data.hard=h;setLevel(level)
  for(const k of visualMath)for(const mode of k==='hamster'?['minus']:['plus','minus']){
   for(let j=0;j<90;j++){
    const q=make(k,1,h,mode)
    assert.equal(q.sub,mode==='minus')
    assert.equal(q.mathLevel,level)
    assert.equal(q.answer,q.sub?q.a-q.b:q.a+q.b)
    assert.equal(q.list.filter(v=>v===q.answer).length,1)
    assert(q.list.length>=2&&q.list.every(v=>v>=0&&v<=q.limit))
    assert(q.b>0&&q.a>0&&q.answer>=0&&q.a<=q.limit)
    if(!q.answer)sawZero=true
    run={tasks:[q],step:0,start:0,total:0,help:0,miss:0}
    function check(){
     const html=labView(q),n=shownValue(q)
     assert(!html.includes('undefined')&&!html.includes('NaN'))
     if(k==='fingers')assert.equal(html.split('openDigit').length-1,n)
     if(k==='hamster')assert.equal(html.split('treeApple').length-1,n)
     if(k==='frogLine'){
      assert(html.match(/class="lily here [^>]*"><span[^>]*>(\d+)</)?.[1]===String(n))
      assert(html.includes('>'+q.answer+'</span>'))
      assert(html.includes(q.sub?'←':'→'))
     }
    }
    check()
    for(let i=0;i<q.b;i++){
     if(k==='hamster'){visualStep(i);visualStep(i)}else visualStep()
     assert.equal(q.pos,i+1);assert.equal(heard[0],label(shownValue(q)));check()
    }
    visualStep();assert.equal(shownValue(q),q.answer);assert.equal(q.pos,q.b)
    if(k==='hamster'){
     for(let i=q.b;i<q.a;i++){visualStep(i);assert.equal(heard[0],label(i-q.b+1))}
     assert.equal(q.counted.length,q.answer)
    }
    resetVisual();assert.equal(q.pos,0);assert.equal(run.miss,0);check();count++
   }
  }
 }
 assert(sawZero)
 map();toggleMath();data.hard=0
 function complete(miss=false){
  const q=task(),right=q.list.indexOf(q.answer),wrong=q.list.findIndex(x=>x!==q.answer)
  const listen=i=>previewAnswer(i,{dataset:{say:label(q.list[i])}})
  listen(wrong);assert(!q.wrong)
  if(miss){acceptAnswer();assert(q.wrong);assert(!run.locked)}
  listen(right);acceptAnswer();assert(run.locked)
  const before=JSON.stringify(data.mathProgress)
  recordMath(q);assert.equal(JSON.stringify(data.mathProgress),before)
  flush()
 }
 function round(miss=false){
  study(1,'fingers',-1,'minus')
  visualStep();resetVisual()
  complete(miss)
 }
 round();round()
 assert.equal(mathLevel('minus'),40)
 study(1,'hamster')
 run.tasks.push(make('frogLine',1,0,'minus'))
 assert.equal(run.tasks[1].mathLevel,40)
 complete()
 assert.equal(task().mathLevel,60);assert(task().sub);assert.equal(task().k,'frogLine')
 assert.equal(mathLevel('plus'),40);assert.equal(mathLevel('other'),40)
 assert.equal(mathLevel('minus',1),60)
 assert.equal(make('story',0,0).mathBand,undefined)
 complete(true);round();round(true);assert.equal(mathLevel('minus'),40)
 setLevel(60)
 for(let j=0;j<7;j++)round()
 assert.equal(mathLevel('minus'),60)
 toggleMath();setLevel(100);round(true);round(true)
 assert.equal(mathLevel('minus'),100)
 toggleMath();assert.equal(mathLevel('minus'),60)
 setLevel(40);assert.equal(mathLevel('minus'),40)
 assert.equal(JSON.parse(localStorage.getItem(key)).mathProgress['0-minus'].level,40)
 console.log('PASS',count,'visual problems, speech on every step, resets, independent bands, queued tasks, persistence and manual ceiling')
}
device({},false)('('+mathGames.toString()+')()')
function alphabetLesson(){
 let heard
 say=(...args)=>{heard=args}
 assert.equal(alphabet.length,42)
 assert.equal(new Set(uniLetters).size,42)
 assert.equal(new Set(letterOrder).size,42)
 assert.equal(wordLetters('UCHO').join('-'),'U-CH-O')
 for(const [key,base64] of Object.entries(letterClips)){
  assert(base64.startsWith('UklGR'),key)
  assert(uniLetters.some(c=>clipKey('cs',label(c))===key))
 }
 for(const hard of [0,1]){
  data.hard=hard
  notebook().alphabet={}
  letterGrid()
  assert.equal((box.innerHTML.match(/study\(2,'cases',/g)||[]).length,42)
  for(const [i,[c,g,word]] of alphabet.entries()){
   study(2,'cases',i)
   const q=task()
   assert.equal(q.answer,c);assert(q.show);assert(!needsCheck(q))
   assert(game.innerHTML.includes('<mark>'+c+'</mark>'))
   assert(game.innerHTML.includes(g))
   assert.equal(heard[0],label(c))
   assert.equal(heard[3],c==='Q'?'':word.toLowerCase())
   quizLetter()
   assert.equal(heard[3],label(c));assert(!q.show)
   assert(q.list.every(x=>uniLetters.includes(x)))
   assert.equal(new Set(q.list).size,q.list.length)
   const idx=q.list.indexOf(c),other=q.list.findIndex(x=>x!==c)
   function choose(j){
    if(hard)return act(j)
    previewAnswer(j,{dataset:{say:label(q.list[j])}})
    assert.equal(heard[0],label(q.list[j]))
    assert(!run.locked);acceptAnswer()
   }
   choose(other)
   assert(q.show&&q.wrong&&!run.locked);assert(!notebook().alphabet[c])
   quizLetter()
   if(!hard){
    previewAnswer(other,{dataset:{say:label(q.list[other])}})
    assert.equal(run.miss,1);quizLetter(true);quizLetter()
    assert.equal(q.preview,undefined)
   }
   choose(idx)
   assert(run.locked);flush()
   assert(notebook().alphabet[c]);assert(box.innerHTML.includes('Další písmenko'))
  }
  assert.equal(Object.keys(JSON.parse(localStorage.getItem(key)).study.alphabet).length,42)
 }
 notebook().alphabet={}
 for(const c of letterOrder){
  study(2,'cases');assert.equal(task().answer,c);quizLetter();act(task().list.indexOf(c));flush()
 }
 console.log('PASS 42 capital letters, word examples, CH, retry, both ages, 42-star progression')
}
device({},false)('('+alphabetLesson.toString()+')()')
const desktop=device({},false)
assert.equal(desktop('touchControls()'),false)
desktop('('+learning.toString()+')()')
for(const [nav,coarse] of [[{userAgent:'iPhone'},false],[{platform:'MacIntel',maxTouchPoints:5},false],[{},true]]){
 device(nav,coarse)('('+battle.toString()+')()')
}
