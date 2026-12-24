import {createPlayer,sampleRate} from './midi-engine.js'
import {StbVorbis} from 'stb-vorbis'
import soundFont from './midi/Garda.sf3?url'

const songs=import.meta.glob('./midi/*.mid',{eager:true,query:'?inline',import:'default'})
const lakes=import.meta.glob('./ambience/*.ogg',{eager:true,query:'?url',import:'default'})

async function bytes(url){
  if(!url.startsWith('data:')){
    const response=await fetch(url)
    if(!response.ok)throw Error('Audio HTTP '+response.status)
    return response.arrayBuffer()
  }
  const base64=url.slice(url.indexOf(',')+1)
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(base64).buffer
  return Uint8Array.from(atob(base64),c=>c.charCodeAt(0)).buffer
}

// Reuse the SoundFont's Vorbis decoder for ambience on every browser.
let play
self.onmessage=async({data:{job,id,kind}})=>{
  try{
    await StbVorbis.ready
    let decoded
    if(kind==='lake')decoded=StbVorbis.decode(await bytes(lakes['./ambience/'+id+'.ogg']))
    else{
      play??=createPlayer(await bytes(soundFont))
      decoded={channels:play(await bytes(songs['./midi/'+id+'.mid'])),sampleRate}
    }
    self.postMessage({job,...decoded},decoded.channels.map(c=>c.buffer))
  }catch(error){
    self.postMessage({job,error:String(error)})
  }
}
