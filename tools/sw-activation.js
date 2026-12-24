// A waiting worker cannot see the previous version's tabs unless we include
// uncontrolled clients. Never evict another game's lazy-loaded audio assets.
self.addEventListener('message',event=>{
 if(event.data?.type!=='ACTIVATE_IF_ALONE'||!event.source)return
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  const playingElsewhere=windows.some(client=>
   client.id!==event.source.id&&client.url.startsWith(self.registration.scope))
  if(!playingElsewhere)await self.skipWaiting()
 })())
})
