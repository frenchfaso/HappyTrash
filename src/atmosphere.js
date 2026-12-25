import {
 Fn, abs, add, attribute, dot, floor, fract, max,
 mix, mul, normalView, output, positionGeometry, sin, smoothstep, sub,
 uniform, uv, varying, vec2, vec3, vec4
} from 'three/tsl'
import * as T from 'three/webgpu'
const random2d = Fn(([p]) => {
 const v = fract(p.xyx.mul(vec3(.1031, .1030, .0973))).toVar()
 v.addAssign(dot(v, v.yzx.add(33.33)))
 return fract(v.x.add(v.y).mul(v.z))
})
const noise2d = Fn(([p]) => {
 const i = floor(p), u = fract(p).toVar()
 u.assign(u.mul(u).mul(sub(3, mul(2, u))))
 return mix(mix(random2d(i), random2d(i.add(vec2(1, 0))), u.x), mix(random2d(i.add(vec2(0, 1))), random2d(i.add(vec2(1))), u.x), u.y)
})
const ridge = Fn(([pos, tint, height, dusk]) => {
 const p = pos.xy
 const t = p.y.div(height)
 const strata = vec2(p.x.add(mul(.15, p.y)), p.y.mul(.46))
 const crag = noise2d(strata.mul(.031)).add(mul(.4, noise2d(strata.mul(.095)))).add(mul(.24, noise2d(strata.mul(.22))))
 const forest = noise2d(p.mul(.016)).add(mul(.36, noise2d(p.mul(.054)))).add(mul(.24, noise2d(p.mul(.16))))
 const edge = add(.13, mul(.34, abs(p.x.sub(500).div(height)))).add(mul(.21, forest.sub(.78)))
 const moss = sub(1, smoothstep(edge.sub(.025), edge.add(.04), t.mul(1.35).add(mul(.10, crag))))
 const col = mix(tint, tint.mul(vec3(1, .98, .93)), .4).mul(add(.79, mul(.31, crag))).toVar()
 const pine = mix(vec3(.021, .205, .168), vec3(.099, .045, .147), dusk).mul(add(.45, mul(.77, forest)))
 col.assign(mix(col, pine, moss.mul(.58)))
 const haze = mul(.26, sub(1, smoothstep(-.05, .34, t))).add(.055)
 col.assign(mix(col, mix(vec3(.49, .81, .95), vec3(1, .42, .27), dusk), haze))
 col.addAssign(vec3(.91, .77, .57).mul(max(0, crag.sub(1.08))).mul(.27))
 return col
})

// Both backends use the same positions and vertex colours for the distant scenery.
const tint=attribute('color','vec3')
const pos=positionGeometry
export function ridgeMaterial(dusk,H){
 const mat=new T.NodeMaterial()
 mat.side=T.DoubleSide
 mat.fragmentNode=vec4(ridge(pos,tint,uniform(H),uniform(+dusk)),1)
 return mat
}
export function cumulus(dusk){
 const mat=new T.NodeMaterial()
 const rim=smoothstep(-7,31,pos.y.add(pos.x.mul(.15)).add(pos.z.mul(.58)))
 const shade=dusk?vec3(.79,.24,.31):vec3(.49,.79,1)
 const sun=dusk?vec3(1,.69,.39):vec3(1,.995,.93)
 mat.fragmentNode=vec4(mix(mix(shade,sun,rim.mul(.82).add(.18)),tint,.22),1)
 return mat
}
export function breeze(dusk,depth){
 const mat=new T.MeshLambertNodeMaterial({vertexColors:true,side:T.DoubleSide})
 const timer=uniform(0),lakeDepth=uniform(depth)
 mat.userData.timer=timer
 const leaf=smoothstep(.01,.08,tint.g.sub(max(tint.r,tint.b.mul(.7))))
 const away=smoothstep(.23,.44,pos.x.sub(500).abs().div(lakeDepth))
 const sway=leaf.mul(away).mul(smoothstep(80,160,pos.y).add(.14))
 const gust=sin(timer.mul(1.61).add(pos.z.mul(.017))).mul(3.25)
 const flutter=sin(timer.mul(3.4).add(pos.y.mul(.054))).mul(1.2)
 mat.positionNode=pos.add(vec3(sway.mul(gust.add(flutter)),0,0))
 const mist=varying(smoothstep(.35,.85,pos.z.negate().div(lakeDepth)))
 const haze=dusk?vec3(1,.46,.27):vec3(.34,.7,.94)
 const rim=vec3(1,.93,.55).mul(.12).mul(smoothstep(.35,.96,normalView.y))
 mat.outputNode=vec4(mix(output.rgb,haze,mist.mul(.13)).add(rim),1)
 return mat
}
export function lampGlow(root,x,z){
 const mat=new T.NodeMaterial()
 mat.transparent=true
 mat.blending=T.AdditiveBlending
 mat.depthWrite=false
 const r=uv().mul(2).sub(1).length()
 mat.fragmentNode=vec4(1,.57,.14,r.oneMinus().max(0).pow(3).mul(.83))
 const glow=new T.Mesh(new T.PlaneGeometry(108,108),mat)
 glow.position.set(x,150,z+14)
 root.add(glow)
 return mat
}
