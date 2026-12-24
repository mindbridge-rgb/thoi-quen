// Lưu thiết bị nhận thông báo, rồi gửi ngay 1 thông báo thử
import {createClient} from '@supabase/supabase-js'
import webpush from 'web-push'
const env=process.env
export default async req=>{
 try{if(req.method!=='POST')return Response.json({error:'Sai phương thức.'},{status:405})
  const {code,subscription,tz}=await req.json()
  if(!env.PUSH_CODE||code!==env.PUSH_CODE)return Response.json({error:'Sai mã bật thông báo.'},{status:401})
  if(!subscription?.endpoint?.startsWith('https://'))return Response.json({error:'Thiếu thông tin thiết bị.'},{status:400})
  const sb=createClient(env.VITE_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY)
  const {error}=await sb.from('push_subs').upsert({endpoint:subscription.endpoint,subscription,tz})
  if(error)throw new Error(error.message)
  webpush.setVapidDetails(env.URL,env.VITE_VAPID_PUBLIC_KEY,env.VAPID_PRIVATE_KEY)
  await webpush.sendNotification(subscription,JSON.stringify({title:'Đã bật thông báo',body:'Đến giờ là mình nhắc, đừng có trốn.',url:'/'}))
  return Response.json({ok:true})
 }catch(e){console.error(e);return Response.json({error:e.message},{status:500})}}
