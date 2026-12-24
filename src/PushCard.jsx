import {useState} from 'react'
const key=import.meta.env.VITE_VAPID_PUBLIC_KEY
const bytes=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
export default function PushCard(){
 const [code,setCode]=useState(''),[msg,setMsg]=useState('')
 const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
 const enable=async()=>{try{
   if(!key)return setMsg('Thiếu VITE_VAPID_PUBLIC_KEY trên Netlify.')
   if(await Notification.requestPermission()!=='granted')return setMsg('Bạn chưa cho phép thông báo. Vào Cài đặt iPhone > Thông báo để bật.')
   setMsg('Đang bật…')
   const reg=await navigator.serviceWorker.ready
   const subscription=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(key)})
   const r=await fetch('/.netlify/functions/subscribe',{method:'POST',body:JSON.stringify({code,subscription,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})})
   const data=await r.json().catch(()=>({}))
   setMsg(r.ok?'Đã bật. Bạn sẽ nhận một thông báo thử.':'Lỗi: '+(data.error||r.status))
  }catch(e){setMsg('Không bật được: '+e.message)}}
 return <div className="card space-y-2"><h2 className="font-semibold">Thông báo nhắc giờ</h2>
  {supported?<><input className="field" type="password" placeholder="Mã bật thông báo" value={code} onChange={e=>setCode(e.target.value)}/>
   <button className="btn w-full" disabled={!code} onClick={enable}>Bật thông báo</button></>
  :<p>Trên iPhone: mở trang này bằng Safari, bấm Chia sẻ, chọn “Thêm vào MH chính”, rồi mở app từ biểu tượng đó.</p>}
  {msg&&<p>{msg}</p>}</div>}
