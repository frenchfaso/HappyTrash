// Dev-only fixtures. Run with npm run bench:render, then open
// /tools/compare.html on the local Vite server. No user save data is used.
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'

const base='ca8e08d'
for(const name of ['main','branch']){
  const dir='tools/.runs/'+name
  mkdirSync(dir,{recursive:true})
  const files=name==='main'
    ?execFileSync('git',['ls-tree','--name-only',base],{encoding:'utf8'}).split('\n')
    :readdirSync('src')
  for(const file of files.filter(f=>f.endsWith('.js')&&!f.startsWith('test')&&!['benchmark.js','vite.config.js','main.js','standalone.js','lan.js','audio.js'].includes(f))){
    let src=name==='main'
      ?execFileSync('git',['show',base+':'+file],{encoding:'utf8'})
      :readFileSync('src/'+file,'utf8')
    if(file==='scene.js'){
      // Pin the animation and reflection clocks to the identical replay.
      src=src.replace('t=clock\n','t=sampleTime\n')
        .replace('scape.update(t)','scape.update(sampleTime)')
        .replace('Math.min(2,devicePixelRatio)','innerWidth < 1000 ? 2 : 1')
      src+='\nlet sampleTime=0;export function setTime(t){sampleTime=t}\nexport {renderer,scene,trash}\n'
    }
    writeFileSync(dir+'/'+file,src)
  }
}
console.log('Open /tools/compare.html on the Vite development server')
