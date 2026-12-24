export const recyclingArrow='M-17 -7L-10 -19Q-8 -22 -3 -22H3Q7 -22 9 -18L14 -10L19 -13L15 0L2 -3L7 -6L0 -18L-8 -3Z'
export const colors=[['#ffac53','#bf5526','#74301c'],['#9bfc4e','#20c754','#04713b'],['#fff779','#ffce16','#f68a0b'],['#54ebff','#198cff','#174dc5'],['#e7f2f7','#92a9bd','#485b79']]
export const names=['Umido','Vetro','Plastica e lattine','Carta e cartone','Non riciclabile']
export const svg=(v,s)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg width="512" height="${512*v.split(" ")[3]/v.split(" ")[2]}" xmlns="http://www.w3.org/2000/svg" viewBox="${v}" stroke="#103352" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`)
// Shared by the HUD, map, help and the canvas fallback.
export const gelatoIcon=svg('0 0 42 54',`<g stroke-width="2.4">
 <path fill="#ffb745" d="M8 23H34L21 52Z"/>
 <path stroke="#b9631c" stroke-width="1.7" d="M13 31L24 42M20 30L27 37M29 31L18 42M22 30L15 37"/>
 <circle fill="#68df99" cx="12" cy="21" r="10"/>
 <circle fill="#ffdf83" cx="30" cy="21" r="10"/>
 <circle fill="#ff5488" cx="21" cy="11.5" r="10"/>
 <path stroke="#fff9df" fill="none" d="M16 9Q17 6 20 6M6 22L8 19M30 18L32 16"/>
