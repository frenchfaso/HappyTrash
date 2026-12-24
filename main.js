import './style.css'
import {restore,available,perScene} from './progress.js'
import {lang,tr,binNames,language,switchLanguage,itemName as localizedItem,languages,preference} from './language'
import {field,unit} from './layout'
import {landscape} from './lake'
import {bin,trash,colors,beachBall} from './art'
import {advance,launch} from './simulation'
import {maxPullX,maxPullY,impactSpeed} from './physics'
import {render,showScene,menu3D,sampleFrame} from './scene'
import {options,unlock,fx,theme,impact} from './audio'
import {sparePoints,spareBonus,swapBall,canSwap,stages,deck,rating} from './rules'
import {icon,btn,stars,route,place,guideHand} from './badges'

const ui=document.querySelector('main'),world=document.querySelector('#world')
const itemName=o=>localizedItem(o,trash.indexOf(o))
const audioButtons=()=>btn('music',tr('music'),'music','round')+btn('sound',tr('sound'),'sound','round')
const homeBtn=()=>btn('home',tr('menu'),'home','round')
const playBtn=()=>btn('play',tr('play'),'play','gold')
const total=()=>best.reduce((a,b)=>a+b,0)
const maxStars=stages.length*3
const levelTitle=i=>(i+1)+' · '+place(stages[i].scene)
let g,screen,drag,last=performance.now(),fromPause=false,saved
try{saved=JSON.parse(localStorage.happyTrashV2??localStorage.happyTrashV1)}catch{}
const progress=restore(saved)
const {best,records,leaves}=progress
const canPlay=i=>available(progress,i)
const nextOpen=()=>best.indexOf(0)
for(const k of Object.keys(options))if(typeof saved?.options?.[k]==='boolean')options[k]=saved.options[k]
function save(){try{localStorage.happyTrashV2=JSON.stringify({...progress,options})}catch{}}
function audioState(){for(const k of ['music','sound']){
 const b=ui.querySelector('[data-id='+k+']')
 if(b){b.classList.toggle('off',!options[k]);b.setAttribute('aria-pressed',options[k])}
}}
const logo=`<div class="logo center" aria-label="Happy Trash"><div data-t="HAPPY">HAPPY</div><div data-t="TRASH">TRASH</div><i class="spark"></i><i class="spark small"></i><i class="sprout"></i></div>`
const portrait=matchMedia('(orientation:portrait)')
const root=document.documentElement
const fullscreen=document.fullscreenEnabled?root.requestFullscreen:
 document.webkitFullscreenEnabled?root.webkitRequestFullscreen:null
