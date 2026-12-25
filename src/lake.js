// The camera tracks by translation only. A light at infinity keeps the
// same viewport coordinates even during the dolly towards a throw.
export function sunPosition(view,aspect){
 if(view===4){
  const wide=Math.max(0,Math.min(1,(aspect-1.6)/.4))
  return {x:.825+.055*wide,y:.39-.07*wide,radius:.069}
 }
 return {x:[.5,.57,.42,.635][view],y:[.37,.178,.153,.19][view],radius:view ? .046 : 0}
}
let view=0
export function landscape(level){
 if(typeof level==='number')view=level
 if(!innerHeight||innerWidth<=innerHeight)return
 drawLake(view)
}
function drawLake(view){
 const skies=[['#0096f8','#64dcff','#ffefbc'],['#3098fc','#78ddff','#fffbd9'],['#26bde8','#85ebff','#fffbd0'],['#497ae5','#9cd9ff','#ffe6ab'],['#8052be','#ff987e','#ffdf82']]
 const sun=sunPosition(view,innerWidth/innerHeight)
 const gap=[.5,.57,.42,.55,.49][view]

 const canvas=document.querySelector('#lake'),c=canvas.getContext('2d'), W=1000*innerWidth/innerHeight,d=Math.min(2,devicePixelRatio)*innerHeight/1000
 canvas.width=W*d;canvas.height=1000*d;c.scale(d,d)
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function grad(y,b,...cols){let g=c.createLinearGradient(0,y,0,b);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 rect(0,0,W,620,grad(0,605,...skies[view]))
 const glow=c.createRadialGradient(W*gap,560,5,W*gap,560,W*.48)
 glow.addColorStop(0,view===4?'#ffcd7666':'#fffbcaa6')
 glow.addColorStop(.55,'#ffffdf18')
 glow.addColorStop(1,'#ffee9500')
 rect(0,0,W,620,glow)
 const sx=W*sun.x,sy=1000*sun.y,radius=1000*sun.radius
 if(radius){
 const halo=c.createRadialGradient(sx,sy,0,sx,sy,radius*4)
 const warmth=view===4?['#ffec89da','#ffd56a91','#ffb34143','#ff954200']:['#fffad1b0','#fffbd96b','#fffde525','#fffde500']
 halo.addColorStop(0,'#ffffea')
 halo.addColorStop(.249,'#fffbd1')
 warmth.forEach((color,i)=>halo.addColorStop([.254,.41,.73,1][i],color))
 rect(sx-radius*4,sy-radius*4,radius*8,radius*8,halo)
 }
 rect(0,600,W,400,skies[view][2])
}
