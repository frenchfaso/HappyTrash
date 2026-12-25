import {Fn,uniform,vec2,vec4,positionGeometry,uv,atan,sin,smoothstep} from 'three/tsl'
import {keyDirection} from './finish'
import {tr} from './language'
import {makeGulls} from './gulls'
import {makeInstances} from './instancing'
import {tabletScale} from './render-scale'
import * as T from 'three/webgpu'
import {waterfront,tilt} from './waterfront'
import {itemModel,binModel,obstacle,fork,platform} from './models'
import {unit} from './layout'
import {trash,svg,grimace} from './art'
import {rejection} from './rejection'
import {batchModel} from './batching'
import {makeEffects} from './effects'
import {binX} from './rules'
import {slingY,point,top,tensionAt,rebound,groundY} from './physics'
const host=document.querySelector('#world'),canvas=document.createElement('canvas')
export const scene=new T.Scene()
const camera=new T.PerspectiveCamera(28,1,2,9000)
export const renderer=new T.WebGPURenderer({canvas,alpha:true,antialias:true,
 forceWebGL:import.meta.env.DEV&&new URLSearchParams(location.search).has('webgl2')})
try{
 await renderer.init()
}catch(error){
 host.textContent=tr('graphics')
 host.setAttribute('role','alert')
 throw error
}
host.append(canvas)
canvas.setAttribute('aria-label','Happy Trash 3D')
canvas.dataset.backend=renderer.backend.isWebGPUBackend?'WebGPU':'WebGL2'
const key=new T.DirectionalLight(0xfffaf0,2.48)
const ambient=new T.HemisphereLight(0xfffaff,0xabb9e9,1.54)
key.position.set(-210,810,570);key.target.position.set(500,-440,0);scene.add(key,key.target,ambient)
const shore=new T.Group();scene.add(shore);shore.rotation.x=tilt
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
key.castShadow=true
key.shadow.mapSize.set(1536,1024)
Object.assign(key.shadow.camera,{left:-742,right:742,bottom:-430,top:430,near:250,far:2800})
key.shadow.camera.updateProjectionMatrix()
key.shadow.bias=-.00032
key.shadow.normalBias=.7
key.shadow.radius=3
let scape,oldView,clock=0,distance=1250
const rayTime=uniform(0),aspect=uniform(1)
const shafts=new T.NodeMaterial()
shafts.transparent=true
shafts.depthWrite=false
shafts.blending=T.AdditiveBlending
shafts.vertexNode=vec4(positionGeometry.xy,.9999,1)
shafts.fragmentNode=Fn(()=>{
 const d=uv().sub(vec2(.5,.63)).mul(vec2(aspect,1))
 const r=d.length(),a=atan(d.y,d.x)
 const s=sin(a.mul(23).add(rayTime.mul(.84)).add(sin(a.mul(5).sub(rayTime.mul(.4))).mul(.36)))
 const b=sin(a.mul(14).sub(rayTime.mul(.42)).add(sin(rayTime.mul(.72)).mul(.32)))
 const glow=r.mul(-4.6).exp().mul(.34)
 const intensity=smoothstep(.35,.9,s).mul(.125).add(smoothstep(-.7,.8,b).mul(.056))
 const pulse=sin(a.mul(7).add(rayTime.mul(.87))).mul(.16).add(.84)
 return vec4(1,.945,.61,glow.add(intensity.mul(pulse)).mul(smoothstep(.42,1.18,r).oneMinus()))
})()
const rays=new T.Mesh(new T.PlaneGeometry(2,2),shafts)
rays.frustumCulled=false;rays.renderOrder=-5;scene.add(rays)
let lastSceneTime=0
function environment(level){
 const now=performance.now()/1000
 clock+=Math.min(.1,now-lastSceneTime)
 lastSceneTime=now
 const t=clock
 const id=level+':'+menuMode+':'+width+':'+height
 if(oldView!==id){
 scape?.dispose()
 shore.position.x=menuMode?0:-54
 shore.position.y=menuMode?-height*.701:-494
 scape=waterfront(shore,width,height,level,menuMode)
 oldView=id
 key.color.setHex(level===4?0xffbe80:0xfff3d9)
 key.position.x=level===4?1210:-210
 keyDirection.value.subVectors(key.position,key.target.position).normalize()
 ambient.color.setHex(level===4?0xd4caff:0xffffff)
 }
 rays.visible=menuMode;rayTime.value=reduced.matches?0:t
 aspect.value=width/height
 scape.update(t)
}
const pool=new Map(),active=[]
// Keep reusable characters across the campaign. Obstacles and decks have
// level-specific dimensions and own their batched geometry, not materials.
let currentStage
const scenery=new Set()
function switchStage(level){
 if(level===currentStage)return
 for(const id of scenery){
  const model=pool.get(id)
  scene.remove(model)
  model.traverse(part=>part.geometry?.dispose())
  pool.delete(id)
 }
 scenery.clear()
 currentStage=level
}
const instances=makeInstances(scene,tilt)
const tip=new T.Vector3(),position=[0,0]
const ids=new Map(trash.map((item,id)=>[item,id]))
function mesh(shape,color){return new T.Mesh(shape,new T.MeshBasicMaterial({color}))}
function use(id,make,x,y,z=0,scale=1){
 let o=pool.get(id)
 if(!o){
  o=make()
  if(o.isGroup)batchModel(o)
  pool.set(id,o)
  scene.add(o)
  if(id.startsWith('prop')||id.startsWith('deck'))scenery.add(id)
  o.traverse(m=>{
   if(m.material?.isMeshToonNodeMaterial)m.castShadow=m.receiveShadow=true
  })
 }
 active.push(o)
 o.visible=true;o.position.set(x,-y,z);o.scale.setScalar(scale)
 return o
}
let width,height,baseline,menuMode=false
let sampleScale,lastWidth,lastRatio
function resize(){
 if(!innerWidth||!innerHeight)return
 width=innerWidth/unit();height=innerHeight/unit();baseline=height*.824-494
 distance=Math.max(1240,height*1.75)
 camera.aspect=width/height;camera.fov=2*Math.atan(height/(2*distance))*180/Math.PI
 camera.updateProjectionMatrix()
 const ratio=Math.min(2,devicePixelRatio)
 // Safari's toolbar changes the viewport height while playing.
 if(lastWidth!==innerWidth||lastRatio!==ratio){
  lastWidth=innerWidth;lastRatio=ratio
  sampleScale=tabletScale(innerWidth,innerHeight,ratio,navigator.maxTouchPoints>0)
  renderer.setPixelRatio(ratio)
 }
 renderer.setSize(innerWidth,innerHeight,false)
}
resize();addEventListener('resize',resize)
export function sampleFrame(ms){
 if(sampleScale?.(ms)){
  renderer.setPixelRatio(1.63)
  sampleScale=null
 }
}
function begin(x,y,zoom){
 for(const o of active)o.visible=false
 active.length=0
 instances.reset()
 camera.position.set(x,-y,distance/zoom)
}
// The trajectory and collision plane are shared. Only the visible spin
// and pitch depend on mass distribution and air resistance.
const fluttering=new Set([8,9,13,14,17,22,23])
const tumbling=new Set([3,4,5,6,7,12,16,18,19])
const faces=[1,2,3].map(n=>{
 const texture=new T.TextureLoader().load(svg('0 0 100 100',grimace(n)))
 texture.colorSpace=T.SRGBColorSpace
 return texture
})
function bin(i,x,y,r,face=0){
 const o=use('bin'+i,()=>binModel(i),x,y,0,r)
 o.userData.refreshLabel()
 const label=o.userData.label
 label.position.set(0,face?-.5:-23,face?26.9:24.8)
 label.scale.set(face?1.13:1,face?1.64:1,1)
 label.material.map=face?faces[face-1]:o.userData.normalMap
 o.rotation.set(.085,-.14,0)
 return o
}
export function menu3D(t,opening=false){
 if(!menuMode)return
 begin(500,height/2,1);environment(0);effects(null);gulls(null)
 for(let i=0;i<5;i++){
 const j=i-2,r=(i===2?1.06:.93)*Math.min(width/845,1.42,height/600)
 if(opening&&j===0)continue
 const spacing=opening?Math.sign(j)*(height*.174+(Math.abs(j)-.5)*110*r):j*110*r
 const x=500+spacing,y=height*.701-56*r
 const cycle=(t+8-i*.29)%8
 const hop=reduced.matches?0:Math.sin(Math.PI*clamp((cycle-.18)/.42))
 const spring=reduced.matches?0:.012*Math.sin(t*2.9+i*.83)+.077*Math.sin(Math.PI*clamp(cycle/.2))-.055*hop+.059*Math.sin(Math.PI*clamp((cycle-.6)/.17))
 const o=bin(i,x,y+(spring*56-hop*11)*r,r)
 o.scale.y*=1-spring;o.scale.x*=1+spring*.7
 o.rotation.set(.065,-j*.125,j*-.032+(reduced.matches?0:Math.sin(t*1.6+i)*.015+hop*.08))
 o.userData.lid.rotation.x=-.28*hop-.56*spring
 o.userData.act(t,-j*.26+Math.sin(t*1.4-i*.2)*.42,Math.cos(t*1.9)*.3,0,hop,false,reduced.matches)
 instances.shadow(x,-shore.position.y,(49-hop*6)*r)
 }
 renderer.render(scene,camera)
}
export function showScene(on){
 menuMode=!on;host.style.pointerEvents=on?'auto':'none';if(!on)menu3D(0)
}
function elastic(x1,y1,x2,y2,thickness){
 instances.band(x1,y1,x2,y2,thickness+1,0x2d1d23,-12)
 instances.band(x1,y1-1,x2,y2-1,thickness*.65,0xff8851,-9)
}
const gulls=makeGulls(scene)
// The camera tracks a throw and zooms, so map the pointer back to z=0.
export function disturbGull(g,e){
 if(reduced.matches)return false
 const rect=canvas.getBoundingClientRect()
 const scale=2*camera.position.z/(camera.projectionMatrix.elements[5]*rect.height)
 const x=camera.position.x+(e.clientX-rect.left-rect.width/2)*scale
 const y=-camera.position.y+(e.clientY-rect.top-rect.height/2)*scale
 return gulls.disturb(g,x,y,(e.pointerType==='touch'?15:3)*scale)
}
const effects=makeEffects(scene)
const clamp=n=>Math.min(1,Math.max(0,n))
const ease=x=>{const q=clamp(x);return q*q*(3-2*q)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export function render(g){
 const {stage:s,aim:[u,v],time,phase,t}=g
 const flight=phase==='flight',result=phase==='result',released=(flight||result)&&t>=0
 const pull=flight?tensionAt(t):result?0:1
 const snap=released?Math.sin(t*50)*Math.exp(-t*9):0
 const tension=Math.min(1,Math.hypot(u,v)/145)
 const ax=180-u*pull+snap*36*tension,ay=slingY+v*pull-snap*22*tension
 if(released)point(u,v,t,position)
 const x=released?position[0]:ax,y=released?position[1]:ay
 const follow=released&&!reduced.matches?ease(t/.45)*(result?1-ease((g.delay-.12)/.65):1):0
 const z=1+.23*follow
 begin(446+114*Math.tanh((x-500)/240)*follow,height/2-baseline+51*Math.tanh((y-300)/150)*follow,z)
 switchStage(g.level)
 environment(s.scene)
 const r=s.w/110,lip=groundY-s.w
 for(const b of s.blocks){
 const type=b[5]
 const o=use('prop'+g.level+':'+b[0],()=>obstacle(type,b[2],b[3]),b[0]+b[2]/2,top(b,time)+b[3]/2)
 const kite=type==='kite'
 const breeze=reduced.matches?0:Math.sin(time*3)
 o.rotation.set(.05+(kite?.125*breeze:0),-.13+(kite?.2*Math.cos(time*2.7):type==='sail'?.044*breeze:0),kite?.145*breeze: type==='ring'&&!reduced.matches?time*.7:0)
 if(kite)o.userData.tail.rotation.z=reduced.matches?0:.31*breeze-.09*Math.sin(time*5.4)
 if(b[1]+b[3]===494)instances.shadow(b[0]+b[2]/2,494,b[2]*.55)
 }
 const reject=rejection(g,reduced.matches)
 s.xs.forEach((_,i)=>{
 const bx=binX(g,i)
 const landed=result&&g.hit===i
 const reaction=landed?reject:null
 const win=landed&&g.correct
 const hop=win?clamp((g.delay-.115)/.43):0
 const jump=4*hop*(1-hop)*(reduced.matches?.24:1)
 const recoil=result&&g.path.side===i&&!reduced.matches?Math.sin(g.delay*26)*Math.exp(-7*g.delay):0
 const focus=flight?ease((220-Math.hypot(x-bx,y-lip+s.lifts[i]))/170):0
 const lift=s.lifts[i],base=494-lift
 if(lift){
 use('deck'+g.level+':'+i,()=>platform(s.w*.96,lift,g.level+i),bx,494)
 instances.shadow(bx,494,s.w*.56)
 }
 instances.shadow(bx,base,s.w*(.49-.08*jump))
 const o=bin(i,bx,base-r*55-jump*16,r,reaction?.face)
 const chew=win?ease(g.delay/.12)*(1-ease((g.delay-.16)/.23)):0
 const settle=win?Math.max(0,g.delay-.545):0
 const bounce=Math.sin(settle*26)*Math.exp(-settle*10)
 o.rotation.z=reaction?.lean??(jump*.09+bounce*.05-.12*recoil)
 o.userData.lid.rotation.x=-1.24+(reaction?.lid??(chew*1.18-.14*focus-.22*jump+.2*bounce+.28*recoil))
 const squish=reaction?.squash??(win?.14*Math.sin(Math.PI*clamp(g.delay/.122))-.06*jump+.12*bounce:0)
 o.userData.act(time,(x-bx)/280,(base-r*76-y)/180,focus,jump,!!reaction?.face,reduced.matches)
 o.position.x-=Math.sin(o.rotation.z)*55*r
 o.scale.x*=1+squish;o.scale.y*=1-squish
 o.position.y-=squish*55*r
 })
 instances.shadow(180,494,40)
 const f=use('fork',fork,180,slingY+1,0)
 f.rotation.y=-.09
 for(const k of [-1,1]){
 const arm=f.getObjectByName(k<0?'port':'starboard')
 arm.rotation.z=pull*tension*(.12+k*.06)-.18*snap
 arm.localToWorld(tip.set(k*39,57,13))
 const bx=tip.x,by=-tip.y
 const thick=4.2-tension*pull*1.9
 const wobble=snap*(8+3*k)+1.2*Math.sin(Math.PI*pull)
 const midX=(ax+bx)*.5,midY=(ay+by)*.5+wobble
 elastic(bx,by,midX,midY,thick)
 elastic(midX,midY,ax,ay,thick)
 }
 const pouch=use('pouch',()=>mesh(new T.SphereGeometry(1,14,10),0x542a22),ax,ay+10,-12)
 pouch.scale.set(15,9,5);pouch.rotation.z=snap
 if(released&&t<.35)for(let i=0;i<9;i++){
 const a=i*.698,dist=25+t*158
 instances.band(180+Math.cos(a)*dist,slingY+Math.sin(a)*dist,180+Math.cos(a)*(dist+17),slingY+Math.sin(a)*(dist+17),2*(1-t/.35),0xffec72,45)
 }
 const waitingScale=1.51,front=85,spacing=93
 const itemId=g.ball?-1:ids.get(g.items[g.index])
 const into=result&&g.hit>=0
 const enter=result?ease(g.delay/(into?.2:.48)):0
 const load=phase==='aim'&&g.loaded>0&&!g.ball&&!u&&!v&&!reduced.matches?ease((time-g.loaded)/.29):1
 if(enter<1){
 const bounce=result&&!into?rebound(g.path,u,v,g.delay,g.ball):null
 const px=into?x+(s.xs[g.hit]-x)*enter:bounce?bounce.x:front+(x-front)*load
 const py=into?y+18*enter:bounce?bounce.y:454+(y-454)*load-39*Math.sin(load*Math.PI)
 const scale=into?1-enter:1-ease((enter-.5)*2)
 const obj=use('item'+itemId,()=>itemModel(itemId),px,py,0,waitingScale*scale)
 const age=released?t:0,light=fluttering.has(itemId)
 const spin=g.ball?8.3:light?3.9:tumbling.has(itemId)?5.2:6.4
 const travel=Math.min(1,age*4)
 const bob=reduced.matches?0:Math.sin(time*2)*.16
 const pitch=(g.ball?.82:itemId===10?.97:.2)+travel*(light?.46:.23)*Math.sin(8*age)
 const yaw=-.33+bob+travel*(light?.63:.26)*Math.sin(age*10.4)
 obj.rotation.set(pitch,yaw,-.28+bob*.68-age*spin-enter*2+.55*Math.sin(load*Math.PI))
 const stretch=1+(light?.11:.056)*tension*pull
 obj.scale.y*=stretch;obj.scale.x/=Math.sqrt(stretch)
 if(released&&y<490&&x<995)instances.shadow(px,494,Math.max(9,34-(494-y)*.062))
 }
 if(reject?.item){
 const p=reject.item
 const obj=use('item'+itemId,()=>itemModel(itemId),p.x,p.y,0,waitingScale*p.scale)
 obj.rotation.set(itemId===10?.9:.2,-.33,p.angle)
 obj.scale.y*=p.stretch
 obj.scale.x/=p.stretch
 }
 const offset=g.ball?0:1
 for(let i=1;i<=Math.min(3,g.items.length-g.index-offset);i++){
 const id=ids.get(g.items[g.index+i-1+offset])
 // Make room for a deep pull without changing the apparent item size.
 const retreat=phase==='aim'?ease((v-12)/42)*Math.min(u+12,125):0
 const qx=front-spacing*(i-load)-retreat
 const obj=use('item'+id,()=>itemModel(id),qx,454,0,waitingScale)
 obj.rotation.set(id===10?.85:.22,-.4,-.23)
 if(obj.userData.rest===undefined)obj.userData.rest=new T.Box3().setFromObject(obj,true).min.y-obj.position.y
 const hop=Math.sin(Math.PI*load)
 obj.position.y=-494-obj.userData.rest-1+hop*(10-1.6*i)
 obj.rotation.z+=.13*hop
 instances.shadow(qx,494,37-6*hop)
 }
 gulls(reduced.matches?null:g,width,released&&(!result||g.delay<.05)?g.path:null,x,y)
 effects(g,reject)
 renderer.render(scene,camera)
}
