import {createServer} from 'node:http'
import {networkInterfaces} from 'node:os'
import {readFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'

const wifi=networkInterfaces().en0?.find(ip=>ip.family==='IPv4'&&!ip.internal)
if(!wifi)throw Error('Connect your Mac to Wi-Fi and try again.')
const types={png:'image/png',webmanifest:'application/manifest+json',js:'text/javascript',css:'text/css',woff2:'font/woff2',ogg:'audio/ogg',sf3:'application/octet-stream'}
const cache=new Map()

// Serve the built assets only. Keep the same URL and saved progress when
// running from a fresh checkout with just the self-contained HTML.
const server=createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 const clip=/^\/compat\/(music|lake)\/([0-5])\.mp3$/.exec(path)
 const pwa=/^\/(?:icon-(?:180|192|512)\.png|manifest\.webmanifest|sw\.js)$/.test(path)
 const asset=/^\/assets\/[\w-]+\.(js|css|woff2|ogg|sf3)$/.exec(path)
 if(!['GET','HEAD'].includes(req.method)||(!asset && !pwa && !clip && path!=='/')){
  res.writeHead(404).end()
  return
 }
 try{
  if(pwa){
   const data=await readFile(new URL('../dist'+path,import.meta.url))
   res.writeHead(200,{'Content-Type':types[path.split('.').at(-1)],'Cache-Control':'no-cache'})
   res.end(data)
   return
  }
  if(clip){
   if(clip[1]==='music'&&clip[2]!=='0'){res.writeHead(404).end();return}
  const dir=clip[1]==='music'?'tools/.runs/lan-audio':'assets/ambience'
   const data=await readFile(new URL('../'+dir+'/'+clip[2]+'.mp3',import.meta.url))
   res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':data.length,'Cache-Control':'private, max-age=3600'})
   res.end(data)
   return
  }
  const headers={'Content-Type':asset?types[asset[1]]:'text/html; charset=utf-8',
   'Cache-Control':asset?'public, max-age=31536000, immutable':'no-store'}
  let data
  if(asset){
   data=await readFile(new URL('../dist'+path,import.meta.url))
   if(['js','css','sf3'].includes(asset[1])){
    headers.Vary='Accept-Encoding'
    if(/\bgzip\b/.test(req.headers['accept-encoding']||'')){
     if(!cache.has(path)){
      if(cache.size>=12)cache.clear()
      cache.set(path,gzipSync(data,{level:9}))
     }
     data=cache.get(path)
     headers['Content-Encoding']='gzip'
    }
   }
  }else{
   data=await readFile(new URL('../dist/index.html',import.meta.url))
    .catch(()=>readFile(new URL('../HappyTrash.html',import.meta.url)))
  }
  res.writeHead(200,{...headers,'Content-Length':data.length})
  res.end(data)
 }catch{
  if(asset||pwa||clip)res.writeHead(404).end()
  else res.writeHead(503).end('Run npm run build on your Mac.')
 }
})
server.listen(8080,wifi.address,()=>console.log('Happy Trash  http://'+wifi.address+':8080/  (Ctrl+C to stop)'))
