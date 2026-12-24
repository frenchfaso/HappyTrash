import {indexBatch} from './geometry.js'
import {ridgeMaterial,cumulus,breeze,lampGlow} from './atmosphere'
import {batchModel} from './batching'
import {ground} from './terrain'
import {board} from './models'
import {makeWater} from './waves'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const up=new T.Vector3(0,1,0)
const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
const cast=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x454451,shininess:27})
const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const white=0xfffce9,navy=0x143551,red=0xff442a,teal=0x13d5c6,yellow=0xffc72b
// Cache primitive templates. A level contains hundreds of copies of the
// same stone, leaf, flower or pole. Only the transformed data is per scene.
const sphereShape=new T.SphereGeometry(1,16,12).toNonIndexed()
const pebbleShape=new T.IcosahedronGeometry(1,1)
const boxShape=new T.BoxGeometry(1,1,1).toNonIndexed()
const poleShape=new T.CylinderGeometry(1,1,1,7).toNonIndexed()
const identity=new T.Quaternion()
const unitScale=new T.Vector3(1,1,1)

function batch(parent,mat=material){
 const parts=[]
 const pos=new T.Vector3(),scale=new T.Vector3(),angle=new T.Quaternion()
 const from=new T.Vector3(),to=new T.Vector3(),dir=new T.Vector3()
 const matrix=new T.Matrix4(),color=new T.Color()
 const smooth=mat===cast
 const unshaded=mat===unlit||mat.isShaderMaterial
 function add(template,col,x,y,z,rotation=identity,size=unitScale){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',template.attributes.position.clone())
   if(smooth&&template.attributes.normal)geo.setAttribute('normal',template.attributes.normal.clone())
   matrix.compose(pos.set(x,y,z),rotation,size)
   geo.applyMatrix4(matrix)
   if(smooth&&!geo.attributes.normal)geo.computeVertexNormals()
   const n=geo.attributes.position.count,cs=new Float32Array(3*n)
   // The ridge palette is already interpolated in linear space.
   color.set(col)
   for(let i=0;i<n;i++)color.toArray(cs,3*i)
   geo.setAttribute('color',new T.BufferAttribute(cs,3))
   parts.push(geo)
 }
 function put(shape,col,x,y,z,rx=0,ry=0,rz=0){
   angle.setFromEuler(new T.Euler(rx,ry,rz,'ZYX'))
   add(shape.index?shape.toNonIndexed():shape,col,x,y,z,angle)
 }
 function box(col,x,y,z,w,h,d,ry=0){
   add(boxShape,col,x,y,z,ry?angle.setFromAxisAngle(up,ry):identity,scale.set(w,h,d))
 }
 function ball(col,x,y,z,w,h,d){
   add(smooth?sphereShape:pebbleShape,col,x,y,z,identity,scale.set(w,h,d))
 }
 function pole(col,a,b,r){
   from.fromArray(a);to.fromArray(b);dir.subVectors(to,from)
   scale.set(r,dir.length(),r)
   angle.setFromUnitVectors(up,dir.normalize())
   from.lerp(to,.5)
   add(poleShape,col,from.x,from.y,from.z,angle,scale)
 }
 function face(col,...xyz){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   add(g,col,0,0,0)
 }
 function finish(){
   const geo=mergeGeometries(parts)
   parts.length=0
   if(!smooth&&!unshaded)geo.computeVertexNormals()
   const obj=new T.Mesh(indexBatch(geo),mat)
   parent.add(obj)
   return obj
 }
 return {box,ball,pole,face,put,finish}
}
function sailor(type,i){
 const g=new T.Group(),{ball,face,pole,box,finish}=batch(g)
 const c=[red,teal,yellow,0xff7840,0x82e641][i%5]
 ball(type===0?navy:white,0,3,0,type?24:32,type?2.5:5,7)
 if(type===0){
 pole(navy,[0,3,0],[0,86,0],.9)
 face(white,-26,12,0,-2,83,0,-2,12,0)
 face(white,3,62,0,24,12,0,3,12,0)
 face(c,3,62,1,14,35,1,3,35,1)
 face(c,0,86,0,-16,82,0,0,78,0)
 }else{
 if(type>=2){box(navy,0,-3,0,2,20,3);ball(navy,0,-12,0,7,1,4)}
 pole(navy,[-12,5,0],[-13,17,0],2);pole(navy,[0,5,0],[-13,17,0],2)
 pole(navy,[-13,17,0],[-7,29,0],3.2);ball(0x513228,-6,34,0,3.8,4,4)
 pole(navy,[-8,28,2],[5,30,1],1.6)
 if(type===3){
 pole(navy,[-8,27,0],[-12,45,0],1.6)
 ball(c,-3,47,0,32,8,11)
 face(c,-34,47,0,-27,34,0,-6,49,6)
 face(c,27,47,0,21,34,0,3,47,8)
 pole(navy,[-30,45,6],[-4,53,8],2);pole(navy,[-4,53,8],[25,45,6],2)
 }else{
 pole(navy,[8,5,0],[-5,67,0],1.5)
 face(c,8,6,0,-5,67,0,29,22,0)
 face(white,1,36,1,13,44,1,18,37,1);face(white,1,36,1,18,37,1,3,28,1)
 pole(navy,[3,29,1],[29,22,1],.9)
 }
 }
 finish()
 return g
}
// The rider pushes down while straightening the legs. The board pitches
// up during recovery. Feet remain on the deck throughout each stroke.
function pumpFoil(root,W,depth,level){
 const rig=new T.Group(),deck=new T.Group(),body=new T.Group()
 root.add(rig);rig.add(deck);deck.add(body)
 const board=batch(deck)
 board.ball(0xeb4320,0,0,0,25,2.4,8)
 board.box(0xffdf42,-2,1.8,0,32,1,11)
 board.pole(navy,[-6,0,0],[-7,-31,0],1.6)
 board.pole(navy,[-18,-31,0],[6,-31,0],1)
 board.ball(navy,6,-31,0,6,1,17)
 board.ball(navy,-17,-31,0,3,1,6)
 board.finish()
 const rider=batch(body)
 rider.pole(navy,[0,0,0],[2,8,0],4.7)
 rider.pole(0xf53f3f,[1,5,0],[3,15,0],5.4)
 rider.pole(navy,[3,15,0],[4,20,0],2.7)
 rider.ball(0xf4a060,5,22,0,4.6,5.1,4.8)
 rider.ball(yellow,4.5,25,0,5.6,3.8,5.2)
 rider.box(navy,8.5,23,0,2,2,9)
 rider.finish()
 const legs=[],arms=[]
 for(const k of [-1,1]){
 const shoe=batch(deck)
 shoe.ball(navy,k*8+1,3,k*2,4,1.6,2.3);shoe.finish()
 const limb=()=>{const m=batch(deck);m.pole(navy,[0,0,0],[0,-12,0],2.2);m.ball(navy,0,0,0,2.3,2.3,2.3);return m.finish()}
 legs.push([k,limb(),limb()])
 const arm=batch(body)
 arm.pole(navy,[0,0,0],[k*10,-3,0],2)
 arm.pole(navy,[k*10,-3,0],[k*17,-7,0],1.55)
 arm.ball(0xffb375,k*17,-7,0,1.9,2,2)
 const part=arm.finish()
 part.position.set(3,14,k*4)
 arms.push([part,k])
 }
 const froth=batch(rig,unlit)
 for(let i=0;i<8;i++)froth.ball(0xd7fffc,-8-i*6,1,(i%3-1)*3,6-i*.45,1.25,1.1)
 const wake=froth.finish()
 const dir=level%2?-1:1
 rig.rotation.y=dir<0?Math.PI:0
 rig.scale.setScalar(1.02)
 return t=>{
 const phase=t*8.9+.38*Math.sin(t*2.1)
 const drive=Math.sin(phase)
 const stride=((.39+level*.13+t*85/(W+240))%1)-.5
 rig.position.set(500+dir*(stride*(W+240)+2*Math.cos(phase)),-14,-depth*.357)
 deck.position.y=17-4.8*drive+1.5*Math.sin(t*2.7)
 deck.rotation.z=.034-.155*Math.cos(phase)
 wake.scale.set(1+.12*drive,1.1+.65*drive,1)
 const hipX=-3+2.6*drive,hipY=20+3.9*Math.sin(phase+.65)
 body.position.set(hipX,hipY,0)
 body.rotation.z=-.42+.26*Math.sin(phase+.72)
 for(const [k,upper,lower] of legs){
 const dx=k*8-hipX,dy=hipY-4
 const angle=Math.atan2(dx,dy)+Math.acos(Math.min(1,Math.hypot(dx,dy)/24))
 upper.position.set(hipX,hipY,k*2)
 upper.rotation.z=angle
 lower.position.set(hipX+12*Math.sin(angle),hipY-12*Math.cos(angle),k*2)
 lower.rotation.z=Math.atan2(k*8-lower.position.x,lower.position.y-4)
 }
 for(const [arm,k] of arms)arm.rotation.z=k*(.28+.58*Math.cos(phase+.65))+.12
 }
}

