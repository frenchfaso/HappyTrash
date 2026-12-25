import {
 Fn, add, dFdx, dFdy, mix, mul, positionGeometry, positionLocal,
 reflector, screenUV, sin, smoothstep, sub, uniform, uv, vec2,
 vec3, vec4
} from 'three/tsl'
import * as T from 'three/webgpu'
const lakeColor = Fn(([p, t, f, g, refl, nearC, farC, sun, depth01, sunDistance]) => {
 const sky = mix(vec3(.32, .68, .94), vec3(.98, .44, .28), sun)
 const ripples = sin(p.x.mul(.018).add(p.y.mul(.107)).add(g.mul(.6)).add(t.mul(.93)))
 const d = smoothstep(.12, 1, depth01)
 const evening = smoothstep(.32, .99, sun)
 const lake = mix(nearC, farC, d).toVar()
 lake.addAssign(vec3(.035, .18, .18).mul(sub(1, evening)).mul(sin(mul(3.14, d))))
 lake.mulAssign(add(.87, mul(.066, f)).add(mul(.075, g)).add(mul(.055, ripples)))
 const col = mix(lake, mix(sky, refl.rgb, refl.a), add(.17, mul(.24, depth01))).toVar()
 const crest = f.add(g)
 const glare = sub(1, smoothstep(6, add(105, mul(22, g)).mul(sub(1, mul(.38, depth01))), sunDistance))
 const sunlight = mix(vec3(1, .97, .78), vec3(1, .72, .35), evening)
 col.addAssign(sunlight.mul(glare).mul(sun).mul(add(.27, mul(1.65, smoothstep(1.15, 2.38, crest)))))
 col.addAssign(vec3(.72, .93, 1).mul(smoothstep(2.26, 2.56, crest)).mul(sub(.95, mul(.51, depth01))))
 const path = sub(1, smoothstep(.0, .6, sunDistance.mul(.001)))
 col.addAssign(vec3(1, .84, .76).mul(add(.094, mul(.16, path))).mul(smoothstep(.73, 1, depth01)))
 const fleck = smoothstep(2.18, 2.7, crest.add(mul(.34, ripples)))
 col.addAssign(mix(vec3(.81, 1, 1), vec3(1, .67, .31), evening).mul(fleck).mul(add(.58, path)))
 // Broken, sunlit wavelets and a cooler fringe at the foot of the cliffs.
 const caustic = smoothstep(.84, 1, ripples).mul(smoothstep(.26, 1, f))
 col.addAssign(mix(vec3(.21, .56, .47), vec3(.61, .26, .12), evening).mul(caustic).mul(sub(1, d)).mul(.52))
 const lightPath = glare.mul(glare).mul(smoothstep(.53, 1.4, g.add(mul(.42, f))))
 col.addAssign(vec3(1, .79, .49).mul(sun).mul(lightPath).mul(.68))
 col.addAssign(mul(.013, p.z))
 return col
})

export function makeWater(W,depth,dusk,sunX){
 const mat=new T.NodeMaterial()
 mat.name='Garda'
 const water=new T.Mesh(new T.PlaneGeometry(W*1.85,depth+80,185,76),mat)
 water.rotation.x=-Math.PI/2
 const clock=uniform(0)
 const near=uniform(new T.Color(dusk?0x49367f:0x0ae7c8))
 const far=uniform(new T.Color(dusk?0xe88380:0x006cc4))
 const path=uniform(new T.Vector2(sunX,W))
 const sun=uniform(dusk?1:.32)
 const {x,y}=positionGeometry
 const wave=(a,b,speed)=>sin(x.mul(a).add(y.mul(b)).add(clock.mul(speed)))
 const height=wave(.041,.085,1.9).mul(1.65).add(wave(-.02,.11,-1.6).mul(1.2)).add(wave(.065,.157,2.9).mul(.67))
 mat.positionNode=vec3(x,y,height)

 // Distort a lower-resolution planar reflection. The sun stays in screen
 // space while the crest pattern travels through the lake in local space.
 const mirror=reflector({resolutionScale:.5,bounces:false})
 water.add(mirror.target)
 const p=positionLocal
 const f=sin(p.x.mul(.044).add(p.y.mul(.24)).add(clock.mul(2.14)).add(sin(p.x.mul(.036).sub(clock))))
 const g=sin(p.y.mul(.38).sub(p.x.mul(.023)).sub(clock.mul(2.3))).add(sin(p.y.mul(.19).add(clock.mul(1.55)).add(p.x.mul(.065))))
 const slope=vec2(dFdx(p.z),dFdy(p.z)).mul(.006).clamp(-.008,.008)
 const wobble=vec2(g.mul(.004),f.mul(.012).add(g.mul(.006))).add(slope)
 mirror.uvNode=mirror.uvNode.sub(wobble).clamp(.002,.998)
 const distance=screenUV.x.sub(path.x).abs().mul(path.y)
 mat.fragmentNode=vec4(lakeColor(p,clock,f,g,mirror,near,far,sun,uv().y,distance),1)

 // Cap the offscreen pass at about 20 Hz. Surface motion still runs every frame.
 const bufferSize=new T.Vector2()
 const pass=mirror.reflector,reflect=pass.updateBefore.bind(pass)
 let last=-1
 pass.updateBefore=frame=>{
  if(clock.value-last<.049&&clock.value>=last)return
  last=clock.value
  const size=frame.renderer.getDrawingBufferSize(bufferSize)
  pass.resolutionScale=Math.min(1,850/size.x,480/size.y)
  return reflect(frame)
 }
 water.userData.timer=clock
 mat.addEventListener('dispose',()=>mirror.dispose())
 return water
}
