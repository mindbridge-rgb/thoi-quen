// Đổi link rút gọn TikTok/Facebook thành link đầy đủ.
// Chỉ đi theo chuyển hướng trong các tên miền này để hàm không bị dùng làm proxy.
const ALLOWED=['tiktok.com','facebook.com','fb.watch']
const allowed=u=>u.protocol==='https:'&&ALLOWED.some(d=>u.hostname===d||u.hostname.endsWith('.'+d))
export default async req=>{
 try{let url=new URL(new URL(req.url).searchParams.get('url'))
  if(!allowed(url))return Response.json({error:'bad url'},{status:400})
  for(let i=0;i<5;i++){
   const r=await fetch(url,{redirect:'manual',headers:{'user-agent':'Mozilla/5.0'},signal:AbortSignal.timeout(4000)})
   const to=r.headers.get('location');if(!to)break
   const next=new URL(to,url)
   if(!allowed(next)||next.pathname.startsWith('/login'))break
   url=next}
  return Response.json({url:url.href})
 }catch{return Response.json({error:'failed'},{status:400})}}
