import assert from 'node:assert/strict'
import {watchUpdates} from '../src/updates.js'

// Stand in for a browser window and drive the worker lifecycle explicitly.
const service=new EventTarget(),reg=new EventTarget()
let menu=true,checks=0,reloads=0,activations=0,periodic
globalThis.document=new EventTarget()
globalThis.window=Object.assign(new EventTarget(),{isSecureContext:true})
globalThis.location={reload:()=>reloads++}
Object.defineProperty(globalThis,'navigator',{value:{serviceWorker:service,onLine:true}})
globalThis.setInterval=fn=>{periodic=fn}
service.register=async()=>reg
reg.update=async()=>checks++
const apply=watchUpdates(()=>menu)
await Promise.resolve()
assert.equal(checks,1)
service.controller={}
service.dispatchEvent(new Event('controllerchange'))
assert.equal(reloads,0)

menu=false
document.hidden=true
periodic()
assert.equal(checks,1)
document.hidden=false
document.dispatchEvent(new Event('visibilitychange'))
window.dispatchEvent(new Event('online'))
assert.equal(checks,3)
reg.installing=new EventTarget()
reg.dispatchEvent(new Event('updatefound'))
reg.waiting=reg.installing
reg.installing=null
reg.waiting.postMessage=({type})=>{
 assert.equal(type,'ACTIVATE_IF_ALONE')
 activations++
}
reg.waiting.state='installed'
reg.waiting.dispatchEvent(new Event('statechange'))
assert.equal(activations,0)
menu=true
apply()
assert.equal(activations,1)
// A player can start a level while the controller change is in flight.
menu=false
service.controller=reg.waiting
reg.waiting=null
service.dispatchEvent(new Event('controllerchange'))
assert.equal(reloads,0)
menu=true
apply()
apply()
assert.equal(reloads,1)

const scope='https://example.org/HappyTrash/'
const source={id:'a',url:scope}
let skipped=0
const clients=[source,{id:'b',url:scope+'?level=1'},{id:'c',url:'https://example.org/other/'}]
globalThis.self=Object.assign(new EventTarget(),{
 registration:{scope},clients:{matchAll:async()=>clients},skipWaiting:()=>skipped++
})
await import('../tools/sw-activation.js')
function request(){
 let result
 self.dispatchEvent(Object.assign(new Event('message'),{
  data:{type:'ACTIVATE_IF_ALONE'},source,waitUntil:promise=>{result=promise}
 }))
 return result
}
await request()
assert.equal(skipped,0)
clients.splice(1,1)
await request()
assert.equal(skipped,1)
console.log('First install, background checks, menu activation and multi-window update deferral verified.')
