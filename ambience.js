// The lake follows the effects toggle and plays independently of the beat.
// Only decode the current location. Ignore stale loads after a quick exit.
export function createAmbience(context, load){
  const bus=context.createGain()
  bus.gain.value=.18
  bus.connect(context.destination)
  let current, pending

  function fadeOut(duration){
    if(!current)return
    const {source,gain}=current
    const now=context.currentTime
    if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now)
    else{
      const value=gain.value
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(value,now)
    }
    gain.linearRampToValueAtTime(0,now+duration)
    source.stop(now+duration+.01)
    current=null
  }

  return async function select(id,enabled){
    if(!enabled || !id){
      pending=null
      fadeOut(enabled?.38:.035)
      return
    }
    if(current?.id===id){
      pending=null
      return
    }
    if(pending?.id===id)return
    const task={id}
    pending=task
    try{
      const buffer=await load(id)
      if(task!==pending)return
      const source=context.createBufferSource(),node=context.createGain()
      source.buffer=buffer
      source.loop=true
      source.connect(node)
      node.connect(bus)
      source.onended=()=>{source.disconnect();node.disconnect()}
      const now=context.currentTime
      node.gain.setValueAtTime(0,now)
      node.gain.linearRampToValueAtTime(1,now+.65)
      fadeOut(.65)
      source.start(now)
      current={id,source,gain:node.gain}
    }catch(error){
      if(task===pending){
        fadeOut(.38)
        console.warn('Ambience unavailable',id,error)
      }
    }finally{
      if(task===pending)pending=null
    }
  }
}
