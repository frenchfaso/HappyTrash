import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {itemName,detectLanguage,languages,labels,binNames,messages,switchLanguage,place} from '../src/language.js'
import {chapters,stages,isPrecise,canReachGoal,deck,rating,scoreShot,recovery,binX,nextShot,canSwap,swapBall,spareBonus} from '../src/rules.js'
import {postcard} from '../src/postcards.js'
import {beginDrag,updateDrag,clampAim} from '../src/aim.js'
import {restore,available,recordResult,perScene} from '../src/progress.js'
import {trace,maxPullY} from '../src/physics.js'
import {trash} from '../src/art.js'
import {fork,itemModel,obstacle,platform,binModel,gelatoModel} from '../src/models.js'
import {batchModel} from '../src/batching.js'
import {indexBatch} from '../src/geometry.js'
import {StbVorbis} from 'stb-vorbis'
import {createAmbience} from '../src/ambience.js'
import {makeWater} from '../src/waves.js'
import {sunPosition} from '../src/lake.js'
import {tabletScale} from '../src/render-scale.js'
import {createPlayer,sampleRate} from '../src/midi-engine.js'
import {BasicMIDI,SoundBankLoader} from 'spessasynth_core'
import {makeGulls} from '../src/gulls.js'
import {passerby} from '../src/visitors.js'
import {Box3,Group,BoxGeometry,Raycaster,Vector3} from 'three/webgpu'
import {rejection,spitAt} from '../src/rejection.js'

assert.equal(tabletScale(1024,682,2,false),null)
assert.equal(tabletScale(852,393,2,true),null)
assert.equal(tabletScale(1024,682,1.5,true),null)
const monitor=tabletScale(1024,682,2,true)
for(let i=0;i<144;i++)assert.equal(monitor(i%6?16.7:48),false)
assert.equal(monitor(1000),false)
for(let i=0;i<83;i++)assert.equal(monitor(29),false)
assert.equal(monitor(29),true)
assert.equal(stages.length,15)
assert.ok(chapters.every(c=>c.length===perScene))
const old=restore({best:[3,2,1,0,0],leaves:[1,0,1,0,0],records:[400,720,510,0,0]})
assert.equal(old.records[3],720)
assert.equal(old.best[6],1)
assert.equal(old.leaves[6],1)
assert.ok(available(old,9)&&!available(old,10))
assert.deepEqual(restore(old),old)
const run=restore()
const phone=beginDrag({pointerType:'touch',clientX:160,clientY:180},.625,375)
assert.deepEqual(updateDrag(phone,{clientX:120,clientY:244}),[50,80])
assert.equal(updateDrag(phone,{clientX:122,clientY:243},true),null)
assert.deepEqual(updateDrag(phone,{clientX:160,clientY:180},true),[0,0])
const limits=[]
clampAim(limits,190,200)
assert.deepEqual(limits,[144,maxPullY])
assert.ok(isPrecise(stages[0],{hit:0,x:540}))
assert.ok(!isPrecise(stages[0],{hit:0,x:590}))
assert.ok(canReachGoal({stage:stages[0],items:[1,2,3],index:1,hits:0}))
assert.ok(!canReachGoal({stage:stages[0],items:[1,2,3],index:2,hits:0}))
const imported=restore({best:[2,1,0,0,0]})
assert.equal(recordResult(imported,1,2,300,true).newLevel,true)
assert.equal(recordResult(imported,2,3,420,false).nextLevel,4)
assert.equal(recordResult(imported,2,0,490,true).pb,false)
assert.equal(imported.records[2],420)
assert.equal(imported.leaves[2],0)
for(const [i,stage] of stages.entries()){
 assert.ok(available(run,i)&&!available(run,i+1))
 assert.equal(stage.scene,Math.floor(i/perScene))
 assert.ok(stage.goal<=stage.shots&&stage.shots-stage.goal<=2)
 if(i)assert.ok(stage.goal>=stages[i-1].goal&&stage.w<stages[i-1].w)
 const result=recordResult(run,i,3,600,true)
 assert.equal(result.final,i===14)
 assert.equal(result.newLevel,i!==14)
 assert.match(postcard(stage),/<svg/)
 assert.equal(deck(stage,trash,true)[0].id,stage.xs.length-1)
 assert.equal(deck(stage,trash,false,()=>.999)[0].id,0)
 for(let trial=0;trial<50;trial++){
 const batch=deck(stage,trash)
 assert.equal(batch.length,stage.shots)
 assert.equal(new Set(batch).size,batch.length)
 assert.equal(new Set(batch.map(o=>o.id)).size,stage.xs.length)
 if(stage.xs.length>1)assert.ok(batch.every((o,i)=>!i||o.id!==batch[i-1].id))
 }
 const positions=stage.stops?.map(x=>[x])??[stage.xs]
 const reached=new Set()
 for(const xs of positions)for(let step=0;step<24;step++){
 const start=step*Math.PI/12/2.7
 const s={...stage,xs}
 const counts=xs.map(()=>0)
 let bonuses=0
 for(let u=10;u<=144;u+=2)for(let v=8;v<=maxPullY;v+=2){
 const {hit,gelatoAt,x,block}=trace(s,u,v,start)
 if(block)reached.add(block)
 if(hit>=0){
 if(Math.abs(x-xs[hit])<=s.w*.14)counts[hit]++
 if(xs===positions[0]?gelatoAt.every(Number.isFinite):gelatoAt.some(Number.isFinite))bonuses++
 }
 }
 assert.ok(counts.every(n=>n>0),JSON.stringify({start,xs,counts}))
 assert.ok(bonuses>0,JSON.stringify({start,xs,bonuses}))
 }
 assert.equal(reached.size,stage.blocks.length)
}
console.log('15 levels, precision shots, gelato cones across 24 phases, reachable obstacles and save migration verified.')

