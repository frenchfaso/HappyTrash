import * as T from 'three/webgpu'
import {batch,cast,unlit} from './scenery.js'

const cream=0xfffbe6,navy=0x162d50,lemon=0xffd130,coral=0xff394b,aqua=0x05cccc
const tau=2*Math.PI

// Local +X is the direction of travel. The hips are the origin of the gait.
export function passerby(running){
 const person=new T.Group(),body=new T.Group()
 person.add(body)
 const skin=running?0xb75c36:0xf49356,hair=running?0x401c36:0x9d4623
 const top=running?coral:skin,shorts=running?navy:0x008aba
 const chest=batch(body,cast),head=batch(body,cast)
 chest.ball(shorts,0,1,0,8,7,10)
 chest.loft(top,[[2,8,9],[7,7.8,9],[13,7.1,8.6,1],[20,9.3,11,2],[24,8.2,12,1],[27,6.6,9,1],[29,4,5,2]])
 chest.loft(running?cream:navy,[[25,5,6],[27,6,6],[28,4,5]],2)
 if(!running){
  chest.pole(navy,[9,21,0],[6,27,6],.55)
  chest.ball(lemon,11,20,0,1.1,1.7,1.4)
 }
 chest.ball(skin,3,29,0,4.7,6,5)
 chest.pole(running?lemon:navy,[0,3,0],[0,5,0],9.5)
 if(running){
  chest.loft(cream,[[11,7.6,9.2,1],[13,7.8,9.1,1],[14,7.9,9.4,1]])
  chest.pole(cream,[10,18,0],[9,24,0],.65)
 }
 chest.finish()
 head.loft(skin,[[-3,0,0,5],[-2,5,5,5],[2,9,8.9,3],[6,10.6,10,2],[11,10.2,10.1,2],[17,8,8,2],[20,0,0]])
 head.ball(skin,12,6,0,2.9,2,2.6)
 head.ball(hair,-2,11,0,10,10,10.4)
 for(const k of [-1,1]){
  head.ball(skin,0,6,k*9.7,2.2,2.9,1.4)
  head.pole(hair,[9,2,k*5],[11,3,k*3],.48)
  head.pole(navy,[0,9,k*10],[9,9,k*7],1)
  head.ball(navy,9,9,k*6.8,5,4,3.8)
  head.ball(0x087d99,10,9,k*7,4.4,3.2,3.7)
  head.ball(cream,10,10,k*10.4,1,.8,.55)
  head.pole(0x74ecfa,[7,9,k*10],[9,11,k*10],.42)
  head.ball(running?0xd66840:0xfd8252,7,4.7,k*8,2.1,1.2,1)
  if(running)head.ball(lemon,1,4.5,k*11,1.2,1.2,1.2)
 }
 let pony
 if(running){
  head.ball(aqua,1,16,0,12,6,11.4)
  head.ball(lemon,10,14,0,9,1.4,10.7)
  head.ball(cream,1,21.5,0,1.8,1,1.8)
  for(const k of [-1,1]){
   head.pole(cream,[5,16,k*10.7],[1,19,k*10.4],.63)
   head.pole(cream,[0,16,k*11.4],[-3,18,k*10.8],.63)
  }
  const tail=batch(body,cast)
  tail.ball(lemon,0,0,0,3,3,4)
  tail.loft(hair,[[-17,0,0,-13],[-12,4,3,-11],[-7,6,4.5,-8],[-1,5,5,-5],[2,2,2,-3],[3,0,0,-4]])
  pony=tail.finish()
 }else{
  for(let i=0;i<7;i++)head.ball(i%2?0xffba39:0xff9a22,-8+i*3,16+3*Math.sin(i*.65),Math.sin(i*3)*6,5,5+i%3,9)
  head.ball(0xff9a22,-6,9,0,6,8,11)
  // The shortboard rides in the crook of the arm. Wood stringer, curved
  // rails, dipped tail and a three-fin cluster, all in the same rigid batch.
  const deck=batch(body,cast)
  const shape=[[-55,0,0],[-54,6,1.4],[-47,9.4,2.3],[-32,12.1,3],[-8,14.7,3.8],[13,14.5,3.6],[31,12,3],[48,7.4,2],[60,0,0]]
  // Paint onto the hull vertices. Parallel overlays clip on a curved deck.
  deck.loft(cream,shape,0,0,0,-Math.PI/2)
  const hull=deck.finish()
  const {color,position}=hull.geometry.attributes
  const paint=new T.Color()
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),z=position.getZ(i)
   const pigment=x<-46?coral:x<-31?navy:x<-7?0x008fb4:x<14?0x00b8c5:aqua
   paint.setHex(z<1.6?cream:pigment)
   color.setXYZ(i,paint.r,paint.g,paint.b)
  }
  deck.pole(0xffe6a3,[-48,0,3.8],[47,0,3.8],.59)
  for(const [i,c] of [navy,lemon,coral].entries()){
   const x=-29+7*i
   deck.face(c,x,-11,4.1,x+13,11,4.1,x+19,11,4.1,x,-11,4.1,x+19,11,4.1,x+6,-11,4.1)
  }
  for(const k of [-1,0,1]){
   const x=k?-42:-52,y=k*5
   deck.face(navy,x,y,2,x+10,y,2,x-2,y+2,12)
   deck.pole(navy,[x,y,2],[x-2,y+2,12],.8)
  }
  deck.ball(lemon,29,2,3.25,6,6,1.2)
  deck.ball(coral,29,2,3.56,4.3,4.3,1.2)
  deck.pole(cream,[21,1,4.7],[39,1,4.7],.78)
  const surf=deck.finish()
  surf.add(hull)
  surf.rotation.z=.095
  surf.position.set(0,3,16)
  const grip=batch(body,cast)
  grip.ball(skin,2,23,10,5,5,5)
  grip.pole(skin,[2,23,10],[0,20,23],4)
  grip.ball(skin,0,20,23,4,4,4)
  grip.pole(skin,[0,20,23],[-5,6,26],3.7)
  grip.ball(skin,-5,6,26,3.8,3.8,3.8)
  grip.pole(skin,[-5,6,26],[6,-10,21],3.2)
  grip.ball(skin,7,-10,20,4,4,4)
  grip.pole(aqua,[2,-4,23],[4,-7,22],3.48)
  for(let i=0;i<3;i++)grip.ball(skin,6+1.6*i,-11.6,18,1,2.1,1.8)
  grip.finish()
 }
 const face=head.finish(),limbs=[]
 for(const k of [-1,1]){
  const thigh=batch(person,cast),shin=batch(person,cast)
  const hem=running?9:15
  thigh.loft(skin,[[-21,3.6,3.6],[-17,4,4],[-10,4.8,4.6],[-4,5,4.9]])
  thigh.loft(shorts,[[-hem,5.3,5.2],[-hem+3,5.4,5.1],[-3,6,5.4],[1,5.8,5.3]])
  thigh.pole(cream,[-2,-hem+1,k*4.9],[-2,-1,k*5],.71)
  thigh.pole(running?aqua:lemon,[0,-hem,0],[0,-hem+2,0],5.5)
  thigh.ball(skin,0,-21,0,4,4,4)
  shin.loft(skin,[[-21,2.4,2.6],[-15,2.6,2.6],[-8,3.9,3.6,-.65],[-4,3.6,3.5,-.4],[0,3.4,3.3]])
  if(running)shin.pole(cream,[0,-12,0],[0,-18,0],3.5)
  const shoe=batch(person,cast)
  shoe.ball(running?aqua:skin,2,-1,0,7,2.8,3.8)
  if(running){
   shoe.ball(cream,2,-3,0,7.5,1.3,4)
   shoe.ball(coral,-2,0,0,2.7,2.6,3.7)
   shoe.pole(lemon,[0,-1.7,k*3.8],[4,.3,k*3.7],.9)
   for(let j=0;j<2;j++)shoe.pole(cream,[3+j*2,1.3-j*.25,2],[3+j*2,1.3-j*.25,-2],.54)
  }
  let arm,elbow
  if(running||k<0){
   const b=batch(body,cast)
   b.ball(skin,0,0,0,4.2,4.2,4.2)
   b.loft(skin,[[-16,3.2,3.2],[-10,3.6,3.5],[-4,4,4],[0,3.9,4]])
   b.ball(skin,0,-16,0,3.4,3.4,3.4)
   arm=b.finish()
   const lower=batch(arm,cast)
   lower.loft(skin,[[-15,2.4,2.5],[-11,2.6,2.7],[-4,3.3,3.1],[0,3.2,3.2]])
   lower.ball(skin,0,-16,0,3.5,4.4,3.4)
   lower.ball(skin,2.8,-15,1,1.6,2.4,1.7)
   if(running){
    lower.pole(navy,[0,-9,0],[0,-12,0],3.25)
    lower.ball(aqua,0,-10.5,k*3,1.7,1.8,.7)
   }
   elbow=lower.finish()
   elbow.position.y=-16
   arm.position.set(1,22,k*11)
  }
  limbs.push({k,arm,elbow,upper:thigh.finish(),lower:shin.finish(),foot:shoe.finish()})
 }
 function stride(t,speed){
  // Match horizontal foot travel to the ground during the planted part of a step.
  const length=running?114:69,plant=running?.34:.51
  const cycle=t*speed/length,a=cycle*tau
  const lift=.5-.5*Math.cos(2*(a-Math.PI*plant))
  const hip=running?37+5*lift:39.6+2*lift
  body.position.set(0,hip,Math.sin(a)*1.12)
  body.rotation.y=.115*Math.cos(a+.46)
  body.rotation.z=running?-.15+.036*Math.cos(2*a):.024*Math.sin(a)
  face.position.set(3,29,0)
  face.rotation.set(.05*Math.sin(a),-.18*Math.sin(t*1.6)-body.rotation.y,-.56*body.rotation.z+.045*Math.sin(2*a-.7))
  if(pony){pony.position.set(-8,43,1.8*Math.sin(a));pony.rotation.z=.39*Math.sin(2*a-.9)-.18}
  for(const {k,arm,elbow,upper,lower,foot} of limbs){
   const p=(cycle+(k>0?.5:0))%1
   const swing=Math.max(0,(p-plant)/(1-plant)),arc=Math.sin(Math.PI*swing)
   // Match velocity on toe-off and at the next heel strike.
   const x=length*(plant*.5-p+swing*swing*(3-2*swing))
   const y=(running?4.3:3.8)+arc*(running?20-8*Math.sin(tau*swing):7)
   const d=Math.hypot(x,hip-y)
   const angle=Math.atan2(x,hip-y)+Math.acos(Math.min(1,d/42))
   upper.position.set(0,hip,k*5);upper.rotation.z=angle
   lower.position.set(21*Math.sin(angle),hip-21*Math.cos(angle),k*5)
   lower.rotation.z=Math.atan2(x-lower.position.x,lower.position.y-y)
   foot.position.set(x,y,k*5);foot.rotation.z=arc*((running?1.5:1.04)*swing-(running?1.43:.88))
   if(arm){
    const phase=tau*p+Math.PI*(.5-plant)
    arm.rotation.z=(running?-.58:-.17)-(running?.68:.43)*Math.cos(phase)
    elbow.rotation.z=(running?1.56:.3)-(running?.21:.12)*Math.cos(phase-.48)
   }
  }
 }
 return {person,stride,limbs}
}

