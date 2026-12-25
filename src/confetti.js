// One transparent surface instead of a separate animated layer per piece.
const colors=['#ffc418','#66dd52','#20cdf3','#ff6844','#fff4b1']
export function celebrate(host){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const canvas=document.createElement('canvas')
 canvas.className='confetti'
 canvas.setAttribute('aria-hidden','true')
 const scale=Math.min(devicePixelRatio,1.5,Math.sqrt(1000000/(innerWidth*innerHeight)))
 const w=canvas.width=Math.round(innerWidth*scale)
 const h=canvas.height=Math.round(innerHeight*scale)
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 host.append(canvas)
 const size=h*.0155
 let start
 function draw(now){
  if(!canvas.isConnected)return
  start??=now
  const age=(now-start)/1000
  if(age>2.13){canvas.remove();return}
  ctx.resetTransform()
  ctx.clearRect(0,0,w,h)
  for(let i=0;i<32;i++){
   const t=(age-i%9*.06)/1.65
   if(t<0||t>=1)continue
   const fall=t*(.35+.65*t)
   const y=h*(1.2*fall-.09)
   if(y<-size||y>h+size)continue
   const x=w*((i*37)%101/100+(i%7-3)*.03*fall)
   const angle=fall*10.82,c=Math.cos(angle),s=Math.sin(angle)
   const flip=Math.cos(fall*8.9)
   ctx.setTransform(c*flip,s*flip,-s,c,x,y)
   ctx.globalAlpha=Math.min(1,(1-t)/.3)
   ctx.fillStyle=colors[i%colors.length]
   if(i%3===2){
    ctx.beginPath()
    ctx.arc(0,0,size/2,0,Math.PI*2)
    ctx.fill()
   }else ctx.fillRect(-size/2,-size,size,size*2)
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