const g={stage:{...stages[0]},items:deck(stages[0],trash),index:0,hits:0,streak:0,points:0,collected:false}
for(const [i,x] of stages[0].stops.entries()){
 assert.equal(g.stage.xs[0],x)
 g.path={hit:i===0?-1:0,x,gelatoAt:[.5,Infinity,Infinity]}
 scoreShot(g)
 assert.equal(g.bonus,i===1?1:0)
 assert.equal(g.points,[0,350,525][i])
 assert.equal(rating(g),i===2?2:0)
 if(i===2)break
 g.phase='result'
 g.delay=0
 assert.equal(binX(g,0),x)
 g.delay=recovery(g)
 assert.equal(binX(g,0),stages[0].stops[i+1])
 nextShot(g)
}
assert.equal(stages[0].xs[0],stages[0].stops[0])
assert.equal(rating({...g,hits:3}),3)
assert.equal(rating({stage:stages[13],items:deck(stages[13],trash),hits:7}),1)
// A partial trail can be finished across shots. Repeated and missed
// crossings must never be banked twice.
const partial={stage:stages[0],items:[trash[0]],index:0,hits:0,streak:0,points:0,collected:0}
for(const [hit,times,count,mask,earned] of [
 [0,[.1,Infinity,.5],2,5,650],
 [-1,[.1,.3,.5],0,5,0],
 [0,[.1,.3,.5],1,7,350],
 [0,[.1,.3,.5],0,7,175]
]){
 partial.path={hit,x:540,gelatoAt:times}
 scoreShot(partial)
 assert.equal(partial.bonus,count)
 assert.equal(partial.earned,earned)
 assert.equal(partial.collected,mask)
}
const stored=restore({leaves:[1]})
recordResult(stored,0,3,1000,3)
recordResult(stored,0,1,100,1)
assert.equal(restore(stored).leaves[0],3)
console.log('Sequences, stars, one-time bonus, accuracy, streaks and first-level retry verified.')

