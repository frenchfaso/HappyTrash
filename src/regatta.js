import * as T from 'three/webgpu'
import {batch,unlit} from './scenery.js'

const navy=0x143551,white=0xfffce9,foam=0xd6fff9

// Each rig pivots at the universal joint, or between the rider's hands.
// Spray stays at lake level even when the foil rises on its mast.
function craft(root,type,i,wakes){
 const color=[0xff392a,0x04d6b7,0xffcb16,0xff7629,0x76da23][i%5]
 const track=new T.Group(),deck=new T.Group()
 root.add(track);track.add(deck)
 const b=batch(deck),cloth=batch(deck),wake=new T.Object3D()
 let x=0,y=6
 if(!type){
  b.loft(navy,[[-32,0,0],[-29,3,6],[1,5,8],[26,3,6],[34,0,0]],0,4,0,-Math.PI/2)
  b.box(white,-2,7,0,56,2,13)
  b.box(white,-6,10,0,21,6,9)
  for(let j=0;j<3;j++)b.box(navy,-13+j*6,11,4.6,4,3,1)
  b.pole(navy,[0,3,0],[0,86,0],.92)
  b.pole(navy,[-27,15,0],[0,15,0],.72)
  cloth.face(white,-26,10,0,-2,77,0,-2,10,0)
  cloth.face(white,3,62,0,25,9,0,3,9,0)
  cloth.face(color,3,62,1,14,35,1,3,35,1)
  cloth.face(color,-2,39,1,-17,35,1,-2,24,1)
  cloth.face(color,0,80,0,-16,76,0,0,72,0)
 }else{
  b.ball(white,0,3,0,24,2.4,7)
  b.ball(color,1,4,0,21,1.8,6)
  if(type>=2){
   b.pole(navy,[-5,2,0],[-6,-20,0],1.6)
   b.ball(navy,-5,-19,0,9,1,4)
  }
  for(const k of [-1,1]){
   b.pole(navy,[-6+k*7,5,k*2],[-8+k*5,14,k*2],2.2)
   b.pole(navy,[-8+k*5,14,k*2],[-15,18,0],2.5)
   b.pole(navy,[-9,28,k*3],[4+k*3,30,k*2],1.7)
  }
  b.pole(navy,[-15,18,0],[-9,28,0],4)
  b.pole(color,[-13,21,0],[-9,27,0],4.6)
  b.ball(0xe28c55,-8,34,0,4.1,4.4,4)
  b.ball(navy,-9,36,0,4.6,3,4.6)
  if(type===3){
   x=4;y=30
   cloth.pole(navy,[0,0,0],[0,19,0],1.6)
   for(const k of [-1,1]){
    cloth.pole(navy,[0,21,0],[26*k,15,0],2.35)
    cloth.pole(navy,[26*k,15,0],[32*k,4,0],1.65)
    cloth.face(color,0,21,0,26*k,15,0,0,8,7,26*k,15,0,32*k,4,0,0,8,7)
    cloth.face(white,k*16,17,1,k*21,16,1,k*25,6,3)
   }
  }else{
   x=8
   cloth.pole(navy,[0,0,0],[-13,61,0],1.65)
   const top=[-13,61,0],heel=[0,0,0],clew=[21,16,0],belly=[2,26,4]
   cloth.face(color,...top,...heel,...belly,...belly,...heel,...clew)
   cloth.face(white,...top,...belly,...clew)
   cloth.face(color,...top,3,40,2,-7,37,2)
   cloth.pole(navy,[-5,24,2],clew,1)
   cloth.pole(navy,top,clew,.74)
  }
 }
 b.finish()
 const sail=cloth.finish()
 sail.position.set(x,y,0)
 const dir=i%2?-1:1
 track.rotation.y=dir<0?Math.PI:0
 track.scale.setScalar((type?.8:.92)-i*.065)
 return (t,x,z)=>{
  const wave=Math.sin(t*2.35+i)
  track.position.set(x,-13,z)
  deck.position.y=(type>=2?11+3*wave:wave)
  deck.rotation.z=.048*Math.sin(t*2.35+i+.83)
  sail.rotation.z=(type===3?.27:type?.105:.017)*Math.sin(t*1.8+i)
  sail.rotation.y=.27*Math.sin(t*1.3+i)
  wake.position.copy(track.position)
  wake.quaternion.copy(track.quaternion)
  wake.scale.set(1+.12*wave,1+.39*Math.sin(6*t+i),.96+.23*wave).multiplyScalar(track.scale.x)
  wake.updateMatrix()
  wakes.setMatrixAt(i,wake.matrix)
 }
}

// One instanced draw for all surface streaks. Keep the low-poly droplets
// independent of the pitches of their boards.
export function regatta(root,W,depth,level,rand){
 const spray=batch(new T.Group(),unlit)
 for(const k of [-1,1]){
  spray.face(foam,-8,1,0,-65,0,14*k,-21,1,k*6)
  for(let j=0;j<6;j++){
   const x=-10-j*7,y=j%3,z=k*(2+j*1.6),r=6-j*.68
   spray.face(foam,x-r,y,z,x,y+1.6,z,x+r,y,z,x-r,y,z,x,y-1.6,z,x+r,y,z)
  }
 }
 const wakes=new T.InstancedMesh(spray.finish().geometry,unlit,7)
 wakes.instanceMatrix.setUsage(T.DynamicDrawUsage)
 wakes.frustumCulled=false
 root.add(wakes)
 const fleet=Array.from({length:7},(_,i)=>{
  const type=(i+level)%4
  const move=craft(root,type,i,wakes)
  const z=-depth*(.33+.083*i)
  return {move,z,start:rand(),speed:(type?26:9)+rand()*12}
 })
 return t=>{
  fleet.forEach(({move,z,start,speed},i)=>{
   const dir=i%2?-1:1
   move(t,500+dir*(((start+t*speed/(W+190))%1)-.5)*(W+190),z)
  })
  wakes.instanceMatrix.needsUpdate=true
 }
}
