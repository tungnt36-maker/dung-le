/* Bộ nghe và bộ đọc tiếng Việt, chạy trong Web Worker ngay trên máy người dùng.
   Nghe: Zipformer transducer (zzasdf/viet_iter3_pseudo_label, Apache-2.0).
   Đọc: Supertonic 3 (mô hình BigScience Open RAIL-M, mã MIT), giọng nhẹ dự phòng Piper VAIS-1000 (CC BY 4.0). Bộ chạy: ONNX Runtime Web (MIT). */
import * as ort from './ai/ort.js';

const SIZE = { 'ort.bin': 14239897, 'enc0.bin': 24000000, 'enc1.bin': 24000000, 'enc2.bin': 22876129, 'dec.bin': 5165084, 'join.bin': 1033417, 'tts.bin': 18579717,
  'std.bin': 3700147, 'ste0.bin': 24000000, 'ste1.bin': 12416150, 'stidx.bin': 262144, 'sto0.bin': 24000000, 'sto1.bin': 1991073, 'stv0.bin': 24000000, 'stv1.bin': 24000000, 'stv2.bin': 24000000, 'stv3.bin': 6400833, 'stvoice.bin': 517168 };
let job = 0;
const say = (type, data = {}, tr) => postMessage({ id: job, type, ...data }, tr || []);

/* ---- tải và giữ lại trong máy ---- */
const DB = 'dungle-ai-1';
const db = () => new Promise((r, j) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); });
const idb = async (mode, f) => { try { const d = await db(); return await new Promise((r, j) => { const q = f(d.transaction('f', mode).objectStore('f')); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); }); } catch { return undefined; } };
async function files(names, base = 0, all = 0) {
  const total = all || names.reduce((a, n) => a + SIZE[n], 0), out = [];
  let got = base, net = false;
  for (const n of names) {
    let b = await idb('readonly', s => s.get(n));
    if (!b || b.byteLength !== SIZE[n]) {
      net = true;
      const res = await fetch('./ai/' + n);
      if (!res.ok) throw Error('Không tải được bộ tiếng nói (' + res.status + ')');
      b = new Uint8Array(SIZE[n]);
      const rd = res.body.getReader(); let p = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; b.set(value, p); p += value.length; say('load', { p: (got + p) / total, mb: Math.round(total / 1048576) }); }
      if (p !== SIZE[n]) throw Error('File tiếng nói tải về bị thiếu, thử lại');
      await idb('readwrite', s => s.put(b, n));
    }
    got += SIZE[n]; out.push(b);
    if (net) say('load', { p: got / total, mb: Math.round(total / 1048576) });
  }
  return out;
}
let rt;
const runtime = () => rt ??= files(['ort.bin']).then(([w]) => { ort.env.wasm.wasmBinary = w.buffer; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'; });
const sess = b => ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });

/* ---- đặc trưng âm thanh: 80 dải mel, khớp cách tính của Kaldi ---- */
const N = 512, WIN = 400, HOP = 160;
const win = Float32Array.from({ length: WIN }, (_, i) => (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1))) ** 0.85);
const mel = f => 1127 * Math.log(1 + f / 700);
const bank = (() => { const lo = mel(20), hi = mel(8000 - 400), d = (hi - lo) / 81, o = []; for (let b = 0; b < 80; b++) { const l = lo + b * d, c = l + d, r = c + d, w = []; let s = -1; for (let k = 0; k < N / 2; k++) { const m = mel(k * 16000 / N); if (m > l && m < r) { if (s < 0) s = k; w.push(m <= c ? (m - l) / d : (r - m) / d); } } o.push([s, w]); } return o; })();
const rev = Uint16Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= ((i >> b) & 1) << (8 - b); return r; });
const cs = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), sn = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N));
function fbank(x) {
  const T = Math.floor((x.length + HOP / 2) / HOP), out = new Float32Array(T * 80), re = new Float64Array(N), im = new Float64Array(N), f = new Float64Array(WIN), L = x.length;
  for (let t = 0; t < T; t++) {
    const st = t * HOP + HOP / 2 - WIN / 2; let m = 0;
    for (let i = 0; i < WIN; i++) { let k = st + i; while (k < 0 || k >= L) k = k < 0 ? -k - 1 : 2 * L - 1 - k; f[i] = x[k]; m += f[i]; }
    m /= WIN; for (let i = 0; i < WIN; i++) f[i] -= m;
    for (let i = WIN - 1; i > 0; i--) f[i] -= 0.97 * f[i - 1]; f[0] -= 0.97 * f[0];
    re.fill(0); im.fill(0); for (let i = 0; i < WIN; i++) re[rev[i]] = f[i] * win[i];
    for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, q = N / s; for (let a = 0; a < N; a += s) for (let k = 0; k < h; k++) { const c = cs[k * q], d = sn[k * q], u = a + k, v = u + h, xr = re[v] * c - im[v] * d, xi = re[v] * d + im[v] * c; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; } }
    for (let b = 0; b < 80; b++) { const [s, w] = bank[b]; let e = 0; for (let k = 0; k < w.length; k++) e += w[k] * (re[s + k] ** 2 + im[s + k] ** 2); out[t * 80 + b] = Math.log(Math.max(e, 1.1920929e-7)); }
  }
  return [out, T];
}

