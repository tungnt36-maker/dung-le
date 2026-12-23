/* Nối Dựng Lẹ với Claude, Gemini hoặc ChatGPT bằng khóa của chính máy này.
   Khóa nằm trong máy, chỉ gửi thẳng tới đúng hãng đã cấp nó. Tên mẫu AI đổi liên tục nên app hỏi hãng xem khóa dùng được mẫu nào rồi tự chọn. */
(()=>{
const err=(code,m)=>Object.assign(Error(m||code),{code});
const doc=()=>{let s={};try{s=JSON.parse(localStorage.dungle_ai||'{}')}catch(e){}s.k=s.k||{};s.m=s.m||{};s.ds=s.ds||{};try{const cu=localStorage.dungle_key;if(cu&&!s.k.claude){s.k.claude=cu;s.chon=s.chon||'claude'}}catch(e){}if(!s.k[s.chon])s.chon=TT.find(h=>s.k[h])||s.chon||'gemini';return s};
const ghi=s=>{localStorage.dungle_ai=JSON.stringify(s);try{delete localStorage.dungle_key}catch(e){}};
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>j(f.error);f.readAsDataURL(b)});
const nghi=(ms,sg)=>new Promise((r,j)=>{const k=setTimeout(r,ms);sg?.addEventListener('abort',()=>{clearTimeout(k);j(err('cancelled'))},{once:true})});
/* so số hiệu: 3.10 mới hơn 3.9 */
const so=v=>{const[a,b]=String(v).split(/[.-]/);return a*1000+(+b||0)},moi=(ds,re)=>ds.map(x=>[x,re.exec(x)]).filter(x=>x[1]).sort((a,b)=>so(b[1][1])-so(a[1][1])).map(x=>x[0]);
async function mang(url,o,sg){
 const c=new AbortController(),dung=()=>c.abort();if(sg?.aborted)throw err('cancelled');sg?.addEventListener('abort',dung);let het=0;const k=setTimeout(()=>{het=1;c.abort()},24e4);
 try{const r=await fetch(url,{...o,signal:c.signal,referrerPolicy:'strict-origin-when-cross-origin'}),j=await r.json().catch(()=>({}));return{ok:r.ok,st:r.status,j,cho:+r.headers.get('retry-after')||0}}
 catch(e){throw err(sg?.aborted?'cancelled':het?'lau':'mat_mang')}finally{clearTimeout(k);sg?.removeEventListener('abort',dung)}}

