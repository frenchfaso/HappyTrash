import './style.css'
import {celebrate} from './confetti'
import {watchUpdates} from './updates'
import {postcard} from './postcards'
import {restore,available,perScene,recordResult,maxStars,nextOpen as firstMissing} from './progress.js'
import {lang,tr,binNames,language,switchLanguage,itemName as localizedItem,languages,preference,place} from './language'
import {unit} from './layout'
import {landscape} from './lake'
import {bin,trash,colors,beachBall,gelatoIcon} from './art'
import {advance,launch} from './simulation'
import {beginDrag,updateDrag,clampAim} from './aim'
import {impactSpeed} from './physics'
import {disturbGull,render,showScene,menu3D,sampleFrame} from './scene'
import {options,unlock,fx,theme,impact} from './audio'
import {coneCount,gelatoPoints,sparePoints,spareBonus,canReachGoal,swapBall,canSwap,stages,deck,rating} from './rules'
import {icon,btn,stars,route,guideHand} from './badges'

const ui=document.querySelector('main'),world=document.querySelector('#world')
const itemName=o=>localizedItem(o,trash.indexOf(o))
const audioButtons=()=>btn('music',tr('music'),'music','round')+btn('sound',tr('sound'),'sound','round')
const mapBtn=()=>btn('levels',tr('levels'),'map','round')
const homeBtn=()=>btn('home',tr('menu'),'home','round')
const playBtn=()=>btn('play',tr('play'),'play','gold')
const total=()=>best.reduce((a,b)=>a+b,0)
const levelTitle=i=>(i+1)+' · '+place(stages[i].scene)
let g,screen,drag,lastPanelFrame=0,last=performance.now(),fromPause=false,saved
try{saved=JSON.parse(localStorage.happyTrashV2??localStorage.happyTrashV1)}catch{}
const progress=restore(saved)
const {best,records,leaves:cones}=progress
const canPlay=i=>available(progress,i)
const nextOpen=()=>firstMissing(progress)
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
const exitFullscreen=document.exitFullscreen||document.webkitExitFullscreen
const isFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
function toggleFullscreen(){
 const exit=isFullscreen()
 try{(exit?exitFullscreen:fullscreen)?.call(exit?document:root)?.catch(()=>{})}catch{}
}
function syncFullscreen(){
 const button=ui.querySelector('[data-id="fullscreen"]')
 if(!button)return
 const action=isFullscreen()?'exitFull':'full'
 button.innerHTML=icon(action)
 button.title=tr(action)
 button.setAttribute('aria-label',button.title)
}
document.addEventListener('fullscreenchange',syncFullscreen)
document.addEventListener('webkitfullscreenchange',syncFullscreen)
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
 if(fullscreen&&!isFullscreen())toggleFullscreen()
 home()
}
function home(){
 screen='home'
 applyUpdate?.()
 landscape(0);theme(0);world.removeAttribute('aria-label');showScene(false);fromPause=false
 ui.innerHTML=`<div class="bar"><span class="place">${icon('pin')} Nago-Torbole</span><i class="spacer"></i><button data-id="language" aria-label="${tr('language')}" title="${tr('language')}">${lang.toUpperCase()}</button>${audioButtons()}</div>
 ${logo}
 <small class="version">${ui.dataset.version}</small>
 <div class="bins center">${[0,1,2,3,4].map(i=>`<img alt="" style="rotate:${(i-2)*5}deg;animation-delay:-${i*.6}s" src="${bin(i)}">`).join('')}</div>
 <div class="actions center">${playBtn()}<div class="row">${btn('levels',tr('levels'),'map')}<button data-id="help" class="round" aria-label="${tr('help')}">?</button></div></div>`
 audioState()
}
function panel(key,title,body,buttons){
 screen=key
 theme(0)
 ui.innerHTML=`<section class="veil ${key}"><div class="panel"><h1>${title}</h1>${body}<div class="row controls">${buttons}</div></div></section>`
 audioState()
}
const gelato=`<img class="gelato" alt="" src="${gelatoIcon}">`
function languageMenu(){
 const choices={auto:tr('auto'),...languages}
 const buttons=Object.entries(choices).map(([code,name])=>{
 const selected=code===preference
 return `<button data-id="lang-${code}" ${code==='auto'?'':`lang="${code}"`} class="${selected?'gold':''}" aria-pressed="${selected}">${name}</button>`
 }).join('')
 panel('languages',tr('language'),`<div class="languageGrid">${buttons}</div>`,homeBtn())
}
const coneRow=n=>n?'<i class="coneRow">'+gelato.repeat(n)+'</i>':''
const tallies=()=>`<span class="tally">${icon('star')} ${total()} / ${maxStars}</span><span class="tally">${gelato} ${cones.reduce((sum,n)=>sum+n,0)} / ${stages.length*3}</span>`
function levels(){
 if(screen==='pause'||screen==='end'){
  world.removeAttribute('aria-label')
  landscape(0)
  showScene(false)
  fromPause=false
 }
 panel('levels',tr('choose'),route(best,nextOpen(),canPlay),homeBtn()+tallies())
}
function chapter(scene){
 const first=scene*perScene
 const cards=stages.slice(first,first+perScene).map((s,j)=>{
  const i=first+j,locked=!canPlay(i)
  return `<button data-id="l${i}" class="challenge ${i===nextOpen()?'gold':''}" ${locked?'disabled':''}
   aria-label="${levelTitle(i)} · ${tr('hits')} ${s.goal}/${s.shots} · ★ ${best[i]}/3">
   <b>${i+1}</b>${postcard(s)}${locked?icon('lock'):stars(best[i])}
   <span>${icon('target')} ${s.goal}/${s.shots}</span>${coneRow(cones[i])}</button>`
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
 [gelato,tr('gelato').replace('%',gelatoPoints.slice(1).join(' / '))],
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
 <div class="row">${audioButtons()}${btn('guide',tr('waste'))}</div>`,homeBtn()+mapBtn()+btn('retry',tr('restart'),'retry','round')+btn('resume',tr('resume'),'play','gold'))
}
function finish(){
 const n=rating(g),win=n>0
 const extra=spareBonus(g)
 g.points+=extra
 const {pb,newLevel,final,nextLevel}=recordResult(progress,g.level,n,g.points,coneCount(g.collected))
 g.nextLevel=nextLevel
 if(win)save()
 fx(win?'win':'miss')
 const title=final?tr('clean'):win?tr('complete'):tr('again')
 let summary=tr('target')+' · '+g.stage.goal
 if(final)summary=`${tr('all')}<div class="totals">${tallies()}</div>`
 else if(newLevel)summary=tr('unlocked')+' · '+levelTitle(g.level+1)
 else if(win)summary=levelTitle(g.level)
 const score=pb?tr('record'):tr('best')+' · '+records[g.level]
 panel('end',title,`${win?stars(n):''}<div class="stats"><span>${icon('target')}${g.hits}/${g.items.length}</span><span>${icon('trophy')}${g.points}</span>${coneRow(coneCount(g.collected))}</div>
 <div class="summary">${extra?`<span class="savedBall">${ballIcon()} +${extra}</span>`:''}${summary}</div>${win?`<small>${score}</small>`:''}`,
 homeBtn()+(final?'':mapBtn())+btn('retry',tr('retry'),'retry',win?'round':'gold')+(win?final?btn('levels',tr('levels'),'map','gold'):btn('next',tr('next'),'play','gold'):''))
 if(win&&(n===3||final||(newLevel&&(g.level+1)%perScene===0))){
  celebrate(ui)
 }
}
function start(level,retry=false){
 const stage={...stages[level],blocks:[...stages[level].blocks]}
 landscape(stage.scene)
 const introduce=!best[level]&&stage.xs.length>(stages[level-1]?.xs.length??0)
 const items=retry?g.items:deck(stage,trash,introduce)
 g={stage,level,items,hasBall:stage.blocks.length>0,ball:false,ballUsed:false,index:0,hits:0,phase:'aim',time:0,t:0,aim:[0,0],points:0,streak:0,perfect:false,collected:0,loaded:0}
 showScene(true);hud(true)
}
function hud(intro=false,draw=true){
 screen='game'
 theme(g.stage.scene+1)
 const item=g.items[g.index]
 ui.innerHTML=`<div class="bar gameBar">${btn('pause',tr('pause'),'pause','round')}
 <span class="hud target ${g.hits>=g.stage.goal?'met':!canReachGoal(g)?'short':''}" aria-label="${tr('hits')}">${icon('target')} <span id="hits">${target()}</span></span>
 ${canSwap(g)?`<button data-id="swap" class="round swap ${g.ball?'gold':''}" aria-label="${g.ball?itemName(item):ballName()}" title="${ballLesson()}" aria-pressed="${g.ball}"><img src="${g.ball?item.url:beachBall}" alt=""></button>`:''}
 ${g.phase==='aim'&&!canReachGoal(g)?btn('retry',tr('retry'),'retry','round'):''}
 <i class="spacer"></i><span class="points">${coneRow(coneCount(g.collected))}<b>${g.points}</b></span>
 <span class="hud shots" aria-label="${tr('left')}">${icon('sling')} ${g.items.length-g.index}</span>
 ${fullscreen&&exitFullscreen?'<button class="round" data-id="fullscreen"></button>':''}</div>
 ${!g.level&&!g.index&&g.phase==='aim'?guideHand:''}
 ${intro?`<div class="intro center">${levelTitle(g.level)}</div>`:''}
 <div aria-live="polite" id="msg"></div>`
 syncFullscreen()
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
 if(!id||(drag&&id!=='pause'))return
 if(Object.hasOwn(options,id)){options[id]=!options[id];save();audioState()}
 unlock();fx('tap')
 if(id.startsWith('lang-')){switchLanguage(id.slice(5));home();return}
 const actions={enter,fullscreen:toggleFullscreen,swap,language:languageMenu,home,levels,help,guide,pause,resume:hud,retry:()=>start(g.level,true),next:()=>start(g.nextLevel),play:()=>start(Math.max(0,nextOpen()))}
 if(actions[id])actions[id]()
 else if(/^c\d+$/.test(id)&&canPlay(+id.slice(1)*perScene))chapter(+id.slice(1))
 else if(/^l\d+$/.test(id)&&canPlay(+id.slice(1)))start(+id.slice(1))
}
function feedback(){
 let headline=tr('miss')
 if(g.ball)headline=g.cleared?tr('clear'):tr('miss')
 else if(g.correct){
  headline=g.perfect?tr('bull'):''
  if(g.streak>=2)headline+=`<span class="combo">${tr('streak')} ×${g.streak}</span>`
 }else if(g.hit>=0)headline=binNames()[g.items[g.index].id]
 else if(g.hit===-2)headline=tr('blocked')
 const bonus=gelatoPoints[g.bonus]
 const cones=bonus?`<span class="scoop${g.bonus>1?' multi':''}">${coneRow(g.bonus)}+${bonus}</span>`:''
 const score=g.correct?`<strong>+${g.earned-bonus}${cones}</strong>`:''
 const style=g.correct||g.ball&&g.cleared?'':g.hit>=0?'bad rejected':'bad'
 document.querySelector('#msg').innerHTML=`<div class="center feedback ${style}">${headline}${score}</div>`
}
function fire(){
 drag=null
 if(!launch(g)){
  if(!g.level&&!g.index&&!ui.querySelector('.guide'))ui.insertAdjacentHTML('beforeend',guideHand)
  return
 }
 ui.querySelector('[data-id=swap]')?.remove()
 ui.querySelector('[data-id=retry]')?.remove()
 fx('throw')
}
world.onpointerdown=e=>{
 if(screen!=='game'||drag||e.button!==0)return
 if(disturbGull(g,e))return
 if(g.phase!=='aim')return
 unlock();fx('pull');drag=beginDrag(e,unit(),innerHeight);world.setPointerCapture(e.pointerId)
}
function aim(u,v){
 if(!g.aim[0]&&!g.aim[1]){
   ui.querySelector('.guide')?.remove()
   ui.querySelector('.intro')?.remove()
 }
 clampAim(g.aim,u,v)
}
world.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const pull=updateDrag(drag,e,e.type==='pointerup')
 if(pull)aim(...pull)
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
 if(e.repeat)return
 if(screen==='game')pause()
 else if(screen==='pause')hud()
 else if(screen==='chapter')levels()
 else if(screen==='guidePanel'&&fromPause)pause()
 else home()
 return
 }
 if(screen!=='game'||g.phase!=='aim'||drag||(e.key===' '&&e.target.closest?.('button')))return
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
 const hits=ui.querySelector('#hits')
 hits.textContent=target()
 if(g.hits>=g.stage.goal)hits.parentElement.classList.add('met')
 if(g.hits===g.stage.goal)hits.parentElement.classList.add('pop')
 document.querySelector('.points').innerHTML=coneRow(coneCount(g.collected))+'<b>'+g.points+'</b>'
 fx(g.perfect?'perfect':'hit')
 }
 feedback()
}
const events={land,finish,gelato:(_,order)=>fx('gelato',order),spit:()=>fx('spit'),ready:()=>hud(false,false)}
function tick(now){
 requestAnimationFrame(tick)
 if(document.hidden||portrait.matches){last=now;return}
 if(screen==='opening'||screen==='home'||(screen==='game'&&g.phase==='aim'&&!drag))sampleFrame(now-last)
 const dt=Math.max(0,Math.min(.1,(now-last)/1000))
 last=now
 if(screen!=='game'){
   // Blurred menu scenery doesn't need to render at the gameplay rate.
   if(screen!=='opening'&&screen!=='home'&&now-lastPanelFrame<1000/24)return
   lastPanelFrame=now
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
window.addEventListener('resize',()=>{
 landscape()
 // Resizing clears the WebGL framebuffer, even behind a frozen panel.
 if(!portrait.matches&&(screen==='pause'||screen==='end'||(screen==='guidePanel'&&fromPause)))render(g)
})
const applyUpdate=import.meta.env.PROD&&import.meta.env.MODE!=='offline'
 ?watchUpdates(()=>screen==='opening'||screen==='home')
 :null
opening();requestAnimationFrame(tick)