</g>`)
const eyes=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="10" fill="#102442"/><circle cx="${x-2}" cy="${y-4}" r="3" fill="white" stroke="none"/>`
// Shared face art for the front decal and the 2D bin.
export function grimace(face){
 const mouth=face===1
 ? '<path d="M25 67Q31 54 41 65T59 65T75 67" stroke="#fff9ee" stroke-width="14" fill="none"/><path d="M25 67Q31 54 41 65T59 65T75 67" fill="none" stroke-width="7"/>'
 : face===2
 ? '<ellipse cx="46" cy="65" rx="17" ry="21" fill="#47182f" stroke="#fff5da" stroke-width="6"/><ellipse cx="46" cy="75" rx="10" ry="6" fill="#fa6077" stroke="none"/>'
 : '<path d="M22 60Q50 46 78 60Q70 84 50 80Q28 80 22 60Z" fill="#3c182d" stroke="#fff9eb" stroke-width="5"/><path d="M33 69Q48 62 67 69V77Q64 100 48 94Q33 92 33 69Z" fill="#ff6381"/><path d="M50 68V79" stroke="#bf3455" stroke-width="3"/>'
 return `<g stroke-linejoin="round" stroke-linecap="round" stroke="#12223f">
 <g fill="none"><path d="M13 16L36 31L12 39M87 16L64 31L88 39" stroke="#fffdf3" stroke-width="17"/><path d="M13 16L36 31L12 39M87 16L64 31L88 39" stroke-width="9"/></g>
 <path d="M6 51H17M83 51H94" stroke="#ff8291" stroke-width="8"/>${mouth}</g>`
}
export function bin(i,open=false,face=0){
 const [a,b,z]=colors[i]
 return svg('0 0 160 194',`<defs><linearGradient id="b" x2="0.15" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${z}"/></linearGradient></defs>
 <ellipse cx="80" cy="181" rx="77" ry="11" stroke="none" fill="#193044" opacity=".22"/>
 <rect x="17" y="146" width="25" height="37" rx="9" fill="#36435a"/><rect x="118" y="146" width="25" height="37" rx="9" fill="#36435a"/>
 <path d="M14 39H146L131 164Q130 173 121 173H39Q30 173 29 164Z" fill="url(#b)"/>
 <path d="M136 47L124 156Q124 164 112 164H32L30 153L132 46" fill="${z}" opacity=".36" stroke="none"/>
 <path d="M27 58L36 141" stroke="white" opacity=".42" stroke-width="6"/>
 <path d="M15 48H145L144 56H16" fill="#0c2256" opacity=".23" stroke="none"/>
 ${open?'<rect x="10" y="19" width="140" height="28" rx="12" fill="#142039" stroke="'+b+'" stroke-width="8"/>':`<rect x="52" y="5" width="56" height="24" rx="9" fill="${z}"/><path d="M10 33L17 21Q19 16 28 16H132Q141 16 143 21L150 33" fill="${a}"/>`}
 <rect x="5" y="${open?36:29}" width="150" height="${open?13:20}" rx="6" fill="url(#b)"/>
 <path d="M15 ${open?41:35}H78" stroke="white" opacity=".7"/>
 ${face?`<g transform="translate(22 53) scale(1.16 .92)">${grimace(face)}</g>`:`${eyes(52,82)}${i===2&&!open?'<path d="M99 85Q109 73 117 85" fill="none" stroke-width="6"/>':eyes(108,82)}
 <g stroke="none" fill="#ff7881" opacity=".8"><ellipse cx="45" cy="99" rx="9" ry="5"/><ellipse cx="115" cy="99" rx="9" ry="5"/></g>
 ${i%2?'<path d="M68 96Q80 111 92 96" fill="none"/>':'<path d="M66 93Q80 96 94 93C91 118 69 118 66 93" fill="#381e36"/><path d="M71 103Q80 98 89 103Q80 116 71 103" fill="#ff7485" stroke="none"/>'}`}
 <g fill="${i===2?'#965005':'white'}" stroke="none" transform="translate(80 137)">${[0,120,240].map(n=>`<path transform="rotate(${n})" d="${recyclingArrow}"/>`).join('')}</g>`)
}
const items=[
 [0,'Buccia di banana','<path fill="#ffe12c" d="M47 41L41 13L51 9L58 42Q77 74 94 62Q85 91 56 60Q57 81 34 94Q44 65 43 56Q24 82 5 69Q30 64 47 41Z"/><path d="M42 14L51 10" stroke="#985323" stroke-width="8"/>'],
 [0,'Fetta di pizza','<path fill="#ffdb42" d="M12 26Q43 1 88 23L52 94Z"/><path fill="#ed8739" d="M16 35Q42 18 84 32Q97 28 90 17Q48 -3 8 21Q3 32 16 35Z"/><g fill="#f34122"><circle cx="37" cy="43" r="9"/><circle cx="63" cy="40" r="7"/><circle cx="53" cy="64" r="8"/></g>'],
 [0,'Torsolo di mela','<path fill="#fff5c3" d="M22 30Q54 51 24 78H77Q48 50 79 31Z"/><path fill="#fa4335" d="M49 22Q14 5 16 35Q34 43 48 36Q68 46 84 34Q82 5 49 22M21 71Q48 77 78 71Q79 97 50 88Q18 98 21 71"/><path d="M49 21L44 5"/><path fill="#88ed30" d="M49 19Q53 0 75 6Q66 20 49 19"/>'],
 [1,'Bottiglia di vetro','<path fill="#169e55" fill-opacity=".72" d="M40 6H60V34Q74 42 74 54V89Q74 96 65 96H35Q26 96 26 89V54Q26 42 40 34Z"/><path fill="#ffb331" d="M37 5H63V14H37Z"/><path fill="#ffe28b" d="M26 65H74V78H26Z"/><path stroke="white" d="M46 15V37L36 48"/>'],
 [1,'Vasetto di vetro','<rect x="17" y="24" width="66" height="65" rx="14" fill="#7be8ce" fill-opacity=".52"/><rect x="17" y="10" width="66" height="20" rx="7" fill="#f48325"/><path stroke="white" stroke-width="8" d="M30 43V66"/><path d="M44 76H65" stroke="#39a4ba"/>'],
 [1,'Bicchiere di vetro','<path fill="#80dcff" fill-opacity=".5" d="M13 17L26 90H74L87 17Z"/><ellipse cx="50" cy="17" rx="37" ry="10" fill="#62bbcf" fill-opacity=".53"/><path stroke="white" stroke-width="7" d="M28 34L34 68"/>'],
 [2,'Lattina','<rect fill="#ff4147" x="20" y="10" width="60" height="80" rx="14"/><path fill="#e1edfa" d="M22 7H78V17H22ZM22 85H78V94H22Z"/><path fill="#ffed4e" d="M49 28H66L53 47H67L35 76L46 55H34Z"/><path stroke="white" d="M28 28V46"/>'],
 [2,'Bottiglia di plastica','<path fill="#52dafa" d="M40 14H60V28Q83 38 74 58Q80 66 74 73Q83 98 50 93Q17 98 26 73Q20 66 26 58Q17 38 40 28Z"/><rect x="36" y="4" width="28" height="15" rx="4" fill="#2551cd"/><path fill="white" d="M24 46H76V66H24Z"/><path stroke="white" d="M35 74V83"/>'],
 [2,'Sacchetto di plastica','<path fill="#59d3ff" fill-rule="evenodd" d="M10 31H24V22A26 20 0 0 1 76 22V31H90L84 91H16ZM36 31H64V22A14 10 0 0 0 36 22Z"/><path fill="white" d="M50 72Q13 45 50 51Q87 45 50 72"/>'],
 [3,'Giornale','<path fill="#fff6dc" d="M16 8H83V77L91 75Q91 91 78 91H19Q8 91 8 79V31H16Z"/><path d="M26 22H72M27 67H72M27 78H64M55 38H72M55 49H72"/><path fill="#67bae5" d="M27 34H46V56H27Z"/>'],
 [3,'Cartone della pizza','<path fill="#db9758" d="M6 48L42 15L94 43V62L58 89L6 64Z"/><path fill="#fff1cd" d="M6 48L42 15L94 43L58 73Z"/><path fill="#ffba1a" d="M29 40L49 31L65 55Z"/><circle cx="47" cy="42" r="4" fill="red"/>'],
 [3,'Quaderno','<rect x="19" y="10" width="65" height="82" rx="5" fill="#32714a"/><path d="M30 10V92M12 23H24M12 43H24M12 63H24M12 83H24"/><path fill="white" d="M38 27H75V46H38Z"/>'],
 [4,'Penna a sfera','<path fill="#51aaff" d="M40 11H60V76L50 95L40 76Z"/><path fill="#273cb7" d="M37 5H63V43H37Z"/><path d="M62 15H70V36M40 75H60"/>'],
 [4,'Pannolino','<path fill="white" d="M7 21H93Q95 74 63 86H37Q5 71 7 21Z"/><path fill="#62d9df" d="M7 21H93V40H7Z"/><path fill="none" d="M15 61Q33 57 37 86M85 61Q67 57 63 86"/><circle cx="50" cy="59" r="8" fill="#ffb430"/>'],
 [4,'Sacchetto con deiezioni','<path fill="#adbcca" d="M38 28L24 8L51 14L72 7L61 29Q125 93 50 92Q-25 93 38 28Z"/><path d="M36 29H63"/><path fill="#9c6534" d="M31 77Q19 67 34 63Q29 55 42 52L48 40Q61 45 59 53Q74 57 67 63Q84 71 69 77Z"/>'],
 [0,'Buccia di anguria','<path fill="#59bd33" d="M7 25Q50 112 93 25Q91 95 50 95Q9 95 7 25Z"/><path d="M9 29Q49 112 91 29" fill="none" stroke="#f8efb5" stroke-width="9"/><path d="M9 24Q49 105 91 24" fill="none" stroke="#fb5547" stroke-width="8"/>'],
 [0,'Coscia di pollo','<path fill="#fff2c2" d="M43 69L27 83Q28 99 14 92Q8 89 10 82Q-1 75 10 67Q14 65 21 68L34 53Z"/><path fill="#c56722" d="M27 58Q34 10 65 8Q95 9 92 41Q86 65 42 74Z"/><path d="M43 40Q49 26 63 23" stroke="#ffbd58" stroke-width="8"/>'],
 [0,'Tovagliolo usato','<defs><pattern id="c" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#fff8d9"/><path d="M0 0H16V32H0ZM0 0H32V16H0Z" fill="#e74432" fill-opacity=".72"/></pattern></defs><path d="M11 10L50 15L86 8L92 87L45 81L15 91Z" fill="url(#c)"/><path d="M50 15L45 81" opacity=".5"/>'],
 [1,'Bottiglia di vetro chiaro','<path fill="#99eee3" fill-opacity=".58" d="M40 11H60V32Q76 40 77 57V88Q77 95 68 95H32Q23 95 23 88V57Q25 37 40 32Z"/><path fill="#618996" d="M35 6H65V15H35Z"/><path d="M45 37L34 49V72" stroke="white" stroke-width="7"/><path d="M28 85H72" stroke="#418ba1"/>'],
 [2,'Lattina dorata','<rect fill="#ffb629" x="22" y="12" width="56" height="78" rx="10"/><path fill="#dcecf2" d="M23 7H77V17H23ZM23 85H77V94H23Z"/><path stroke="white" stroke-width="8" d="M36 28V67"/>'],
 [2,'Bicchierino di plastica schiacciato','<path fill="#ffdf52" d="M13 21H87L77 44L81 62L59 88H36L26 58L32 44Z"/><ellipse cx="50" cy="21" rx="38" ry="12" fill="#d4992e"/><path d="M32 44L64 53L37 60M59 88L66 68" fill="none"/>'],
 [2,'Contenitore per bevande','<path fill="#0098b9" d="M22 30L34 10H76L83 30V91H22Z"/><path fill="#93ebff" d="M34 10H76V18H34Z"/><path d="M22 30H83M66 31L66 90M66 31L76 18" fill="none"/><path d="M45 41Q15 77 45 77Q72 77 45 41" fill="#9decff"/>'],
 [3,'Carta appallottolata','<path fill="#fff1c8" d="M13 41L32 14L54 21L72 8L81 29L94 51L73 76L57 91L33 84L8 65Z"/><path fill="none" stroke="#bca475" d="M14 42L47 53L35 80M54 21L47 53L81 29M47 53L73 76"/>'],
 [4,'Assorbente','<path fill="#fff7fa" d="M31 27C15 0 85 0 69 27L67 40L85 45V62L67 65C88 102 12 102 33 65L15 62V45L33 40Z"/><rect x="39" y="17" width="22" height="65" rx="11" fill="#dbb5fa" stroke="#b576bf"/>']
]
export const trash=items.map(([id,name,art])=>({name,id,url:svg('0 0 100 100',art)}))
export const beachBall=svg('0 0 100 100','<circle cx="50" cy="50" r="46" fill="#fff8da"/><path fill="#ff5241" stroke="none" d="M12 25Q25 6 50 6Q65 6 78 17Q48 18 42 37Q14 44 14 78Q-1 51 12 25Z"/><path fill="#14bcfb" stroke="none" d="M42 37Q84 36 94 62Q85 92 54 95Q68 67 42 37Z"/><path fill="#ffc21e" stroke="none" d="M42 37Q28 74 47 95Q32 94 18 81Q20 58 42 37Z"/><circle cx="41" cy="35" r="10" fill="white"/><path d="M18 29L29 19" stroke="white" stroke-width="5"/>')
export const sling=svg('0 0 140 210','<ellipse cx="70" cy="198" rx="65" ry="10" stroke="none" fill="#48353255"/><path fill="#be6229" stroke-width="7" d="M48 193L53 105Q9 80 7 16Q17 3 37 13Q39 69 70 76Q103 59 103 13Q117 3 133 16Q129 79 87 105L92 193Z"/><path stroke="#ffb955" fill="none" stroke-width="8" d="M18 22Q23 70 63 97L60 169M91 76Q116 52 114 21"/><path stroke="#21334a" stroke-width="16" d="M6 25L40 21M100 21L134 25"/>')
