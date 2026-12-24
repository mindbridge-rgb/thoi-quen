import {useState} from 'react'
import {Play} from 'lucide-react'
// import {parseVideo} from './Video'
import {parseVideo} from './videoLink'
export default function Video({link,started}){
 const v=parseVideo(link),[open,setOpen]=useState(!started)
 if(!v)return null
 const external=<a className="flex justify-center gap-2 py-2 text-blue font-semibold" href={v.url} target="_blank" rel="noreferrer">Mở trong {v.name}</a>
 if(started&&!open)return <div className="flex gap-4">{v.embed&&<button className="text-blue" onClick={()=>setOpen(true)}>Xem lại video</button>}<a className="text-blue" href={v.url} target="_blank" rel="noreferrer">Mở trong {v.name}</a></div>
 return <div className="rounded-xl overflow-hidden bg-bg">
  {v.embed&&(open
   ?<iframe title={'Video '+v.name} src={v.embed} className={v.vertical?'block mx-auto w-full max-w-[280px] aspect-[9/16]':'block w-full aspect-video'} style={{border:0}} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>
   :<button className="relative w-full aspect-video flex flex-col items-center justify-center gap-2 text-blue font-semibold" onClick={()=>setOpen(true)}>
     {v.thumb&&<img alt="" className="absolute inset-0 w-full h-full object-cover" src={v.thumb}/>}
     <span className="relative flex gap-2 rounded-full bg-card px-4 py-2"><Play size={20}/>Phát video {v.name}</span></button>)}
  {external}</div>}
