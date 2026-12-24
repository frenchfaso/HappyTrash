import {createAmbience} from './ambience.js'
import {createSoundtrack} from './soundtrack.js'
import {createLoader} from './audio-loader.js'

let ac,noise,wanted=0,ambience,soundtrack
export const options={music:true,sound:true}
export function theme(id){
 wanted=id
 if(!ac)return
 // One click can unlock the context and change scene. Only render the
 // final selection, especially on phones that take longer to synthesize.
 if(queued)return
 queued=true
 queueMicrotask(()=>{
  queued=false
  soundtrack(wanted,options.music)
  ambience(wanted,options.sound)
 })
}
let queued=false
function note(freq,dur,vol,at,type='triangle',end=freq){
 const o=ac.createOscillator(),gain=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+dur)
 gain.gain.setValueAtTime(.00001,at);gain.gain.linearRampToValueAtTime(vol,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+dur)
 o.connect(gain);gain.connect(ac.destination)
 o.start(at);o.stop(at+dur+.01)
}
export function unlock(){
 if(!window.AudioContext)return
 if(!ac){
 ac=new AudioContext()
 noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.2),ac.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const params=new URLSearchParams(location.search)
 const load=createLoader(ac,params.get('audio')==='compat')
 const output=params.has('meter')?musicMeter(ac):ac.destination
 soundtrack=createSoundtrack(ac,id=>load('music',id),output)
 ambience=createAmbience(ac,id=>load('lake',id))
 document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume())
 }
 if(ac.state==='suspended'||ac.state==='interrupted')ac.resume()
 theme(wanted)
}
export function fx(k){
 if(!ac||!options.sound)return
 const t=ac.currentTime
 if(k==='gelato'){note(987,.26,.055,t);note(1480,.29,.047,t+.065)}
 else if(k==='perfect'){[659,830,988,1318].forEach((n,i)=>note(n,.28,.052,t+.19+i*.064))}
 else if(k==='throw'){note(105,.14,.12,t,'triangle',540);note(770,.25,.08,t+.105,'sine',170)}
 else if(k==='pull')note(120,.23,.048,t,'triangle',310)
 else if(k==='miss')note(250,.4,.12,t,'triangle',65)
 else if(k==='win'||k==='hit')(k==='win'?[523,659,784,1047,1319]:[659,988]).forEach((n,i)=>note(n,.38,k==='hit'?.055:.1,t+i*.095+(k==='hit'?.23:0)))
 else note(480,.12,.08,t,'sine',730)
}

// Short filtered transients excite the resonances of the bin and its contents.
function knock(at,frequency,duration,volume,q=2){
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=noise;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q
 gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
 src.connect(filter);filter.connect(gain);gain.connect(ac.destination)
 src.start(at);src.stop(at+duration)
}
export function impact(hit,type,item,speed){
 if(!ac||!options.sound)return
 const t=ac.currentTime,loud=Math.min(1,.55+speed/1700)
 if(hit>=0){
 const pitch=[121,106,141,128,112][hit]
 knock(t,1220,.085,.38)
 note(510,.095,.105,t,'triangle',318)
 // First rebound, then the lower cavity modes and lid vibration.
 for(const [delay,gain] of [[.078,1],[.154,.4],[.245,.19]]){
 const at=t+delay
 knock(at,355,.17,.48*gain)
 for(const [ratio,amp,d] of [[1,.24,.63],[1.68,.105,.48],[2.43,.078,.32],[4.12,.032,.17]]){
 const f=pitch*ratio
 note(f*1.055,d,amp*gain*loud,at,'sine',f*.96)
 }
 }
 if(item===1)for(const f of [1150,1723,2720])note(f,.32,.052,t+.065)
 if(item===2)for(const f of [780,1280,1930])note(f,.19,.04,t+.04,'triangle',f*.96)
 if(item===3)for(let i=0;i<5;i++)knock(t+i*.024,3800-i*320,.065,.17)
 if(item===0||item===4)note(136,.19,.13,t+.069,'sine',54)
 }else if(hit===-3){knock(t,520,.16,.47);note(244,.38,.16,t,'triangle',174)}else if(type==='post'||type==='board'){
 knock(t,740,.104,.54);note(303,.2,.17,t,'triangle',238);note(190,.16,.12,t+.09)
 }else if(type==='buoy'||type==='ring'){
 knock(t,560,.09,.38);note(443,.21,.17,t,'sine',91);note(207,.23,.09,t+.095,'sine',404)
 }else if(type){
 for(let i=0;i<4;i++)knock(t+i*.042,940+i*420,.124,.43/(1+i*.36),.65)
 note(186,.17,.15,t,'triangle',62)
 }else{
 knock(t,750,.14,.45);note(165,.16,.115,t,'sine',51);knock(t+.105,1720,.072,.16)
 }
}

// Optional on-device check after the music gain, isolated from effects.
// Reads only the game's output. No microphone or remote logging.
function musicMeter(context){
 const meter=context.createAnalyser()
 meter.connect(context.destination)
 const samples=new Float32Array(meter.fftSize)
 const label=document.createElement('output')
 label.style.cssText='position:fixed;bottom:2px;left:2px;padding:4px 8px;background:#082740;color:white;font:14px monospace;pointer-events:none;z-index:100'
 document.body.append(label)
 setInterval(()=>{
  meter.getFloatTimeDomainData(samples)
  let peak=0
  for(const sample of samples)peak=Math.max(peak,Math.abs(sample))
  label.textContent='♫ '+(options.music?context.state+' '+(peak?(20*Math.log10(peak)).toFixed(1)+' dBFS':'—'):'OFF')
 },200)
 return meter
}
