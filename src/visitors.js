import * as T from 'three'
import {batch,cast,unlit} from './scenery'
import {board} from './models'
import {batchModel} from './batching'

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
 chest.ball(top,1,15,0,8.5,16,10)
 chest.ball(top,2,22,0,8.5,8,12)
 chest.ball(skin,3,29,0,4.7,6,5)
 chest.pole(running?lemon:navy,[0,3,0],[0,5,0],9.5)
 if(running)chest.pole(cream,[1,11,0],[1,14,0],9.3)
 chest.finish()
 head.ball(skin,2,8,0,10.6,11.3,10)
 head.ball(skin,12,6,0,2.9,2,2.6)
 head.ball(hair,-2,11,0,10,10,10.4)
 for(const k of [-1,1]){
  head.ball(skin,0,6,k*9.7,2.2,2.9,1.4)
  head.pole(hair,[9,2,k*5],[11,3,k*3],.48)
  head.pole(navy,[0,9,k*10],[9,9,k*7],1)
  head.ball(navy,9,9,k*6.8,5,4,3.8)
  head.ball(0x087d99,10,9,k*7,4.4,3.2,3.7)
  head.ball(cream,10,10,k*10.4,1,.8,.55)
 }
 let pony
 if(running){
  head.ball(aqua,1,16,0,12,6,11.4)
  head.ball(lemon,10,14,0,9,1.4,10.7)
  const tail=batch(body,cast)
  tail.ball(lemon,0,0,0,3,3,4)
  tail.ball(hair,-6,-2,0,6,5,5)
  tail.ball(hair,-10,-7,0,5,6,4)
  tail.ball(hair,-14,-10,0,4,3,3)
  pony=tail.finish()
 }else{
  for(let i=0;i<7;i++)head.ball(i%2?0xffba39:0xff9a22,-8+i*3,16+3*Math.sin(i*.65),Math.sin(i*3)*6,5,5+i%3,9)
  head.ball(0xff9a22,-6,9,0,6,8,11)
  const surf=batchModel(board(29,116,1))
  surf.rotation.z=-1.47
  surf.position.set(-58,-3,15)
  body.add(surf)
  const grip=batch(body,cast)
  grip.ball(skin,2,23,10,5,5,5)
  grip.pole(skin,[2,23,10],[0,20,23],4)
  grip.ball(skin,0,20,23,4,4,4)
  grip.pole(skin,[0,20,23],[-5,6,26],3.7)
  grip.ball(skin,-5,6,26,3.8,3.8,3.8)
  grip.pole(skin,[-5,6,26],[6,-9,24],3.2)
  grip.ball(skin,7,-10,22,4,4,4)
  grip.finish()
 }
 const face=head.finish(),limbs=[]
 for(const k of [-1,1]){
  const thigh=batch(person,cast),shin=batch(person,cast)
  const hem=running?9:15
  thigh.pole(skin,[0,-6,0],[0,-21,0],4)
  thigh.pole(shorts,[0,1,0],[0,-hem,0],5.3)
  thigh.pole(running?aqua:lemon,[0,-hem,0],[0,-hem+2,0],5.5)
  thigh.ball(skin,0,-21,0,4,4,4)
  shin.pole(skin,[0,0,0],[0,-19,0],3.1)
  shin.ball(skin,0,-6,0,3.8,7,3.7)
  if(running)shin.pole(cream,[0,-12,0],[0,-18,0],3.5)
  const shoe=batch(person,cast)
  shoe.ball(running?aqua:skin,2,-1,0,7,2.8,3.8)
  if(running)shoe.ball(cream,2,-3,0,7.5,1.3,4)
  let arm
  if(running||k<0){
   const b=batch(body,cast),x=running?14:7,y=running?-12:-31
   b.ball(skin,0,0,0,4.2,4.2,4.2)
   b.pole(skin,[0,0,0],[0,-16,0],3.5)
   b.ball(skin,0,-16,0,3.6,3.6,3.6)
   b.pole(skin,[0,-16,0],[x,y,0],3)
   b.ball(skin,x,y,0,3.8,4,3.6)
   if(running)b.pole(navy,[8,-13.7,0],[11,-12.8,0],3.45)
   arm=b.finish()
   arm.position.set(1,22,k*11)
  }
  limbs.push({k,arm,upper:thigh.finish(),lower:shin.finish(),foot:shoe.finish()})
 }
 function stride(t,speed){
  // Match horizontal foot travel to the ground during the planted part of a step.
  const length=running?114:69,plant=running?.34:.51
  const cycle=t*speed/length,a=cycle*tau
  const lift=.5-.5*Math.cos(2*(a-Math.PI*plant))
  const hip=running?38+5*lift:40+2*lift
  body.position.y=hip
  body.rotation.z=running?-.15+.036*Math.cos(2*a):.024*Math.sin(a)
  face.position.set(3,29,0)
  face.rotation.set(0,-.18*Math.sin(t*1.6),-.55*body.rotation.z)
  if(pony){pony.position.set(-8,43,0);pony.rotation.z=.46*Math.sin(2*a-.9)}
  for(const {k,arm,upper,lower,foot} of limbs){
   const p=(cycle+(k>0?.5:0))%1
   const swing=Math.max(0,(p-plant)/(1-plant)),arc=Math.sin(Math.PI*swing)
   const x=(.5*length*plant)*(p<plant?1-2*p/plant:-Math.cos(Math.PI*swing))
   const y=(running?4:3)+arc*(running?20-8*Math.sin(tau*swing):7)
   const d=Math.hypot(x,hip-y)
   const angle=Math.atan2(x,hip-y)+Math.acos(Math.min(1,d/42))
   upper.position.set(0,hip,k*5);upper.rotation.z=angle
   lower.position.set(21*Math.sin(angle),hip-21*Math.cos(angle),k*5)
   lower.rotation.z=Math.atan2(x-lower.position.x,lower.position.y-y)
   foot.position.set(x,y,k*5);foot.rotation.z=-arc*(running?.95:.53)
   if(arm)arm.rotation.z=(running?-.62:-.17)-(running?.74:.43)*Math.cos(tau*p+Math.PI*(.5-plant))
  }
 }
 return {person,stride}
}

// Far offshore, behind the foils. Rotate the whole rig about the control bar
// so both lines stay attached to the tips even when the kite dives.
export function kitesurfer(root,W,depth,level){
 const rider=new T.Group(),rig=new T.Group()
 root.add(rider);rider.add(rig)
 rider.scale.setScalar(.41)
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
 b.face(cream,-9,0,0,-74,1,9,-18,5,0)
 b.face(cream,-8,0,0,-62,1,-7,-28,3,0)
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
  rider.position.set(500+(u-.5)*(W+680),-13+Math.sin(4*t),-depth*.86)
  rig.rotation.z=-.42+.37*Math.sin(t*.84)+.06*Math.sin(t*2.1)
 }
}
