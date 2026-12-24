// The first install claims this page too. Only a replacement needs a reload.
export function watchUpdates(atMenu){
 const service=navigator.serviceWorker
 if(!window.isSecureContext||!service)return
 let registration,controller=service.controller,changed=false,reloading=false

 function apply(){
  if(!atMenu()||document.hidden||reloading)return
  if(changed){
   reloading=true
   location.reload()
  }else if(controller&&registration?.waiting){
   registration.waiting.postMessage({type:'ACTIVATE_IF_ALONE'})
  }
 }
 service.addEventListener('controllerchange',()=>{
  if(controller&&controller!==service.controller)changed=true
  controller=service.controller
  apply()
 })
 function check(){
  if(document.hidden||!registration)return
  apply()
  if(!reloading&&navigator.onLine&&!registration.installing&&!registration.waiting){
   // A captive portal or a dropped connection must not block offline play.
   registration.update().catch(()=>{})
  }
 }
 function watchInstall(){
  const worker=registration.installing
  worker?.addEventListener('statechange',()=>{
   if(worker.state==='installed')apply()
  })
 }
 service.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  registration=reg
  reg.addEventListener('updatefound',watchInstall)
  watchInstall()
  check()
  document.addEventListener('visibilitychange',check)
  window.addEventListener('online',check)
  window.addEventListener('focus',apply)
  window.addEventListener('pageshow',e=>{if(e.persisted)check()})
  setInterval(check,30*60*1000)
 }).catch(error=>console.warn('Happy Trash offline',error))
 return apply
}
