import * as T from 'three'

// Paint distance and cool reflected skylight directly into the scenery.
// No full-screen passes or extra render targets are needed on mobile.
const noise=`
float random2d(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise2d(vec2 p){
 vec2 i=floor(p),u=fract(p);
 u=u*u*(3.-2.*u);
 return mix(mix(random2d(i),random2d(i+vec2(1.,0.)),u.x),
 mix(random2d(i+vec2(0.,1.)),random2d(i+vec2(1.)),u.x),u.y);
}`
const backdrop=`
 varying vec3 tint,pos;
 void main(){
  pos=position;
  tint=color;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
export function ridgeMaterial(dusk,H){
 return new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,
  uniforms:{height:{value:H},dusk:{value:+dusk}},
  vertexShader:backdrop,
  fragmentShader:`
  varying vec3 tint,pos;
  uniform float height,dusk;
  ${noise}
  void main(){
   vec2 p=pos.xy;
   float t=p.y/height;
   vec2 strata=vec2(p.x+.15*p.y,p.y*.46);
   float crag=noise2d(strata*.031)+.4*noise2d(strata*.095)+.24*noise2d(strata*.22);
   float forest=noise2d(p*.016)+.36*noise2d(p*.054)+.24*noise2d(p*.16);
   float edge=.13+.34*abs((p.x-500.)/height)+.21*(forest-.78);
   float moss=1.-smoothstep(edge-.025,edge+.04,t*1.35+.10*crag);
   vec3 col=mix(tint,tint*vec3(1.,.98,.93),.4)*(.79+.31*crag);
   vec3 pine=mix(vec3(.021,.205,.168),vec3(.099,.045,.147),dusk)*(.45+.77*forest);
   col=mix(col,pine,moss*.58);
   float haze=.26*(1.-smoothstep(-.05,.34,t))+.055;
   col=mix(col,mix(vec3(.49,.81,.95),vec3(1.,.42,.27),dusk),haze);
   col+=vec3(.91,.77,.57)*max(0.,crag-1.08)*.27;
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 })
}
export function cumulus(dusk){
 return new T.ShaderMaterial({
  vertexColors:true,uniforms:{dusk:{value:+dusk}},
  vertexShader:backdrop,
  fragmentShader:`
  varying vec3 pos,tint;
  uniform float dusk;
  void main(){
    float rim=smoothstep(-7.,31.,pos.y+.15*pos.x+pos.z*.58);
    vec3 shade=mix(vec3(.49,.79,1.),vec3(.79,.24,.31),dusk);
    vec3 sun=mix(vec3(1.,.995,.93),vec3(1.,.69,.39),dusk);
    vec3 col=mix(shade,sun,.18+.82*rim);
    col=mix(col,tint,.22);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`
 })
}
export function breeze(dusk,depth){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const timer={value:0}
 mat.userData.timer=timer
 mat.onBeforeCompile=shader=>{
  shader.uniforms.seconds=timer
  shader.uniforms.lakeDepth={value:depth}
  shader.uniforms.evening={value:+dusk}
  shader.vertexShader='uniform float seconds,lakeDepth;varying float mist;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   mist=smoothstep(.35,.85,-position.z/lakeDepth);
   float leaf=smoothstep(.01,.08,color.g-max(color.r,color.b*.7));
   float away=smoothstep(.23,.44,abs(position.x-500.)/lakeDepth);
   float sway=leaf*away*(.14+smoothstep(80.,160.,position.y));
   transformed.x+=sway*(3.25*sin(seconds*1.61+position.z*.017)+1.2*sin(seconds*3.4+position.y*.054));
  `)
  shader.fragmentShader='uniform float evening;varying float mist;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,mix(vec3(.34,.7,.94),vec3(1.,.46,.27),evening),.13*mist);
   outgoingLight+=vec3(1.,.93,.55)*.12*smoothstep(.35,.96,normal.y);
   #include <opaque_fragment>
  `)
 }
 return mat
}
export function lampGlow(root,x,z){
 const glow=new T.Mesh(new T.PlaneGeometry(108,108),new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`
 varying vec2 offset;
 void main(){offset=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
 fragmentShader:`
 varying vec2 offset;
 void main(){float r=length(offset);gl_FragColor=vec4(1.,.57,.14,.83*pow(max(0.,1.-r),3.));}
 `
 }))
 glow.position.set(x,150,z+14)
 root.add(glow)
 return glow.material
}
