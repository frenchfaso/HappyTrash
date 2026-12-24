import {createPlayer,sampleRate} from './midi-engine.js'
import {StbVorbis} from 'stb-vorbis'
import soundFont from '../assets/midi/Garda.sf3?url'

const songs=import.meta.glob('./*.mid',{base:'../assets/midi',eager:true,query:'?inline',import:'default'})
const lakes=import.meta.glob('./*.ogg',{base:'../assets/ambience',eager:true,query:'?url',import:'default'})

async function bytes(url){
  if(!url.startsWith('data:')){
    const response=await fetch(url)
    if(!response.ok)throw Error('Audio HTTP '+response.status)
    return response.arrayBuffer()
  }
  const base64=url.slice(url.indexOf(',')+1)
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(base64).buffer
  const raw=atob(base64),data=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
  return data.buffer
}

// Reuse the SoundFont's Vorbis decoder for ambience on every browser.
let play
self.onmessage=async({data:{job,id,kind}})=>{
  try{
    await StbVorbis.ready
    let decoded
    if(kind==='lake')decoded=StbVorbis.decode(await bytes(lakes['./'+id+'.ogg']))
    else{
      play??=createPlayer(await bytes(soundFont))
      decoded={channels:play(await bytes(songs['./'+id+'.mid'])),sampleRate}
    }
    // A decoder may return silence instead of throwing on a bad bank.
    if(!decoded.channels[0].some(value=>Math.abs(value)>.001))throw Error('Silent audio buffer')
    self.postMessage({job,...decoded},decoded.channels.map(c=>c.buffer))
  }catch(error){
    self.postMessage({job,error:String(error)})
  }
}
