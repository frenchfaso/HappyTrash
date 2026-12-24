// Measured gains for the six transcriptions, targeting -18.5 LUFS before
// the game's music bus. Leave headroom for the lake and impact sounds.
const levels=[1.84,2.37,2.14,1.76,1.97,2.00]
const beat=60/112, duration=2*beat, steps=32

// All envelopes share a beat grid. A second change can interrupt the first
// at its midpoint, so retain every voice's level there, even on Safari.
function fade(voice,start,from,to){
  const gain=voice.gain
  gain.cancelScheduledValues(start+.0001)
  gain.setValueAtTime(from,start)
  for(let i=1;i<=steps;i++){
    const angle=Math.PI*i/(2*steps)
    const value=i===steps?to:from*Math.cos(angle)+to*Math.sin(angle)
    gain.linearRampToValueAtTime(value,start+duration*i/steps)
  }
  voice.levelAt=time=>{
    const t=Math.max(0,(time-start)/duration)
    if(t>=1-1e-8)return to
    return from*Math.cos(t*Math.PI/2)+to*Math.sin(t*Math.PI/2)
  }
}

export function createSoundtrack(context,load,output=context.destination){
  let bus
  const voices=new Set()
  let active,pending,wanted,enabled,epoch
  // Coalesce rapid screen changes. Only one track is ever in flight.
  async function request(){
    if(!enabled || pending!==undefined || active?.id===wanted)return
    const id=pending=wanted
    try{
      const buffer=await load(id)
      if(enabled && id===wanted)transition(id,buffer)
    }catch(error){
      console.warn('Music unavailable',id,error)
    }finally{
      pending=undefined
      if(id!==wanted)request()
    }
  }

  function transition(id,buffer){
    const source=context.createBufferSource(),node=context.createGain()
    source.buffer=buffer
    source.loop=true
    source.connect(node)
    node.connect(bus)
    const voice={id,source,gain:node.gain}
    source.onended=()=>{voices.delete(voice);source.disconnect();node.disconnect()}
    const now=context.currentTime+.02
    if(!active)epoch=now
    const start=epoch+Math.ceil((now-epoch)/beat)*beat
    for(const old of voices){
      const value=old.levelAt(start)
      fade(old,start,value,0)
      old.source.stop(start+(value?duration:0))
      if(!value)voices.delete(old)
    }
    if(active)fade(voice,start,0,levels[id])
    else{
      node.gain.setValueAtTime(0,start)
      node.gain.linearRampToValueAtTime(levels[id],start+.06)
      voice.levelAt=t=>t<=start?0:levels[id]
    }
    source.start(start)
    voices.add(voice)
    active=voice
  }

  return (id,on)=>{
    if(enabled!==on){
      const now=context.currentTime
      if(on){
        // The track already fades in. Don't ramp a silent, disconnected
        // graph while the worker is still preparing its first buffer.
        bus=context.createGain()
        bus.gain.value=.43
        bus.connect(output)
      }else if(bus){
        bus.gain.setTargetAtTime(0,now,.018)
        for(const voice of voices)voice.source.stop(now+.12)
        voices.clear()
        active=undefined
        bus=undefined
      }
      enabled=on
    }
    wanted=id
    request()
  }
}
