import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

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
 const uniforms={
  gaze:{value:new T.Vector2()},openEyes:{value:new T.Vector2(1,1)},
  mood:{value:0},cheer:{value:0},character:{value:id}
 }
 const eyePair=new T.Mesh(eyes,new T.ShaderMaterial({
  uniforms,
  vertexShader:`
  uniform vec2 openEyes;
  varying vec2 uvEye;
  varying float side,awake;
  void main(){
   vec3 p=position;
   side=sign(p.x);
   awake=side<0.?openEyes.x:openEyes.y;
   uvEye=vec2((p.x-14.*side)/9.2,p.y/11.1);
   p.y=p.y*(.116+.884*awake)+(1.-awake)*(1.3-3.*uvEye.x*uvEye.x);
   p.z*=.34+.66*awake;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  uniform vec2 gaze;
  varying vec2 uvEye;
  varying float side,awake;
  float disk(vec2 p,float r){float f=max(.012,fwidth(length(p))*.56);return 1.-smoothstep(r-f,r+f,length(p));}
  void main(){
   vec2 p=uvEye;
   vec2 q=(p-gaze+vec2(.095*side,.025))*vec2(1.,1.05);
   float d=length(p);
   vec3 ink=vec3(.007,.015,.045);
   vec3 white=mix(vec3(1.,.992,.96),vec3(.50,.66,.79),smoothstep(.45,1.,d)*.84);
   white*=1.-.24*smoothstep(.55,.99,p.y);
   vec3 iris=mix(vec3(.026,.34,.49),ink,smoothstep(-.68,.22,q.y));
   vec3 col=mix(white,ink,disk(q,.691));
   col=mix(col,iris,disk(q,.626));
   col=mix(col,ink*.6,disk(q,.49));
   col=mix(col,vec3(1.),disk(q-vec2(-.18,.25),.202));
   col=mix(col,vec3(.84,.98,1.),disk(q-vec2(.26,-.17),.083));
   col=mix(ink,col,disk(p,.90-.035*p.y)*smoothstep(.02,.48,awake));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 group.add(eyePair)
 const mouth=new T.Mesh(smile,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 p;
   void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
   varying vec2 p;
   uniform float mood,cheer,character;
   void main(){
    float cheek=length((vec2(abs(p.x),p.y)-vec2(22.,3.))/vec2(6.7,3.8));
    float blush=(1.-smoothstep(.36,1.,cheek))*.83;
    float w=7.6+cheer*2.;
    float x=p.x/w;
    float y=p.y-1.6*x*x;
    float opening=1.+mod(character+1.,2.)*2.35+cheer*3.;
    float bottom=-opening*(1.-x*x);
    float d=max(abs(p.x)-w,max(y-.3,bottom-y))-.75;
    float aa=max(.37,fwidth(d)*.53);
    vec3 fill=vec3(.035,.008,.024);
    float tongue=length((p-vec2(.6,-opening-1.))/vec2(w*.7,opening*.78));
    fill=mix(fill,vec3(1.,.095,.19),(1.-smoothstep(.62,1.,tongue))*smoothstep(1.7,3.,opening));
    if(mood>.01){
     d=mix(d,(length(p/vec2(4.5,5.6))-1.)*5.,mood);
     fill=mix(fill,vec3(.055,.007,.015),mood);
    }
    float alpha=1.-smoothstep(-aa,aa,d);
    gl_FragColor=vec4(mix(vec3(1.,.19,.17),fill,alpha),max(alpha,blush));
    #include <colorspace_fragment>
   }`
 }))
 mouth.position.set(0,-13,.25)
 group.add(mouth)
 bin.userData.act=(t,dx,dy,focus,cheer,hide,reduced)=>{
  group.visible=!hide
  if(hide)return
  const phase=(t+id*1.371)%(3.82+id*.243)
  const lid=reduced?1:Math.min(blink(phase,.52),id===3?blink(phase,.8):1)
  const wink=id===2&&!reduced?blink(t%7.5,4.12):1
  const close=1-curve((cheer-.54)*2.65)
  uniforms.openEyes.value.set(lid*close,lid*close*wink)
  uniforms.gaze.value.set(.235*Math.tanh(dx),.225*Math.tanh(dy))
  uniforms.mood.value=focus
  uniforms.cheer.value=cheer
 }
}
