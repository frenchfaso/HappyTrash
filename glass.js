import * as T from 'three'

// Read only the small patch behind the vessel, after the opaque scene.
// The water reflector runs a nested render and must never sample itself.
const patches=new Map()
const center=new T.Vector3(),size=new T.Vector2()
function capture(renderer,scene,camera,geometry,obj){
 const u=this.uniforms
 this.uniformsNeedUpdate=true
 u.mirror.value=renderer.getRenderTarget()!==null
 if(u.mirror.value)return
 renderer.getDrawingBufferSize(size)
 center.setFromMatrixPosition(obj.matrixWorld).project(camera)
 const px=.5*size.y*camera.projectionMatrix.elements[5]*obj.matrixWorld.getMaxScaleOnAxis()/-obj.modelViewMatrix.elements[14]
 // Quantize patch sizes so scaling a projectile never reallocates a texture.
 const side=Math.min(512,Math.max(64,2**Math.ceil(Math.log2(82*px))))
 if(!patches.has(side)){
 const tex=new T.FramebufferTexture(side,side)
 tex.minFilter=tex.magFilter=T.LinearFilter
 patches.set(side,tex)
 }
 const origin=u.origin.value
 origin.set(Math.floor((center.x+1)*size.x*.5-side*.5),Math.floor((center.y+1)*size.y*.5-side*.5))
 u.frame.value=patches.get(side)
 u.pixels.value=px
 u.side.value=side
 renderer.copyFramebufferToTexture(u.frame.value,origin)
}

export function glassMaterial(id){
 const m=new T.ShaderMaterial({
  name:'Lake glass',transparent:true,depthWrite:true,
  uniforms:{
   frame:{value:null},origin:{value:new T.Vector2()},side:{value:1},pixels:{value:1},mirror:{value:false},
   tint:{value:new T.Vector3(...(id===3?[.05,.82,.39]:id===4?[.18,.92,.79]:[.34,.86,1]))},
   radius:{value:id===3||id===18?13:18},baseY:{value:id===3||id===18?-27:-21}
  },
  vertexShader:`
  varying vec3 normalView,eye,local;
  varying vec2 axis;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   normalView=normalMatrix*normal;
   eye=-p.xyz;
   local=position;
   axis=normalize(modelViewMatrix[1].xy);
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`
  uniform sampler2D frame;
  uniform vec2 origin;
  uniform float side,pixels,radius,baseY;
  uniform bool mirror;
  uniform vec3 tint;
  varying vec3 normalView,eye,local;
  varying vec2 axis;
  void main(){
   if(mirror){gl_FragColor=vec4(tint*.55,.84);return;}
   vec3 N=normalize(normalView),V=normalize(eye);
   float facing=clamp(dot(N,V),0.,1.);
   vec2 across=vec2(axis.y,-axis.x);
   float x=dot(N.xy,across);
   float h=local.y-baseY;
   float foot=1.-smoothstep(3.,6.,h);
   // Amplify refraction across the curved wall and the thick heel.
   vec3 ray=refract(-V,N,1./1.52);
   float width=clamp(length(local.xz)/radius,.25,1.);
   vec2 bend=(ray.xy+V.xy)*radius*width*(3.25+foot);
   bend+=axis*(3.8*sin(h*.16)+foot*7.);
   vec2 uv=clamp((gl_FragCoord.xy-origin+bend*pixels)/side,vec2(.002),vec2(.998));
   vec4 scene=texture2D(frame,uv);
   // The main canvas already holds display colours. Its transparent pixels
   // reveal the sky painted underneath the WebGL layer.
   vec3 bg=scene.rgb+(1.-scene.a)*vec3(.62,.85,1.);
   float edge=pow(1.-facing,1.3);
   float bottle=1.-step(.1,tint.r);
   vec3 transmitted=bg*mix(vec3(1.),tint,.50+.32*bottle);
   vec3 col=mix(transmitted,tint,.24+.26*bottle+edge*.35);
   col+=vec3(.035,.10,.12);
   col*=1.-edge*.59-foot*.32;
   float stripe=1.-smoothstep(.075,.155,abs(x+.52));
   float glint=1.-smoothstep(.023,.078,abs(x-.71));
   float shine=stripe*(.15+.8*smoothstep(-1.,3.,local.y-x*3.))+glint*.74;
   shine+=.78*(1.-smoothstep(.42,1.18,abs(h-3.1)));
   shine+=.9*smoothstep(.86,.99,dot(N,normalize(vec3(-.44,.52,.76))));
   shine+=.36*(1.-smoothstep(1.,2.,abs(local.y-8.*x+7.)));
   col=mix(col,vec3(.97,1.,1.),clamp(shine,0.,1.));
   float outline=1.-smoothstep(.13,.41,facing);
   col=mix(col,vec3(.025,.15,.23),outline);
   float alpha=mix(.53+.22*bottle,1.,max(scene.a,clamp(shine+edge+foot,0.,1.)));
   gl_FragColor=vec4(col,alpha);
  }`
 })
 m.onBeforeRender=capture
 return m
}
