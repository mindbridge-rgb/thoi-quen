const PARTS={'Sáng':[6,12],'Chiều':[13,18],'Tối':[18,24]}
const two=n=>String(n).padStart(2,'0')
const hm=m=>two(Math.floor(m/60))+':'+two(m%60)
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5))
export default function TimeRange({s,set}){
 const start=mins(s.start_time),end=mins(s.end_time)
 const name=Object.keys(PARTS).find(k=>start>=PARTS[k][0]*60&&start<PARTS[k][1]*60)
 const [from,to]=name?PARTS[name]:[0,24]
 // các mốc cách nhau 15 phút từ a đến b
 const times=(a,b)=>{const l=[];for(let m=Math.ceil(a/15)*15;m<=b;m+=15)l.push(m);return l}
 const save=(a,b)=>set({...s,start_time:hm(a),end_time:hm(b>a?b:Math.min(a+60,to*60))})
 const select=(value,options,onChange,label)=><select aria-label={label} className="field" value={value} onChange={e=>onChange(Number(e.target.value))}>{options.map(n=><option key={n} value={n}>{two(n)}</option>)}</select>
 const picker=(label,now,allowed,change)=>{
  const all=allowed.includes(now)?allowed:[...allowed,now].sort((a,b)=>a-b) // giữ giờ lẻ đã lưu từ trước
  const h=Math.floor(now/60),minutesOf=x=>all.filter(t=>Math.floor(t/60)===x).map(t=>t%60)
  return <div className="flex items-center gap-2"><span className="w-20 shrink-0">{label}</span>
   {select(h,[...new Set(all.map(t=>Math.floor(t/60)))],x=>{const m=minutesOf(x);change(x*60+(m.includes(now%60)?now%60:m[0]))},'Giờ '+label)}
   <span>:</span>
   {select(now%60,minutesOf(h),m=>change(h*60+m),'Phút '+label)}</div>}
 return <>
  <div className="grid grid-cols-3 gap-2">{Object.keys(PARTS).map(k=><button type="button" key={k} onClick={()=>save(PARTS[k][0]*60,PARTS[k][1]*60)} className={'rounded-xl py-2 font-semibold '+(k===name?'bg-blue text-white':'bg-bg')}>{k}</button>)}</div>
  {picker('Bắt đầu',start,times(from*60,to*60-15),v=>save(v,end))}
  {picker('Kết thúc',end,times(start+1,to*60),v=>set({...s,end_time:hm(v)}))}
 </>}
