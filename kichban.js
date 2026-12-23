/* Viết lời khi không có AI. Nguyên tắc: chỉ nói điều người dùng đã ghi, không tự khen, không bịa. */
window.KB=(()=>{
const hoa=s=>s?s[0].toUpperCase()+s.slice(1):s,thuong=s=>s&&/^\p{Lu}\p{Ll}/u.test(s)?s[0].toLowerCase()+s.slice(1):s;
const NG={
 uong:{re:/cà phê|cafe|coffee|trà|nước ép|sinh tố|sữa|bia|rượu|sữa chua|nước mía|matcha|cacao/i,tag:['douong','quannuoc'],goi:['pha tại chỗ','ít ngọt','đậm vị','giao tận nơi','ly lớn'],cta:['nhắn mình một tiếng','Nhắn đặt ngay'],ket:'Khát rồi thì'},
 an:{re:/gà|vịt|bò|heo|lợn|cá|tôm|mực|cua|ốc|cơm|phở|bún|mì|miến|cháo|lẩu|nướng|chiên|rán|xôi|bánh|chè|kem|nem|chả|giò|xúc xích|pizza|burger|gỏi|salad|mứt|khô|hạt|trái cây|hoa quả|đặc sản|ăn/i,tag:['monngon','anngon'],goi:['giòn','cay','làm tại chỗ','nóng hổi','suất đầy đặn','nguyên liệu trong ngày','giao tận nơi'],cta:['nhắn mình một tiếng','Nhắn đặt ngay'],ket:'Thèm rồi thì'},
 mac:{re:/áo|quần|váy|đầm|giày|dép|túi|ví|mũ|nón|khăn|đồng hồ|kính|vòng|nhẫn|dây chuyền|thời trang/i,tag:['thoitrang','phoido'],goi:['vải mềm','không nhăn','đủ size','dễ phối đồ','đổi size được'],cta:['bấm giỏ hàng','Bấm giỏ hàng'],ket:'Ưng rồi thì'},
 dep:{re:/serum|kem dưỡng|kem chống|son|phấn|mặt nạ|toner|sữa rửa|dầu gội|nước hoa|tẩy trang|dưỡng|mỹ phẩm|spa|nail|tóc/i,tag:['lamdep','chamsocda'],goi:['thấm nhanh','không bết','mùi nhẹ','da nhạy cảm dùng được','có hóa đơn'],cta:['nhắn mình tư vấn','Nhắn để tư vấn'],ket:'Còn phân vân thì'},
 nha:{re:/nồi|chảo|bếp|máy|quạt|tủ|kệ|bàn|ghế|giường|đèn|dao|thớt|chổi|bình|hộp|gối|chăn|nệm|rèm|robot|ổ cắm|lò/i,tag:['dogiadung','nhacua'],goi:['dễ rửa','gọn nhẹ','bảo hành 12 tháng','lắp trong 5 phút','tiết kiệm điện'],cta:['bấm giỏ hàng','Bấm giỏ hàng'],ket:'Nhà đang cần thì'},
 dv:{re:/dịch vụ|sửa|lắp|khóa học|lớp|dạy|gia sư|tour|phòng|homestay|khách sạn|thuê|nhà đất|căn hộ|đất|xe|bảo hiểm|chụp ảnh|cưới/i,tag:['dichvu','tuvan'],goi:['báo giá trước','có hợp đồng','làm trong ngày','tư vấn miễn phí','làm cả cuối tuần'],cta:['nhắn mình tư vấn','Nhắn để tư vấn'],ket:'Đang cần thì'},
 khac:{re:/./,tag:['muasam','giadung'],goi:['hàng có sẵn','giao tận nơi','được đổi trả','bảo hành rõ ràng','làm thủ công'],cta:['bấm giỏ hàng','Bấm giỏ hàng'],ket:'Cần thì'}};
/* mỹ phẩm và đồ nhà xét trước món ăn vì hay trùng chữ (kem dưỡng, nồi chiên) */
const nganh=t=>['dep','nha','mac','dv','uong','an','khac'].find(k=>{const m=(t||'').match(NG[k].re);if(!m)return false;if(k==='khac')return true;const r=new RegExp('(?<![\\p{L}])(?:'+NG[k].re.source+')(?![\\p{L}])','iu');return r.test(t)});
const GIA=/(\d[\d.,]*\s?(?:k|nghìn|ngàn|triệu|tr|đ|vnđ|đồng)(?:\s?\d+)?(?:\s?\/\s?\p{L}+)?)(?![\p{L}\d])/iu;
function doc(note,f={}){
 const o={ten:'',gia:'',uu:[],km:'',dia:'',gio:'',cta:''},L=String(note||'').split(/,(?!\d{3}(?!\d))|[;\n]+|\.(?=\s|$)/).map(s=>s.trim().replace(/^(?:-|và|nhấn mạnh|nhớ nói|nói rõ|là)\s+/i,'').trim()).filter(Boolean);
 L.forEach((s,i)=>{
  const sdt=s.replace(/(\d)[ .](?=\d)/g,'$1').match(/(?<!\d)0\d{8,10}(?!\d)/),g=s.match(GIA);
  if(sdt){o.cta='gọi '+sdt[0];s=i?'':s.replace(/[\d .]{9,}/,'').replace(/(?:gọi|sđt|điện thoại|liên hệ|zalo)\s*:?\s*$/i,'').trim();if(!s)return}
  else if(i&&/^(?:nhắn|gọi|ghé|bấm|inbox|đặt|liên hệ|để lại|vào)(?=\s)/i.test(s)){o.cta=thuong(s);return}
  if(/(?:giảm|khuyến m|tặng|sale|mua\s*\d+\s*tặng|đồng giá|ưu đãi|miễn phí ship|free\s?ship)/i.test(s)&&(i||/^(?:giảm|khuyến|tặng|sale|mua|đồng giá)/i.test(s))){o.km=thuong(s.replace(/^(?:khuyến mãi|khuyến mại|ưu đãi)\s*:?\s*/i,''));return}
  if(g&&!o.gia){o.gia=g[1].trim();s=s.replace(g[0],' ').replace(/(?<![\p{L}])(?:với giá|giá chỉ|giá bán|giá|chỉ từ|chỉ|còn|từ)\s*:?\s*(?=$|\s{2,})/giu,' ').replace(/\s+/g,' ').trim();if(!s||s.length<2)return}
  if(i&&/^(?:ở|tại|quán ở|địa chỉ|số \d+|ngõ|đường)(?=[\s:])/i.test(s)){o.dia=s.replace(/^(?:quán ở|địa chỉ|ở|tại)\s*:?\s*/i,'');return}
  if(i&&/^(?:mở cửa|bán từ|mở từ|từ \d)/i.test(s)){o.gio=thuong(s);return}
  if(!o.ten)o.ten=s.slice(0,60);else if(o.uu.length<7)o.uu.push(thuong(s.slice(0,90)))});
 if(f.ten)o.ten=f.ten;if(f.gia)o.gia=f.gia;if(f.cta)o.cta=thuong(f.cta);o.ng=nganh(o.ten);return o}
/* đọc từ phiếu món hàng: Một chạm chỉ có một dòng, mục Dựng AI có từng ô */
const tuPhieu=f=>f.dan&&f.dan===f.diem?doc(f.diem):doc((f.ten||'x').replace(/[,;.]/g,' ')+', '+(f.diem||''),{ten:f.ten,gia:f.gia,cta:f.cta});
const MO={
 an:[k=>[`Đang thèm *${k.t}* đúng không?`],k=>k.gia&&[`*${k.gia}* ăn gì cho đáng?`,`*${k.gia}*, hôm nay ăn gì cho đáng? ${k.T} nhé.`],k=>[`Hôm nay ăn *${k.t}* không?`],k=>k.u&&[`${k.T} mà *${k.u}* thì sao?`]],
 uong:[k=>[`Đang khát đúng không? *${k.T}* đây.`],k=>k.gia&&[`*${k.gia}* uống gì hôm nay?`,`*${k.gia}*, hôm nay uống gì? ${k.T} nhé.`],k=>[`Hôm nay uống *${k.t}* không?`],k=>k.u&&[`${k.T} mà *${k.u}* thì sao?`]],
 mac:[k=>[`Hôm nay mặc gì? Thử *${k.t}* xem.`],k=>k.u&&[`Tìm *${k.t}* mà ${k.u}?`],k=>k.gia&&[`*${k.gia}* có được ${k.t} không?`],k=>[`Khoan mua *${k.t}*, xem cái này đã.`]],
 dep:[k=>[`Đang tìm *${k.t}*? Xem kỹ rồi hãy mua.`],k=>k.u&&[`Tìm *${k.t}* mà ${k.u}?`],k=>[`Khoan mua *${k.t}*, nghe mình nói đã.`]],
 nha:[k=>[`Nhà bạn đang cần *${k.t}* không?`],k=>k.u&&[`Tìm *${k.t}* mà ${k.u}?`],k=>k.gia&&[`*${k.gia}* có được ${k.t} không?`],k=>[`Khoan mua *${k.t}*, xem cái này đã.`]],
 dv:[k=>[`Đang cần *${k.t}*? Nghe mình nói nhanh.`],k=>k.u&&[`Tìm *${k.t}* mà ${k.u}?`],k=>[`Trước khi chọn *${k.t}*, hỏi rõ chỗ này.`]],
 khac:[k=>[`Đang tìm *${k.t}*? Xem thử cái này.`],k=>k.u&&[`Tìm *${k.t}* mà ${k.u}?`],k=>k.gia&&[`*${k.gia}* có được ${k.t} không?`],k=>[`Khoan mua *${k.t}*, xem cái này đã.`]]};
const NOI=[['Để ý chỗ này: ','Thêm nữa, ','Chưa hết, ','Và '],['Nói luôn nhé: ','Rồi, ','Thêm nữa, ','Và '],['Nhìn kỹ nè: ','Với lại, ','Thêm nữa, ','Và ']];
const LOT={an:['Cho cả nhà xem tận mắt nè.','Bạn thích ăn kiểu nào, bình luận cho mình biết với.'],uong:['Cho cả nhà xem tận mắt nè.','Bạn thích uống kiểu nào, bình luận cho mình biết với.'],x:['Cho cả nhà xem tận mắt nè.','Muốn hỏi gì thêm, cứ bình luận, mình trả lời.']};
const cau=s=>/[.!?…]$/.test(s)?s:s+'.';
/* dai: s15 thì rút còn ý chính */
function viet(f,seed=0){const o=tuPhieu(f),N=NG[o.ng],ngan=f.dai==='s15',xem=f.muc==='xem',t=o.ten||'món này',k={t:thuong(t),T:hoa(t),gia:o.gia.replace(/\s?\/\s?/,' một '),u:o.uu.find(u=>u.length<=24)||''};
 const ds=MO[o.ng].map(h=>h(k)).filter(Boolean).map(([h,s])=>({hook:h,say:s||h})),i0=seed%ds.length,hs=[...ds.slice(i0),...ds.slice(0,i0)].slice(0,3),mo=hs[0];
 let u=[...o.uu];if(k.u&&mo.hook.includes(k.u)&&u.length>1)u=[k.u,...u.filter(x=>x!==k.u)];
 const nhom=[];for(const x of u.slice(0,ngan?3:6)){const l=nhom.at(-1);if(l&&u.length>3&&(l+x).length<38&&!l.includes(','))nhom[nhom.length-1]=l+', '+x;else nhom.push(x)}
 const nh=NOI[seed%NOI.length],sc=[{say:mo.say,vai:'mo'}];nhom.forEach((x,i)=>{const w=x.split(' ');sc.push({say:hoa((!i&&mo.hook.includes(x.split(',')[0])?'Có đây: ':nh[Math.min(i===nhom.length-1&&i>1?3:i,3)])+(w.length<=5?`*${x}*`:x))+'.',vai:i?'y':'chinh',chu:hoa(x)})});
 if(nhom.length<2&&!ngan)for(const x of(LOT[o.ng]||LOT.x).slice(nhom.length?1:0))sc.push({say:x,vai:'lot'});
 if(o.gia&&!mo.say.includes(k.gia))sc.push({say:`Giá *${k.gia}*.`,vai:'gia'});
 if(o.km)sc.push({say:`Đang *${o.km}*.`,vai:'km'});
 if(o.dia&&!ngan)sc.push({say:`Địa chỉ: *${o.dia}*${o.gio?', '+o.gio:''}.`,vai:'dia'});else if(o.gio&&!ngan)sc.push({say:hoa(o.gio)+'.',vai:'dia'});
 let cta=o.cta,nut=cta?hoa(cta):'';if(!cta){if(xem){cta='lưu lại để dành';nut='Lưu lại nhé'}else if(o.dia){cta='ghé thử';nut='Ghé thử nhé'}else[cta,nut]=N.cta}
 sc.push({say:`${N.ket} ${cta} nhé!`,vai:'ket'});
 return{o,hook:mo.hook,hooks:hs.map((h,i)=>({...h,why:['Mở theo kiểu này','Kiểu khác','Kiểu khác'][i]})),scenes:sc,y:o.uu[0]||'',cta:nut}}
/* còn thiếu gì thì video sẽ nhạt */
function thieu(note){const o=doc(note);return{o,mon:!!o.ten,y:o.uu.length,gia:!!(o.gia||o.km),keu:!!(o.cta||o.dia),nhat:!!o.ten&&!o.uu.length&&!o.gia&&!o.km}}
function bai(f){const v=viet(f,0),o=v.o,T=hoa(o.ten||'Món này'),kd=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/[^a-z0-9 ]/gi,'').toLowerCase().split(' ').filter(Boolean),w=kd(o.ten||''),sach=s=>s.replace(/\*/g,''),tags=[...new Set([w.slice(0,4).join(''),w.slice(0,2).join(''),...NG[o.ng].tag])].filter(x=>x.length>2).slice(0,5).map(x=>'#'+x);
 const td=[...v.hooks.map(h=>sach(h.hook)),o.uu[0]&&`${T}: ${o.uu[0]}`,o.gia&&`${T}, giá ${o.gia}`,o.km&&`${T} đang ${o.km}`,`Cận cảnh ${thuong(T)}`,`Lưu lại khi cần ${thuong(T)}`].filter(Boolean);
 return{titles:[...new Set(td)],cap:[sach(v.hook),'',...o.uu.map(x=>'- '+hoa(x)),o.gia&&`Giá: ${o.gia}`,o.km&&`Ưu đãi: ${o.km}`,o.dia&&`Địa chỉ: ${o.dia}`,o.gio&&hoa(o.gio),'',sach(v.scenes.at(-1).say),'',tags.join(' ')].filter((x,i,a)=>x!==undefined&&x!==false&&x!==''||x===''&&a[i-1]!=='').join('\n').replace(/\n{3,}/g,'\n\n')}}
return{doc,viet,thieu,bai,goi:t=>NG[nganh(t)].goi,nganh};
})();
