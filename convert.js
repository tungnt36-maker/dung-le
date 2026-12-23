/* Chuyển clip mà trình duyệt không mở được (HEVC của iPhone, máy quay) sang H.264, làm ngay trên máy người dùng.
   Giải mã: @hevcjs/core (MIT). Đọc và ghi file: Mediabunny (MPL-2.0). */
import * as B from './mediabunny.js';
import { HEVCDecoder } from './hevc/decoder.js';

const url = p => new URL(p, self.location.href).href;
/* hvcC: lấy bộ tham số VPS/SPS/PPS và độ dài tiền tố của từng NAL */
function hvcc(d) {
  const b = d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength), out = [];
  let p = 23; for (let i = 0; i < b[22]; i++) { let n = b[p + 1] << 8 | b[p + 2]; p += 3; while (n--) { const l = b[p] << 8 | b[p + 1]; p += 2; out.push(b.subarray(p, p + l)); p += l; } }
  return { len: (b[21] & 3) + 1, sets: out };
}
const annexb = nals => { const o = new Uint8Array(nals.reduce((a, n) => a + n.length + 4, 0)); let p = 0; for (const n of nals) { o[p + 3] = 1; o.set(n, p + 4); p += n.length + 4; } return o; };
/* 10 bit xuống 8 bit. Clip HDR (HLG của iPhone): đường sáng và ma trận màu BT.2020 sang BT.709,
   khớp bằng bình phương tối thiểu trên khung hình iPhone thật (sai số trung bình dưới 1 mức). */
const HX = [1.2074, 0.0839, -0.0126, 1.652], HG = [0.893, 0.903, 0.911, 0.983, 0.979, 0.987, 1.014, 1.129, 1.04, 1.032, 0.977, 0.944];
const curve = x => { const k = 0.66, s = 1.09; if (x < k) return x * s * (0.88 + 0.12 * Math.min(1, Math.max(0, x / 0.5))); const a = k * s, t = Math.min(1, (x - k) / (1 - k)); return a + (1 - a) * (1 - (1 - t) ** ((1 - k) * s / (1 - a))); };
const lut10 = hdr => Uint8Array.from({ length: 1024 }, (_, i) => { const x = (i - 64) / 876; return Math.round(16 + 219 * Math.min(1, Math.max(0, hdr ? curve(Math.max(0, x)) : x))); });
const gain = Float32Array.from({ length: 1024 }, (_, i) => { const p = Math.min(11, Math.max(0, (i - 64) / 876 * 12 - 0.5)), k = Math.min(10, p | 0); return (HG[k] + (HG[k + 1] - HG[k]) * (p - k)) / 4; });

class Soft extends B.CustomVideoDecoder {
  static supports(codec) { return codec === 'hevc'; }
  async init() {
    this.d = await HEVCDecoder.create({ wasmUrl: url('./hevc/glue.js'), wasmBinaryUrl: url('./hevc/hevc.bin') });
    this.ts = []; this.len = 0;
    const c = this.config.description; if (c) { const h = hvcc(c); this.len = h.len; this.d.feed(annexb(h.sets)); }
    this.hlg = this.config.colorSpace?.transfer === 'hlg' || this.config.colorSpace?.transfer === 'pq';
  }
  out(frames) {
    for (const s of this.d.takeSuppressedPictures()) void s, this.ts.sort((a, b) => a[0] - b[0]).shift();
    for (const f of frames) {
      this.ts.sort((a, b) => a[0] - b[0]); const t = this.ts.shift() || [0, 1 / 30];
      const a = f.y.length, b = f.cb.length, o = new Uint8Array(a + b * 2);
      if (f.bitDepth > 8) { const L = this.l ??= lut10(this.hlg); for (let i = 0; i < a; i++) o[i] = L[f.y[i]]; if (this.hlg) { const W = f.width, cw = f.chromaWidth; for (let i = 0; i < b; i++) { const g = gain[f.y[((i / cw | 0) * 2) * W + (i % cw) * 2]], u = f.cb[i] - 512, v = f.cr[i] - 512, p = 128.5 + g * (HX[0] * u + HX[1] * v), q = 128.5 + g * (HX[2] * u + HX[3] * v); o[a + i] = p < 16 ? 16 : p > 240 ? 240 : p; o[a + b + i] = q < 16 ? 16 : q > 240 ? 240 : q; } }
        else for (let i = 0; i < b; i++) { o[a + i] = f.cb[i] >> 2; o[a + b + i] = f.cr[i] >> 2; } }
      else { o.set(f.y, 0); o.set(f.cb, a); o.set(f.cr, a + b); }
      this.onSample(new B.VideoSample(o, { format: 'I420', codedWidth: f.width, codedHeight: f.height, timestamp: t[0], duration: t[1], colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } }));
    }
  }
  decode(p) {
    this.ts.push([p.timestamp, p.duration]); let d = p.data;
    if (this.len) { const n = []; let i = 0; while (i + this.len <= d.length) { let l = 0; for (let k = 0; k < this.len; k++) l = l * 256 + d[i + k]; i += this.len; n.push(d.subarray(i, i + l)); i += l; } d = annexb(n); }
    this.d.feed(d); this.out(this.d.drain());
  }
  flush() { this.out(this.d.flush()); this.ts = []; }
  close() { this.d?.destroy(); this.d = null; }
}
onmessage = async ({ data: { id, file } }) => {
  try {
    const input = new B.Input({ source: new B.BlobSource(file), formats: B.ALL_FORMATS }), v = await input.getPrimaryVideoTrack();
    if (!v) throw Error('File này không có hình');
    if (await v.getCodec() === 'hevc' && !await v.canDecode()) B.registerDecoder(Soft);
    const w = await v.getDisplayWidth(), h = await v.getDisplayHeight(), k = Math.min(1, 1080 / Math.min(w, h)), W = Math.round(w * k / 2) * 2, H = Math.round(h * k / 2) * 2;
    const vc = await B.getFirstEncodableVideoCodec(['avc', 'vp9'], { width: W, height: H }); if (!vc) throw Error('Trình duyệt này không nén được video');
    const fps = (await v.computePacketStats(120)).averagePacketRate;
    const output = new B.Output({ format: new B.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new B.BufferTarget() });
    const c = await B.Conversion.init({ input, output, tracks: 'primary', video: { codec: vc, width: W, height: H, fit: 'fill', bitrate: Math.round(W * H * 5), keyFrameInterval: 1, allowTransformationMetadata: false, ...(fps > 32 ? { frameRate: 30 } : {}) } });
    if (!c.utilizedTracks.some(t => t.type === 'video')) throw Error('Kiểu hình ' + (await v.getCodec() || 'lạ') + ' chưa đọc được');
    let last = 0; c.onProgress = p => { const n = performance.now(); if (n - last > 200) { last = n; postMessage({ id, p }); } };
    await c.execute();
    postMessage({ id, blob: new Blob([output.target.buffer], { type: 'video/mp4' }), drop: c.discardedTracks.length });
  } catch (e) { postMessage({ id, err: e.message || String(e) }); }
};
