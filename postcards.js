import {colors} from './art.js'
import {groundY,slingY,slingX} from './physics.js'

// Normalized silhouettes shared by the map postcards and Canvas fallback.
export const props={
 post:`<path fill="#ad5b2c" d="M12 98V7Q50 2 88 7V98Z"/><path fill="#ed9849" d="M26 8H42V97H26Z" stroke="none"/>
 <path fill="#643621" d="M7 3H93V12H7Z"/><path d="M9 19H91M9 23H91" stroke="#ffe0a2"/>
 <ellipse cx="50" cy="50" rx="38" ry="13" fill="none" stroke="#ff422d" stroke-width="11"/><path d="M50 32V42M50 58V68" stroke="white" stroke-width="12"/>`,
 buoy:`<path fill="#1876b7" d="M26 94L36 24H64L74 94Z"/><path stroke="white" stroke-width="5" d="M32 63H68M30 78H70"/>
 <path d="M5 98H95V94H5Z"/><ellipse fill="#fa4429" cx="50" cy="29" rx="47" ry="25"/><path d="M4 29H96" stroke="#fff4dd" stroke-width="8"/>`,
 board:`<path fill="#ff721d" d="M11 96Q-12 17 50 1Q112 17 89 96Z"/>
 <path fill="#fbe049" d="M7 45L93 27L96 37L5 55Z"/><path fill="#148abb" d="M5 60L95 42L88 71L12 87Z"/>
 <path d="M50 2V96" fill="none" stroke="white"/><path fill="#af6323" d="M2 96H98V100H2Z"/>`,
 sail:`<path fill="#1173cf" d="M18 5L95 68L18 86Z"/><path fill="white" d="M18 24L61 40L77 54L18 36Z"/>
 <path fill="#37d8ea" d="M18 54L95 68L18 76Z"/><path fill="#ffc21e" d="M18 1L70 6L18 11Z"/>
 <path d="M18 0V98M2 98H98" fill="none" stroke-width="5"/>`,
 kite:`<path fill="#ffb31e" d="M50 2L97 38L50 98L3 38Z"/><path fill="#f44934" d="M50 2V98L3 38H97Z" fill-rule="evenodd"/>
 <path d="M50 2V98M3 38H97" stroke="#fff"/>`,
 ring:`<circle cx="50" cy="50" r="37" fill="none" stroke="#102e50" stroke-width="26"/>
 <circle cx="50" cy="50" r="37" fill="none" stroke="#fc4b30" stroke-width="20"/>
 <circle cx="50" cy="50" r="37" fill="none" stroke="white" stroke-width="20" stroke-dasharray="18 40.12"/>`
}
const palettes=[
 ['#33bdff','#fffac4','#30c5df','#f3bf80'],
 ['#538ff9','#fff8bf','#17b1bf','#dca769'],
 ['#21c3de','#ffffdd','#25c7cd','#ffdd96'],
 ['#4384ec','#fff2c2','#1fb3e1','#72ce46'],
 ['#8151c9','#ffb17a','#de7690','#944a3b']
]
export function postcard(s){
 const [sky,haze,water,land]=palettes[s.scene]
 const sunset=s.scene===4
 const hills=sunset?'#705287':'#4992ae'
 const id='sky'+s.xs[0]+'-'+s.w
 const bins=s.xs.map((x,i)=>{
  const w=s.w,h=s.lifts[i],c=colors[i]
  return `<g transform="translate(${x} ${groundY-h})">
   ${h?`<rect x="${-.45*w}" width="${.9*w}" height="${h}" fill="#b57743"/><path d="M${-.41*w} 0H${.41*w}" stroke="#ffce7e" stroke-width="14"/>`:''}
   <g transform="scale(${w/110})">
    <path d="M-37 -2L-46 -94H46L37 -2Z" fill="${c[1]}"/>
    <path d="M-51 -88V-109H51V-88Z" fill="${c[0]}"/>
    <path d="M-28 -70L-24 -23" stroke="white" opacity=".65"/>
   </g></g>`
 }).join('')
 const objects=s.blocks.map(([x,y,w,h,,type])=>`<g transform="translate(${x} ${y}) scale(${w/100} ${h/100})" stroke-width="3">${props[type]}</g>`).join('')
 return `<svg class="postcard" aria-hidden="true" viewBox="0 0 1040 550">
 <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${haze}"/></linearGradient></defs>
 <path fill="url(#${id})" d="M0 0H1040V350H0Z"/>
 <circle fill="#fff6ac" cx="${sunset?818:184}" cy="${sunset?179:119}" r="69"/>
 <path fill="${hills}" opacity=".57" d="M0 104L155 192L241 163L472 334H633L814 184L891 217L1040 107V356H0Z"/>
 <path fill="${hills}" d="M0 178L103 218L183 285L326 340H728L923 254L1040 193V350H0Z"/>
 <path fill="${water}" d="M0 340H1040V500H0Z"/>
 <path stroke="white" stroke-linecap="round" stroke-width="11" opacity=".7" d="M58 389H138M414 370H556M334 405H379M889 374H971"/>
 <path fill="${land}" d="M0 462H1040V550H0Z"/><path stroke="#fff4c0" stroke-width="12" d="M0 462H1040"/>
 <g stroke="#102e50" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
 <g transform="translate(${slingX} ${slingY})"><path d="M0 134V58L-48 -10M0 58L48 -10" fill="none" stroke-width="33"/>
 <path d="M0 134V58L-48 -10M0 58L48 -10" fill="none" stroke="#e49a43" stroke-width="16"/><path d="M-48 0H48"/></g>
 ${objects}${bins}</g></svg>`
}
