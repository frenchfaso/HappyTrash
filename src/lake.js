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
 if(!innerHeight||!innerWidth)return
 const webgl=document.querySelector('#field').classList.contains('webgl')
 if(innerWidth<=innerHeight){drawLake(0,false);return}
 drawLake(view,webgl)
}
function drawLake(view,webgl){
 const skies=[['#0096f8','#64dcff','#ffefbc'],['#3098fc','#78ddff','#fffbd9'],['#26bde8','#85ebff','#fffbd0'],['#497ae5','#9cd9ff','#ffe6ab'],['#8052be','#ff987e','#ffdf82']]
 const waters=[['#1b9ed7','#20d7e5','#97f5de'],['#197cc3','#18c2cd','#61edcf'],['#1489cc','#2dc6d2','#89eac6'],['#276eb5','#37bfc8','#80e5d8'],['#ce7190','#764e9d','#433c79']]
 const sun=sunPosition(view,innerWidth/innerHeight)
 const gap=[.5,.57,.42,.55,.49][view]

 const canvas=document.querySelector('#lake'),c=canvas.getContext('2d'), W=1000*innerWidth/innerHeight,d=Math.min(2,devicePixelRatio)*innerHeight/1000
 canvas.width=W*d;canvas.height=1000*d;c.scale(d,d)
 let seed=105+view*91
 const r=()=> (seed=seed*16807%2147483647)/2147483647
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function poly(col,...p){c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
 function grad(y,b,...cols){let g=c.createLinearGradient(0,y,0,b);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 rect(0,0,W,620,grad(0,605,...skies[view]))
 const glow=c.createRadialGradient(W*gap,560,5,W*gap,560,W*.48)
 glow.addColorStop(0,view===4?'#ffcd7666':'#fffbcaa6')
 glow.addColorStop(.55,'#ffffdf18')
 glow.addColorStop(1,'#ffee9500')
 rect(0,0,W,620,glow)
 if(!webgl)for(let i=0;i<24;i++){
 let a=i*Math.PI/12+view*.013;poly('#ffffff14',W/2,360,W/2+2000*Math.cos(a),360+2000*Math.sin(a),W/2+2000*Math.cos(a+.12),360+2000*Math.sin(a+.12))}
 const sx=W*sun.x,sy=1000*sun.y,radius=1000*sun.radius
 if(radius){
 const halo=c.createRadialGradient(sx,sy,0,sx,sy,radius*4)
 const warmth=view===4?['#ffec89da','#ffd56a91','#ffb34143','#ff954200']:['#fffad1b0','#fffbd96b','#fffde525','#fffde500']
 halo.addColorStop(0,'#ffffea')
 halo.addColorStop(.249,'#fffbd1')
 warmth.forEach((color,i)=>halo.addColorStop([.254,.41,.73,1][i],color))
 rect(sx-radius*4,sy-radius*4,radius*8,radius*8,halo)
 }
 if(webgl){
 rect(0,600,W,400,skies[view][2]);return
 }
 for(let [x,y,s] of [[.06,180,1],[.24,285,.58],[.87,155,.85],[.99,300,1],[.66,341,.45]]){
 c.save();c.translate(((x+.17*view)%1)*W,y+view*12);c.scale(s,s);c.globalAlpha=view===4?.47:.95
 for(let [a,b,t] of [[-90,0,45],[-38,-15,73],[35,0,50],[94,10,32],[130,18,16]])oval(a,b,t,t,'#fffef1')
 oval(0,24,176,18,'#fffef1');oval(0,43,196,10,'#dcfaff');c.restore()}
 // The distant shores stop short of the southern horizon.
 for(let side of [0,1]){
 c.save();if(side){c.translate(W,0);c.scale(-1,1)}
 const span=W*(side?1-gap:gap)
 const cliff=side?[238,340,185,305,278][view]:[295,168,325,223,352][view]
 for(let layer=0;layer<3;layer++){
 const end=span*([.872,.73,.53][layer]-.024*view)
 const height=(600-cliff)*[.64,.89,1][layer]
 let pts=[]
 for(let j=0;j<=110;j++){
 let t=j/110,y=604-height*Math.pow(1-t,1.08)*(1+.12*Math.sin(13*t+layer+view+side)+.035*Math.cos(44*t)+.026*r())
 pts.push(end*t,y)
 }
 c.save();c.beginPath();c.moveTo(0,606)
 for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
 c.lineTo(end,606);c.closePath();c.clip()
 const shades=view===4?['#c489a0','#866ca4','#444274']:['#8ac9de','#509bc3','#247994']
 rect(0,0,end,606,grad(cliff,610,shades[layer],view===4?'#6a548b':layer===2?'#3c9f96':'#a2d8de'))
 for(let j=0;j<45;j++){
 let n=Math.floor(r()*108)*2,x=pts[n],y=pts[n+1]
 poly(j%2?'#ffffff1e':'#184c7412',x,y-6,x-27,y+104,x+6,y+64,x-20,610,x+64,610)
 }
 c.restore()
 }
 c.scale(span/(W*.5),1)
 if(view===0||view===1&&side||view===3&&!side){
 for(let i=0;i<180;i++){let x=r()*W*.34;oval(x,485+110*x/(W*.34)+r()*50,24,26,'#278d94')}
 if(side&&view===0) {
 for(let j=0;j<18;j++){let x=r()*W*.21;poly("#aec3bc77",x,347+x/W*630,x+16,382+x/W*630,x+57,520+x/W*320,x+27,460+x/W*440)}
 }else for(let i=0;i<34;i++){
 let x=r()*W*.24,y=560+r()*32,w=16+r()*29,h=15+r()*36
 rect(x,y-h,w,h,['#fff4c9','#ffb478','#ffd987'][i%3]);rect(x+w*.7,y-h,w*.3,h,'#d58d69')
 poly('#ba5141',x-4,y-h,x+w*.35,y-h-12,x+w*.83,y-h-12,x+w+3,y-h)
 for(let j=4;j<w-4;j+=10)for(let k=9;k<h;k+=14)rect(x+j,y-k,4,7,'#44748a')}
 if(!side&&view===0){let x=.115*W;rect(x,481,26,95,'#fff3c2');rect(x+19,481,7,95,'#f1ac73');poly('#d6553e',x-4,482,x+13,426,x+30,482);oval(x+11,498,6,6,'#417285');rect(x+5,498,12,10,'#417285');oval(x+11,522,7,7,'white')}
 if(!side&&view===0){
 let x=.21*W
 rect(x,526,64,70,'#ed5c37');rect(x+46,526,18,70,'#b53827')
 poly('#76322e',x-6,526,x+16,508,x+48,508,x+69,526)
 for(let j=0;j<3;j++)for(let k=0;k<3;k++){rect(x+6+13*j,533+k*23,8,14,'#fffdd1');rect(x+7+13*j,535+k*23,6,12,'#26546b')}
 }
 oval(0,600,W*.37,16,'#226e72')
 }
 c.restore()}
 rect(0,604,W,239,grad(604,808,...waters[view]))
 for(let i=0;i<350;i++)oval(W*r(),609+180*r(),r()*39,r()*3,'#ffffff55')
 rect(0,604,W,2,'#fff9')
 for(let j=0;j<88;j++)oval(sx+(r()-.5)*(100+j*3),607+j*2,r()*68,2.4,view===4?'#ffec8c75':'#fffad83d')
 for(let [x,y,s] of [
 [[.18,695,1],[.82,665,.72],[.73,644,.37]],
 [[.71,680,.66],[.82,653,.43]],
 [[.13,688,.79],[.22,661,.52],[.82,712,1.2]],
 [[.73,662,.45],[.8,677,.75],[.89,690,.96]],
 [[.31,675,.64],[.78,690,1.1]]
 ][view]){
 c.save();c.translate(W*x,y);c.scale(s,s);oval(0,5,62,3,'#fff9');poly('#174c71',-46,-11,48,-11,35,0,-34,0);poly('#fffef3',0,-109,-39,-16,0,-16);poly('#fff6de',5,-89,39,-16,5,-16);poly('#ff6546',5,-89,20,-55,5,-55);c.restore()}
 function tree(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 rect(-8,-167,16,167,'#805037')
 for(let i=0;i<10;i++){let w=10+Math.sin(i*.32)*26;oval(0,-235+i*20,w,49,'#116460');oval(-6,-241+i*20,w*.7,39,'#238850');oval(-9,-251+i*20,w*.45,30,'#61b744')}c.restore()}
 if(view===1){
 // Timber landing with a small customs house and moored boats.
 rect(0,666,W*.3,13,'#864131')
 for(let j=0;j<6;j++){let x=W*.055*j;rect(x,636,12,72,'#714834');rect(x,642,12,12,'#ffc397')}
 rect(38,493,164,173,'#ffe5a7');rect(163,493,58,173,'#ed9965')
 poly('#ba3e29',20,498,83,447,181,447,239,498)
 rect(78,572,52,94,'#366782');oval(104,574,26,25,'#366782')
 rect(101,348,5,106,'#684635')
 for(let i=0;i<3;i++)rect(106+i*30,351,30,51,['#068b53','white','#e84337'][i])
 for(let x of [51,140,183]){rect(x,515,22,32,'#39798b');rect(x-4,511,30,5,'white')}
 }else if(view===2){
 for(let side of [0,W]){oval(side,770,W*.36,51,'#f9d29b')
 for(let i=0;i<105;i++)oval(side+(side?-1:1)*r()*W*.27,738+r()*45,3+r()*8,r()*4+2,['#d6996b','#fff7cd','#9dbab1'][i%3])}
 for(let x of [64,W-112]){rect(x,592,7,160,'#81502f')
 for(let i=0;i<8;i++)poly(i%2?'#ff643e':'#fffad4',x,534,x-108+27*i,604,x-81+27*i,604)}
 }else if(view===3){
 for(let x of [22,85,146,W-31,W-90])tree(x,771,.7+r()*.72)
 rect(0,697,W*.27,12,'#633f31')
 for(let j=0;j<10;j++){let x=W*.028*j;rect(x,655,10,78,'#8e5c37')}
 rect(0,652,W*.26,8,'#89422f')
 }else if(view===4){
 for(let side of [0,W])for(let i=0;i<100;i++){
 let x=side+(side?-1:1)*r()*W*.17,y=750-r()*160
 poly('#184956',x,800,x-16,y,x+6,800);if(i%3===0)oval(x-14,y,4,22,'#73423c')
 }
 }
 if(view!==0)for(let j=0;j<6;j++){
 const x=W*(.1+view*.04)+r()*W*.2,y=160+155*r()
 c.beginPath();c.moveTo(x-15,y-4);c.quadraticCurveTo(x-3,y-5,x,y+5);c.quadraticCurveTo(x+7,y-6,x+18,y-5);c.lineWidth=3;c.strokeStyle='#17416299';c.stroke()
 }
 if(!view){tree(20,786,1.1);tree(W-26,783,1.27)}
 for(let side of [0,1]){
 if(view>1||view===1&&!side)continue
 c.save();if(side){c.translate(W,0);c.scale(-1,1)}
 c.translate(25,side?380:330);c.scale(Math.min(1,W/1300),1)
 poly('#653e2c',-18,410,-9,0,9,0,23,410);poly('#ba7742',-10,410,-7,0,1,0,4,410)
 for(let j=0;j<27;j++)poly('#804a32',-8,j*15,11,j*15+7,-7,j*15+9)
 for(let j=0;j<9;j++){c.save();c.rotate(j*.45-2.38)
 let col=['#125f52','#12833e','#50b722'][j%3]
 c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(95,-112,205,13);c.quadraticCurveTo(98,-43,0,8);c.fill()
 for(let n=0;n<11;n++){let x=n*15+15,y=-33*Math.sin(x/190*3.14);poly(col,x,y-10,x+12,y-11,x+26,y+17)}
 c.restore()}
 c.restore()}
 for(let side of [0,W])for(let i=0;i<(view===0?52:0);i++){let x=side+(side?-1:1)*r()*W*.19,y=784-95*r()*(1-Math.abs(x-side)/W*5);oval(x,y,49,46,'#218852');oval(x,y-20,42,37,'#79ce32');oval(x,y-8,43,33,'#44af37')}
 rect(0,773,W,227,view===4?'#24504c':grad(773,1000,'#ceef4f','#76cd28','#29a849'))
 for(let i=0;i<W;i+=6)poly('#b2e83b',i,785,i-6,756+r()*20,i+10,784)
 for(let i=0;i<W*.45;i++){let x=r()*W,y=795+r()*210;oval(x,y,3+r()*16,3,'#1d852933');poly('#438e3166',x,y,x-5,y-11,x+4,y-4,x+10,y-12,x+6,y)}
 for(let j=0;j<4;j++){
 let y=783+j*42
 rect(0,y,W,43,view===4?'#613d50':'#c18355')
 for(let x=-100+j%2*54;x<W;x+=111){rect(x,y,108,39,(view===4?['#a77977','#956875','#c9917a']:view===1||view===3?['#cb8958','#d0935a','#df9967']:['#ffd991','#f9ca80','#ffdf9e'])[Math.floor(r()*3)]);rect(x,y,108,4,'#ffeab8')}
 }
 for(let side of [0,W])for(let i=0;i<38;i++){
 let x=side+(side?-1:1)*r()**1.5*W*.31,y=950+r()*60,s=.35+r()*.86
 for(let j=0;j<5;j++)oval(x+Math.sin(j*1.257)*7*s,y+Math.cos(j*1.257)*7*s,5*s,5*s,i%3?'#fffef3':'#ff5532')
 oval(x,y,s*4,s*4,'#ff9122')}
}
