import * as T from 'three'
import {bin,sling,svg,names,beachBall} from './art'
import {binX} from './rules'
import {slingY,point,top,tensionAt,rebound,minPull} from './physics'
import {prediction} from './simulation'
import {rejection} from './rejection'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const host=document.querySelector('#world'),canvas=document.createElement('canvas')
host.append(canvas)
const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1000,600,0,1,1000)
camera.position.z=500
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null
canvas.setAttribute('aria-label',gl?'Happy Trash 3D':'Happy Trash 2D');const ctx=gl?null:canvas.getContext('2d')
const slots=[],textures=new Map()
const bins=names.map((_,i)=>[0,1,2,3].map(face=>bin(i,true,face)))
const dot=svg('0 0 24 24','<circle cx="12" cy="12" r="10" fill="white" stroke-width="2"/>')
const rope=svg('0 0 20 20','<rect width="20" height="20" fill="#402239" stroke="none"/>')
const plank=svg('0 0 60 60','<rect width="56" height="56" x="2" y="2" rx="6" fill="#e48137"/><path fill="#96492b" d="M11 11H49V49H11Z"/><path stroke="#ffb951" stroke-width="7" d="M9 10L50 50M9 50L50 10"/><path stroke="#ffd798" d="M8 6H49"/>')
const hazard=svg('0 0 60 60','<rect x="2" y="2" width="56" height="56" rx="7" fill="#ee4941"/><path d="M11 34L30 15L49 34M11 48L30 29L49 48" stroke="#ffe649" stroke-width="7" fill="none"/>')
const leaf=svg('0 0 46 46','<path fill="#ffcf19" d="M7 39Q-2 2 41 4Q45 48 7 39Z"/><path d="M3 43L30 15" stroke="#ad5506"/>')
const star=svg('0 0 60 60','<path fill="#ffe532" d="M30 3L38 21L57 23L43 37L47 56L30 47L13 56L17 37L3 23L22 21Z"/>')
let count,ratio,zoom,cx,cy
function resize(){
 ratio=innerWidth/innerHeight
 const d=Math.min(devicePixelRatio,2)
 if(gl){renderer.setPixelRatio(d);renderer.setSize(innerWidth,innerHeight,false)}
 else {canvas.width=innerWidth*d;canvas.height=innerHeight*d}
}
resize();addEventListener('resize',resize)
function draw(url,x,y,w,h,angle=0){
 if(!textures.has(url)){
 const img=new Image(),tex=new T.Texture(img)
 tex.colorSpace=T.SRGBColorSpace
 img.onload=()=>{tex.needsUpdate=true}
 img.src=url; textures.set(url,tex)
 }
 const tex=textures.get(url)
 if(!gl){
 if(!tex.image.naturalWidth)return
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(tex.image,-w/2,-h/2,w,h);ctx.restore();return
 }
 let slot=slots[count]
 if(!slot){slot=new T.Sprite(new T.SpriteMaterial({depthTest:false,depthWrite:false}));scene.add(slot);slots.push(slot)}
 slot.renderOrder=count++;slot.visible=true;slot.material.map=tex;slot.material.rotation=-angle
 slot.scale.set(w,h,1);slot.position.set(x,600-y,0)
}
export function render(g){
 const {stage:s,aim:[u,v],time,phase,t}=g
 const flying=phase==='flight'&&t>=0,result=phase==='result',pull=phase==='flight'?tensionAt(t):1
 const [x,y]=flying||result?point(u,v,t):[180-u*pull,slingY+v*pull]
 const follow=flying?Math.min(1,t*3):result?Math.max(0,Math.min(1,t*3)*(1-g.delay*1.6)):0
 zoom=1+.22*follow;cx=500+Math.max(-79,Math.min(79,x-500))*follow;cy=300+Math.max(-45,Math.min(45,y-300))*follow
 camera.zoom=zoom;camera.position.x=cx-500;camera.position.y=300-cy;camera.updateProjectionMatrix()
 count=0
 if(ctx){ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.scale(canvas.width/1000,canvas.height/600);ctx.translate(500,300);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy)}
 const h=(s.w+6)/.81,lip=494-s.w
 if(!g.collected)draw(leaf,...s.leaf,42,42)
 for(const b of s.blocks){
 const n=Math.max(1,Math.round(b[3]/(b[2]*ratio*.6)))
 const bh=b[3]/n
 for(let j=0;j<n;j++)draw(b[4]?hazard:plank,b[0]+b[2]/2,top(b,time)+(j+.5)*bh,b[2],bh)
 }
 const reject=rejection(g,reduced.matches)
 s.xs.forEach((_,i)=>{
 const bx=binX(g,i)
 const reaction=g.hit===i?reject:null
 const squash=reaction?.squash??0
 const jump=result&&g.correct&&g.hit===i?Math.sin(Math.min(1,g.delay*2.7)*Math.PI)*18:0
 if(s.lifts[i])draw(plank,bx,494-s.lifts[i]/2,s.w*.93,s.lifts[i])
 draw(bins[i][reaction?.face??0],bx,500-h*(1-squash)/2-jump-s.lifts[i],s.w*(1+squash),h*(1-squash),-(reaction?.lean??0))
 const label=document.getElementById('b'+i)
 if(label){label.style.left=(50+(bx-cx)*zoom/10)+'%';label.style.top=(50+(500-cy)*zoom/6)+'%'}
 })
 const sw=Math.min(125,155/ratio)
 const size=Math.min(101,94/ratio)
 const retreat=phase==='aim'?Math.min(u,125)*Math.min(1,v/56):0
 const next=g.index+(g.ball?0:1)
 for(let i=next;i<g.items.length;i++){
 const qx=175-sw*.45-size*(.5+i-next)-retreat
 if(qx<size/2)break
 draw(g.items[i].url,qx,494-size*.3*ratio,size,size*.6*ratio,-.18)
 }
 const length=(494-slingY)*210/175
 draw(sling,180,slingY+length*(.5-23/210),sw,length)
 for(const a of [-1,1]){
 const dx=(flying||result?180:x)-180-a*sw*.34,dy=flying||result?0:y-slingY
 draw(rope,180+a*sw*.34+dx/2,slingY+dy/2,Math.hypot(dx,dy),6,Math.atan2(dy,dx))
 }
 if(phase==='aim'&&u>=minPull){
 const path=prediction(g)
 for(let t=.045;t<path.t;t+=.045)draw(dot,...point(u,v,t),12,10)
 draw(dot,path.x,path.y,18,16)
 }
 if(!result)draw(g.ball?beachBall:g.items[g.index].url,x,y,size,size*.6*ratio,flying?t*7:-.28)
 else if(g.delay<(g.hit>=0?.23:.48)){
 const into=g.hit>=0,k=g.delay/(into?.23:.48)
 const bounce=into?null:rebound(g.path,u,v,g.delay,g.ball)
 draw(g.ball?beachBall:g.items[g.index].url,into?x+(s.xs[g.hit]-x)*k:bounce.x,into?lip-s.lifts[g.hit]+10*k:bounce.y,size*(1-k),size*.6*ratio*(1-k),t*7+k*2)
 }
 if(reject?.item){
 const p=reject.item
 draw(g.ball?beachBall:g.items[g.index].url,p.x,p.y,size*p.scale/p.stretch,size*.6*ratio*p.scale*p.stretch,-p.angle)
 }
 if(result&&g.correct)for(let j=0;j<10;j++){
 const k=g.delay,sz=Math.max(0,30-30*k)
 draw(star,x+Math.cos(j*2.4)*k*155,y-k*(200+j*20)+370*k*k,sz/ratio,sz*.6,j+k*5)
 }
 if(gl){for(let i=count;i<slots.length;i++)slots[i].visible=false;renderer.render(scene,camera)}
}
export function showScene(on){host.hidden=!on}
