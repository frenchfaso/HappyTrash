// Optional rescue audio for phones without a working synth. These are the
// very same MIDI performances, kept outside dist and the portable game.
import {mkdirSync,readFileSync,statSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {StbVorbis} from 'stb-vorbis'
import {createPlayer,sampleRate} from '../src/midi-engine.js'

const dir='tools/.runs/lan-audio'
const read=file=>new Uint8Array(readFileSync(file)).buffer
const modified=file=>statSync(file,{throwIfNoEntry:false})?.mtimeMs??0

async function prepare(){
 const bank='assets/midi/Garda.sf3'
 let play
 for(let id=0;id<6;id++){
  const song='assets/midi/'+id+'.mid',out=dir+'/'+id+'.mp3'
  if(modified(out)>Math.max(...[bank,song,'src/midi-engine.js','tools/lan-audio.js'].map(modified)))continue
  if(!play){
   if(spawnSync('ffmpeg',['-version']).status!==0)throw Error('FFmpeg unavailable')
   mkdirSync(dir,{recursive:true})
   await StbVorbis.ready
   play=createPlayer(read(bank))
  }
  const [left,right]=play(read(song))
  const stereo=new Float32Array(2*left.length)
  for(let i=0;i<left.length;i++){
   stereo[2*i]=left[i]
   stereo[2*i+1]=right[i]
  }
  const result=spawnSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(sampleRate),'-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a','112k',out],{input:stereo})
  if(result.status!==0)throw Error(result.stderr.toString())
 }
}
await prepare().catch(e=>console.warn('LAN audio fallback unavailable.',e.message))
