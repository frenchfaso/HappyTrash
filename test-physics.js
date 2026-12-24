import assert from 'node:assert/strict'
import {available,restore} from './progress.js'
import {stages,deck,rating} from './rules.js'
import {trash} from './art.js'
import {trace,point,top,tensionAt,rebound,releaseDelay,rimY,gravity,power,maxPullX,maxPullY,minPull,wall,obstacle,miss} from './physics.js'
import {advance,launch,prediction} from './simulation.js'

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
assert.ok(shot.leafAt<shot.t)
near(Math.hypot(...point(40,90,shot.leafAt).map((x,i)=>x-stage.leaf[i])),33,.03)
assert.equal(trace(stages[1],69,90).hit,1)
assert.equal(trace(stages[2],20,90).hit,obstacle)
assert.equal(trace(stages[6],14,90).block[5],'board')
assert.equal(trace(stages[8],31,90).block[5],'ring')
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
const moving={...makeGame(),stage:stages[10],aim:[35,90]}
const before=prediction(moving)
moving.time+=.4
assert.notEqual(prediction(moving),before)
assert.ok(launch(moving))
assert.deepEqual(moving.path,trace(moving.stage,35,90,moving.time))

for(const fps of [15,30,60,90,120,144]){
  const g=makeGame(),seen=[]
  const events={leaf:()=>seen.push('leaf'),land:()=>seen.push('land'),ready:()=>seen.push('ready'),finish:()=>seen.push('finish')}
  launch(g)
  for(let i=0;i<fps*3;i++)advance(g,1/fps,events)
  assert.deepEqual(seen,['leaf','land','ready'])
  assert.equal(g.index,1)
  assert.equal(g.hits,1)
  assert.equal(g.points,350)
  near(g.loaded,releaseDelay+shot.t+.96)
  near(g.time,3)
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
console.log('Fisica verificata a 15–144 Hz, compresi rimbalzi, tiri radenti e anteprima.')

// Play the full route using legal pulls, keeping all obstacles intact.
// Wait for the same kite phase before aiming at each new target.
const campaign=restore()
let shots=0
for(const [i,s] of stages.entries()){
 assert.ok(available(campaign,i))
 const g={...makeGame(),stage:{...s,blocks:[...s.blocks]},items:deck(s,trash)}
 let done=false
 const events={land:()=>assert.ok(g.correct),finish:()=>{done=true},ready(){},leaf(){}}
 for(const item of g.items){
  const cycle=2*Math.PI/2.7
  g.time=Math.ceil(g.time/cycle)*cycle
  let aim=null
  search:for(let u=minPull;u<=maxPullX;u+=2)for(let v=8;v<=maxPullY;v+=2){
   const path=trace(g.stage,u,v,g.time)
   if(path.hit!==item.id)continue
   aim=[u,v]
   if(g.collected||path.leafAt!==null)break search
  }
  assert.ok(aim)
  g.aim=aim
  assert.ok(launch(g))
  for(let f=0;f<240&&!done&&g.phase!=='aim';f++)advance(g,1/60,events)
  shots++
 }
 assert.ok(done&&g.collected)
 assert.equal(g.stage.blocks.length,s.blocks.length)
 campaign.best[i]=rating(g)
}
assert.equal(campaign.best.reduce((a,b)=>a+b),45)
console.log('Campagna completa in',shots,'tiri, 45 stelle e 15 foglie senza pallina.')
