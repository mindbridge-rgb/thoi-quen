import {getDB} from './store'
export const player=new Audio()
const cache={}
let next
export function preload(){const list=getDB().punishment_audios
 list.forEach(async a=>{if(cache[a.id])return;try{const r=await fetch(a.audio_url);if(r.ok)cache[a.id]=URL.createObjectURL(await r.blob())}catch{}})
 if(!list.some(a=>a.id===next?.id))next=list[Math.floor(Math.random()*list.length)];return next}
export function play(a){player.src=cache[a.id]||a.audio_url;player.currentTime=0;return player.play()}
export function takeNext(){const a=preload();next=null;return a}
