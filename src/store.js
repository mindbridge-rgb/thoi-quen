import {createClient} from '@supabase/supabase-js'
import {useSyncExternalStore} from 'react'
const {VITE_SUPABASE_URL:url,VITE_SUPABASE_ANON_KEY:key}=import.meta.env
export const sb=url&&key?createClient(url,key):null
const TABLES=['punishment_audios','templates','template_slots','daily_slots']
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
let db=read('db',{}),dirty=read('dirty',{})
TABLES.forEach(t=>{db[t]??=[];dirty[t]??={}})
const subs=new Set()
const emit=()=>{db={...db};localStorage.setItem('db',JSON.stringify(db));localStorage.setItem('dirty',JSON.stringify(dirty));subs.forEach(f=>f())}
export const useDB=()=>useSyncExternalStore(f=>(subs.add(f),()=>subs.delete(f)),()=>db)
export const getDB=()=>db
export function save(t,row){db[t]=[...db[t].filter(x=>x.id!==row.id),row];dirty[t][row.id]=row;emit();push()}
export function remove(t,id){db[t]=db[t].filter(x=>x.id!==id);dirty[t][id]=null;emit();push()}
let chain=Promise.resolve()
export function push(){return chain=chain.then(async()=>{if(!sb)return
 for(const t of TABLES)for(const [id,row] of Object.entries(dirty[t])){
  const {error}=row?await sb.from(t).upsert(row):await sb.from(t).delete().eq('id',id)
  if(!error&&dirty[t][id]===row)delete dirty[t][id]}
 emit()}).catch(()=>{})}
export async function sync(){await push();if(!sb)return
 for(const t of TABLES){const {data,error}=await sb.from(t).select('*');if(error)continue
  const m=new Map(data.map(r=>[r.id,r]));for(const [id,r] of Object.entries(dirty[t]))r?m.set(id,r):m.delete(id)
  db[t]=[...m.values()]}
 emit()}
const p=n=>String(n).padStart(2,'0')
export const day=(d=new Date())=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`
export const range=s=>{const a=new Date(`${s.date}T${s.start_time.slice(0,5)}:00`),b=new Date(`${s.date}T${s.end_time.slice(0,5)}:00`);if(b<=a)b.setDate(b.getDate()+1);return[a,b]}
export const GRACE_MIN=10 // số phút được chấm sau khi hết giờ; 0 = tính 0% ngay
export function autoFail(){const late=db.daily_slots.filter(s=>s.status==='pending'&&Date.now()>+range(s)[1]+GRACE_MIN*60000)
 late.forEach(s=>save('daily_slots',{...s,score_percent:0,status:'failed',is_auto_failed:true}));return late}
// Trả về {added, skipped}: số khung đã thêm và số khung bị bỏ qua (đã qua giờ hoặc trùng khung đã chấm)
export function applyTemplate(tid,days){const now=new Date();let added=0,skipped=0
 for(const date of days){const old=db.daily_slots.filter(s=>s.date===date)
  old.filter(s=>s.status==='pending').forEach(s=>remove('daily_slots',s.id))
  db.template_slots.filter(s=>s.template_id===tid).forEach(({id,template_id,sort_order,...s})=>{
   const row={...s,id:crypto.randomUUID(),date,status:'pending',score_percent:null,is_auto_failed:false,tasks_json:s.tasks_json.map(x=>({...x,done:false}))}
   if(range(row)[1]>now&&!old.some(o=>o.status!=='pending'&&o.start_time===s.start_time)){save('daily_slots',row);added++}else skipped++})}
 return{added,skipped}}