// Only a wrong category gets a return arc. It cannot score a second hit.
for(const stage of stages.slice(1))for(const hit of stage.xs.keys()){
 const item=trash.find(o=>o.id!==hit)
 const shot={items:[item],index:0,stage,hits:0,points:100,streak:1,phase:'result',path:{hit,x:stage.xs[hit],gelatoAt:[.2]}}
 scoreShot(shot)
 const pose=delay=>rejection({...shot,delay})
 assert.equal(pose(.2).item,null)
 assert.equal(pose(.2).face,1)
 assert.equal(pose(spitAt+.12).face,2)
 const peak=pose(spitAt+.4)
 assert.ok(peak.item.x<stage.xs[hit]&&peak.item.y<peak.rim-100)
 assert.equal(peak.face,3)
 assert.equal(pose(recovery(shot)).item,null)
 assert.equal(shot.streak,0)
 assert.equal(shot.points,100)
 assert.equal(shot.hits,0)
 assert.equal(shot.bonus,0)
 assert.equal(rejection({...shot,correct:true}),null)
 assert.equal(rejection({...shot,phase:'aim'}),null)
 for(const hit of [-1,-2,-3])assert.equal(rejection({...shot,hit}),null)
}
console.log('Wrong-bin reactions verified for every target.')

// Verify model assembly independently of the browser canvas rasterizer.
const cube=new BoxGeometry().toNonIndexed().deleteAttribute('uv')
// Repeat each record to exercise compression even for small shapes.
const detailed=new BoxGeometry(2,2,2,2,2,2).toNonIndexed().deleteAttribute('uv')
const packed=indexBatch(detailed.clone())
assert.ok(packed.index && packed.attributes.position.count<detailed.attributes.position.count)
const expanded=packed.toNonIndexed()
for(const key of ['position','normal'])assert.deepEqual(expanded.attributes[key].array,detailed.attributes[key].array)
assert.equal(indexBatch(cube).index,null)
globalThis.Path2D=class {}
globalThis.document={createElement:()=>({getContext:()=>({fillText(text){assert.ok(!text.includes('♻'))},fill(){},fillRect(){},
 save(){},restore(){},rotate(){},scale(){},translate(x){assert.equal(x,256)}})})}
assert.ok(batchModel(fork()).getObjectByName('port'))
const cone=gelatoModel()
const scoops=cone.children.filter(child=>child.geometry.type==='SphereGeometry'&&child.position.z<2)
assert.equal(scoops.length,3)
assert.equal(new Set(scoops.map(m=>m.material.color.getHex())).size,3)
assert.ok(batchModel(cone).children.length)

// Probe both cut faces between the seeds. At every radius there should be
// exactly one visible surface, including where the old arcs overlapped.
const rind=batchModel(itemModel(15)).children.find(m=>m.material.isMeshToonNodeMaterial)
for(const side of [-1,1])for(const a of [-.98,.16,.74]){
 for(const r of [18.5,21.8,23.2,24.6,25.5,27.1,28,30]){
  const ray=new Raycaster(new Vector3(r*Math.sin(a),14-r*Math.cos(a),side*15),new Vector3(0,0,-side))
  assert.equal(ray.intersectObject(rind).length,1,`Rind at angle ${a}, radius ${r}, side ${side}`)
 }
}
for(let i=0;i<trash.length;i++){
 const obj=batchModel(itemModel(i))
 assert.ok(obj.children.length)
 obj.traverse(m=>{
  if(!m.isMesh)return
  const {position,normal,finishId}=m.geometry.attributes
  assert.ok(position.array.every(Number.isFinite))
  if(normal)assert.ok(normal.array.every(Number.isFinite))
  if(m.material.isMeshToonNodeMaterial)assert.equal(finishId.count,position.count)
 })
 const glass=obj.children.filter(m=>m.material.name==='Lake glass')
 assert.equal(glass.length,trash[i].id===1?1:0)
 if(glass.length)assert.ok(glass[0].material.transparent)
}
for(const stage of stages){
 assert.ok(batchModel(binModel(stage.scene)).userData.lid.children.length)
 for(const [,,w,h,,type] of stage.blocks)assert.ok(obstacle(type,w,h).children.length)
 stage.lifts.forEach((h,i)=>{if(h)assert.ok(platform(stage.w,h,i).children.length)})
}