function opening(){
 screen='opening'
 landscape(0)
 showScene(false)
 const label=[tr('enter'),options.music?tr('music'):null,options.sound?tr('sound'):null,fullscreen?tr('full'):null].filter(Boolean).join(' · ')
 ui.innerHTML=`<section class="opening">${logo}<div class="center">
 <button class="gold" data-id="enter" aria-label="${label}" title="${label}">${icon('play')}</button>
 </div></section>`
}
function enter(){
 // Use the same user gesture as unlock(), before any asynchronous work.
 if(fullscreen&&!document.fullscreenElement&&!document.webkitFullscreenElement){
  try{fullscreen.call(root)?.catch(()=>{})}catch{}
 }
 home()
}
function home(){
 landscape(0);theme(0);world.removeAttribute('aria-label');screen='home';showScene(false);fromPause=false
 ui.innerHTML=`<div class="bar"><span class="place">${icon('pin')} Nago-Torbole</span><i class="spacer"></i><button data-id="language" aria-label="${tr('language')}" title="${tr('language')}">${lang.toUpperCase()}</button>${audioButtons()}</div>
 ${logo}
 <div class="bins center">${[0,1,2,3,4].map(i=>`<img alt="" style="rotate:${(i-2)*5}deg;animation-delay:-${i*.6}s" src="${bin(i)}">`).join('')}</div>
 <div class="actions center">${playBtn()}<div class="row">${btn('levels',tr('levels'),'map')}<button data-id="help" class="round" aria-label="${tr('help')}">?</button></div></div>`
 audioState()
}
function panel(key,title,body,buttons){
 screen=key
 ui.innerHTML=`<section class="veil ${key}"><div class="panel"><h1>${title}</h1>${body}<div class="row controls">${buttons}</div></div></section>`
 audioState()
}
const leaf='<i aria-hidden="true" class="leaf"></i>'
function languageMenu(){
 const choices={auto:tr('auto'),...languages}
 const buttons=Object.entries(choices).map(([code,name])=>{
 const selected=code===preference
 return `<button data-id="lang-${code}" ${code==='auto'?'':`lang="${code}"`} class="${selected?'gold':''}" aria-pressed="${selected}">${name}</button>`
 }).join('')
 panel('languages',tr('language'),`<div class="languageGrid">${buttons}</div>`,homeBtn())
}
function levels(){
 theme(0)
 panel('levels',tr('choose'),route(best,nextOpen(),canPlay),homeBtn()+`<span class="tally">${icon('star')} ${total()} / ${maxStars}</span><span class="tally">${leaf} ${leaves.filter(Boolean).length} / ${stages.length}</span>`)
}
function chapter(scene){
 const first=scene*perScene
 const cards=stages.slice(first,first+perScene).map((s,j)=>{
  const i=first+j,locked=!canPlay(i)
  return `<button data-id="l${i}" class="challenge ${i===nextOpen()?'gold':''}" ${locked?'disabled':''}
   aria-label="${levelTitle(i)} · ${tr('hits')} ${s.goal}/${s.shots} · ★ ${best[i]}/3">
   <b>${i+1}</b>${locked?icon('lock'):stars(best[i])}
   <span>${icon('target')} ${s.goal}/${s.shots}</span>${leaves[i]?leaf:''}</button>`
 }).join('')
 panel('chapter',place(scene),`<div class="challenges">${cards}</div>`,btn('levels',tr('back'),'map'))
}
const ballName=()=>tr('ball')
const ballIcon=()=>`<img class="beachBall" src="${beachBall}" alt="">`
const ballLesson=()=>tr('useBall').replace('%',sparePoints)
function help(){
 const parts=[
 [icon('sling'),tr('pull')],
 [icon('target'),tr('sort')],
 [ballIcon(),ballLesson()],
 [leaf,tr('gold')],
 [icon('star'),tr('stars')]]
 panel('help',tr('help'),`<div class="lessons">${parts.map(([pic,text])=>`<div><span>${pic}</span>${text}</div>`).join('')}</div><p class="keys">← ↑ ↓ → ${tr('aim')}　·　${tr('launch')}　·　Esc ${tr('pause')}</p>`,homeBtn()+btn('guide',tr('waste'))+playBtn())
}
function guide(){
 fromPause=screen==='pause'
 panel('guidePanel',tr('guide'),binNames().map((n,i)=>`<div class="legend" style="--bin:${colors[i][1]}"><strong>${n}</strong>${trash.filter(o=>o.id===i).map(o=>`<img alt="${itemName(o)}" title="${itemName(o)}" src="${o.url}">`).join('')}</div>`).join(''),btn(fromPause?'pause':'help',tr('back'))+(fromPause?btn('resume',tr('resume'),'play','gold'):homeBtn()))
}
const target=()=>g.hits>=g.stage.goal?'✓ '+g.hits:g.hits+'/'+g.stage.goal
function pause(){
 drag=null
 if(g.phase==='aim')g.aim=[0,0]
 panel('pause',tr('paused'),`<div class="stageName">${levelTitle(g.level)}</div>
 <div class="stats"><span>${icon('target')}${target()}</span><span>${icon('trophy')}${g.points}</span></div>
 ${g.hasBall&&!g.ballUsed?`<div class="ballLesson">${ballIcon()} ${ballLesson()}</div>`:''}
 ${records[g.level]?`<small>${tr('best')} · ${records[g.level]}</small>`:''}
 <div class="row">${audioButtons()}${btn('guide',tr('waste'))}</div>`,homeBtn()+btn('retry',tr('restart'),'retry','round')+btn('resume',tr('resume'),'play','gold'))
}
function finish(){
 const n=rating(g),win=n>0,wasComplete=nextOpen()<0
 const extra=spareBonus(g)
 g.points+=extra
 const pb=g.points>records[g.level],newLevel=win&&g.level+1<stages.length&&!canPlay(g.level+1)
 if(win){
 best[g.level]=Math.max(n,best[g.level])
 records[g.level]=Math.max(g.points,records[g.level])
 if(g.collected)leaves[g.level]=1
 save()
 }
 const final=win&&nextOpen()<0&&(!wasComplete||g.level===stages.length-1)
 fx(win?'win':'miss')
 const title=final?tr('clean'):win?tr('complete'):tr('again')
 const summary=final?tr('all')+' · '+total()+' / '+maxStars+' ★':win?(newLevel?tr('unlocked')+' · '+levelTitle(g.level+1):levelTitle(g.level)):tr('target')+' · '+g.stage.goal
 const score=pb?tr('record'):tr('best')+' · '+records[g.level]
 panel('end',title,`${win?stars(n):''}<div class="stats"><span>${icon('target')}${g.hits}/${g.items.length}</span><span>${icon('trophy')}${g.points}</span>${g.collected?leaf:''}</div>
 <div class="summary">${extra?`<span class="savedBall">${ballIcon()} +${extra}</span>`:''}${summary}</div>${win?`<small>${score}</small>`:''}`,
 homeBtn()+btn('retry',tr('retry'),'retry',win?'round':'gold')+(win?final?btn('levels',tr('levels'),'map','gold'):btn('next',tr('next'),'play','gold'):''))
}
function start(level,retry=false){
 const stage={...stages[level],blocks:[...stages[level].blocks]}
 landscape(stage.scene);theme(stage.scene+1)
 const items=retry?g.items:deck(stage,trash)
 g={stage,level,items,hasBall:stage.blocks.length>0,ball:false,ballUsed:false,index:0,hits:0,phase:'aim',time:0,t:0,aim:[0,0],points:0,streak:0,perfect:false,collected:false,loaded:0}
 showScene(true);hud(true)
}
function hud(intro=false,draw=true){
 screen='game'
 const item=g.items[g.index]
 ui.innerHTML=`<div class="bar gameBar">${btn('pause',tr('pause'),'pause','round')}
 <span class="hud" aria-label="${tr('hits')}">${icon('target')} <span id="hits">${target()}</span></span>
 ${canSwap(g)?`<button data-id="swap" class="round swap ${g.ball?'gold':''}" aria-label="${g.ball?itemName(item):ballName()}" title="${ballLesson()}" aria-pressed="${g.ball}"><img src="${g.ball?item.url:beachBall}" alt=""></button>`:''}
 <i class="spacer"></i><span class="points">${g.collected?leaf:''}<b>${g.points}</b></span>
 <span class="hud shots" aria-label="${tr('left')}">${icon('sling')} ${g.items.length-g.index}</span></div>
 ${!g.level&&!g.index&&g.phase==='aim'?guideHand:''}
 ${intro?`<div class="intro center">${levelTitle(g.level)}</div>`:''}
 <div aria-live="polite" id="msg"></div>`
 world.setAttribute('aria-label',g.ball?ballName():itemName(item))
 if(g.phase==='result')feedback()
 if(draw)render(g)
}
function swap(){
 if(screen!=='game'||drag||!canSwap(g))return
 swapBall(g);hud()
}
// A tap on the scenery is also a valid audio gesture on the start screen.
world.addEventListener('click',()=>{if(screen==='home')unlock()})
ui.onclick=e=>{
 const id=e.target.closest('button')?.dataset.id
 if(!id)return
 if(Object.hasOwn(options,id)){options[id]=!options[id];save();audioState()}
 unlock();fx('tap')
 if(id.startsWith('lang-')){switchLanguage(id.slice(5));home();return}
 const actions={enter,swap,language:languageMenu,home,levels,help,guide,pause,resume:hud,retry:()=>start(g.level,true),next:()=>start(g.level+1<stages.length?g.level+1:nextOpen()),play:()=>start(Math.max(0,nextOpen()))}
 if(actions[id])actions[id]()
 else if(/^c\d+$/.test(id)&&canPlay(+id.slice(1)*perScene))chapter(+id.slice(1))
 else if(/^l\d+$/.test(id)&&canPlay(+id.slice(1)))start(+id.slice(1))
}
function feedback(){
 const headline=g.ball?(g.cleared?tr('clear'):tr('miss')):g.correct?(g.perfect?tr('bull'):g.streak>=2?tr('streak')+' ×'+g.streak:''):g.hit>=0?binNames()[g.items[g.index].id]:g.hit===-2?tr('blocked'):tr('miss')
 document.querySelector('#msg').innerHTML=`<div class="center feedback ${g.correct||g.ball&&g.cleared?'':g.hit>=0?'bad rejected':'bad'}">${headline}${g.correct?`<strong>${g.bonus?leaf:''}+${g.earned}</strong>`:''}</div>`
}
function fire(){
 drag=null
 if(!launch(g))return
 ui.querySelector('[data-id=swap]')?.remove()
 fx('throw')
}
world.onpointerdown=e=>{
 if(screen!=='game'||g.phase!=='aim'||drag||e.button!==0)return
 unlock();fx('pull');drag={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId)
}
function aim(u,v){
 if(!g.aim[0]&&!g.aim[1]){
   ui.querySelector('.guide')?.remove()
   ui.querySelector('.intro')?.remove()
 }
 g.aim[0]=Math.max(0,Math.min(maxPullX,u))
 g.aim[1]=Math.max(0,Math.min(maxPullY,v))
}
world.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 aim((drag.x-e.clientX)/unit(),(e.clientY-drag.y)/unit())
}
world.onpointerup=e=>{if(e.pointerId===drag?.id){world.onpointermove(e);fire()}}
world.onpointercancel=world.onlostpointercapture=e=>{if(e.pointerId===drag?.id){drag=null;g.aim=[0,0]}}
addEventListener('keydown',e=>{
 if(portrait.matches)return
 if(screen==='opening'){
  if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();ui.querySelector('button').click()}
  return
 }
 if(e.key==='Escape'){
 if(screen==='game')pause()
 else if(screen==='pause')hud()
 else if(screen==='chapter')levels()
 else if(screen==='guidePanel'&&fromPause)pause()
 else home()
 return
 }
 if(screen!=='game'||g.phase!=='aim'||drag)return
 const k=e.key
 if(k.toLowerCase()==='b'&&!e.repeat)swap()
 if(k===' '){e.preventDefault();unlock();fire()}
 if(k.startsWith('Arrow')){
 e.preventDefault()
 const [u,v]=g.aim[0]?g.aim:[65,60]
 const d=e.shiftKey?1:3
 aim(u+d*((k==='ArrowLeft')-(k==='ArrowRight')),v+d*((k==='ArrowDown')-(k==='ArrowUp')))
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='game')pause()})
portrait.addEventListener('change',e=>{if(e.matches&&screen==='game')pause()})
function land(){
 const {hit,t,block}=g.path
 impact(g.ball&&hit>=0?-3:hit,block?.[5],g.ball?-1:g.items[g.index].id,impactSpeed(g.aim[0],g.aim[1],t))
 if(g.correct){
 document.querySelector('#hits').textContent=target()
 document.querySelector('.points').innerHTML=(g.collected?leaf:'')+'<b>'+g.points+'</b>'
 fx(g.perfect?'perfect':'hit')
 }
 feedback()
}
const events={land,finish,leaf:()=>fx('leaf'),ready:()=>hud(false,false)}
function tick(now){
 requestAnimationFrame(tick)
 if(document.hidden||portrait.matches){last=now;return}
 if(screen==='opening'||screen==='home'||(screen==='game'&&g.phase==='aim'&&!drag))sampleFrame(now-last)
 const dt=Math.max(0,Math.min(.1,(now-last)/1000))
 last=now
 if(screen!=='game'){
   menu3D(now/1000,screen==='opening')
   return
 }
 advance(g,dt,events)
 if(screen==='game')render(g)
}
document.querySelector('.turn').innerHTML=`${logo}
 <div class="device center" aria-hidden="true">
 <div class="phone"></div><img src="${bin(2)}" alt="">
 <svg viewBox="0 0 200 200"><path d="M118 15Q175 23 182 74L194 69L178 100L150 77L164 76Q158 38 118 29Z" stroke="#102e50" stroke-width="5" stroke-linejoin="round" fill="#ffce19"/></svg>
 </div><strong class="center"></strong>
 <div class="parade center" aria-hidden="true">${[0,1,2,3,4].map(i=>`<img alt="" style="rotate:${(i-2)*5}deg" src="${bin(i)}">`).join('')}</div>`
language()
window.addEventListener('resize',()=>{landscape();if(screen==='pause')render(g)})
opening();requestAnimationFrame(tick)
