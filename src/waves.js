import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
export function makeWater(W,depth,dusk,sunX){
 const shader={
 name:'Garda',
 uniforms:{tDiffuse:{value:null},textureMatrix:{value:null},color:{value:null},t:{value:0},sunPath:{value:new T.Vector2(2*sunX-1,W*.5)},
 nearC:{value:new T.Color(dusk?0x49367f:0x0ae7c8)},farC:{value:new T.Color(dusk?0xe88380:0x006cc4)},sun:{value:dusk?1:.32}},
 vertexShader:`
 uniform mat4 textureMatrix;
 uniform float t;
 uniform vec2 sunPath;
 varying vec4 mirror;
 varying vec3 p;
 varying float depth01,sunOffset;
 void main(){
 p=position;
 depth01=uv.y;
 p.z=1.65*sin(.041*p.x+.085*p.y+t*1.9)+1.2*sin(.11*p.y-.02*p.x-t*1.6)+.67*sin(.065*p.x+.157*p.y+t*2.9);
 mirror=textureMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 // Offset from the sun in clip space. Keep the wave pattern in lake space.
 sunOffset=(gl_Position.x-sunPath.x*gl_Position.w)*sunPath.y;
 }`,
 fragmentShader:`
 uniform sampler2D tDiffuse;
 uniform vec3 nearC,farC;
 uniform float t,sun;
 varying vec4 mirror;
 varying vec3 p;
 varying float depth01,sunOffset;
 void main(){
 float f=sin(p.x*.044+p.y*.24+t*2.14+sin(p.x*.036-t));
 float g=sin(p.y*.38-p.x*.023-t*2.3)+sin(p.y*.19+t*1.55+p.x*.065);
 vec2 slope=vec2(dFdx(p.z),dFdy(p.z))*.006;
 vec2 offset=vec2(.004*g,.012*f+.006*g)+clamp(slope,vec2(-.008),vec2(.008));
 vec4 refl=texture2D(tDiffuse,clamp(mirror.xy/mirror.w+offset,vec2(.002),vec2(.998)));
 vec3 sky=mix(vec3(.32,.68,.94),vec3(.98,.44,.28),sun);
 float ripples=sin(p.x*.018+p.y*.107+g*.6+t*.93);
 float d=smoothstep(.12,1.,depth01);
 float evening=smoothstep(.32,.99,sun);
 vec3 lake=mix(nearC,farC,d);
 lake+=vec3(.035,.18,.18)*(1.-evening)*sin(3.14*d);
 lake*=.87+.066*f+.075*g+.055*ripples;
 vec3 col=mix(lake,mix(sky,refl.rgb,refl.a),.17+.24*depth01);
 float sunDistance=abs(sunOffset)*gl_FragCoord.w,crest=f+g;
 float glare=1.-smoothstep(6.,(105.+22.*g)*(1.-.38*depth01),sunDistance);
 vec3 sunlight=mix(vec3(1.,.97,.78),vec3(1.,.72,.35),evening);
 col+=sunlight*glare*sun*(.27+1.65*smoothstep(1.15,2.38,crest));
 col+=vec3(.72,.93,1.)*smoothstep(2.26,2.56,crest)*(.95-.51*depth01);
 float path=1.-smoothstep(.0,.6,sunDistance*.001);
 col+=vec3(1.,.84,.76)*(.094+.16*path)*smoothstep(.73,1.,depth01);
 float fleck=smoothstep(2.18,2.7,crest+.34*ripples);
 col+=mix(vec3(.81,1.,1.),vec3(1.,.67,.31),evening)*fleck*(.58+path);
 // Broken, sunlit wavelets and a cooler fringe at the foot of the cliffs.
 float caustic=smoothstep(.84,1.,ripples)*smoothstep(.26,1.,f);
 col+=mix(vec3(.21,.56,.47),vec3(.61,.26,.12),evening)*caustic*(1.-d)*.52;
 float lightPath=glare*glare*smoothstep(.53,1.4,g+.42*f);
 col+=vec3(1.,.79,.49)*sun*lightPath*.68;
 col+=.013*p.z;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
 }
 const water=new Reflector(new T.PlaneGeometry(W*1.85,depth+80,185,76),{
 textureWidth:Math.min(innerWidth,850),textureHeight:Math.min(innerHeight,480),multisample:0,clipBias:.001,shader})
 water.rotation.x=-Math.PI/2
 const reflect=water.onBeforeRender
 let last=-1
 water.onBeforeRender=function(renderer,scene,camera){
 const time=this.material.uniforms.t.value
 if(time-last<.049&&time>=last)return
 last=time
 // Only the camera changes for the nested reflection pass.
 const update=scene.matrixWorldAutoUpdate
 scene.matrixWorldAutoUpdate=false
 try{reflect.call(this,renderer,scene,camera)}
 finally{scene.matrixWorldAutoUpdate=update}
 }
 return water
}
