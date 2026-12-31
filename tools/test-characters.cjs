'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const app=['art.js','lexicon.js','school.js','game.js'].map(x=>fs.readFileSync(path.resolve(__dirname,'..',x),'utf8')).join('\n')
let saved=JSON.stringify({wins:[{score:950,time:30,acc:100}],pet:0,practice:1,difficulty:2,sound:false})
function openGame(){
 const nodes={},handlers={},timers=[]
 const node=()=>({classList:{add(){},remove(){}},querySelectorAll:()=>[],getContext(){return {}},append(){},innerHTML:'',close(){this.open=false},showModal(){this.open=true}})
 const document={body:node(),getElementById:s=>nodes[s]??=node(),querySelector:s=>nodes[s.slice(1)]??=node(),
  addEventListener:(name,f)=>(handlers[name]??=[]).push(f)}
 const ctx=vm.createContext({document,window:{},performance,matchMedia:()=>({matches:false}),assert,
  localStorage:{getItem:()=>saved,setItem:(k,value)=>{saved=value}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  clearTimeout(id){if(id)timers[id-1]=null},setTimeout(fn){return timers.push(fn)},flush(){timers.splice(0).forEach(f=>f?.())},
  tap(move){
   const target={closest:sel=>sel==='[data-move]'?{dataset:{move}}:null}
   for(const name of ['pointerdown','pointerup'])for(const fn of handlers[name])fn({button:0,pointerId:7,pointerType:'touch',preventDefault(){},target})
  }})
 vm.runInContext(app,ctx)
 return code=>vm.runInContext(code,ctx)
}
let game=openGame()
game(`
 settings()
 assert(box.innerHTML.includes('Změnit postavu')&&box.innerHTML.includes('Trénink jedním prstem'))
 chooseCharacter('settings')
 assert(!box.innerHTML.includes('luminous'))
 assert(box.innerHTML.includes('selectPet(0,false,false)'))
 selectPet(11,true);selectPet(11);assert.equal(data.pet,0)
 buyLegend(11)
 assert.equal(balance(),175)
 selectPet(-1);chooseCharacter('settings')
 assert(box.innerHTML.includes('selectPet(11,true,false)'))
 assert(!box.innerHTML.includes('selectPet(11,false,false)'))
 selectPet(11,true)
 assert.equal(balance(),175)
`)
game=openGame()
game(`
 assert.equal(data.pet,11);assert(data.rare);assert.equal(data.difficulty,2)
 assert(game.innerHTML.includes('luminous'));assert.equal(newDuel(1).elem,elementOf(11))
 chooseCharacter('arena');selectPet(0,false,true)
 assert(box.open&&box.innerHTML.includes('Kouzelná aréna')&&!data.rare)
 selectPet(-1);customize();draft.g=1;draft.c=4;saveHero()
 selectPet(11,true);selectPet(-1);assert.equal(petName(),'Hrdinka');assert.equal(data.h.c,4)
 data.wins=order.map(()=>({score:1000,acc:100,time:30}));data.legends=[...order]
 chooseCharacter()
 assert.equal(box.innerHTML.split('class="rosterCard').length-1,35)
 assert.equal(box.innerHTML.split('aria-pressed="true"').length-1,1)
 const original=balance()
 for(const i of [-1,...order])for(const rare of (i<0?[false]:[true,false])){
  selectPet(i,rare);assert.equal(data.pet,i);assert.equal(data.rare,rare)
  const before=JSON.stringify(data)
  for(const wait of [0,15]){
   startTouchLesson()
   const q=task()
   const advance=sec=>{for(let n=0;n<sec*90&&q.phase==='live';n++)stepFight(q,1/90)}
   assert(q.lesson&&q.d===0&&data.difficulty===2)
   assert.equal(game.innerHTML.split('data-move=').length-1,3)
   assert.notEqual(i,run.i)
   tap('spell');tap('item');advance(wait);assert.equal(lessonTarget(q),'hit')
   tap('hit');advance(1.7);assert.equal(lessonTarget(q),'spell')
   pauseGame();closeBox();advance(wait)
   tap('spell');advance(1.55);assert.equal(lessonTarget(q),'shield')
   advance(wait);assert.equal(q.me.life,q.me.max)
   tap('shield');advance(5);assert.equal(q.phase,'won')
   endFight(q);flush();assert(!run&&box.innerHTML.includes('★★★'))
   assert.equal(JSON.stringify(data),before)
   assert.equal(balance(),original)
  }
 }
 start(0,true);beginFight();assert.equal(task().d,2)
 assert.equal(game.innerHTML.split('data-move=').length-1,7)
`)
console.log('PASS saved selection, locked forms, costs, 35 playable forms, 70 tap scenarios, pause, original arena')
