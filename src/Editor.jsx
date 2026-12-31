import {useState,useEffect} from 'react'
import Video from './Video'
import TimeRange from './TimeRange'
import {getDB,save,remove,day,range} from './store'
import {parseVideo,resolveVideo} from './videoLink'
export default function Editor({path}){
 const [kind,id,tid]=path.split('/'),table=kind==='t'?'template_slots':'daily_slots'
 const [s,set]=useState(()=>getDB()[table].find(x=>x.id===id)||{id:crypto.randomUUID(),title:'',start_time:'06:00',end_time:'12:00',color_hex:'#007AFF',youtube_url:'',quote:'',tasks_json:[],
  ...(kind==='t'?{template_id:tid,sort_order:0}:{date:day(),status:'pending'})})
 const [tasks,setTasks]=useState(s.tasks_json.map(t=>t.text).join('\n')),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
 const f=(k,props)=><input className="field" value={s[k]} onChange={e=>set({...s,[k]:e.target.value})} {...props}/>
 // link rút gọn: đổi sang link đầy đủ ngay khi dán để xem trước được
 useEffect(()=>{const link=s.youtube_url;if(!parseVideo(link)?.short)return
  let off=false;resolveVideo(link).then(u=>{if(!off&&u!==link)set(x=>({...x,youtube_url:u}))});return()=>{off=true}},[s.youtube_url])
 const back=()=>location.hash=kind==='t'?'#/templates':'#/today'
 const submit=async()=>{if(busy)return
  if(!s.title.trim())return setMsg('Hãy nhập tên khung giờ.')
  if(kind==='d'&&range(s)[1]<=Date.now())return setMsg('Giờ kết thúc đã qua. Hãy chọn giờ muộn hơn.')
  if(s.youtube_url.trim()&&!parseVideo(s.youtube_url))return setMsg('Link video chưa đúng. Hãy dán link YouTube, TikTok hoặc Facebook.')
  setBusy(true);const link=s.youtube_url.trim()?await resolveVideo(s.youtube_url):''
  save(table,{...s,youtube_url:link,tasks_json:tasks.split('\n').map(x=>x.trim()).filter(Boolean).map(text=>({text,done:!!s.tasks_json.find(t=>t.text===text)?.done}))});back()}
 return <div className="h-full overflow-y-auto p-4 space-y-4 pb-10">
  <div className="flex justify-between"><button className="text-blue" disabled={busy} onClick={back}>Huỷ</button><button className="text-blue font-bold" disabled={busy} onClick={submit}>{busy?'Đang lưu…':'Lưu'}</button></div>
  {kind==='t'&&<p className="rounded-xl bg-[#8b5cf6] text-white p-3 font-semibold">Đang sửa LỊCH MẪU. Lịch hôm nay chỉ đổi khi bạn bấm dùng mẫu.</p>}
  {msg&&<p className="text-orange">{msg}</p>}
  <h2 className="font-semibold">Thời gian và màu sắc</h2><div className="card space-y-2">{f('title',{placeholder:'Tên khung giờ'})}
   <TimeRange s={s} set={set}/>{f('color_hex',{type:'color',className:'w-full h-11'})}</div>
  <h2 className="font-semibold">Video và câu động lực</h2><div className="card space-y-2">{f('youtube_url',{placeholder:'Link YouTube, TikTok hoặc Facebook',inputMode:'url'})}{s.youtube_url&&<p className="text-sm opacity-60">{parseVideo(s.youtube_url)?.name?'Đã nhận link '+parseVideo(s.youtube_url).name:'Chưa nhận ra link'}</p>}<Video key={s.youtube_url} link={s.youtube_url}/>{f('quote',{placeholder:'Câu động lực'})}</div>
  <h2 className="font-semibold">Danh sách việc</h2><div className="card"><textarea className="field" rows="6" placeholder="Mỗi dòng một việc" value={tasks} onChange={e=>setTasks(e.target.value)}/></div>
  <button className="w-full py-3 text-orange" disabled={busy} onClick={()=>{remove(table,s.id);back()}}>Xoá khung giờ</button></div>}