const contact=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.07,.025,.05,.38*(1.-smoothstep(.0,1.,length(v))));}`
})
function promenade(root,W,H,menu){
 // The foreground lane briefly masks the playfield but never collides with it.
 const lane=H*(menu?.515:.295)
 const scale=Math.min(1.18,H/600)

 const visitors=[]
 function visit(group,start,period,duration,direction,move,depth,footprint){
 root.add(group)
 group.scale.multiplyScalar(scale)
 group.traverse(o=>{if(o.isMesh)o.castShadow=true})
 const shade=new T.Mesh(new T.PlaneGeometry(footprint,28),contact)
 shade.rotation.x=-Math.PI/2;shade.position.y=.6
 group.add(shade)
 visitors.push(t=>{
 const elapsed=(t+period-start)%period
 group.visible=elapsed<duration
 if(!group.visible)return
 group.position.set(500+direction*(elapsed/duration-.5)*(W+340),0,lane+depth)
 group.rotation.y=direction>0?0:Math.PI
 move(elapsed)
 })
 }
 const bike=new T.Group(),frame=batch(bike,cast),wheels=[],legs=[]
 bike.scale.setScalar(menu?1.67:2.08)
 for(const x of [-25,25]){
 const hub=new T.Group();bike.add(hub);hub.position.set(x,17,0)
 const wheel=batch(hub,cast)
 wheel.put(new T.TorusGeometry(15,2,10,32),navy,0,0,0)
 wheel.put(new T.TorusGeometry(13.45,.61,6,32),0xbddee6,0,0,1.15)
 wheel.ball(0x7796a7,0,0,0,2.4,2.4,4)
 wheel.box(0xffad00,9,0,1,2.8,1.2,1)
 for(let i=0;i<5;i++){
 const a=i*Math.PI/5
 wheel.pole(0x9cc3cc,[-14*Math.cos(a),-14*Math.sin(a),0],[14*Math.cos(a),14*Math.sin(a),0],.65)
 }
 wheel.finish();wheels.push(hub)
 }
 const pts=[[-25,17,0],[-10,40,0],[0,17,0],[18,37,0]]
 for(let [i,j] of [[0,1],[1,2],[0,2],[1,3],[2,3]])frame.pole(red,pts[i],pts[j],2.2)
 frame.pole(navy,[25,17,0],[14,50,0],2);frame.box(navy,-11,42,0,13,3,7)
 frame.pole(0x00a8cb,[-10,43,0],[2,65,0],8)
 // Rounded helmet, goggles and a separate head pivot at the neck.
 frame.ball(0xfac091,2,66,0,4,5,4)
 frame.ball(0x0a96ce,0,61,0,8.5,8,8.1)
 frame.ball(navy,-10,44,0,8,5.2,7)
 frame.ball(red,-27,34,0,3,1.6,2)
 frame.pole(navy,[-25,17,0],[-27,34,0],.73)
 frame.pole(0x38556a,[-25,15,2],[0,12,2],.54)
 frame.pole(0x38556a,[-25,19,2],[0,22,2],.54)
 frame.put(new T.TorusGeometry(5,1.25,8,20),navy,0,17,1)
 frame.ball(0xffe6a3,20,45,0,2.6,2.6,2)
 frame.box(white,10,28,0,4,9,4)
 const head=batch(bike,cast)
 head.ball(0xffb478,3,7,0,9.3,10,9.2)
 head.ball(0x492236,-1,8,0,7.8,8,9.6)
 head.ball(0xffbd83,11,5,0,2.9,2,2.4)
 head.ball(0xffb000,2,14,0,12,6.6,10.8)
 head.ball(0xffcc14,2,16,0,11,5.5,10.5)
 head.ball(0xffda23,10,13,0,7,1.4,9)
 head.pole(0x74313a,[9,2,5],[11,2.7,3],.48)
 for(const k of [-1,1]){
 head.ball(0xffb98a,2,6,k*8.6,2.5,3,1.8)
 head.ball(0xf58453,7,4.7,k*7,2.2,1.3,1.5)
 head.pole(navy,[1,9,k*8.9],[8,9,k*8],1.05)
 head.ball(navy,9,9,k*6.7,4.9,3.8,3.4)
 head.ball(0x0f89bd,10,9,k*7,3.8,2.7,3.35)
 head.ball(0xd0ffff,9,10,k*10,.89,.76,.54)
 head.pole(navy,[0,13,k*9],[5,1.4,k*6.6],.57)
 head.ball(0x915327,0,17,k*9.5,3.5,.9,.72)
 }
 const helmet=head.finish()
 frame.pole(white,[-7,49,0],[-5,52,0],8.3)
 frame.ball(navy,-8,59,0,6,10,7)
 frame.ball(0xfacc32,-9,59,0,6,7,7.3)
 frame.pole(0x89b1bd,[-10,38,0],[-10,43,0],1.3)
 frame.pole(navy,[14,50,-7],[14,50,7],1.4)
 for(let k of [-1,1]){
 frame.pole(0x00a8cb,[0,63,k*6],[7,53,k*7],3.7)
 frame.pole(0xffb47a,[7,53,k*7],[15,49,k*6],2.6)
 const thigh=batch(bike,cast),shin=batch(bike,cast)
 frame.ball(navy,15,50,k*6,3.2,2.4,2.8)
 frame.ball(0xf9b478,7,53,k*7,2.9,3,2.8)
 thigh.pole(navy,[0,0,0],[0,-19,0],3.7)
 thigh.pole(0x04cda8,[0,-14,0],[0,-17,0],3.95)
 thigh.ball(0xe99b70,0,-20,0,3.55,3.5,3.4)
 shin.pole(0xf3ae78,[0,0,0],[0,-19,0],2.6);shin.pole(white,[0,-11,0],[0,-18,0],2.96)
 shin.ball(0xfa3a23,2,-18,0,6.4,2.86,3.8)
 shin.ball(white,2,-20,0,6.6,1.25,3.9)
 shin.box(navy,1,-21,0,6,1,5)
 legs.push([thigh.finish(),shin.finish(),k])
 }
 frame.finish()
 visit(bike,3,32,8,1,t=>{
 const roll=t*(W+340)/(8*17*bike.scale.x)
 const a=roll*.76
 helmet.position.set(2,66+.68*Math.sin(2*a),0)
 helmet.rotation.set(.08*Math.cos(a),-.13+.17*Math.sin(t*2),-.09+.078*Math.sin(2*a+.35))
 wheels.forEach(w=>w.rotation.z=-roll)
 for(const [u,l,k] of legs){
 const x=k*8*Math.cos(a),y=17-k*8*Math.sin(a)
 const d=Math.hypot(x+10,y-43),bend=Math.acos(Math.min(1,d/39))
 const turn=Math.atan2(x+10,43-y)+bend
 u.position.set(-10,43,k*5);u.rotation.z=turn
 l.position.set(-10+20*Math.sin(turn),43-20*Math.cos(turn),k*5)
 l.rotation.z=Math.atan2(x-l.position.x,l.position.y-y)
 }
 },0,110)
 function duck(swan,offset){
 const bird=new T.Group(),body=batch(bird,cast)
 const young=offset>0
 const feather=swan?white:young?0xffbe24:0xb76a34,head=swan?white:young?0xffdd42:0x006f52
 body.ball(feather,0,15,0,16,10,9)
 body.ball(swan?white:0xffe3a8,2,12,0,14,6,9)
 for(const k of [-1,1]){
 body.ball(swan?0xe8edfa:young?0xffa915:0x5c4234,-4,16,k*6,12,6,4)
 for(let j=0;j<3;j++)body.ball(swan?white:young?0xffce36:j===1?0x285393:0xb09976,-8+j*4,15+j,k*9,5,2.5,1.7)
 }
 body.ball(feather,-14,19,0,7.5,3.1,4.7)
 if(swan){
 const neck=new T.CatmullRomCurve3([[9,18,0],[15,25,0],[11,35,0],[16,47,0]].map(p=>new T.Vector3(...p)))
 body.put(new T.TubeGeometry(neck,16,4,10),white,0,0,0)
 }else if(!young)body.ball(white,10,21,0,7,3,7)
 const y=swan?47:27,x=swan?17:11
 const face=batch(bird,cast)
 face.ball(head,0,0,0,8,8,8)
 face.ball(0xea6416,9,-3,0,7,1.6,4)
 face.ball(0xffab0e,9,-1.7,0,7,1.72,4.2)
 if(swan)face.ball(navy,7,.4,0,2,2.6,4.6)
 else face.ball(young?0xffc72b:0x15774c,-2,7,0,3.7,2.6,2)
 for(let k of [-1,1]){
 face.ball(white,3,1.4,k*6.4,2.65,3,1.88)
 face.ball(navy,3.6,1.6,k*7.7,1.78,2.32,1.2)
 face.ball(white,4.3,2.6,k*8.72,.68,.68,.4)
 }
 const beak=face.finish()
 const torso=body.finish(),feet=[]
 for(const k of [-1,1]){
 const foot=batch(bird,cast)
 foot.box(0xff8616,1,-4,0,2,8,2);foot.box(0xff9a0a,3,-8,0,9,2,4)
 const leg=foot.finish();leg.position.set(0,9,k*3);feet.push(leg)
 }
 bird.scale.setScalar(swan?1.43:offset?.60:.92)
 visit(bird,swan?34:14+offset*.62,swan?69:45,swan?19:15,swan?1:-1,t=>{
 const a=t*(swan?7:young?15:11)+offset
 const glance=Math.sin(2.4*t+offset)
 beak.position.set(x+Math.sin(a)*.95,y+Math.abs(Math.sin(a))*1.55,0)
 beak.rotation.set(0,.27*glance,.095*Math.sin(a)-.34*Math.max(0,glance)**6)
 torso.position.y=Math.abs(Math.sin(a))*1.6;torso.rotation.z=Math.sin(a)*.045
 feet.forEach((f,i)=>{
 const step=a+i*Math.PI
 f.rotation.z=Math.sin(step)*.52
 f.position.y=8.6+Math.max(0,Math.cos(step))*2.3
 })
 },swan?-14:15+offset*4,51)
 }
 duck(false,0);duck(false,1);duck(false,2);duck(true,0)
 return t=>visitors.forEach(fn=>fn(t))
}

export const tilt=.22
// Place the disc just beyond the actual skyline, so the ridge masks it
// even while the camera follows the projectile.
function sunset(root,peak,H,distance){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 const color=ctx.createRadialGradient(256,256,0,256,256,256)
 for(const [at,value] of [[0,'#ffffea'],[.249,'#fff7b2'],[.254,'#ffec89da'],[.41,'#ffd56a91'],[.73,'#ffb34143'],[1,'#ff954200']])color.addColorStop(at,value)
 ctx.fillStyle=color;ctx.fillRect(0,0,512,512)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const sun=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,fog:false}))
 const eye=new T.Vector3(500,H*.324,distance).applyAxisAngle(new T.Vector3(1,0,0),-tilt)
 sun.position.set(...peak).lerp(eye,-.065)
 sun.position.y-=H*.012
 const diameter=H*.55*eye.distanceTo(sun.position)/distance
 sun.scale.set(diameter,diameter,1)
 root.add(sun)
 return ()=>{map.dispose();sun.material.dispose()}
}
export function waterfront(parent,W,H,level,menu,distance){
 const root=new T.Group();parent.add(root)
 const dusk=level===4,sin=Math.sin(tilt),depth=H*(menu?.17:.19)/sin
 const left=500-W/2,right=500+W/2,horizon=-depth
 const gap=left+W*[.51,.59,.39,.56,.47][level]
 let seed=910+level
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const quay=batch(root)
 const back=-Math.max(92,.16*depth)
 const disposeGround=ground(root,W,H,level,back,quay,rand)
 quay.finish().receiveShadow=true
 // On wide phones the last bin reaches the lower ridge.
 const highSun=H<665
 const water=makeWater(W,depth,dusk,dusk?W*(highSun?.51:.45):gap-500)
 water.position.set(500,-14,horizon/2+40);root.add(water)
 // Each headland has its own skyline. Exposed rock faces tuck under a
 // band of trees, then fade towards the water as they recede into haze.
 const cliffs=ridgeMaterial(dusk,H),sky=cumulus(dusk),leaves=breeze(dusk,depth)
 const surfaces=[cliffs,sky,leaves]
 const coast=batch(root,cliffs)
 let disposeSun
 for(const side of [-1,1]){
 const edge=side<0?left-W*.32:right+W*.32,span=Math.abs(gap-edge)
 for(let layer=0;layer<3;layer++){
 const length=span-W*([.105,.195,.315][layer]+.008*level)
 const height=H*([.51,.59,.63][layer])*(1+.19*Math.cos(level*2+side*2+layer))
 const phase=level*.84+side*1.77+layer*2.7
 const fog=new T.Color(dusk?0xffba8e:0xbaebf6)
 const tones=(dusk?[[0xbf829b,0xb67c9b,0xf5a07a],[0x865483,0x966098,0xe19192],[0x523e74,0x624476,0xb76580]]:[[0x6ab5cd,0x81b9d1,0xc0e1e4],[0x297ea0,0x5395b4,0x96cad8],[0x1e6e72,0x477f96,0x86a9b0]])[layer].map(c=>new T.Color(c))
 const forest=new T.Color((dusk?[0xae6987,0x704073,0x343867]:[0x4ca6b1,0x238795,0x0b7265])[layer])
 let prev
 for(let j=0;j<=60;j++){
 const u=j/60,x=edge-side*length*u,z=horizon+layer*depth*.11
 const ridgeBend=Math.sin(j*.87+phase)*21+Math.sin(j*.35+phase)*14
 const base=(1-u)**1.11+.69*Math.max(0,1-u*1.48)**1.34
 const high=height*base*(.94+.156*Math.sin(u*19+phase)+.055*Math.cos(u*44-phase)+rand()*.051)
 const cliff=.25+.115*Math.sin(u*23+phase)+rand()*.064
 const pts=[[x,-28,z+18],[x+ridgeBend+side*(rand()-.45)*39,high*cliff-12,z+11],[x+ridgeBend*.55+side*(rand()-.56)*27,high*.68-13,z-8],[x,high-14,z-25]]
 if(dusk&&side===1&&layer===(highSun?1:0)&&j===(highSun?24:25))disposeSun=sunset(root,pts[3],H,distance)
 if(prev){
 const haze=.05+u*u*(layer===0?.65:.28)
 const stripe=Math.sin(j*.83+phase)+rand()*.45
 for(let k=0;k<3;k++){
 const shade=(k===0?forest:k===2&&stripe<.38?forest:tones[stripe<-.5?0:stripe<.97?1:2]).clone()
 shade.lerp(fog,haze).multiplyScalar(.82+rand()*.15)
 coast.face(shade,...prev[k],...pts[k],...prev[k+1])
 coast.face(shade.clone().multiplyScalar(.88+rand()*.35),...pts[k],...pts[k+1],...prev[k+1])
 }
 if(layer&&u>.28&&high>20)for(let k=0;k<5;k++){
 const tx=x+side*k*4+ridgeBend,h=4+rand()*19,ty=high*cliff-13
 coast.face(forest.clone().lerp(fog,haze),tx-5,ty-6,z+12,tx,ty+h,z+12,tx+4,ty-6,z+12)
 }
 }
 prev=pts
 }
 }
 }
 coast.finish()
 const decor=batch(root,leaves)
 const {box,ball,pole,face,put}=decor
 function house(x,y,z,s,col){
 box(col,x,y+19*s,z,40*s,38*s,29*s)
 box(0xffecc5,x,y+36*s,z,42*s,3*s,32*s)
 box(0xfff0cc,x,y+18*s,z,41*s,2*s,32*s)
 box(col,x-10*s,y+46*s,z,5*s,15*s,5*s)
 box(0xb4452a,x-10*s,y+54*s,z,7*s,3*s,6*s)
 put(new T.ConeGeometry(34*s,16*s,4),0xc44526,x,y+46*s,z,0,Math.PI/4)
 for(let u of [-12,0,12])for(let v of [10,26]){
 box(0xffe6bc,x+u*s,y+v*s,z+15*s,9*s,12*s,2)
 box(0x294457,x+u*s,y+v*s,z+16*s,5*s,9*s,2)
 }
 }
 function pine(x,z,s){
 pole(0x75391f,[x,0,z],[x,72*s,z],5*s)
 for(let j=0;j<4;j++)put(new T.ConeGeometry((24-4*j)*s,70*s,9),[0x145845,0x176b4d,0x259555,0x63ac41][j],x,(54+j*20)*s,z)
 }
 if(level<2||level===3){
 const shore=level===1?right+W*.12:left-W*.12,k=level===1?-1:1
 ball(0x337866,shore,-12,horizon*.756,W*.31,17,54)
 for(let j=0;j<21;j++)house(shore+k*W*j*.0134,-6,horizon*.755+rand()*24,.55+rand()*.77,[0xffde9c,0xfe6435,0xffefe2,0xfca657][j%4])
 for(let j=0;j<9;j++)pine(shore+k*W*(.06+j*.028),horizon*.795,.38+rand()*.35)
 const x=shore+k*W*.215
 box(0xffe4ae,x,31,horizon*.69,24,99,24);put(new T.ConeGeometry(19,46,4),red,x,103,horizon*.69,0,.785)
 box(navy,x,65,horizon*.69+13,9,14,1)
 box(white,x,78,horizon*.69,27,4,27)
 ball(white,x,52,horizon*.69+13,7,7,1);pole(navy,[x,52,horizon*.69+15],[x+4,56,horizon*.69+15],1)
 pole(navy,[x,125,horizon*.69],[x,136,horizon*.69],1.3)
 }
 function bench(x,z){
 for(let side of [-1,1]){
 const a=x+side*35
 pole(navy,[a,0,z],[a,23,z],2.4)
 pole(navy,[a,12,z+8],[a,46,z+11],2.4)
 box(navy,a,18,z,5,4,29)
 }
 for(let i=0;i<3;i++){
 box(0xc67637,x,21,z+i*7-7,92,3,6)
 box(0x9c552d,x,29+i*7,z+11,92,6,3)
 }
 }
 function lamp(x,z){
 if(dusk)surfaces.push(lampGlow(root,x,z))
 pole(navy,[x,0,z],[x,139,z],2.4)
 pole(navy,[x,0,z],[x,27,z],6)
 for(const y of [26,123,136,160])pole(navy,[x,y,z],[x,y+4,z],y>130?12:5)
 box(0xffefb5,x,149,z,17,21,17)
 for(const k of [-8,8])pole(navy,[x+k,137,z+9],[x+k,162,z+9],1)
 put(new T.ConeGeometry(19,15,4),navy,x,170,z,0,.785)
 ball(navy,x,178,z,3.6,4,3.6)
 for(const h of [25,118,131,164])pole(0xf8b548,[x,h,z],[x,h+2.7,z],h>130?11:5.8)
 pole(navy,[x,139,z+10],[x,162,z+10],.7)
 }
 if(!level){
 bench(left+W*.13,back+14)
 bench(right-W*.105,back+16)
 lamp(left+W*.062,back+7);lamp(right-W*.043,back+9)
 }
 if(level===1){
 const z=-depth*.49,x=left+W*.082
 box(0xccb59b,x,0,z,W*.34,25,80)
 box(0xf9dfaa,x,61,z,125,98,78)
 box(0xfff8de,x,46,z,127,7,82)
 box(0xfff8de,x,102,z,130,6,82)
 box(0xaa4931,x,110,z,144,8,95)
 put(new T.CylinderGeometry(21,95,31,4),0xc9603c,x,128,z,0,.785)
 box(0xffdec1,x-40,135,z,14,32,15)
 for(const a of [-39,0,39]){
 for(const h of [31,76]){
 box(0xfff9df,x+a,h,z+40,28,34,3)
 box(0x183f52,x+a,h,z+42,19,30,2)
 box(0x82c7ca,x+a,h+4,z+44,14,16,1)
 box(0xfff9df,x+a,h+4,z+45,1.6,17,1)
 for(const k of [-1,1])box(0x2b7663,x+a+k*14,h,z+44,8,29,2)
 }
 box(0x8e452c,x+a,60,z+48,33,6,9)
 for(let j=0;j<13;j++)ball(j%3?[0xf32147,0xffbb29][j%2]:0x298438,x+a-14+j*2.3,64+rand()*5,z+52,3.4,3.7,3)
 }
 const flag=x+63
 pole(navy,[flag,0,z],[flag,203,z],1.6)
 for(let j=0;j<3;j++)box([0x018964,white,red][j],flag+10+j*19,186,z,19,33,2)
 for(let j=0;j<4;j++){
 const boatX=left+W*(.18+.115*j),bz=z+93+(j%2)*18
 const color=[0xb4332b,0x327db5,0x157568,0xd78a24][j]
 ball(color,boatX,-8,bz,52,16,22)
 ball(white,boatX,0,bz,49,9,20)
 ball(0x674432,boatX,5,bz,43,6,15)
 for(let k=-1;k<=1;k++)box(0xe4ac70,boatX+k*21,11,bz,5,2,29)
 pole(navy,[boatX-51,-16,bz],[boatX-51,25,bz],2)
 pole(0xfef1c9,[boatX-51,19,bz],[boatX-33,5,bz],1)
 }
 }
 if(level===3){
 bench(left+W*.12,back+4)
 for(const side of [-1,1]){
 const x=side<0?left+W*.04:right-W*.05,z=back-6
 pole(0x68422c,[x,0,z],[x+side*17,217,z],11)
 for(let i=0;i<12;i++){
 const a=i*2.4,px=x+Math.sin(a)*87,py=204+rand()*64,cz=z-75+Math.cos(a)*18
 pole(0x633f25,[x+side*11,143,z],[px,py,cz],4)
 ball([0x21733d,0x579632,0x8abb36,0x397838][i%4],px,py,cz,62,47,41)
 }
 }
 }
 if(level===4){
 for(const side of [-1,1]){
 const x=side<0?left+W*.07:right-W*.063
 lamp(x,back+10)
 for(let j=0;j<8;j++){
 const bz=back-34*j
 box(0xb6754f,x,0,bz,108,10,32)
 for(const k of [-1,1])if(!(j%2))box(0x663329,x+k*50,0,bz,10,68,10)
 }
 }
 }
 for(let side of [-1,1]){
 const edge=side===1?right:left
 if(!level||level===1&&side===1){
 const x=edge-side*17,z=back-16
 pole(0x875035,[x,0,z],[x-side*14,208,z],9)
 for(let n=0;n<13;n++)pole(0x633827,[x-side*n,16*n,z],[x-side*n,16*n+4,z],10.7)
 const start=[x-side*14,209,z]
 for(let j=0;j<16;j++){
 const a=j*2.4,reach=85+rand()*61,rise=30+rand()*68
 const col=[0x006e55,0x168845,0x55ad3e,0x379b2d][j%4]
 const along=(f,w=0)=>[start[0]+Math.cos(a)*f*reach,start[1]+4*f*(.85-f)*rise-32*f-w,z+Math.sin(a)*f*reach*.52+w*.41]
 for(let n=0;n<11;n++){
 const f=n/11,next=f+1/11,w=Math.sin(Math.PI*next)*23
 face(col,...along(f),...along(next),...along(next,w))
 face(col,...along(f),...along(f,w*.65),...along(next,w))
 if(n<9)face(col,...along(f,w*.22),...along(next,w*.3),...along(next+.046,w+7))
 }
 }
 for(let k=0;k<3;k++)ball(0x814121,start[0]+k*10-10,203-k*4,z+6,10,12,10)
 }else if(level===2){
 const x=edge-side*68
 pole(0x89492c,[x,0,back],[x,116,back],3)
 for(let j=0;j<12;j++){
 const a=j*Math.PI/6,b=a+Math.PI/6
 face(j%2?white:red,x,140,back,x+Math.cos(a)*77,107,back+Math.sin(a)*77,x+Math.cos(b)*77,107,back+Math.sin(b)*77)
 }
 }else if(level===3)for(let j=0;j<4;j++)pine(edge-side*j*37,back-20,1+rand()*.72)
 else for(let j=0;j<50;j++){
 const x=edge-side*rand()*W*.14,z=back+rand()*27,y=35+rand()*85
 pole(0x537543,[x,0,z],[x+9,y,z],1.6);ball(0x794a29,x+9,y,z,3,12,3)
 }
 for(let j=0;j<(level===2?0:32);j++){
 const x=edge-side*W*rand()*.12,z=back+rand()*28
 const foliage=15+rand()*21
 ball([0x007e49,0x389b28,0x6abe24][j%3],x,7,z,19,foliage,17)
 for(let k=0;k<3;k++)ball([0xff392a,0xffed63,0xfffefa][j%3],x+rand()*12,foliage+rand()*10,z+9,4,4,4)
 }
 }
 if(level===2){
 const edge=right-68
 for(let k=0;k<2;k++){
 const surf=batchModel(board(48,170+k*30,k))
 surf.position.set(edge+(k-.5)*53,6,back-25)
 surf.rotation.set(-.05,-.38,-.16+k*.18)
 root.add(surf)
 }
 for(let sign of [-1,1])box(0x75401e,edge+sign*64,39,back-13,9,83,12)
 for(let y of [26,67])box(0xc67637,edge,y,back-3,146,11,11)
 }
 const detail=decor.finish();detail.castShadow=true
 const traffic=promenade(root,W,H,menu)
 const pump=pumpFoil(root,W,depth,level)
 const fleet=[]
 for(let i=0;i<7;i++){
 const type=(i+level)%4,obj=sailor(type,i)
 const z=-depth*(.33+.083*i)
 obj.scale.setScalar((type?.8:.92)-i*.065)
 const wake=batch(obj,unlit)
 wake.face(0xbdf5ed,-15,-1,0,-64,-1,12,-24,-1,0)
 wake.face(0xd0fafa,-16,-1,0,-73,-1,-13,-25,-1,0)
 wake.finish();root.add(obj)
 fleet.push({obj,z,type,start:rand(),speed:(type?26:9)+rand()*12})
 }
 const clouds=[],birds=[]
 for(let i=0;i<5;i++){
 const cloud=new T.Group(),b=batch(cloud,sky)
 const tint=dusk?0xffc7ac:0xfffdf3,shade=dusk?0xf69993:0xceeffc
 b.ball(shade,42,-5,-5,119,15,19)
 b.ball(tint,41,3,7,114,14,20)
 for(let j=0;j<6;j++){
 const puff=10+Math.sin(j*.62)*(20+rand()*31)
 b.put(new T.SphereGeometry(1,18,12).scale(puff*1.12,puff*.85,puff*.58),tint,j*30-34,8+puff*.38,5)
 if(j%2)b.ball(tint,j*30-47,8,puff*.42,puff*.71,puff*.54,puff*.35)
 }
 b.ball(tint,166,-4,0,22,6,8);cloud.scale.setScalar(.68+rand()*.53)
 b.finish();root.add(cloud);clouds.push(cloud)
 }
 for(let j=0;j<5;j++){
 const bird=new T.Group();root.add(bird)
 for(let k of [-1,1]){
 const wing=batch(bird,unlit)
 wing.face(0x395672,0,0,0,k*9,4,1,k*16,3,0);wing.face(0x395672,0,0,0,k*9,4,1,k*6,1,1);wing.finish()
 }
 birds.push(bird)
 }
 return {
 update(t){
 traffic(t);pump(t);leaves.userData.timer.value=t
 water.material.uniforms.t.value=t
 fleet.forEach(({obj,z,type,start,speed},i)=>{
 const dir=i%2?-1:1
 obj.position.set(500+dir*(((start+t*speed/(W+190))%1)-.5)*(W+190),-13+(type>=2?8:1)+Math.sin(t*2+i)*1.6,z)
 obj.rotation.z=Math.sin(t*1.7+i)*.047;obj.rotation.y=dir<0?Math.PI:0
 })
 clouds.forEach((o,i)=>o.position.set(left-200+((i*.227+level*.084+t*.003)%1)*(W+290),H*(.225+.077*(i%3)),-depth-100))
 birds.forEach((o,i)=>{
 o.position.set(left-130+((t*.021+level*.17+.21)%1)*(W+220)+i*28,H*(.197+Math.sin(i)*.041)+Math.sin(t+i)*6,horizon*.91)
 o.children.forEach((wing,k)=>wing.rotation.z=(k?1:-1)*Math.sin(t*6+i)*.4*Math.max(0,Math.sin(.96*t+i)))
 })
 },
 dispose(){surfaces.forEach(m=>m.dispose());disposeSun?.();disposeGround();root.traverse(o=>{if(!o.isSprite)o.geometry?.dispose()});water.dispose();parent.remove(root)}
 }
}
