import {useRef,useState} from 'react'
import {useDB,save,remove,sb,day,applyTemplate} from './store'
import {player,play,preload} from './audio'
import PushCard from './PushCard'
const Page=({title,children})=><div className="h-full overflow-y-auto p-4 space-y-3"><h1 className="text-3xl font-bold">{title}</h1>{children}</div>
export function Templates(){const db=useDB(),[name,setName]=useState(''),[date,setDate]=useState(day()),[msg,setMsg]=useState('')
 const apply=(id,n)=>{const days=[...Array(n)].map((_,i)=>{const d=new Date(date+'T12:00');d.setDate(d.getDate()+i);return day(d)}).filter(d=>d>=day())
  // applyTemplate(id,days);setMsg(days.length?'Đã áp dụng lịch mẫu.':'Hãy chọn hôm nay hoặc một ngày sau.')}
  if(!days.length)return setMsg('Hãy chọn hôm nay hoặc một ngày sau.')
  if(!db.template_slots.some(s=>s.template_id===id))return setMsg('Mẫu này chưa có khung giờ nào. Bấm “Thêm khung giờ” trước.')
  const r=applyTemplate(id,days);setMsg(`Đã thêm ${r.added} khung giờ, bỏ qua ${r.skipped} khung (đã qua giờ hoặc đã chấm).`)}

 return <Page title="Lịch mẫu"><label className="block">Áp dụng từ ngày<input type="date" className="field !bg-card" value={date} onChange={e=>setDate(e.target.value)}/></label>{msg&&<p className="text-blue">{msg}</p>}
  {db.templates.map(t=><div key={t.id} className="card space-y-2"><h2 className="font-semibold">{t.name}</h2>
   {db.template_slots.filter(s=>s.template_id===t.id).sort((a,b)=>a.start_time.localeCompare(b.start_time)).map(s=><a key={s.id} href={`#/edit/t/${s.id}`} className="block border-l-4 pl-2" style={{borderColor:s.color_hex}}>{s.start_time.slice(0,5)} {s.title}</a>)}
   <a className="block text-blue" href={`#/edit/t/new/${t.id}`}>Thêm khung giờ</a>
   <div className="flex gap-2"><button className="btn flex-1" onClick={()=>apply(t.id,1)}>1 ngày</button><button className="btn flex-1" onClick={()=>apply(t.id,7)}>7 ngày</button></div>
   <button className="text-orange text-sm" onClick={()=>{db.template_slots.filter(s=>s.template_id===t.id).forEach(s=>remove('template_slots',s.id));remove('templates',t.id)}}>Xoá mẫu</button></div>)}
  <input className="field !bg-card" placeholder="Tên mẫu mới (Ngày thường, Cuối tuần…)" value={name} onChange={e=>setName(e.target.value)}/>
  <button className="btn w-full" disabled={!name.trim()} onClick={()=>{save('templates',{id:crypto.randomUUID(),name:name.trim(),description:''});setName('')}}>Tạo mẫu</button></Page>}
export function Summary(){const db=useDB(),list=db.daily_slots.filter(s=>s.date===day()).sort((a,b)=>a.start_time.localeCompare(b.start_time))
 return <Page title="Tổng kết">{!list.length&&<p>Chưa có khung giờ nào hôm nay.</p>}
  {list.map(s=>{const a=db.punishment_audios.find(x=>x.id===s.punishment_audio_id)
   return <div key={s.id} className="card"><div className="flex justify-between"><span>{s.start_time.slice(0,5)} {s.title}</span>
    <b className={s.status==='passed'?'text-blue':s.status==='failed'?'text-orange':'opacity-50'}>{s.status==='pending'?'Chưa chấm':`${s.status==='passed'?'Đạt':'Chưa đạt'} ${s.score_percent}%`}</b></div>
    {s.status==='failed'&&a&&<button className="text-orange mt-2" onClick={()=>play(a)}>Nghe lại: {a.title}</button>}</div>})}</Page>}
export function Settings(){const db=useDB(),[theme,setTheme]=useState(localStorage.getItem('theme')||'auto'),[rec,setRec]=useState(false),[msg,setMsg]=useState(''),mr=useRef()
 const upload=async(blob,title,seconds=0)=>{if(!sb)return setMsg('Chưa cấu hình Supabase trong biến môi trường.')
  setMsg('Đang tải lên…');const id=crypto.randomUUID(),ext=blob.type.includes('mp4')?'m4a':blob.type.includes('webm')?'webm':'mp3'
  const {error}=await sb.storage.from('audios').upload(`${id}.${ext}`,blob,{contentType:blob.type})
  if(error)return setMsg('Tải lên thất bại: '+error.message)
  save('punishment_audios',{id,title,duration_seconds:seconds,audio_url:sb.storage.from('audios').getPublicUrl(`${id}.${ext}`).data.publicUrl});preload();setMsg('Đã lưu âm thanh.')}
 const record=async()=>{if(rec)return mr.current.stop()
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),chunks=[],t=Date.now(),r=new MediaRecorder(stream)
   r.ondataavailable=e=>chunks.push(e.data);r.onstop=()=>{stream.getTracks().forEach(x=>x.stop());setRec(false);upload(new Blob(chunks,{type:r.mimeType}),'Ghi âm '+new Date().toLocaleString('vi-VN'),Math.round((Date.now()-t)/1000))}
   mr.current=r;r.start();setRec(true)}catch{setMsg('Không mở được micro. Hãy cho phép quyền micro trong Cài đặt iPhone.')}}
 return <Page title="Cài đặt"><div className="card grid grid-cols-3 gap-2">{[['light','Sáng'],['dark','Tối'],['auto','Tự động']].map(([k,l])=><button key={k} className={`rounded-xl py-2 ${theme===k?'bg-blue text-white':'bg-bg'}`} onClick={()=>{setTheme(k);localStorage.setItem('theme',k);document.documentElement.dataset.theme=k}}>{l}</button>)}</div>
  <PushCard/>
  <div className="card space-y-3"><h2 className="font-semibold">Kho âm thanh phạt</h2>
   <button className="btn w-full !bg-orange" onClick={record}>{rec?'Dừng và lưu':'Thu âm'}</button>
   <label className="block text-blue">Tải file lên<input type="file" accept="audio/*" className="block mt-1 text-sm" onChange={e=>{const f=e.target.files[0];if(f)upload(f,f.name);e.target.value=''}}/></label>
   {msg&&<p>{msg}</p>}
   {db.punishment_audios.map(a=><div key={a.id} className="flex justify-between gap-2"><button className="text-left" onClick={()=>play(a)}>▶ {a.title}</button>
    <button className="text-orange" onClick={()=>{remove('punishment_audios',a.id);sb?.storage.from('audios').remove([a.audio_url.split('/').pop()])}}>Xoá</button></div>)}
   <button className="text-blue" onClick={()=>player.pause()}>Dừng phát</button></div></Page>}