// Far offshore, behind the foils. Rotate the whole rig about the control bar
// so both lines stay attached to the tips even when the kite dives.
export function kitesurfer(root,W,depth,level){
 const course=new T.Group(),rider=new T.Group(),rig=new T.Group()
 root.add(course);course.add(rider);rider.add(rig)
 course.scale.setScalar(.41)
 rig.position.set(4,23,0)
 const b=batch(rider),wing=batch(rig,unlit)
 b.ball(lemon,0,1,0,21,2.4,5)
 for(const k of [-1,1]){
  b.pole(navy,[k*8,2,0],[k*6+3,10,0],2.4)
  b.pole(navy,[k*6+3,10,0],[-8,14,0],2.5)
  b.pole(navy,[-12,23,0],[4+k*5,23,0],1.6)
 }
 b.pole(coral,[-8,14,0],[-13,24,0],4)
 b.ball(navy,-15,29,0,4,4,4)
 const spray=batch(course,unlit)
 for(const k of [-1,1])spray.face(cream,-9,0,0,-74,1,k*9,-18,5,0)
 for(let i=0;i<8;i++)spray.ball(cream,-14-i*4,2+i%3*3,i%4*2,4,1.3,1.3)
 const wake=spray.finish()
 b.finish()
 const panel=(a,r)=>[r*Math.sin(a),368+r*Math.cos(a),8*Math.cos(a)]
 for(let i=0;i<12;i++){
  const a=i*.23-1.38,d=a+.23
  const color=i===2||i===9?cream:i<2||i>9?navy:i===5||i===6?lemon:coral
  const p=panel(a,58),q=panel(d,58),r=panel(a,33),s=panel(d,33)
  wing.face(color,...p,...q,...r,...q,...s,...r)
  wing.pole(navy,p,q,1.9)
 }
 for(const k of [-1,1])wing.pole(0x456182,[k*5,0,0],panel(k*1.38,46),1.1)
 wing.finish()
 return t=>{
  const u=(.47+level*.19+t*32/(W+680))%1
  const cycle=(t+level*3)%11
  const air=Math.min(1,cycle/1.53),jump=4*air*(1-air)
  const splash=Math.max(0,1-Math.abs(cycle-1.68)*4)
  course.position.set(500+(u-.5)*(W+680),-13+Math.sin(4*t),-depth*.86)
  rider.position.y=jump*84
  rider.rotation.z=jump*(.6-air)*1.4
  wake.scale.set(1+.12*Math.sin(10*t),1+splash*2,1+splash)
  wake.visible=jump<.09
  rig.rotation.z=(1-jump)*(-.42+.35*Math.sin(t*.84)+.06*Math.sin(t*2.1))-rider.rotation.z
 }
}
