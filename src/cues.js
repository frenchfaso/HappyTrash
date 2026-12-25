// Synthesized effects share one output, independent of music and ambience.
// Muting retires the bus so pending notes cannot reappear on a quick unmute.
export function createCues(ac){
 let bus
 function enable(on){
  if(on===!!bus)return
  if(on){
   bus=ac.createGain()
   bus.gain.value=.87
   bus.connect(ac.destination)
  }else{
   const t=ac.currentTime
   bus.gain.setValueAtTime(bus.gain.value,t)
   bus.gain.linearRampToValueAtTime(0,t+.018)
   bus=null
  }
 }
 const noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.2),ac.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function note(freq,dur,vol,at,type='triangle',end=freq){
  const o=ac.createOscillator(),gain=ac.createGain()
  o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+dur)
  gain.gain.setValueAtTime(.00001,at);gain.gain.linearRampToValueAtTime(vol,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+dur)
  o.connect(gain);gain.connect(bus)
  o.start(at);o.stop(at+dur+.01)
 }
 function fx(k,order=0,t=ac.currentTime){
  if(!bus)return
  if(k==='gelato'){
   const f=[880,1109,1319][order]
   note(f,.25,.068,t,'sine')
   note(f*1.5,.21,.036,t+.039,'sine')
  }else if(k==='spit'){
   knock(t,1150,.094,.28,.84)
   note(178,.13,.115,t,'sine',569)
   note(410,.17,.082,t+.075,'triangle',139)
  }
  else if(k==='perfect'){[659,830,988,1318].forEach((n,i)=>note(n,.28,.052,t+.19+i*.064))}
  else if(k==='throw'){knock(t+.065,1250,.125,.18,.8);note(105,.14,.12,t,'triangle',540);note(770,.25,.08,t+.105,'sine',170)}
  else if(k==='pull'){note(120,.23,.057,t,'triangle',310);note(165,.17,.023,t+.015,'sine',401)}
  else if(k==='miss')note(250,.4,.12,t,'triangle',65)
  else if(k==='win'||k==='hit')(k==='win'?[523,659,784,1047,1319]:[659,988]).forEach((n,i)=>note(n,.38,k==='hit'?.055:.1,t+i*.095+(k==='hit'?.23:0)))
  else if(k==='tap')note(480,.095,.073,t,'sine',730)
 }

 // Short filtered transients excite the resonances of the bin and its contents.
 function knock(at,frequency,duration,volume,q=2){
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q
  gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
  src.connect(filter);filter.connect(gain);gain.connect(bus)
  src.start(at);src.stop(at+duration)
 }
 function impact(hit,type,item,speed,t=ac.currentTime){
  if(!bus)return
  const loud=Math.min(1,.55+speed/1700)
  if(hit>=0){
   const pitch=[121,106,141,128,112][hit]
   knock(t,1220,.085,.38*loud)
   note(510,.095,.105*loud,t,'triangle',318)
   // First rebound, then the lower cavity modes and lid vibration.
   for(const [delay,gain] of [[.078,1],[.154,.4],[.245,.19]]){
    const at=t+delay
    knock(at,355,.17,.48*gain*loud)
    for(const [ratio,amp,d] of [[1,.24,.63],[1.68,.105,.48],[2.43,.078,.32],[4.12,.032,.17]]){
     const f=pitch*ratio
     note(f*1.055,d,amp*gain*loud,at,'sine',f*.96)
    }
   }
   if(item===1)for(const f of [1150,1723,2720])note(f,.32,.052,t+.065)
   if(item===2)for(const f of [780,1280,1930])note(f,.19,.04,t+.04,'triangle',f*.96)
   if(item===3)for(let i=0;i<5;i++)knock(t+i*.024,3800-i*320,.065,.17)
   if(item===0||item===4)note(136,.19,.13,t+.069,'sine',54)
  }else if(hit===-3){
   knock(t,520,.16,.47)
   note(244,.38,.16,t,'triangle',174)
  }else if(type==='board'){
   knock(t,850,.105,.38)
   note(349,.24,.135*loud,t,'triangle',224)
   note(154,.2,.1,t+.065,'sine',86)
  }else if(type==='post'){
   knock(t,740,.104,.54);note(303,.2,.17,t,'triangle',238);note(190,.16,.12,t+.09)
  }else if(type==='buoy'||type==='ring'){
   knock(t,560,.09,.38);note(type==='ring'?510:336,.21,.17*loud,t,'sine',91);note(207,.23,.09,t+.095,'sine',404)
  }else if(type==='kite'){
   for(let i=0;i<3;i++)knock(t+.032*i,2150+i*540,.09,.26,.8)
   note(580,.19,.075,t,'triangle',114)
  }else if(type){
   for(let i=0;i<4;i++)knock(t+i*.042,940+i*420,.124,.43/(1+i*.36),.65)
   note(186,.17,.15,t,'triangle',62)
  }else{
   knock(t,750,.14,.45);note(165,.16,.115,t,'sine',51);knock(t+.105,1720,.072,.16)
  }
 }

 return {enable,fx,impact}
}
