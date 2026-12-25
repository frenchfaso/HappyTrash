// Render once and resume the menu loop where it left off. No source runs
// during play, even if the worker finishes after the first level starts.
export function createSoundtrack(context,load,output=context.destination){
 const volume=2.02*.43,fade=.055
 let buffer,pending,active,enabled,offset=0
 function start(){
  const source=context.createBufferSource(),node=context.createGain()
  const now=context.currentTime
  source.buffer=buffer
  source.loop=true
  source.connect(node)
  node.connect(output)
  node.gain.setValueAtTime(0,now)
  node.gain.linearRampToValueAtTime(volume,now+fade)
  source.onended=()=>{source.disconnect();node.disconnect()}
  source.start(now,offset)
  active={source,node,started:now}
 }
 return async on=>{
  enabled=on
  if(!on){
   if(!active)return
   const {source,node,started}=active
   const now=context.currentTime,elapsed=now-started
   offset=(offset+elapsed)%buffer.duration
   node.gain.cancelScheduledValues(now)
   node.gain.setValueAtTime(volume*Math.min(1,elapsed/fade),now)
   node.gain.linearRampToValueAtTime(0,now+fade)
   source.stop(now+fade)
   active=null
   return
  }
  if(active||pending)return
  if(!buffer){
   pending=true
   try{buffer=await load()}
   catch(error){console.warn('Music unavailable',error);return}
   finally{pending=false}
  }
  if(enabled)start()
 }
}
