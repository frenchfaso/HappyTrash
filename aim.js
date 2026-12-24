import {minPull,maxPullX,maxPullY} from './physics.js'

// On a small screen spread fine adjustments over more of the available
// finger travel. Still allow a full pull starting on the sling.
export function beginDrag(event,unit,height){
 const touch=event.pointerType==='touch'
 const scale=touch?Math.max(unit,Math.min(.8,height/430)):unit
 return {id:event.pointerId,x:event.clientX,y:event.clientY,scale,touch,travel:0}
}

export function updateDrag(drag,event,release=false){
 const dx=drag.x-event.clientX,dy=event.clientY-drag.y
 // A fingertip can roll slightly on lift. Keep the last preview unless
 // the gesture is still moving or the user has pulled back to cancel.
 if(release&&drag.touch&&dx>=minPull*drag.scale&&drag.dx>=minPull*drag.scale&&
    Math.hypot(dx-drag.dx,dy-drag.dy)<=2.5)return null
 drag.dx=dx
 drag.dy=dy
 drag.travel=Math.max(drag.travel,Math.abs(dx),Math.abs(dy))
 if(drag.travel<3)return null
 return [dx/drag.scale,dy/drag.scale]
}

export function clampAim(aim,u,v){
 aim[0]=Math.max(0,Math.min(maxPullX,u))
 aim[1]=Math.max(0,Math.min(maxPullY,v))
}
