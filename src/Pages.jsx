import {useRef,useState} from 'react'
import {useDB,save,remove,sb,day,applyTemplate} from './store'
import {player,play,preload} from './audio'
import PushCard from './PushCard'
const Page=({title,children})=><div className="h-full overflow-y-auto p-4 space-y-3"><h1 className="text-3xl font-bold">{title}</h1>{children}</div>
export function Templates(){const db=useDB(),[name,setName]=useState(''),[date,setDate]=useState(day()),[msg,setMsg]=useState('')
 const apply=(t,n)=>{const days=[...Array(n)].map((_,i)=>{const d=new Date(date+'T12:00');d.setDate(d.getDate()+i);return day(d)}).filter(d=>d>=day())
  if(!days.length)return setMsg('Hãy chọn hôm nay hoặc một ngày sau.')
  if(!confirm(`Dùng mẫu “${t.name}” cho ${n} ngày? Các khung giờ chưa chấm điểm trong những ngày đó sẽ bị thay thế.`))return
  applyTemplate(t.id,days);setMsg('Xong! Vào tab Hôm nay để xem. Khung đã hết giờ sẽ không được thêm.')}
 const purple='!bg-[#8b5cf6]'
 return <div className="h-full overflow-y-auto p-4 space-y-4 bg-[#8b5cf6]/10">
  <div className={'rounded-2xl text-white p-4 space-y-1 bg-[#8b5cf6]'}><h1 className="text-3xl font-bold">Lịch mẫu</h1>
   <p>Đây là <b>khuôn</b> để dùng lại, chưa phải lịch thật.</p>
   <p className="text-sm">1. Tạo mẫu → 2. Thêm khung giờ vào mẫu → 3. Chọn ngày và bấm dùng mẫu.</p></div>
  {msg&&<p className="font-semibold text-[#8b5cf6]">{msg}</p>}
  <label className="block">Ngày bắt đầu dùng mẫu<input type="date" className="field !bg-card" value={date} onChange={e=>setDate(e.target.value)}/></label>
  {db.templates.map(t=>{const slots=db.template_slots.filter(s=>s.template_id===t.id).sort((a,b)=>a.start_time.localeCompare(b.start_time))
   return <div key={t.id} className="card space-y-3 border-2 border-dashed border-[#8b5cf6]">
    <div className="flex justify-between"><h2 className="text-xl font-bold text-[#8b5cf6]">{t.name}</h2><span className="text-sm opacity-60">{slots.length} khung giờ</span></div>
    {slots.map(s=><a key={s.id} href={`#/edit/t/${s.id}`} className="flex gap-3 items-center rounded-xl bg-bg p-3">
     <span className="font-semibold tabular-nums text-[#8b5cf6]">{s.start_time.slice(0,5)}–{s.end_time.slice(0,5)}</span><span className="flex-1">{s.title}</span>{s.youtube_url&&<span>▶</span>}<span className="opacity-40">›</span></a>)}
    <a className="block text-center rounded-xl border border-[#8b5cf6] text-[#8b5cf6] py-2 font-semibold" href={`#/edit/t/new/${t.id}`}>+ Thêm khung giờ vào mẫu</a>
    <div className="flex gap-2">{[[1,'Dùng 1 ngày'],[7,'Dùng 7 ngày']].map(([n,l])=><button key={n} className={'btn flex-1 '+purple} disabled={!slots.length} onClick={()=>apply(t,n)}>{l}</button>)}</div>
    <button className="text-orange text-sm" onClick={()=>{if(!confirm(`Xoá mẫu “${t.name}”?`))return;slots.forEach(s=>remove('template_slots',s.id));remove('templates',t.id)}}>Xoá mẫu này</button></div>})}
  <div className="card space-y-2"><h2 className="font-semibold">Tạo mẫu mới</h2>
   <input className="field" placeholder="Tên mẫu (Ngày thường, Cuối tuần…)" value={name} onChange={e=>setName(e.target.value)}/>
   <button className={'btn w-full '+purple} disabled={!name.trim()} onClick={()=>{save('templates',{id:crypto.randomUUID(),name:name.trim(),description:''});setName('')}}>Tạo mẫu</button></div></div>}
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
