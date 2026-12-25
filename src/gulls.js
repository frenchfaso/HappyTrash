import * as T from 'three'
import {batch,cast} from './scenery.js'

const white=0xfffef5,grey=0xa3bdd4,ink=0x203147,red=0xff5124
function gull(){
 const bird=new T.Group(),body=batch(bird,cast),face=batch(bird,cast)
 body.ball(white,0,13,0,15,9,8)
 body.ball(grey,-4,16,0,14,6,8.5)
 body.ball(white,-15,14,0,10,2,6)
 face.ball(white,0,0,0,9,9,8)
 face.ball(red,10,-1,0,5.8,1.8,2.4)
 face.ball(0xb72d20,9,-2,0,4,.9,2)
 const wings=[]
 for(const k of [-1,1]){
  body.pole(red,[k*2,8,k*3],[k*2,1,k*3],1)
  body.ball(red,2+k*2,1,k*3,3,1,1.9)
  body.ball(ink,-13,15,k*6,8,2,1.6)
  face.ball(ink,-4,1,k*7,1.4,2,1)
  face.ball(ink,3,1,k*7,2,2.4,1.4)
  face.ball(white,3.6,2,k*8.2,.72,.72,.48)
  const wing=batch(bird,cast)
  wing.face(grey,-11,0,0,6,0,0,6,3,k*22,-11,0,0,6,3,k*22,-8,3,k*22)
  wing.face(white,-8,3,k*22,6,3,k*22,-5,1,k*34)
  wing.face(ink,-8,3,k*22,-5,1,k*34,-15,0,k*42)
  const mesh=wing.finish()
  mesh.position.set(0,16,k*4)
  wings.push(mesh)
 }
 body.finish()
 const head=face.finish()
 bird.traverse(o=>{if(o.isMesh)o.castShadow=true})
 function pose(t,flap,startled){
  head.position.set(10,22+Math.sin(4*t)+3*startled,0)
  head.rotation.set(0,.62*Math.sin(2*t)*(1-flap),.16*Math.sin(5*t)+.5*startled)
  for(const wing of wings){
   wing.visible=flap>0
   wing.scale.z=flap
   wing.rotation.x=-Math.sign(wing.position.z)*(.25+.86*Math.sin(17*t))
  }
 }
 return {bird,pose}
}

const clamp=x=>Math.max(0,Math.min(1,x))
// The bird lives entirely in the renderer. Never change shot or block state.
export function makeGulls(scene,random=Math.random){
 const {bird,pose}=gull()
 scene.add(bird)
 bird.visible=false
 let stage,perch,direction,arrival,departure,next,turn,fromX,fromY,hit,alarm
 let lastShot,lastX,lastY
 function leave(t,panic){
  fromX=bird.position.x
  fromY=-bird.position.y
  turn=t
  alarm=panic
  perch=null
 }
 return function update(g,width,shot,x,y){
  if(!g){
   bird.visible=false
   stage=null
   return
  }
  const t=g.time
  if(stage!==g.stage){
   stage=g.stage
   next=t+.35+random()*1.5
   bird.visible=false
   lastShot=null
  }
  const edge=width*.5+130
  if(!bird.visible&&t>=next){
   const choices=stage.blocks.filter(b=>!b[4])
   perch=choices[Math.floor(random()*choices.length)]
   direction=random()<.5?1:-1
   fromX=446-direction*edge
   fromY=90+random()*75
   turn=t
   hit=-Infinity
   alarm=false
   arrival=t+2.6
   departure=arrival+4+random()*5
   bird.visible=true
   bird.rotation.y=direction>0?-.32:Math.PI+.32
  }
  if(!bird.visible)return
  let flap=1,tilt=0
  if(perch){
   const [left,top,w,h,,type]=perch
   const destX=left+w*(type==='sail'?.18:.5)
   const destY=top+(type==='post'?h*.01:type==='buoy'?h*.05-w*.21:0)
   const q=clamp((arrival-t)/2.6)
   bird.position.set(destX+(fromX-destX)*q**1.45,-destY+(destY-fromY)*q+42*Math.sin(q*Math.PI),0)
   flap=clamp(q*9)
   tilt=-.21*Math.sin(q*Math.PI)
   if(!stage.blocks.includes(perch)||t>=departure)leave(t,t<departure)
  }
  if(!perch){
   // A brief startle before takeoff lets an incoming direct hit register.
   const dt=Math.max(0,t-turn-(alarm?.09:0))
   const speed=alarm?380:285
   bird.position.set(fromX+direction*speed*dt,-fromY+Math.min(195,fromY-55)*(1-Math.exp(-dt*2))+8*Math.sin(4*dt),0)
   tilt=alarm?.66*Math.exp(-dt*3):.12
   if(alarm)flap=clamp((t-turn)*12)
   if((bird.position.x-446)*direction>edge){
    bird.visible=false
    next=t+4+random()*8
    return
   }
  }
  if(shot){
   // Test the whole rendered segment, including frames skipped on slow devices.
   const dx=lastShot===shot?lastX-x:0,dy=lastShot===shot?lastY-y:0
   const bx=bird.position.x-x,by=-bird.position.y-16-y
   const f=clamp((bx*dx+by*dy)/(dx*dx+dy*dy||1))
   const distance=Math.hypot(bx-f*dx,by-f*dy)
   if(distance<82&&!alarm)leave(t,true)
   if(distance<37&&hit===-Infinity)hit=t
   lastX=x;lastY=y
  }
  lastShot=shot
  const spin=clamp((t-hit)/.56)
  bird.rotation.z=tilt+(spin<1?Math.PI*2*spin*(2-spin):0)
  pose(t,flap,1-spin)
 }
}
