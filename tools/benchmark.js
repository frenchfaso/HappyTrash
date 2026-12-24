import {execFileSync} from 'node:child_process'
import {performance} from 'node:perf_hooks'
import {stages} from '../src/rules.js'
import {trace,slingY,maxPullY} from '../src/physics.js'

// Keep the reference implementation and its workload independent of the
// current branch. No checkout or modification of the working tree is needed.
const baseline = execFileSync('git',['show','ca8e08d:rules.js'])
const original = await import('data:text/javascript;base64,'+baseline.toString('base64'))
const shots = []
for(const [level,stage] of stages.entries()){
  for(const xs of stage.stops?.map(x=>[x]) ?? [stage.xs]){
    const s = {...stage,xs,leaf:stage.gelato} // The baseline uses the original collectible name.
    for(const start of [0,.45,.82,1.33,1.78]){
      for(let u=12;u<=144;u+=2)for(let v=15;v<=maxPullY;v+=2){
        shots.push({s,level,u,v,start})
      }
    }
  }
}

function run(solve,origin){
  let hits=0,sideEntries=0
  const started=performance.now()
  for(let i=0;i<shots.length;i++){
    const {s,u,v,start}=shots[i]
    const {hit}=solve(s,u,v,start)
    if(hit<0)continue
    hits++
    const rim=494-s.w-s.lifts[hit]
    const disc=(v*6)**2-1400*(origin-rim)
    const crossing=(v*6+Math.sqrt(disc))/700
    if(disc<0||Math.abs(180+u*6*crossing-s.xs[hit])>s.w*.42+1e-8)sideEntries++
  }
  return {ms:performance.now()-started,hits,sideEntries}
}

const times=[[],[]]
for(let round=0;round<7;round++){
  for(const i of round%2?[1,0]:[0,1]){
    const result=run(i?trace:original.trace,i?slingY:375)
    if(round>=2)times[i].push(result.ms)
    if(round===6)console.log(i?'Branch':'Main',result.hits,'hits, including',result.sideEntries,'side entries')
  }
}
const [before,after]=times.map(a=>a.sort((x,y)=>x-y)[2])
console.log(shots.length,'shots, median of 5 runs after 2 warmups')
console.log('Main',before.toFixed(1),'ms, branch',after.toFixed(1),'ms, ratio',(before/after).toFixed(2))
