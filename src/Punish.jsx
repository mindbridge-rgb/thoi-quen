import {useEffect,useState} from 'react'
import {player,play} from './audio'
export default function Punish({audio,onDone}){
 const [pct,setPct]=useState(0),[done,setDone]=useState(false),[playing,setPlaying]=useState(!player.paused),[err,setErr]=useState(false)
 useEffect(()=>{const ev={timeupdate:()=>setPct(100*player.currentTime/(player.duration||audio.duration_seconds||1)),ended:()=>{setDone(true);setPct(100)},
  play:()=>{setPlaying(true);setErr(false)},pause:()=>setPlaying(false),error:()=>setErr(true)}
  Object.entries(ev).forEach(([k,f])=>player.addEventListener(k,f));play(audio).catch(()=>{})
  return()=>{Object.entries(ev).forEach(([k,f])=>player.removeEventListener(k,f));player.pause()}},[audio])
 return <div className="fixed inset-0 z-30 bg-orange text-black flex flex-col justify-center gap-6 p-8 text-center">
  <h1 className="text-3xl font-bold">Chưa đạt. Nghe cho hết.</h1><p>{audio.title}</p>
  <div className="h-3 rounded-full bg-black/20 overflow-hidden"><div className="h-full bg-black" style={{width:pct+'%'}}/></div>
  {!playing&&!done&&<button className="btn !bg-black" onClick={()=>play(audio).catch(()=>setErr(true))}>Phát âm thanh</button>}
  {err&&<p>Không phát được file. Kiểm tra mạng rồi thử lại.</p>}
  <button className="btn !bg-white !text-black" disabled={!done&&!err} onClick={onDone}>Đã hiểu</button></div>}
