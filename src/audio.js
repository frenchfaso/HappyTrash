import {createCues} from './cues.js'
import {createAmbience} from './ambience.js'
import {createSoundtrack} from './soundtrack.js'
import {createLoader} from './audio-loader.js'

let ac,cues,wanted=0,ambience,soundtrack
export const options={music:true,sound:true}
export function theme(id){
 wanted=id
 if(!ac)return
 cues.enable(options.sound)
 // One click can unlock the context and change scene. Only render the
 // final selection, especially on phones that take longer to synthesize.
 if(queued)return
 queued=true
 queueMicrotask(()=>{
  queued=false
  soundtrack(wanted===0&&options.music)
  ambience(wanted,options.sound)
 })
}
let queued=false
export function unlock(){
 if(!window.AudioContext)return
 if(!ac){
 ac=new AudioContext()
 cues=createCues(ac)
 const params=new URLSearchParams(location.search)
 const load=createLoader(ac,params.get('audio')==='compat')
 const output=params.has('meter')?musicMeter(ac):ac.destination
 soundtrack=createSoundtrack(ac,()=>load('music',0),output)
 ambience=createAmbience(ac,id=>load('lake',id))
 document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume())
 }
 if(ac.state==='suspended'||ac.state==='interrupted')ac.resume()
 theme(wanted)
}
export function fx(k,order){
 if(options.sound)cues?.fx(k,order)
}
export function impact(hit,type,item,speed){
 if(options.sound)cues?.impact(hit,type,item,speed)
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
