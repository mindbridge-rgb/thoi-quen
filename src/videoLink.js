// Nhận diện link YouTube, TikTok, Facebook
const hostIs=(h,d)=>h===d||h.endsWith('.'+d)
export function cleanUrl(text){
 // lấy link đầu tiên trong đoạn dán vào (app hay chèn kèm chữ)
 const t=(text||'').trim(),m=t.match(/https?:\/\/\S+/i)?.[0]||(/^[\w.-]+\.[a-z]{2,}\/\S*$/i.test(t)?'https://'+t:'')
 return m.replace(/^http:/i,'https:')}
export function parseVideo(text){
 const url=cleanUrl(text);let u
 try{u=new URL(url)}catch{return null}
 const h=u.hostname.toLowerCase(),path=u.pathname
 if(hostIs(h,'youtube.com')||h==='youtu.be'){
  const id=url.match(/(?:youtu\.be\/|[?&]v=|shorts\/|live\/|embed\/)([\w-]{11})/)?.[1]
  return id?{name:'YouTube',url:'https://youtube.com/watch?v='+id,thumb:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`,embed:`https://www.youtube.com/embed/${id}?playsinline=1`,short:false}:null}
 if(hostIs(h,'tiktok.com')){
  const id=path.match(/\/(?:video|photo|player\/v1)\/(\d+)/)?.[1]
  return{name:'TikTok',url,embed:id?`https://www.tiktok.com/player/v1/${id}`:null,vertical:true,short:!id}}
 if(hostIs(h,'facebook.com')||h==='fb.watch'){
  const short=h==='fb.watch'||path.startsWith('/share/')
  const video=!short&&(/\/(videos|reel)\//.test(path)||(/^\/(watch|video\.php)/.test(path)&&u.searchParams.has('v')))
  const vertical=path.startsWith('/reel/')
  return{name:'Facebook',url,embed:video?'https://www.facebook.com/plugins/video.php?show_text=false&href='+encodeURIComponent(url):null,vertical,short}}
 return null}
// Link rút gọn không chứa mã video, phải hỏi máy chủ để lấy link đầy đủ
export async function resolveVideo(text){
 const v=parseVideo(text)
 if(!v?.short)return cleanUrl(text)
 try{const r=await fetch('/.netlify/functions/resolve?url='+encodeURIComponent(v.url),{signal:AbortSignal.timeout?.(6000)})
  const {url}=await r.json();if(parseVideo(url))return url}catch{}
 return v.url}
