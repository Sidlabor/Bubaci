'use strict'
// No purchases or real player data. Run with node tools/test-young.cjs.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const app=['art.js','lexicon.js','school.js','game.js'].map(x=>fs.readFileSync(path.resolve(__dirname,'..',x),'utf8')).join('\n')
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
const desktop=device({},false)
assert.equal(desktop('touchControls()'),false)
desktop('('+learning.toString()+')()')
for(const [nav,coarse] of [[{userAgent:'iPhone'},false],[{platform:'MacIntel',maxTouchPoints:5},false],[{},true]]){
 device(nav,coarse)('('+battle.toString()+')()')
}
