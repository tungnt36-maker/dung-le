/* Tìm khuôn mặt trong luồng riêng, chạy bằng bộ xử lý thường nên máy nào cũng dùng được.
   Mô hình YuNet của Shiqi Yu và cộng sự, bản OpenCV Zoo (MIT). Xong việc thì hủy cả luồng để trả hết bộ nhớ. */
import * as ort from './ai/ort.js';
const doc = async n => new Uint8Array(await (await fetch(n)).arrayBuffer());
/* động cơ đã được phần giọng nói cất sẵn trong máy thì lấy ra dùng, khỏi tải lại */
const kho = () => new Promise(r => { const q = indexedDB.open('dungle-ai-1', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onerror = () => r(null); q.onsuccess = () => { const g = q.result.transaction('f').objectStore('f').get('ort.bin'); g.onsuccess = () => r(g.result); g.onerror = () => r(null); }; });
const N = 640, san = (async () => {
  const w = await kho().catch(() => null) || await doc('./ai/ort.bin');
  ort.env.wasm.wasmBinary = w.buffer.slice(w.byteOffset, w.byteOffset + w.byteLength); ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
  return ort.InferenceSession.create(await doc('./mat/yunet.bin'), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
})();
san.catch(() => {});
onmessage = async ({ data: { id, w, h, px } }) => {
  try {
    const m = await san, d = new Uint8ClampedArray(px), P = N * N, x = new Float32Array(3 * P);
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const s = (r * w + c) * 4, t = r * N + c; x[t] = d[s + 2]; x[P + t] = d[s + 1]; x[2 * P + t] = d[s]; }
    const O = await m.run({ input: new ort.Tensor('float32', x, [1, 3, N, N]) }), R = [];
    for (const st of [8, 16, 32]) {
      const n = N / st, c = O['cls_' + st].data, o = O['obj_' + st].data, b = O['bbox_' + st].data;
      for (let i = 0; i < n * n; i++) { const s = Math.sqrt(Math.max(0, Math.min(1, c[i])) * Math.max(0, Math.min(1, o[i]))); if (s < 0.5) continue; const X = (i % n + b[i * 4]) * st, Y = ((i / n | 0) + b[i * 4 + 1]) * st, W = Math.exp(b[i * 4 + 2]) * st, H = Math.exp(b[i * 4 + 3]) * st; R.push([s, X - W / 2, Y - H / 2, W, H]); }
    }
    R.sort((a, b) => b[0] - a[0]); const K = [];
    for (const a of R) { if (K.length >= 14) break; if (K.every(b => { const ix = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])), iy = Math.max(0, Math.min(a[2] + a[4], b[2] + b[4]) - Math.max(a[2], b[2])), I = ix * iy; return I / (a[3] * a[4] + b[3] * b[4] - I) < 0.35; })) K.push(a); }
    postMessage({ id, f: K.map(([, X, Y, W, H]) => ({ x: (X - W * 0.08) / w, y: (Y - H * 0.1) / h, w: W * 1.16 / w, h: H * 1.16 / h })) });
  } catch (e) { postMessage({ id, err: e.message || String(e) }); }
};
