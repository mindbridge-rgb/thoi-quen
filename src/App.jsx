import {useEffect,useState} from 'react'
// import {CalendarClock,Layers,BarChart3,Settings,Quote as Gear} from 'lucide-react'
import {CalendarClock,Layers,BarChart3,Settings as Gear,Quote} from 'lucide-react'

import {useDB,save,sync,autoFail,range,day} from './store'
import {preload,takeNext,play} from './audio'
import Today from './Today'
import Editor from './Editor'
import {Templates,Summary,Settings} from './Pages'
import Punish from './Punish'
import MotivationQuotes from './MotivationQuotes'
const action=new URLSearchParams(location.search).get('action')
export default function App(){
 const db=useDB(),[hash,setHash]=useState(location.hash),[now,setNow]=useState(Date.now())
 const [scoring,setScoring]=useState(null),[punish,setPunish]=useState(()=>JSON.parse(localStorage.getItem('punish')||'null'))
 const tab=hash.slice(2).split('/')[0]||(action==='summary'?'summary':'today')
 const check=()=>{const late=autoFail();if(!late.length)return;const a=takeNext();if(!a)return
  late.forEach(s=>save('daily_slots',{...s,score_percent:0,status:'failed',is_auto_failed:true,punishment_audio_id:a.id}))
  localStorage.setItem('punish',JSON.stringify(a));setPunish(a)}
 useEffect(()=>{let ready=false
  const refresh=()=>sync().catch(()=>{}).finally(()=>{ready=true;preload();check()
   if(action==='review'&&!refresh.done){refresh.done=true
    const s=[...JSON.parse(localStorage.getItem('db')).daily_slots].filter(x=>range(x)[1]<=Date.now()&&x.date>=day(new Date(Date.now()-864e5))).sort((a,b)=>range(b)[1]-range(a)[1])[0]
    if(s?.status==='pending')setScoring(s);else location.hash='#/summary'}})
  const onHash=()=>setHash(location.hash),onShow=()=>!document.hidden&&refresh()
  addEventListener('hashchange',onHash);document.addEventListener('visibilitychange',onShow);refresh()
  const t=setInterval(()=>{setNow(Date.now());if(ready)check()},1000)
  return()=>{clearInterval(t);removeEventListener('hashchange',onHash);document.removeEventListener('visibilitychange',onShow)}},[])
 const score=p=>{const s={...scoring,score_percent:p,status:p>=90?'passed':'failed',is_auto_failed:false};setScoring(null)
  const a=p<90&&takeNext()
  if(a){s.punishment_audio_id=a.id;play(a).catch(()=>{});localStorage.setItem('punish',JSON.stringify(a));setPunish(a)}
  save('daily_slots',s)}
 const tabs=[['today','Hôm nay',CalendarClock],['templates','Lịch mẫu',Layers],['summary','Tổng kết',BarChart3],['quotes','Động lực',Quote],['settings','Cài đặt',Gear]]
 return <div className="h-[100dvh] flex flex-col pt-[env(safe-area-inset-top)]">
  <main className="flex-1 min-h-0">{tab==='edit'?<Editor key={hash} path={hash.slice(7)}/>:tab==='templates'?<Templates/>:tab==='quotes'?<MotivationQuotes/>:tab==='summary'?<Summary/>:tab==='settings'?<Settings/>:<Today now={now} onScore={setScoring}/>}</main>
  {tab!=='edit'&&<nav className="grid grid-cols-5 bg-card pb-[env(safe-area-inset-bottom)]">{tabs.map(([k,l,I])=><a key={k} href={'#/'+k} className={`flex flex-col items-center py-2 text-[11px] ${tab===k?'text-blue':'opacity-50'}`}><I size={22}/>{l}</a>)}</nav>}
  {scoring&&<div className="fixed inset-0 z-20 bg-black/50 flex items-end p-3 pb-8"><div className="card w-full space-y-2">
   <p className="font-semibold">Bạn hoàn thành “{scoring.title}” bao nhiêu?</p>
   {[0,50,75,90,100].map(p=><button key={p} onClick={()=>score(p)} className={`btn w-full ${p<90?'!bg-orange':''}`}>{p}%</button>)}
   <button className="w-full py-2 text-blue" onClick={()=>setScoring(null)}>Để sau</button></div></div>}
  {punish&&<Punish audio={punish} onDone={()=>{localStorage.removeItem('punish');setPunish(null)}}/>}


 </div>}
