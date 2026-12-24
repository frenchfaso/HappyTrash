import * as T from 'three'

// Tile a hand-drawn surface in world units, keeping ground shadows and
// perspective continuous even when the camera tracks a throw.
function surface(level,rand){
 const tile=document.createElement('canvas')
 tile.width=tile.height=1024
 const ctx=tile.getContext('2d')
 ctx.scale(2,2)
 const pick=a=>a[Math.floor(rand()*a.length)]
 function fill(color,x,y,w,h){
 ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
 }
 function oval(color,x,y,w,h,a=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,Math.PI*2);ctx.fill()
 }
 fill(['#92817e','#8e8177','#d7c6a9','#8ec447','#794146'][level],0,0,512,512)
 if(level===0){
 // Arc courses of small porphyry setts, over pale mortar.
 for(let row=-2;row<=16;row++){
 for(let j=0;j<16;j++){
 const x=j*32,y=row*32
 const curve=x=>24*Math.cos((x-8*(row%2))*Math.PI/128)
 const c=pick(['#ceafa2','#d5baaa','#c2aca3','#c5ada4','#dbc4b8','#c7b5af','#d0b1a3','#b7a3a0'])
 ctx.beginPath();ctx.moveTo(x,y+curve(x));ctx.lineTo(x+31,y+curve(x+32))
 ctx.lineTo(x+31,y+31+curve(x+32));ctx.lineTo(x,y+31+curve(x));ctx.closePath()
 ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#8c797461';ctx.lineWidth=1.6;ctx.stroke()
 ctx.beginPath();ctx.moveTo(x+2,y+2+curve(x));ctx.lineTo(x+29,y+2+curve(x+32))
 ctx.strokeStyle='#ffeaca91';ctx.stroke()
 }}
 }else if(level===1){
 for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
 const x=i*128+64*(j%2),y=64*j
 fill(pick(['#e4d4bd','#dbccbf','#e3c9b2','#d4c5b6','#cdbdab']),x+1,y+1,126,62)
 fill('#fff2d9',x+3,y+1,122,2)
 for(let k=0;k<4;k++)oval('#9c7d6722',x+rand()*128,y+rand()*64,rand()*12,1+rand()*3)
 }
 }else if(level===2){
 for(let j=0;j<3;j++){
 const n=32/(2**j),d=512/n
 for(let i=0;i<n;i++)for(let k=0;k<n;k++){
 if(j&&rand()>.21)continue
 const x=(i+.18+rand()*.64)*d,y=(k+.22+rand()*.56)*d
 const w=d*(.26+rand()*.26),h=w*(.5+rand()*.32),a=rand()*2-1
 const c=pick(['#dbd3bc','#ece3ca','#b3b0a7','#faeddb','#c0bdb4','#c7b8aa','#efdbc1','#d5cec2'])
 oval('#89776166',x+1,y+2,w,h,a);oval(c,x,y,w,h,a);oval('#fffde833',x-1,y-h*.38,w*.6,h*.32,a)
 }}
 }else if(level===3){
 for(let i=0;i<4700;i++){
 const x=rand()*512,y=rand()*512
 fill(pick(['#1962301c','#edff751c','#4f9d211c','#ffffc51c']),x,y,5+rand()*22,2+rand()*7)
 }
 for(let i=0;i<230;i++){
 const x=rand()*512,y=rand()*512
 for(const sign of [-1,1])oval(pick(['#679d37','#b6dd56','#c2de53']),x+sign*3,y,1.8,5,sign*.59)
 }
 }else{
 for(let row=0;row<8;row++){
 const y=row*64
 fill(pick(['#c47f5c','#bb795b','#c37c55','#b66d50']),0,y+2,512,60)
 fill('#ffc077',0,y+2,512,2)
 for(let j=0;j<35;j++)fill(pick(['#fcc89338','#47182c38']),rand()*512,y+6+rand()*51,14+rand()*92,1+rand()*2)
 const x=row%2?108:364
 fill('#61302b',x,y,3,64)
 for(const u of [-8,11])for(const v of [13,50])oval('#623e38',x+u,y+v,2.4,2.4)
 for(let i=0;i<3;i++)oval('#75392c44',rand()*512,y+30,9,3)
 }
 }
 const tex=new T.CanvasTexture(tile)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

