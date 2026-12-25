import {beginDrag,clampAim} from '../src/aim.js'
import assert from 'node:assert/strict'
import {available,restore} from '../src/progress.js'
import {stages,deck,rating} from '../src/rules.js'
import {trash} from '../src/art.js'
import {trace,point,top,tensionAt,rebound,releaseDelay,rimY,gravity,power,maxPullX,maxPullY,minPull,wall,obstacle,miss} from '../src/physics.js'
import {advance,launch,prediction} from '../src/simulation.js'

const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,`${a} vs ${b}`)
const stage=stages[0]
const makeGame=()=>({
  stage:{...stage},items:deck(stage,trash),phase:'aim',time:0,aim:[40,90],
  hits:0,points:0,index:0,streak:0,collected:false
})

assert.equal(tensionAt(-releaseDelay),1)
assert.equal(tensionAt(0),0)
near(tensionAt(-1e-6)/1e-6,power,.001)
const graze=trace(stage,30,90)
assert.equal(graze.hit,wall)
assert.equal(graze.side,0)
assert.ok(rebound(graze,30,90,.09).x<graze.x)
const low=trace(stage,10,0)
assert.equal(low.hit,miss)
assert.ok(low.floor)
for(const age of [0,.025,.05,.1,.2,.3,.4,.48]){
  const p=rebound(low,10,0,age)
  assert.ok(p.x>=low.x && p.y<=low.y+1e-8)
}
const shot=trace(stage,40,90)
near(shot.y,rimY(stage,0))
assert.ok(shot.gelatoAt.every(t=>t<shot.t))
near(Math.hypot(...point(40,90,shot.gelatoAt[0]).map((x,i)=>x-stage.gelatos[0][i])),33,.03)
assert.equal(trace(stages[1],69,90).hit,1)
assert.equal(trace(stages[2],20,90).hit,obstacle)
assert.equal(trace(stages[6],14,90).block[5],'board')
assert.equal(trace(stages[8],32,90).block[5],'ring')
assert.equal(trace(stages[7],12,90).block[5],'sail')
assert.equal(trace(stages[4],16,90).block[5],'buoy')
assert.equal(top(stages[2].blocks[0],1),308)

const game=makeGame()
const preview=prediction(game)
game.time+=.013
assert.equal(prediction(game),preview)
assert.ok(launch(game))
assert.equal(game.path,preview)
assert.ok(!launch(game))
const moving={...makeGame(),stage:stages[10],aim:[38,90]}
const before=prediction(moving)
moving.time+=.4
assert.notEqual(prediction(moving),before)
assert.ok(launch(moving))
assert.deepEqual(moving.path,trace(moving.stage,38,90,moving.time))

for(const fps of [15,30,60,90,120,144]){
  const g=makeGame(),seen=[]
  const events={gelato:(_,order)=>seen.push(order),land:()=>seen.push('land'),ready:()=>seen.push('ready'),finish:()=>seen.push('finish')}
  launch(g)
  for(let i=0;i<fps*3;i++)advance(g,1/fps,events)
  assert.deepEqual(seen,[0,1,2,'land','ready'])
  assert.equal(g.index,1)
  assert.equal(g.hits,1)
  assert.equal(g.points,1050) // precise hit + all three cones
  near(g.loaded,releaseDelay+shot.t+.96)
  near(g.time,3)
  // Already collected cones must not skip the first sound in a new combo.
  const wrong=makeGame(),tones=[]
  wrong.collected=1
  wrong.items=[{id:1},{id:1}]
  launch(wrong)
  const audio={...events,gelato:(_,order)=>tones.push(order),spit:()=>tones.push('spit')}
  for(let i=0;i<fps*3;i++)advance(wrong,1/fps,audio)
  assert.deepEqual(tones,[0,1,'spit'])
}