/* ---- nghe ---- */
let asr;
const loadAsr = () => asr ??= (async () => {
  await runtime();
  const [a, b, c, d, j] = await files(['enc0.bin', 'enc1.bin', 'enc2.bin', 'dec.bin', 'join.bin']);
  const e = new Uint8Array(a.length + b.length + c.length); e.set(a); e.set(b, a.length); e.set(c, a.length + b.length);
  say('stage', { text: 'Đang khởi động bộ nghe' });
  return { enc: await sess(e), dec: await sess(d), join: await sess(j), tok: (await (await fetch('./ai/tokens.txt')).text()).split('\n') };
})().catch(e => { asr = null; throw e; });
/* cắt ở chỗ lặng nhất để không chặt đôi từ */
function pieces(x) {
  const S = 16000, o = []; let a = 0;
  while (x.length - a > 18 * S) { let best = 1e9, at = a + 16 * S; for (let k = a + 9 * S; k < a + 17 * S; k += 800) { let e = 0; for (let i = k; i < k + 3200; i += 4) e += Math.abs(x[i]); if (e < best) { best = e; at = k + 1600; } } o.push([a, at]); a = at; }
  o.push([a, x.length]); return o;
}
async function listen(x, quiet) {
  const m = await loadAsr(), words = [], P = pieces(x);
  for (let n = 0; n < P.length; n++) {
    const [a, b] = P[n]; if (!quiet) say('stage', { text: 'Đang nghe', p: n / P.length });
    if (b - a < 3200) continue;
    let pk = 0; for (let i = a; i < b; i += 7) pk = Math.max(pk, Math.abs(x[i])); if (pk < 0.006) continue;
    const [f, T] = fbank(x.subarray(a, b));
    const r = await m.enc.run({ x: new ort.Tensor('float32', f, [1, T, 80]), x_lens: new ort.Tensor('int64', BigInt64Array.from([BigInt(T)]), [1]) });
    const E = r.encoder_out.data, D = r.encoder_out.dims[2], L = Number(r.encoder_out_lens.data[0]);
    const hyp = [0, 0], step = async () => (await m.dec.run({ y: new ort.Tensor('int64', BigInt64Array.from(hyp.slice(-2), BigInt), [1, 2]) })).decoder_out;
    let d = await step(), cur = null;
    for (let t = 0; t < L; t++) {
      const g = (await m.join.run({ encoder_out: new ort.Tensor('float32', E.slice(t * D, t * D + D), [1, D]), decoder_out: d })).logit.data;
      let k = 0; for (let i = 1; i < g.length; i++) if (g[i] > g[k]) k = i;
      if (k > 2) {
        const s = m.tok[k], at = a / 16000 + t * 0.04;
        if (s.startsWith('▁') || !cur) { cur = { w: s.replace('▁', ''), a: at, b: at + 0.16 }; words.push(cur); } else { cur.w += s; cur.b = at + 0.12; }
        hyp.push(k); d = await step();
      }
    }
  }
  const o = words.filter(w => w.w).map(w => ({ ...w, w: w.w.toLowerCase().normalize('NFC') }));
  o.forEach((w, i) => { const nx = o[i + 1]?.a ?? w.b + 0.3; w.b = Math.min(nx, Math.max(w.b, Math.min(nx, w.a + 0.42))); });
  return o;
}

