import {
 Fn, If, abs, add, float, fwidth, length, max,
 mix, mod, mul, positionGeometry, select, sign, smoothstep, sub,
 uniform, varying, vec2, vec3, vec4
} from 'three/tsl'
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const disk = Fn(([p, r]) => {
 const f = max(.012, fwidth(length(p)).mul(.56))
 return sub(1, smoothstep(r.sub(f), r.add(f), length(p)))
})
const irisColor = Fn(([uvEye, gaze, side, awake]) => {
 const p = uvEye
 const q = p.sub(gaze).add(vec2(mul(.095, side), .025)).mul(vec2(1, 1.05))
 const d = length(p)
 const ink = vec3(.007, .015, .045)
 const white = mix(vec3(1, .992, .96), vec3(.50, .66, .79), smoothstep(.45, 1, d).mul(.84)).toVar()
 white.mulAssign(sub(1, mul(.24, smoothstep(.55, .99, p.y))))
 const iris = mix(vec3(.026, .34, .49), ink, smoothstep(-.68, .22, q.y))
 const col = mix(white, ink, disk(q, .691)).toVar()
 col.assign(mix(col, iris, disk(q, .626)))
 col.assign(mix(col, ink.mul(.6), disk(q, .49)))
 col.assign(mix(col, vec3(1), disk(q.sub(vec2(-.18, .25)), .202)))
 col.assign(mix(col, vec3(.84, .98, 1), disk(q.sub(vec2(.26, -.17)), .083)))
 col.assign(mix(ink, col, disk(p, sub(.90, mul(.035, p.y))).mul(smoothstep(.02, .48, awake))))
 return col
})
const mouthColor = Fn(([p, mood, cheer, character]) => {
 const cheek = length(vec2(abs(p.x), p.y).sub(vec2(22, 3)).div(vec2(6.7, 3.8)))
 const blush = sub(1, smoothstep(.36, 1, cheek)).mul(.83)
 const w = add(7.6, cheer.mul(2))
 const x = p.x.div(w)
 const y = p.y.sub(mul(1.6, x).mul(x))
 const opening = add(1, mod(character.add(1), 2).mul(2.35)).add(cheer.mul(3))
 const bottom = opening.negate().mul(sub(1, x.mul(x)))
 const d = max(abs(p.x).sub(w), max(y.sub(.3), bottom.sub(y))).sub(.75).toVar()
 const aa = max(.37, fwidth(d).mul(.53))
 const fill = vec3(.035, .008, .024).toVar()
 const tongue = length(p.sub(vec2(.6, opening.negate().sub(1))).div(vec2(w.mul(.7), opening.mul(.78))))
 fill.assign(mix(fill, vec3(1, .095, .19), sub(1, smoothstep(.62, 1, tongue)).mul(smoothstep(1.7, 3, opening))))
 If(mood.greaterThan(.01), () => {
  d.assign(mix(d, length(p.div(vec2(4.5, 5.6))).sub(1).mul(5), mood))
  fill.assign(mix(fill, vec3(.055, .007, .015), mood))
 })
 const alpha = sub(1, smoothstep(aa.negate(), aa, d))
 return vec4(mix(vec3(1, .19, .17), fill, alpha), max(alpha, blush))
})

// A pair of rounded eyes, with a shared gaze but independent lids.
// All offsets are in the bin's local frame, before squash and stretch.
const eyes=mergeGeometries([-1,1].map(k=>new T.SphereGeometry(1,24,16).scale(9.2,11.1,4.6).translate(k*14,0,0)))
const smile=new T.PlaneGeometry(61,20)
const curve=x=>Math.max(0,Math.min(1,x))
const blink=(t,center)=>1-Math.pow(Math.max(0,1-Math.abs(t-center)/.115),1.6)
export function expression(bin,id){
 const group=new T.Group()
 group.position.set(0,20,27.25)
 group.rotation.x=.06
 group.userData={articulated:true,ready:true}
 bin.add(group)
 const gaze=uniform(new T.Vector2()),openEyes=uniform(new T.Vector2(1,1))
 const mood=uniform(0),joy=uniform(0)
 const p=positionGeometry
 const side=sign(p.x)
 const awake=select(side.lessThan(0),openEyes.x,openEyes.y)
 const eyeUV=vec2(p.x.sub(side.mul(14)).div(9.2),p.y.div(11.1))
 const eyeMat=new T.NodeMaterial()
 const y=p.y.mul(awake.mul(.884).add(.116)).add(awake.oneMinus().mul(sub(1.3,eyeUV.x.mul(eyeUV.x).mul(3))))
 eyeMat.positionNode=vec3(p.x,y,p.z.mul(awake.mul(.66).add(.34)))
 eyeMat.fragmentNode=vec4(irisColor(varying(eyeUV),gaze,varying(side),varying(awake)),1)
 group.add(new T.Mesh(eyes,eyeMat))
 const mouthMat=new T.NodeMaterial()
 mouthMat.transparent=true
 mouthMat.depthWrite=false
 mouthMat.fragmentNode=mouthColor(p.xy,mood,joy,float(id))
 const mouth=new T.Mesh(smile,mouthMat)
 mouth.position.set(0,-13,.25)
 group.add(mouth)
 bin.userData.act=(t,dx,dy,focus,cheer,hide,reduced)=>{
  group.visible=!hide
  if(hide)return
  const phase=(t+id*1.371)%(3.82+id*.243)
  const lid=reduced?1:Math.min(blink(phase,.52),id===3?blink(phase,.8):1)
  const wink=id===2&&!reduced?blink(t%7.5,4.12):1
  const close=1-curve((cheer-.54)*2.65)
  openEyes.value.set(lid*close,lid*close*wink)
  gaze.value.set(.235*Math.tanh(dx),.225*Math.tanh(dy))
  mood.value=focus
  joy.value=cheer
 }
}