// The sky and water share one solar bearing at every aspect ratio.
for(const aspect of [4/3,16/9,932/430]){
 for(const view of chapters.keys()){
  const {x,y,radius}=sunPosition(view,aspect)
  assert.ok(x>0 && x<1 && y>0 && y<1)
  assert.equal(radius>0,view!==0)
  if(view===4)assert.ok(x>.8 && x+radius/aspect<1)
 }
}
const water=makeWater(1200,530,true,sunPosition(4,2).x)
assert.ok(water.material.positionNode?.isNode)
assert.ok(water.material.fragmentNode?.isNode)
water.material.dispose()
water.geometry.dispose()

const banana=itemModel(0)
for(const peel of banana.children.filter(m=>m.geometry.parameters?.radialSegments===14)){
 const {normal,position}=peel.geometry.attributes
 const mid=10*15
 const front=mid+10,back=mid+3
 assert.ok((position.getZ(front)-position.getZ(back))*(normal.getZ(front)-normal.getZ(back))>0)
}
const kite=batchModel(obstacle('kite',90,88))
assert.equal(kite.userData.tail.parent,kite)
const body=group=>group.children.find(c=>c.material?.isMeshToonNodeMaterial).geometry
const firstBin=batchModel(binModel(0))
for(let i=0;i<5;i++){
 const bin=batchModel(binModel(i))
 for(const [a,b] of [[bin,firstBin],[bin.userData.lid,firstBin.userData.lid]]){
  assert.equal(body(a).index,body(b).index)
  assert.equal(body(a).attributes.position,body(b).attributes.position)
  assert.notEqual(body(a).attributes.color,body(b).attributes.color)
  if(i)assert.notDeepEqual(body(a).attributes.color.array,body(b).attributes.color.array)
 }
 const face=bin.children.find(c=>c.userData.articulated)
 assert.ok(face)
 bin.userData.act(1,-1,.3,0,0,false,false)
 assert.ok(face.visible)
 bin.userData.act(1,0,0,0,0,true,false)
 assert.ok(!face.visible)
}
assert.equal(trash.length,24)

assert.deepEqual(chapters.map((_,id)=>trash.filter(o=>o.id===id).length),[6,4,6,4,4])
assert.ok(batchModel(itemModel(-1)).children.length)
for(const s of stages){
 const fresh=()=>({stage:{...s,blocks:[...s.blocks]},hasBall:!!s.blocks.length,items:deck(s,trash),index:s.shots-1,hits:s.goal,phase:'aim',points:100,streak:1})
 const g=fresh()
 assert.equal(canSwap(g),!!s.blocks.length)
 assert.equal(spareBonus(g),s.blocks.length?150:0)
 assert.equal(spareBonus({...g,hits:0}),0)
 if(!s.blocks.length)continue
 for(const block of [...s.blocks,null]){
 const game=fresh(),stars=rating(game)
 swapBall(game);swapBall(game)
 assert.equal(game.ball,false)
 swapBall(game)
 game.phase='result'
 game.path={hit:block?-2:0,block,gelatoAt:[.15]}
 scoreShot(game)
 assert.equal(game.cleared,!!block)
 assert.deepEqual(game.stage.blocks,s.blocks.filter(b=>b!==block))
 assert.equal(game.points,100)
 assert.equal(game.streak,1)
 assert.equal(game.bonus,0)
 assert.equal(spareBonus(game),0)
 assert.equal(rating(game),stars)
 nextShot(game)
 assert.equal(game.index,s.shots-1)
 assert.equal(game.ball,false)
 assert.equal(canSwap(game),false)
 }
}
console.log('24 items, ball swaps, fixed and moving obstacles, final shot, bonuses and stars verified.')

