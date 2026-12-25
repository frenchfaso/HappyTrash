import {
 Fn, abs, add, cameraProjectionMatrix, clamp, dot, max, mix,
 modelViewMatrix, mul, normalViewGeometry, normalize, positionGeometry, positionView, positionViewDirection, pow,
 refract, sRGBTransferEOTF, sRGBTransferOETF, screenUV, smoothstep, step, sub, uniform,
 vec2, vec3, vec4, viewportTexture
} from 'three/tsl'
import * as T from 'three/webgpu'
const glassColor = Fn(([N, local, tint, x, h, facing, foot, bg, opacity]) => {
 const edge = pow(sub(1, facing), 1.3)
 const bottle = sub(1, step(.1, tint.r))
 const transmitted = bg.mul(mix(vec3(1), tint, add(.50, mul(.32, bottle))))
 const col = mix(transmitted, tint, add(.24, mul(.26, bottle)).add(edge.mul(.35))).toVar()
 col.addAssign(vec3(.035, .10, .12))
 col.mulAssign(sub(1, edge.mul(.59)).sub(foot.mul(.32)))
 const stripe = sub(1, smoothstep(.075, .155, abs(x.add(.52))))
 const glint = sub(1, smoothstep(.023, .078, abs(x.sub(.71))))
 const shine = stripe.mul(add(.15, mul(.8, smoothstep(-1, 3, local.y.sub(x.mul(3)))))).add(glint.mul(.74)).toVar()
 shine.addAssign(mul(.78, sub(1, smoothstep(.42, 1.18, abs(h.sub(3.1))))))
 shine.addAssign(mul(.9, smoothstep(.86, .99, dot(N, normalize(vec3(-.44, .52, .76))))))
 shine.addAssign(mul(.36, sub(1, smoothstep(1, 2, abs(local.y.sub(mul(8, x)).add(7))))))
 col.assign(mix(col, vec3(.97, 1, 1), clamp(shine, 0, 1)))
 const outline = sub(1, smoothstep(.13, .41, facing))
 col.assign(mix(col, vec3(.025, .15, .23), outline))
 const alpha = mix(add(.53, mul(.22, bottle)), 1, max(opacity, clamp(shine.add(edge).add(foot), 0, 1)))
 return vec4(col, alpha)
})

// Read the opaque scene behind the vessel. Three.js keeps separate
// framebuffer textures for the lake reflection and the main camera.
const backdrop=viewportTexture()
export function glassMaterial(id){
 const mat=new T.NodeMaterial()
 mat.name='Lake glass'
 mat.transparent=true
 const bottle=id===3||id===18
 const radius=uniform(bottle?13:18)
 const tint=uniform(new T.Vector3(...(id===3?[.05,.82,.39]:id===4?[.18,.92,.79]:[.34,.86,1])))
 const N=normalViewGeometry.normalize(),V=positionViewDirection
 const axis=modelViewMatrix.element(1).xy.normalize()
 const facing=N.dot(V).saturate()
 const x=N.xy.dot(vec2(axis.y,axis.x.negate()))
 const h=positionGeometry.y.add(uniform(bottle?27:21))
 const foot=smoothstep(3,6,h).oneMinus()
 const ray=refract(V.negate(),N,1/1.52)
 const width=positionGeometry.xz.length().div(radius).clamp(.25,1)
 const wall=ray.xy.add(V.xy).mul(radius).mul(width).mul(foot.add(3.25))
 const bend=wall.add(axis.mul(h.mul(.16).sin().mul(3.8).add(foot.mul(7))))
 const scale=modelViewMatrix.element(0).xyz.length().div(positionView.z.negate()).mul(.5)
 const projection=vec2(cameraProjectionMatrix.element(0).x,cameraProjectionMatrix.element(1).y.negate())
 const scene=backdrop.sample(screenUV.add(bend.mul(projection).mul(scale)).clamp(.002,.998))
 // Tint and highlights were painted in display colour space.
 const bg=sRGBTransferOETF(scene.rgb).add(scene.a.oneMinus().mul(vec3(.62,.85,1)))
 const glass=glassColor(N,positionGeometry,tint,x,h,facing,foot,bg,scene.a)
 mat.fragmentNode=vec4(sRGBTransferEOTF(glass.rgb),glass.a)
 return mat
}
