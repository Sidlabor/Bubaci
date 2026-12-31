const fs=require('fs'),vm=require('vm'),assert=require('assert')
let timer
function dummy(){return {classList:{add(){},remove(){},contains(){return false}},close(){this.open=false},showModal(){this.open=true},append(){},insertAdjacentHTML(){},innerHTML:''}}
const items={},document={querySelector:id=>items[id]??=dummy(),querySelectorAll:()=>Array.from({length:5},dummy),getElementById:id=>document.querySelector('#'+id),body:dummy(),addEventListener(){}}
let mock={document,console,assert,Image:class {},window:{},setTimeout:(fn,t)=>{if(t!==2700)timer=fn},flush:()=>timer(),clearTimeout(){},matchMedia:()=>({matches:false}),performance,localStorage:{getItem(){},setItem(k,v){JSON.parse(v)}},fs,dummy}
vm.runInNewContext(['art.js','lexicon.js','letter-audio.js','school.js','game.js'].map(x=>fs.readFileSync(require('node:path').join(__dirname,'..',x),'utf8')).join('\n')+`
assert(game.innerHTML.includes("krecak_A.png"))
openBook();assert.equal(lexicon.length,300);assert.equal(wordById.size,300);assert.equal((document.getElementById('bookList').innerHTML.split('speakWord(')||[]).length,301);closeBox();assert.deepEqual(byTopic.map(x=>x.length),[30,12,20,25,25,20,12,20,20,25,25,20,25,10,11])
const visited=new Set()
function drain(){let guard=0;while(run&&run.locked&&guard++<100)flush();assert(guard<100)}
function solveOne(){
 const q=task(),k=q.k;visited.add(k)
 const click=x=>{let i=q.list.findIndex((v,j)=>v===x&&!q.taken.includes(j));assert(i>=0,k);act(i)}
 if(k==='duel'){
  q.phase='live';fightersKeys.set(1,'hit')
  if(run.n%2)handleMove(q,'item')
  for(let j=0;j<90*55&&q.phase==='live';j++){
    if(q.power===3&&!q.spellCD)handleMove(q,'spell')
    stepFight(q,1/90)
  }
  assert.equal(q.phase,'won');endFight(q);flush();drain();return
 }
 switch(k){
 case 'english':if(q.show){learn();return}
 if(q.pairs){
  const i=q.list.findIndex((w,j)=>!q.taken.includes(j));act(i);act(q.list.lastIndexOf(q.list[i]));break
 }
 assert(q.deck.includes(q.answer));assert(seen(q.answer));click(q.answer);break
 case 'cases':if(q.show){quizLetter();return}click(q.answer);break
 case 'talk':case 'phrase':if(q.show){phraseNext();return}click(k==='talk'?q.answer:q.seq[q.pos]);break
 case 'share':for(let j=0;j<q.piles.length;j++)for(let m=0;m<q.goal;m++)act(j);break
 case 'switches':case 'trail':case 'pipes':puzzleHint();assert(Number.isInteger(q.highlight));act(q.highlight);break
 case 'sudoku':{
 const a=q.seq[q.pos],missing=q.list.filter(x=>!q.board.some((v,i)=>x===v&&(i%q.n===a%q.n||Math.floor(i/q.n)===Math.floor(a/q.n))))
 assert.equal(missing.length,1);click(missing[0]);break}
 case 'towers':{const [a,b]=towerMove(q);act(a);act(b);break}
 case 'sentence':case 'syllable':click(q.seq[q.pos]);break
 case 'rhythm':if(q.show)lights();else act(q.seq[q.pos]);break
 case 'pairs':{const i=q.list.findIndex((v,j)=>!q.taken.includes(j));act(i);act(q.list.lastIndexOf(q.list[i]));break}
 case 'feed':while(q.pos<q.goal)act(0);verifyCount();break
 case 'pay':{let left=q.goal;while(left){const coin=q.list.filter(x=>x<=left).at(-1);click(coin);left-=coin}verifyCount();break}
 case 'spell':case 'line':case 'mix':case 'order':case 'hop':click(q.seq[q.pos]);break
 case 'missing':if(q.show)hideOne();else click(q.answer);break
 case 'sort':act(Number(veggies.includes(q.seq[q.pos])));break
 case 'mirror':act(q.seq[q.taken.length]);break
 case 'code':case 'maze':{
 let g=q.size**2-1,paths=[[0]],seen=new Set(),goal
 while(paths.length){let p=paths.shift(),i=p.at(-1);if(i===g){goal=p;break}
 if(seen.has(i))continue;seen.add(i)
 for(let v of (q.edges?q.edges[i]:arrows.map((_,d)=>nextCell(i,d,q))))if(v>=0&&!seen.has(v))paths.push(p.concat(v))}
 assert(goal)
 for(let j=1;j<goal.length;j++)act(q.edges?goal[j]:[-q.size,1,q.size,-1].indexOf(goal[j]-goal[j-1]))
 if(!q.edges)goRobot();break}
 default:click(q.answer)
 }
 drain()
}
function solve(){let guard=0;while(run&&guard++<150)solveOne();if(run)throw Error('stuck '+run.n+' '+JSON.stringify(task()));assert(box.open)}
for(let hard=0;hard<2;hard++){
 data.wins=[];data.hard=hard;data.pet=-1;data.item=0;data.visit={};portrait.matches=!!hard
 map();settings();customize();arenaMenu();album();help();closeBox()
 start(2);assert(!run)
 for(let n=0;n<17;n++){
  start(n);pauseGame();assert(run.paused);closeBox();assert(!run.paused)
  let orig=run.tasks.map(q=>q.k);assert(orig.includes(bonusChallenges[n]));assert.equal(orig.indexOf('duel'),5);assert(new Set(orig.slice(0,5)).size===5)
  assert.deepEqual(orig.filter(k=>routes[n][1].split(' ').includes(k)),routes[n][1].split(' '))
  solve();assert.equal(data.wins.length,n+1);assert.equal(data.wins[n].acc,100);assert(box.innerHTML.includes('phaseC'))
  album();card(n);selectPet(order[n]);assert.equal(data.pet,order[n])
  start(n);solve()
 }
 for(let i=0;i<6;i++){equip(i);start(i,true);solve()}
}
for(let level=0;level<2;level++){
 data.hard=level
 school();for(let s=0;s<4;s++)subject(s)
 for(let s=1;s<4;s++){
  for(const k of courseList(s)){
   for(let j=0;j<(newGames[k]?14:1);j++){
    study(s,k);assert(!game.innerHTML.includes('undefined'),k+' undefined')
    pauseGame();closeBox();solve()
   }
  }
  for(let j=0;j<10;j++){study(s);solve()}
 }
 for(let k of ['talk','phrase'])for(let j=0;j<20;j++){study(0,k);solve()}
 data.study=undefined
 study(0,'english',0,1);const wordsShown=task().deck
 while(task().show)learn()
 const fail=task().answer;act(task().list.findIndex(x=>x!==fail))
 assert(toReview(fail));solve();assert(toReview(fail));study(0,'english',-2,1);assert(task().deck.includes(fail));solve()
 assert(!toReview(fail));assert(!learned(fail))
 for(let i=0;i<15;i++){
  let j=0
  while(!byTopic[i].every(learned)&&j++<60){study(0,'english',i);solve()}
  assert(byTopic[i].every(learned),'stuck in theme '+i)
 }
 assert.equal(lexicon.filter(learned).length,300)
 console.log('PASS all 300 words learned in difficulty',level,'after',notebook().round,'lessons')
}
for(let level=0;level<2;level++){
 data.hard=level;data.study=undefined
 let rounds=0
 while(lexicon.some(w=>!learned(w))&&++rounds<400){study(0,'english',-1,0);solve()}
 assert.equal(lexicon.filter(learned).length,300)
 console.log('Auto rotation',level,rounds)
 for(let j=0;j<100;j++){
  const k=pick(['pipes','trail','switches','sudoku','towers'])
  study(3,k)
  if(k!=='sudoku'){puzzleHint();resetPuzzle()}
  solve()
 }
}
assert.equal(visited.size,Object.keys(titles).length)
console.log('PASS 68 campaigns, 12 arena duels, all',visited.size,'activities, 2 modes, replay and earned items')


`,mock)

