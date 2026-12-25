// Optional local MP3 backups for phones without a working audio worker.
// Keep one source per track in Git and never ship the backups with the game.
import {mkdirSync,readFileSync,statSync,renameSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {StbVorbis} from 'stb-vorbis'
import {createPlayer,sampleRate} from '../src/midi-engine.js'
import {chapters} from '../src/rules.js'

const dir='tools/.runs/lan-audio'
const read=file=>new Uint8Array(readFileSync(file)).buffer
const modified=file=>statSync(file,{throwIfNoEntry:false})?.mtimeMs??0
const stale=(out,...sources)=>modified(out)<=Math.max(...sources.map(modified),modified('tools/lan-audio.js'))

function encode(out,args,input){
 const temp=out+'.tmp.mp3'
 const result=spawnSync('ffmpeg',['-loglevel','error','-y',...args,'-map_metadata','-1','-c:a','libmp3lame','-b:a','112k',temp],{input})
 if(result.error)throw result.error
 if(result.status!==0)throw Error(result.stderr.toString())
 renameSync(temp,out)
}

async function prepare(){
 mkdirSync(dir,{recursive:true})
 for(const i of chapters.keys()){
  const source='assets/ambience/'+(i+1)+'.ogg',out=dir+'/lake-'+(i+1)+'.mp3'
  if(stale(out,source))encode(out,['-i',source])
 }
 const bank='assets/midi/Garda.sf3',song='assets/midi/0.mid',out=dir+'/music-0.mp3'
 if(!stale(out,bank,song,'src/midi-engine.js'))return
 await StbVorbis.ready
 const [left,right]=createPlayer(read(bank))(read(song))
 const stereo=new Float32Array(2*left.length)
 for(let i=0;i<left.length;i++){
  stereo[2*i]=left[i]
  stereo[2*i+1]=right[i]
 }
 encode(out,['-f','f32le','-ar',String(sampleRate),'-ac','2','-i','pipe:0'],stereo)
}
await prepare().catch(e=>console.warn('LAN audio fallback unavailable.',e.message))
