// Fixed XY playfield. Every target has a clear approach from above.
export const stages=[
 {xs:[540],stops:[540,690,840],lifts:[0],w:160,goal:2,shots:3,leaf:[444,228],blocks:[]},
 {xs:[552,842],lifts:[0,67],w:143,goal:3,shots:4,leaf:[520,184],blocks:[[375,337,50,157,0,'post']]},
 {xs:[491,672,898],lifts:[41,0,86],w:130,goal:4,shots:6,leaf:[575,169],blocks:[[311,290,66,204,0,'board']]},
 {xs:[455,582,790,925],lifts:[0,66,0,101],w:118,goal:5,shots:7,leaf:[533,213],blocks:[[291,308,105,186,0,'sail'],[348,63,91,91,0,'ring']]},
 {xs:[433,549,707,817,941],lifts:[34,0,79,20,115],w:102,goal:6,shots:8,leaf:[606,154],blocks:[[288,323,65,171,0,'buoy'],[329,90,90,88,52,'kite']]}
]
export const sparePoints=150
export const canSwap=g=>g.phase==='aim'&&!g.ballUsed&&g.stage.blocks.length>0
export const spareBonus=g=>g.hasBall&&!g.ballUsed&&rating(g)>0?sparePoints:0
export function swapBall(g){
 if(!canSwap(g))return
 g.ball=!g.ball
 g.aim=[0,0]
}
export const recovery=g=>g.ball ? .74 : g.correct ? .96 : g.hit>=0 ? 1.42 : 1.04
// Only the training bin moves, and only while input is locked after impact.
export function binX(g,i){
 const x=g.stage.xs[i],next=g.stage.stops?.[g.index+1]
 if(g.phase!=='result'||next===undefined)return x
 const t=Math.max(0,Math.min(1,1-(recovery(g)-g.delay)/.43))
 return x+(next-x)*t*t*(3-2*t)
}
export function nextShot(g){
 if(g.ball)g.ball=false
 else g.index++
 if(g.stage.stops)g.stage.xs=[g.stage.stops[g.index]]
 g.phase='aim'
 g.loaded=g.time
 g.aim=[0,0]
}
export const point=(u,v,t)=>[180+u*6*t,375-v*6*t+350*t*t]
export const top=([,y,,,amp=0],time)=>y+amp*Math.sin(time*2.7)
export function obstacleAt(stage,x,y,time){
 return stage.blocks.find(b=>{
 const [left,,w,h,,type]=b,dx=x-left,dy=y-top(b,time)
 if(dx< -12||dx>w+12||dy< -13||dy>h+13)return false
 if(type==='board')return ((dx-w*.5)/(w*.5+14))**2+((dy-h*.5)/(h*.5+15))**2<=1
 if(type==='ring')return Math.hypot(dx-w/2,dy-h/2)<w*.52+13
 if(type==='kite')return Math.abs(dx-w*.5)/w+Math.abs(dy-h*.45)/h<.71
 if(type==='wind'||type==='sail')return dx<w*(.21+1.15*Math.max(.1,dy/h))+14
 return true
 })
}
export function collision(stage,x,y,time,lip){
 if(obstacleAt(stage,x,y,time))return -2
 for(let i=0;i<stage.xs.length;i++){
 const rim=lip-stage.lifts[i],dx=Math.abs(stage.xs[i]-x)
 if(dx<stage.w*.42&&y>=rim&&y<=rim+9)return i
 if(dx<stage.w*.36&&y>494-stage.w-stage.lifts[i]+9)return -3
 }
 if(y>495||x>1020)return -1
 return null
}

// One deterministic sweep for both the live preview and the actual throw.
// The hit time is independent of the display refresh rate.
export const releaseDelay=.12
export function trace(stage,u,v,start,lip=494-stage.w){
 let leafAt=null
 for(let j=1;j<=528;j++){
 const t=j/240,[x,y]=point(u,v,t)
 if(leafAt===null&&Math.hypot(x-stage.leaf[0],y-stage.leaf[1])<33)leafAt=t
 const now=start+t+releaseDelay
 const hit=collision(stage,x,y,now,t*700>=v*6?lip:10000)
 if(hit!==null)return {hit,t,x,y,leafAt,block:hit===-2?obstacleAt(stage,x,y,now):null}
 }
 throw new Error('Unbounded shot')
}
export function scoreShot(game){
 const {hit,x,leafAt,block}=game.path
 // The beach ball can also knock down moving obstacles.
 const i=block&&(game.ball||!block[4])?game.stage.blocks.indexOf(block):-1
 game.cleared=i>=0
 if(game.cleared)game.stage.blocks.splice(i,1)
 if(game.ball){
 game.ballUsed=true
 game.hit=hit>=0?-3:hit
 game.correct=game.perfect=game.bonus=false
 game.earned=0
 return
 }
 game.hit=hit
 game.correct=hit===game.items[game.index].id
 game.streak=game.correct?game.streak+1:0
 game.perfect=game.correct&&Math.abs(x-game.stage.xs[hit])<=game.stage.w*.14
 game.bonus=game.correct&&!game.collected&&leafAt!==null
 if(game.bonus)game.collected=true
 game.earned=game.correct?100+(game.perfect?50:0)+25*Math.min(4,game.streak-1)+(game.bonus?200:0):0
 game.points+=game.earned
 if(game.correct)game.hits++
}
export function rating(game){
 if(game.hits<game.stage.goal)return 0
 return Math.max(1,3-(game.items.length-game.hits))
}
export function deck(stage,catalog){
 const shuffle=a=>{
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const bags=stage.xs.map((_,i)=>shuffle(catalog.filter(o=>o.id===i)))
 const items=[]
 while(items.length<stage.shots){
 const order=shuffle([...stage.xs.keys()])
 if(items.length===0||items.at(-1).id===order[0]){
 const first=items.length===0?order.indexOf(order.length-1):order.length-1
 ;[order[first],order[0]]=[order[0],order[first]]
 }
 for(const i of order){
 items.push(bags[i].pop())
 if(items.length===stage.shots)break
 }
 }
 return items
}
