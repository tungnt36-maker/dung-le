/* Phần nối Dựng Lẹ với điện thoại: gọi AI bằng key của chính máy này, lưu video, chép chữ. */
(()=>{
const A=window.DungLeAndroid;
const err=(code,m)=>Object.assign(Error(m||code),{code});
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>j(f.error);f.readAsDataURL(b)});
const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data],{type:'text/plain'});
 if(A){const id=A.moFile(filename,b.type||'application/octet-stream');if(!id)throw err('loi');try{for(let p=0;p<b.size;p+=1572864)if(!A.ghi(id,await b64(b.slice(p,p+1572864))))throw err('loi');if(!A.xong(id))throw err('loi')}catch(e){A.huy(id);throw e}return}
 const f=new File([b],filename,{type:b.type||'video/mp4'});
 if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')throw err('declined')}}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};
window.claude={use:async n=>n==='downloads'?downloads:n==='sample'&&DLAI.co()?DLAI.sample:null};
if(A)try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{A.chep(String(t))}}})}catch(e){}

addEventListener('DOMContentLoaded',()=>{const $=i=>document.getElementById(i),d=$('dAI'),m=$('kMsg'),{H,TT}=DLAI;let h,sua=0;
 const nut=()=>{const s=DLAI.doc();$('batAI').textContent=s.k[s.chon]?'AI: '+H[s.chon].ten:'Bật AI'};
 const ve=()=>{const s=DLAI.doc(),x=H[h],co=s.k[h];nut();
  $('kHang').innerHTML=TT.map(i=>`<button type="button" data-h="${i}" aria-pressed="${i===h}">${H[i].ten}${s.k[i]?' ✓':''}</button>`).join('');for(const b of $('kHang').children)b.onclick=()=>{if($('kLuu').disabled)return;h=b.dataset.h;sua=0;m.textContent='';ve()};
  $('kTen').textContent='Khóa '+x.ten;$('kKey').placeholder=x.o;if(!sua)$('kKey').value=co||'';$('kLay').href=x.link;$('kLay').textContent='Lấy khóa ở '+x.web;$('kGhi').textContent=x.ghi;
  $('kXoa').hidden=!co;$('kLuu').textContent=co&&$('kKey').value.trim()===co?(s.chon===h?'Thử lại':'Dùng '+x.ten):'Lưu và thử';
  const ds=s.ds[h]||[],au=x.chon(ds)[0];$('kMauO').hidden=!co||!ds.length;$('kMau').innerHTML=`<option value="">Tự chọn (${au})</option>`+ds.map(i=>`<option${s.m[h]===i?' selected':''}>${i}</option>`).join('');
  $('kTuO').hidden=TT.filter(i=>s.k[i]).length<2;$('kTu').checked=!!s.tu};
 nut();$('kKey').oninput=()=>{sua=1;const g=DLAI.doan($('kKey').value.trim());if(g&&g!==h){h=g;m.textContent='Đây là khóa '+H[g].ten+', app đã chuyển sang đúng ô.'}ve()};
 $('kMau').onchange=()=>{const s=DLAI.doc();if($('kMau').value)s.m[h]=$('kMau').value;else delete s.m[h];DLAI.ghi(s);m.textContent='Đã đổi mẫu AI. Bấm Thử lại để chắc là chạy được.'};
 $('kTu').onchange=()=>{const s=DLAI.doc();s.tu=$('kTu').checked;DLAI.ghi(s)};
 $('batAI').onclick=()=>{h=DLAI.doc().chon;sua=0;m.textContent='';ve();d.showModal()};$('kDong').onclick=()=>d.close();
 $('kXoa').onclick=()=>{const s=DLAI.doc();delete s.k[h];delete s.m[h];delete s.ds[h];DLAI.ghi(s);sua=0;m.textContent='Đã xóa khóa '+H[h].ten+' khỏi máy này.';ve()};
 $('kLuu').onclick=async()=>{const k=$('kKey').value.trim(),b=$('kLuu'),i=h;if(k.length<20||/\s/.test(k))return m.textContent='Khóa chưa đủ. Chép lại cả dòng rồi dán vào nhé.';b.disabled=$('kKey').disabled=true;m.textContent='Đang gửi thử một ảnh nhỏ cho '+H[i].ten+'…';
  try{const r=await DLAI.thu(i,k),s=DLAI.doc();s.k[i]=k;s.ds[i]=r.ds;s.chon=i;DLAI.ghi(s);sua=0;m.textContent=r.thay?`Chạy tốt. ${H[i].ten} đọc được ảnh, trả lời sau ${r.giay.toFixed(1).replace('.',',')} giây (${r.mau}).`:`${H[i].ten} trả lời được nhưng đọc sai ảnh thử (${r.mau}). Nên chọn mẫu khác.`}
  catch(e){m.textContent=DLAI.loiNoi(i,e.code,e.message).replace(' Bấm AI ở góc trên để sửa.','')}finally{b.disabled=$('kKey').disabled=false;ve()}};
 /* iPhone mở bằng Safari: chỉ chỗ cài */
 const ios=/iPhone|iPad/.test(navigator.userAgent),cai=matchMedia('(display-mode:standalone)').matches||navigator.standalone;let moi;
 const cd=$('caiDat');if(!A&&!cai){addEventListener('beforeinstallprompt',e=>{e.preventDefault();moi=e;cd.hidden=false});if(ios)cd.hidden=false;cd.onclick=async()=>{if(moi){moi.prompt();moi=null;cd.hidden=true}else $('dCai').showModal()}}$('cDong').onclick=()=>$('dCai').close();
 if(!A&&'serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost'){const cu=navigator.serviceWorker?.controller;navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(cu){const t=$('toast');t.textContent='Có bản mới. Đóng hẳn app rồi mở lại để dùng.';t.hidden=false;setTimeout(()=>t.hidden=true,8000)}})}
 navigator.storage?.persist?.().catch(()=>{});
});
})();