const H={
claude:{ten:'Claude',o:'sk-ant-...',link:'https://platform.claude.com/settings/keys',web:'platform.claude.com',ghi:'Cần nạp tiền trước khi dùng.',tien:'platform.claude.com',san:['claude-sonnet-5-6'],
 loc:d=>d.filter(x=>/^claude-/.test(x)),chon(d){const s=d.filter(x=>/^claude-sonnet-/.test(x));return s.length?[...new Set([s.includes(this.san[0])?this.san[0]:s[0],...s])]:this.san},
 async ds(k,sg){const r=await mang('https://api.anthropic.com/v1/models?limit=100',{headers:this.dau(k)},sg);if(!r.ok)throw this.loi(r);return(r.j.data||[]).map(x=>x.id)},
 dau:k=>({'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}),
 loi(r){const m=r.j.error?.message||'';return err(r.st===401||r.st===403?'sai_key':/credit|billing/i.test(m)?'het_tien':r.st===429?'rate_limited':r.st===404?'mau':r.st>=500?'ban':r.st===413?'nang':'loi',m)},
 async goi(k,mau,chu,anh,o){const c=anh.map(a=>({type:'image',source:{type:'base64',media_type:a.t,data:a.d}}));c.push({type:'text',text:chu});
  const r=await mang('https://api.anthropic.com/v1/messages',{method:'POST',headers:this.dau(k),body:JSON.stringify({model:mau,max_tokens:16000,messages:[{role:'user',content:c}]})},o.signal);if(!r.ok)throw Object.assign(this.loi(r),{cho:r.cho});
  if(r.j.stop_reason==='refusal')throw err('refused');if(r.j.stop_reason==='max_tokens')throw err('dai');return(r.j.content||[]).filter(x=>x.type==='text').map(x=>x.text).join('')}},

gemini:{ten:'Gemini',o:'Dán khóa Google AI Studio',link:'https://aistudio.google.com/apikey',web:'Google AI Studio',ghi:'Có gói miễn phí, giới hạn số lượt. Ở gói miễn phí, Google được dùng nội dung gửi lên để cải thiện sản phẩm, nên đừng dùng cho clip có mặt khách hay giấy tờ.',tien:'Google AI Studio',san:['gemini-3.8-flash','gemini-flash-latest'],
 loc:d=>d.filter(x=>/^gemini-/.test(x)&&!/image|tts|live|audio|embed|robot|computer|transcribe|translate|nano|omni|customtools|video/.test(x)),
 chon(d){const f=moi(d,/^gemini-(\d+(?:\.\d+)?)-flash$/),l=moi(d,/^gemini-(\d+(?:\.\d+)?)-flash-lite$/),c=[...f.slice(0,2),...l.slice(0,1)];return c.length?c:d.includes('gemini-flash-latest')?['gemini-flash-latest']:this.san},
 async ds(k,sg){const r=await mang('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000',{headers:{'x-goog-api-key':k}},sg);if(!r.ok)throw this.loi(r);return(r.j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>x.name.replace('models/',''))},
 loi(r){const e=r.j.error||{},m=e.message||'',ct=JSON.stringify(e.details||'')+m;
  if(/API.?key not valid|API_KEY_INVALID|API key expired/i.test(ct)||r.st===401)return err('sai_key',m);if(/location is not supported/i.test(m))return err('vung',m);
  if(r.st===429){const g=/"retryDelay":"([\d.]+)s"/.exec(ct),x=err(/credits? (are |is )?depleted|prepay/i.test(m)?'het_tien':/PerDay|per day|limit: 0/i.test(ct)?'het_ngay':'rate_limited',m);x.cho=g?+g[1]:0;return x}
  return err(r.st===403?'quyen':r.st===404?'mau':r.st>=500?'ban':r.st===413?'nang':'loi',m)},
 async goi(k,mau,chu,anh,o){const p=anh.map(a=>({inlineData:{mimeType:a.t,data:a.d}}));p.push({text:chu});
  const r=await mang('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(mau)+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents:[{role:'user',parts:p}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:32000}})},o.signal);if(!r.ok)throw this.loi(r);
  const c=r.j.candidates?.[0],t=(c?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join('');if(r.j.promptFeedback?.blockReason||/SAFETY|PROHIBITED|BLOCKLIST|SPII|RECITATION/.test(c?.finishReason||''))throw err('refused');if(c?.finishReason==='MAX_TOKENS')throw err('dai');return t}},

gpt:{ten:'ChatGPT',o:'sk-...',link:'https://platform.openai.com/api-keys',web:'platform.openai.com',ghi:'Cần nạp tiền ở trang API. Gói ChatGPT Plus trả hằng tháng là khoản riêng, không dùng thay được.',tien:'platform.openai.com',san:['gpt-6.1-terra','gpt-6.2-sol'],
 loc:d=>d.filter(x=>/^gpt-\d+(\.\d+)?(-(terra|sol|luna|astra|mini|nano))?$/.test(x)),
 chon(d){const c=[...moi(d,/^gpt-(\d+(?:\.\d+)?)-terra$/).slice(0,1),...moi(d,/^gpt-(\d+(?:\.\d+)?)-sol$/).slice(0,1),...moi(d,/^gpt-(\d+(?:\.\d+)?)-luna$/).slice(0,1)];return c.length?c:this.san},
 async ds(k,sg){const r=await mang('https://api.openai.com/v1/models',{headers:{authorization:'Bearer '+k}},sg);if(!r.ok)throw this.loi(r);return(r.j.data||[]).map(x=>x.id)},
 loi(r){const e=r.j.error||{},m=e.message||'',c=(e.code||'')+' '+(e.type||'');
  return err(r.st===401?'sai_key':/insufficient_quota|credit_balance|billing|spend/i.test(c)?'het_tien':/unsupported_country/i.test(c)?'vung':r.st===429?'rate_limited':/model_not_found/.test(c)||r.st===404?'mau':r.st===403?'quyen':r.st>=500?'ban':r.st===413?'nang':'loi',m)},
 async goi(k,mau,chu,anh,o){const c=anh.map(a=>({type:'input_image',image_url:'data:'+a.t+';base64,'+a.d}));c.push({type:'input_text',text:chu});
  const than={model:mau,store:false,max_output_tokens:32000,input:[{role:'user',content:c}]};if(!/mảng JSON/.test(chu))than.text={format:{type:'json_object'}};
  const r=await mang('https://api.openai.com/v1/responses',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+k},body:JSON.stringify(than)},o.signal);if(!r.ok)throw Object.assign(this.loi(r),{cho:r.cho});
  const q=(r.j.output||[]).filter(x=>x.type==='message').flatMap(x=>x.content||[]);if(q.some(x=>x.type==='refusal')||r.j.incomplete_details?.reason==='content_filter')throw err('refused');if(r.j.status==='incomplete')throw err('dai');return q.filter(x=>x.type==='output_text').map(x=>x.text).join('')}}};
const TT=['gemini','gpt','claude'];

const layJson=t=>{t=t.replace(/```(?:json)?/g,'');for(const m of t.matchAll(/[{[]/g)){const z=t.lastIndexOf(m[0]==='{'?'}':']');if(z>m.index)try{return JSON.parse(t.slice(m.index,z+1))}catch(e){}if(m.index>400)break}throw err('json')};
const loiNoi=(h,c,m)=>{const t=H[h].ten;return({sai_key:`Khóa ${t} không đúng hoặc đã bị khóa. Bấm AI ở góc trên để sửa.`,quyen:`Khóa ${t} này chưa được cấp quyền gọi AI. Tạo khóa mới với đủ quyền rồi thử lại.`,het_tien:`Tài khoản ${t} hết tiền hoặc chạm hạn mức chi. Kiểm tra ở ${H[h].tien}.`,het_ngay:`${t} hết lượt miễn phí hôm nay. Mai dùng tiếp, hoặc đổi sang AI khác.`,rate_limited:`${t} đang hết lượt. Đợi một phút rồi thử lại.`,ban:`${t} đang quá tải. Đợi một phút rồi thử lại.`,mat_mang:`Không nối được tới ${t}. Kiểm tra mạng rồi thử lại.`,lau:`${t} trả lời quá lâu nên app đã dừng. Thử lại nhé.`,vung:`${t} chưa mở cho nơi bạn đang nối mạng.`,mau:`Khóa ${t} không dùng được mẫu AI này. Bấm AI ở góc trên, chọn mẫu khác.`,refused:`${t} không nhận nội dung này. Sửa mô tả rồi thử lại.`,dai:`${t} trả lời dài quá nên bị cắt. Thử lại với ít clip hơn.`,nang:`Ảnh gửi đi nặng quá so với mức ${t} nhận. Thử với ít clip hơn.`,json:`${t} trả lời sai mẫu. Bấm lại lần nữa nhé.`})[c]||`${t} báo lỗi${m?': '+String(m).slice(0,140):'. Thử lại nhé.'}`};

/* Một hãng: thử lần lượt các mẫu hợp. Mẫu bị gỡ hoặc hết lượt thì sang mẫu kế; nghẽn ngắn thì chờ rồi gọi lại đúng một lần. */
async function hang(s,h,chu,anh,o){
 const x=H[h],k=s.k[h];let ds=s.ds[h]||[],ung=s.m[h]?[s.m[h]]:x.chon(ds),cuoi,moiDs=0;
 for(let i=0;i<ung.length;i++){let lai=0;for(;;){
  try{const t=await x.goi(k,ung[i],chu,anh,o);A.vua={h,mau:ung[i]};return layJson(t)}
  catch(e){cuoi=e;if(['cancelled','sai_key','quyen','het_tien','vung','refused','mat_mang','lau','nang'].includes(e.code))throw e;
   const cho=e.code==='json'?.1:e.code==='ban'?3:e.code==='rate_limited'?(e.cho||8):0;if(!lai&&cho&&cho<=35){lai=1;if(cho>1)o.bao?.(`${x.ten} đang nghẽn, ${Math.ceil(cho)} giây nữa app tự gọi lại…`);await nghi(cho*1000,o.signal);continue}
   break}}
  /* danh sách mẫu trong máy đã cũ: hỏi lại hãng một lần */
  if(cuoi.code==='mau'&&!moiDs&&!s.m[h]){moiDs=1;try{ds=x.loc(await x.ds(k,o.signal));const t=doc();t.ds[h]=ds;ghi(t);ung.push(...x.chon(ds).filter(m=>!ung.includes(m)))}catch(e){if(e.code==='cancelled')throw e}}}
 throw cuoi}
const sample={limits:async()=>({images:{maxCount:6}}),
 async json(chu,o={}){const anh=[];for(const i of o.images||[])anh.push({t:i.type||'image/jpeg',d:await b64(i)});
  const s=doc(),dv=[s.chon,...(s.tu?TT.filter(h=>h!==s.chon&&s.k[h]):[])];let dau;
  for(const h of dv){try{A.dang=h;if(dau)o.bao?.(`Chuyển sang ${H[h].ten}…`);return await hang(s,h,chu,anh,o)}catch(e){if(e.code==='cancelled')throw e;if(!e.vi)e.vi=loiNoi(h,e.code,e.message);dau=dau||e;if(e.code==='refused')break}}
  throw dau}};

const A=window.DLAI={H,TT,doc,ghi,loiNoi,sample,co:()=>{const s=doc();return!!s.k[s.chon]},ten:()=>H[doc().chon].ten,
 /* nhìn dạng khóa mà đoán hãng, dán nhầm ô cũng không sao */
 doan:k=>/^sk-ant-/.test(k)?'claude':/^sk-/.test(k)?'gpt':/^(AIza|AQ\.)/.test(k)?'gemini':null,
 /* thử thật: gửi một ảnh nhỏ và đòi đúng mẫu trả lời, y như lúc dựng */
 async thu(h,k){const x=H[h],s={k:{[h]:k},m:{},ds:{}};let ds=[];try{ds=x.loc(await x.ds(k))}catch(e){if(['sai_key','vung','mat_mang','lau'].includes(e.code)&&!(h==='gpt'&&/scope/i.test(e.message)))throw e}
  s.ds[h]=ds;const cu=doc();if(cu.m[h]&&ds.includes(cu.m[h]))s.m[h]=cu.m[h];
  const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,96,96);g.fillStyle='#d11';g.fillRect(16,16,64,64);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.8)),t=performance.now();
  const j=await hang(s,h,'Hình vuông trong ảnh màu gì? Trả về duy nhất JSON {"mau":"tên màu tiếng Việt"}',[{t:'image/jpeg',d:await b64(b)}],{});
  return{ds,mau:A.vua.mau,thay:/đỏ|red/i.test(j.mau||''),giay:(performance.now()-t)/1000}}};
})();
