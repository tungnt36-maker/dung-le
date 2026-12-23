{
/* ---------- tiện ích ---------- */
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), uid=()=>Math.random().toString(36).slice(2,9);
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const ic=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,4200)};
const confirmBox=m=>new Promise(r=>{$('askT').textContent=m;const d=$('ask');let ok=false;$('askY').onclick=()=>{ok=true;d.close()};$('askN').onclick=()=>d.close();d.onclose=()=>r(ok);d.showModal()});

/* ---------- dữ liệu ---------- */
const RATIO={'9:16':[1080,1920],'4:5':[1080,1350],'1:1':[1080,1080],'16:9':[1920,1080]};
const TR={cut:'Cắt thẳng',fade:'Mờ dần',slide:'Trượt',zoom:'Lao vào',flash:'Chớp sáng',wipe:'Quét ngang'};
const FX={auto:['Tự sáng','none'],none:['Gốc','none'],tuoi:['Tươi','saturate(1.35) contrast(1.06)'],am:['Ấm','sepia(.22) saturate(1.25)'],lanh:['Lạnh','hue-rotate(-12deg) saturate(1.05) brightness(1.04)'],phim:['Phim','contrast(1.18) saturate(.82)'],den:['Đen trắng','grayscale(1) contrast(1.1)']};
const BV='"Be Vietnam Pro",sans-serif';
const ST=[
 {n:'Sạch',f:`800 {}px ${BV}`,c:'#fff',sh:1,h:'#ffd84d',ka:'#ffd84d'},
 {n:'Nhấn khối',f:`800 {}px ${BV}`,c:'#fff',sh:1,h:'#ffd84d',k:'#ff5a2b'},
 {n:'Viền đậm',f:'400 {}px Anton,sans-serif',c:'#fff',s:'#0c0c0c',h:'#ffd84d',ka:'#ffd84d'},
 {n:'Băng giấy',f:`700 {}px ${BV}`,c:'#111',b:'#fff',h:'#d8390f'},
 {n:'Băng đen',f:`700 {}px ${BV}`,c:'#fff',b:'#000000c4',h:'#ffd84d'},
 {n:'Viết tay',f:'400 {}px Lobster,cursive',c:'#fff',sh:1,h:'#ffd84d'}];
const KIND={hook:'Câu mở đầu',gia:'Tem giá',cta:'Nút kêu gọi',y:'Ý chính',chu:'Chữ tự do'};
const MUS={vui:['Chợ sớm',120],sang:['Cửa kính',96],cuon:['Chốt đơn',128],chill:['Phin nhỏ giọt',84]};
const M=new Map();           // kho clip: id -> {id,name,kind,blob,el,dur,w,h,buf,env,poster}
const blank=()=>({name:'Video mới',ratio:'9:16',clips:[],cues:[],stickers:[],blurs:[],style:{n:0,size:76,y:66},music:{id:'vui',vol:40,duck:true},sfx:true,title:0,voice:{id:null,vol:110,speed:100,pitch:100,who:'f2'},brief:{},script:[],hooks:[],core:null,review:null,plan:null,planM:[],auto:false,post:{titles:[],cap:'',nen:'tiktok',bai:{},them:[],khoa:[],ghim:'',bia:'',trend:''},demo:false});
let P=blank(), sel=null, T=0, playing=false, tab='clip', past=[], future=[], last='';
const clip=(m,i,o,x={})=>({id:uid(),media:m,in:i,out:o,speed:1,vol:100,fit:'cover',zoom:100,x:50,y:50,fx:'auto',tr:'slide',kb:'in',...x});
const cd=c=>(c.out-c.in)/c.speed+(c.hold||0);
const starts=()=>{let t=0;return P.clips.map(c=>{const s=t;t+=cd(c);return s})};
const total=()=>P.clips.reduce((a,c)=>a+cd(c),0);

