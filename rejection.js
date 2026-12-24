// One timeline for WebGL and Canvas. The shot has already been scored.
// Use game time so pausing also freezes the spit and the recoil.
export const spitAt=.46
const clamp=t=>Math.max(0,Math.min(1,t))
function smooth(t){
 const p=clamp(t)
 return p*p*(3-2*p)
}
export function rejection(g,reduced=false){
 if(g.phase!=='result'||g.correct||!(g.hit>=0))return null
 const {delay:d,stage:s,hit}=g
 const age=d-spitAt
 const bite=smooth(d/.17)*(1-smooth((age+.08)/.12))
 const windup=smooth((d-.11)/.27)*(1-smooth((age+.06)/.13))
 const kick=age<0?0:Math.sin(age*22)*Math.exp(-age*6.8)
 const strength=reduced?.42:1
 const squash=(.22*windup-.23*kick)*strength
 const lean=(windup*(.065*Math.sin(d*53)-.06)+.26*kick)*strength
 const lid=1.21*bite-.83*kick
 const face=d<.09||d>1.17?0:age<0?1:age<.29?2:3
 const x=s.xs[hit],rim=494-s.lifts[hit]-s.w
 const p=clamp(age/.80)
 // Keep the return arc above the adjacent lids, even on stepped platforms.
 const end=s.xs.reduce((y,b,i)=>b<x&&b>=x-235?Math.min(y,494-s.lifts[i]-s.w-87):y,rim-42)
 const reach=reduced?83:198
 const lift=reduced?65:127
 const item=age>0&&p<1?{
  x:x-reach*p,y:rim+(end-rim)*p-4*lift*p*(1-p),
  angle:(reduced?1.5:8.6)*p+.3,
  scale:smooth(age/.082)*(1-smooth((p-.74)/.26)),
  stretch:1+.38*Math.exp(-age*11)
 }:null
 return {x,rim,face,squash,lean,lid,age,item}
}