/* ---- đọc ---- */
let tts;
const loadTts = () => tts ??= (async () => {
  await runtime(); const [b] = await files(['tts.bin']); say('stage', { text: 'Đang khởi động giọng đọc' });
  return { s: await sess(b), ...(await (await fetch('./ai/syl.json')).json()) };
})().catch(e => { tts = null; throw e; });
const D1 = 'không một hai ba bốn năm sáu bảy tám chín'.split(' ');
function n3(n, full) { const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10, o = []; if (h || full) o.push(D1[h], 'trăm'); if (t > 1) o.push(D1[t], 'mươi'); else if (t === 1) o.push('mười'); else if (u && (h || full)) o.push('lẻ'); if (u) o.push(t > 1 && u === 1 ? 'mốt' : t > 0 && u === 5 ? 'lăm' : t > 1 && u === 4 ? 'tư' : D1[u]); return o.join(' '); }
export function num(n) { if (!n) return 'không'; if (n >= 1e12) return String(n).split('').map(c => D1[c]).join(' '); const g = [], U = ['', ' nghìn', ' triệu', ' tỷ']; for (let i = 0; n; i++, n = Math.floor(n / 1000)) g.unshift([n % 1000, U[i], n >= 1000]); return g.filter(x => x[0]).map(([v, u, f]) => n3(v, f) + u).join(' '); }
const UNIT = { đ: 'đồng', vnd: 'đồng', vnđ: 'đồng', k: 'nghìn', tr: 'triệu', '%': 'phần trăm', kg: 'ki lô gam', g: 'gam', gr: 'gam', ml: 'mi li lít', l: 'lít', cm: 'xăng ti mét', mm: 'mi li mét', m: 'mét', m2: 'mét vuông', w: 'oát', h: 'giờ', s: 'giây', gb: 'ghi ga', mah: 'mi li am pe giờ', '"': 'inh' };
const WORD = { tiktok: 'tích tóc', facebook: 'phây búc', shop: 'sốp', shopee: 'sốp pi', sale: 'seo', size: 'sai', combo: 'com bô', freeship: 'phờ ri síp', ship: 'síp', livestream: 'lai chim', live: 'lai', video: 'vi đê ô', clip: 'cờ líp', review: 'ri viu', online: 'on lai', offline: 'óp lai', ok: 'ô kê', hot: 'hót', inbox: 'in bóc', serum: 'sê rum', robusta: 'rô bu ta', arabica: 'a ra bi ca', order: 'o đờ', deal: 'điu', voucher: 'vao chờ', zalo: 'da lô', ai: 'ây ai', bluetooth: 'bờ lu tút', wifi: 'oai phai', led: 'lét', pin: 'pin', mini: 'mi ni', pro: 'pờ rô', max: 'mác', vitamin: 'vi ta min', cotton: 'cót tông', style: 'sờ tai', trend: 'chen', unbox: 'ăn bóc', app: 'áp', web: 'oép', mix: 'mích', set: 'sét', tone: 'tôn', vip: 'víp', sms: 'ét em ét', chatgpt: 'chát gi pi ti', claude: 'cờ lót', marketing: 'ma két tinh', affiliate: 'áp phi li ệt', vlog: 'vi lóc', feedback: 'phít bách', sneaker: 'sờ ních cờ', email: 'i meo', laptop: 'láp tóp', camera: 'ca mê ra', inox: 'i nóc', gam: 'gam', robot: 'rô bốt' };
const LET = { a: 'a', b: 'bê', c: 'xê', d: 'đê', đ: 'đê', e: 'e', f: 'ép', g: 'gờ', h: 'hát', i: 'i', j: 'gi', k: 'ca', l: 'lờ', m: 'mờ', n: 'nờ', o: 'o', p: 'pê', q: 'quy', r: 'rờ', s: 'ét', t: 'tê', u: 'u', v: 'vê', w: 'vê kép', x: 'ích', y: 'y', z: 'dét' };
export function speakable(t) {
  return t.normalize('NFC').toLowerCase().replace(/\*/g, '')
    .replace(/(một|\/)\s*(kg|gr|g|ml|m2|cm|mm|l|m|h)(?![\p{L}\d])/giu, (_, a, u) => ' một ' + (u.toLowerCase() === 'kg' ? 'ki lô' : UNIT[u.toLowerCase()]) + ' ')
    .replace(/(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s?(vnđ|vnd|mah|đ|k|tr|kg|gr|g|ml|m2|cm|mm|gb|l|m|w|h|s|%|")?(?![\p{L}\d])/gu, (_, n, dec, u) => ' ' + (/^0\d{7,}$/.test(n) ? n.split('').map(c => D1[c]).join(' ') : num(+n.replace(/[.,]/g, ''))) + (dec ? ' phẩy ' + num(+dec) : '') + (u ? ' ' + UNIT[u] : '') + ' ')
    .replace(/\d+/g, n => ' ' + num(+n) + ' ').replace(/&/g, ' và ').replace(/\+/g, ' cộng ').replace(/[…;:()\[\]"“”–—/|]+/g, ', ').replace(/\s+/g, ' ').trim();
}
function phon(t, m) {
  const o = [];
  for (const w of speakable(t).match(/[\p{L}]+|[.,!?]/gu) || []) {
    if (/[.,!?]/.test(w)) { if (o.length) o[o.length - 1] += w; continue; }
    const one = x => { if (m.syl[x]) return o.push(m.syl[x]); for (const c of x.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) if (LET[c]) o.push(m.syl[LET[c].split(' ')[0]] || ''); };
    if (WORD[w]) WORD[w].split(' ').forEach(one); else one(w);
  }
  return o.filter(Boolean).join(' ');
}
/* giọng tươi: Supertonic 3, khớp dòng (flow matching) 6 bước, tiếng ra 44,1 kHz */
let st;
const join = a => { const o = new Uint8Array(a.reduce((n, b) => n + b.length, 0)); let p = 0; for (const b of a) { o.set(b, p); p += b.length; } return o; };
const loadSt = () => st ??= (async () => {
  await runtime(); const N = Object.keys(SIZE).filter(n => n.startsWith('st')), all = N.reduce((a, n) => a + SIZE[n], 0); let got = 0;
  /* nạp từng mô hình một rồi thả ra ngay, không giữ cả bộ cùng lúc */
  const g = async p => { const L = N.filter(n => p.test(n)), F = await files(L, got, all); got += L.reduce((a, n) => a + SIZE[n], 0); return F.length > 1 ? join(F.splice(0)) : F[0]; };
  const nap = async p => { const b = await g(p); say('stage', { text: 'Đang khởi động giọng đọc' }); return sess(b); };
  const v = await g(/^stvoice/), x = await g(/^stidx/), f = new Float32Array(v.buffer.slice(v.byteOffset + 48, v.byteOffset + v.length));
  const o = { ve: await nap(/^stv\d/), te: await nap(/^ste/), vo: await nap(/^sto/), dp: await nap(/^std/), idx: new Int32Array(x.buffer.slice(x.byteOffset, x.byteOffset + x.length)), ttl: i => f.slice(i * 12800, i * 12800 + 12800), sd: i => f.slice(128000 + i * 128, 128128 + i * 128) };
  return o;
})().catch(e => { st = null; throw e; });
const randn = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const spoken = text => { let t = speakable(text); for (const [a, b] of Object.entries(WORD)) t = t.replace(new RegExp('(?<![\\p{L}])' + a + '(?![\\p{L}])', 'gu'), b); return t; };
async function bright(text, sid, speed, steps) {
  const m = await loadSt(), f32 = (a, d) => new ort.Tensor('float32', a, d);
  let t = spoken(text);
  if (!/[.!?]$/.test(t)) t += '.'; t = '<vi>' + t.normalize('NFKD') + '</vi>';
  const ids = [...t].map(c => m.idx[c.codePointAt(0)] ?? -1).filter(i => i >= 0), n = ids.length;
  const id = new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, n]), tm = f32(new Float32Array(n).fill(1), [1, 1, n]), ttl = f32(m.ttl(sid), [1, 50, 256]);
  const syl = (t.match(/[\p{L}\p{M}]+/gu) || []).length - 2, pa = (t.match(/[,.!?]/g) || []).length - 1, d0 = (await m.dp.run({ text_ids: id, style_dp: f32(m.sd(sid), [1, 8, 16]), text_mask: tm })).duration.data[0], dur = Math.max(d0 / (1.32 * speed), syl / (5 * speed) + 1.1 + pa * 0.13);
  const emb = (await m.te.run({ text_ids: id, style_ttl: ttl, text_mask: tm })).text_emb, L = Math.max(1, Math.ceil(dur * 44100 / 3072));
  let x = f32(Float32Array.from({ length: 144 * L }, randn), [1, 144, L]); const lm = f32(new Float32Array(L).fill(1), [1, 1, L]);
  for (let i = 0; i < steps; i++) x = (await m.ve.run({ noisy_latent: x, text_emb: emb, style_ttl: ttl, latent_mask: lm, text_mask: tm, current_step: f32([i], [1]), total_step: f32([steps], [1]) })).denoised_latent;
  const w = (await m.vo.run({ latent: x })).wav_tts.data; let a = 0, b = Math.min(w.length, Math.ceil(dur * 44100)) - 1; while (a < b && Math.abs(w[a]) < 0.01) a++; while (b > a && Math.abs(w[b]) < 0.01) b--;
  return w.slice(Math.max(0, a - 700), Math.min(w.length, b + 2600));
}
/* nếu bộ nghe đã nạp thì tự nghe lại câu vừa đọc; sai nhiều thì đọc lại, giữ bản đúng nhất */
async function check(w, text) {
  if (!asr) return 0; const x = new Float32Array(Math.floor(w.length / 44100 * 16000) + 8000); for (let i = 0; i < x.length - 8000; i++) { const s = i * 44100 / 16000, j = s | 0; x[i + 3200] = (w[j] + (w[j + 1] || 0) + (w[j + 2] || 0)) / 3; }
  const c = q => q.normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu, ''), g = [...c((await listen(x, true)).map(q => q.w).join(''))], T = [...c(spoken(text))]; if (!T.length) return 0;
  let D = Array.from({ length: g.length + 1 }, (_, i) => i); T.forEach((a, i) => { const P = D.slice(); D[0] = i + 1; g.forEach((b, j) => { D[j + 1] = Math.min(P[j + 1] + 1, D[j] + 1, P[j] + (a !== b)); }); }); return D[g.length] / T.length;
}
const shift = (x, pitch) => { if (pitch === 1) return x; const y = new Float32Array(Math.floor(x.length / pitch)); for (let k = 0; k < y.length; k++) { const s = k * pitch, j = s | 0; y[k] = x[j] + ((x[j + 1] ?? x[j]) - x[j]) * (s - j); } return y; };
async function readBright(lines, sid, speed, pitch) {
  const out = []; for (let i = 0; i < lines.length; i++) {
    say('stage', { text: 'Đang đọc', p: i / lines.length }); if (!/[\p{L}\d]/u.test(lines[i])) { out.push(new Float32Array(4410)); continue; }
    let best = null, e0 = 9; for (let k = 0; k < 2; k++) { const w = await bright(lines[i], sid, speed / pitch * (k ? 0.92 : 1), k ? 8 : 6), e = await check(w, lines[i]); if (e < e0) { e0 = e; best = w; } if (e <= 0.16) break; }
    out.push(new Float32Array(shift(best, pitch)));
  } return out;
}
async function read(lines, speed, pitch) {
  const m = await loadTts(), out = [];
  for (let i = 0; i < lines.length; i++) {
    say('stage', { text: 'Đang đọc', p: i / lines.length });
    const p = phon(lines[i], m); if (!p) { out.push(new Float32Array(2205)); continue; }
    const q = /[.,!?]$/.test(p) ? p : p + '.', ids = [1, 0]; for (const c of q) if (c in m.ids) ids.push(m.ids[c], 0); ids.push(2);
    const r = await m.s.run({ input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]), scales: new ort.Tensor('float32', Float32Array.from([0.5, pitch / speed, 0.7]), [3]) });
    let x = r.output.data; let a = 0, b = x.length - 1; while (a < b && Math.abs(x[a]) < 0.012) a++; while (b > a && Math.abs(x[b]) < 0.012) b--;
    x = x.slice(Math.max(0, a - 500), Math.min(x.length, b + 1400));
    if (pitch !== 1) { const y = new Float32Array(Math.floor(x.length / pitch)); for (let k = 0; k < y.length; k++) { const s = k * pitch, j = s | 0; y[k] = x[j] + ((x[j + 1] ?? x[j]) - x[j]) * (s - j); } x = y; }
    out.push(new Float32Array(x));
  }
  return out;
}
onmessage = async ({ data: d }) => {
  job = d.id;
  try {
    if (d.do === 'listen') say('done', { words: await listen(d.pcm) });
    if (d.do === 'read') {
      let o, rate = 44100, note = '';
      if (d.sid >= 0) try { o = await readBright(d.lines, d.sid, d.speed || 1, d.pitch || 1); } catch (e) { note = 'Máy này không chạy nổi giọng tươi nên dùng giọng nhẹ.'; }
      if (!o) { o = await read(d.lines, d.speed || 1, d.pitch || 1); rate = 22050; }
      say('done', { audio: o, rate, note }, o.map(a => a.buffer));
    }
  } catch (e) { say('fail', { text: e.message || String(e) }); }
};
