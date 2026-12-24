// Fixed play plane, world units and seconds. Positive Y points down.
export const slingX = 180, slingY = 358, groundY = 494
export const gravity = 700, power = 6, releaseDelay = .12
export const minPull = 10, maxPullX = 144, maxPullY = 112
export const miss = -1, obstacle = -2, wall = -3
const floorContact = groundY - 28, outX = 1020
const step = 1 / 240, padding = 13, gelatoRadius = 33

const height = (vy,t) => slingY + t * (gravity * .5 * t - vy)
export const top = (b,time) => b[1] + (b[4] ? b[4] * Math.sin(time * 2.7) : 0)
export const rimY = (stage,i) => groundY - stage.w - stage.lifts[i]
export const impactSpeed = (u,v,t) => Math.hypot(u * power, t * gravity - v * power)

export function point(u,v,t,out = [0,0]){
  out[0] = slingX + u * power * t
  out[1] = height(v * power,t)
  return out
}

// Ease from full tension at -releaseDelay to zero at the launch point.
// The derivative at release matches the ballistic velocity.
export function tensionAt(t){
  const remaining = Math.min(1,Math.max(0,-t / releaseDelay))
  const slope = power * releaseDelay
  return remaining * (slope + remaining * (3 - 2*slope + remaining * (slope - 2)))
}

function descendingTime(vy,y){
  const discriminant = vy * vy + 2 * gravity * (y - slingY)
  return discriminant > 0 ? (vy + Math.sqrt(discriminant)) / gravity : Infinity
}

function touches(b,x,y,time){
  const w = b[2], h = b[3], dx = x - b[0], dy = y - top(b,time)
  if(dy < -padding || dy > h + padding) return false
  const cx = dx - w/2, cy = dy - h/2
  switch(b[5]){
    case 'board':
      return dy >= h - 12 - padding || (cx/(w*.5+padding))**2 + (cy/(h*.5+padding))**2 <= 1
    case 'ring':
      return cx*cx + cy*cy <= (w*.52+padding)**2
    case 'kite':
      // Diamond canopy. Its fluttering ribbon is decorative.
      return Math.abs(cx)/w + Math.abs(dy-h*.45)/h <= .71
    case 'sail':
    case 'wind': {
      // The mast and foot are solid. Leave the space below the clew open.
      const mast = w*.18
      if(dy >= h-13-padding || Math.abs(dx-mast) <= padding+2) return true
      const upper = mast + (dy-h*.04)*w*.77/(h*.64)
      const lower = mast + (h*.86-dy)*w*.77/(h*.18)
      return dx >= mast && dx <= Math.min(upper+padding*1.35, lower+padding*2.7)
    }
    case 'buoy':
      return dy >= h-6-padding || Math.abs(cx) <= .22*w+padding ||
        (cx/(w*.49+padding))**2 + ((dy-h*.30)/(h*.245+padding))**2 <= 1
    default:
      return true
  }
}

// Only curved or moving silhouettes and the gelato need local sampling.
// Clip to the X interval, reject arcs outside the vertical envelope,
// then refine the first contact to within 1/240/128 second.
function firstContact(b,stage,vx,vy,start,limit){
  const left = b ? b[0]-padding : stage.gelato[0]-gelatoRadius
  const right = b ? b[0]+b[2]+padding : stage.gelato[0]+gelatoRadius
  let lo = Math.max(0,(left-slingX)/vx)
  const hi = Math.min(limit,(right-slingX)/vx)
  if(lo > hi) return Infinity
  const low = b ? b[1]-b[4]-padding : stage.gelato[1]-gelatoRadius
  const high = b ? b[1]+b[3]+b[4]+padding : stage.gelato[1]+gelatoRadius
  const apex = Math.max(lo,Math.min(hi,vy/gravity))
  if(height(vy,apex)>high || Math.max(height(vy,lo),height(vy,hi))<low) return Infinity

  function inside(t){
    const x = slingX+vx*t, y = height(vy,t)
    if(b) return touches(b,x,y,start+t)
    const dx = x-stage.gelato[0], dy = y-stage.gelato[1]
    return dx*dx + dy*dy <= gelatoRadius*gelatoRadius
  }
  if(inside(lo)) return lo
  while(lo < hi){
    let end = Math.min(hi,lo+step)
    if(inside(end)){
      for(let j=0;j<7;j++){
        const mid = (lo+end)*.5
        if(inside(mid)) end = mid
        else lo = mid
      }
      return end
    }
    lo = end
  }
  return Infinity
}

// Solve events in chronological order. Entry requires crossing the
// horizontal mouth on descent. A side impact can never turn into a catch.
export function trace(stage,u,v,start=0){
  const vx = u*power, vy = v*power
  const floorTime = descendingTime(vy,floorContact)
  let t = Math.min(floorTime,(outX-slingX)/vx)
  let hit = miss, block = null, side = -1
  const halfMouth = stage.w*.42, halfBody = stage.w*.36
  for(let i=0;i<stage.xs.length;i++){
    const center = stage.xs[i], rim = rimY(stage,i)
    const entry = descendingTime(vy,rim)
    if(entry <= t && Math.abs(slingX+vx*entry-center) <= halfMouth){
      hit = i
      t = entry
      side = -1
    }
    const edge = (center-halfBody-slingX)/vx
    if(edge < t && height(vy,edge) > rim){
      hit = wall
      t = edge
      side = i
    }
  }
  for(const candidate of stage.blocks){
    const contact = firstContact(candidate,stage,vx,vy,start+releaseDelay,t)
    if(contact <= t){
      hit = obstacle
      block = candidate
      t = contact
      side = -1
    }
  }
  const gelato = firstContact(null,stage,vx,vy,start,t)
  return {hit,t,x:slingX+vx*t,y:height(vy,t),gelatoAt:gelato<=t ? gelato : null,block,side,
          floor:hit===miss && t===floorTime}
}

// A purely visual response after the single scored impact. Keep the
// horizontal direction on the ground, reverse it on a wall or obstacle.
export function rebound(path,u,v,age,ball=false){
  const restitution = ball ? .53 : .32
  const vx = u*power, vy = gravity*path.t-v*power
  const along = path.floor ? vx*.35 : -Math.min(240,vx*restitution)
  const up = path.floor ? Math.max(65,vy*restitution) : Math.min(215,92+Math.abs(vy)*.20)
  const flight = (up+Math.sqrt(up*up+2*gravity*Math.max(0,floorContact-path.y)))/gravity
  const t = Math.min(age,flight)
  const roll = Math.max(0,age-flight)
  const second = Math.min(roll,up*restitution*2/gravity)
  return {
    x:path.x+along*(t+.5*roll),
    y:path.y+t*(gravity*.5*t-up)+second*(gravity*.5*second-up*restitution)
  }
}
