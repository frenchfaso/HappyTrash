import {slingY,groundY} from './physics.js'
import * as T from 'three'
import {recyclingArrow} from './art.js'
import {expression} from './expression.js'
import {binWall,binLid,enamel,foil,rubber} from './finish.js'
import {glassMaterial} from './glass.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {lang,labels,binNames} from './language.js'
const bands=new T.DataTexture(new Uint8Array([62,135,194,249,255]),5,1,T.RedFormat)
bands.minFilter=bands.magFilter=T.NearestFilter;bands.needsUpdate=true
const ink=0x14283c,white=0xfff9df,metal=0xaac1cc,red=0xf43521,wood=0xb3632c
const outline=new T.MeshBasicMaterial({side:T.BackSide,color:ink})
const materials=new Map()
function paint(col){
 if(col.isMaterial)return col
 if(!materials.has(col))materials.set(col,new T.MeshToonMaterial({color:col,gradientMap:bands}))
 return materials.get(col)
}
function piece(parent,geo,col,x=0,y=0,z=0,line=.85){
 const m=new T.Mesh(geo,paint(col));m.position.set(x,y,z);parent.add(m)
 if(line){
 const shell=geo.clone(),{position,normal}=shell.attributes
 for(let i=0;i<position.count;i++)position.setXYZ(i,position.getX(i)+normal.getX(i)*line,position.getY(i)+normal.getY(i)*line,position.getZ(i)+normal.getZ(i)*line)
 m.add(new T.Mesh(shell,outline))
 }
 return m
}
const box=(g,c,x,y,z,w,h,d,r=1,line=.8)=>piece(g,new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,line)
const cyl=(g,c,x,y,z,a,b,h,l=.7)=>piece(g,new T.CylinderGeometry(a,b,h,24),c,x,y,z,l)
function sphere(g,c,x,y,z,w,h=w,d=w,l=.75){
 return piece(g,new T.SphereGeometry(1,16,12).scale(w,h,d),c,x,y,z,l)
}
function slab(g,c,pts,depth,z=0,bevel=.8){
 const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 return piece(g,new T.ExtrudeGeometry(s,{depth,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel}),c,0,0,z-depth/2,.65)
}
function tube(g,col,pts,r){
 const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 return piece(g,new T.TubeGeometry(curve,14,r,9),col)
}
function decal(g,w,h,x,y,z,draw){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512
 const c=canvas.getContext('2d');draw(c)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return piece(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,0)
}
// Use the menu's vector arrows instead of platform-dependent Unicode metrics.
// Scale the two axes separately to compensate for the rectangular decal.
function recyclingMark(ctx,y,width,height){
 const arrow=new Path2D(recyclingArrow)
 ctx.save()
 ctx.translate(256,y)
 ctx.scale(width/45,height/43)
 for(let i=0;i<3;i++){
  ctx.fill(arrow)
  ctx.rotate(Math.PI*2/3)
 }
 ctx.restore()
}
export function binModel(id){
 const g=new T.Group(),c=[0xca5426,0x08b958,0xffbd04,0x1273fa,0x748e9f][id]
 const body=new RoundedBoxGeometry(79,98,57,3,7),p=body.attributes.position
 for(let i=0;i<p.count;i++){
 const k=.89+p.getY(i)*.0021
 p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)}
 // Keep the bevel normals continuous across the rounded corners.
 const normal=body.attributes.normal
 for(let i=0;i<p.count;i++){
 const y=p.getY(i),k=.89+y*.0021
 const n=new T.Vector3(normal.getX(i)/k,normal.getY(i),normal.getZ(i)/k)
 n.y-=.0021*(n.x*p.getX(i)+n.z*p.getZ(i))/k
 n.x+=.0033*p.getX(i)*Math.abs(n.z)
 n.normalize();normal.setXYZ(i,n.x,n.y,n.z)
 }
 piece(g,body,c,0,0,0,1.02).userData.finish=binWall
 expression(g,id)
 const trim=new T.Color(c).multiplyScalar(.57).getHex()
 box(g,trim,0,43,0,80,5,57,2,.25)
 box(g,trim,0,-46,0,64,6,46,2,.5)
 box(g,c,0,50,0,88,10,65,3,1).userData.finish=enamel
 box(g,0x172130,0,55,0,76,2,54,1,.25)
 box(g,ink,0,56,-31,81,5,5)
 const lid=new T.Group();g.add(lid);lid.position.set(0,57,-31)
 box(lid,c,0,2,30,87,7,64,3,1).userData.finish=binLid
 for(const sign of [-1,1]){
 box(lid,trim,sign*36,-1.7,30,2,1.5,47,.65,0)
 box(lid,c,sign*34,-2.3,30,1.8,1.5,47,.7,0)
 cyl(g,metal,sign*32,42,32,1.42,1.42,1.4,0).rotation.x=Math.PI/2
 }
 box(lid,trim,0,-1.88,55,72,1.4,1.8,.7,0)
 box(lid,c,0,6,36,65,4,43,2)
 box(lid,trim,0,8,47,25,4,7,2,.4)
 box(lid,c,0,11,47,32,4,9,1.8,.45).userData.finish=enamel
 // Enamel pictograms on the underside of each lid stay legible on a phone.
 const badge=decal(lid,40,40,0,-1.85,29,ctx=>{
 ctx.fillStyle='#fffcf0'
 ctx.strokeStyle='#fffcf0'
 ctx.lineWidth=28;ctx.lineJoin='round';ctx.lineCap='round'
 const glyph=[
 'M76 376C-10 103 274 154 440 48C482 375 296 467 133 417L343 181Q224 242 76 376Z',
 'M206 40H306V99H206ZM211 119H301V192Q368 240 368 284V464H144V284Q144 240 211 192ZM169 286V389H343V286Z',
 'M129 54H383V87H129ZM129 426H383V459H129ZM148 110H364L384 143V377L364 406H148L128 377V143ZM250 163L175 278H239L214 363L331 227H266L292 163Z',
 'M116 56H410V450H78V151H97V419H116ZM158 110V185H365V110ZM158 229V256H365V229ZM158 298V325H365V298ZM158 367V394H297V367Z',
 'M179 54H333L353 104H417V146H95V104H159ZM114 173H398L370 452H142ZM184 222V399H211V222ZM244 222V399H271V222ZM304 222V399H331V222Z'
 ][id]
 ctx.fill(new Path2D(glyph),'evenodd')
 })
 badge.rotation.x=Math.PI/2
 g.userData.lid=lid
 for(let k of [-1,1]){
 const wheel=cyl(g,0x182535,k*34,-43,-7,14,14,12,1.1);wheel.rotation.z=Math.PI/2
 cyl(g,metal,k*40,-43,-7,6,6,2).rotation.z=Math.PI/2
 box(g,c,k*32,42,30,5,10,3,1,.4)
 }
 const drawLabel=ctx=>{
 ctx.fillStyle='white';ctx.textAlign='center';ctx.shadowColor='#18213266';ctx.shadowBlur=6;ctx.shadowOffsetY=6
 ctx.fillStyle=id===2?'#783f09':'#fffdf2'
 recyclingMark(ctx,114,154,190)
 ctx.font='900 98px Arial'
 const lines=labels()[id]
 lines.forEach((v,j)=>ctx.fillText(v,256,314+110*j,480))
 }
 const label=decal(g,56,43,0,-23,24.8,drawLabel)
 let printed=lang
 g.userData.refreshLabel=()=>{
 if(printed===lang)return
 const texture=g.userData.normalMap,ctx=texture.image.getContext('2d')
 ctx.clearRect(0,0,512,512);drawLabel(ctx)
 texture.needsUpdate=true
 printed=lang;g.name=binNames()[id]
 }
 label.rotation.x=.062
 g.userData.label=label
 g.userData.normalMap=label.material.map
 for(const k of [-1,1]){
 for(let j=-1;j<=1;j++)box(g,0x28384a,k*34,-43+j*7.5,5.7-Math.abs(j)*2.1,10,2.1,1.5,.6,0)
 }
 box(g,0xfff8d7,-32,29,27.65,1.5,12,1,.5,0).rotation.z=-.081
 g.name=binNames()[id]
 return g
}
function lathe(g,color,profile,line=.55){
 return piece(g,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32),color,0,0,0,line)
}
// Flatten a curved peel along its length, leaving a thicker central rib.
function peel(g,pts,side){
 const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 const geo=new T.TubeGeometry(curve,22,1,14)
 const p=geo.attributes.position
 for(let j=0;j<=22;j++){
 const t=j/22,pos=curve.getPointAt(t),tangent=curve.getTangentAt(t)
 const cross=new T.Vector3(0,0,1).cross(tangent).normalize()
 const normal=tangent.clone().cross(cross)
 const width=2.1+4.4*Math.sin(t*Math.PI)**.62
 for(let i=0;i<=14;i++){
 const a=-i/7*Math.PI
 const point=pos.clone().addScaledVector(cross,width*Math.cos(a)).addScaledVector(normal,2.7*Math.sin(a)-.9*Math.cos(a)**2)
 p.setXYZ(j*15+i,point.x,point.y,point.z)
 }
 }
 geo.computeVertexNormals()
 const normals=geo.attributes.normal
 for(let j=0;j<=22;j++){
 const i=j*15
 const n=new T.Vector3().fromBufferAttribute(normals,i).add(new T.Vector3().fromBufferAttribute(normals,i+14)).normalize()
 for(const k of [i,i+14])normals.setXYZ(k,n.x,n.y,n.z)
 }
 piece(g,geo,side?0xffc709:0xffdd13,0,0,0,.54)
 tube(g,0xffef91,pts.map(([x,y,z])=>[x,y+1,z+2.55]),.85).children[0].visible=false
 sphere(g,0x905023,...pts.at(-1),2.1,2.1,2.4,.28)
}
// A single curved rind. Adjacent colours share an edge on both faces.
// Overlapping extruded arcs would fight for the same depth as the sling sways.
function watermelon(g){
 const segments=24
 function point(r,k,z){
  const a=(k/segments-.5)*2.6
  return [r*Math.sin(a),14-r*Math.cos(a),z]
 }
 function band(color,outer,inner,depth,shell=false){
  const vertices=[]
  function quad(a,b,c,d){vertices.push(...a,...b,...c,...a,...c,...d)}
  const front=k=>point(outer,k,depth),back=k=>point(outer,k,-depth)
  const inside=k=>point(inner,k,depth),reverse=k=>point(inner,k,-depth)
  for(let k=0;k<segments;k++){
   const j=k+1
   quad(front(k),front(j),inside(j),inside(k))
   quad(back(j),back(k),reverse(k),reverse(j))
   if(shell||outer===31)quad(back(k),back(j),front(j),front(k))
   if(shell||inner===17)quad(inside(k),inside(j),reverse(j),reverse(k))
  }
  quad(back(0),front(0),inside(0),reverse(0))
  quad(front(segments),back(segments),reverse(segments),inside(segments))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals()
  piece(g,geo,color,0,0,0,0)
 }
 band(0x12833f,31,27.5,5)
 band(0x9dda39,27.5,25,5)
 band(0xfff4bf,25,22.5,5)
 band(0xfa423c,22.5,17,5)
 band(outline,31.9,16.1,5.9,true)
 for(const k of [6,11,16]){
  sphere(g,ink,...point(19.6,k,5.1),.98,1.52,.55,0).rotation.z=(k-12)*.1
 }
}
export function itemModel(i){
 const g=new T.Group()
 if(i===0){
 for(let k of [-1,1])peel(g,[[0,5,0],[k*8,-7,1],[k*20,-13,1],[k*27,-8,0]],true)
 peel(g,[[0,5,5],[1,-10,8],[-4,-21,10],[-11,-23,10]],false)
 lathe(g,0xffcf18,[[0,-2],[6,-2],[6,5],[3.3,18],[3.8,23],[0,23]])
 cyl(g,0x77411d,0,23,0,4.2,4,4)
 for(const [x,y] of [[-2,10],[0,13],[12,-9],[16,-11],[-20,-10]])sphere(g,0xbe6c18,x,y,y>0?4:4.2,.68,1,.42,0)
 }else if(i===1){
 slab(g,0xe68c33,[[-24,14],[0,21],[24,14],[0,-25]],5)
 slab(g,0xe13918,[[-22,14],[0,20],[22,14],[0,-23]],1,3,.4)
 slab(g,0xffce33,[[-21,13],[0,19],[21,13],[0,-22]],1,4,.5)
 tube(g,0xf3902e,[[-24,14,2],[-10,19,3],[2,20,3],[15,17,3],[24,14,2]],4.6)
 for(let [x,y] of [[-10,8],[9,9],[0,-6]]){
 sphere(g,0xc41c10,x,y,5,5.5,5.5,1.35,.2)
 sphere(g,red,x,y,5.8,4.7,4.7,1,0)
 sphere(g,0xff9261,x-1,y+2,6.8,1,.6,.4,0)
 }
 for(const [x,y] of [[-13,17],[-2,19],[18,15]])sphere(g,0xc76a28,x,y,7,1.5,1,.5,0)
 for(const [x,y] of [[0,12],[-9,-2],[6,2],[4,-13]])sphere(g,0x449334,x,y,5.4,1.25,2.3,.7,0).rotation.z=x
 for(const [x,y] of [[-15,1],[7,-12],[14,2]])sphere(g,0xffcd38,x,y,3.8,1.6,4,1.6,.24)
 }else if(i===2){
 lathe(g,0xffedb5,[[0,-14],[14,-12],[13,-9],[9,-7],[6.9,-2],[7,4],[12,10],[14,13],[0,14]])
 tube(g,wood,[[0,12,0],[1,21,0],[5,26,0]],1.65)
 for(let k of [-1,1]){
 sphere(g,0xf42427,k*6,14,0,11.8,7.2,14,.32).userData.finish=enamel
 sphere(g,0xea1728,k*6,-14,0,10.8,6,12,.32).userData.finish=enamel
 sphere(g,0x783c19,k*2.7,.3,6.75,1.15,2.45,.85,.1).rotation.z=-k*.29
 }
 sphere(g,0x73c728,10,23,0,9,3.7,3).rotation.z=.38
 sphere(g,0xffba88,-10,16,13,3,1.7,.8,0).rotation.z=.4
 }else if((i>=3&&i<=5)||i===18){
 const bottle=i===3||i===18,jar=i===4
 const profile=bottle?
 [[0,-26],[9,-27],[12,-26],[13,-23],[13,4],[12,8],[6,14],[5,17],[5,26],[6,27]]:
 jar?[[0,-20],[13,-21],[16,-20],[18,-17],[18,10],[17,13],[14,15],[14,18]]:
 [[0,-20],[11,-21],[13,-20],[14,-17],[19,19],[18,21],[16,21],[15.8,19],[12,-15],[0,-15]]
 const shell=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40)
 piece(g,shell,glassMaterial(i),0,0,0,0)
 if(i===18){
 cyl(g,0x557483,0,28,0,6.6,6.6,4,.65)
 }else if(bottle){
 cyl(g,0xffa021,0,29,0,6.6,6.6,5,.65)
 cyl(g,0xffcb45,0,25.5,0,6,6,1.5,.4)
 cyl(g,0xffc44d,0,-12,0,13.3,13.3,8,.35)
 cyl(g,0xffedb5,0,-10,0,13.4,13.4,2,0)
 }else if(jar){
 cyl(g,0xf57d27,0,19,0,17,17,6,.8)
 cyl(g,0xffbd54,0,21,0,17.4,17.4,1.7,.3)
 for(let j=0;j<20;j++){
 const a=j*Math.PI/10
 cyl(g,0xd95118,17*Math.sin(a),18.6,17*Math.cos(a),.42,.42,3,0)
 }
 }else{
 piece(g,new T.TorusGeometry(17.6,1.36,8,40),0xbaffff,0,20,0,.52).rotation.x=Math.PI/2
 }
 }else if(i===7){
 const c=0x45ceff
 cyl(g,c,0,-8,0,12,12,37);cyl(g,c,0,14,0,5,12,9);cyl(g,c,0,23,0,5,5,11)
 cyl(g,0x235fcc,0,29,0,6,6,6)
 cyl(g,white,0,-6,0,12.4,12.4,15,.2)
 for(let y of [-21,-16,6])cyl(g,c,0,y,0,12.8,12.8,3,.2)
 box(g,white,-6,4,10,2,10,1,1,0)
 sphere(g,0x008cd6,1,-7,12.5,4,4,.6,0)
 slab(g,0x008cd6,[[-2,-6],[1,0],[4,-6]],.4,12.5,.1)
 for(let j=0;j<12;j++){const a=j*Math.PI/6;cyl(g,0x77bafe,6*Math.sin(a),29,6*Math.cos(a),.33,.33,4,0)}
 }else if(i===6||i===19){
 lathe(g,i===6?red:0xffa506,[[0,-22],[12,-22],[15,-18],[15,17],[14.5,19],[12.9,21],[0,21]]).userData.finish=foil
 for(const k of [-1,1]){
 cyl(g,metal,0,k*21.6,0,13,13,2,.28)
 piece(g,new T.TorusGeometry(13,1,8,32),metal,0,k*22,0,.16).rotation.x=Math.PI/2
 }
 sphere(g,ink,0,22.7,6,4,.6,4.8,0)
 box(g,metal,0,23.3,-1,6,1.4,12,1,.22)
 sphere(g,ink,0,24,-3,1.7,.45,2,0)
 for(const k of [-1,1])cyl(g,i===6?0xffdb53:white,0,k*16,0,15.2,15.2,1.6,0)
 box(g,0xffe6bf,-10,7,11,1.4,14,.6,.25,0).rotation.y=-.72
 if(i===6)slab(g,white,[[1,15],[-9,-1],[-1,-1],[-4,-13],[9,4],[2,4]],1,15,.2)
 else {
 sphere(g,white,0,0,14,9,9,1,0)
 sphere(g,0xff7910,0,0,15,7,7,.6,0)
 for(let j=0;j<4;j++)box(g,white,0,0,15.6,1,14,.4,.15,0).rotation.z=j*Math.PI/4
 }
 }else if(i===8){
 box(g,0x36b8d7,0,-7,0,41,36,10,4).userData.finish=enamel
 for(const k of [-1,1]){
 box(g,0x72e2ee,k*16,-7,5,1.6,31,1,.4,0).rotation.z=k*.06
 box(g,0x057caa,k*13,8,4,5,5,2,.6,0)
 }
 for(let z of [-3,3])tube(g,0x26accb,[[-13,9,z],[-10,23,z],[9,23,z],[13,9,z]],2)
 decal(g,35,22,0,-7,6,c=>{c.fillStyle='white';recyclingMark(c,270,252,385)})
 }else if(i===9||i===11){
 box(g,white,0,0,0,39,48,7)
 if(i===9){
 for(let y=16;y>=-19;y-=5)box(g,ink,0,y,4,30,y===16?4:1,1,0,0)
 box(g,0x6abbd4,-7,5,5,15,14,2)
 slab(g,0x356780,[[-14,-1],[-6,8],[0,-1]],1,6,.2)
 sphere(g,0xffcb37,-11,8,6.6,2.4,2.4,.8,0)
 box(g,0xcd3125,0,16,5.1,30,4,1,.1,0)
 }else{
 box(g,0x245536,-1,1,4,41,49,2)
 box(g,white,0,9,6,23,10,1)
 for(const y of [8,11])box(g,0x587383,0,y,6.6,16,.7,.25,.1,0)
 for(let j=-2;j<=2;j++)box(g,metal,-20,j*9,4,6,2,5,.9,.28)
 box(g,0xf04b31,9,-23,3,4,10,2,.3,.2)
 }
 }else if(i===10){
 box(g,0xc08142,0,-4,0,51,10,46)
 box(g,0xffdfa1,0,2,0,53,5,48)
 decal(g,47,41,0,5,0,c=>{
 c.fillStyle='#ce3220';c.font='bold 170px Arial';c.fillText('PIZZA',6,309,500)
 for(let i=0;i<16;i++){
 c.fillStyle=i%2?'#bd3221':'#21835b'
 c.fillRect(i*32,22,29,30);c.fillRect(i*32,460,29,30)
 }
 }).rotation.x=-Math.PI/2
 g.rotation.x=.8
 }else if(i===12){
 cyl(g,0x287ce8,0,1,0,4,4,47);cyl(g,metal,0,-26,0,4,.5,9)
 cyl(g,0x172c74,0,21,0,5,5,19);box(g,metal,6,16,0,2,20,3)
 for(let y of [-20,-17,-14,11,27])cyl(g,metal,0,y,0,4.5,4.5,1.3,0)
 cyl(g,ink,0,-30.5,0,.85,.2,2,.1)
 }else if(i===13){
 slab(g,white,[[-22,19],[22,19],[21,-4],[11,-19],[-11,-19],[-21,-4]],18,0,3)
 box(g,0x65d9ce,0,12,12,44,7,2)
 sphere(g,0xffbf22,0,-3,13,5,5,1)
 for(const k of [-1,1]){
 box(g,0x00a8cb,k*17,12,13,7,5,1,.45,0)
 for(let j=0;j<2;j++)sphere(g,0x32b5ce,k*(9+j*5),-2+j*4,12.4,1.6,1.6,.7,0)
 }
 }else if(i===14){
 sphere(g,0x999d92,0,-7,0,21,18,17)
 cyl(g,0xabaea3,0,11,0,5,18,17)
 for(const k of [-1,1]){
 sphere(g,0x899487,k*6,22,0,5.5,9,4,.5).rotation.z=-k*.84
 tube(g,0xc1cabd,[[k*4,15,1],[k*8,10,7],[k*12,6,10]],.85).children[0].visible=false
 }
 cyl(g,ink,0,17,0,6,6,3)
 const poo=0x91512a
 for(let k=0;k<3;k++)sphere(g,poo,k%2,-14+k*6,16-k,11-k*3,4,4,.55)
 }else if(i===15){
 watermelon(g)
 }else if(i===16){
 tube(g,white,[[-4,-3,0],[-13,-12,0],[-19,-18,0]],4)
 for(let k of [-1,1])sphere(g,white,-19+3*k,-18-3*k,0,5)
 sphere(g,0xad4f1c,0,0,0,12,12,12)
 sphere(g,0xd97522,9,10,0,16,16,15)
 sphere(g,0xffbe56,3,16,12,3,6,2,0).rotation.z=-.66
 }else if(i===17){
 const napkin=0xfff3d9
 box(g,napkin,0,0,0,40,41,4,1).rotation.z=.14
 box(g,napkin,0,0,3,40,41,3,1)
 for(let k=-2;k<=2;k++){
 box(g,0xeb6048,k*8,0,4.6,4,40,.4,0,0)
 box(g,0xeb6048,0,k*8,4.7,39,4,.4,0,0)
 for(let j=-2;j<=2;j++)box(g,0xbf2632,j*8,k*8,5,4,4,.35,0,0)
 }
 }else if(i===20){
 const yellow=0xffd43e
 cyl(g,yellow,0,-12,0,15,9,15)
 cyl(g,yellow,0,-1,0,13,15,8).rotation.z=-.17
 cyl(g,yellow,1,9,0,19,12,15).rotation.z=.08
 cyl(g,0xbd8720,0,16,0,18,18,1)
 for(const y of [-15,8,11])cyl(g,white,0,y,0,y<0?12:17,y<0?12:17,1.8,0)
 piece(g,new T.TorusGeometry(18.5,1.65,8,32),0xffed87,0,17,0,.65).rotation.x=Math.PI/2
 }else if(i===21){
 box(g,0x008fa5,0,-4,0,30,39,23,1)
 slab(g,0x24b7cf,[[-15,15],[-11,23],[11,23],[15,15]],20,0)
 box(g,0x60daec,0,24,0,23,4,4,1)
 cyl(g,white,6,20,6,5,5,5,.34).rotation.x=.74
 for(const y of [-19,11])box(g,0x72dcf0,0,y,11.75,29,2.5,1,.25,0)
 sphere(g,0xa9faff,0,-8,12,7,7,1)
 slab(g,0xa9faff,[[-6,-6],[0,6],[6,-6]],1,12,.25)
 }else if(i===22){
 const paper=new T.IcosahedronGeometry(20,1),p=paper.attributes.position
 for(let j=0;j<p.count;j++){
 const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
 const k=1+.22*Math.sin(x*5+y*3+z*.5)
 p.setXYZ(j,x*k,y*k,z*k)
 }
 paper.computeVertexNormals()
 piece(g,paper,0xffedbc,0,0,0,1.25)
 for(let k of [-1,1])slab(g,0xfff1cf,[[0,4],[12*k,24],[18*k,8]],3,4)
 }else if(i===23){
 box(g,0xeccffa,0,0,0,40,15,3,1.5)
 box(g,white,0,0,1,21,49,6,3)
 for(let k of [-1,1])sphere(g,white,0,18*k,0,12,10,4)
 box(g,0xcfa0f4,0,0,4,12,41,2,1,.3)
 box(g,0xf7deff,0,0,5,6,32,1,.5,0)
 }else if(i===-1){
 // Six fabric panels share a single outline after batching.
 for(let j=0;j<6;j++){
 const ball=new T.SphereGeometry(21,10,24,j*Math.PI/3,Math.PI/3)
 piece(g,ball,[red,white,0x09adf5,white,0xffbe19,white][j],0,0,0,0)
 }
 piece(g,new T.SphereGeometry(21.9,48,24),outline,0,0,0,0)
 cyl(g,white,0,20,0,5,5,2,.5)
 cyl(g,0x02bbef,0,21,0,2,2,1.2,.16)
 for(let j=0;j<6;j++){
 const a=j*Math.PI/3
 const seam=Array.from({length:13},(_,i)=>[-21*Math.sin(Math.PI*i/12)*Math.cos(a),21*Math.cos(Math.PI*i/12),21*Math.sin(Math.PI*i/12)*Math.sin(a)])
 tube(g,0xfff0ce,seam,.26).children[0].visible=false
 }
 }else throw new RangeError('Unknown item '+i)
 return g
}
export function fork(){
 const g=new T.Group(),oak=0xd67a2e,honey=0xffbd55,leather=0x94451b,blue=0x075485,rope=0xffdb91
 // The socket stays planted as the limbs flex under load.
 const extra=groundY-slingY-119
 cyl(g,ink,0,-115-extra,0,23,26,6)
 for(const x of [-16,16])sphere(g,metal,x,-111-extra,10,2,1.7,2,.2)
 for(let k of [-1,1])cyl(g,metal,0,k*3-107-extra,0,20,20,.8,0)
 cyl(g,blue,0,-109-extra,0,19,23,7)
 cyl(g,0xffb52a,0,-104-extra,0,17,19,4)
 cyl(g,oak,0,-72-extra/2,0,12,15,62+extra)
 for(let k of [-1,1]){
 const limb=new T.Group();g.add(limb);limb.position.y=-58
 limb.name=k<0?'port':'starboard'
 const points=[[0,0,0],[k*16,9,0],[k*30,26,0],[k*38,49,0],[k*39,65,0]]
 tube(limb,oak,points,10.8)
 sphere(limb,oak,k*39,64,0,10.8,11,10.8)
 tube(limb,honey,[[k*11,9,9],[k*27,28,10],[k*31,42,9]],1.65).children[0].visible=false
 tube(limb,leather,[[k*18,7,9],[k*30,21,9],[k*35,34,9]],.9).children[0].visible=false
 for(let j=0;j<3;j++){
 const y=49+j*8
 const ring=cyl(limb,[0x075485,red,0x126b92][j],k*(38+j*.45),y,0,13,13,7.6,.6)
 ring.rotation.z=-k*.065
 }
 cyl(limb,honey,k*39,70,0,10,12,4)
 sphere(limb,metal,k*39,57,12,5,5,2)
 sphere(limb,ink,k*39,57,14,2,2,1,.25)
 }
 for(let i=0;i<10;i++){
 const grip=cyl(g,i%2?0xebb36c:rope,0,-99-extra+i*5.7,0,15,15,5.2,.43)
 grip.rotation.z=.14;grip.userData.finish=rubber
 }
 for(let y of [-100-extra,-65])cyl(g,blue,0,y,0,16,16,6)
 function badge(c,z,r,d){
 const m=cyl(g,c,0,-50,z,r,r,d,.5);m.rotation.x=Math.PI/2
 }
 badge(0xffaf14,11,16,5);badge(blue,14,12.7,2)
 for(let j=0;j<10;j++){
 const a=.314+j*Math.PI*.2
 sphere(g,0xffea92,14*Math.sin(a),-50+14*Math.cos(a),13.55,.85,.85,.45,0)
 }
 const anchor=new T.TorusGeometry(2.6,1.15,8,14)
 piece(g,anchor,white,0,-44,16,0)
 tube(g,white,[[0,-46,16],[0,-51,16],[0,-57,16]],1.3).children[0].visible=false
 tube(g,white,[[-7,-51,16],[0,-57,16],[7,-51,16]],1.4).children[0].visible=false
 return g
}
export function board(w,h,palette=0){
 const g=new T.Group(),a=w*.5,fill=palette?0x03b7c8:0xff6a20
 const profile=[]
 for(let i=0;i<32;i++){
 const t=i*Math.PI/16
 profile.push([Math.sin(t)*a*(1-.18*Math.cos(t)),h*(.5+.5*Math.cos(t))])
 }
 slab(g,white,profile,9,0,1.35)
 slab(g,fill,profile.map(([x,y])=>[x*.88,(y-h*.5)*.945+h*.5]),1.2,6.3,.5)
 slab(g,0x054882,[[-a*.79,.35*h],[0,.54*h],[a*.7,.6*h],[a*.55,.36*h],[0,.21*h]],1,7.6,.4)
 slab(g,0xffdb29,[[-a*.78,h*.52],[-a*.64,h*.69],[a*.56,h*.81],[a*.69,h*.69]],1,7.6,.5)
 box(g,white,0,h*.53,9,2.4,h*.82,1,.4,0)
 for(let j=0;j<2;j++)tube(g,ink,[[-9,h*(.18+j*.14),10],[0,h*(.22+j*.14),16],[9,h*(.18+j*.14),10]],2.5)
 sphere(g,0x244061,0,h*.85,9,7,7,1)
 sphere(g,white,0,h*.85,10,3.8,3.8,1,0)
 return g
}
export function obstacle(type,w,h){
 const o=new T.Group(),g=new T.Group();o.add(g);g.position.y=-h/2
 const blue=0x0071c5,gold=0xffc017,cyan=0x00d7db
 if(type==='board'){
 const surf=board(w-8,h-4)
 surf.rotation.y=-.19;surf.position.y=4;g.add(surf)
 box(g,wood,0,6,0,w,12,33,2)
 for(let k of [-1,1])box(g,0xffc161,k*w*.31,17,7,7,33,18,2)
 }else if(type==='kite'){
 const a=w*.5,b=h*.5
 for(let k of [-1,1]){
 slab(g,k===1?red:gold,[[0,h],[k*a,h*.62],[0,b]],3)
 slab(g,k===1?gold:red,[[0,b],[k*a,h*.62],[0,0]],3)
 }
 tube(g,white,[[0,0,3],[0,h*.5,5],[0,h,3]],1)
 tube(g,white,[[-a,h*.62,3],[0,h*.5,5],[a,h*.62,3]],1)
 const tail=new T.Group()
 tail.userData.articulated=true
 tail.position.y=-h/2
 o.userData.tail=tail
 o.add(tail)
 tube(tail,ink,[[0,0,1],[9,-14,0],[-8,-29,0],[4,-42,0]],.6)
 for(let j=0;j<3;j++){
 const x=[9,-8,4][j],y=[-14,-29,-42][j]
 for(let k of [-1,1])slab(tail,j===1?gold:red,[[x,y],[x+k*8,y-4],[x+k*8,y+4]],1,1,.3)
 sphere(tail,white,x,y,2,2,2,1,.2)
 }
 for(const k of [-1,1]){
 tube(g,white,[[k*4,h*.12,3],[k*a*.45,h*.34,3],[k*a*.9,h*.62,3]],.8).children[0].visible=false
 sphere(g,white,k*a*.52,h*.64,3,4,4,1,.1)
 }
 }else if(type==='buoy'){
 cyl(g,blue,0,h*.32,0,w*.16,w*.22,h*.62)
 for(let i=0;i<3;i++)cyl(g,white,0,h*(.12+i*.17),0,w*.22,w*.22,9)
 sphere(g,red,0,h*.7,0,w*.49,h*.245,w*.49)
 cyl(g,white,0,h*.71,0,w*.51,w*.51,h*.08)
 piece(g,new T.TorusGeometry(w*.21,2.1,8,24),gold,0,h*.95,0)
 cyl(g,ink,0,3,0,w*.46,w*.5,6)
 }else if(type==='post'){
 cyl(g,wood,0,h*.48,0,w*.35,w*.41,h*.96)
 cyl(g,0x793f2a,0,h*.94,0,w*.45,w*.45,h*.1)
 for(let j=0;j<3;j++)cyl(g,0xffd079,0,h*.8-j*6,0,w*.42,w*.42,6)
 piece(g,new T.TorusGeometry(w*.39,w*.115,10,28),red,0,h*.52,w*.39)
 for(let i=0;i<4;i++){let a=i*Math.PI/2
 box(g,white,Math.sin(a)*w*.39,h*.52+Math.cos(a)*w*.39,w*.4,w*.21,w*.25,w*.23,2).rotation.z=-a}
 cyl(g,ink,0,6,0,w*.46,w*.46,12)
 }else if(type==='sail'||type==='wind'){
 const c=type==='wind'?0xff4121:blue
 const mast=-w*.32
 cyl(g,ink,mast,h*.51,0,1.8,2,h*.95)
 slab(g,c,[[mast,h*.96],[w*.45,h*.32],[mast,h*.14]],4)
 slab(g,white,[[mast,h*.77],[w*.01,h*.68],[w*.15,h*.56],[mast,h*.64]],1,3,.25)
 slab(g,cyan,[[mast,h*.48],[w*.35,h*.39],[w*.45,h*.32],[mast,h*.24]],1,3,.25)
 tube(g,ink,[[mast,h*.49,5],[0,h*.42,7],[w*.38,h*.38,5]],1)
 slab(g,gold,[[mast,h],[w*.2,h*.94],[mast,h*.9]],2)
 box(g,ink,mast,13,0,10,26,10)
 box(g,wood,0,6,0,w*.94,10,36,2)
 box(g,0xffce73,0,11,0,w*.97,4,36)
 for(let k of [.31,.64,.77]){
 const x=mast+(1-k)*w*.93
 tube(g,ink,[[mast,k*h,4],[x-.03*w,k*h-10,4]],1.25)
 }
 
 }else{
 // Inflatable life ring with a rope and four white bands.
 const r=w*.38
 piece(g,new T.TorusGeometry(r,w*.12,12,36),red,0,h*.5,0)
 for(let i=0;i<4;i++){
 let a=i*Math.PI/2+.39
 piece(g,new T.TorusGeometry(r,w*.126,12,8,.56),white,0,h*.5,0,.4).rotation.z=a
 }
 piece(g,new T.TorusGeometry(w*.525,1.5,8,32),gold,0,h*.5,0,.4)
 }
 return o
}
export function platform(w,h,style){
 const g=new T.Group()
 if(style%2===0&&h>30){
 for(let side of [-1,1]){
 const x=side*w*.356
 cyl(g,wood,x,h/2,0,9,10,h,1)
 for(let j=0;j<2;j++)cyl(g,0xffd787,x,h-18-j*5,0,10.5,10.5,4,.4)
 }
 for(let sign of [-1,1]){
 const width=w*.72,height=h-21
 box(g,sign===1?0xd88a4e:0x9f4d28,0,height*.5+3,sign*4,Math.hypot(width,height),8,7).rotation.z=sign*Math.atan2(height,width)
 }
 box(g,0xa45424,0,h-6,0,w,12,72,2)
 box(g,0xffba70,0,h-2,0,w+3,4,73,1)
 }else{
 const n=Math.ceil(h/27)
 for(let j=0;j<n;j++){
 const m=j%2?3:2
 for(let k=0;k<m;k++)box(g,[0xd2a77e,0xffd2a3,0xe3bc8c][(j+k)%3],w*((k+.5)/m-.5),(j+.5)*h/n,0,w/m-1,h/n-1,70,2,.48)
 }
 box(g,0xffe6bb,0,h-3,0,w+3,6,74,1)
 }
 return g
}
export function gelatoModel(){
 const g=new T.Group()
 // Waffle cone with two crossing sets of raised diagonal ridges.
 cyl(g,0xe68c32,0,-12,0,11,.8,22,.95)
 for(const sign of [-1,1])for(let i=0;i<6;i++){
  const path=Array.from({length:7},(_,j)=>{
   const a=i*Math.PI/3+sign*j*.34,r=2+j*1.48
   return new T.Vector3(r*Math.sin(a),-20.5+j*3.2,r*Math.cos(a))
  })
  piece(g,new T.TubeGeometry(new T.CatmullRomCurve3(path),10,.43,5),0xffcf6c,0,0,0,0)
 }
 cyl(g,0xffbb4a,0,-1.7,0,11.9,11.5,3,.6)
 for(const [x,y,z,c] of [[-7,5,0,0x68df99],[7,5,1,0xffdf83],[0,16,0,0xff5488]]){
  sphere(g,c,x,y,z,9.3,9,9,.95)
  sphere(g,0xfff8dd,x-3.5,y+4,z+6.9,2.1,1.16,.5,0).rotation.z=.62
  // Small folds, drips and contrasting sprinkles on the camera-facing side.
  for(let j=0;j<3;j++){
   const dx=4*j-4
   piece(g,new T.SphereGeometry(1,8,6).scale(2.45,j===1?3.5:2,2),c,x+dx,y-6,z+5,0)
   const dy=j===1?4:-1
   const sugar=piece(g,new T.BoxGeometry(1.1,3,1.3),[0xfffaf0,0x793744,0xffb019][j],x+dx+1,y+dy,z+7.86,0)
   sugar.rotation.z=.51-j*.85
  }
 }
 return g
}
