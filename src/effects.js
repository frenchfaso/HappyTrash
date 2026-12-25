import {Fn,If,attribute,uv,float,vec2,vec3,vec4,smoothstep,mix,instanceColor} from 'three/tsl'
import * as T from 'three/webgpu'
import {point,minPull,power,gravity} from './physics'
import {isPrecise} from './rules'
import {prediction} from './simulation'
import {batchModel} from './batching'
import {gelatoModel} from './models'

// One instanced plane for the entire dotted arc, trail, sparkles and impact.
export function makeEffects(scene){
 const geo=new T.PlaneGeometry(2,2)
 const mat=new T.NodeMaterial()
 mat.transparent=true
 mat.depthWrite=mat.depthTest=false
 const shapes=new T.InstancedBufferAttribute(new Float32Array(128),1)
 shapes.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('shape',shapes)
 mat.fragmentNode=Fn(()=>{
  const v=uv().mul(2).sub(1),d=v.length()
  const shape=attribute('shape','float')
  const col=instanceColor.toVar(),alpha=float(1).toVar()
  If(shape.lessThan(1.5),()=>{
   alpha.assign(smoothstep(.85,1,d).oneMinus())
   col.assign(mix(col,vec3(.006,.064,.125),smoothstep(.59,.79,d)))
  }).ElseIf(shape.lessThan(2.5),()=>{
   alpha.assign(smoothstep(.8,1,d).oneMinus().mul(smoothstep(.55,.69,d)))
  }).ElseIf(shape.lessThan(3.5),()=>{
   alpha.assign(smoothstep(.8,1,v.abs().pow(.55).dot(vec2(1))).oneMinus())
  }).ElseIf(shape.lessThan(4.5),()=>{
   alpha.assign(smoothstep(.81,1,d).oneMinus().mul(.85))
  }).Else(()=>{
   alpha.assign(d.oneMinus().max(0).pow(2).mul(.52))
  })
  return vec4(col,alpha)
 })()
 const batch=new T.InstancedMesh(geo,mat,128)
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 batch.frustumCulled=false;batch.renderOrder=500
 const transform=new T.Object3D(),color=new T.Color()
 batch.setColorAt(0,color)
 batch.instanceColor.setUsage(T.DynamicDrawUsage)
 const sample=[0,0]
 const first=batchModel(gelatoModel())
 const tokens=[first,first.clone(),first.clone()]
 scene.add(...tokens,batch)
 function fx(x,y,r,col,shape=1,angle=0,stretch=1){
  if(r<=0||batch.count>=128)return
  transform.position.set(x,-y,0);transform.scale.set(r,r*stretch,1);transform.rotation.z=angle
  transform.updateMatrix()
  shapes.setX(batch.count,shape)
  batch.setMatrixAt(batch.count,transform.matrix)
  batch.setColorAt(batch.count++,color.setHex(col))
 }
 function bloom(x,y,age,count){
  if(age<0||age>.79)return
  for(let i=0;i<count;i++){
   const a=2.4*i,travel=(1-Math.exp(-4*age))*(40+i*3)
   const size=11*(1-age/.79)
   fx(x+Math.cos(a)*travel,y+Math.sin(a)*travel-200*age+303*age*age,size,[0xffd21d,0xfff6af,0xffffff,0x93ee40,0x18e8ff][i%5],i%3===0?4:3,a+age*7,i%2?1:.53)
  }
 }
 return (g,reject)=>{
 if(!g){batch.visible=false;for(const token of tokens)token.visible=false;return}
 batch.visible=true
 const {time,phase,t,stage:s,aim:[u,v]}=g
 batch.count=0
 for(let i=0;i<s.gelatos.length;i++){
  const [lx,ly]=s.gelatos[i],token=tokens[i],wave=time*3-i*.65
  const catching=!g.ball&&phase==='flight'&&t>=g.path.gelatoAt[i]
  token.visible=!(g.collected&(1<<i))&&!catching
  if(g.collected&(1<<i))continue
  if(catching){
   const age=t-g.path.gelatoAt[i]
   bloom(lx,ly,age,8)
   const pulse=age/.23
   if(pulse<1)for(let k=0;k<6;k++){
    const a=k*Math.PI/3+i*.8,r=23+27*pulse
    fx(lx+r*Math.cos(a),ly+r*Math.sin(a),4*(1-pulse),0xfff9cb,4,-a,1.7)
   }
   continue
  }
  token.position.set(lx,-ly+Math.sin(wave)*3,0)
  token.rotation.set(.08,Math.sin(time*2)*.44,Math.cos(wave)*.14)
  token.scale.setScalar(.94+Math.sin(wave)*.05)
  fx(lx,ly,41,0xffdd13,5)
  fx(lx+18,ly-15,7+Math.sin(wave)*5,0xfffeea,3)
  fx(lx-18,ly+8,6-Math.sin(wave)*4,0xfff6a0,3)
 }
 if(phase==='aim'&&u>=minPull){
 const arc=prediction(g)
 const sampleCount=Math.ceil(arc.t*(u+v+35)*.11)
 const precise=!g.ball&&isPrecise(s,arc)
 for(let j=1;j<sampleCount;j++){
 const dt=j*arc.t/sampleCount
 point(u,v,dt,sample)
 fx(sample[0],sample[1],6.6-2*j/sampleCount,0xffffff)
 }
 const ok=g.ball?!!arc.block:arc.hit>=0
 const c=ok?0xffdd2b:0xff5523
 fx(arc.x,arc.y,17+1.6*Math.sin(time*9),0x0d334b,2)
 fx(arc.x,arc.y,14+1.6*Math.sin(time*9),c,2)
 // Precision is geometric. Never give away the sorting answer.
 if(precise){
  fx(arc.x,arc.y,11,0xfffcab,3)
  for(const sign of [-1,1])fx(arc.x+sign*24,arc.y,4,c,4,Math.PI*.5,1.45)
 }else fx(arc.x,arc.y,6,c)
 }
 if(phase==='flight'&&t>0){
 for(let i=1;i<=11;i++){
 const dt=t-.043-.016*i
 if(dt<=0)break
 point(u,v,dt,sample)
 const angle=Math.atan2(v*power-dt*gravity,u*power)
 const size=8.7-i*.7
 fx(sample[0],sample[1],size*(1.9-.085*i),i%2?0xffffed:0xffe491,4,angle,.49)
 if(i%3===0)fx(sample[0],sample[1]+Math.sin(i*2)*11,size*.67,0xffee92,3,t*8+i)
 }}
 if(phase==='result'){
 const {x,y}=g.path
 if(g.correct){
 bloom(x,y,g.delay,26)
 const age=g.delay-.09
 if(age>=0&&age<.39){
 const k=age/.39
 for(let j=0;j<5;j++){
 const a=-1.24+j*.62,dist=39+g.stage.w*(.28+.32*k)
 fx(x+Math.sin(a)*dist,y-Math.cos(a)*dist,8*(1-k),0xfff8bf,4,-a,2.1)
 }
 }
 }
 else if(reject){
 const {age,x:bx,rim}=reject
 // A fan of blue droplets and a quick white puff from the rim.
 if(age>=0&&age<.5){
 const k=age/.5
 for(let j=0;j<9;j++){
 const a=-1.34+.296*j,dist=(74+26*(j%3))*(1-(1-k)**3)
 const dx=Math.sin(a)*dist,dy=-Math.cos(a)*dist+58*k*k
 fx(bx+dx,rim+dy,7*(1-k),j%2?0x65eaff:0xffffff,1,a,1.95-k)
 }
 for(let j=-2;j<=2;j++){
 fx(bx+j*(11+22*k),rim-37*k+3*Math.abs(j),17*(1-k)**3,0xffffff,4)
 }
 }
 }else if(g.cleared){
 const kind=g.path.block[5]
 const colors=kind==='kite'||kind==='buoy'||kind==='ring'?[0xff5634,0xffcb22,0xfff6d5]:kind==='sail'||kind==='board'?[0x32d4fa,0xffffff,0x087fff]:[0xbe5329,0xffc674,0xffdf8b]
 const k=g.delay/.67
 if(k<1)for(let i=0;i<24;i++){
 const a=i*2.4,r=(1-Math.exp(-4*k))*(37+i*3)
 fx(x+r*Math.cos(a),y+r*Math.sin(a)-k*94+160*k*k,7*(1-k),colors[i%3],i%4?4:3,a+k*8,.3+.5*(i%2))
 }
 }
 else for(let j=0;j<7;j++){
 const a=j*6.28/7,k=g.delay*3
 fx(x+Math.cos(a)*(26+32*k),y+Math.sin(a)*(26+32*k),12*(1-k),0xfff2ae,3,a)
 }
 }
 shapes.needsUpdate=true
 batch.instanceMatrix.needsUpdate=true
 if(batch.instanceColor)batch.instanceColor.needsUpdate=true
 }
}
