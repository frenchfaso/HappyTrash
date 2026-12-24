import assert from 'node:assert/strict'
import {createSoundtrack} from './soundtrack.js'

// Track Web Audio's linear ramp endpoints in audio time, independent of RAF.
function parameter(){
 let events=[]
 return {
  setTargetAtTime(){},
  setValueAtTime(value,t){events.push({value,t})},
  cancelScheduledValues(t){events=events.filter(e=>e.t<t)},
  linearRampToValueAtTime(value,t){events.push({value,t,ramp:true})},
  at(time){
   let prev={t:0,value:0}
   for(const e of events){
    if(e.t>time)return e.ramp?prev.value+(e.value-prev.value)*(time-prev.t)/(e.t-prev.t):prev.value
    prev=e
   }
   return prev.value
  }
 }
}
const sources=[],loads=[]
const context={
 currentTime:1,
 createGain:()=>({connect(node){this.output=node},disconnect(){},gain:parameter()}),
 createBufferSource:()=>({
  connect(node){this.gain=node.gain;this.node=node},disconnect(){},
  start(t){this.startTime=t;sources.push(this)},stop(t){this.stopTime=t}
 })
}
const theme=createSoundtrack(context,id=>new Promise(resolve=>loads.push(()=>resolve(id))))
const finish=async()=>{loads.shift()();await Promise.resolve()}
const beat=60/112,near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
const levels=[1.84,2.37,2.14]
function checkPower(start,end){
 for(let t=start;t<end;t+=beat/128){
  let power=0
  for(const src of sources){
   if(t<src.startTime || t>=src.stopTime)continue
   power+=(src.gain.at(t)/levels[src.buffer])**2
  }
  assert.ok(Math.abs(power-1)<.001,'Crossfade power '+power+' at '+t)
 }
}

theme(0,true)
await finish()
const epoch=sources[0].startTime
assert.equal(sources[0].node.output.gain.value,.43)
context.currentTime=epoch+.1
theme(1,true)
await finish()
near(sources[1].startTime,epoch+beat)
near(sources[0].stopTime,epoch+3*beat)
checkPower(epoch+.1,epoch+3*beat)
context.currentTime=epoch+beat+.15
theme(2,true)
await finish()
near(sources[2].startTime,epoch+2*beat)
checkPower(epoch+beat,epoch+4*beat)
// Another request before the next downbeat replaces the scheduled source.
context.currentTime+=.02
theme(0,true)
await finish()
near(sources[2].stopTime,sources[2].startTime)
checkPower(epoch+beat,epoch+5*beat)
theme(3,true)
theme(4,true)
theme(5,true)
assert.equal(loads.length,1)
await finish()
assert.equal(loads.length,1)
theme(5,false)
await finish()
assert.equal(sources.length,4)
for(const src of sources)assert.ok(Number.isFinite(src.stopTime))
context.currentTime+=1
theme(4,true)
await finish()
assert.equal(sources.at(-1).buffer,4)
assert.notEqual(sources.at(-1).node.output,sources[0].node.output)
assert.equal(sources.at(-1).node.output.gain.value,.43)
near(sources.at(-1).startTime,context.currentTime+.02)
console.log('Crossfade a potenza costante, cambi consecutivi, mute e riattivazione verificati.')
