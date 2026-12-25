import * as T from 'three'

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
export function studioPaint(){
 const mat=new T.MeshToonMaterial({vertexColors:true})
 mat.name='Lakeside enamel'
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='attribute float finishId; varying float surfaceId; varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 surfaceId=finishId;
 localPos=position;
 `)
 shader.fragmentShader='varying float surfaceId; varying vec3 localPos;\n'+shader.fragmentShader
 .replace('#include <gradientmap_pars_fragment>',`
 vec3 getGradientIrradiance(vec3 n,vec3 l){
   float d=dot(n,l);
   float wrap=smoothstep(-.55,.97,d);
   float ramp=.055+.68*wrap+.20*smoothstep(-.03,.12,d)+.12*smoothstep(.72,.93,d);
   return mix(vec3(.64,.74,1.),vec3(1.,.98,.91),wrap)*ramp;
 }
 `)
 .replace('#include <opaque_fragment>',`
 vec3 P=localPos;
 int surface=int(surfaceId+.5);
 vec3 V=geometryViewDir, N=geometryNormal;
 vec3 L=normalize(directionalLights[0].direction);
 float edge=1.-clamp(dot(N,V),0.,1.);
 vec3 R=reflect(-V,N);
 float h=max(0.,dot(N,normalize(L+V)));
 float sky=smoothstep(-.18,.74,R.y);
 float gloss=.33;
 float ao=1.;
 if(surface==1||surface==5||surface==6)gloss=.75;
 if(surface==2)gloss=.11;
 if(surface==3||surface==7){
   vec3 reflected=mix(vec3(.20,.25,.40),vec3(1.48,1.57,1.66),smoothstep(.0,.13,R.y));
   reflected+=.83*exp(-abs(R.y+.21)*12.)+.56*smoothstep(.70,.80,abs(R.x));
   outgoingLight=mix(outgoingLight,diffuseColor.rgb*reflected,surface==3?.63:.36);
   gloss=1.;
 }
 if(surface==4){
   float b=P.x+.75*P.z+1.3*sin(P.y*.125+P.x*.07)+.6*sin(.25*P.y);
   float grain=.5+.5*sin(b*1.83+sin(b*.95)*2.);
   outgoingLight*=vec3(1.,.97,.91)*(.96+.09*grain-.16*pow(grain,6.));
   gloss=.19;
 }
 if(surface==5){
   float u=P.x/(35.16+.083*P.y);
   float side=smoothstep(.55,1.,abs(u));
   ao=(1.-.44*smoothstep(29.,46.,P.y))*(.74+.26*smoothstep(-49.,-12.,P.y));
   outgoingLight*=mix(vec3(.76,.67,.83),vec3(1.25,1.19,1.04),smoothstep(-52.,29.,P.y));
   outgoingLight*=1.-.17*side;
   // Long soft reflections of the sky on the convex face.
   vec2 lines=(vec2(u)+vec2(.775,-.815))*vec2(13.,22.);
   float strip=dot(exp(-lines*lines),vec2(1.,.55));
   outgoingLight+=strip*vec3(.29,.34,.38)*smoothstep(-42.,28.,P.y);
   outgoingLight+=.07*vec3(.85,.96,1.)*smoothstep(.26,.9,-u);
 }
 if(surface==6){
   ao=.78+.22*smoothstep(0.,15.,P.z);
   outgoingLight*=.92+.32*smoothstep(0.,65.,P.z);
 }
 // Narrow lacquer edge and warm ground bounce keep saturated props
 // legible against both the blue morning water and the evening sky.
 if(surface==5||surface==6){
   float lip=smoothstep(.72,.99,edge)*smoothstep(-.4,.42,N.y);
   outgoingLight+=vec3(.39,.46,.54)*lip;
   outgoingLight+=diffuseColor.rgb*vec3(.23,.095,.044)*max(0.,-N.y);
 }
 float rim=edge*edge*(.23+.77*sky);
 vec3 softbox=vec3(.65,.86,1.)*sky*.045+vec3(1.,.97,.85)*(.12*pow(h,13.)+.73*pow(h,74.));
 softbox+=vec3(.75,.91,1.)*rim*.60;
 softbox+=vec3(1.,.81,.49)*pow(max(dot(N,normalize(vec3(.62,-.69,.32))),0.),8.)*.095;
 outgoingLight=outgoingLight*ao+softbox*gloss*ao;
 #include <opaque_fragment>
 `)
 }
 return mat
}
