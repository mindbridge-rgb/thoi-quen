// Chạy mỗi phút: tìm khung giờ đến hạn và đẩy thông báo
import {createClient} from '@supabase/supabase-js'
import webpush from 'web-push'
export const config={schedule:'* * * * *'}
const GRACE_MIN=10 // giữ giống src/store.js
const WINDOW_MIN=5 // vẫn gửi nếu máy chủ chạy trễ tối đa chừng này phút
// Sửa câu nhắc, câu mắng ở đây
const TEXT={
 start:s=>({title:'⏰ Đến giờ: '+s.title,body:s.quote||'Làm ngay đi, đừng lướt nữa!',url:'/'}),
 end:s=>({title:'Hết giờ: '+s.title,body:'Vào chấm điểm ngay. Làm được bao nhiêu phần trăm?',url:'/?action=review'}),
 late:s=>({title:'😡 Lại trốn hả? '+s.title,body:'Quá hạn chấm điểm rồi. Hứa cho nhiều rồi để đó à? Mở app ra!',url:'/'})}
// đổi giờ địa phương của người dùng thành mốc thời gian chuẩn
export function toTime(date,time,tz){
 const guess=Date.parse(`${date}T${time.slice(0,5)}:00Z`)
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(guess).map(x=>[x.type,x.value]))
 return guess-(Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`)-guess)}
export function due(s,tz,now){
 const a=toTime(s.date,s.start_time,tz);let b=toTime(s.date,s.end_time,tz);if(b<=a)b+=864e5
 return Object.entries({start:a,end:b,late:b+GRACE_MIN*60000}).filter(([,t])=>now>=t&&now-t<WINDOW_MIN*60000)}
export default async()=>{
 const env=process.env,sb=createClient(env.VITE_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY),now=Date.now()
 const ok=({data,error})=>{if(error)throw new Error(error.message);return data}
 const subs=ok(await sb.from('push_subs').select('*'));if(!subs.length)return new Response('no devices')
 const dates=[-2,-1,0,1].map(d=>new Date(now+d*864e5).toISOString().slice(0,10))
 const slots=ok(await sb.from('daily_slots').select('*').in('date',dates))
 webpush.setVapidDetails(env.URL,env.VITE_VAPID_PUBLIC_KEY,env.VAPID_PRIVATE_KEY)
 await Promise.all(subs.flatMap(d=>slots.flatMap(s=>due(s,d.tz,now)
  // khung đã chấm điểm thì thôi; khung bị app tự tính 0% vẫn mắng
  .filter(([kind])=>s.status==='pending'||(kind==='late'&&s.is_auto_failed))
  .map(async([kind,t])=>{const key=`${s.id}|${kind}|${t}|${d.endpoint}`
   if((await sb.from('notify_log').insert({key})).error)return // đã gửi rồi
   try{await webpush.sendNotification(d.subscription,JSON.stringify(TEXT[kind](s)),{TTL:600,urgency:'high'})}
   catch(e){console.error(e.statusCode,e.body)
    if(e.statusCode===404||e.statusCode===410)await sb.from('push_subs').delete().eq('endpoint',d.endpoint)
    else await sb.from('notify_log').delete().eq('key',key)}}))))
 return new Response('ok')}
