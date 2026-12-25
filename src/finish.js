import {
 Fn, If, abs, add, attribute, cameraViewMatrix, clamp, diffuseColor,
 dot, exp, float, int, max, mix, mul, normalView,
 normalize, output, positionGeometry, positionViewDirection, pow, reflect, select, sin,
 smoothstep, sub, uniform, vec2, vec3, vec4
} from 'three/tsl'
import * as T from 'three/webgpu'

// One shader per batch. Surface response travels with the vertices, even
// after the handle, fasteners, enamel and timber have been merged.
const satin=0, alloy=3, timber=4
export const enamel=1, rubber=2, binWall=5, binLid=6, foil=7
export function finishFor(color){
 if([0xaac1cc,0x557483,0x89b1bd,0x819bb0,0xffaf14].includes(color))return alloy
 if([0x14283c,0x182535,0x172130,0x162847,0x172c74].includes(color))return rubber
 if([0xb3632c,0xd67a2e,0x793f2a,0x9f4d28,0xd88a4e,0xa45424].includes(color))return timber
 return satin
}
const enamelLight = Fn(([light, base, P, V, N, L, surfaceId]) => {
 const outgoingLight = light.toVar()
 const surface = int(surfaceId.add(.5))
 const edge = sub(1, clamp(dot(N, V), 0, 1))
 const R = reflect(V.negate(), N)
 const h = max(0, dot(N, normalize(L.add(V))))
 const sky = smoothstep(-.18, .74, R.y)
 const gloss = float(.33).toVar()
 const ao = float(1).toVar()
 If(surface.equal(enamel).or(surface.equal(binWall)).or(surface.equal(binLid)), () => {
  gloss.assign(.75)
 })
 If(surface.equal(rubber), () => {
  gloss.assign(.11)
 })
 If(surface.equal(alloy).or(surface.equal(foil)), () => {
  const reflected = mix(vec3(.20, .25, .40), vec3(1.48, 1.57, 1.66), smoothstep(.0, .13, R.y)).toVar()
  reflected.addAssign(mul(.83, exp(abs(R.y.add(.21)).negate().mul(12))).add(mul(.56, smoothstep(.70, .80, abs(R.x)))))
  outgoingLight.assign(mix(outgoingLight, base.mul(reflected), select(surface.equal(alloy), .63, .36)))
  gloss.assign(1)
 })
 If(surface.equal(timber), () => {
  const b = P.x.add(mul(.75, P.z)).add(mul(1.3, sin(P.y.mul(.125).add(P.x.mul(.07))))).add(mul(.6, sin(mul(.25, P.y))))
  const grain = add(.5, mul(.5, sin(b.mul(1.83).add(sin(b.mul(.95)).mul(2)))))
  outgoingLight.mulAssign(vec3(1, .97, .91).mul(add(.96, mul(.09, grain)).sub(mul(.16, pow(grain, 6)))))
  gloss.assign(.19)
 })
 If(surface.equal(binWall), () => {
  const u = P.x.div(add(35.16, mul(.083, P.y)))
  const side = smoothstep(.55, 1, abs(u))
  ao.assign(sub(1, mul(.44, smoothstep(29, 46, P.y))).mul(add(.74, mul(.26, smoothstep(-49, -12, P.y)))))
  outgoingLight.mulAssign(mix(vec3(.76, .67, .83), vec3(1.25, 1.19, 1.04), smoothstep(-52, 29, P.y)))
  outgoingLight.mulAssign(sub(1, mul(.17, side)))
  // Long soft reflections of the sky on the convex face.
  const lines = vec2(u).add(vec2(.775, -.815)).mul(vec2(13, 22))
  const strip = dot(exp(lines.negate().mul(lines)), vec2(1, .55))
  outgoingLight.addAssign(strip.mul(vec3(.29, .34, .38)).mul(smoothstep(-42, 28, P.y)))
  outgoingLight.addAssign(mul(.07, vec3(.85, .96, 1)).mul(smoothstep(.26, .9, u.negate())))
 })
 If(surface.equal(binLid), () => {
  ao.assign(add(.78, mul(.22, smoothstep(0, 15, P.z))))
  outgoingLight.mulAssign(add(.92, mul(.32, smoothstep(0, 65, P.z))))
 })
 // Narrow lacquer edge and warm ground bounce keep saturated props
 // legible against both the blue morning water and the evening sky.
 If(surface.equal(binWall).or(surface.equal(binLid)), () => {
  const lip = smoothstep(.72, .99, edge).mul(smoothstep(-.4, .42, N.y))
  outgoingLight.addAssign(vec3(.39, .46, .54).mul(lip))
  outgoingLight.addAssign(base.mul(vec3(.23, .095, .044)).mul(max(0, N.y.negate())))
 })
 const rim = edge.mul(edge).mul(add(.23, mul(.77, sky)))
 const softbox = vec3(.65, .86, 1).mul(sky).mul(.045).add(vec3(1, .97, .85).mul(mul(.12, pow(h, 13)).add(mul(.73, pow(h, 74))))).toVar()
 softbox.addAssign(vec3(.75, .91, 1).mul(rim).mul(.60))
 softbox.addAssign(vec3(1, .81, .49).mul(pow(max(dot(N, normalize(vec3(.62, -.69, .32))), 0), 8)).mul(.095))
 outgoingLight.assign(outgoingLight.mul(ao).add(softbox.mul(gloss).mul(ao)))
 return outgoingLight
})

// Share the view-space key direction between the enamel and the passers-by.
export const keyDirection=uniform(new T.Vector3())
export const keyView=cameraViewMatrix.mul(vec4(keyDirection,0)).xyz.normalize()

class EnamelMaterial extends T.MeshToonNodeMaterial{
 setupLightingModel(){
  const model=super.setupLightingModel()
  model.direct=({lightDirection,lightColor,reflectedLight})=>{
   const d=normalView.dot(lightDirection)
   const wrap=smoothstep(-.55,.97,d)
   const ramp=wrap.mul(.68).add(.055).add(smoothstep(-.03,.12,d).mul(.20)).add(smoothstep(.72,.93,d).mul(.12))
   const shade=mix(vec3(.64,.74,1),vec3(1,.98,.91),wrap)
   reflectedLight.directDiffuse.addAssign(diffuseColor.rgb.mul(lightColor).mul(shade).mul(ramp).div(Math.PI))
  }
  return model
 }
}
export function studioPaint(){
 const mat=new EnamelMaterial({vertexColors:true})
 mat.name='Lakeside enamel'
 mat.outputNode=vec4(enamelLight(output.rgb,diffuseColor.rgb,positionGeometry,positionViewDirection,normalView,keyView,attribute('finishId','float')),1)
 return mat
}
