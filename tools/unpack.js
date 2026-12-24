import {inflateSync} from 'fflate'

// The portable file has no server to apply Content-Encoding. Avoid a large
// temporary array on browsers without native Base64 conversion.
function decode(text){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
 const raw=atob(text),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes
}
const payload=document.querySelector('#payload')
const script=document.createElement('script')
script.type='module'
script.textContent=new TextDecoder().decode(inflateSync(decode(payload.textContent)))
payload.replaceWith(script)
