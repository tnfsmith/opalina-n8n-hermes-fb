// Dấu vân tay MD5 của một tệp, đọc từng khúc để clip lớn không chiếm hết bộ nhớ. Trình duyệt không có sẵn MD5; bot và kho ảnh đều nhận tệp trùng bằng mã này.
"use strict";
const MD5_K = Int32Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0), MD5_S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
function md5Khuc(h, w) {
  let a = h[0], b = h[1], c = h[2], d = h[3];
  for (let i = 0; i < 64; i++) {
    let f, g; const v = i >> 4;
    if (v === 0) { f = (b & c) | (~b & d); g = i; } else if (v === 1) { f = (d & b) | (~d & c); g = (5 * i + 1) & 15; } else if (v === 2) { f = b ^ c ^ d; g = (3 * i + 5) & 15; } else { f = c ^ (b | ~d); g = (7 * i) & 15; }
    const t = (a + f + MD5_K[i] + w[g]) | 0, s = MD5_S[v * 4 + (i & 3)]; a = d; d = c; c = b; b = (b + ((t << s) | (t >>> (32 - s)))) | 0;
  }
  h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
}
async function md5(tep, KHUC = 4 << 20) {
  const h = Int32Array.of(0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476), w = new Int32Array(16), n = tep.size;
  const nap = (v, i) => { for (let k = 0; k < 16; k++) w[k] = v.getInt32(i + k * 4, true); md5Khuc(h, w); };
  let het = 0;
  for (; het + 64 <= n;) { const dai = Math.min(KHUC, n - het) & ~63, v = new DataView(await tep.slice(het, het + dai).arrayBuffer()); for (let i = 0; i < dai; i += 64) nap(v, i); het += dai; }
  const du = new Uint8Array(await tep.slice(het).arrayBuffer()), cuoi = new Uint8Array(du.length < 56 ? 64 : 128), v = new DataView(cuoi.buffer);
  cuoi.set(du); cuoi[du.length] = 0x80; v.setUint32(cuoi.length - 8, (n * 8) >>> 0, true); v.setUint32(cuoi.length - 4, Math.floor(n / 2 ** 29), true);
  for (let i = 0; i < cuoi.length; i += 64) nap(v, i);
  const o = new DataView(new ArrayBuffer(16)); for (let i = 0; i < 4; i++) o.setInt32(i * 4, h[i], true);
  return Array.from(new Uint8Array(o.buffer), x => x.toString(16).padStart(2, "0")).join("");
}