assert.equal(detectLanguage(['pl-PL','de-AT','it']), 'de')
assert.equal(detectLanguage(['zh-Hans-CN']),'zh')
assert.equal(detectLanguage([], 'fr-CA'),'fr')
assert.equal(detectLanguage(['pt-BR','ja-JP']),'en')
assert.equal(detectLanguage([]),'en')
assert.equal(detectLanguage(['ES_mx']),'es')
for(const row of Object.values(messages)){
 assert.equal(row.length,Object.keys(languages).length)
 assert.ok(row.every(Boolean))
}
globalThis.document.documentElement={}
globalThis.document.querySelector=()=>({})
for(const code of Object.keys(languages)){
 switchLanguage(code)
 assert.equal(labels().length,5)
 assert.equal(binNames().length,5)
 assert.ok(stages.every((_,i)=>place(stages[i].scene)))
 assert.ok(trash.every((o,i)=>itemName(o,i)))
 assert.equal(new Set(trash.map(itemName)).size,24)
}
console.log('Languages, names, regional variants and English fallback verified.')

// Aim a high arc across a full cycle of the moving kite.
for(let step=0;step<24;step++){
 const s=stages[10],stage={...s,blocks:[...s.blocks]}
 const time=step/24*2*Math.PI/2.7
 const game={stage,phase:'aim',time,index:0,items:deck(s,trash),points:0,hits:0,streak:0}
 game.path=trace(stage,38,90,time)
 assert.equal(game.path.block?.[5],'kite')
 scoreShot(game)
 assert.equal(game.cleared,true)
 assert.equal(stage.blocks.length,1)
 assert.equal(game.earned,0)
 assert.equal(game.ballUsed,undefined)
 assert.equal(trace(stage,38,90,time).block,null)
 stage.blocks=[game.path.block]
 assert.ok(canSwap(game))
 swapBall(game)
 scoreShot(game)
 assert.ok(game.cleared)
 assert.equal(stage.blocks.length,0)
 nextShot(game)
 assert.equal(game.index,0)
 assert.equal(game.ballUsed,true)
 assert.equal(trace(stage,38,90,time).block,null)
 assert.equal(s.blocks.length,2)
}
console.log('Moving kite verified across 24 phases.')

const midiFile=name=>new Uint8Array(readFileSync(new URL('../assets/midi/'+name,import.meta.url))).buffer
await StbVorbis.ready
const sf3=midiFile('Garda.sf3')
const playMIDI=createPlayer(sf3.slice(0))
const bank=SoundBankLoader.fromArrayBuffer(sf3)
{
 const song=midiFile('0.mid')
 const midi=BasicMIDI.fromArrayBuffer(song.slice(0))
 assert.ok(Math.abs(midi.tempoChanges[0].tempo-112)<.001)
 const programs=[...midi.getUsedProgramsAndKeys(bank).keys()]
 for(const program of [114,4,33,12])assert.ok(programs.some(p=>p.program===program),'Missing preset '+program)
 const drums=midi.tracks.flatMap(tr=>tr.events.filter(e=>e.statusByte===153&&e.data[1]>0).map(e=>e.data[0]))
 for(const key of [36,37,38,42,62,63,64,65,66,70])assert.ok(drums.includes(key),'Missing percussion '+key)
 const channels=playMIDI(song)
 assert.equal(channels.length,2)
 for(const samples of channels){
  assert.equal(samples.length,Math.round(64*60/112*sampleRate))
  let peak=0
  for(const sample of samples)peak=Math.max(peak,Math.abs(sample))
  assert.ok(peak>.01&&peak<1,'Menu peak out of range')
  assert.ok(Math.abs(samples[0]-samples.at(-1))<.05,'Loop discontinuity')
 }
}
console.log('Menu theme rendered in stereo with Garda.sf3 at 112 BPM.')

