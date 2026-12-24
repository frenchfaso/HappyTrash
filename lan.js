import {createServer} from 'node:http'
import {networkInterfaces} from 'node:os'
import {readFile} from 'node:fs/promises'

const wifi=networkInterfaces().en0?.find(ip=>ip.family==='IPv4'&&!ip.internal)
if(!wifi)throw Error('Connetti il Mac al Wi-Fi e riprova.')
const server=createServer(async(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)||req.url.split('?')[0]!=='/'){
  res.writeHead(404).end()
  return
 }
 try{
  const game=await readFile(new URL('./HappyTrash.html',import.meta.url))
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':game.length,'Cache-Control':'no-store'})
  res.end(game)
 }catch{
  res.writeHead(503).end('Esegui npm run build sul Mac.')
 }
})
server.listen(8080,wifi.address,()=>console.log('Happy Trash  http://'+wifi.address+':8080/  (Ctrl+C per fermare)'))
