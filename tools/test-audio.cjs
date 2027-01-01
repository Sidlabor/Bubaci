// Run with Node.js >=20. No network, microphone or actual audio device required.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')
const script=['art.js','lexicon.js','school.js','game.js'].map(read).join('\n')
const pack=JSON.parse(read('voices/start.json'))
const clip=id=>'data:audio/mpeg;base64,'+pack.clips[id]
const settle=()=>new Promise(resolve=>setImmediate(resolve))

async function test(device,expectMedia){
 const ids={},events={},queue=new Map(),session={type:'auto'}
 const players=[],sources=[],system=[]
 let saved,serial=0,refuseMedia=false,failedDecode=false,activated=false
 function node(){
  return {classList:{add(){},remove(){}},append(){},innerHTML:'',close(){this.open=false},showModal(){this.open=true}}
 }
 const document={
  body:node(),hidden:false,querySelector:id=>ids[id]??=node(),getElementById:id=>document.querySelector('#'+id),
  addEventListener:(event,fn)=>(events[event]??=[]).push(fn)
 }
 function fire(name){for(const callback of events[name])callback({})}
 function tap(){
  activated=true
  fire('touchend')
  activated=false
 }
 function runTimers(limit){
  for(const [key,{fn,ms}] of [...queue])if(ms<=limit&&queue.delete(key))fn()
 }
 class Audio{
  constructor(){players.push(this)}
  play(){
   this.authorized||=activated
   this.ended=false
   if(!this.authorized||refuseMedia)return Promise.reject(Error('not allowed'))
   this.paused=false
   this.duration=1
   return Promise.resolve()
  }
  pause(){this.paused=true}
  end(){this.ended=true;this.onended?.()}
 }
 class AudioContext{
  constructor(){this.currentTime=1;this.state='running'}
  async close(){this.state='closed'}
  async resume(){this.state='running'}
  async decodeAudioData(bytes){
   if(failedDecode)throw Error('decode failed')
   return Buffer.from(bytes).toString('base64')
  }
  createBufferSource(){
   const source={playbackRate:{},connect(){},start(){sources.push(source)},stop(){source.stopped=true}}
   return source
  }
 }
 const window={navigator:{...device,audioSession:session},Audio,AudioContext,
  speechSynthesis:{getVoices:()=>[{lang:'cs-CZ',name:'test-system'}],speak:u=>{system.push(u.text);u.onend()},cancel(){}}}
 const context=vm.createContext({document,window,atob,btoa,performance,fixture:pack,matchMedia:()=>({matches:false}),
  localStorage:{getItem:()=>saved,setItem:(key,v)=>{saved=v}},SpeechSynthesisUtterance:class{constructor(t){this.text=t}},
  setTimeout:(fn,ms)=>{queue.set(++serial,{fn,ms});return serial},clearTimeout:key=>queue.delete(key)})
 const run=code=>vm.runInContext(code,context)
 run(script+'\n;mergeVoices(fixture);settings()')
 assert.equal(run('mediaMode()'),expectMedia)
 assert.equal(players.length,0)
 const html=ids['#box'].innerHTML
 assert(html.includes('Vyzkoušet zvuk')&&html.includes('Giraffe')&&!html.includes('test-system'))
 assert(run('data.usePack=false;packUI()').includes('test-system'))
 run('data.usePack=true')
 tap()
 await settle()
 assert.equal(session.type,'playback')
 if(!expectMedia){
  run("testVoice('cs')");await settle()
  assert.equal(sources.at(-1).buffer,pack.clips['cs|ahoj! pomůžeš mi najít ztracenou hvězdičku?'])
  run("data.audioMode='media';hush()")
  tap();await settle()
 }
 assert.equal(players.length,2)
 const [voice,fx]=players
  run("data.paceCS=.8;data.paceEN=.9;testSound()")
 assert.equal(fx.src,run("wave('magic')"))
 for(const name of run('Object.keys(effectSounds)')){
  const bytes=Buffer.from(run("wave('"+name+"')").split(',')[1],'base64')
  assert.equal(bytes.toString('ascii',0,4),'RIFF')
  assert.equal(bytes.readUInt32LE(40),bytes.length-44)
  assert(bytes.subarray(44).some(b=>b!==0))
 }
 runTimers(350);await settle()
 assert.equal(voice.src,clip('cs|ahoj! pomůžeš mi najít ztracenou hvězdičku?'))
  assert.equal(voice.playbackRate,.8);assert.equal(fx.playbackRate,1)
 voice.end();await settle()
 assert.equal(voice.src,clip('en|hello! can you find the little star?'))
  assert.equal(voice.playbackRate,.9)
 voice.end()
 assert(!run('reading'))
 run("sampleWord('DOG')")
 const late=voice.onended
 run("sampleWord('HORSE')")
 runTimers(100);await settle()
 late()
 assert.equal(voice.src,clip('cs|kůň. anglicky se řekne'))
 voice.end()
 assert.equal(voice.src,clip('en|horse'))
 run("soundFX('smash')")
 assert(!voice.paused&&!fx.paused)
 document.hidden=true;fire('visibilitychange')
 assert.equal(session.type,'auto')
 assert(voice.paused&&fx.paused)
 document.hidden=false;fire('visibilitychange')
 tap();await settle()
 run("say('','dog')");await settle()
 assert.equal(voice.src,clip('en|dog'));assert(!voice.paused)
 voice.end()
 refuseMedia=true
 run("say('','horse')");await settle()
 assert.equal(sources.at(-1).buffer,pack.clips['en|horse'])
  assert.equal(sources.at(-1).playbackRate.value,.9)
 refuseMedia=false;failedDecode=true
 run("hush();data.audioMode='web';say('','dog')");await settle()
 assert.equal(voice.src,clip('en|dog'))
 assert.equal(system.length,0)
 // Switch to the actual published clips, test both playback paths and an old import.
 context.shelley=JSON.parse(read('voices/shelley-01-01.json'))
 run("hush();delete data.paceEN;data.audioMode='media';mergeVoices(shelley);settings()")
 assert.equal(run("speechRate('en')"),.9)
 assert.equal(run("speechRate('cs')"),.8)
 assert.equal(run("clipRate('en','en|horse')"),1)
 for(const rate of [.7,.8,.9,1,1.1,1.2]){
  run("hush();setSpeed('en',"+rate+")");await settle()
  assert.equal(voice.src,'data:audio/mpeg;base64,'+context.shelley.clips['en|hello! can you find the little star?'])
  assert.equal(voice.playbackRate,rate/.9)
  assert.equal(JSON.parse(saved).paceEN,rate)
  assert.equal(run("speechRate('cs')"),.8)
 }
 run("hush();mergeVoices(fixture,true);say('','horse')");await settle()
 assert.equal(voice.src,'data:audio/mpeg;base64,'+context.shelley.clips['en|horse'])
 run('switchVoicePack()');await settle()
 assert.equal(voice.src,clip('en|hello! can you find the little star?'))
 assert.equal(voice.playbackRate,1.2)
 run("switchVoicePack();hush();data.audioMode='web';data.paceEN=.9")
 failedDecode=false
 run("say('','dog')");await settle()
 assert.equal(sources.at(-1).buffer,context.shelley.clips['en|dog'])
 assert.equal(sources.at(-1).playbackRate.value,1)
 run('toggle()')
 assert.equal(JSON.parse(saved).sound,false)
 assert(voice.paused)
 run('settings();testSound(true)')
 assert.equal(JSON.parse(saved).sound,true)
 assert.equal(JSON.parse(saved).audioMode,'media')
 run('closeBox()');runTimers(500)
 assert(!run('reading'))
 console.log('PASS',device.userAgent,'effects, voices, switching, interrupted playback, cancellation, fallback, mute')
}
;(async()=>{
 await test({userAgent:'Mozilla/5.0 (iPhone)'},true)
 await test({userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5},true)
 await test({userAgent:'Windows'},false)
})().catch(err=>{console.error(err);process.exitCode=1})