/* ---------- dự án mẫu: ảnh dựng 3D bằng Blender, giọng đọc do app tự tạo ---------- */
const ell=(g,x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const DV=[1.49,1.48,1.35,4.39], DS=['Từng giọt *phin*, thơm khắp nhà.','Thêm đá, thêm chút *sữa đặc*.','Hạt *rang mộc*, không tẩm bơ.','Túi 500g giá *129.000đ*. Bấm giỏ hàng nhé!'];
async function addDemo(){const f=async(n,id,name,kind)=>{const m=await load(id,name,kind,await(await fetch('demo/'+n)).blob());m.demo=true};
 await Promise.all([f('a.jpg','demo0','Phin nhỏ giọt','image'),f('b.jpg','demo1','Cà phê sữa đá','image'),f('c.jpg','demo2','Hạt rang mộc','image'),f('d.jpg','demo3','Túi thành phẩm','image'),f('voice.mp3','demoV','Giọng AI','audio')])}
function demoProject(){const p=blank(),K=['in','up','left','out'],TT=['cut','zoom','slide','fade'];let t=0;
 Object.assign(p,{name:'Cà phê phin',demo:true,clips:DV.map((d,i)=>clip('demo'+i,0,d+.35,{tr:TT[i],kb:K[i]})),brief:{ten:'Cà phê phin rang mộc 500g',diem:'Rang mộc, không tẩm bơ, thơm đậm',gia:'129.000đ',cta:'Bấm giỏ hàng'}});p.voice.id='demoV';p.music.id='chill';
 DV.forEach((d,i)=>{p.cues.push(...chunk(DS[i],t+.05,d));t+=d+.35});const l=t-DV[3]-.35;
 p.stickers=[{id:uid(),k:'hook',text:'Sáng nào cũng cần ly này',t:0,d:DV[0]+.3,x:50,y:13,size:70},{id:uid(),k:'gia',text:'129.000đ',t:l+.4,d:DV[3]-.1,x:50,y:16,size:92},{id:uid(),k:'cta',text:'Bấm giỏ hàng',t:l+.7,d:DV[3]-.4,x:50,y:78,size:54}];
 p.post=localPost(p.brief);return p}

/* ---------- nhập file ---------- */
let AC;const ac=()=>AC??=new (window.AudioContext||webkitAudioContext)({sampleRate:48000});
function envelope(b){const d=b.getChannelData(0),h=Math.round(b.sampleRate*.05),e=[];for(let i=0;i<d.length;i+=h){let s=0,n=0;for(let j=i;j<Math.min(d.length,i+h);j+=4){s+=d[j]*d[j];n++}e.push(Math.sqrt(s/n))}return e}
const ev=(el,n,ms=9000)=>new Promise((r,j)=>{const k=setTimeout(()=>j(Error('chờ quá lâu')),ms);el.addEventListener(n,()=>{clearTimeout(k);r()},{once:true});el.addEventListener('error',()=>{clearTimeout(k);j(Error('không đọc được'))},{once:true})});
const vid=url=>{const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.src=url;return v};
/* Safari trên iPhone không nạp hình khi clip chưa phát: phải gọi phát (tắt tiếng) rồi dừng, hoặc tua nhẹ, thì mới có hình */
let khoV;const san=(v,ms=15000)=>v.readyState>=2?Promise.resolve():new Promise((ok,no)=>{let xong=false;const E=['loadeddata','canplay','seeked','timeupdate'],
 het=e=>{if(xong)return;xong=true;clearTimeout(k);clearTimeout(g);clearInterval(q);for(const n of E)v.removeEventListener(n,xem);v.removeEventListener('error',loi);try{v.pause()}catch(x){}e?no(e):ok()},
 xem=()=>{if(v.readyState>=2)het()},loi=()=>het(Error('máy không mở được kiểu clip này')),
 thuc=()=>{if(xong)return;if(!khoV){khoV=document.createElement('div');khoV.setAttribute('aria-hidden','true');khoV.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;overflow:hidden;pointer-events:none';document.body.append(khoV)}khoV.append(v);while(khoV.children.length>8)khoV.firstChild.remove();
  const tua=()=>{if(!xong&&v.readyState<2)try{v.currentTime=.05}catch(x){}};try{v.play()?.catch(()=>{})}catch(x){}v.readyState>=1?tua():v.addEventListener('loadedmetadata',tua,{once:true})},
 g=setTimeout(thuc,350),q=setInterval(xem,200),k=setTimeout(()=>het(Error('chờ nạp hình quá lâu')),ms);for(const n of E)v.addEventListener(n,xem);v.addEventListener('error',loi)});
/* đường dự phòng: trình phát không chịu nạp thì tự giải mã một khung để lấy ảnh và kích thước */
async function moTay(m){const B=await import(MBURL),i=new B.Input({source:new B.BlobSource(m.blob),formats:B.ALL_FORMATS}),t=await i.getPrimaryVideoTrack();if(!t||!await t.canDecode())throw Error('máy không giải mã được kiểu clip này');m.dur=await i.computeDuration();const a=await t.getFirstTimestamp(),f=await new B.CanvasSink(t).getCanvas(a+Math.min(.4,m.dur/3))||await new B.CanvasSink(t).getCanvas(a);if(!f)throw Error('không lấy được hình');m.w=f.canvas.width;m.h=f.canvas.height;const c=mk(m.w,m.h);c.getContext('2d').drawImage(f.canvas,0,0);m.bmp0=c}
const seekTo=async(v,t)=>{if(Math.abs(v.currentTime-t)<.001&&v.readyState>1)return;const p=ev(v,'seeked');v.currentTime=t;await p};
/* đo sáng của clip rồi tính lượng nâng: vùng tối và giữa lên, vùng sáng không cháy, màu tươi hơn chút */
function tone(c){const x=mk(48,64).getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,48,64);const d=x.getImageData(0,0,48,64).data,L=[];let sat=0;for(let i=0;i<d.length;i+=4){const a=Math.max(d[i],d[i+1],d[i+2]),b=Math.min(d[i],d[i+1],d[i+2]);L.push((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255);sat+=a?(a-b)/a:0}L.sort((a,b)=>a-b);const m=L[L.length>>1],hi=L[Math.floor(L.length*.92)],lo=L[Math.floor(L.length*.06)];sat/=L.length;const over=clamp((m-.55)/.2,0,1);return{up:clamp((.57-m)/(m*(1-m)+.02),.05,.75)*(hi>.96?.7:1)*(1-over),pop:clamp(.34-(hi-lo)*.2,.12,.32)*(1-over*.55),col:clamp(.32-sat*.5,.04,.24)*(1-over*.5),dn:over*.26}}
async function load(id,name,kind,blob){const m={id,name,kind,blob,url:URL.createObjectURL(blob)};
 if(kind==='image'){m.bmp=await createImageBitmap(blob);m.w=m.bmp.width;m.h=m.bmp.height;m.dur=600}
 if(kind==='video')try{const v=vid(m.url);await san(v,7000);if(!isFinite(v.duration)){const p=ev(v,'durationchange');v.currentTime=1e7;await p}
  m.dur=v.duration;m.w=v.videoWidth;m.h=v.videoHeight;if(!m.w)throw Error('không có hình');await seekTo(v,Math.min(.4,m.dur/3));m.bmp0=v}catch(e){await moTay(m)}
 if(kind!=='image')try{m.buf=await ac().decodeAudioData(await blob.arrayBuffer());m.env=envelope(m.buf);if(kind==='audio')m.dur=m.buf.duration}catch(e){if(kind==='audio')throw e}
 if(kind!=='audio'){const s=m.bmp||m.bmp0,h=480,c=mk(Math.max(1,Math.round(h*m.w/m.h)),h);c.getContext('2d').drawImage(s,0,0,c.width,h);m.poster=URL.createObjectURL(await new Promise(r=>c.toBlob(r,'image/jpeg',.7)));m.strip=[m.poster,1];m.th=c;m.tone=tone(c);if(kind==='video')strip(m);delete m.bmp0}
 m.words=await DB.get('words:'+id);M.set(id,m);return m}
/* dải phim nhỏ cho dòng thời gian */
async function strip(m){try{const n=clamp(Math.round(m.dur),3,14),h=116,w=Math.round(h*m.w/m.h),c=mk(w*n,h),x=c.getContext('2d'),v=vid(m.url);await san(v);for(let i=0;i<n;i++){await seekTo(v,m.dur*(i+.5)/n);x.drawImage(v,i*w,0,w,h)}m.strip=[URL.createObjectURL(await new Promise(r=>c.toBlob(r,'image/jpeg',.6))),n];v.src='';timeline()}catch(e){}}
/* clip trình duyệt không mở được thì chuyển sang H.264 trong convert.js, hai clip một lúc nếu máy khỏe */
function convert(file,on){return new Promise((ok,no)=>{let w;try{w=new Worker(new URL('convert.js',document.baseURI),{type:'module'})}catch(e){return no(e)}const end=()=>{cvStop.delete(stopIt);w.terminate()},stopIt=()=>{end();no({stop:1})};cvStop.add(stopIt);w.onerror=()=>{end();no(Error('Trình duyệt quá cũ để chuyển đổi clip này'))};w.onmessage=({data:d})=>{if(d.p!=null)return on(d.p);end();d.err?no(Error(d.err)):ok(d.blob)};w.postMessage({id:1,file})})}
const cvStop=new Set();let importing=false;
const jobBar=(t,p)=>{$('job').hidden=!t;if(t){$('jobT').textContent=t;$('jobP').value=p||0}};
$('jobX').onclick=()=>{for(const f of [...cvStop])f()};
async function importFiles(fs){if(importing)return toast('Đang đọc loạt clip trước, đợi chút');importing=true;const L=[...fs].map(f=>({f,kind:f.type.startsWith('image/')?'image':(f.type.startsWith('video/')||/\.(mp4|mov|webm|m4v|mkv|hevc|3gp)$/i.test(f.name))?'video':null})).filter(x=>x.kind),bad=[],hard=[];let why='';
 try{for(const[i,x]of L.entries()){jobBar(`Đang đọc clip ${i+1}/${L.length}`,i/L.length);try{x.blob=x.f;x.m=await load(uid(),x.f.name,x.kind,x.f)}catch(e){x.kind==='video'?hard.push(x):(why=e.message,bad.push(x.f.name))}}
  if(hard.length){const P2=hard.map(()=>0),t0=performance.now(),show=()=>{const p=P2.reduce((a,b)=>a+b,0)/hard.length,e=(performance.now()-t0)/1000;jobBar(`Clip quay kiểu HEVC, đang chuyển đổi ${hard.length>1?hard.length+' clip ':''}${Math.round(p*100)}%${p>.04?`, còn khoảng ${fmt(Math.max(1,e/p*(1-p)))}`:''}`,p)};show();let k=0;
   const run=async()=>{while(k<hard.length){const n=k++,x=hard[n];try{x.blob=await convert(x.f,p=>{P2[n]=p;show()});P2[n]=1;x.m=await load(uid(),x.f.name,'video',x.blob)}catch(e){if(!e.stop){why=e.message;bad.push(x.f.name)}else x.stop=1}}};await Promise.all(Array.from({length:(navigator.hardwareConcurrency||2)>=6?2:1},run))}
  const good=L.filter(x=>x.m);if(good.length){if(P.demo){P=blank();fill()}for(const x of good){DB.put('blob:'+x.m.id,{name:x.f.name,kind:x.kind,blob:x.blob});P.clips.push(clip(x.m.id,0,x.kind==='image'?3:x.m.dur,{tr:P.clips.length?'slide':'cut',kb:x.kind==='image'?'in':'none'}))}commit()}
  toast(bad.length?`Không đọc được: ${bad.join(', ').slice(0,120)}${why?'. Lý do: '+why:''}`:good.length?`Đã thêm ${good.length} clip`:L.length?'Đã dừng':'Chỉ nhận video và ảnh')}finally{importing=false;jobBar('')}}

/* ---------- lưu trên máy ---------- */
const DB={async open(){return this.d??=await new Promise((r,j)=>{const q=indexedDB.open('dungle',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})},
 async run(m,f){try{const d=await this.open();return await new Promise((r,j)=>{const q=f(d.transaction('kv',m).objectStore('kv'));q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})}catch(e){return undefined}},
 put(k,v){return this.run('readwrite',s=>s.put(v,k))},get(k){return this.run('readonly',s=>s.get(k))},del(k){return this.run('readwrite',s=>s.delete(k))}};
let st;const save=()=>{clearTimeout(st);st=setTimeout(()=>DB.put('project',JSON.stringify(P)),400)};
function commit(){const j=JSON.stringify(P);if(j!==last){if(last)past.push(last);if(past.length>80)past.shift();future=[];last=j;save()}T=clamp(T,0,total());refresh()}
function step(a,b){if(!a.length)return;stop();b.push(last);last=a.pop();P=JSON.parse(last);sel=null;T=clamp(T,0,total());fill();refresh();save()}

/* ---------- vẽ một khung hình ---------- */
let tf=[0,0,1,1];
/* vùng che viền mềm: hình bầu dục cho mặt, chữ nhật bo mờ cho biển số và chữ */
const mz=mk(2,2);
function feather(g,x,y,w,h,oval,n,pix){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);if(w<3||h<3)return;mz.width=w;mz.height=h;const z=mz.getContext('2d');soft(z,g.canvas,Math.max(0,x),Math.max(0,y),Math.min(w,g.canvas.width-Math.max(0,x)),Math.min(h,g.canvas.height-Math.max(0,y)),0,0,w,h,n,pix);z.globalCompositeOperation='destination-in';if(oval){z.save();z.translate(w/2,h/2);z.scale(w/2,h/2);const q=z.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#000');q.addColorStop(.74,'#000');q.addColorStop(1,'#0000');z.fillStyle=q;z.fillRect(-1,-1,2,2);z.restore()}else for(const v of[0,1]){const e=Math.min(.14,14/(v?h:w)+.05),q=z.createLinearGradient(0,0,v?0:w,v?h:0);q.addColorStop(0,'#0000');q.addColorStop(e,'#000');q.addColorStop(1-e,'#000');q.addColorStop(1,'#0000');z.fillStyle=q;z.fillRect(0,0,w,h)}g.drawImage(mz,x,y)}
const tiny=mk(32,32),tg=tiny.getContext('2d');
function soft(g,src,sx,sy,sw,sh,x,y,w,h,n,pix){const q=sw/sh;tiny.width=Math.max(2,Math.round(q>1?n:n*q));tiny.height=Math.max(2,Math.round(q>1?n/q:n));tg.imageSmoothingQuality='high';tg.drawImage(src,sx,sy,sw,sh,0,0,tiny.width,tiny.height);g.save();g.imageSmoothingEnabled=!pix;g.imageSmoothingQuality='high';g.drawImage(tiny,x,y,w,h);g.restore()}
function base(g,W,H,c,src,sw,sh,p){g.fillStyle='#000';g.fillRect(0,0,W,H);if(!src||!sw)return;
 const q=c.fit==='cover'?Math.max(W/sw,H/sh):Math.min(W/sw,H/sh),kb=c.kb===true?'in':c.kb||'none',mv=kb==='left'||kb==='right'||kb==='up',z=q*c.zoom/100*(kb==='in'?1+.09*p:kb==='out'?1.09-.09*p:mv?1.12:1),w=sw*z,h=sh*z,bx=c.x+(kb==='left'?(p-.5)*70:kb==='right'?(.5-p)*70:0),by=c.y+(kb==='up'?(p-.5)*70:0);
 if(w<W-1||h<H-1){const k=Math.max(W/sw,H/sh);soft(g,src,0,0,sw,sh,(W-sw*k)/2,(H-sh*k)/2,sw*k,sh*k,20);g.fillStyle='#0004';g.fillRect(0,0,W,H)}
 const X=(W-w)*clamp(bx,0,100)/100,Y=(H-h)*clamp(by,0,100)/100;tf=[X/W,Y/H,w/W,h/H];g.save();if(!/none|auto/.test(c.fx)&&'filter' in g)g.filter=FX[c.fx][1];g.drawImage(src,X,Y,w,h);g.restore();
 const o=c.fx==='auto'&&M.get(c.media)?.tone;if(o){g.save();if(o.dn){g.globalCompositeOperation='multiply';g.globalAlpha=o.dn;g.drawImage(src,X,Y,w,h)}g.globalCompositeOperation='screen';g.globalAlpha=o.up;g.drawImage(src,X,Y,w,h);g.globalCompositeOperation='soft-light';g.globalAlpha=o.pop+o.col;g.drawImage(src,X,Y,w,h);g.globalAlpha=.10;g.fillStyle='#ffd9a8';g.fillRect(0,0,W,H);g.restore()}}
const ease=x=>1-(1-x)**3, back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2;
function words(s){let h=false,o=[];for(const r of String(s).split(/\s+/)){if(!r)continue;const a=r.startsWith('*');if(a)h=true;const e=/\*[.,!?…]*$/.test(r.slice(a?1:0));const w=r.replace(/\*/g,'');if(w)o.push({w,h});if(e)h=false}return o}
/* AI quên đánh dấu thì tự tô vế cuối; ngắt dòng sau dấu phẩy nếu hai vế cân nhau */
function accent(s){if(/\*/.test(s))return s;const c=s.split(/(?<=[,:?!.])\s+/);if(c.length>1)return c.slice(0,-1).join(' ')+' *'+c.at(-1)+'*';const w=s.split(/\s+/);return w.length<3?`*${s}*`:w.slice(0,-2).join(' ')+' *'+w.slice(-2).join(' ')+'*'}
function lay(g,s,max){if(max<0){const p=lay(g,s,-max);if(p.L.length<2)return p;const W=words(s),j=W.findIndex((w,i)=>/[,:?!.]$/.test(w.w)&&i<W.length-1);if(j<0)return p;const f=a=>a.map(w=>w.h?`*${w.w}*`:w.w).join(' '),A=lay(g,f(W.slice(0,j+1)),-max),B=lay(g,f(W.slice(j+1)),-max);return A.L.length===1&&B.L.length===1?{L:[A.L[0],B.L[0]],sp:p.sp,ok:1}:p}const sp=g.measureText(' ').width,L=[];let l={w:0,a:[]};for(const o of words(s)){o.m=g.measureText(o.w).width;if(l.a.length&&l.w+sp+o.m>max){L.push(l);l={w:0,a:[]}}l.w+=(l.a.length?sp:0)+o.m;l.a.push(o)}if(l.a.length)L.push(l);return{L,sp}}
const TT=[ // kiểu tiêu đề
 {n:'Sticker',f:'800 {}px "Baloo 2",sans-serif',c:'#2a1433',g:['#ff7a2f','#ff2d6f'],o:'#fff',ow:.28,lh:1.1,dy:.06},
 {n:'Đậm nổi',f:'400 {}px Anton,sans-serif',c:'#fff',g:['#fff04d','#ffab1f'],s:'#140b05',sw:.16,sh:1,lh:1.22},
 {n:'Nhãn',f:`800 {}px ${BV}`,c:'#111',b:'#fff',h:'#e23512'},
 {n:'Thanh lịch',f:'italic 800 {}px "Playfair Display",serif',c:'#fff',g:['#ffe9b8','#ffc56b'],sh:1,lh:1.16}];
function textBlock(g,s,S,size,cx,cy,max,act=-1,pop=9){g.font=S.f.replace('{}',size);g.textBaseline='middle';g.textAlign='left';g.lineJoin='round';let{L,sp,ok}=lay(g,s,pop<9?-max:max);if(L.length>1&&!ok){let lo=max/2,hi=max;for(let k=0;k<7;k++){const m=(lo+hi)/2,z=lay(g,s,m);if(z.L.length>L.length||z.L.some(l=>l.w>max))lo=m;else hi=m}L=lay(g,s,hi).L}const lh=size*(S.lh||(S.b?1.42:1.24)),h=L.length*lh,mw=Math.max(0,...L.map(l=>l.w));let i=0;
 for(const ps of S.o?[0,1]:[1]){i=0;L.forEach((l,n)=>{let x=cx-l.w/2;const y=cy-h/2+lh*(n+.5);if(S.b){g.fillStyle=S.b;g.beginPath();g.roundRect(x-size*.32,y-lh/2-1,l.w+size*.64,lh+2,size*.14);g.fill()}
  for(const o of l.a){const on=i===act,p=clamp((pop-i*.075)/.3,0,1),k=pop<9?.35+.65*back(p):on&&(S.ka||S.k)?1.07:1,my=y+size*(.04+(S.dy||0));g.save();if(pop<9)g.globalAlpha*=Math.min(1,p*2.5);g.translate(x+o.m/2,y);g.scale(k,k);g.translate(-x-o.m/2,-y);
   if(S.k&&on){const q=g.createLinearGradient(x,y-size*.6,x,y+size*.6);q.addColorStop(0,'#ff8a3c');q.addColorStop(1,'#ff3d5e');g.fillStyle=q;g.beginPath();g.roundRect(x-size*.16,y-size*.62,o.m+size*.32,size*1.24,size*.26);g.fill()}
   if(!ps){g.shadowColor='#0007';g.shadowBlur=size*.16;g.shadowOffsetY=size*.07;g.strokeStyle=S.o;g.lineWidth=size*S.ow;g.strokeText(o.w,x,my);g.restore();x+=o.m+sp;i++;continue}
   if(S.s){if(S.sh){g.shadowColor='#0009';g.shadowBlur=size*.12;g.shadowOffsetY=size*.06}g.strokeStyle=S.s;g.lineWidth=size*(S.sw||.17);g.strokeText(o.w,x,my);g.shadowColor='transparent'}
   else if(S.sh){g.strokeStyle='#0000008c';g.lineWidth=size*.1;g.strokeText(o.w,x,my);g.shadowColor='#000a';g.shadowBlur=size*.2;g.shadowOffsetY=size*.05}
   if(o.h&&S.g){const q=g.createLinearGradient(0,y-size*.45,0,y+size*.4);q.addColorStop(0,S.g[0]);q.addColorStop(1,S.g[1]);g.fillStyle=q}else g.fillStyle=S.ka&&on?S.ka:o.h&&S.h&&!(S.k&&on)?S.h:S.c;g.fillText(o.w,x,my);g.restore();x+=o.m+sp;i++}})}
 return[cx-mw/2-size*.32,cy-h/2,mw+size*.64,h]}
const boxes={};             // vùng bấm trên màn hình xem trước
function sticker(g,W,H,u,s,lt){const z=s.size*u,cx=W*s.x/100,cy=H*s.y/100,a=clamp(lt/.28,0,1),o=clamp((s.d-lt)/.15,0,1);g.save();g.globalAlpha=Math.min(1,a*2)*o;g.translate(cx,cy);const kk=s.k==='hook'||s.k==='y',k=kk?1:.6+.4*back(a);g.scale(k,k);if(kk)g.globalAlpha=o;let b;
 if(s.k==='hook'||s.k==='y')b=textBlock(g,accent(s.text),TT[P.title??0]||TT[0],z*((P.title??0)===2?1:s.k==='y'?1.22:1.34),0,0,W*.84,-1,lt);
 else if(s.k==='chu')b=textBlock(g,s.text,ST[2],z,0,0,W*.84);
 else if(s.k==='cta'){const q=1+.025*Math.sin(lt*6);g.scale(q,q);g.font=`700 ${z}px ${BV}`;const w=Math.min(g.measureText(s.text).width,W*.8)+z*1.7,h=z*2.05;g.shadowColor='#0007';g.shadowBlur=z*.5;g.shadowOffsetY=z*.15;g.fillStyle='#ff5a2b';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.shadowColor='transparent';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(s.text,0,z*.05,W*.8);b=[-w/2,-h/2,w,h]}
 else{g.font=`800 ${z}px ${BV}`;const w=Math.max(g.measureText(s.text).width,z*2)+z*.9,h=z*2;g.shadowColor='#0006';g.shadowBlur=z*.4;g.shadowOffsetY=z*.12;g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2,-h/2,w,h,z*.3);g.fill();g.shadowColor='transparent';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#6b625c';g.font=`600 ${z*.36}px ${BV}`;g.fillText('Giá',0,-z*.58);g.fillStyle='#d8390f';g.font=`800 ${z}px ${BV}`;g.fillText(s.text,0,z*.25);b=[-w/2,-h/2,w,h]}
 g.restore();boxes[s.id]=[cx+b[0],cy+b[1],b[2],b[3]]}
const snap={i:-1,c:mk(2,2)},cur=mk(2,2);
/* frame(clip, giâyTrongFile) -> [ảnh, rộng, cao] */
function draw(g,W,H,t,frame){const u=Math.min(W,H)/1080,S=starts();let i=S.findLastIndex(s=>t>=s-1e-6);for(const k in boxes)delete boxes[k];
 if(i<0){g.fillStyle='#1a1a1e';g.fillRect(0,0,W,H);g.fillStyle='#a5a2ad';g.font=`500 ${44*u}px "Be Vietnam Pro",sans-serif`;g.textAlign='center';g.fillText('Thả clip vào để bắt đầu',W/2,H/2);return}
 const c=P.clips[i],D=cd(c),l=clamp(t-S[i],0,D),R=Math.min(.36,D/2),p=l/R,src=frame(c,Math.min(c.in+l*c.speed,c.out));
 if(cur.width!==W||cur.height!==H){cur.width=snap.c.width=W;cur.height=snap.c.height=H;snap.i=-1}
 const q=cur.getContext('2d');base(q,W,H,c,...(src||[]),l/D);
 const has=i>0&&snap.i===P.clips[i-1].id;
 if(i>0&&p<1&&c.tr!=='cut'){const e=ease(p),old=()=>has?g.drawImage(snap.c,0,0):(g.fillStyle='#000',g.fillRect(0,0,W,H));
  if(c.tr==='fade'){old();g.globalAlpha=e;g.drawImage(cur,0,0);g.globalAlpha=1}
  if(c.tr==='slide'){old();g.drawImage(snap.c,-W*e,0);g.drawImage(cur,W*(1-e),0)}
  if(c.tr==='zoom'){old();const z=1+(1-e)*.8;g.globalAlpha=Math.min(1,p*2);g.drawImage(cur,W/2*(1-z),H/2*(1-z),W*z,H*z);g.globalAlpha=1}
  if(c.tr==='flash'){g.drawImage(cur,0,0);g.fillStyle=`rgba(255,255,255,${1-e})`;g.fillRect(0,0,W,H)}
  if(c.tr==='wipe'){old();g.save();g.beginPath();g.rect(0,0,W*e,H);g.clip();g.drawImage(cur,0,0);g.restore()}
 }else g.drawImage(cur,0,0);
 if(D-l<.12){snap.c.getContext('2d').drawImage(cur,0,0);snap.i=c.id}
 for(const b of P.blurs)if(t>=b.t&&t<b.t+b.d){if(b.mode==='face'){const m=M.get(c.media);for(const f of m?strangersAt(m,Math.min(c.in+l*c.speed,c.out)):[]){const w=f.w*tf[2]*W*1.75,h=f.h*tf[3]*H*1.8;feather(g,(tf[0]+(f.x+f.w/2)*tf[2])*W-w/2,(tf[1]+(f.y+f.h*.46)*tf[3])*H-h/2,w,h,true,5,false)}continue}
  const x=clamp(b.x/100*W,0,W-2),y=clamp(b.y/100*H,0,H-2),w=Math.min(b.w/100*W,W-x),h=Math.min(b.h/100*H,H-y);feather(g,x,y,w,h,false,b.mode==='o'?9:5,b.mode==='o');boxes[b.id]=[x,y,w,h]}
 for(const s of P.stickers)if(t>=s.t&&t<s.t+s.d)sticker(g,W,H,u,s,t-s.t);
 const q2=P.cues.find(c=>t>=c.t&&t<c.t+c.d);if(q2&&!q2.hide&&!q2.an){const s=ST[P.style.n]||ST[0],lt=t-q2.t,a=clamp(lt/.16,0,1),n=words(q2.text).length,cy=H*(q2.y??P.style.y)/100;g.save();g.translate(W/2,cy);const k=.86+.14*back(a);g.scale(k,k);g.globalAlpha=a;const b=textBlock(g,q2.text,s,P.style.size*u,0,0,W*(P.ratio==='9:16'?.74:.84),q2.w?.length===n?q2.w.findLastIndex(x=>x<=lt+.02):Math.min(n-1,Math.floor(lt/q2.d*n)));g.restore();boxes[q2.id]=[W/2+b[0],cy+b[1],b[2],b[3]]}
}

/* ---------- âm thanh: nhạc và tiếng động tự tạo ---------- */
const bufs={};
async function synth(id){if(bufs[id])return bufs[id];const sr=48000,note=n=>440*2**((n-69)/12);
 const O=(len)=>new OfflineAudioContext(2,Math.ceil(len*sr),sr);
 const tone=(x,t,f,d,v,type='sine',f2)=>{const o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(x.destination);o.start(t);o.stop(t+d+.02)};
 const nz=(x,t,d,v,f,type='highpass',f2)=>{const b=x.createBuffer(1,Math.ceil(d*sr),sr),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=x.createBufferSource(),k=x.createBiquadFilter(),g=x.createGain();s.buffer=b;k.type=type;k.frequency.setValueAtTime(f,t);if(f2)k.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(type==='bandpass'?.001:v,t);if(type==='bandpass')g.gain.exponentialRampToValueAtTime(v,t+d*.5);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(k).connect(g).connect(x.destination);s.start(t)};
 let x;
 if(id==='#whoosh'){x=O(.5);nz(x,0,.45,.9,500,'bandpass',5000)}
 else if(id==='#pop'){x=O(.2);tone(x,0,900,.13,.5,'sine',260)}
 else if(id==='#ding'){x=O(1);tone(x,0,1568,.8,.3);tone(x,.09,2093,.8,.3)}
 else{const bpm=MUS[id][1],b=60/bpm;x=O(b*32);const C={vui:[[60,64,67],[57,60,64],[65,69,72],[67,71,74]],sang:[[62,66,69,73],[59,62,66,69],[67,71,74],[69,73,76]],cuon:[[57,60,64],[57,60,64],[65,69,72],[64,68,71]],chill:[[65,69,72,76],[64,67,71,74],[62,65,69,72],[60,64,67,71]]}[id];
  for(let bar=0;bar<8;bar++){const c=C[bar%4],t=bar*4*b;
   for(let k=0;k<4;k++){const q=t+k*b;if(id==='cuon'||id==='vui'||k%2===0)tone(x,q,150,.28,.75,'sine',42);if(k%2)nz(x,q,.16,id==='chill'?.12:.3,1800);nz(x,q+b/2,.05,.13,7500);if(id==='cuon')nz(x,q+b/4,.03,.08,9000)}
   for(const k of id==='chill'?[0,2.5]:[0,1.5,2,3.5])tone(x,t+k*b,note(c[0]-24),b*.9,.34,'triangle');
   const ar=id==='vui'?[0,.5,1.5,2,3,3.5]:id==='cuon'?[0,.75,1.5,2.25,3,3.5]:id==='sang'?[0,1,1.5,2.5,3]:[0,.66,2,2.66];
   ar.forEach((k,i)=>tone(x,t+k*b,note(c[(i*2+bar)%c.length]+12),id==='chill'?1:.45,id==='cuon'?.1:.15,id==='cuon'?'sawtooth':'triangle'));
   if(id!=='vui')c.forEach(n=>tone(x,t,note(n),b*3.8,.05,'triangle'))}}
 return bufs[id]=await x.startRendering()}
const need=()=>Promise.all([...(MUS[P.music.id]?[P.music.id]:[]),...(P.sfx?['#whoosh','#pop','#ding']:[])].map(synth));
const thr=e=>{const s=[...e].sort((a,b)=>a-b);return Math.max(.012,(s[Math.floor(s.length*.9)]||0)*.16)};
function speech(){ // các đoạn có tiếng trên dòng thời gian
 const T0=total(),S=starts(),on=[];const v=M.get(P.voice.id),vt=v?.env&&thr(v.env);const tv={};
 for(let t=0,i=0;t<T0;t+=.05){let h=false;if(vt)h=v.env[Math.floor(t/.05)]>vt;else{while(i<S.length-1&&t>=S[i+1])i++;const c=P.clips[i],m=M.get(c?.media);if(m?.env&&c.vol>0){tv[m.id]??=thr(m.env);h=m.env[Math.floor((c.in+(t-S[i])*c.speed)/.05)]>tv[m.id]}}on.push(h)}
 const o=[];on.forEach((h,i)=>{const t=i*.05;if(!h)return;const l=o.at(-1);if(l&&t-l[1]<.4)l[1]=t+.05;else o.push([t,t+.05])});return o.filter(a=>a[1]-a[0]>.15)}
function mix(x,dest,from,at){const D=total(),S=starts(),nodes=[],G=v=>{const g=x.createGain();g.gain.value=v;g.connect(dest);return g};
 const put=(b,g,st,off,len,rate=1,loop)=>{if(st+len/rate<=from)return;const n=x.createBufferSource();n.buffer=b;n.playbackRate.value=rate;n.connect(g);const sk=Math.max(0,from-st);if(loop){n.loop=true;n.start(at,sk%b.duration)}else n.start(at+Math.max(0,st-from),off+sk*rate,Math.max(.01,len-sk*rate));nodes.push(n);return n};
 P.clips.forEach((c,i)=>{const m=M.get(c.media);if(m?.buf&&c.vol)put(m.buf,G(c.vol/100),S[i],c.in,c.out-c.in,c.speed)});
 const v=M.get(P.voice.id);if(v?.buf)put(v.buf,G(P.voice.vol/100),0,0,Math.min(D,v.buf.duration));
 const mb=bufs[P.music.id]||M.get(P.music.id)?.buf;if(mb&&P.music.vol){const V=P.music.vol/100*.8,g=G(V);put(mb,g,0,0,D,1,true)?.stop(at+D-from);
  if(P.music.duck)for(const[a,b]of speech()){if(b<from)continue;g.gain.setTargetAtTime(V*.28,Math.max(at,at+a-from-.08),.06);g.gain.setTargetAtTime(V,at+b-from+.1,.18)}
  const e=at+D-from;if(D-from>.7)g.gain.setTargetAtTime(0,e-.6,.18)}
 if(P.sfx){P.clips.forEach((c,i)=>{if(i&&c.tr!=='cut')put(bufs['#whoosh'],G(.35),S[i]-.12,0,.5)});for(const s of P.stickers){const b=bufs[s.k==='gia'||s.k==='y'?'#ding':'#pop'];if(s.t<D)put(b,G(.5),s.t,0,b.duration)}}
 return nodes}

/* ---------- xem trước ---------- */
const cv=$('cv'),g=cv.getContext('2d'),pool=[];let nodes=[],t0=0,ct0=0,raf=0;
function still(m,s){if(m.kind==='image')return[m.bmp,m.w,m.h]}
function grab(c,s,prep){const m=M.get(c.media);if(!m)return null;const a=still(m,s);if(a)return a;
 let e=pool.find(p=>p.k===c.id);if(!e){e=pool.find(p=>p.m===m.id&&!P.clips.some(q=>q.id===p.k));if(!e){if(pool.length<3){e={};pool.push(e)}else e=pool.reduce((a,b)=>a.u<b.u?a:b)}if(e.m!==m.id){if(e.v){e.v.pause();e.v.removeAttribute('src');e.v.load();e.v.remove()}e.v=vid(m.url);e.ok=0;{const v0=e.v;san(v0).then(()=>{if(!playing)paint()},()=>{})}const me=e;e.v.addEventListener('seeked',()=>{me.ok=1;if(!playing)paint()});e.v.addEventListener('loadeddata',()=>{if(!playing)paint()});e.m=m.id}e.k=c.id}
 e.u=performance.now()+(prep?-1:0);const v=e.v,on=playing&&!prep;
 if(on){if(v.playbackRate!==c.speed)v.playbackRate=c.speed;if(v.paused)v.play().catch(()=>{});if(Math.abs(v.currentTime-s)>.22&&!v.seeking)v.currentTime=s}
 else{if(!v.paused)v.pause();if(!v.seeking&&Math.abs(v.currentTime-s)>.03)v.currentTime=Math.min(s,m.dur-.03)}
 if(v.currentTime>.05&&!v.seeking&&!v.paused)e.ok=1;return v.readyState>1&&(e.ok||!m.th)?[v,m.w,m.h]:m.th?[m.th,m.th.width,m.th.height]:null}
const glow=$('glow').getContext('2d'),gs=mk(9,16).getContext('2d');glow.imageSmoothingQuality=gs.imageSmoothingQuality='high';let gt=0;
function paint(){draw(g,cv.width,cv.height,T,grab);if(performance.now()-gt>90){gt=performance.now();gs.drawImage(cv,0,0,9,16);glow.drawImage(gs.canvas,0,0,90,160)}const W=cv.width,H=cv.height;
 if($('safe').getAttribute('aria-pressed')==='true'&&P.ratio==='9:16'){g.fillStyle='#ff5a2b4d';g.fillRect(0,0,W,H*.065);g.fillRect(W*.86,H*.4,W*.14,H*.38);g.fillRect(0,H*.82,W,H*.18)}
 const b=sel&&boxes[sel.id];if(b&&!playing){g.save();g.strokeStyle='#fff';g.lineWidth=2.500;g.strokeRect(...b);g.restore();if(sel.k==='blur'){g.fillStyle='#fff';g.beginPath();g.arc(b[0]+b[2],b[1]+b[3],11,0,7);g.fill()}}
 $('clock').textContent=fmt(T)+' / '+fmt(total());const h=$('head');if(h)h.style.left=LX+T*PPS+'px'}
function tick(){if(!playing)return;T=Math.max(t0,t0+ac().currentTime-ct0);const D=total();if(T>=D){T=D;stop();return}
 const S=starts(),i=S.findLastIndex(s=>T>=s),n=P.clips[i+1];if(n&&S[i+1]-T<1.2&&M.get(n.media)?.kind==='video')grab(n,n.in,true);
 paint();const tl=$('tl'),x=LX+T*PPS;if(x>tl.scrollLeft+tl.clientWidth-40||x<tl.scrollLeft+LX)tl.scrollLeft=x-LX-30;raf=requestAnimationFrame(tick)}
async function play(){if(playing||!P.clips.length)return;if(T>=total()-.05)T=0;playing=true;icons();const x=ac();await x.resume();await need();if(!playing)return;t0=T;ct0=x.currentTime+.06;nodes=mix(x,x.destination,T,ct0);tick()}
function stop(){if(playing){playing=false;cancelAnimationFrame(raf);nodes.forEach(n=>{try{n.stop()}catch(e){}});nodes=[];pool.forEach(p=>p.v.pause());icons()}paint()}
const seek=t=>{const w=playing;if(w)stop();T=clamp(t,0,total());paint()};
const icons=()=>{$('play').innerHTML=playing?ic('M8 5v14M16 5v14'):ic('M7 4l13 8-13 8z')};
function size(){const[w,h]=RATIO[P.ratio],k=540/Math.min(w,h);cv.width=w*k;cv.height=h*k;gt=0}

/* ---------- dòng thời gian ---------- */
let PPS=52;const LX=78;
const item=(cls,o,s,d,txt,x='')=>`<div class="it ${cls}${sel?.id===o.id?' on':''}" data-id="${o.id}" data-k="${cls[0]}" style="left:${LX+s*PPS}px;width:${Math.max(6,d*PPS-1)}px;${x}">${txt}</div>`;
function wavePath(a){if(!a?.length)return'';const k=Math.max(1,Math.ceil(a.length/200)),n=Math.ceil(a.length/k),mx=Math.max(.05,...a);let p='M0 20';for(let i=0;i<n;i++)p+=`L${(i/n*100).toFixed(2)} ${(20-18*Math.max(...a.slice(i*k,i*k+k))/mx).toFixed(1)}`;return`<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="${p}L100 20z"/></svg>`}
function film(c){const m=M.get(c.media);if(!m?.strip)return'';const[u,n]=m.strip,cw=Math.max(18,58*m.w/m.h),W=cd(c)*PPS,k=Math.min(70,Math.ceil(W/cw));let o='';for(let i=0;i<k;i++){const f=n===1?0:clamp(Math.floor((c.in+(i+.5)*cw/PPS*c.speed)/m.dur*n),0,n-1);o+=`<u style="width:${cw}px;background-image:url(${u});background-size:${cw*n}px 58px;background-position:${-f*cw}px 0"></u>`}return`<div class="film">${o}</div>`}
function timeline(){const D=total(),S=starts(),W=LX+Math.max(D+3,8)*PPS,sp=PPS>90?1:PPS>38?2:5;let r='';for(let t=0;t<=D+2;t+=sp)r+=`<b style="left:${LX+t*PPS}px">${fmt(t)}</b>`;
 const v=M.get(P.voice.id),mn=MUS[P.music.id]?.[0]||M.get(P.music.id)?.name;
 $('in').style.width=W+'px';$('in').innerHTML=`<div id="ruler">${r}</div>
 <div class="tr c"><i>Clip</i>${P.clips.map((c,i)=>{const m=M.get(c.media),e=m?.env;return item('k',c,S[i],cd(c),film(c)+(e?wavePath(e.slice(Math.floor(c.in*20),Math.ceil(c.out*20))):'')+`<span>${esc(m?.name||'Thiếu file')}${Math.abs(c.speed-1)>.02?' · '+c.speed.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+'x':''}</span>`)}).join('')}</div>
 <div class="tr"><i>Chữ nổi</i>${P.stickers.map(s=>item('s',s,s.t,s.d,esc(s.text.replace(/\*/g,'')))).join('')}</div>
 <div class="tr"><i>Phụ đề</i>${P.cues.map(s=>item('q',s,s.t,s.d,esc(s.text.replace(/\*/g,'')))).join('')}</div>
 ${P.blurs.length?`<div class="tr"><i>Che mờ</i>${P.blurs.map(s=>item('b',s,s.t,s.d,s.mode==='face'?'Mặt người lạ':s.mode==='o'?'Ô vuông':'Làm mờ')).join('')}</div>`:''}
 <div class="tr"><i>Giọng</i>${v&&D?item('v',{id:'v'},0,Math.min(D,v.dur),wavePath(v.env?.slice(0,Math.ceil(D*20)))+`<span>${esc(v.name)}</span>`):''}</div>
 <div class="tr"><i>Nhạc</i>${mn&&D?item('m',{id:'m'},0,D,esc(mn)):''}</div><div id="head"></div>`;
 $('head').style.left=LX+T*PPS+'px'}
const find=s=>s&&({clip:P.clips,st:P.stickers,cue:P.cues,blur:P.blurs}[s.k]||[]).find(x=>x.id===s.id);
const KM={k:'clip',s:'st',q:'cue',b:'blur'};
function pick(s,go){sel=s;if(go&&s)show({clip:'clip',st:'noi',cue:'chu',blur:'che'}[s.k]);refresh()}
$('in').addEventListener('pointerdown',e=>{const el=e.target.closest('.it'),box=$('in').getBoundingClientRect(),at=ev=>(ev.clientX-box.left-LX)/PPS;
 if(!el||!KM[el.dataset.k]){if(e.target.closest('#ruler')||!el&&e.pointerType==='mouse'){seek(at(e));const mv=x=>seek(at(x)),up=()=>{removeEventListener('pointermove',mv)};addEventListener('pointermove',mv);addEventListener('pointerup',up,{once:true});if(!e.target.closest('#ruler')&&sel){sel=null;refresh()}}return}
 const k=KM[el.dataset.k],id=el.dataset.id,was=sel?.id===id,R=el.getBoundingClientRect(),side=was||e.pointerType==='mouse'?(e.clientX-R.left<10?'l':R.right-e.clientX<10?'r':'m'):'m';stop();
 if(e.pointerType!=='mouse'&&!was){el.addEventListener('click',()=>pick({k,id},true),{once:true});return}
 const o=find({k,id}),o0={...o},x0=e.clientX;let moved=false;sel={k,id};
 const mv=ev=>{const d=(ev.clientX-x0)/PPS;if(!moved&&Math.abs(ev.clientX-x0)<4)return;moved=true;
  if(k==='clip'){const m=M.get(o.media),mx=m?.dur??o0.out;if(side==='l')o.in=clamp(o0.in+d*o.speed,0,o.out-.2);if(side==='r')o.out=clamp(o0.out+d*o.speed,o.in+.2,mx);
   if(side==='m'){const t=at(ev),S=starts(),i=P.clips.indexOf(o);let j=S.findLastIndex(s=>t>=s);j=clamp(j,0,P.clips.length-1);if(j!==i){const cj=P.clips[j],mid=S[j]+cd(cj)/2;if(j>i?t>mid:t<mid){P.clips.splice(i,1);P.clips.splice(j,0,o)}}}}
  else{if(side==='l'){const n=clamp(o0.t+d,0,o0.t+o0.d-.2);o.d=o0.t+o0.d-n;o.t=n}if(side==='r')o.d=Math.max(.2,o0.d+d);if(side==='m')o.t=Math.max(0,o0.t+d)}
  timeline();paint()};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointercancel',up);removeEventListener('pointerup',up);if(moved)commit();else{seek(at(e));pick({k,id},true)}};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
/* kéo thả trên màn hình */
cv.addEventListener('pointerdown',e=>{stop();const R=cv.getBoundingClientRect(),q=cv.width/R.width,pt=ev=>[(ev.clientX-R.left)*q,(ev.clientY-R.top)*q],[x,y]=pt(e);
 const hit=[...P.cues.map(o=>['cue',o]),...P.stickers.map(o=>['st',o]),...P.blurs.map(o=>['blur',o])].reverse().find(([,o])=>{const b=boxes[o.id];return b&&x>b[0]-10&&x<b[0]+b[2]+14&&y>b[1]-10&&y<b[1]+b[3]+14});
 if(!hit){sel=null;refresh();return}const[k,o]=hit,b=boxes[o.id],o0={...o},y0=P.style.y,rs=k==='blur'&&x>b[0]+b[2]-26&&y>b[1]+b[3]-26;pick({k,id:o.id},true);let mvd=false;
 const mv=ev=>{const[a,c]=pt(ev),dx=(a-x)/cv.width*100,dy=(c-y)/cv.height*100;mvd=true;if(k==='cue'){const v=clamp((o0.y??y0)+dy,5,95);P.style.y=v;P.cues.forEach(q=>delete q.y)}else if(rs){o.w=clamp(o0.w+dx,3,100);o.h=clamp(o0.h+dy,2,100)}else{o.x=clamp(o0.x+dx,0,k==='blur'?100-o.w:100);o.y=clamp(o0.y+dy,0,k==='blur'?100-o.h:100)}paint()};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(mvd)commit()};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});

/* ---------- bảng công cụ ---------- */
const TABS=[['mot','Một chạm','M13 2.500L5 13.500h6l-1 8 8-11h-6z'],['ai','Dựng AI','M12 3l1.900 5.600L19.500 10.500l-5.600 1.900L12 18l-1.900-5.600L4.500 10.500l5.600-1.900zM19 16v5M16.500 18.500h5'],['kb','Kịch bản','M6 3h9l4 4v14H6zM9.500 11h6M9.500 15h6M14.500 3v4.500H19'],['dang','Viết bài','M5 4h14v16H5zM8.500 8.500h7M8.500 12h7M10 15l-.8 3.500M14 15l-.8 3.500M8.500 16h6M8 17.800h6'],['clip','Clip','M4 5h16v14H4zM8 5v14M16 5v14M4 12h4M16 12h4'],['chu','Phụ đề','M3 6h18v12H3zM7 11h3M13 11h4M7 14.500h6M16 14.500h1'],['noi','Chữ nổi','M5 7V4.500h14V7M12 4.500V19M9 19h6'],['am','Âm thanh','M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3'],['che','Che mờ','M4 4l16 16M10 5.500c5.500-.8 9.500 3.500 11 6.500-.6 1.200-1.500 2.600-2.800 3.800M6.500 7.500C4.500 8.800 3.400 10.600 3 12c1.800 4 5.500 6.800 10.500 6.200'],['cham','Chấm điểm','M4 13.500a8 8 0 1 1 16 0M12 13.500l4-4.500M6 18.500h12']];
$('rail').innerHTML=TABS.map(([k,n,d])=>`<button role="tab" id="tab-${k}" data-t="${k}">${ic(d)}${n}</button>`).join('');
const show=t=>{tab=t;for(const[k]of TABS){$('t-'+k).hidden=k!==t;$('tab-'+k).setAttribute('aria-selected',k===t)}$('body').scrollTop=0;$('app').dataset.tab=t;if(t==='cham')grade()};
$('rail').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};
const put=(el,h)=>{if(el._h!==h||!el.firstChild)el.innerHTML=el._h=h};
const chips=(id,o,on,f)=>{put($(id),Object.entries(o).map(([k,n])=>`<button data-v="${k}" aria-pressed="${k===String(on)}">${esc(n)}</button>`).join(''));$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)}};
const rng=(k,n,a,b,v,s='')=>`<label class="f"><span>${n} <output>${v}${s}</output></span><input id="p-${k}" data-p="${k}" data-s="${s}" type="range" min="${a}" max="${b}" step="${k==='speed'?.05:1}" value="${v}"></label>`;
const pk=(k,o,v)=>`<div class="pick">${Object.entries(o).map(([a,n])=>`<button data-p="${k}" data-v="${a}" aria-pressed="${a===String(v)}">${n}</button>`).join('')}</div>`;
let shown='';
function refresh(){timeline();$('demoNote').hidden=!P.demo;$('undo').disabled=!past.length;$('redo').disabled=!future.length;
 const used=[...new Set(P.clips.map(c=>c.media))],all=[...M.values()].filter(m=>m.kind!=='audio'&&(P.demo||!m.demo));
 put($('media'),all.map(m=>`<div>${m.poster?`<img src="${m.poster}" alt="">`:''}<span>${esc(m.name)}</span><button data-add="${m.id}">${used.includes(m.id)?'Thêm lần nữa':'Thêm'}</button></div>`).join(''));
 const c=sel?.k==='clip'&&find(sel),key=JSON.stringify([sel,c?.fit,c?.fx,c?.tr,c?.kb,c?.speed,c?.vol,c?.zoom,c?.x,c?.y]);
 if(key!==shown){shown=key;$('clipBox').innerHTML=c?`<b>Clip đang chọn</b>${rng('speed','Tốc độ',.5,3,c.speed,'x')}${rng('vol','Âm lượng gốc',0,200,c.vol,'%')}${pk('fit',{cover:'Đầy khung',contain:'Giữ nguyên, nền mờ'},c.fit)}${rng('zoom','Phóng to',100,300,c.zoom,'%')}<div class="two">${rng('x','Ngang',0,100,c.x)}${rng('y','Dọc',0,100,c.y)}</div>${pk('fx',Object.fromEntries(Object.entries(FX).map(([k,v])=>[k,v[0]])),c.fx)}<b>Chuyển vào clip này</b>${pk('tr',TR,c.tr)}<b>Chuyển động máy</b>${pk('kb',{none:'Đứng yên',in:'Tiến vào',out:'Lùi ra',left:'Lia trái',right:'Lia phải',up:'Lia lên'},c.kb===true?'in':c.kb)}`:'<span>Bấm một clip ở dòng thời gian để chỉnh tốc độ, màu, khung và chuyển cảnh.</span>'}
 const s=sel?.k==='st'&&find(sel);$('stBox').hidden=!s;if(s&&$('stBox').dataset.id!==s.id+s.size){$('stBox').dataset.id=s.id+s.size;$('stBox').innerHTML=`<label class="f">${KIND[s.k]}<input id="p-text" data-p="text" value="${esc(s.text)}"></label>${rng('size','Cỡ chữ',30,180,s.size)}<span>Kéo trên màn hình để đổi chỗ.</span>`}
 if(!$('cues').contains(document.activeElement))$('cues').innerHTML=[...P.cues].sort((a,b)=>a.t-b.t).map(q=>`<div class="cue${sel?.id===q.id?' on':''}" data-id="${q.id}"><input data-c="t" aria-label="Giây bắt đầu" inputmode="decimal" value="${q.t.toFixed(1)}"><input data-c="text" aria-label="Nội dung câu" value="${esc(q.text)}"><button data-c="x" aria-label="Xóa câu">${ic('M6 6l12 12M18 6L6 18')}</button></div>`).join('');
 $('blurs').innerHTML=P.blurs.map((b,i)=>`<div data-id="${b.id}"><span>Vùng ${i+1}, từ ${b.t.toFixed(1)} đến ${(b.t+b.d).toFixed(1)} giây</span>${b.mode==='face'?'<em>Bám theo mặt</em>':`<button data-b="m">${b.mode==='o'?'Ô vuông':'Làm mờ'}</button>`}<button data-b="x">Xóa</button></div>`).join('');
 chips('trAll',TR,P.clips.length>1&&P.clips.slice(1).every(c=>c.tr===P.clips[1].tr)?P.clips[1].tr:'',v=>{P.clips.forEach(c=>c.tr=v);commit()});
 document.querySelectorAll('#titlesSt button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(P.title??0)));document.querySelectorAll('#styles button').forEach((b,i)=>b.setAttribute('aria-pressed',i===P.style.n));document.querySelectorAll('[data-b]').forEach(e=>{if(OPT[e.dataset.b])put(e,Object.entries(OPT[e.dataset.b]).map(([k,n])=>`<button data-v="${k}" aria-pressed="${k===opt(e.dataset.b)}">${n}</button>`).join(''))});$('fixBox').hidden=!P.plan;qList();hooksUI();coreUI();if(tab==='cham')grade();scenesUI();
 chips('voices',Object.fromEntries(Object.entries(VOICE).map(([k,v])=>[k,v[0]])),P.voice.who||'f2',v=>{P.voice.who=v;commit()});
 chips('music',{'':'Không nhạc',...Object.fromEntries(Object.entries(MUS).map(([k,v])=>[k,v[0]])),...(M.get(P.music.id)?{[P.music.id]:M.get(P.music.id).name}:{})},P.music.id,v=>{const w=playing;stop();P.music.id=v;commit();if(w)play()});
 put($('titles'),P.post.titles.map((t,i)=>`<div><span>${esc(t)}</span><button data-i="${i}">Chép</button></div>`).join('')||'<p>Chưa có tiêu đề. Điền tên món hàng ở mục Dựng AI trước.</p>');
 outs();if(!playing)paint()}
const outs=()=>{$('o-size').textContent=P.style.size;$('o-y').textContent=Math.round(P.style.y)+'%';$('o-mv').textContent=P.music.vol+'%';$('o-vv').textContent=P.voice.vol+'%';$('o-vs').textContent=((P.voice.speed||100)/100).toFixed(2)+'x';$('o-vp').textContent=(P.voice.pitch||100)+'%';$('c-y').value=P.style.y};
function fill(){size();$('name').value=P.name;$('ratio').value=P.ratio;$('c-size').value=P.style.size;$('m-vol').value=P.music.vol;$('v-vol').value=P.voice.vol;$('v-speed').value=P.voice.speed||100;$('v-pitch').value=P.voice.pitch||100;$('duck').checked=P.music.duck;$('mask').checked=!P.noMask;$('sfx').checked=P.sfx;$('cap').value=P.post.cap;$('p-trend').value=P.post.trend||'';baiUI();for(const k of['ten','diem','gia','cta','dan','xung','vande','y'])$('b-'+k).value=P.brief[k]||'';shown='';$('stBox').dataset.id=''}
const prop=e=>{const k=e.target.closest('[data-p]')?.dataset.p,o=find(sel);if(!k||!o)return;const el=e.target.closest('[data-p]');if(e.type==='click'&&el.tagName!=='BUTTON')return;o[k]=el.tagName==='BUTTON'?el.dataset.v:el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;if(el.type==='range')el.parentNode.querySelector('output').textContent=el.value+el.dataset.s;if(e.type==='input'){timeline();paint()}else{const f=el.id;commit();if(f)$(f)?.focus()}};
for(const b of['clipBox','stBox'])for(const t of['click','input','change'])$(b).addEventListener(t,prop);
const bind=(id,f)=>{$(id).addEventListener('input',()=>{f($(id));outs();paint()});$(id).addEventListener('change',()=>commit())};
bind('c-size',e=>P.style.size=+e.value);bind('c-y',e=>{P.style.y=+e.value;P.cues.forEach(q=>delete q.y)});bind('m-vol',e=>P.music.vol=+e.value);bind('v-vol',e=>P.voice.vol=+e.value);bind('v-speed',e=>P.voice.speed=+e.value);bind('v-pitch',e=>P.voice.pitch=+e.value);bind('duck',e=>P.music.duck=e.checked);bind('sfx',e=>P.sfx=e.checked);bind('name',e=>P.name=e.value);bind('cap',e=>P.post.cap=e.value);
for(const k of['ten','diem','gia','cta','dan','xung','vande','y'])bind('b-'+k,e=>P.brief[k]=e.value);
$('ratio').onchange=()=>{P.ratio=$('ratio').value;size();commit()};
$('media').onclick=e=>{const id=e.target.dataset.add,m=M.get(id);if(m){P.clips.push(clip(id,0,m.kind==='video'?m.dur:3));commit()}};
$('cues').addEventListener('change',e=>{const q=P.cues.find(q=>q.id===e.target.closest('.cue')?.dataset.id);if(!q)return;delete q.an;P.auto=false;if(e.target.dataset.c==='t')q.t=Math.max(0,parseFloat(e.target.value.replace(',','.'))||0);else q.text=e.target.value;commit()});
$('cues').addEventListener('focusin',e=>{const q=P.cues.find(q=>q.id===e.target.closest('.cue')?.dataset.id);if(q&&e.target.tagName==='INPUT'){sel={k:'cue',id:q.id};seek(q.t+.3);timeline()}});
$('cues').addEventListener('click',e=>{const b=e.target.closest('[data-c=x]');if(b){P.cues=P.cues.filter(q=>q.id!==b.parentNode.dataset.id);b.blur();commit()}});
$('addCue').onclick=()=>{P.cues.push({id:uid(),t:T,d:2,text:'Câu mới'});commit()};
$('blurs').onclick=e=>{const a=e.target.dataset.b,id=e.target.closest('[data-id]')?.dataset.id,b=P.blurs.find(b=>b.id===id);if(!b)return;if(a==='x')P.blurs=P.blurs.filter(q=>q!==b);else if(a==='m')b.mode=b.mode==='o'?'m':'o';else{sel={k:'blur',id};T=b.t+.01}commit()};
$('mask').onchange=()=>{P.noMask=!$('mask').checked;commit()};$('maskGo').onclick=async()=>{const b=$('maskMsg');stop();$('maskGo').disabled=true;b.textContent='Đang tìm mặt trong từng cảnh.';try{await maskStrangers();commit();const n=P.blurs.filter(x=>x.mode==='face').length;b.textContent=n?`Đã che mặt ở ${n} cảnh. Xem lại một lượt trước khi đăng, mặt quay nghiêng hoặc khuất có thể bị sót.`:'Không thấy mặt người lạ nào.'}catch(e){b.textContent=e.message}finally{$('maskGo').disabled=false}};
$('addBlur').onclick=()=>{if(!P.clips.length)return toast('Thêm clip trước đã');stop();T=Math.min(T,Math.max(0,total()-.5));const b={id:uid(),x:32,y:42,w:36,h:12,t:T,d:Math.max(.5,Math.min(3,total()-T)),mode:'m'};P.blurs.push(b);sel={k:'blur',id:b.id};commit()};
chips('addSt',KIND,'',k=>{const d={hook:['Gõ câu mở đầu',50,16,88],gia:[P.brief.gia||'99.000đ',76,32,80],cta:[P.brief.cta||'Bấm giỏ hàng',50,76,60],y:[P.core?.y||'Ý chính của video',50,30,84],chu:['Chữ của bạn',50,50,80]}[k],s={id:uid(),k,text:d[0],x:d[1],y:d[2],size:d[3],t:T,d:3};P.stickers.push(s);T=Math.min(T+.4,total());sel={k:'st',id:s.id};commit();$('p-text')?.select()});
document.querySelectorAll('.tab label>button').forEach(b=>b.onclick=e=>{e.preventDefault();b.parentNode.querySelector('input').click()});

/* thao tác dựng */
$('split').onclick=()=>{const S=starts(),i=S.findLastIndex(s=>T>s+.1),c=P.clips[i];if(!c||T>S[i]+cd(c)-.1)return toast('Đưa vạch đỏ vào giữa một clip rồi tách');const cut=c.in+(T-S[i])*c.speed;if(cut>c.out-.05)return toast('Chỗ này đang giữ khung hình, tách sớm hơn một chút');P.clips.splice(i+1,0,{...c,id:uid(),in:cut,tr:'cut'});c.out=cut;c.hold=0;commit()};
$('dup').onclick=()=>{const o=find(sel);if(!o)return toast('Chọn một mục ở dòng thời gian trước');const n={...o,id:uid()};if(sel.k==='clip')P.clips.splice(P.clips.indexOf(o)+1,0,n);else{n.t+=n.d;({st:P.stickers,cue:P.cues,blur:P.blurs})[sel.k].push(n)}sel={k:sel.k,id:n.id};commit()};
$('del').onclick=()=>{const o=find(sel);if(!o)return toast('Chọn một mục ở dòng thời gian trước');stop();if(sel.k==='clip'){const i=P.clips.indexOf(o),a=starts()[i],d=cd(o),b=a+d;P.clips.splice(i,1);for(const k of['cues','stickers','blurs'])P[k]=P[k].filter(x=>!(x.t>=a-.01&&x.t+x.d<=b+.01)).map(x=>x.t>=b-.01?{...x,t:Math.max(0,x.t-d)}:x)}else{const k={st:'stickers',cue:'cues',blur:'blurs'}[sel.k];P[k]=P[k].filter(x=>x!==o)}sel=null;commit()};
$('silence').onclick=()=>{const D=total(),o=[];let hit=0;for(const c of P.clips){const m=M.get(c.media);if(!m?.env||!c.vol){o.push(c);continue}const k=thr(m.env),seg=[];for(let i=Math.floor(c.in*20);i<Math.ceil(c.out*20);i++)if(m.env[i]>k){const a=i/20-.12,b=i/20+.17,l=seg.at(-1);if(l&&a-l[1]<.25)l[1]=b;else seg.push([a,b])}
  const s=seg.map(([a,b])=>[Math.max(c.in,a),Math.min(c.out,b)]).filter(([a,b])=>b-a>.35);if(!s.length){o.push(c);continue}hit++;s.forEach(([a,b],i)=>o.push({...c,id:i?uid():c.id,in:a,out:b,tr:i?'cut':c.tr}))}
 if(!hit)return toast('Các clip này không có tiếng nên không có gì để cắt');stop();P.clips=o;const s=D-total();if(P.auto)P.cues=fromWords();commit();toast(s>.05?`Đã bỏ ${s.toFixed(1)} giây lặng`:'Không thấy khoảng lặng nào đáng cắt')};
function bpm(){if(MUS[P.music.id])return MUS[P.music.id][1];const b=M.get(P.music.id)?.buf;if(!b)return 0;const d=b.getChannelData(0),h=Math.round(b.sampleRate/100),e=[];for(let i=0;i<Math.min(d.length,b.sampleRate*40)-h;i+=h){let s=0;for(let j=0;j<h;j+=6)s+=d[i+j]**2;e.push(s)}const f=e.map((v,i)=>Math.max(0,v-(e[i-1]||0)));let best=[0,0];for(let L=37;L<=75;L++){let s=0;for(let i=L;i<f.length;i++)s+=f[i]*f[i-L];if(s>best[0])best=[s,L]}return best[1]?6000/best[1]:0}
$('beat').onclick=()=>{const q=bpm();if(!q)return toast('Chọn nhạc nền trước');stop();const b=60/q;let e=0;for(const c of P.clips){c.hold=0;const mx=((M.get(c.media)?.dur??c.out)-c.in)/c.speed;let n=Math.max(1,Math.round((e+cd(c))/b));while(n>1&&n*b-e>mx+.001)n--;const d=Math.min(mx,Math.max(b*.5,n*b-e));c.out=c.in+d*c.speed;e=e+d-n*b;e=Math.abs(e)<1e-6?0:e}commit();toast(`Các điểm cắt đã rơi vào nhịp, ${Math.round(q)} nhịp mỗi phút`)};
function layLines(ls){const D=total();let sp=speech();if(sp.reduce((a,s)=>a+s[1]-s[0],0)<1)sp=[[.1,D-.1]];const L=sp.reduce((a,s)=>a+s[1]-s[0],0),W=ls.reduce((a,l)=>a+l.length+4,0);const map=x=>{for(const[a,b]of sp){if(x<=b-a+1e-6)return a+x;x-=b-a}return sp.at(-1)[1]};let x=0;P.auto=false;P.cues=ls.map(l=>{const t=map(x+.001);x+=(l.length+4)/W*L;const e=map(x);return{id:uid(),t,d:Math.max(.3,e-t-.03),text:l}})}
$('spread').onclick=()=>{const l=$('lines').value.split('\n').map(s=>s.trim()).filter(Boolean);if(!l.length)return toast('Dán lời thoại vào ô trên trước');if(!P.clips.length)return toast('Thêm clip trước đã');layLines(l);commit();toast(`Đã rải ${l.length} câu phụ đề`)};
const ts=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',');
$('srtIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;const n=s=>{const[a,b]=s.trim().split(/[,.]/);return a.split(':').reduce((x,y)=>x*60+ +y,0)+(+('0.'+(b||0)))};const q=(await f.text()).replace(/\r/g,'').split(/\n\n+/).map(b=>{const l=b.trim().split('\n'),i=l.findIndex(x=>x.includes('-->'));if(i<0)return;const[a,z]=l[i].split('-->').map(n);return{id:uid(),t:a,d:z-a,text:l.slice(i+1).join(' ').replace(/<[^>]+>/g,'')}}).filter(x=>x&&x.d>0);if(!q.length)return toast('File này không có câu phụ đề nào');P.cues=q;commit();toast(`Đã mở ${q.length} câu`);e.target.value=''};
$('srtOut').onclick=()=>P.cues.length?give('phu-de.srt.txt',[...P.cues].sort((a,b)=>a.t-b.t).map((q,i)=>`${i+1}\n${ts(q.t)} --> ${ts(q.t+q.d)}\n${q.text.replace(/\*/g,'')}\n`).join('\n')):toast('Chưa có phụ đề');

/* giọng và nhạc riêng */
async function audioIn(f,to){try{toast('Đang đọc '+(f.name||'giọng'));const m=await load(uid(),f.name||'Giọng thu',"audio",f);DB.put('blob:'+m.id,{name:m.name,kind:'audio',blob:f});stop();P[to].id=m.id;commit();toast('Đã thêm vào video')}catch(e){toast('Không đọc được tiếng trong file này')}}
$('mFile').onchange=e=>{e.target.files[0]&&audioIn(e.target.files[0],'music');e.target.value=''};$('vFile').onchange=e=>{e.target.files[0]&&audioIn(e.target.files[0],'voice');e.target.value=''};
$('addBtn').onclick=()=>$('file').click();
$('vDel').onclick=()=>{stop();P.voice.id=null;commit()};
let mr;$('rec').onclick=async()=>{if(mr){mr.stop();return}try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),ch=[];mr=new MediaRecorder(s);mr.ondataavailable=e=>ch.push(e.data);mr.onstop=()=>{s.getTracks().forEach(t=>t.stop());const b=new Blob(ch,{type:mr.mimeType});mr=null;stop();$('rec').textContent='Thu giọng';$('vMsg').textContent='Nghe lại, chưa ưng thì thu lại.';audioIn(b,'voice')};stop();P.voice.id=null;T=0;mr.start();$('rec').textContent='Dừng thu';$('vMsg').textContent='Đang thu. Đeo tai nghe để nhạc không lọt vào mic.';play()}catch(e){$('vMsg').textContent='Không dùng được mic ở đây. Thu bằng điện thoại rồi bấm Chọn file giọng.'}};

/* ---------- AI ---------- */
const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
const sampleP=use('sample'),dlP=use('downloads');
const SH=['ten','giong','cam','tu'];let shop={};try{shop=JSON.parse(localStorage.dungle_shop||'{}')}catch(e){}
for(const k of SH){$('s-'+k).value=shop[k]||'';$('s-'+k).addEventListener('input',e=>{shop[k]=e.target.value;try{localStorage.dungle_shop=JSON.stringify(shop)}catch(e){}})}
const brief=()=>`Món hàng: ${P.brief.ten||'(chưa điền)'}\nĐiểm đáng mua: ${P.brief.diem||'(chưa điền)'}\nGiá: ${P.brief.gia||'(không nêu)'}\nKêu gọi: ${P.brief.cta||'(tự chọn cho hợp mục tiêu, không bán thì mời bình luận hoặc lưu lại)'}\n${P.brief.vande?'Người xem đang vướng (bắt buộc bám theo): '+P.brief.vande+'\n':''}${P.brief.y?'Ý chính (bắt buộc giữ đúng nghĩa): '+P.brief.y+'\n':''}Lời dặn: ${P.brief.dan||'(không)'}\nShop: ${shop.ten||'(không nêu)'}\nGiọng: ${shop.giong||'gần gũi, tự nhiên, câu ngắn'}\nTừ cấm: ${shop.cam||'(không)'}`;
const RULE='Chỉ dùng thông tin được cung cấp hoặc nhìn thấy trong hình. Không bịa công dụng, số liệu, khuyến mãi, đánh giá của khách. Viết tiếng Việt có dấu, đời thường, không emoji.';
async function sheet(ms,max=4){const per=ms.length<=3?10:ms.length<=6?8:6,one=async(m,r)=>{const n=m.kind==='image'?1:clamp(Math.round(m.dur*1.6),3,per),w=m.w>m.h?300:190,h=Math.round(w*m.h/m.w),c=mk(w*Math.min(5,n),h*Math.ceil(n/5)),x=c.getContext('2d'),v=m.kind==='video'?vid(m.url):null;if(v)await san(v);for(let i=0;i<n;i++){const t=m.kind==='image'?0:m.dur*(i+.5)/n,X=i%5*w,Y=(i/5|0)*h;if(v)await seekTo(v,t);const[a,sw,sh]=v?[v,m.w,m.h]:still(m,t);x.drawImage(a,0,0,sw,sh,X,Y,w,h);x.fillStyle='#000c';x.fillRect(X,Y,84,22);x.fillStyle='#fff';x.font='15px sans-serif';x.fillText(`C${r+1} ${t.toFixed(1)}s`,X+5,Y+16)}if(v)v.src='';return c};
 const cs=[];for(const[r,m]of ms.entries())cs.push(await one(m,r));const G=Array.from({length:Math.min(max,cs.length)},()=>[]);cs.forEach((c,i)=>G[Math.floor(i*G.length/cs.length)].push(c));
 return Promise.all(G.map(g=>{const c=mk(Math.max(...g.map(q=>q.width)),g.reduce((a,q)=>a+q.height+6,0)),x=c.getContext('2d');let y=0;for(const q of g){x.drawImage(q,0,y);y+=q.height+6}return new Promise(r=>c.toBlob(r,'image/jpeg',.84))}))}
const errs={sai_key:'Key Claude không đúng hoặc đã bị khóa. Bấm AI ở góc trên để sửa.',het_tien:'Tài khoản API hết tiền. Nạp thêm ở platform.claude.com.',mat_mang:'Không có mạng nên AI không trả lời được.',not_granted:'Bạn chưa cho phép dùng Claude. Vẫn bấm Dựng nhanh được.',rate_limited:'Claude đang hết lượt. Đợi một lúc rồi thử lại.',session_expired:'Phiên Claude hết hạn, đăng nhập lại nhé.',refused:'Claude không nhận nội dung này. Sửa mô tả rồi thử lại.'};
async function ask(prompt,ms,msg,btn,pre=[]){const s=await Promise.race([use('sample'),new Promise(r=>setTimeout(()=>r(null),12000))]);if(!s){msg.textContent='Chưa bật AI. Bấm Bật AI ở góc trên, hoặc dùng Dựng nhanh.';return}
 const old=btn.textContent;let ctl=new AbortController();btn.textContent='Dừng';const f=btn.onclick;btn.onclick=()=>ctl.abort();msg.textContent='Claude đang xem hình và nghĩ, thường mất 20 đến 90 giây.';
 try{const o={signal:ctl.signal,cache:false,...(ms?{modelTier:'complex'}:{})};if(ms){const l=await s.limits().catch(()=>null);if(l?.images){const mx=l.images.maxCount||1;o.images=[...pre.slice(0,mx),...(mx>pre.length?await sheet(ms,Math.min(5,mx-pre.length)):[])]}else prompt+='\n(Không gửi được hình, hãy dựa vào tên file.)'}return await s.json(prompt,o)}
 catch(e){msg.textContent=e.code==='cancelled'?'Đã dừng.':errs[e.code]||'AI trả lời lỗi. Bấm lại lần nữa nhé.'}finally{btn.textContent=old;btn.onclick=f}}
const str=(v,n=200)=>{if(typeof v!=='string'&&typeof v!=='number')return'';const t=String(v).trim();if(t.length<=n)return t;const c=t.slice(0,n-1);return c.slice(0,Math.max(c.lastIndexOf(' '),n*.6)).replace(/[\s,.;:]+$/,'')+'…'};
/* Trần hashtag: TikTok và Instagram chặn quá 5; hai nơi còn lại là mức khuyên dùng */
const NEN={tiktok:['TikTok',5,'https://www.tiktok.com/tiktokstudio/upload'],reels:['Instagram',5,'https://www.instagram.com/'],fb:['Facebook',5,'https://www.facebook.com/reels/create'],shorts:['YouTube Shorts',3,'https://studio.youtube.com']};
const the=(a,n)=>{const o=new Map();for(const x of Array.isArray(a)?a:[]){const t=str(x,40).replace(/[^\p{L}\p{M}\p{N}_]/gu,'');if(t&&!/^(fyp|foryou|foryoupage|viral|xuhuong|trending|trend|reels|explore)$/i.test(t))o.set(t.toLowerCase(),'#'+t)}return[...o.values()].slice(0,n)};
const nen=()=>NEN[P.post.nen]?P.post.nen:'tiktok',demThe=t=>(t.match(/#[\p{L}\p{M}\p{N}_]+/gu)||[]);
const ghepBai=(b,n)=>{const c=str(b?.cap??b?.caption,2000),t=the(b?.tags??b?.hashtags,n);return c?c.replace(/\s*#[\p{L}\p{M}\p{N}_]+/gu,'').trim()+(t.length?'\n\n'+t.join(' '):''):''};
function setPost(j){const p=P.post,t=(Array.isArray(j.titles)?j.titles:[]).map(x=>str(x,160)).filter(Boolean).slice(0,10);if(t.length)p.titles=t;p.bai={...p.bai};
 for(const k in NEN){const x=j.bai?ghepBai(j.bai[k],NEN[k][1]):ghepBai(j,NEN[k][1]);if(x)p.bai[k]=x}
 if(j.bai){p.khoa=(Array.isArray(j.khoa)?j.khoa:[]).map(x=>str(x,60)).filter(Boolean).slice(0,6);p.ghim=str(j.ghim,300);p.bia=str(j.bia,60);p.them=the(j.them,8)}
 p.cap=p.bai[nen()]||p.cap;$('cap').value=p.cap;baiUI()}
function baiUI(){const p=P.post,k=nen(),[ten,max]=NEN[k],n=demThe(p.cap||''),co=new Set(n.map(x=>x.toLowerCase()));chips('pNen',Object.fromEntries(Object.entries(NEN).map(([a,b])=>[a,b[0]])),k,v=>{p.nen=v;p.cap=p.bai?.[v]||p.cap;$('cap').value=p.cap;commit();baiUI()});
 $('pDem').textContent=!p.cap?'':n.length>max?`${n.length} hashtag, ${ten} ${k==='tiktok'||k==='reels'?'chỉ cho':'nên dùng'} ${max}. Bỏ bớt ${n.length-max} cái.`:`${n.length} trên ${max} hashtag`;$('pDem').classList.toggle('qua',n.length>max);
 $('pThemBox').hidden=!p.them?.length;put($('pThem'),(p.them||[]).map(x=>`<button data-h="${esc(x)}" aria-pressed="${co.has(x.toLowerCase())}">${esc(x)}</button>`).join(''));
 $('pPhu').hidden=!(p.ghim||p.bia||p.khoa?.length);put($('pPhuIn'),[['Chữ trên ảnh bìa',p.bia],['Bình luận ghim',p.ghim],['Người mua hay tìm',(p.khoa||[]).join(', ')]].filter(x=>x[1]).map(([a,b])=>`<div><span><small>${a}</small><br>${esc(b)}</span><button data-c="${esc(b)}">Chép</button></div>`).join(''));$('capMo').textContent='Chép và mở '+ten}
/* ---------- lựa chọn dựng ---------- */
const OPT={muc:{ban:'Bán hàng',xem:'Nhiều xem',hieu:'Thương hiệu'},loi:{ai:'Giọng AI',goc:'Tiếng gốc',chu:'Chỉ chữ'},dai:{auto:'Tự động',s15:'15s',s30:'30s',s60:'60s'},nhip:{vua:'Vừa phải',manh:'Dồn dập'},
 kieu:{review:'Đánh giá',tiepthi:'Tiếp thị liên kết',mohop:'Mở hộp',truocsau:'Trước và sau',top:'Top mẹo',hautruong:'Hậu trường',flash:'Khuyến mãi',chuyengia:'Chuyên gia',kechuyen:'Kể chuyện'},
 tong:{nang:'Năng động',nhe:'Nhẹ nhàng',vui:'Vui nhộn',sang:'Sang trọng',pro:'Chuyên nghiệp'}};
const opt=k=>P.brief[k]||Object.keys(OPT[k])[0];
document.querySelectorAll('[data-b]').forEach(e=>{if(OPT[e.dataset.b])e.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b){P.brief[e.dataset.b]=b.dataset.v;commit()}})});

/* ---------- nghe và đọc: giao việc cho speech.js ---------- */
let wk=null,wn=0,wbusy=false;const CHAM=matchMedia('(pointer:coarse)').matches;
/* điện thoại ít bộ nhớ: đọc xong thì trả lại chỗ trước khi nén video. Bộ giọng đã lưu trong máy nên lần sau mở lại nhanh */
const nhaBoNho=()=>{if(CHAM&&wk&&!wbusy){wk.terminate();wk=null}};
let khoaMan=null;const giuMan=async on=>{try{if(on)khoaMan??=await navigator.wakeLock?.request('screen');else{await khoaMan?.release();khoaMan=null}}catch(e){khoaMan=null}};
/* nén 1080p không nổi thì tự hạ 720p thay vì báo lỗi */
async function nenChac(res,fps,on){nhaBoNho();await giuMan(true);try{try{return await render(res,fps,on)}catch(e){if(e.stop||cancel||res<=720)throw e;on(0,'Máy không kham 1080p, chuyển sang 720p');return await render(720,30,on)}}finally{giuMan(false)}}
function speechJob(m,box){if(wbusy)return Promise.reject(Error('Đang làm việc trước, đợi chút'));wbusy=true;
 const id=++wn;return new Promise((ok,no)=>{try{wk??=new Worker(new URL('speech.js',document.baseURI),{type:'module'})}catch(e){return no(e)}
  wk.onerror=()=>{wk=null;no(Error('Trình duyệt này không chạy được bộ tiếng nói'))};
  wk.onmessage=({data:d})=>{if(d.id!==id)return;if(d.type==='load')stat(box,`Đang tải bộ tiếng nói, chỉ lần đầu (${Math.round(d.p*d.mb)}/${d.mb} MB)`,d.p);if(d.type==='stage')stat(box,d.text,d.p);if(d.type==='done')ok(d);if(d.type==='fail')no(Error(d.text))};
  wk.postMessage({...m,id})}).finally(()=>wbusy=false)}
const pill=$('pill');let pillT;new MutationObserver(()=>{const b=$('aiMsg');if($('aiGo').disabled||$('aiGo').textContent==='Dừng'||$('quick').disabled){const r=b.getBoundingClientRect(),q=$('body').getBoundingClientRect();pill.hidden=tab==='mot';$('pillT').textContent=b.firstChild?.textContent||'';const g=b.querySelector('progress');$('pillP').hidden=!g;if(g)$('pillP').value=g.value}}).observe($('aiMsg'),{childList:true,characterData:true,subtree:true});
function stat(box,t,p){box.textContent=t;if(p!=null){const b=document.createElement('progress');b.max=1;b.value=p;box.append(b)}}
async function heard(m,box){if(m.words)return m.words;if(!m.buf)return m.words=[];const x=new OfflineAudioContext(1,Math.max(1,Math.ceil(m.buf.duration*16000)),16000),s=x.createBufferSource();s.buffer=m.buf;s.connect(x.destination);s.start();const pcm=(await x.startRendering()).getChannelData(0);
 const{words:w}=await speechJob({do:'listen',pcm},box);const o=[];for(const q of w){if(q.w==='i'&&o.at(-1)?.w==='a'){o.at(-1).w='AI';o.at(-1).b=q.b}else o.push(q)}m.words=o;DB.put('words:'+m.id,o);return o}
/* ---------- nhìn khuôn mặt, chạy trên máy (face-api, MIT) ---------- */
let faceP=null,faceMs=0;
const faceLib=()=>faceP??=(async()=>{const F=await import(new URL('face/face.js',document.baseURI).href),u=new URL('face',document.baseURI).href;await F.tf.setBackend('webgl').catch(()=>{});await F.tf.ready();await Promise.all([F.nets.ssdMobilenetv1.loadFromUri(u),F.nets.faceLandmark68Net.loadFromUri(u)]);const c=mk(256,256);c.getContext('2d').fillRect(0,0,256,256);await F.detectAllFaces(c,new F.SsdMobilenetv1Options());return F})().catch(()=>null);
async function facesIn(F,c,x){const t=performance.now(),D=await F.detectAllFaces(c,new F.SsdMobilenetv1Options({minConfidence:.22,maxResults:14})).withFaceLandmarks();faceMs=performance.now()-t;
 const lum=(X,Y,W,H)=>{const a=x.getImageData(Math.round(X),Math.round(Y),Math.max(2,Math.round(W)),Math.max(2,Math.round(H))).data,o=[];for(let i=0;i<a.length;i+=4)o.push(a[i]*.3+a[i+1]*.59+a[i+2]*.11);return o.sort((p,q)=>p-q)};
 return D.map(d=>{const b=d.detection.box,o={x:b.x/c.width,y:b.y/c.height,w:b.width/c.width,h:b.height/c.height};if(o.w*o.h>.05){let v=0;for(const e of[d.landmarks.getLeftEye(),d.landmarks.getRightEye()]){const xs=e.map(p=>p.x),ys=e.map(p=>p.y),w=Math.max(...xs)-Math.min(...xs),X=(Math.max(...xs)+Math.min(...xs))/2,Y=(Math.max(...ys)+Math.min(...ys))/2,L=lum(X-w*.55,Y-w*.28,w*1.1,w*.56),K=lum(X-w*.4,Y+w*.75,w*.8,w*.4),ch=K[K.length>>1]||1;v+=(ch-L[Math.floor(L.length*.08)])/ch/2}o.eye=v}return o})}
/* lấy mẫu mặt trong khoảng a..b giây; máy chậm thì tự lấy thưa lại để không bắt người dùng chờ */
async function scan(m,a,b,step,budget){const F=await faceLib();if(!F)return;m.fs??=[];const v=m.kind==='video'?vid(m.url):null,k=Math.min(1,960/Math.max(m.w,m.h)),c=mk(m.w*k,m.h*k),x=c.getContext('2d',{willReadFrequently:true});if(v)await san(v);const t0=performance.now();let n=v?Math.max(1,Math.ceil((b-a)/step)+1):1;if(faceMs)n=Math.min(n,Math.max(3,Math.floor(budget/faceMs)));
 for(let i=0;i<n;i++){const t=n===1?a:a+(b-a)*i/(n-1);if(m.fs.some(f=>Math.abs(f.t-t)<step*.35))continue;if(v)await seekTo(v,clamp(t,0,m.dur-.04));x.drawImage(v||m.bmp,0,0,c.width,c.height);m.fs.push({t,f:await facesIn(F,c,x)});if(performance.now()-t0>budget*1.6)break}m.fs.sort((p,q)=>p.t-q.t);if(v)v.src=''}
const mainFace=f=>f.f.filter(q=>q.w*q.h>.05).sort((a,b)=>b.w*b.h-a.w*a.h)[0];
/* mặt nhỏ ở hậu cảnh là người lạ; nội suy giữa hai mẫu gần nhất nên vùng che đi theo người */
function strangersAt(m,t){const L=m.fs||[];if(!L.length)return[];let i=L.findLastIndex(f=>f.t<=t+1e-3);const A=L[Math.max(0,i)],B=L[Math.min(L.length-1,i+1)],sm=f=>f.f.filter(q=>q.w*q.h<.02),near=(q,R)=>R.map(z=>[Math.hypot(z.x+z.w/2-q.x-q.w/2,z.y+z.h/2-q.y-q.h/2),z]).sort((a,b)=>a[0]-b[0])[0],a=Math.abs(A.t-t)<.9?sm(A):[],b=Math.abs(B.t-t)<.9?sm(B):[],u=B.t>A.t?clamp((t-A.t)/(B.t-A.t),0,1):0,o=[],used=new Set();for(const p of a){const n=near(p,b);if(n&&n[0]<.2){used.add(n[1]);const z=n[1],l=k=>p[k]+(z[k]-p[k])*u;o.push({x:l('x'),y:l('y'),w:Math.max(p.w,z.w),h:Math.max(p.h,z.h)})}else if(u<.75)o.push(p)}for(const z of b)if(!used.has(z)&&u>.25)o.push(z);return o}
/* đo độ nét theo thời gian để né đoạn lia máy, nhòe: q[i] là điểm 0 đến 1 của mỗi khoảng step giây */
const look=m=>m.q||m.kind!=='video'?Promise.resolve():m.lk??=look1(m).finally(()=>m.lk=null);
async function look1(m){const n=clamp(Math.round(m.dur/.2),4,60),W=108,H=Math.max(2,Math.round(W*m.h/m.w)),x=mk(W,H).getContext('2d',{willReadFrequently:true}),v=vid(m.url),a=[];try{await san(v);let old=null;for(let i=0;i<n;i++){await seekTo(v,m.dur*(i+.5)/n);x.drawImage(v,0,0,W,H);const d=x.getImageData(0,0,W,H).data,g=new Float32Array(W*H);for(let k=0;k<g.length;k++)g[k]=d[k*4]*.3+d[k*4+1]*.59+d[k*4+2]*.11;let e=0,mv=0;for(let y=1;y<H-1;y++)for(let z=1;z<W-1;z++){const k=y*W+z;e+=Math.abs(4*g[k]-g[k-1]-g[k+1]-g[k-W]-g[k+W]);if(old)mv+=Math.abs(g[k]-old[k])}a.push([e/g.length,old?mv/g.length:0]);old=g}
  if(a[1])a[0][1]=a[1][1];const s=[...a].map(q=>q[0]).sort((p,q)=>p-q),top=s[Math.floor(s.length*.85)]||1;m.q=a.map(([e,mv])=>Math.sqrt(clamp(e/top,0,1))*(1-clamp((mv-5)/16,0,.9)));m.step=m.dur/n;const mx=Math.max(.15,...m.q);m.q=m.q.map(q=>q/mx)}catch(e){}finally{v.src=''}
 if(m.q)try{if(CHAM)await scan(m,0,m.dur-.05,faceMs>600?m.dur*2:Math.max(.5,m.dur/3),3000);if(!CHAM||(m.fs||[]).some(mainFace))await scan(m,0,m.dur-.05,.25,CHAM?3000:9000);const E=(m.fs||[]).map(f=>[f.t,mainFace(f)?.eye]).filter(e=>e[1]!=null);if(E.length>2){const top=E.map(e=>e[1]).sort((a,b)=>a-b)[Math.floor(E.length*.75)];for(const[t,e]of E)if(e<top*.72){const i=clamp(Math.floor(t/m.step),0,m.q.length-1);for(const k of[i-1,i,i+1])if(m.q[k]!=null)m.q[k]*=k===i?.2:.55}}}catch(e){}}
const qAt=(m,a,b)=>{if(!m.q)return 1;let s=0,n=0,lo=1;for(let i=Math.floor(a/m.step);i<=Math.min(m.q.length-1,Math.floor((b-.01)/m.step));i++){s+=m.q[i];lo=Math.min(lo,m.q[i]);n++}return n?s/n*.5+lo*.5:0};
/* tìm đoạn nét nhất dài need giây quanh chỗ AI chọn; thiếu thì quay chậm nhẹ hoặc giữ khung cuối, máy vẫn đẩy vào */
function bestCut(m,a,b,need,used=[],far=5){let best=null;const lap=(s,e)=>used.some(([x,y])=>Math.min(e,y)-Math.max(s,x)>.25);for(const h of[0,.15,.3,.45])for(const sp of[1,.8]){const L=(need*(1-h))*sp;if(L>m.dur||h&&L<.35)continue;for(let s=Math.max(0,Math.min(a-far,m.dur-L));s<=Math.min(m.dur-L,a+far)+1e-6;s+=.1){const v=qAt(m,s,s+L)*2-Math.min(.3,Math.abs(s-a)*.15)-(1-sp)*.5-h*.75-(lap(s,s+L)?.42:0);if(!best||v>best[0])best=[v,s,s+L,sp,need*h,lap(s,s+L)]}}return best}
/* chọn cảnh khi không có AI: đoạn nét nhất mở đầu, đoạn nét nhì ở clip khác để kết, giữa theo thứ tự quay; né lấy lại đoạn đã dùng */
function chonCanh(ms,n){const W=2.4,all=[];ms.forEach((m,i)=>{if(m.kind==='image'){all.push({m:i,a:0,b:W,v:.72});return}const L=Math.min(W,m.dur),st=Math.max(.3,L/4);for(let a=0;a<=m.dur-L+.01;a+=st)all.push({m:i,a:+a.toFixed(2),b:+(a+L).toFixed(2),v:qAt(m,a,a+L)})});
 const o=[],dem={};while(o.length<n&&all.length){let best=null;for(const c of all){const trung=o.filter(q=>q.m===c.m).reduce((t,q)=>t+Math.max(0,Math.min(q.b,c.b)-Math.max(q.a,c.a)),0),v=c.v-(dem[c.m]||0)*.22-trung*.5;if(!best||v>best[0])best=[v,c]}o.push({...best[1]});dem[best[1].m]=(dem[best[1].m]||0)+1}
 if(o.length<3)return o;const mo=o[0],k=o.findIndex((c,i)=>i&&c.m!==mo.m),ket=o[k>0?k:1],giua=o.filter(c=>c!==mo&&c!==ket).sort((a,b)=>a.a-b.a||a.m-b.m),xep=[];let tr=mo.m;while(giua.length){let k=giua.findIndex((c,i)=>c.m!==tr&&(giua.length>1||c.m!==ket.m));if(k<0)k=Math.max(0,giua.findIndex(c=>c.m!==tr));const[c]=giua.splice(k,1);xep.push(c);tr=c.m}const c=[mo,...xep,ket],xau=a=>a.reduce((t,x,i)=>t+(i&&x.m===a[i-1].m?1:0),0);for(let i=1;i<c.length-2;i++)for(let k=i+1;k<c.length-1;k++){const d=[...c];[d[i],d[k]]=[d[k],d[i]];if(xau(d)<xau(c))c.splice(0,c.length,...d)}return c}
const blurry=m=>{if(!m.q)return'';const o=[];m.q.forEach((q,i)=>{if(q>.35)return;const a=i*m.step,l=o.at(-1);if(l&&a-l[1]<.02)l[1]=a+m.step;else o.push([a,a+m.step])});return o.length?', đoạn nhòe hoặc lia máy nên tránh: '+o.slice(0,14).map(([a,b])=>`${a.toFixed(1)}-${b.toFixed(1)}`).join(', '):''};
/* gom chữ thành câu phụ đề, giữ giờ của từng chữ */
function fixes(ws){const L=(shop.tu||'').split(/[,\n;]+/).map(x=>x.split('=').map(y=>y.trim())).filter(x=>x[0]&&x[1]).map(([a,b])=>[a.toLowerCase().normalize('NFC').split(/\s+/),b]);if(!L.length)return ws;const o=[];for(let i=0;i<ws.length;){const m=L.find(([a])=>a.every((x,k)=>ws[i+k]?.w===x));if(m){const e=ws[i+m[0].length-1],W=m[1].split(/\s+/),a=ws[i].a,d=(e.b-a)/W.length;W.forEach((w,k)=>o.push({w,a:a+k*d,b:a+(k+1)*d}));i+=m[0].length}else o.push(ws[i++])}return o}
function group(ws){ws=fixes(ws);const o=[];let c=null;ws.forEach((w,i)=>{if(!c||w.a-c.z>.5||c.a.length>=5||w.b-c.t>2.3){c={t:w.a,a:[],z:0};o.push(c)}c.a.push(w);c.z=w.b});
 o.forEach((c,i)=>{const n=o[i+1];if(n&&n.a.length===1&&c.a.length<=5&&n.t-c.z<.3){c.a.push(...n.a);c.z=n.z;n.a=[]}});
 const k=o.filter(c=>c.a.length);return k.map((c,i)=>({id:uid(),t:c.t,d:Math.max(.25,Math.min((k[i+1]?.t??1e9)-c.t-.01,c.z-c.t+.25)),text:c.a.map(w=>w.w).join(' '),w:c.a.map(w=>+(w.a-c.t).toFixed(2))}))}
function fromWords(){const v=M.get(P.voice.id),D=total();if(v?.words?.length)return group(v.words.filter(w=>w.a<D-.1));const S=starts(),all=[];P.clips.forEach((c,i)=>{if(!c.vol)return;for(const w of M.get(c.media)?.words||[]){const m=(w.a+w.b)/2;if(m>=c.in&&m<=c.out)all.push({w:w.w,a:S[i]+Math.max(0,w.a-c.in)/c.speed,b:S[i]+(Math.min(w.b,c.out)-c.in)/c.speed})}});return group(all)}
async function hearAll(box){const v=M.get(P.voice.id),ms=v?[v]:[...new Set(P.clips.filter(c=>c.vol).map(c=>c.media))].map(i=>M.get(i)).filter(m=>m?.buf);for(const m of ms)await heard(m,box);return ms.length}
$('hear').onclick=async()=>{const b=$('hearMsg');stop();$('hear').disabled=true;try{if(!await hearAll(b)){b.textContent='Các clip này không có tiếng. Thử mục Âm thanh để tạo giọng đọc.';return}const q=fromWords();if(!q.length){b.textContent='Không nghe thấy lời nói nào.';return}P.cues=q;P.auto=true;commit();b.textContent=`Xong ${q.length} câu. Bấm vào câu để sửa, hoặc để AI sửa chính tả.`}catch(e){b.textContent=e.message}finally{$('hear').disabled=false}};
$('polish').onclick=async()=>{const L=[...P.cues].sort((a,b)=>a.t-b.t);if(!L.length)return toast('Chưa có phụ đề');const j=await ask(`Đây là phụ đề tiếng Việt máy nghe ra, mỗi phần tử một câu ngắn nối tiếp nhau. Sửa lỗi nghe nhầm, chính tả, viết hoa tên riêng và đầu câu. Giữ nguyên ý và số chữ, không gộp hay tách câu. Bọc 1 từ quan trọng bằng dấu * ở khoảng một phần ba số câu. Ngữ cảnh: ${P.brief.ten||'video bán hàng'}.\n${JSON.stringify(L.map(q=>q.text))}\nTrả về duy nhất mảng JSON gồm đúng ${L.length} chuỗi.`,null,$('hearMsg'),$('polish'));
 if(!j)return;if(!Array.isArray(j)||j.length!==L.length){$('hearMsg').textContent='AI trả về lệch số câu. Bấm lại lần nữa nhé.';return}L.forEach((q,i)=>{const t=str(j[i],200);if(t){q.text=t;if(q.w&&words(t).length!==q.w.length)delete q.w}});P.auto=false;commit();$('hearMsg').textContent='Đã sửa chính tả.'};
const FILL=new Set(['ờ','ờm','ừm','ừ','ơ','à','á','ậm']),REP=new Set('mình là thì cái nó cho và mà có để các những một rồi tức này đó sẽ của với'.split(' '));
$('filler').onclick=async()=>{const b=$('clipMsg');stop();$('filler').disabled=true;try{for(const id of new Set(P.clips.filter(c=>c.vol).map(c=>c.media))){const m=M.get(id);if(m?.buf)await heard(m,b)}
  const D=total(),o=[];let n=0;for(const c of P.clips){const ws=(M.get(c.media)?.words||[]).filter(w=>(w.a+w.b)/2>=c.in&&(w.a+w.b)/2<=c.out);if(!ws.length||!c.vol){o.push(c);continue}const R=[];let br=true;ws.forEach((w,i)=>{const nx=ws[i+1];if(FILL.has(w.w)||nx&&nx.w===w.w&&REP.has(w.w)){n++;br=true;return}const l=R.at(-1);if(!br&&l&&w.a-l[1]<.45)l[1]=w.b;else R.push([w.a,w.b]);br=false});
   R.map(([a,z])=>[Math.max(c.in,a-.05),Math.min(c.out,z+.08)]).filter(([a,z])=>z-a>.2).forEach(([a,z],i)=>{const l=o.at(-1);if(i&&l&&l.media===c.media&&a-l.out<.02)l.out=z;else o.push({...c,id:i?uid():c.id,in:a,out:z,tr:i?'cut':c.tr})})}
  if(!o.length)return;P.clips=o;if(P.auto||!P.cues.length){P.cues=fromWords();P.auto=true}commit();b.textContent=n?`Đã bỏ ${n} tiếng thừa, video gọn hơn ${(D-total()).toFixed(1)} giây.`:'Không thấy tiếng ờ, à hay nói lặp nào.'}catch(e){b.textContent=e.message}finally{$('filler').disabled=false}};

/* tách một câu đọc thành các phụ đề ngắn, chia giờ theo độ dài chữ */
function chunk(s,t,d){const W=words(s);if(!W.length)return[];const L=W.reduce((a,w)=>a+w.w.length+1.500+(/[.,!?]$/.test(w.w)?3:0),0);let x=0,c=[];const o=[];W.forEach((w,i)=>{c.push({...w,at:t+x/L*d});x+=w.w.length+1.500+(/[.,!?]$/.test(w.w)?3:0);const left=W.length-i-1;if(!left||c.length>=3&&/[.,!?]$/.test(w.w)&&left>1||c.length>=5&&left>1&&(!(w.h&&W[i+1].h)||c.length>7)){o.push({id:uid(),t:c[0].at,d:t+x/L*d-c[0].at+(left?0:.06),text:c.map(q=>q.h?`*${q.w.replace(/[.,!?]+$/,'')}*${q.w.match(/[.,!?]+$/)?.[0]||''}`:q.w).join(' '),w:c.map(q=>+(q.at-c[0].at).toFixed(2))});c=[]}});return o}
const VOICE={f2:['Nữ tươi vui',1],m1:['Nam hào hứng',5],f3:['Nữ phát thanh',2],m3:['Nam tự tin',7],f5:['Nữ dịu dàng',4],m5:['Nam ấm áp',9],nhe:['Giọng nhẹ, tải nhanh',-1]};
let VR=44100;
/* làm giọng sáng và gần: bỏ ù, đẩy độ rõ, thêm hơi, nén nhẹ cho đều */
async function polishVoice(a,rate){const x=new OfflineAudioContext(1,a.length+2205,rate),b=x.createBuffer(1,a.length,rate);b.copyToChannel(a,0);const n=x.createBufferSource();n.buffer=b;const f=(t,h,g,q=.8)=>{const z=x.createBiquadFilter();z.type=t;z.frequency.value=h;z.gain.value=g;z.Q.value=q;return z},c=x.createDynamicsCompressor();c.threshold.value=-20;c.ratio.value=2.6;c.attack.value=.006;c.release.value=.12;c.knee.value=10;[f('highpass',95,0),f('peaking',260,-2.5),f('peaking',3300,3.5),f('highshelf',7500,rate>30000?4:1),c].reduce((p,z)=>p.connect(z),n).connect(x.destination);n.start();return(await x.startRendering()).getChannelData(0).slice()}
const speak=async(lines,box)=>{const d=await speechJob({do:'read',sid:(VOICE[P.voice.who]||VOICE.f2)[1],lines,speed:(P.voice.speed||100)/100,pitch:(P.voice.pitch||100)/100},box);VR=d.rate;if(d.note)toast(d.note);for(let i=0;i<d.audio.length;i++)d.audio[i]=await polishVoice(d.audio[i],VR);let p=.01;for(const a of d.audio)for(let i=0;i<a.length;i+=3)p=Math.max(p,Math.abs(a[i]));for(const a of d.audio)for(let i=0;i<a.length;i++)a[i]*=.92/p;return d.audio};
function voiceMedia(parts){const n=Math.ceil(Math.max(...parts.map(p=>p.t+p.x.length/VR))*VR)+10,b=ac().createBuffer(1,n,VR),d=b.getChannelData(0);for(const p of parts)d.set(p.x,Math.round(p.t*VR));
 const w=new DataView(new ArrayBuffer(44+n*2)),tx=(o,s)=>[...s].forEach((c,i)=>w.setUint8(o+i,c.charCodeAt()));tx(0,'RIFF');w.setUint32(4,36+n*2,true);tx(8,'WAVEfmt ');w.setUint32(16,16,true);w.setUint16(20,1,true);w.setUint16(22,1,true);w.setUint32(24,VR,true);w.setUint32(28,VR*2,true);w.setUint16(32,2,true);w.setUint16(34,16,true);tx(36,'data');w.setUint32(40,n*2,true);for(let i=0;i<n;i++)w.setInt16(44+i*2,clamp(d[i],-1,1)*32767,true);
 const m={id:uid(),name:'Giọng AI',kind:'audio',buf:b,env:envelope(b),dur:b.duration,blob:new Blob([w.buffer],{type:'audio/wav'})};M.set(m.id,m);DB.put('blob:'+m.id,{name:m.name,kind:'audio',blob:m.blob});return m.id}
$('tts').onclick=async()=>{const own=$('vText').value.split('\n').map(s=>s.trim()).filter(Boolean),cs=[...P.cues].sort((a,b)=>a.t-b.t),L=own.length?own:cs.map(q=>q.text),b=$('vMsg');if(!L.length)return toast('Gõ lời cần đọc trước');stop();$('tts').disabled=true;
 try{const A=await speak(L,b);let t=.1;const parts=A.map((x,i)=>{if(!own.length)t=Math.max(t,cs[i].t);const p={x,t};t+=x.length/VR+(own.length?.2:.05);return p});P.voice.id=voiceMedia(parts);P.auto=false;P.cues=parts.flatMap((p,i)=>chunk(L[i],p.t,p.x.length/VR));commit();const o=t-total();b.textContent=o>.3?`Đã đọc xong. Giọng dài hơn video ${o.toFixed(1)} giây, kéo dài clip hoặc tăng tốc độ đọc.`:'Đã đọc xong và khớp phụ đề theo giọng.'}catch(e){b.textContent=e.message}finally{$('tts').disabled=false}};
$('ttsTry').onclick=async()=>{const t=$('vText').value.split('\n')[0].trim()||P.cues[0]?.text||'Xin chào cả nhà, hôm nay mình có món này hay lắm.',x=ac();x.resume();stop();try{const[a]=await speak([t],$('vMsg')),b=x.createBuffer(1,a.length,VR);b.copyToChannel(a,0);const n=x.createBufferSource();n.buffer=b;n.connect(x.destination);n.start();$('vMsg').textContent=`${(VOICE[P.voice.who]||VOICE.f2)[0]}. Chưa ưng thì chọn giọng khác rồi nghe lại.`}catch(e){$('vMsg').textContent=e.message}};

/* ---------- AI dựng ---------- */
const LEN={auto:'21 đến 34 giây nếu đủ cảnh nét',s15:'khoảng 15 giây',s30:'khoảng 30 giây',s60:'khoảng 60 giây'};
const CRAFT=`BƯỚC 1, TÌM BẢN CHẤT (làm trước khi viết bất cứ lời nào, ghi vào "core"):
- Ai xem? Một người cụ thể trong một tình huống cụ thể, không phải "mọi người".
- Họ đang vướng gì? Một nỗi bực, thắc mắc hay mong muốn có thật mà video này giải quyết được.
- Xem xong họ phải nhớ đúng MỘT câu nào? Câu đó phải cụ thể, kiểm chứng được, không phải lời khen chung chung.
- Hình nào trong kho clip CHỨNG MINH câu đó? Chỉ rõ clip và giây. Không có hình chứng minh thì hạ ý xuống mức hình chứng minh được, và ghi cảnh cần quay thêm vào "thieu".
BƯỚC 2, DỰNG QUANH Ý ĐÓ:
1. Mở (2 giây đầu): nêu đúng chỗ vướng hoặc kết quả gây tò mò, bằng hình mạnh nhất, chữ to và lời nói cùng lúc. Không chào, không giới thiệu.
2. Lật: cho thấy câu trả lời là gì, càng sớm càng tốt.
3. Chứng minh: hình phải cho thấy đúng điều lời đang nói. Lời nói một đằng hình một nẻo là hỏng.
4. Ý chính phải được NÓI THÀNH LỜI ở một cảnh và hiện chữ to đúng lúc đó ("key").
5. Kết: trả lời trọn chỗ vướng đã nêu lúc mở, rồi một lời kêu gọi duy nhất hợp với ý đó. Câu cuối nối ngược câu đầu.
6. Phép thử: bỏ từng cảnh một, bỏ đi mà ý vẫn đủ thì cảnh đó thừa, xóa. Thà 10 giây đủ ý còn hơn 30 giây loãng.
7. Lời như nói với một người bạn, câu ngắn, động từ mạnh, chi tiết mắt thấy được. Cấm sáo rỗng: siêu phẩm, đỉnh cao, không thể bỏ lỡ, chất lượng tuyệt vời, uy tín, nhanh tay, hot hit, cứu tinh, chân ái.
8. Đọc to từng câu lên: phải nghe như người Việt đang nói chuyện, đủ chủ ngữ, không dịch từng chữ, không cụt lủn khó hiểu. Chữ mở đầu đứng một mình cũng phải hiểu ngay, có từ được bọc dấu *, và là câu nói thật hoặc câu hỏi thật, không phải khẩu hiệu.\n   Không chọn khung mắt nhắm, mặt đang cử động dở, ngón tay che ống kính.
9. Cảnh nào là bằng chứng của ý chính thì đặt "giu":true, app sẽ giữ đúng đoạn đó dù hơi rung. Các cảnh khác app được phép dịch sang chỗ nét hơn gần đó.
10. Có mặt người lạ, biển số, số điện thoại thì chọn cảnh khác, hoặc che bằng "che": hộp tính theo phần trăm khung hình 9:16 đã xuất, chỉ trùm vừa đủ mặt hoặc số, đừng che mất điều cần chứng minh.`;
const PLANF=()=>`"core":{"ai":"","vande":"","y":"","chung":"clip nào, giây nào, thấy gì","lam":""},"key":{"scene":số thứ tự cảnh nói ra ý chính,"text":"ý chính rút còn tối đa 6 từ"},"thieu":["cảnh nên quay thêm để ý mạnh hơn, tối đa 3, đủ rồi thì để rỗng"],"hooks":[{"hook":"","say":"","why":""}],"scenes":[{"clip":1,"start":0,"end":2.5,"say":"","transition":"${Object.keys(TR).join('|')}","move":"none|in|out|left|right|up","giu":false}],"che":[{"scene":1,"x":0,"y":0,"w":0,"h":0}] hoặc [],"capY":vị trí dọc của phụ đề từ 20 đến 70 sao cho không đè lên mặt hay món hàng (thường 66),"cta":"tối đa 4 từ","music":"vui|sang|cuon|chill","style":số 0 đến 5 (${ST.map((s,i)=>i+' '+s.n).join(', ')}),"title":kiểu tiêu đề 0 đến 3 (${TT.map((t,i)=>i+' '+t.n).join(', ')}),"filter":"${Object.keys(FX).join('|')}" (auto là tự làm sáng, nên dùng)`;
function planRules(loi,ms=[]){const foot=ms.reduce((a,m)=>a+(m.kind==='image'?3:m.q?m.q.filter(q=>q>.35).length*m.step:m.dur),0);return `${CRAFT}
Mục tiêu: ${{ban:'bán hàng: cho thấy hàng, lý do mua, giá nếu có, chốt',xem:'nhiều lượt xem: giữ chân tới giây cuối, gợi bình luận, bán nhẹ hoặc không bán',hieu:'xây thương hiệu: cảm xúc và cá tính, tên shop xuất hiện sớm, không ép mua'}[opt('muc')]}. ${foot*1.6<(opt('dai')==='s60'?45:opt('dai')==='s30'?24:opt('dai')==='s15'?12:20)?`Kho clip chỉ có khoảng ${foot.toFixed(0)} giây hình nét, nên dựng tối đa ${Math.max(7,foot*1.6).toFixed(0)} giây, 2 đến 5 cảnh`:`Tổng dài ${LEN[opt('dai')]}`}. Nhịp ${opt('nhip')==='manh'?'dồn dập: cảnh 1 đến 2 giây, chuyển cảnh mạnh':'vừa phải: cảnh 1.5 đến 3.5 giây'}, đa số chuyển cảnh là cut, chỉ nhấn 1 đến 2 chỗ.
${{ai:'"say" là lời giọng đọc AI sẽ đọc cho cảnh đó: 5 đến 14 từ. App tự kéo cảnh cho vừa lời đọc.',goc:'Giữ tiếng gốc: chọn start và end trùng ranh giới câu nói trong lời thoại đã nghe, bỏ câu lặp, câu vấp, câu chào. Đưa câu mạnh nhất lên đầu. Để "say" rỗng, app tự lên phụ đề từ lời thật.',chu:'"say" là chữ trên màn hình, tối đa 8 từ mỗi cảnh, không có giọng đọc.'}[loi]} Trong "say" và "hook" bọc 1 đến 2 từ quan trọng bằng dấu *.
"hooks" gồm đúng 3 câu mở đầu KHÁC GÓC nhau để thử xem câu nào giữ người xem: "hook" là chữ to tối đa 7 từ, "say" là lời đọc cảnh 1 đi với nó, "why" là góc dùng trong 2 đến 5 từ. Câu đầu tiên là câu mạnh nhất và "say" của cảnh 1 phải trùng với nó. Cả ba đều phải nối được vào cảnh 2.
${RULE}
Trả về duy nhất JSON: {${PLANF()},"note":"một câu nói vì sao dựng vậy","titles":[10 tiêu đề khác kiểu],"caption":"2 đến 4 câu, câu đầu có từ khóa người ta hay tìm","hashtags":["5 đến 8 thẻ, trộn thẻ rộng và thẻ ngách"]}`}
const clipList=ms=>ms.map((m,i)=>`C${i+1} "${m.name}" ${m.kind==='image'?'ảnh tĩnh':'dài '+m.dur.toFixed(1)+'s'}${blurry(m)}${m.words?.length?', lời nói: '+group(m.words).map(q=>`[${q.t.toFixed(1)}-${(q.t+q.d).toFixed(1)}] ${q.text}`).join(' ').slice(0,3500):''}`).join('\n');
const lock=on=>{for(const i of['nGo','nFix','coreGo','hkAll','aiGo','quick','fixGo','kbBuild','q-go'])$(i).disabled=on;if(!on)pill.hidden=true};
/* mặt chính đang nằm đâu trên khung hình xuất ra */
function faceOn(c,src,p){const m=M.get(c.media),L=m?.fs;if(!L?.length)return null;const f=L.reduce((a,b)=>Math.abs(b.t-src)<Math.abs(a.t-src)?b:a),q=Math.abs(f.t-src)<1.2&&mainFace(f);if(!q)return null;const[W,H]=RATIO[P.ratio];base(mk(W/30,H/30).getContext('2d'),W/30,H/30,c,m.th||m.bmp,m.w,m.h,p);return{x:tf[0]+q.x*tf[2],y:tf[1]+q.y*tf[3],w:q.w*tf[2],h:q.h*tf[3]}}
function placeCaps(){const S=starts();P.clips.forEach((c,i)=>{const D=cd(c),Q=P.cues.filter(q=>q.t+q.d/2>=S[i]&&q.t+q.d/2<S[i]+D);if(!Q.length)return;const F=[.2,.5,.8].map(p=>faceOn(c,Math.min(c.in+D*p*c.speed,c.out),p)).filter(Boolean);Q.forEach(q=>delete q.y);if(!F.length)return;const top=Math.min(...F.map(f=>f.y))*100,bot=Math.max(...F.map(f=>f.y+f.h))*100,hh=P.style.size/RATIO[P.ratio][1]*100*1.35;let y=P.style.y;if(y-hh>bot-1||y+hh<top+1)return;const under=bot+hh+.5,ov=P.stickers.filter(x=>x.t<S[i]+D&&x.t+x.d>S[i]),low=ov.some(x=>x.k==='cta'),up=Math.max(...ov.filter(x=>x.y<45).map(x=>x.y+(x.k==='y'||x.text.length>16?10:6)),7)+hh;if(under<=(low?71:75))y=under;else if(up<=top+3)y=Math.max(up,Math.min(top-hh,up+4));else return;Q.forEach(q=>q.y=+y.toFixed(1));const ct=P.stickers.find(x=>x.k==='cta');if(ct&&i===P.clips.length-1&&D>=1.1&&y<top&&bot>74&&y+hh+7<top+4){ct.y=+(y+hh+5).toFixed(1);ct.d=ct.t+ct.d-S[i]-.25;ct.t=S[i]+.25}});
 const hk=P.stickers.find(x=>x.k==='hook'||x.k==='y'),W2=t=>new Set(words(t.toLowerCase()).map(w=>w.w.replace(/[^\p{L}\d]/gu,'')));for(const q of P.cues){delete q.hide;for(const st of P.stickers.filter(x=>x.k==='hook'||x.k==='y')){if(q.t+.1<st.t-.3||q.t+q.d>st.t+st.d+.5)continue;const a=W2(st.text),b=W2(q.text),n=[...b].filter(w=>a.has(w)).length;if(n>=3&&n/b.size>=.6)q.hide=true}}}
/* có mặt người lạ ở hậu cảnh thì tự che, bám theo suốt cảnh */
async function maskStrangers(){const S=starts();P.blurs=P.blurs.filter(b=>b.mode!=='face');for(const[i,c]of P.clips.entries()){const m=M.get(c.media);if(!m||m.demo)continue;try{if(CHAM){const D=c.out-c.in;await scan(m,c.in,c.out,Math.max(.3,faceMs>600?D:D/2),4000);if(!(m.fs||[]).some(f=>f.t>=c.in-.4&&f.t<=c.out+.4&&f.f.length))continue}await scan(m,c.in,c.out,.12,CHAM?3500:7000)}catch(e){continue}if((m.fs||[]).some(f=>f.t>=c.in-.3&&f.t<=c.out+.3&&f.f.some(q=>q.w*q.h<.02)))P.blurs.push({id:uid(),t:S[i],d:cd(c),mode:'face',x:0,y:0,w:0,h:0})}}
/* cảnh dài thì đổi cỡ khung ngay tại đầu một chữ, mắt luôn có cái mới mà không cần thêm clip */
function punch(max){const W=P.cues.flatMap(q=>(q.w||[0]).map(w=>q.t+w)),S=starts(),o=[];let n=0;P.clips.forEach((c,i)=>{const D=cd(c),mv=(c.out-c.in)/c.speed;if(D<=max||c.fit!=='cover'){o.push(c);return}const k=Math.min(40,Math.ceil(D/max)),cuts=[];for(let z=1;z<k;z++){const g=S[i]+D*z/k,near=W.filter(w=>Math.abs(w-g)<.7).sort((a,b)=>Math.abs(a-g)-Math.abs(b-g))[0]??g,x=near-S[i];if(x>(cuts.at(-1)||0)+.6&&x<D-.6&&x<mv-.12)cuts.push(x)}
  if(!cuts.length){o.push(c);return}let p=0;[...cuts,null].forEach((x,z)=>{const e=x??mv,big=z%2;n+=z>0;o.push({...c,id:z?uid():c.id,in:c.in+p*c.speed,out:x==null?c.out:c.in+e*c.speed,hold:x==null?c.hold||0:0,tr:z?'cut':c.tr,zoom:big?Math.round(c.zoom*1.2):c.zoom,y:big?42:c.y,kb:big?'none':c.kb});p=e})});P.clips=o;return n}
async function applyPlan(j,ids,loi,box,quiet){const ms=ids.map(i=>M.get(i)),sc=[];for(const s of(Array.isArray(j.scenes)?j.scenes:[]).slice(0,24)){const m=ms[(s.clip|0)-1];if(!m)continue;const a=clamp(+s.start||0,0,Math.max(0,m.dur-.4));sc.push({giu:s.giu===true,o:(j.scenes.indexOf(s)+1),n:s.clip|0,m,a,b:clamp(+s.end||a+2.5,a+.4,Math.min(m.dur,a+20)),say:str(s.say,260),tr:TR[s.transition]?s.transition:'cut',kb:['none','in','out','left','right','up'].includes(s.move)?s.move:m.kind==='image'?'in':'none'})}
 if(!sc.length)throw Error('AI chưa chọn được cảnh nào. Thử lại giúp mình.');
 for(const m of new Set(sc.map(s=>s.m)))await look(m);
 let A=null,warn='';if(loi==='ai'){const L=sc.map(s=>s.say||'');if(L.some(Boolean))try{A=await speak(L,box)}catch(e){warn=' Chưa tạo được giọng đọc: '+e.message}}
 if(loi==='goc')for(const m of new Set(sc.map(s=>s.m)))if(m.buf)await heard(m,box);
 const at0=[],cs=[],cues=[],parts=[],old=P.clips,use=new Map();let t=0;sc.forEach((s,i)=>{at0.push(t);let{a,b,m}=s,sp=1,hold=0,rep=false;if(A){const need=(s.say?A[i].length/VR:b-a)+.22;if(m.kind==='image')b=a+need;else if(s.giu){if(b-a>need)b=a+need;else{if(m.q){let z=b,v=-1;for(let e=a+(b-a)*.45;e<=b+.01;e+=.05){const w=m.q[clamp(Math.floor(e/m.step),0,m.q.length-1)];if(w>v){v=w;z=e}}b=Math.max(a+.3,z)}sp=clamp((b-a)/need,.5,1);hold=Math.max(0,need-(b-a)/sp)}}else{const q=bestCut(m,a,b,need,use.get(m)||[]);if(q)[,a,b,sp,hold,rep]=q;else{a=0;b=m.dur;sp=Math.max(.45,m.dur/need)}}}
   else if(loi==='chu'&&m.kind==='video'){const q=bestCut(m,a,b,b-a,use.get(m)||[],s.giu?.2:5);if(q)[,a,b,sp,hold,rep]=q}
   else if(loi==='goc'&&m.words?.length){const ws=m.words.filter(w=>w.b>a-.1&&w.a<b+.1&&(w.a+w.b)/2>=a-.15&&(w.a+w.b)/2<=b+.15);if(ws.length){a=Math.max(0,ws[0].a-.08);b=Math.min(m.dur,ws.at(-1).b+.14)}}
   use.set(m,[...(use.get(m)||[]),[a,b]]);const c=clip(m.id,a,b,{speed:sp,hold,zoom:rep?132:100,x:rep?38:50,y:rep?62:50,tr:cs.length?s.tr:'cut',kb:hold&&s.kb==='none'?'in':s.kb,fx:FX[j.filter]&&j.filter!=='none'?j.filter:'auto',vol:loi==='goc'?(old.find(c=>c.media===m.id)?.vol||100):0}),d=cd(c);if(A&&s.say){const l=parts.at(-1),at=Math.max(t+.06,l?l.t+l.x.length/VR+.04:0);parts.push({x:A[i],t:at});cues.push(...chunk(s.say,at,A[i].length/VR))}else if(s.say&&loi!=='goc')cues.push(...chunk(s.say,t+.08,d-.16));cs.push(c);t+=d});
 stop();P.clips=cs;P.cues=cues;P.auto=false;if(loi!=='goc')punch(opt('nhip')==='manh'?1.7:2.4);P.voice.id=parts.length?voiceMedia(parts):null;if(loi==='goc'){P.cues=fromWords();P.auto=true;punch(3)}P.blurs=[];for(const x of(Array.isArray(j.che)?j.che:[]).slice(0,6)){const i=sc.findIndex(q=>q.o===(x?.scene|0)),v=k=>clamp(+x[k]||0,0,100);if(i<0||v('w')<2||v('h')<2)continue;const a=at0[i],z=at0[i+1]??total();if(P.noMask||!(M.get(sc[i].m.id).fs||[]).some(f=>f.f.some(z=>z.w*z.h<.02)))P.blurs.push({id:uid(),x:Math.min(v('x'),100-v('w')),y:Math.min(v('y'),100-v('h')),w:v('w'),h:v('h'),t:Math.max(0,a-(i?.0:0)),d:z-a,mode:'m'})}
 if(!P.noMask){box.textContent='Đang tìm và che mặt người lạ.';await maskStrangers()}
 if(MUS[j.music])P.music.id=j.music;if(ST[j.style])P.style.n=+j.style;if(TT[j.title])P.title=+j.title;const H=(Array.isArray(j.hooks)?j.hooks:[]).map(x=>({hook:str(x?.hook,90),say:str(x?.say,260),why:str(x?.why,60)})).filter(x=>x.hook).slice(0,3);if(H.length)P.hooks=H;const hk=str(j.hook,90)||H[0]?.hook||'';stick(hk,str(j.cta,40));if(j.core&&typeof j.core==='object')P.core=Object.fromEntries(['ai','vande','y','chung','lam'].map(k=>[k,str(j.core[k],240)]));if(Array.isArray(j.thieu))P.thieu=j.thieu.map(x=>str(x,140)).filter(Boolean).slice(0,3);if(+j.capY)P.style.y=clamp(+j.capY,18,68);
 const kt=str(j.key?.text,60),ki=sc.findIndex(x=>x.o===(j.key?.scene|0));if(kt&&ki>=0){const a=at0[ki]+.15,z=(at0[ki+1]??total())-.1,hkS=P.stickers.find(x=>x.k==='hook');if(hkS&&hkS.t+hkS.d>a)hkS.d=Math.max(1,a-.1);const g=P.stickers.find(x=>x.k==='gia'),low=a<1.1&&hkS||g&&g.t<z;P.stickers.push({id:uid(),k:'y',text:kt,t:a,d:clamp(z-a+.1,.8,4),x:50,y:low?32:20,size:84})}
 if(Array.isArray(j.vai)){const N=j.vai.length-1,luc=k=>at0[k]??null,het=k=>at0[k+1]??total(),D=total(),F=k=>P.stickers.find(x=>x.k===k),an=k=>{for(const q of P.cues)if(q.t>=luc(k)-.05&&q.t<het(k)-.05)q.an=true},iG=j.vai.indexOf('gia'),iK=j.vai.indexOf('km'),iC=j.vai.indexOf('chinh'),h=F('hook'),g=F('gia'),c=F('cta');
  if(at0.length===j.vai.length){if(h&&N>0)h.d=Math.max(1,luc(1)-.08);if(c){c.t=luc(N)+.12;c.d=Math.max(.5,D-c.t)}if(g){g.t=(iG>0?luc(iG):luc(N))+.08;g.d=Math.max(.5,D-g.t);if(iG>0)an(iG)}
   if(iC>0&&F('y')){const y=F('y');y.t=luc(iC)+.1;y.d=Math.max(.8,het(iC)-y.t-.05);an(iC)}
   if(iK>0&&j.km){if(g&&g.t<het(iK))g.d=Math.max(.5,luc(iK)-g.t);P.stickers.push({id:uid(),k:'y',text:j.km[0].toUpperCase()+j.km.slice(1),t:luc(iK)+.1,d:Math.max(.8,het(iK)-luc(iK)-.15),x:50,y:20,size:84});an(iK)}}}
 placeCaps();
 if(j.titles||j.caption)setPost(j);
 P.plan={core:P.core,key:kt?{scene:ki+1,text:kt}:null,capY:P.style.y,title:P.title??0,hook:hk,cta:str(j.cta,40),music:P.music.id,style:P.style.n,filter:j.filter,scenes:sc.map(s=>({clip:s.n,start:+s.a.toFixed(2),end:+s.b.toFixed(2),say:s.say,transition:s.tr,move:s.kb,giu:s.giu})),che:Array.isArray(j.che)?j.che:[]};P.planM=ids;P.brief.loi=loi;
 T=0;sel=null;fill();commit();box.textContent=(str(j.note,300)||'Xong.')+warn+' Bấm hoàn tác nếu muốn quay lại.';if(!quiet)play()}
const media=()=>[...new Set(P.clips.map(c=>c.media))].map(i=>M.get(i)).filter(Boolean).slice(0,10);
const ready=()=>{if(!P.clips.length)return toast('Thả clip vào trước đã'),null;if(!P.brief.ten)return show('ai'),$('b-ten').focus(),toast('Điền tên món hàng để viết lời cho trúng'),null;return media()};
$('aiGo').onclick=async()=>{const ms=ready(),b=$('aiMsg');if(!ms)return;const loi=opt('loi');stop();lock(true);$('aiGo').disabled=false;try{for(const m of ms){stat(b,'Đang xem clip');await look(m)}for(const m of ms)if(m.buf&&!m.demo){try{await heard(m,b)}catch(e){if(loi==='goc')throw e}}
  const j=await ask(`Bạn là đạo diễn video ngắn đứng đầu nghề, làm cho người bán và người làm nội dung ở Việt Nam. Ảnh kèm theo là bảng khung hình: mỗi hàng một clip, nhãn "C1 2.5s" là clip 1 tại giây 2.5. Chọn khoảnh khắc đẹp, rõ hàng, bỏ đoạn rung và đoạn thừa. Cảnh cuốn nhất lên đầu.\nClip:\n${clipList(ms)}\n${brief()}\n${planRules(loi,ms)}`,ms,b,$('aiGo'));if(j)await direct(j,ms,loi,b,$('aiGo'))}catch(e){b.textContent=e.message}finally{lock(false)}};
/* ảnh chụp chính video đã dựng, để tổng biên tập xem đúng thứ người xem sẽ thấy */
async function filmSheet(){const D=total(),S=starts(),ts=[];P.clips.forEach((c,i)=>{const d=cd(c);ts.push(S[i]+Math.min(.42,d*.5));if(d>1.1)ts.push(S[i]+d-.08)});const T2=ts.length>20?ts.filter((_,i)=>i%Math.ceil(ts.length/20)===0):ts,[w0,h0]=RATIO[P.ratio],w=210,H=Math.round(w*h0/w0),c=mk(w*Math.min(5,T2.length),H*Math.ceil(T2.length/5)),x=c.getContext('2d'),f=mk(420,H*2),g2=f.getContext('2d'),vs=new Map();
 for(const[n,t]of T2.entries()){const i=S.findLastIndex(s=>t>=s-1e-6),cl=P.clips[i],m=M.get(cl.media);if(!m)continue;let src=null;if(m.kind==='video'){let v=vs.get(m.id);if(!v){v=vid(m.url);await san(v);vs.set(m.id,v)}await seekTo(v,clamp(cl.in+(t-S[i])*cl.speed,0,Math.min(cl.out,m.dur-.03)));src=[v,m.w,m.h]}draw(g2,420,H*2,t,()=>src||still(m,0));const X=n%5*w,Y=(n/5|0)*H;x.drawImage(f,X,Y,w,H);x.fillStyle='#000c';x.fillRect(X,Y,54,22);x.fillStyle='#fff';x.font='15px sans-serif';x.fillText(t.toFixed(1)+'s',X+5,Y+16)}
 for(const v of vs.values())v.src='';snap.i=-1;return new Promise(r=>c.toBlob(r,'image/jpeg',.85))}
const RUB={vande:['Chạm đúng chỗ vướng','người xem thấy đây là chuyện của mình ngay từ đầu'],y:['Ý chính rõ và đáng nhớ','xem một lần, tắt tiếng hay tắt hình vẫn nói lại được ý'],chung:['Hình chứng minh lời','từng câu nói đều có hình tương ứng, không nói suông'],mo:['Mở đầu giữ người','2 giây đầu đủ lý do để không lướt'],lien:['Liền mạch, không thừa','mỗi cảnh cần thiết, cảnh sau trả lời cảnh trước'],ket:['Giải quyết trọn và gọi đúng việc','chỗ vướng lúc đầu được trả lời, lời kêu gọi hợp lý']};
async function review(ms,loi,box,btn,fix=true){box.textContent='Tổng biên tập đang xem lại video vừa dựng.';const S=starts(),say=[...P.cues].sort((a,b)=>a.t-b.t).map(q=>`[${q.t.toFixed(1)}] ${q.text.replace(/\*/g,'')}`).join(' '),st=P.stickers.map(x=>`[${x.t.toFixed(1)}-${(x.t+x.d).toFixed(1)}] ${KIND[x.k]}: ${x.text.replace(/\*/g,'')}`).join('; ');
 const j=await ask(`Bạn là tổng biên tập khó tính nhất trong nghề video ngắn. Bạn không dựng bản này và không nể ai. Ảnh ĐẦU TIÊN là khung hình chụp từ chính video đã dựng, nhãn là giây. Các ảnh sau là kho clip gốc, nhãn "C1 2.5s".
Bản chất đã chốt: ${JSON.stringify(P.core||{})}
Lời theo giây: ${say||'(không có lời)'}
Chữ nổi: ${st}
Dài ${total().toFixed(1)} giây. Bản dựng: ${JSON.stringify(P.plan)}
Kho clip:\n${clipList(ms)}\n${brief()}

Xem như một người lạ đang lướt điện thoại, rồi chấm từng mục từ 0 đến 10. Thang điểm: 5 là tàm tạm, 7 là đăng được, 9 trở lên rất hiếm. Không có bằng chứng thì không cho trên 6.
${Object.entries(RUB).map(([k,v])=>`- "${k}": ${v[0]}, ${v[1]}`).join('\n')}
Kiểm tra bằng mắt trên ảnh đầu: khung nhắm mắt, nhòe, chữ đè lên mặt hay món hàng, hai cảnh giống hệt nhau, hình không khớp lời đang nói. Kiểm tra lời: câu nào bỏ đi mà ý vẫn đủ, câu nào sáo rỗng, câu nào hứa điều hình không chứng minh, chỗ vướng nêu lúc đầu có được trả lời không.
${fix?`Sau đó sửa: nếu có mục nào dưới 8 hoặc có lỗi nhìn thấy được, viết lại TOÀN BỘ bản dựng trong "plan" cho hết lỗi, được phép đổi cả ý chính nếu ý đó yếu. Nếu kho clip không cho phép sửa thì nói thẳng trong "thieu".
Luật dựng:\n${planRules(loi,ms).split('Trả về duy nhất JSON')[0]}`:'Chỉ chấm, không sửa.'}
Trả về duy nhất JSON: {"scores":{${Object.keys(RUB).map(k=>`"${k}":0`).join(',')}},"verdict":"một câu thẳng thắn về video này","issues":[{"at":giây,"loi":"lỗi cụ thể, dưới 25 từ","sua":"cách sửa, dưới 30 từ"}],"thieu":["cảnh cần quay thêm, tối đa 3"]${fix?`,"plan":null hoặc {${PLANF()}}`:''}}`,ms,box,btn,[await filmSheet()]);
 if(!j||!j.scores)return null;const sc=Object.fromEntries(Object.keys(RUB).map(k=>[k,clamp(Math.round(+j.scores[k]||0),0,10)]));P.review={sc,verdict:str(j.verdict,300),issues:(Array.isArray(j.issues)?j.issues:[]).map(x=>({at:+x?.at||0,loi:str(x?.loi,260),sua:str(x?.sua,320)})).filter(x=>x.loi).slice(0,8),stale:false,key:sig()};if(Array.isArray(j.thieu))P.thieu=j.thieu.map(x=>str(x,140)).filter(Boolean).slice(0,3);return fix&&j.plan&&Array.isArray(j.plan.scenes)&&j.plan.scenes.length?j.plan:null}
const sig=()=>JSON.stringify([P.clips.map(c=>[c.media,c.in.toFixed(1),c.out.toFixed(1)]),P.cues.map(q=>q.text)]);
/* dựng, soi, sửa: vòng hai chỉ chạy khi người dùng để bật */
async function direct(j,ms,loi,box,btn,quiet){const ids=ms.map(m=>m.id);if(!$('two').checked){await applyPlan(j,ids,loi,box,quiet);return}
 await applyPlan(j,ids,loi,box,true);const n=str(j.note,300);let p=null;btn.disabled=false;try{p=await review(ms,loi,box,btn)}catch(e){box.textContent=e.message}btn.disabled=true;
 if(p){const R=P.review,H=P.hooks;await applyPlan({...p,note:'Đã sửa theo tổng biên tập: '+(R.issues[0]?.loi||R.verdict)},ids,loi,box,true);if(!p.hooks?.length)P.hooks=H;P.review=R}else if(P.review)box.textContent='Tổng biên tập duyệt. '+P.review.verdict;else box.textContent=(n||'Đã dựng.')+' Chưa soi lại được vòng hai.';commit();if(!quiet)play()}
$('fixHint').innerHTML=['Mở đầu gắt hơn','Ngắn lại còn 15 giây','Lời tự nhiên hơn','Nhịp nhanh hơn'].map(t=>`<button>${t}</button>`).join('');$('fixHint').onclick=e=>{if(e.target.tagName==='BUTTON'){$('fix').value=e.target.textContent;$('fix').focus()}};
$('fixGo').onclick=async()=>{const q=$('fix').value.trim(),b=$('aiMsg'),ms=(P.planM||[]).map(i=>M.get(i)).filter(Boolean);if(!q)return $('fix').focus();if(!P.plan||!ms.length)return toast('Dựng một bản trước rồi sửa');const loi=opt('loi');lock(true);$('fixGo').disabled=false;
 try{const j=await ask(`Bạn là đạo diễn dựng video ngắn. Đây là bản dựng hiện tại, sửa đúng theo lời dặn, phần không nhắc tới giữ nguyên.\nLời dặn: "${q.slice(0,600)}"\nBản hiện tại: ${JSON.stringify(P.plan)}\nClip:\n${clipList(ms)}\n${brief()}\n${planRules(loi,ms)}\nChỉ đổi titles, caption, hashtags khi lời dặn nhắc tới, còn không thì bỏ ba mục đó. "note" nói đã sửa gì.`,ms,b,$('fixGo'));if(j){await applyPlan(j,ms.map(m=>m.id),loi,b);$('fix').value=''}}catch(e){b.textContent=e.message}finally{lock(false)}};
function stick(h,c){const D=total(),e=Math.max(D*.5,D-3),pr=P.brief.gia&&opt('muc')!=='hieu';P.stickers=[];if(h)P.stickers.push({id:uid(),k:'hook',text:h,t:0,d:Math.min(2.8,pr?e-.05:D),x:50,y:14,size:72});if(P.brief.gia&&opt('muc')!=='hieu')P.stickers.push({id:uid(),k:'gia',text:P.brief.gia,t:e,d:D-e,x:50,y:17,size:P.brief.gia.length>10?64:88});P.stickers.push({id:uid(),k:'cta',text:c||P.brief.cta||'Bấm giỏ hàng',t:e+.3,d:Math.max(.5,D-e-.3),x:50,y:78,size:54})}
/* dựng nhanh: không cần Claude, vẫn có giọng đọc và phụ đề */
$('quick').onclick=async()=>{const ms=ready(),b=$('aiMsg');if(!ms)return;stop();lock(true);try{await quickPlan(ms,opt('loi'),b)}catch(e){b.textContent=e.message}finally{lock(false)}};
async function quickPlan(ms,loi,b,quiet){const f=P.brief;
  if(loi==='goc'){if(!ms.some(m=>m.buf))throw Error('Clip không có tiếng gốc. Chọn Giọng AI hoặc Chỉ chữ.');await applyPlan({scenes:ms.map((m,i)=>({clip:i+1,start:0,end:Math.min(20,m.dur),transition:'slide'})),hook:`Xem kỹ *${f.ten}*`,note:'Đã giữ tiếng gốc và lên phụ đề. Vào mục Clip để cắt khoảng lặng và tiếng ờ, à.'},ms.map(m=>m.id),loi,b,quiet);P.post=localPost(f);fill();commit();return}
  for(const m of ms)await look(m);const v=KB.viet(f,P.kieu||0),L=v.scenes,ct=chonCanh(ms,L.length),tr=opt('nhip')==='manh'?['zoom','flash','slide','wipe']:['slide','fade','zoom'],mv=['in','left','out','up'];
  const kI=L.findIndex(x=>x.vai==='chinh');await applyPlan({core:{ai:'',vande:f.vande||'',y:f.y||v.y,chung:'',lam:v.cta},key:kI>0?{scene:kI+1,text:(t=>t[0].toUpperCase()+t.slice(1))(v.y.split(/\s+/).slice(0,7).join(' '))}:null,hook:v.hook,hooks:v.hooks,cta:v.cta,...(P.kieu?{title:P.kieu%TT.length,music:['vui','cuon','sang','chill'][P.kieu%4]}:{}),vai:L.map(x=>x.vai),km:v.o.km,scenes:L.map((x,i)=>({clip:ct[i].m+1,start:ct[i].a,end:ct[i].b,say:x.say,transition:tr[i%tr.length],move:ms[ct[i].m].kind==='image'?mv[i%4]:'none'})),note:'Xong.'},ms.map(m=>m.id),loi,b,quiet);P.post=localPost(f);fill();commit()}

/* ---------- một chạm: nhập, dựng, xuất trong một nút ---------- */
$('q-cam').onchange=$('q-file').onchange=async e=>{const f=[...e.target.files];e.target.value='';if(f.length)await importFiles(f)};
const qList=()=>{$('q-list').innerHTML=P.demo?'':[...new Set(P.clips.map(c=>c.media))].map(i=>M.get(i)).filter(Boolean).map(m=>`<div>${m.poster?`<img src="${m.poster}" alt="">`:''}<span>${esc(m.name)}</span></div>`).join('')};
let daNhac='';const motCham=async()=>{const b=$('q-msg'),note=$('q-note').value.trim(),go=$('q-go');if(P.demo||!P.clips.length)return toast('Quay hoặc chọn clip trước đã');if(!note)return $('q-note').focus(),toast('Ghi một dòng món gì, giá bao nhiêu');const coAI=!!await use('sample');if(!coAI&&KB.thieu(note).nhat&&daNhac!==note){daNhac=note;go.textContent='Vẫn dựng như vậy';b.textContent='Mới có tên món nên video sẽ chung chung. Thêm giá hoặc một điểm đáng mua sẽ hay hơn nhiều, bấm gợi ý ở trên cho nhanh.';return}go.textContent='Dựng và xuất';$('q-lai').hidden=true;
 const st=coAI?['Nghe và xem clip','AI viết kịch bản, chọn cảnh','Đọc lời, lên chữ, ghép nhạc','Tổng biên tập soi và sửa','Xuất video']:['Xem clip, tìm đoạn nét','Viết lời, chọn cảnh','Đọc lời, lên chữ, ghép nhạc','','Xuất video'],ol=$('q-steps'),at=n=>{ol.hidden=false;ol.innerHTML=st.map((t,i)=>!t?'':`<li data-s="${i<n?'ok':i===n?'on':''}">${t}</li>`).join('')};stop();lock(true);go.disabled=true;b.textContent='';
 try{const g=note.match(/\d[\d.,]*\s?(?:k|nghìn|ngàn|triệu|tr|đ|vnđ|đồng)(?![\p{L}\d])/iu);Object.assign(P.brief,{ten:P.brief.ten&&P.qnote===note?P.brief.ten:KB.doc(note).ten||note.slice(0,60),diem:note,gia:KB.doc(note).gia||(g?g[0].trim():''),cta:'',dan:note});P.qnote=note;fill();
  const dau=(P.planM||[]).map(i=>M.get(i)).filter(Boolean),co=media(),ms=(dau.length&&co.every(m=>dau.includes(m))?dau:[...new Set([...dau,...co])]).slice(0,10),loi=opt('loi');at(0);for(const m of ms){await look(m);if(m.buf&&(coAI||loi==='goc'))try{await heard(m,b)}catch(e){if(loi==='goc')throw e}}
  at(1);go.disabled=false;const j=!coAI?null:await ask(`Bạn là đạo diễn video ngắn đứng đầu nghề, làm cho người bán và người làm nội dung ở Việt Nam. Ảnh kèm theo là bảng khung hình: mỗi hàng một clip, nhãn "C1 2.5s" là clip 1 tại giây 2.5. Chọn khoảnh khắc đẹp, rõ hàng, bỏ đoạn rung, nhòe, đoạn thừa. Tránh cảnh lộ mặt người lạ. Cảnh cuốn nhất lên đầu.\nClip:\n${clipList(ms)}\n${brief()}\n${planRules(loi,ms)}`,ms,b,go);go.disabled=true;
  const why=b.textContent;at(2);if(j){if($('two').checked)at(3);await direct(j,ms,loi,b,go,true)}else if(/Đã dừng/.test(why)){ol.hidden=true;return}else{await quickPlan(ms,loi,b,true)}
  at(4);stop();cancel=false;busy=true;out=await nenChac(1080,30,(p,t)=>stat(b,t,p));busy=false;at(5);b.textContent=j?(P.review?.verdict?P.review.verdict+' ':'')+'Xong. Muốn sửa thì sang mục Dựng AI, gõ lời dặn.':(coAI?'AI chưa trả lời được nên app tự viết lời. '+why+' ':'Xong. ')+'Chưa ưng lời hay cảnh thì bấm Dựng kiểu khác.';$('q-lai').hidden=!!j;showOut();$('dlg').showModal()}
 catch(e){busy=false;ol.hidden=true;b.textContent=e.stop?'Đã dừng.':'Chưa xong: '+(e.message||'lỗi lạ')}finally{lock(false);go.disabled=false;paint()}};
$('q-go').onclick=()=>{P.kieu=0;motCham()};$('q-lai').onclick=()=>{P.kieu=(P.kieu||0)+1;motCham()};
/* gợi ý bấm nhanh, đổi theo món đang gõ */
const themChu=(t,chon)=>{const e=$('q-note'),v=e.value.trimEnd().replace(/,$/,'');e.value=v?v+', '+t:t;doiChu();if(chon){e.focus();e.setSelectionRange(e.value.length,e.value.length)}};
function goiY(){const t=$('q-note').value,k=KB.thieu(t),lo=t.toLowerCase();$('q-goi').hidden=!k.mon;if(!k.mon)return $('q-du').textContent='';
 $('q-goiIn').innerHTML=[!k.gia&&'<button data-t="giá " data-g="1">+ Giá</button>',!k.o.km&&'<button data-t="giảm " data-g="1">+ Ưu đãi</button>',!k.o.dia&&!k.o.cta&&'<button data-t="ở " data-g="1">+ Địa chỉ</button>',...KB.goi(k.o.ten).filter(x=>!lo.includes(x)).map(x=>`<button data-t="${x}">${x}</button>`)].filter(Boolean).join('');
 $('q-du').textContent=k.nhat?'Mới có tên món. Thêm giá và 2 điểm đáng mua là vừa đẹp.':k.y>=2&&k.gia?'Đủ ý rồi, dựng thôi.':k.y<2?`Có ${k.y} điểm đáng mua, thêm ${2-k.y} nữa là vừa đẹp.`:'Thêm giá thì người xem dễ quyết hơn.'}
$('q-goiIn').onclick=e=>{const d=e.target.dataset;if(d.t)themChu(d.t,!!d.g)};
function doiChu(){daNhac='';if($('q-go').textContent.startsWith('Vẫn')){$('q-go').textContent='Dựng và xuất';$('q-msg').textContent=''}goiY()}
$('q-note').addEventListener('input',doiChu);goiY();

/* ---------- chấm điểm trước khi đăng ---------- */
const SAFE={top:.065,right:.86,ry:[.4,.78],bottom:.82};
function outside(){if(P.ratio!=='9:16')return[];const c=mk(270,480),x=c.getContext('2d'),bad=[];for(const o of[...P.stickers,...P.cues.slice(0,12)]){const t=o.t+Math.min(o.d/2,.6);if(t>=total())continue;draw(x,270,480,t,()=>null);const b=boxes[o.id];if(!b)continue;const[l,y,w,h]=[b[0]/270,b[1]/480,b[2]/270,b[3]/480];if(y<SAFE.top-.005||y+h>SAFE.bottom+.005||l<-.005||l+w>1.005||l+w>SAFE.right+.03&&y+h>SAFE.ry[0]&&y<SAFE.ry[1])bad.push(o)}return bad}
let grading=0;
async function grade(){const me=++grading,D=total();if(!P.clips.length){$('gScore').textContent='–';$('gList').innerHTML='<p>Thả clip vào rồi quay lại đây.</p>';return}
 const todo=[...new Set(P.clips.map(c=>c.media))].map(i=>M.get(i)).filter(m=>m&&m.kind==='video'&&!m.q);if(todo.length){$('gScore').textContent='…';$('gBar').value=0;$('gAll').hidden=true;$('gList').innerHTML='<p>Đang xem lại từng clip.</p>';for(const m of todo)await look(m)}if(me!==grading)return;
 const sp=speech(),S=starts(),R=[],add=(w,ok,t,d,fix)=>R.push({w,ok:clamp(+ok,0,1),t,d,fix});
 const first=Math.min(99,...P.stickers.concat(P.cues).map(o=>o.t));add(14,first<=.6?1:first<=1.5?.5:0,'Chữ xuất hiện ngay đầu',first>90?'Video chưa có chữ nào.':`Chữ đầu tiên ở giây ${first.toFixed(1)}. Cần trước giây 0.6.`,first>.6&&(P.hooks[0]||P.brief.ten)&&(()=>{P.stickers.push({id:uid(),k:'hook',text:P.hooks[0]?.hook||P.brief.ten,t:0,d:Math.min(2.8,D),x:50,y:14,size:72})}));
 const v0=sp[0]?.[0]??99;add(10,v0<=.6?1:v0<=1.5?.5:sp.length?.2:.3,'Có tiếng nói ngay',sp.length?`Tiếng nói bắt đầu ở giây ${v0.toFixed(1)}.`:'Chưa có lời nói. Vào Âm thanh để tạo giọng đọc hoặc tự thu.');
 const long=Math.max(...P.clips.map(cd));add(14,long<=3?1:long<=4.5?.6:long<=7?.3:0,'Hình đổi liên tục',`Cảnh dài nhất đứng ${long.toFixed(1)} giây. Nên dưới 3 giây.`,long>3&&(()=>punch(2.6)));
 const say=sp.reduce((a,x)=>a+x[1]-x[0],0),cov=say?sp.reduce((a,[x,y])=>{let c=0;for(let t=x;t<y;t+=.05)if(P.cues.some(q=>t>=q.t-.15&&t<q.t+q.d+.15))c+=.05;return a+c},0)/say:P.cues.length?1:0;add(13,cov>=.85?1:cov,'Phụ đề phủ lời nói',say?`Phủ ${Math.min(100,Math.round(cov*100))}% lời nói.`:P.cues.length?'Có chữ, không có lời nói.':'Chưa có phụ đề.',cov<.85&&say&&(async()=>{await hearAll($('gMsg'));P.cues=fromWords();P.auto=true}));
 const bad=outside();add(12,bad.length?Math.max(0,1-bad.length*.35):1,'Chữ nằm trong vùng an toàn',bad.length?`${bad.length} chữ bị nút hoặc mô tả của TikTok che.`:'Không chữ nào bị giao diện TikTok che.',bad.length&&(()=>{for(const o of bad)if(o.k){const lo=o.k==='hook'?14:o.k==='gia'?18:o.k==='cta'?77:clamp(o.y,14,74);o.y=lo;o.x=50;o.size=Math.min(o.size,80)}if(bad.some(o=>!o.k)){P.style.y=clamp(P.style.y,16,66);P.style.size=Math.min(P.style.size,84)}}));
 const blur=P.clips.filter(c=>{const m=M.get(c.media);return m?.q&&qAt(m,c.in,c.out)<.28});add(12,1-blur.length/P.clips.length*1.6,'Hình nét',blur.length?`${blur.length} cảnh bị nhòe hoặc lia máy.${blur.every(c=>c.vol)?' Cảnh có tiếng gốc nên app không tự đổi.':''}`:'Không cảnh nào nhòe.',blur.some(c=>!c.vol)&&(()=>{for(const c of blur){const m=M.get(c.media),k=bestCut(m,c.in,c.out,(c.out-c.in)/c.speed);if(k&&!c.vol){c.in=k[1];c.out=k[2];c.speed=k[3];c.hold=k[4]}}}));
 let dup=0;P.clips.forEach((c,i)=>P.clips.slice(0,i).forEach(d=>{if(d.media===c.media&&M.get(c.media)?.kind==='video'&&Math.min(c.out,d.out)-Math.max(c.in,d.in)>.5)dup++}));add(5,1-dup*.5,'Không lặp cảnh',dup?`${dup} chỗ dùng lại cùng một đoạn. Quay thêm góc khác sẽ tốt hơn.`:'Mỗi cảnh một đoạn riêng.');
 const cta=P.stickers.some(x=>x.k==='cta'&&x.t+x.d>D-1);add(10,cta,'Có lời kêu gọi ở cuối',cta?'Có nút kêu gọi ở đoạn kết.':'Đoạn kết chưa bảo người xem làm gì.',!cta&&(()=>P.stickers.push({id:uid(),k:'cta',text:P.brief.cta||'Bấm giỏ hàng',t:Math.max(0,D-3),d:Math.min(3,D),x:50,y:78,size:54})));
 add(10,D>=21&&D<=34?1:D>=12&&D<=60?.7:.35,'Độ dài',`Dài ${D.toFixed(0)} giây. TikTok nói quảng cáo 21 đến 34 giây thường chạy tốt nhất.`);
 const px=Math.min(...P.clips.map(c=>{const m=M.get(c.media);return m?Math.min(m.w,m.h)*100/c.zoom:720}));add(5,(P.ratio==='9:16'?.5:.2)+(px>=700?.5:px>=540?.25:0),'Khung dọc, đủ nét',`${P.ratio}, cảnh thấp nhất tương đương ${Math.round(px)}p.`,P.ratio!=='9:16'&&(()=>{P.ratio='9:16';fill()}));
 const W=R.reduce((a,x)=>a+x.w,0),sc=Math.round(R.reduce((a,x)=>a+x.w*x.ok,0)/W*100);R.sort((a,b)=>(a.ok>=.99)-(b.ok>=.99)||b.w*(1-b.ok)-a.w*(1-a.ok));$('gScore').textContent=sc;$('gBar').value=sc;$('gScore').dataset.v=sc;
 $('gList').innerHTML=R.map((x,i)=>`<div data-s="${x.ok>=.99?'ok':x.ok>=.5?'mid':'low'}"><span><b>${x.t}</b><br>${esc(x.d)}</span>${x.fix&&x.ok<.99?`<button data-i="${i}">Sửa</button>`:`<em>${Math.round(x.w*x.ok/W*100)}/${Math.round(x.w/W*100)}</em>`}</div>`).join('');$('gAll').hidden=!R.some(x=>x.fix&&x.ok<.99);
 const run=async f=>{stop();try{await f();$('gMsg').textContent='';fill();commit()}catch(e){$('gMsg').textContent=e.message}};$('gList').onclick=e=>{const i=e.target.dataset.i;if(i!=null)run(R[i].fix)};$('gAll').onclick=()=>run(async()=>{for(const x of R)if(x.fix&&x.ok<.99)await x.fix()});paint()}

/* ---------- bản chất video và điểm nội dung ---------- */
function coreUI(){const c=P.core,on=!!(c&&c.y);$('coreBox').hidden=!on;if(on&&!$('coreBox').contains(document.activeElement)){$('k-vande').value=c.vande||'';$('k-y').value=c.y||'';$('coreAi').textContent=c.ai?'Người xem: '+c.ai:'';$('coreCh').textContent=c.chung?'Bằng chứng: '+c.chung:''}
 $('miss').innerHTML=(P.thieu||[]).length?'<b>Quay thêm sẽ mạnh hơn</b>'+P.thieu.map(x=>`<div>${esc(x)}</div>`).join(''):'';$('miss').hidden=!(P.thieu||[]).length;
 const R=P.review,v=R&&Object.values(R.sc),old=R&&R.key!==sig();$('nScore').textContent=R?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10):'–';$('nTxt').textContent=!R?'Chưa chấm. Cần Claude xem video.':old?'Điểm của bản trước khi sửa. Bấm chấm lại để có điểm mới.':R.verdict;
 $('nList').innerHTML=R?Object.entries(RUB).map(([k,[n]])=>`<div data-s="${R.sc[k]>=8?'ok':R.sc[k]>=6?'mid':'low'}"><span><b>${n}</b></span><em>${R.sc[k]}/10</em></div>`).join('')+R.issues.map(x=>`<div class="iss"><span><b>Giây ${x.at.toFixed(1)}: ${esc(x.loi)}</b><br>${esc(x.sua)}</span></div>`).join(''):''}
$('nGo').onclick=async()=>{const ms=(P.planM?.length?P.planM.map(i=>M.get(i)).filter(Boolean):media()),b=$('nMsg');if(!P.clips.length)return toast('Chưa có video để chấm');stop();lock(true);$('nGo').disabled=false;try{const R=await review(ms,opt('loi'),b,$('nGo'),false);commit();if(P.review&&P.review.key===sig())b.textContent=''}catch(e){b.textContent=e.message}finally{lock(false)}};
$('nFix').onclick=async()=>{const b=$('nMsg'),ms=(P.planM||[]).map(i=>M.get(i)).filter(Boolean);if(!P.plan||!ms.length)return toast('Để AI dựng một bản trước đã');stop();lock(true);$('nFix').disabled=false;try{const loi=opt('loi'),p=await review(ms,loi,b,$('nFix'));$('nFix').disabled=true;if(p){const R=P.review,H=P.hooks;await applyPlan({...p,note:'Đã sửa theo góp ý.'},ms.map(m=>m.id),loi,b,true);if(!p.hooks?.length)P.hooks=H;P.review=R;commit();play()}else if(P.review){commit();b.textContent='Tổng biên tập không thấy gì cần sửa.'}}catch(e){b.textContent=e.message}finally{lock(false)}};
$('coreGo').onclick=async()=>{P.brief.vande=$('k-vande').value.trim();P.brief.y=$('k-y').value.trim();fill();commit();show('ai');$('aiGo').click()};

/* ---------- ba câu mở đầu để thử ---------- */
function hooksUI(){const H=P.hooks||[];$('hkBox').hidden=!H.length||!P.plan;put($('hkList'),H.map((x,i)=>`<button data-i="${i}" aria-pressed="${x.hook===P.plan?.hook}"><b>${esc(x.hook.replace(/\*/g,''))}</b><small>${esc(x.why||'')}</small></button>`).join(''))}
async function useHook(x,box){const pl=JSON.parse(JSON.stringify(P.plan)),H=P.hooks;pl.hook=x.hook;if(x.say&&pl.scenes[0]&&opt('loi')!=='goc')pl.scenes[0].say=x.say;await applyPlan({...pl,note:'Đã đổi câu mở đầu.'},P.planM,opt('loi'),box,true);P.hooks=H;commit()}
$('hkList').onclick=async e=>{const b=e.target.closest('button');if(!b)return;lock(true);try{await useHook(P.hooks[b.dataset.i],$('hkMsg'));play()}catch(e){$('hkMsg').textContent=e.message}finally{lock(false)}};
$('hkAll').onclick=async()=>{const box=$('hkMsg'),keep=P.plan.hook,o=[];stop();lock(true);$('hkAll').disabled=true;cancel=false;busy=true;$('hkOut').innerHTML='';try{for(const[i,x]of P.hooks.entries()){await useHook(x,box);const f=await render(1080,30,(p,t)=>stat(box,`Bản ${'ABC'[i]}: ${t}`,(i+p)/P.hooks.length));o.push([`${(P.name.trim()||'video').replace(/[^\p{L}\p{N} ._-]/gu,'')}-${'ABC'[i]}.mp4`,f.blob,x])}
  box.textContent='Đăng 3 bản cách nhau, giữ nguyên mọi thứ khác. Bản nào nhiều người xem quá 3 giây nhất thì dùng câu mở đó cho video sau.';$('hkOut').innerHTML=o.map(([n,b,x],i)=>`<div><span>${'ABC'[i]}. ${esc(x.hook.replace(/\*/g,''))}</span><button data-i="${i}">Lưu</button></div>`).join('');$('hkOut').onclick=e=>{const i=e.target.dataset.i;if(i!=null)give(o[i][0],o[i][1])};const k=P.hooks.find(x=>x.hook===keep);if(k&&P.plan.hook!==keep)await useHook(k,document.createElement('div'))}
 catch(e){box.textContent=e.stop?'Đã dừng.':'Chưa xuất được: '+(e.message||'')}finally{busy=false;$('hkAll').disabled=false;lock(false);paint()}};

/* ---------- kịch bản quay ---------- */
function scenesUI(){const box=$('scenes');$('kbAct').hidden=!P.script?.length;if(box.contains(document.activeElement))return;box.innerHTML=(P.script||[]).map((s,i)=>`<div class="sc" style="display:grid"><b>Cảnh ${i+1}</b><p>Quay: ${esc(s.quay)}</p><textarea id="sc-${i}" data-i="${i}" aria-label="Lời cảnh ${i+1}">${esc(s.noi)}</textarea></div>`).join('')}
$('scenes').addEventListener('change',e=>{const i=e.target.dataset.i;if(i!=null&&P.script[i]){P.script[i].noi=e.target.value;commit()}});
$('kbGo').onclick=async()=>{if(!P.brief.ten)return show('ai'),$('b-ten').focus(),toast('Điền tên món hàng trước');const j=await ask(`Viết kịch bản quay video ngắn cho shop Việt, người quay chỉ có điện thoại.\nKiểu: ${OPT.kieu[opt('kieu')]}. Tông: ${OPT.tong[opt('tong')]}. Xưng hô: ${P.brief.xung||'mình, cả nhà'}. Dài ${LEN[opt('dai')]}.\n${brief()}\n${RULE}\n${CRAFT}\n4 đến 9 cảnh. "quay" tả cụ thể góc máy, hành động, đặt hàng ở đâu, dưới 25 từ. "noi" là lời nói 6 đến 16 từ, văn nói, bọc 1 từ quan trọng bằng dấu *. Cảnh đầu phải giữ người xem trong 2 giây.\nTrả về duy nhất JSON {"scenes":[{"quay":"","noi":""}]}`,null,$('kbMsg'),$('kbGo'));
 const s=(j&&Array.isArray(j.scenes)?j.scenes:[]).map(s=>({quay:str(s.quay,300),noi:str(s.noi,260)})).filter(s=>s.noi).slice(0,12);if(s.length){P.script=s;commit();$('kbMsg').textContent='Sửa lời ngay trong ô nếu muốn. Quay xong thả clip vào theo đúng thứ tự cảnh.'}else if(j)$('kbMsg').textContent='AI chưa viết ra cảnh nào, thử lại nhé.'};
$('kbCopy').onclick=()=>copy(P.script.map((s,i)=>`Cảnh ${i+1}\nQuay: ${s.quay}\nNói: ${s.noi.replace(/\*/g,'')}`).join('\n\n'));
$('kbBuild').onclick=async()=>{const ms=media(),b=$('kbMsg');if(!ms.length)return toast('Thả clip vào trước đã');lock(true);const use={};try{await applyPlan({hook:'',scenes:P.script.map((s,i)=>{const k=i%ms.length,m=ms[k],r=use[k]=(use[k]||0)+1,a=m.kind==='image'?0:Math.min((r-1)*3,Math.max(0,m.dur-3));return{clip:k+1,start:a,end:a+3,say:s.noi,transition:i%2?'zoom':'slide',move:m.kind==='image'?['in','left','out','up'][i%4]:'none'}}),note:'Đã đọc lời và ghép clip theo thứ tự cảnh.'},ms.map(m=>m.id),'ai',b)}catch(e){b.textContent=e.message}finally{lock(false)}};
function localPost(b){return KB.bai(b)}
$('postGo').onclick=async()=>{if(!P.brief.ten)return show('ai'),$('b-ten').focus(),toast('Điền tên món hàng trước');const j=await ask(`Bạn viết bài đăng video ngắn cho thị trường Việt Nam. Việc của bài đăng: để người đang cần món này tìm ra video, muốn xem và bình luận.
${brief()}
Câu mở đầu video: ${P.plan?.hook||P.hooks?.[0]?.hook||'(chưa có)'}
Lời trong video: ${P.cues.map(c=>c.text.replace(/\*/g,'')).join(' / ').slice(0,1500)||'(chưa có)'}
Hashtag người dùng thấy đang lên: ${P.post.trend||'(không đưa)'}
${RULE}
Cách viết:
- Dòng đầu chứa đúng cụm từ người mua hay gõ khi tìm món này, và nói thêm điều video chưa nói. Không chép lại câu mở đầu video.
- Có chi tiết thật từ thông tin trên. Bỏ câu rỗng kiểu "siêu phẩm", "không thể bỏ lỡ", "đừng bỏ qua".
- tiktok: 1 đến 3 câu ngắn. reels: 2 đến 4 câu, có câu mời lưu hoặc gửi cho bạn. fb: 3 đến 6 câu, kể như nói với người quen, có giá và cách mua nếu được cung cấp. shorts: dòng 1 là tiêu đề dưới 70 ký tự, dòng 2 là mô tả.
- Kết bằng một câu hỏi dễ trả lời, hoặc lời kêu gọi đã cho.
Hashtag: viết liền, không dấu. Mỗi nơi 5 thẻ, shorts 3 thẻ: 1 thẻ ngành hàng, 2 thẻ đúng loại hàng, còn lại là nhu cầu hoặc nhóm người mua. Cấm thẻ chung chung như fyp, viral, xuhuong. Thẻ người dùng đưa chỉ được dùng khi thật sự hợp với video. Bạn không biết thẻ nào đang lên hôm nay nên không được nói thẻ nào đang hot.
Trả về duy nhất JSON {"bai":{"tiktok":{"cap":"","tags":[""]},"reels":{"cap":"","tags":[""]},"fb":{"cap":"","tags":[""]},"shorts":{"cap":"","tags":[""]}},"them":["6 thẻ khác để thay"],"khoa":["5 cụm từ người mua hay gõ khi tìm, có dấu"],"ghim":"bình luận ghim đầu bài, một câu hỏi thật","bia":"chữ trên ảnh bìa, dưới 6 từ","titles":["6 câu tiêu đề khác kiểu nhau, dưới 80 ký tự"]}`,null,$('postMsg'),$('postGo'));if(j){setPost(j);commit();$('postMsg').textContent='Xong. Đọc lại giá và thông tin trước khi đăng.'}};
$('p-trend').addEventListener('input',e=>{P.post.trend=e.target.value.slice(0,300)});$('p-trend').addEventListener('change',()=>commit());
$('cap').addEventListener('input',()=>{P.post.cap=$('cap').value;(P.post.bai??={})[nen()]=P.post.cap;baiUI()});
$('pThem').onclick=e=>{const h=e.target.dataset.h;if(!h)return;let c=$('cap').value;const co=demThe(c).find(x=>x.toLowerCase()===h.toLowerCase());c=co?c.replace(new RegExp('\\s?'+co+'(?![\\p{L}\\p{M}\\p{N}_])','u'),'').trimEnd():c.trimEnd()+(/#[^\s#]+$/.test(c.trimEnd())?' ':'\n\n')+h;$('cap').value=c;$('cap').dispatchEvent(new Event('input'));commit()};
$('pPhuIn').onclick=e=>{if(e.target.dataset.c)copy(e.target.dataset.c)};
$('capMo').onclick=()=>{const t=aiTag($('cap').value);if(!t.trim())return toast('Chưa có bài để chép');window.open(NEN[nen()][2],'_blank','noopener');copy(t)};
const aiTag=t=>M.get(P.voice.id)?.name==='Giọng AI'&&!/giọng.*AI/i.test(t)?t+'\n(Giọng đọc tạo bằng AI)':t;
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Đã chép')}catch(e){toast('Trình duyệt chặn chép, bôi đen rồi chép tay nhé')}};
$('titles').onclick=e=>{const i=e.target.dataset.i;if(i!=null)copy(P.post.titles[i])};$('capCopy').onclick=()=>copy(aiTag($('cap').value));

/* ---------- xuất MP4 ---------- */
async function give(name,data){const d=await dlP;if(d){try{await d.save({filename:name.replace(/\.srt\.txt$/,'.txt'),data});toast(/srt/.test(name)?'Đã lưu. Đổi đuôi .txt thành .srt khi dùng ở app khác':'Đã lưu')}catch(e){if(e.code!=='declined')toast(e.code==='host_unavailable'?'App này không lưu được file, mở bằng trình duyệt nhé':'Chưa lưu được, thử lại giúp mình')}}
 else if(window.top===window){const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download=name.replace(/\.srt\.txt$/,'.srt');a.click()}else toast('Chỗ này không cho lưu file. Mở app trong Claude để lưu.')}
const MBURL=new URL('mediabunny.js',document.baseURI).href;
let out=null,cancel=false,busy=false;
const phase=p=>{$('dSet').hidden=p!=='set';$('dRun').hidden=p!=='run';$('dOut').hidden=p!=='out';$('dGo').hidden=p==='run';$('dGo').textContent=p==='out'?'Lưu về máy':'Bắt đầu xuất';$('dClose').textContent=p==='run'?'Hủy':'Đóng';$('dTitle').textContent=p==='out'?'Video xong rồi':p==='run'?'Đang xuất':'Xuất video'};
$('export').onclick=()=>{if(!P.clips.length)return toast('Chưa có clip nào để xuất');stop();out=null;const miss=P.clips.filter(c=>!M.get(c.media)).length;$('dInfo').textContent=`Dài ${total().toFixed(1)} giây, khung ${P.ratio}. Xử lý ngay trên máy bạn, giữ trang này mở tới khi xong.`+(miss?` ${miss} clip bị thiếu file sẽ thành màn đen.`:'');phase('set');$('dlg').showModal()};
/* chuẩn âm lượng: đo LUFS theo BS.1770 (cách đo có ngưỡng), kéo về -14 rồi chặn đỉnh ở -1 dB */
async function lufs(b){const x=new OfflineAudioContext(b.numberOfChannels,b.length,b.sampleRate),s=x.createBufferSource(),a=x.createBiquadFilter(),h=x.createBiquadFilter();s.buffer=b;a.type='highshelf';a.frequency.value=1500;a.gain.value=4;h.type='highpass';h.frequency.value=38;h.Q.value=-6;s.connect(a).connect(h).connect(x.destination);s.start();const r=await x.startRendering(),N=Math.round(b.sampleRate*.4),H=N>>2,P2=[];for(let i=0;i+N<=r.length;i+=H){let e=0;for(let c=0;c<r.numberOfChannels;c++){const d=r.getChannelData(c);for(let k=i;k<i+N;k+=2)e+=d[k]*d[k]}P2.push(e*2/N)}const L=v=>-.691+10*Math.log10(v+1e-12),avg=a=>a.reduce((p,q)=>p+q,0)/(a.length||1);let g=P2.filter(v=>L(v)>-70);if(!g.length)return-70;const t=L(avg(g))-10;g=g.filter(v=>L(v)>t);return L(avg(g))}
async function master(b){let l=await lufs(b);if(l<-60)return l;const top=.89,B=64,n=Math.ceil(b.length/B),ch=[...Array(b.numberOfChannels).keys()].map(c=>b.getChannelData(c));for(let pass=0;pass<2;pass++){const G=10**(clamp(-14-l,-24,16)/20),g=new Float32Array(n+1).fill(1);for(let i=0;i<n;i++){let p=0;for(const d of ch)for(let k=i*B;k<Math.min(d.length,i*B+B);k++)p=Math.max(p,Math.abs(d[k])*G);if(p>top)g[i]=top/p}
  for(let i=n-1;i>=0;i--)g[i]=Math.min(g[i],g[i+1]+.12);const m=g.slice();for(let i=1;i<=n;i++)m[i]=Math.min(g[i],m[i-1]+.012);for(const d of ch)for(let i=0;i<n;i++){const a=Math.min(m[i],m[i-1]??1),e=Math.min(m[i],m[i+1]);for(let k=0;k<B&&i*B+k<d.length;k++)d[i*B+k]=clamp(d[i*B+k]*G*(a+(e-a)*k/B),-top,top)}l=await lufs(b);if(Math.abs(l+14)<.7)break}return l}
async function render(res,fps,on){on(0,'Đang tải bộ nén video');const B=await import(MBURL);await need();await document.fonts.ready;
 const[w0,h0]=RATIO[P.ratio],k=res/1080,W=Math.round(w0*k/2)*2,H=Math.round(h0*k/2)*2,D=total(),N=Math.max(1,Math.round(D*fps));
 const br=Math.round(W*H*fps*.13),vc=await B.getFirstEncodableVideoCodec(['avc','vp9','av1'],{width:W,height:H,bitrate:br}),naac=await B.canEncodeAudio('aac',{numberOfChannels:2,sampleRate:48000,bitrate:160000}).catch(()=>false);if(!naac&&!window.__aac)try{(await import(new URL('aac.js',document.baseURI).href)).registerAacEncoder();window.__aac=1}catch(e){}
 const au=await B.getFirstEncodableAudioCodec(['aac','opus'],{numberOfChannels:2,sampleRate:48000,bitrate:160000});
 if(!vc)throw Error('Trình duyệt này không nén được video. Dùng Chrome hoặc Edge bản mới.');
 on(0,'Đang trộn tiếng');const x=new OfflineAudioContext(2,Math.ceil(D*48000),48000),lim=x.createDynamicsCompressor();lim.threshold.value=-3;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.1;lim.connect(x.destination);mix(x,lim,0,0);const ab=await x.startRendering(),lu=await master(ab);
 const c=mk(W,H),q=c.getContext('2d',{alpha:false}),o=new B.Output({format:new B.Mp4OutputFormat({fastStart:'in-memory'}),target:new B.BufferTarget()}),vs=new B.CanvasSource(c,{codec:vc,bitrate:br,keyFrameInterval:2});o.addVideoTrack(vs,{frameRate:fps});let as;if(au){as=new B.AudioBufferSource({codec:au,bitrate:160000});o.addAudioTrack(as)}await o.start();
 const S=starts(),sinks=new Map(),t1=performance.now();let ci=-1,it=null,fr=null,el=null;snap.i=-1;
 const audio=as?as.add(ab).then(()=>as.close()):Promise.resolve();audio.catch(()=>{});
 try{for(let n=0;n<N;n++){if(cancel)throw{stop:1};const t=n/fps,i=S.findLastIndex(s=>t>=s-1e-6),cl=P.clips[i],m=M.get(cl.media),src=u=>Math.min(cl.in+(u-S[i])*cl.speed,cl.out,m.dur-.02);
  if(i!==ci){ci=i;await it?.return?.();it=null;el=null;fr=null;if(m?.kind==='video'){if(!sinks.has(m.id)){let sk=null;try{const inp=new B.Input({source:new B.BlobSource(m.blob),formats:B.ALL_FORMATS}),tk=await inp.getPrimaryVideoTrack();if(tk&&await tk.canDecode())sk={s:new B.CanvasSink(tk,{poolSize:3}),o:await tk.getFirstTimestamp()}}catch(e){}sinks.set(m.id,sk)}
    const sk=sinks.get(m.id);if(sk){const a=[];for(let j=n;j<N&&(i===S.length-1||j/fps<S[i+1]-1e-6);j++)a.push(Math.max(sk.o,src(j/fps)));it=sk.s.canvasesAtTimestamps(a)}else{el=vid(m.url);await san(el)}}}
  if(it){const r=await it.next();if(r.value)fr=[r.value.canvas,r.value.canvas.width,r.value.canvas.height]}else if(el){await seekTo(el,Math.max(0,src(t)));fr=[el,m.w,m.h]}
  draw(q,W,H,t,(cc,s)=>m?(m.kind==='video'?fr:still(m,s)):null);await vs.add(t,1/fps);
  if(n%6===0){const e=(performance.now()-t1)/1000;on(n/N,n>20?`${Math.round(n/N*100)}%, còn khoảng ${Math.max(1,Math.round(e/n*(N-n)))} giây`:'Bắt đầu dựng khung hình');await new Promise(r=>setTimeout(r))}}
  await audio;vs.close();await o.finalize();return{blob:new Blob([o.target.buffer],{type:'video/mp4'}),vc,au,W,H,lu,sec:(performance.now()-t1)/1000}}
 catch(e){await it?.return?.();await o.cancel().catch(()=>{});throw e}finally{snap.i=-1}}
window.__render=render;
function showOut(){$('dVid').src=URL.createObjectURL(out.blob);$('dNote').textContent=`${out.W}×${out.H}, ${(out.blob.size/1048576).toFixed(1)} MB, âm lượng ${out.lu.toFixed(0)} LUFS, dựng trong ${Math.round(out.sec)} giây.`+(out.vc!=='avc'||out.au!=='aac'?' Trình duyệt này không nén được chuẩn H.264/AAC nên một số nền tảng có thể từ chối. Dùng Chrome trên Windows hoặc Mac để chắc ăn.':'');phase('out')}
$('dCap').onclick=()=>P.post.cap?copy(aiTag(P.post.cap)):toast('Vào mục Viết bài để AI viết nội dung');
$('dGo').onclick=async()=>{if(out)return give((P.name.trim()||'video').replace(/[^\p{L}\p{N} ._-]/gu,'')+'.mp4',out.blob);if(busy)return;busy=true;cancel=false;phase('run');
 try{out=await nenChac(+$('x-res').value,+$('x-fps').value,(p,t)=>{$('dBar').value=p;$('dTxt').textContent=t});showOut()}
 catch(e){phase('set');if(!e.stop){$('dInfo').textContent='Chưa xuất được: '+(e.message||'lỗi không rõ')+'. Thử 720p hoặc đóng bớt app khác rồi thử lại.'}}finally{busy=false;paint()}};
$('dClose').onclick=()=>{if(busy)cancel=true;else $('dlg').close()};$('dlg').addEventListener('cancel',e=>{if(busy)e.preventDefault()});$('dlg').addEventListener('close',()=>{const v=$('dVid');if(v.src){v.pause();URL.revokeObjectURL(v.src);v.removeAttribute('src')}out=null});

/* ---------- phím, nút, khởi động ---------- */
$('undo').innerHTML=ic('M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3');$('redo').innerHTML=ic('M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3');
$('undo').onclick=()=>step(past,future);$('redo').onclick=()=>step(future,past);
$('play').onclick=()=>playing?stop():play();
$('safe').onclick=()=>{const b=$('safe');b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');paint()};
$('zoom').oninput=e=>{PPS=+e.target.value;timeline()};
$('fresh').onclick=async()=>{if(!await confirmBox('Bắt đầu video mới? Dự án đang mở sẽ được dọn khỏi máy.'))return;stop();for(const m of[...M.values()])if(m.blob)if(!m.demo){DB.del('blob:'+m.id);DB.del('words:'+m.id);M.delete(m.id)}P=blank();sel=null;T=0;past=[];future=[];last='';fill();commit();show('ai')};
$('file').onchange=e=>{importFiles([...e.target.files]);e.target.value=''};
let dz=0;addEventListener('dragenter',e=>{e.preventDefault();dz++;$('drop').classList.add('over')});addEventListener('dragleave',()=>{if(--dz<=0){dz=0;$('drop').classList.remove('over')}});addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();dz=0;$('drop').classList.remove('over');importFiles([...e.dataTransfer.files])});
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const f=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!['range','checkbox'].includes(e.target.type),z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z';if(f)return;if(z){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click()}else if(e.ctrlKey||e.metaKey||e.altKey)return;else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}else if(e.key==='Delete'||e.key==='Backspace')$('del').click();else if(e.key.toLowerCase()==='s')$('split').click();else if(e.target.type!=='range'&&e.key==='ArrowLeft')seek(T-1/30);else if(e.target.type!=='range'&&e.key==='ArrowRight')seek(T+1/30)});
addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!mr)stop()});
async function boot(){icons();show(innerWidth<=640?'mot':'ai');$('split').innerHTML=ic('M12 3v18M7 8l-4 4 4 4M17 8l4 4-4 4')+'Tách';$('dup').innerHTML=ic('M9 9h11v11H9zM5 15H4V4h11v1')+'Nhân đôi';$('del').innerHTML=ic('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13')+'Xóa';
 $('styles').innerHTML=ST.map((s,i)=>`<button data-v="${i}" aria-label="${s.n}" title="${s.n}"><canvas width="220" height="128"></canvas></button>`).join('');$('titlesSt').innerHTML=TT.map((t,i)=>`<button data-v="${i}" aria-label="${t.n}" title="${t.n}"><canvas width="330" height="150"></canvas></button>`).join('');$('titlesSt').onclick=e=>{const b=e.target.closest('button');if(b){P.title=+b.dataset.v;commit()}};$('styles').onclick=e=>{const b=e.target.closest('button');if(b){P.style.n=+b.dataset.v;commit()}};
 const prev=()=>document.querySelectorAll('#styles canvas').forEach((c,i)=>{const x=c.getContext('2d');x.fillStyle='#4a4038';x.fillRect(0,0,220,128);textBlock(x,'Chữ *mẫu*',ST[i],40,110,64,210,0)}),prevT=()=>document.querySelectorAll('#titlesSt canvas').forEach((c,i)=>{const x=c.getContext('2d');x.fillStyle='#5a4a3e';x.fillRect(0,0,330,150);textBlock(x,'Tối nay *ăn gì?*',TT[i],i===2?36:46,165,75,310)});prevT();prev();fill();refresh();
 document.fonts.load('800 40px "Be Vietnam Pro"','Aăắđộ').catch(()=>{});Promise.all([...ST,...TT].map(s=>document.fonts.load(s.f.replace('{}',40),'Aăắđộ')).concat(['600','700'].map(w=>document.fonts.load(w+' 40px "Be Vietnam Pro"','Aăđ')))).then(()=>{prev();prevT();if(!playing)paint()}).catch(()=>{});
 let p=null;try{const j=await DB.get('project');if(j){const q=JSON.parse(j);if(!q.demo)p={...blank(),...q}}}catch(e){}
 if(p){for(const id of new Set([...p.clips.map(c=>c.media),...(p.planM||[]),p.voice.id,p.music.id])){if(!id||M.has(id)||MUS[id])continue;const b=await DB.get('blob:'+id);if(b)try{await load(id,b.name,b.kind,b.blob)}catch(e){}}
  P=p;toast('Đã mở lại dự án lần trước')}
 else{try{await addDemo();P=demoProject();T=.8}catch(e){P=blank()}}
 last=JSON.stringify(P);fill();refresh()}
boot();
}
