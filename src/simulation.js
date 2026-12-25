import {spitAt} from './rejection.js'
import {releaseDelay,trace,minPull} from './physics.js'
import {recovery,scoreShot,nextShot} from './rules.js'

// Keep the exact prediction until the input or a moving obstacle changes.
// Never cache across a shot, since the next stage may contain fewer props.
export function prediction(g){
  const [u,v] = g.aim
  const p = g.preview
  if(p && p.u===u && p.v===v && (!p.moving || p.start===g.time))return p.path
  const path = trace(g.stage,u,v,g.time)
  g.preview = {u,v,start:g.time,moving:g.stage.blocks.some(b=>b[4]),path}
  return path
}

export function launch(g){
  if(g.phase!=='aim')return false
  if(g.aim[0]<minPull){
    g.aim=[0,0]
    return false
  }
  g.path=prediction(g)
  g.preview=null
  g.phase='flight'
  g.t=-releaseDelay
  g.gelatoSound=g.collected
  g.scoops=0
  return true
}

// Clock steps are independent of the renderer. Carry the unused portion
// of the landing frame into recovery, even when a frame is delayed.
export function advance(g,dt,events){
  g.time+=dt
  if(g.phase==='flight'){
    g.t+=dt
    if(!g.ball)for(let i=0;i<g.path.gelatoAt.length;i++){
      if(!(g.gelatoSound&(1<<i))&&g.t>=g.path.gelatoAt[i]){
        g.gelatoSound|=1<<i
        events.gelato(i,g.scoops++)
      }
    }
    if(g.t<g.path.t)return
    g.delay=g.t-g.path.t
    g.t=g.path.t
    g.phase='result'
    scoreShot(g)
    events.land()
  }else if(g.phase==='result'){
    const before=g.delay
    g.delay+=dt
    if(g.hit>=0&&!g.correct&&before<spitAt&&g.delay>=spitAt)events.spit?.()
  }
  if(g.phase!=='result'||g.delay<recovery(g))return
  if(!g.ball&&g.index===g.items.length-1){
    events.finish()
    return
  }
  const elapsed=g.delay-recovery(g)
  nextShot(g)
  g.loaded-=elapsed
  events.ready()
}