// Every successful catch must have a descending crossing. Cover shallow
// angles, max pull, moving obstacles, raised targets and all three stops.
for(const s of stages)for(const xs of s.stops?.map(x=>[x])??[s.xs]){
  const test={...s,xs}
  for(let u=10;u<=maxPullX;u+=2)for(let v=0;v<=maxPullY;v++){
    const path=trace(test,u,v,u*.037)
    assert.ok(Number.isFinite(path.t)&&path.t>0)
    if(path.hit>=0){
      assert.ok(gravity*path.t>v*power)
      near(path.y,rimY(test,path.hit))
      assert.ok(Math.abs(path.x-xs[path.hit])<=s.w*.42)
    }
  }
}
console.log('Physics verified at 15–144 Hz, including bounces, glancing shots and trajectory previews.')

// Play the full route using legal pulls, keeping all obstacles intact.
// Wait for the same kite phase before aiming at each new target.
const campaign=restore()
let shots=0
for(const [i,s] of stages.entries()){
 assert.ok(available(campaign,i))
 const g={...makeGame(),stage:{...s,blocks:[...s.blocks]},items:deck(s,trash)}
 let done=false
 const events={land:()=>assert.ok(g.correct),finish:()=>{done=true},ready(){},gelato(){}}
 for(const item of g.items){
  const cycle=2*Math.PI/2.7
  g.time=Math.ceil(g.time/cycle)*cycle
  let aim=null
  search:for(let u=minPull;u<=maxPullX;u+=2)for(let v=8;v<=maxPullY;v+=2){
   const path=trace(g.stage,u,v,g.time)
   if(path.hit!==item.id)continue
   aim=[u,v]
   if(g.collected===7||path.gelatoAt.every(Number.isFinite))break search
  }
  assert.ok(aim)
  g.aim=aim
  assert.ok(launch(g))
  for(let f=0;f<240&&!done&&g.phase!=='aim';f++)advance(g,1/60,events)
  shots++
 }
 assert.ok(done&&g.collected===7)
 assert.equal(g.stage.blocks.length,s.blocks.length)
 campaign.best[i]=rating(g)
}
assert.equal(campaign.best.reduce((a,b)=>a+b),45)
console.log('Campaign completed in',shots,'shots with 45 stars and 45 gelato cones without the beach ball.')

// A phone player should have a real window for the drag, not just a
// single exact coordinate. Check all nine neighbours at 1 CSS pixel spacing.
function touchWindows(stage,scale,time){
 const cols=Math.ceil(maxPullX*scale)+3
 const rows=Math.ceil(maxPullY*scale)+3
 const hits=new Int8Array(cols*rows).fill(miss)
 const reachable=new Set()
 const aim=[]
 for(let y=1;y<rows;y++){
  for(let x=Math.ceil(minPull*scale);x<cols;x++){
   clampAim(aim,x/scale,y/scale)
   const hit=trace(stage,aim[0],aim[1],time).hit
   const p=y*cols+x
   hits[p]=hit
   if(hit<0||reachable.has(hit)||y<3||x<3)continue
   let stable=true
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    if(hits[p-j*cols-i]!==hit)stable=false
   }
   if(stable)reachable.add(hit)
   if(reachable.size===stage.xs.length)return true
  }
 }
 return false
}
for(const [width,height] of [[568,320],[812,375],[1024,682]]){
 const {scale}=beginDrag({pointerType:'touch'},Math.min(width/1200,height/600),height)
 for(const [index,s] of stages.entries()){
  const times=s.blocks.some(b=>b[4])?12:1
  for(const xs of s.stops?.map(x=>[x])??[s.xs]){
   for(let phase=0;phase<times;phase++){
    const time=phase*Math.PI*2/(2.7*times)
    assert.ok(touchWindows({...s,xs},scale,time),JSON.stringify({index,width,phase,xs}))
   }
  }
 }
}
console.log('Touch aiming tolerance verified across three screen sizes and 12 kite phases.')
