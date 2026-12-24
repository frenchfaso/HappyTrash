import AudioWorker from '#audio-worker'

// One worker, created only when the first audible track is requested.
export function createLoader(context,compat=false){
  let worker,serial=0
  const jobs=new Map()
  const failed=new Set()
  function stop(reason){
    worker?.terminate()
    worker=undefined
    for(const task of jobs.values()){
      clearTimeout(task.timer)
      task.reject(Error(reason))
    }
    jobs.clear()
  }

  function render(kind,id){
    return new Promise((resolve,reject)=>{
      if(!worker){
        worker=new AudioWorker()
        worker.onmessage=({data:{job,channels,sampleRate,error}})=>{
          const task=jobs.get(job)
          if(!task)return
          clearTimeout(task.timer)
          jobs.delete(job)
          if(error){task.reject(Error(error));return}
          try{
            const buffer=context.createBuffer(channels.length,channels[0].length,sampleRate)
            channels.forEach((data,ch)=>buffer.copyToChannel(data,ch))
            task.resolve(buffer)
          }catch(e){task.reject(e)}
        }
        worker.onerror=event=>stop(event.message||'Audio worker error')
        worker.onmessageerror=()=>stop('Invalid audio message')
      }
      const job=++serial
      worker.postMessage({job,id,kind})
      const timer=setTimeout(()=>stop('Audio worker timeout'),import.meta.env.MODE==='offline'?15000:5000)
      jobs.set(job,{resolve,reject,timer})
    })
  }
  return async(kind,id)=>{
    if(import.meta.env.MODE==='offline')return render(kind,id)
    if(!compat&&!failed.has(kind)){
      try{return await render(kind,id)}
      catch(error){
        console.warn('Using compatibility audio',kind,error)
        failed.add(kind)
      }
    }
    // Only the LAN server offers pre-rendered tracks. If unavailable,
    // permit a fresh synth attempt on the next interaction.
    try{
      const response=await fetch('./compat/'+kind+'/'+id+'.mp3')
      if(!response.ok)throw Error('Compatibility audio HTTP '+response.status)
      return await context.decodeAudioData(await response.arrayBuffer())
    }catch(error){
      failed.delete(kind)
      throw error
    }
  }
}
