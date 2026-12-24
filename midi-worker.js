import {createPlayer,sampleRate} from './midi-engine.js'
import soundFont from './midi/Garda.sf2?inline'

const songs=import.meta.glob('./midi/*.mid',{eager:true,query:'?inline',import:'default'})
function bytes(url){
  const base64=url.slice(url.indexOf(',')+1)
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(base64).buffer
  return Uint8Array.from(atob(base64),c=>c.charCodeAt(0)).buffer
}

let play
self.onmessage=({data:id})=>{
  try{
    play??=createPlayer(bytes(soundFont))
    const channels=play(bytes(songs['./midi/'+id+'.mid']))
    self.postMessage({id,channels,sampleRate},channels.map(c=>c.buffer))
  }catch(error){
    self.postMessage({id,error:String(error)})
  }
}