const lakes=chapters.map((_,i)=>readFileSync(new URL('../assets/ambience/'+(i+1)+'.ogg',import.meta.url)))
for(const [i,lake] of lakes.entries()){
 const {channels,sampleRate}=StbVorbis.decode(lake)
 assert.equal(channels.length,2)
 for(const samples of channels)assert.equal(samples.length,19*sampleRate)
 assert.ok(lakes.slice(0,i).every(other=>!lake.equals(other)))
}
// Decodes may finish after a menu change or a mute. A late buffer must
// never restart a previous location, even when the same level is reopened.
const loads=[],started=[],stopped=[]
const context={
 currentTime:1,
 createGain:()=>({connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}}}),
 createBufferSource:()=>({connect(){},start(){started.push(this.buffer)},stop(){stopped.push(this.buffer)}})
}
const listen=createAmbience(context,id=>new Promise(resolve=>loads.push(()=>resolve(id))))
await listen(0,true)
await listen(1,false)
assert.equal(loads.length,0)
const first=listen(1,true)
await listen(1,true)
assert.equal(loads.length,1)
await listen(0,true)
const reopened=listen(1,true)
loads[0]();await first
assert.deepEqual(started,[])
loads[1]();await reopened
await listen(1,true)
assert.equal(loads.length,2)
const next=listen(2,true)
loads[2]();await next
assert.deepEqual(started,[1,2])
assert.deepEqual(stopped,[1])
const pending=listen(3,true)
await listen(3,false)
loads[3]();await pending
assert.deepEqual(started,[1,2])
assert.deepEqual(stopped,[1,2])
console.log('Five distinct soundscapes, rapid level changes and effects controls verified.')

// A gull crossing the play plane must never participate in scoring or physics.
{
 const scene=new Group(),update=makeGulls(scene,()=>.75)
 const bird=scene.children[0]
 const shot={}
 for(const event of ['far','near','hit','removed','tap']){
  const stage={blocks:[...stages[10].blocks]}
  const frame=(time,x,y)=>update({time,stage},1200,x===undefined?null:shot,x,y)
  frame(0);frame(1.5)
  assert.equal(update.disturb({stage,time:1.5},bird.position.x,-bird.position.y-16,15),false)
  frame(4.5)
  const {x,y}=bird.position
  assert.ok(bird.visible&&x===336.5) // buoy, never the moving kite
  if(event==='tap'){
   const game={stage,time:4.5}
   assert.equal(update.disturb(game,x+60,-y-16,15),false)
   assert.equal(update.disturb(game,x,-y-16,3),true)
   assert.equal(update.disturb(game,x,-y-16,3),false)
  }
  if(event==='removed')stage.blocks.shift()
  const shotY=-y-16-({far:105,near:57,hit:0,removed:200,tap:200}[event])
  frame(4.6,x-100,shotY);frame(4.65,x+100,shotY)
  frame(4.9)
  assert.equal(bird.position.y>y,event!=='far')
  assert.equal(bird.rotation.z>Math.PI,event==='hit')
  assert.equal(stage.blocks.length,event==='removed'?1:2)
  update(null)
  assert.equal(bird.visible,false)
 }
}
console.log('Gull landing, flyby, startle, direct hit and perch removal verified.')

// Sample a full stride. The ankle must stay attached to the foot even
// at maximum leg extension, with each sole reaching but never sinking into the path.
for(const running of [true,false]){
 const {person,stride,limbs}=passerby(running)
 const ankle=new Vector3(),box=new Box3(),contacts=[0,0]
 for(let frame=0;frame<180;frame++){
  stride(frame/180,running?114:69)
  person.updateMatrixWorld()
  limbs.forEach(({lower,foot},i)=>{
   ankle.set(0,-21,0).applyMatrix4(lower.matrixWorld)
   assert.ok(ankle.distanceTo(foot.position)<.001)
   const floor=box.setFromObject(foot,true).min.y
   assert.ok(floor>-.001)
   if(floor<.001)contacts[i]++
  })
 }
 assert.ok(contacts.every(n=>n>45&&n<100))
}
console.log('Runner and surfer ankle alignment and foot contacts verified.')
