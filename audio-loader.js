import AudioWorker from '#audio-worker'

// One worker, created only when the first audible track is requested.
export function createLoader(context){
  let worker,serial=0
  const jobs=new Map()
  return (kind,id)=>new Promise((resolve,reject)=>{
    if(!worker){
      worker=new AudioWorker()
      worker.onmessage=({data:{job,channels,sampleRate,error}})=>{
        const task=jobs.get(job)
        jobs.delete(job)
        if(error){task.reject(Error(error));return}
        try{
          const buffer=context.createBuffer(channels.length,channels[0].length,sampleRate)
          channels.forEach((data,ch)=>buffer.copyToChannel(data,ch))
          task.resolve(buffer)
        }catch(e){task.reject(e)}
      }
      worker.onerror=event=>{
        worker.terminate()
        worker=undefined
        for(const task of jobs.values())task.reject(Error(event.message))
        jobs.clear()
      }
    }
    const job=++serial
    worker.postMessage({job,id,kind})
    jobs.set(job,{resolve,reject})
  })
}
