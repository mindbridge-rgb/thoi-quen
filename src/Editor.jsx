import {useState} from 'react'
import {getDB,save,remove,day,range} from './store'

const COLORS=['#007AFF','#32ADE6','#00C7BE','#34C759','#FFCC00','#FF9500','#FF3B30','#FF2D55','#AF52DE','#5856D6','#A2845E','#8E8E93']
const HOURS=[...Array(24)].map((_,i)=>String(i).padStart(2,'0'))
const MINUTES=[...Array(60)].map((_,i)=>String(i).padStart(2,'0'))

// Buổi và màu tương ứng, tính theo giờ bắt đầu
const period=time=>{
  const h=Number(time.slice(0,2))
  if(h>=5&&h<12)return{name:'Buổi sáng',color:'#FF9500'}
  if(h>=12&&h<18)return{name:'Buổi chiều',color:'#007AFF'}
  if(h>=18&&h<22)return{name:'Buổi tối',color:'#FF2D55'}
  return{name:'Buổi đêm',color:'#5856D6'}
}

function Time24({label,value,onChange}){
  const [h,m]=value.split(':')
  return <div>
    <p className="text-sm opacity-60 mb-1">{label}</p>
    <div className="flex items-center gap-1">
      <select aria-label={label+': giờ'} className="field text-center" value={h} onChange={e=>onChange(e.target.value+':'+m)}>
        {HOURS.map(x=><option key={x}>{x}</option>)}
      </select>
      <b>:</b>
      <select aria-label={label+': phút'} className="field text-center" value={m} onChange={e=>onChange(h+':'+e.target.value)}>
        {MINUTES.map(x=><option key={x}>{x}</option>)}
      </select>
    </div>
  </div>
}

export default function Editor({path}){
  const [kind,id,tid]=path.split('/'),table=kind==='t'?'template_slots':'daily_slots'
  const [s,set]=useState(()=>getDB()[table].find(x=>x.id===id)||{
    id:crypto.randomUUID(),title:'',start_time:'06:00',end_time:'07:00',color_hex:period('06:00').color,
    youtube_url:'',quote:'',tasks_json:[],
    ...(kind==='t'?{template_id:tid,sort_order:0}:{date:day(),status:'pending'})})
  const [tasks,setTasks]=useState(s.tasks_json.map(t=>t.text).join('\n')),[msg,setMsg]=useState('')
  const f=(k,props)=><input className="field" value={s[k]} onChange={e=>set({...s,[k]:e.target.value})} {...props}/>
  const back=()=>location.hash=kind==='t'?'#/templates':'#/today'

  // Đổi sang buổi khác thì đổi màu theo buổi; cùng buổi thì giữ màu đang chọn
  const setStart=v=>set({...s,start_time:v,
    color_hex:period(v).name===period(s.start_time).name?s.color_hex:period(v).color})

  const submit=()=>{
    if(!s.title.trim())return setMsg('Hãy nhập tên khung giờ.')
    if(kind==='d'&&range(s)[1]<=Date.now())return setMsg('Giờ kết thúc đã qua. Hãy chọn giờ muộn hơn.')
    save(table,{...s,tasks_json:tasks.split('\n').map(x=>x.trim()).filter(Boolean)
      .map(text=>({text,done:!!s.tasks_json.find(t=>t.text===text)?.done}))})
    back()
  }

  return <div className="h-full overflow-y-auto p-4 space-y-4 pb-10">
    <div className="flex justify-between">
      <button className="text-blue" onClick={back}>Huỷ</button>
      <button className="text-blue font-bold" onClick={submit}>Lưu</button>
    </div>
    {msg&&<p className="text-orange">{msg}</p>}

    <h2 className="font-semibold">Thời gian và màu sắc</h2>
    <div className="card space-y-3">
      {f('title',{placeholder:'Tên khung giờ'})}
      <div className="space-y-3">
  <div className="rounded-2xl p-3 bg-[#007AFF]/[0.07] [&_select]:bg-card">
    <Time24 label="Bắt đầu" value={s.start_time.slice(0,5)} onChange={setStart}/>
  </div>
  <div className="rounded-2xl p-3 bg-[#5856D6]/[0.07] [&_select]:bg-card">
    <Time24 label="Kết thúc" value={s.end_time.slice(0,5)} onChange={v=>set({...s,end_time:v})}/>
  </div>
</div>
      <p className="font-semibold" style={{color:s.color_hex}}>{period(s.start_time).name}</p>
      <div className="grid grid-cols-6 gap-3 justify-items-center">
        {COLORS.map(c=><button key={c} type="button" aria-label={'Chọn màu '+c} aria-pressed={s.color_hex===c}
          onClick={()=>set({...s,color_hex:c})} style={{background:c}}
          className={`w-10 h-10 rounded-full ${s.color_hex===c?'ring-4 ring-ink':''}`}/>)}
      </div>
    </div>

    <h2 className="font-semibold">Video và câu động lực</h2>
    <div className="card space-y-2">
      {f('youtube_url',{placeholder:'Link YouTube',inputMode:'url'})}
      {f('quote',{placeholder:'Câu động lực'})}
    </div>

    <h2 className="font-semibold">Danh sách việc</h2>
    <div className="card">
      <textarea className="field" rows="6" placeholder="Mỗi dòng một việc" value={tasks} onChange={e=>setTasks(e.target.value)}/>
    </div>
    <button className="w-full py-3 text-orange" onClick={()=>{remove(table,s.id);back()}}>Xoá khung giờ</button>
  </div>
}
