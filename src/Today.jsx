import {useEffect,useRef,useState} from 'react'
import {Play,Pencil,Plus,ChevronLeft,ChevronRight} from 'lucide-react'
import {useDB,save,range,day} from './store'
const ytId=u=>u?.match(/(?:youtu\.be\/|[?&]v=|shorts\/|live\/|embed\/)([\w-]{11})/)?.[1]
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000));return [s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')}
const WD=['CN','T2','T3','T4','T5','T6','T7']
export default function Today({now,onScore}){
 const db=useDB(),ref=useRef(),[off,setOff]=useState(0),[started,setStarted]=useState(()=>JSON.parse(localStorage.getItem('started')||'{}'))
 const dt=new Date(now+off*864e5),d=day(dt),isToday=off===0
 const label=`${WD[dt.getDay()]}, ${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}${isToday?' (hôm nay)':''}`
 const list=db.daily_slots.filter(s=>s.date===d).sort((a,b)=>a.start_time.localeCompare(b.start_time))
 const i=isToday?list.findIndex(s=>range(s)[1]>now):-1,focus=list[i]
 useEffect(()=>{const el=ref.current?.querySelector('[data-focus]');if(ref.current)ref.current.scrollTop=el?el.offsetTop:0},[focus?.id,d])
 const start=id=>{const n={...started,[id]:1};setStarted(n);localStorage.setItem('started',JSON.stringify(n))}
 return <div className="h-full flex flex-col px-3">
  <div className="flex items-center justify-between py-1">
   <button aria-label="Ngày trước" className="p-2 text-blue" onClick={()=>setOff(off-1)}><ChevronLeft/></button>
   <button className="font-semibold" onClick={()=>setOff(0)}>{label}</button>
   <button aria-label="Ngày sau" className="p-2 text-blue" onClick={()=>setOff(off+1)}><ChevronRight/></button>
  </div>
  <div className="relative flex-1 min-h-0">
  <div ref={ref} className="absolute inset-0 overflow-y-auto">
   {!list.length&&<p className="card mt-1">{isToday?'Hôm nay chưa có lịch. Bấm + để thêm, hoặc áp dụng một lịch mẫu.':'Ngày này chưa có lịch. Hãy áp dụng một lịch mẫu cho ngày này.'}</p>}
   {list.map((s,n)=>{const on=s===focus,next=i>=0&&n===i+1,[a,b]=range(s),id=ytId(s.youtube_url),live=on&&now>=a
    return <section key={s.id} data-focus={on||undefined} style={{borderColor:s.color_hex}}
     className={`card border-l-8 mb-2 ${on?'h-[calc(70%-0.5rem)] overflow-y-auto':next?'min-h-[30%]':''}`}>
     <div className="flex justify-between gap-2"><div><p className="text-sm opacity-60">{s.start_time.slice(0,5)} đến {s.end_time.slice(0,5)}</p>
      <h2 className={on||next?'text-2xl font-bold':'font-semibold'}>{s.title}</h2></div>
      {s.status==='pending'?<a aria-label="Sửa" href={'#/edit/d/'+s.id} className="text-blue p-2"><Pencil size={20}/></a>:<b className={s.status==='passed'?'text-blue':'text-orange'}>{s.score_percent}%</b>}</div>
     {next&&s.tasks_json[0]&&<p className="mt-2">Việc đầu tiên: {s.tasks_json[0].text}</p>}
     {!on&&!next&&s.tasks_json.length>0&&<p className="text-sm opacity-60">{s.tasks_json.length} việc</p>}
     {on&&<div className="space-y-3 mt-2">
      <p className="text-4xl font-semibold tabular-nums">{clock(live?b-now:a-now)}<span className="text-sm opacity-60 ml-2">{live?'còn lại':'nữa bắt đầu'}</span></p>
      {id&&!started[s.id]&&<div className="rounded-xl overflow-hidden bg-bg"><img alt="" className="w-full aspect-video object-cover" src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}/>
       <a className="flex justify-center gap-2 py-3 text-blue font-semibold" href={'https://youtube.com/watch?v='+id} target="_blank" rel="noreferrer"><Play size={20}/>Xem video trên YouTube</a></div>}
      {id&&started[s.id]&&<a className="text-blue" href={'https://youtube.com/watch?v='+id} target="_blank" rel="noreferrer">Xem lại video</a>}
      {s.quote&&<p className="italic">{s.quote}</p>}
      {!started[s.id]&&<button className="btn w-full" onClick={()=>start(s.id)}>Bắt đầu thực hiện</button>}
      {s.tasks_json.map((t,k)=><label key={k} className="flex gap-3 items-center py-1"><input type="checkbox" className="w-6 h-6 accent-blue" checked={!!t.done}
       onChange={()=>save('daily_slots',{...s,tasks_json:s.tasks_json.map((x,j)=>j===k?{...x,done:!x.done}:x)})}/><span className={t.done?'line-through opacity-50':''}>{t.text}</span></label>)}
      {s.status==='pending'&&live&&<button className="btn w-full !bg-orange" onClick={()=>onScore(s)}>Kết thúc</button>}
     </div>}
     {!on&&s.status==='pending'&&b<=now&&<button className="btn mt-2" onClick={()=>onScore(s)}>Chấm điểm</button>}
    </section>})}
   {focus&&<div className="h-[30%]"/>}
  </div>
  {isToday&&<a aria-label="Thêm khung giờ" href="#/edit/d/new" className="absolute right-2 bottom-3 btn !rounded-full"><Plus/></a>}
  </div>
 </div>}
