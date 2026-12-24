import {groundY} from './physics.js'

// Each stop adds a new constraint before the next stretch of the lake.
const ground=(type,x,w,h)=>[x,groundY-h,w,h,0,type]
const ring=(x,y,d)=>[x,y,d,d,0,'ring']
const kite=(x,y,d,travel)=>[x,y,d,d,travel,'kite']
function level(xs,lifts,w,goal,shots,gelato,...blocks){
 return {xs,lifts,w,goal,shots,gelato,blocks}
}
export const chapters=[
 [ // Promenade – distance, sorting, then clearance.
  {...level([540],[0],160,2,3,[444,218]),stops:[540,690,840]},
  level([510,805],[0,0],152,3,4,[550,208]),
  level([582,865],[0,58],146,3,4,[485,180],ground('post',390,60,186))
 ],
 [ // Harbour – piers of different heights and a double mooring.
  level([541,864],[78,0],142,3,4,[615,160],ground('post',350,64,209)),
  level([504,692,912],[0,67,0],136,4,6,[514,152],ground('buoy',335,79,213)),
  level([540,727,916],[61,0,92],131,4,6,[578,135],ground('post',302,58,192),ground('post',401,62,233))
 ],
 [ // Surf beach – climb above boards, then clear the mast.
  level([482,683,912],[0,93,35],128,4,6,[563,149],ground('board',318,80,252)),
  level([511,706,920],[83,0,110],124,5,7,[630,128],ground('sail',292,132,236)),
  level([466,606,797,941],[0,63,0,85],120,5,7,[610,120],ground('board',296,83,260),ring(432,175,76))
 ],
 [ // Lawn – thread a gap, then time the moving kite.
  level([468,637,773,941],[68,0,103,0],117,5,7,[445,115],ground('sail',274,130,243),ring(515,115,82)),
  level([444,600,786,939],[0,102,24,121],114,6,8,[578,161],ground('buoy',295,83,243),kite(424,164,80,31)),
  level([461,594,759,932],[84,0,118,37],111,6,8,[648,106],ground('board',289,84,282),kite(515,145,82,30))
 ],
 [ // Sunset – all five categories, tighter gaps and one spare ball.
  level([433,556,701,820,948],[0,38,85,0,113],106,6,8,[604,154],ground('buoy',279,83,243),kite(395,160,82,32)),
  level([443,575,689,830,951],[0,105,27,96,44],101,7,9,[536,159],ground('sail',268,121,257),kite(410,155,87,36)),
  level([422,545,700,806,950],[58,0,120,31,135],96,8,9,[505,94],ground('board',280,80,265),ring(402,129,74),kite(512,164,80,37))
 ]
]
export const stages=chapters.flatMap((levels,scene)=>levels.map(stage=>({...stage,scene})))
export const sparePoints=150
export const isPrecise=(stage,path)=>path.hit>=0&&Math.abs(path.x-stage.xs[path.hit])<=stage.w*.14
export const canReachGoal=g=>g.hits+g.items.length-g.index>=g.stage.goal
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
export function scoreShot(game){
 const {hit,gelatoAt,block}=game.path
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
 game.perfect=game.correct&&isPrecise(game.stage,game.path)
 game.bonus=game.correct&&!game.collected&&gelatoAt!==null
 if(game.bonus)game.collected=true
 game.earned=game.correct?100+(game.perfect?50:0)+25*Math.min(4,game.streak-1)+(game.bonus?200:0):0
 game.points+=game.earned
 if(game.correct)game.hits++
}
export function rating(game){
 if(game.hits<game.stage.goal)return 0
 return Math.max(1,3-(game.items.length-game.hits))
}
export function deck(stage,catalog,introduce=false,random=Math.random){
 const shuffle=a=>{
  for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const bags=stage.xs.map((_,i)=>shuffle(catalog.filter(o=>o.id===i)))
 const items=[]
 while(items.length<stage.shots){
 const order=shuffle([...stage.xs.keys()])
 // Only lead with the newest category when teaching it. Choose a
 // different neighbour uniformly at the seam between two shuffled bags.
 if(!items.length&&introduce){
  const first=order.indexOf(order.length-1)
  ;[order[first],order[0]]=[order[0],order[first]]
 }else if(order.length>1&&items.at(-1)?.id===order[0]){
  const other=1+Math.floor(random()*(order.length-1))
  ;[order[other],order[0]]=[order[0],order[other]]
 }
 for(const i of order){
 items.push(bags[i].pop())
 if(items.length===stage.shots)break
 }
 }
 return items
}