export function ground(root,W,H,level,back,quay,rand){
 const tex=surface(level,rand)
 const meter=[410,485,292,395,500][level]
 tex.repeat.set(W*2/meter,H*1.35/meter)
 // Edge falloff and low relief come from the same world-space texture
 // as the paving, keeping grooves locked to the ground during camera moves.
 const mat=new T.MeshPhongMaterial({
 map:tex,bumpMap:tex,bumpScale:[1.35,.76,1.8,.34,.96][level],
 specular:new T.Color(level===3?0x0d2006:level===4?0x744445:0x343238),shininess:15
 })
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 shoreUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 shoreUv=position.xy;
 `)
 shader.uniforms.span={value:new T.Vector2(W,H)}
 shader.fragmentShader='varying vec2 shoreUv;uniform vec2 span;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 q=shoreUv/span;
 float edge=smoothstep(.22,.62,abs(q.x));
 float contact=exp(-abs(q.y-.675)*29.);
 float sideShade=edge*(.16+.42*smoothstep(.25,.68,q.y));
 outgoingLight*=vec3(1.,.992,1.)-vec3(.29,.25,.19)*contact-sideShade*vec3(.68,.57,.27);
 outgoingLight+=vec3(.09,.065,.025)*smoothstep(.26,.64,q.y)*(1.-edge);
 #include <opaque_fragment>
 `)
 }
 const plane=new T.Mesh(new T.PlaneGeometry(W*2,H*1.35),mat)
 plane.rotation.x=-Math.PI/2;plane.position.set(500,0,back+H*.675)
 plane.receiveShadow=true;root.add(plane)
 const {box,ball,face,pole}=quay
 const left=500-W*.75,right=500+W*.75
 if(level<2){
 box(0xc3b7a9,500,0,back,W*1.6,12,23)
 for(let x=left;x<right;x+=82)box(0xffefd7,x,6,back,80,2,22)
 if(!level)for(let x=left;x<right;x+=92)box(0xe9d2b8,x,.25,back+178,90,.5,20)
 }else if(level===2){
 // Limestone shingle slopes down to the lake.
 for(let j=0;j<4;j++)for(let x=left;x<right;x+=20){
 const w=10+rand()*11
 ball([0xbeb9ad,0xeedbc1,0xcac5be,0xf6ebd6,0xabadac][Math.floor(rand()*5)],x+rand()*12,1-j*4,back+3-j*13,w,w*.52,w*.86)
 }
 for(let j=0;j<90;j++){
 const x=left+rand()*W*1.5,z=back+rand()*H*.59
 ball(j%3?0xece3d6:0xa59c96,x,0,z,4+rand()*6,1+rand()*3,5)
 }
 }else if(level===3){
 box(0x618731,500,-8,back,W*1.6,16,30)
 for(let i=0;i<680;i++){
 const x=left+rand()*W*1.5,z=back+rand()**2*H*.52
 const h=3+rand()*9
 for(let k=-1;k<=1;k++)face([0x4c8f33,0xbde941,0x448832][k+1],x-2,.1,z,x+2,.1,z,x+k*6,h,z+1)
 if(i%13===0){
 for(let j=0;j<5;j++)ball(0xfff9d4,x+Math.cos(j*1.257)*3,h+Math.sin(j*1.257)*3,z,2,2,1.6)
 ball(0xffb815,x,h,z+1,2.4,2.4,1.6)
 }
 }
 }else{
 box(0x66323c,500,-9,back,W*1.6,22,12)
 for(let x=left;x<right;x+=184){
 pole(0x723e31,[x,-41,back-7],[x,34,back-7],12)
 pole(0xe49756,[x,33,back-7],[x,36,back-7],13)
 for(let k=0;k<3;k++)pole(0xf6d8a6,[x,15+4*k,back-7],[x,18+4*k,back-7],12.6)
 }
 }
 return ()=>{tex.dispose();mat.dispose()}
}
