import MidiWorker from './midi-worker.js?worker&inline'

// Measured gains for the six transcriptions, targeting -18.5 LUFS before
// the game's music bus. Leave headroom for the lake and impact sounds.
const levels=[1.84,2.37,2.14,1.76,1.97,2.00]
const beat=60/112

export function createSoundtrack(context){
  const bus=context.createGain()
  bus.connect(context.destination)
  let worker,active,pending,wanted,enabled
  // Coalesce rapid screen changes. Only one track is ever in flight.
  function request(){
    if(!enabled || pending!==undefined || active?.id===wanted)return
    if(!worker){
      worker=new MidiWorker()
      worker.onmessage=receive
      worker.onerror=event=>{
        console.warn('MIDI worker failed',event.message)
        worker.terminate()
        worker=undefined
        pending=undefined
      }
    }
    pending=wanted
    worker.postMessage(wanted)
  }

  function receive({data:{id,channels,sampleRate,error}}){
    pending=undefined
    if(id!==wanted || !enabled){request();return}
    if(error){console.warn('Music unavailable',id,error);return}
    const buffer=context.createBuffer(2,channels[0].length,sampleRate)
    channels.forEach((data,ch)=>buffer.copyToChannel(data,ch))
    const source=context.createBufferSource(),node=context.createGain()
    source.buffer=buffer
    source.loop=true
    source.connect(node)
    node.connect(bus)
    source.onended=()=>{source.disconnect();node.disconnect()}
    const now=context.currentTime+.012
    let start=now
    if(active){
      const old=active
      start=old.start+Math.ceil((now-old.start)/beat)*beat
      if(old.gain.cancelAndHoldAtTime)old.gain.cancelAndHoldAtTime(start)
      else{
        old.gain.cancelScheduledValues(start)
        old.gain.setValueAtTime(start<=old.start?0:levels[old.id],start)
      }
      old.gain.linearRampToValueAtTime(0,start+beat*.55)
      old.source.stop(start+beat*.6)
    }
    node.gain.setValueAtTime(0,start)
    node.gain.linearRampToValueAtTime(levels[id],start+(active?beat*.48:.04))
    source.start(start)
    active={id,source,gain:node.gain,start}
  }

  return (id,on)=>{
    if(enabled!==on)bus.gain.setTargetAtTime(on?.43:0,context.currentTime,.018)
    enabled=on
    wanted=id
    request()
  }
}
