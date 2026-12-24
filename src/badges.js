import {perScene} from './progress'
import {place} from './language'
export {place}
const paths={
 play:'M5 4Q5 1 8 3L21 11Q23 12 21 14L8 22Q5 23 5 20Z',
 pin:'M12 23C10 20 3 14 3 9A9 9 0 1 1 21 9Q21 14 12 23M12 5A4 4 0 1 0 12 13A4 4 0 1 0 12 5',
 music:'M8 3L22 1V16A4 4 0 1 1 19 12V6L11 7V18A4 4 0 1 1 8 14Z',
 sound:'M2 9H6L12 3V21L6 15H2ZM15 7Q21 12 15 17V14Q17 12 15 10ZM17 4L19 2Q29 12 19 22L17 20Q25 12 17 4',
 map:'M1 5L8 2V19L1 22ZM10 2L15 5V22L10 19ZM17 5L23 2V19L17 22Z',
 full:'M3 3H10V6H6V10H3ZM14 3H21V10H18V6H14ZM3 14H6V18H10V21H3ZM18 14H21V21H14V18H18Z',
 exitFull:'M7 3H10V10H3V7H7ZM14 3H17V7H21V10H14ZM3 14H10V21H7V17H3ZM14 14H21V17H17V21H14Z',
 pause:'M4 3H10V21H4ZM14 3H20V21H14Z',
 home:'M1 11L12 1L23 11L21 13L20 12V22H14V15H10V22H4V12L3 13Z',
 close:'M3 6L6 3L12 9L18 3L21 6L15 12L21 18L18 21L12 15L6 21L3 18L9 12Z',
 retry:'M5 5A10 10 0 1 1 2 15L6 14A6.2 6.2 0 1 0 8 8L12 12H2V2Z',
 target:'M12 1A11 11 0 1 1 12 23A11 11 0 1 1 12 1M12 4A8 8 0 1 0 12 20A8 8 0 1 0 12 4M12 6A6 6 0 1 1 12 18A6 6 0 1 1 12 6M12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9',
 lock:'M5 10H6V7A6 6 0 1 1 18 7V10H20V22H4V10ZM9 10H15V7A3 3 0 1 0 9 7ZM11 14H13V18H11Z',
 sling:'M3 2L7 1Q7 9 12 11Q17 9 17 1L21 2Q21 11 14 15V23H10V15Q3 11 3 2M8 4H16V6H8Z',
 tick:'M1 13L4 10L10 15L20 3L24 6L11 21H9Z',
 trophy:'M5 2H19V5H23V8Q23 14 16 15L14 17V19H19V22H5V19H10V17L8 15Q1 14 1 8V5H5ZM5 8H4Q4 11 7 12ZM19 8H20Q20 11 17 12Z',
 star:'M11 1Q12 -1 13 1L16 7L22 8Q25 8 23 11L18 16L19 22Q19 24 17 23L12 20L6 23Q4 24 4 21L5 16L1 11Q-1 8 2 8L8 7Z'
}
export const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${paths[k]}"/></svg>`
export const btn=(id,label,pic='',cls='')=>`<button data-id="${id}" aria-label="${label}" class="${cls}">${pic?icon(pic):''}${cls.includes('round')?'':label}</button>`
export const stars=n=>`<span aria-label="${n}/3" class="rating">${[0,1,2].map(i=>`<i class="${i<n?'lit':''}" style="--d:${i*.13}s">${icon('star')}</i>`).join('')}</span>`
export const guideHand=`<svg aria-hidden="true" class="guide" viewBox="0 0 126 116"><g stroke="#0a3154" stroke-linejoin="round" stroke-width="4"><path d="M75 26L26 65L21 51L9 91L54 86L39 78L88 39Z" fill="#ffda32"/><g class="hand"><path fill="white" d="M65 70L47 50Q41 38 55 42L67 51L52 20Q48 7 59 8Q63 8 66 14L76 32Q78 22 88 27Q94 20 102 28Q111 26 115 38Q123 56 113 69L111 73L81 85Z"/><path fill="#42c7fc" d="M78 80L116 67L121 80L82 94Z"/></g></g></svg>`
// Illustrated overview of the walk. Waypoint coordinates are shared by the trail and buttons.
export function route(best,open,canPlay){
 const pts=[[10,64],[29,34],[49,59],[70,32],[90,57]]
 const fir=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cy="9" rx="14" ry="5" fill="#438a56"/><path fill="#168665" d="M0 -34L-13 6H13Z"/><path fill="#31aa61" d="M0 -34L-13 6H0Z"/></g>`
 const roof=(x,y)=>`<g transform="translate(${x} ${y})"><path fill="#fff5c8" d="M0 0H25V21H0Z"/><path fill="#946049" d="M10 10H16V21H10Z"/><path fill="#ef6941" d="M-5 3L12 -11L30 3Z"/></g>`
 const trail='M80 205C121 115 167 93 232 109S358 219 392 189S483 84 560 102S682 122 720 182'
 return `<div class="chart">
 <svg class="mapArt" viewBox="0 0 800 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#75f2dc"/><stop offset="1" stop-color="#149ae5"/></linearGradient>
 <pattern id="ripples" width="79" height="22" patternUnits="userSpaceOnUse"><path d="M5 4q6 5 14 0t14 0M53 16h18" fill="none" stroke="#fff" opacity=".39" stroke-width="2.5" stroke-linecap="round"/></pattern>
 </defs>
 <rect width="800" height="320" fill="url(#sea)"/><rect width="800" height="320" fill="url(#ripples)"/>
 <path d="M-30 260Q100 266 161 201T321 227Q414 300 500 213T681 227Q771 262 839 215V-40H-30Z" fill="#92d45c" stroke="#ccfff0" stroke-width="37"/>
 <path d="M-30 260Q100 266 161 201T321 227Q414 300 500 213T681 227Q771 262 839 215V-40H-30Z" fill="#9cdc66" stroke="#ffe0a2" stroke-width="25"/>
 <path d="M-15 35Q140 100 252 41T474 28T733 46L820 109V-30H-15Z" fill="#66bc5a"/>
 ${[[31,54],[58,69],[94,48],[129,65],[332,51],[358,80],[390,58],[469,57],[622,51],[656,67],[769,99],[741,76],[778,65],[31,104]].map(p=>fir(...p)).join('')}
 ${[[103,104],[128,96],[156,94],[193,48],[279,40],[431,91],[695,52],[596,168],[621,177]].map(p=>roof(...p)).join('')}
 <path d="${trail}" fill="none" stroke="#5d9c46" stroke-width="27"/><path d="${trail}" fill="none" stroke="#ffedb9" stroke-width="22"/>
 <path d="${trail}" fill="none" stroke="#db9753" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>
 <g transform="translate(219 270)"><path d="M-26 0H26L17 9H-17Z" fill="#115281"/><path d="M-2 -46V-4H-23Z" fill="#fff"/><path d="M3 -30V-4H23Z" fill="#ff7141"/></g>
 <path d="M517 269h55m-70 8h30m45 -6h12" stroke="#94f4ff" stroke-width="4" stroke-linecap="round"/>
 </svg>${pts.map(([x,y],i)=>{
 const start=i*perScene,locked=!canPlay(start)
 const count=best.slice(start,start+perScene).reduce((a,b)=>a+b,0)
 return `<button class="stop ${open>=start&&open<start+perScene?'nextStop':''}" style="left:${x}%;top:${y}%" data-id="c${i}" aria-label="${place(i)} · ★ ${count}/9" ${locked?'disabled':''}>
 ${locked?icon('lock'):i+1}<span class="stopLabel">${place(i)}</span>${locked?'':`<span class="sceneStars">${icon('star')}${count}/9</span>`}</button>`
 }).join('')}</div>`
}
