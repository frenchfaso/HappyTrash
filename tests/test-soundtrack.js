import assert from 'node:assert/strict'
import {createSoundtrack} from '../src/soundtrack.js'

const sources=[]
const context={
 currentTime:1,
 createGain:()=>({connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}}}),
 createBufferSource:()=>({
  connect(){},start(t,offset){this.offset=offset;sources.push(this)},stop(t){this.stopTime=t}
 })
}
let loaded,loads=0
const menu=createSoundtrack(context,()=>new Promise(resolve=>{loaded=resolve;loads++}))
const pending=menu(true)
menu(true)
menu(false)
loaded({duration:12})
await pending
assert.equal(sources.length,0)
await menu(true)
await menu(true)
assert.equal(sources.length,1)
assert.ok(sources[0].loop)
context.currentTime+=14
menu(false)
assert.ok(sources[0].stopTime<=context.currentTime+.06)
context.currentTime+=3
await menu(true)
assert.equal(sources[1].offset,2)
menu(false)
assert.ok(sources[1].stopTime<=context.currentTime+.06)
assert.equal(loads,1)
console.log('Menu loop, gameplay silence, late loads and resume verified.')
