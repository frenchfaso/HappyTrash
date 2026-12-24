import {performance} from 'node:perf_hooks'
import {stages} from '../src/rules.js'
import {trace,maxPullX,maxPullY} from '../src/physics.js'

const shots=[]
for(const stage of stages){
  for(const xs of stage.stops?.map(x=>[x])??[stage.xs]){
    const s={...stage,xs}
    for(const start of [0,.45,.82,1.33,1.78]){
      for(let u=12;u<=maxPullX;u+=2)for(let v=15;v<=maxPullY;v+=2){
        shots.push({s,u,v,start})
      }
    }
  }
}

const times=[]
let hits
for(let round=0;round<7;round++){
  hits=0
  const started=performance.now()
  for(const {s,u,v,start} of shots){
    if(trace(s,u,v,start).hit>=0)hits++
  }
  if(round>=2)times.push(performance.now()-started)
}
console.log(shots.length,'shots,',hits,'hits across',stages.length,'levels')
console.log('Median of 5 runs after 2 warmups:',times.sort((a,b)=>a-b)[2].toFixed(1),'ms')
