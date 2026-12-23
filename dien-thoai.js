/* Phần nối Dựng Lẹ với điện thoại: gọi AI bằng key của chính máy này, lưu video, chép chữ. */
(()=>{
const A=window.DungLeAndroid,KEY='dungle_key',get=()=>{try{return localStorage[KEY]||''}catch(e){return''}};
const MODEL='claude-sonnet-5-6';
const err=(code,m)=>Object.assign(Error(m||code),{code});
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>j(f.error);f.readAsDataURL(b)});
async function goi(key,body,signal){let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:MODEL,...body})})}catch(e){throw err(e.name==='AbortError'?'cancelled':'mat_mang')}
 const j=await r.json().catch(()=>({}));if(r.ok)return j;const m=j.error?.message||'';throw err(r.status===401||r.status===403?'sai_key':r.status===429||r.status===529?'rate_limited':/credit|billing/i.test(m)?'het_tien':'loi',m)}
const layJson=t=>{t=t.replace(/```(?:json)?/g,'');const a=t.search(/[{[]/),z=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));if(a<0||z<a)throw err('loi');try{return JSON.parse(t.slice(a,z+1))}catch(e){throw err('loi')}};
const sample={limits:async()=>({images:{maxCount:6}}),
 async json(prompt,o={}){const c=[];for(const i of o.images||[])c.push({type:'image',source:{type:'base64',media_type:i.type||'image/jpeg',data:await b64(i)}});c.push({type:'text',text:prompt});
  const j=await goi(get(),{max_tokens:16000,messages:[{role:'user',content:c}]},o.signal);if(j.stop_reason==='refusal')throw err('refused');return layJson((j.content||[]).filter(x=>x.type==='text').map(x=>x.text).join(''))}};
const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data],{type:'text/plain'});
 if(A){const id=A.moFile(filename,b.type||'application/octet-stream');if(!id)throw err('loi');try{for(let p=0;p<b.size;p+=1572864)if(!A.ghi(id,await b64(b.slice(p,p+1572864))))throw err('loi');if(!A.xong(id))throw err('loi')}catch(e){A.huy(id);throw e}return}
 const f=new File([b],filename,{type:b.type||'video/mp4'});
 if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')throw err('declined')}}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};
window.claude={use:async n=>n==='downloads'?downloads:n==='sample'&&get()?sample:null};
if(A)try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{A.chep(String(t))}}})}catch(e){}

addEventListener('DOMContentLoaded',()=>{const $=i=>document.getElementById(i),d=$('dAI'),m=$('kMsg');
 const ve=()=>{$('batAI').textContent=get()?'AI: bật':'Bật AI';$('kXoa').hidden=!get()};ve();
 $('batAI').onclick=()=>{$('kKey').value=get();m.textContent='';ve();d.showModal()};$('kDong').onclick=()=>d.close();
 $('kXoa').onclick=()=>{try{delete localStorage[KEY]}catch(e){}$('kKey').value='';m.textContent='Đã xóa key khỏi máy này.';ve()};
 $('kLuu').onclick=async()=>{const k=$('kKey').value.trim();if(!/^sk-ant-/.test(k))return m.textContent='Key Claude bắt đầu bằng sk-ant-. Kiểm tra lại nhé.';const b=$('kLuu');b.disabled=true;m.textContent='Đang thử key…';
  try{await goi(k,{max_tokens:8,messages:[{role:'user',content:'Trả lời: ok'}]});localStorage[KEY]=k;m.textContent='Key chạy tốt. AI đã bật.'}
  catch(e){m.textContent={sai_key:'Key không đúng hoặc đã bị khóa.',het_tien:'Tài khoản API hết tiền. Nạp thêm ở platform.claude.com.',mat_mang:'Không có mạng. Thử lại khi có mạng.',rate_limited:'Claude đang quá tải. Đợi một phút rồi thử lại.'}[e.code]||'Chưa gọi được Claude: '+(e.message||'lỗi lạ')}finally{b.disabled=false;ve()}};
 /* iPhone mở bằng Safari: chỉ chỗ cài */
 const ios=/iPhone|iPad/.test(navigator.userAgent),cai=matchMedia('(display-mode:standalone)').matches||navigator.standalone;let moi;
 const h=$('caiDat');if(!A&&!cai){addEventListener('beforeinstallprompt',e=>{e.preventDefault();moi=e;h.hidden=false});if(ios)h.hidden=false;h.onclick=async()=>{if(moi){moi.prompt();moi=null;h.hidden=true}else $('dCai').showModal()}}$('cDong').onclick=()=>$('dCai').close();
 if(!A&&'serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost'){const cu=navigator.serviceWorker?.controller;navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(cu){const t=$('toast');t.textContent='Có bản mới. Đóng hẳn app rồi mở lại để dùng.';t.hidden=false;setTimeout(()=>t.hidden=true,8000)}})}
 navigator.storage?.persist?.().catch(()=>{});
});
})();
