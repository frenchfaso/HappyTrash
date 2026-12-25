import {props} from './postcards'
import {bin,sling,svg,names,beachBall,gelatoIcon} from './art'
import {binX,isPrecise} from './rules'
import {slingY,point,top,tensionAt,rebound,minPull} from './physics'
import {prediction} from './simulation'
import {rejection} from './rejection'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const host=document.querySelector('#world'),canvas=document.createElement('canvas')
host.append(canvas)
canvas.setAttribute('aria-label','Happy Trash 2D')
const ctx=canvas.getContext('2d')
const textures=new Map()
const obstacles=Object.fromEntries(Object.entries(props).map(([type,art])=>[type,svg('0 0 100 100',art)]))
const bins=names.map((_,i)=>[0,1,2,3].map(face=>bin(i,true,face)))
const dot=svg('0 0 24 24','<circle cx="12" cy="12" r="10" fill="white" stroke-width="2"/>')
const rope=svg('0 0 20 20','<rect width="20" height="20" fill="#402239" stroke="none"/>')
const plank=svg('0 0 60 60','<rect width="56" height="56" x="2" y="2" rx="6" fill="#e48137"/><path fill="#96492b" d="M11 11H49V49H11Z"/><path stroke="#ffb951" stroke-width="7" d="M9 10L50 50M9 50L50 10"/><path stroke="#ffd798" d="M8 6H49"/>')
const star=svg('0 0 60 60','<path fill="#ffe532" d="M30 3L38 21L57 23L43 37L47 56L30 47L13 56L17 37L3 23L22 21Z"/>')
let ratio
function resize(){
 ratio=innerWidth/innerHeight
 const d=Math.min(devicePixelRatio,2)
 canvas.width=innerWidth*d
 canvas.height=innerHeight*d
}
resize();addEventListener('resize',resize)
function draw(url,x,y,w,h,angle=0){
 let img=textures.get(url)
 if(!img){
  img=new Image()
  img.src=url
  textures.set(url,img)
 }
 if(!img.naturalWidth)return
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(angle)
 ctx.drawImage(img,-w/2,-h/2,w,h)
 ctx.restore()
}
export function render(g){
 const {stage:s,aim:[u,v],time,phase,t}=g
 const flying=phase==='flight'&&t>=0,result=phase==='result',pull=phase==='flight'?tensionAt(t):1
 const [x,y]=flying||result?point(u,v,t):[180-u*pull,slingY+v*pull]
 const follow=reduced.matches?0:flying?Math.min(1,t*3):result?Math.max(0,Math.min(1,t*3)*(1-g.delay*1.6)):0
 const zoom=1+.22*follow,cx=500+Math.max(-79,Math.min(79,x-500))*follow,cy=300+Math.max(-45,Math.min(45,y-300))*follow
 ctx.setTransform(canvas.width/1000,0,0,canvas.height/600,0,0)
 ctx.clearRect(0,0,1000,600)
 ctx.translate(500,300)
 ctx.scale(zoom,zoom)
 ctx.translate(-cx,-cy)
 const h=(s.w+6)/.81,lip=494-s.w
 for(let i=0;i<s.gelatos.length;i++){
  if(g.collected&(1<<i)||(!g.ball&&flying&&t>=g.path.gelatoAt[i]))continue
  draw(gelatoIcon,...s.gelatos[i],36,46,reduced.matches?0:Math.cos(time*3-i*.65)*.14)
 }
 for(const b of s.blocks){
 draw(obstacles[b[5]],b[0]+b[2]/2,top(b,time)+b[3]/2,b[2],b[3])
 }
 const reject=rejection(g,reduced.matches)
 s.xs.forEach((_,i)=>{
 const bx=binX(g,i)
 const reaction=g.hit===i?reject:null
 const squash=reaction?.squash??0
 const jump=result&&g.correct&&g.hit===i?Math.sin(Math.min(1,g.delay*2.7)*Math.PI)*18:0
 if(s.lifts[i])draw(plank,bx,494-s.lifts[i]/2,s.w*.93,s.lifts[i])
 draw(bins[i][reaction?.face??0],bx,500-h*(1-squash)/2-jump-s.lifts[i],s.w*(1+squash),h*(1-squash),-(reaction?.lean??0))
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
 draw(!g.ball&&isPrecise(s,path)?star:dot,path.x,path.y,23,22)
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
}
export function showScene(on){host.hidden=!on}
