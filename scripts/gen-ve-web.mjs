// Sinh dashboard/public/ve.js: bộ vẽ bìa của bot chạy trong Web Worker của trình duyệt, để màn Style theo dịp hiện đúng tấm bìa bot sẽ dựng. Không sửa tay tệp sinh.
// node scripts/gen-ve-web.mjs   (chạy lại khi sửa cover-kit, theme-kit, cover-font, logo, tieu-de-style, dai-gia.js, ve-bia.js, hoa-tiet.js; test-style.mjs kiểm)
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const src = f => fs.readFileSync(new URL('../n8n/content-studio/code/' + f, import.meta.url), 'utf8'), J = f => { const d = JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')); delete d._doc; return d; };
export function lamVe() {
  const TK = J('theme-kit.json'), CK = J('cover-kit.json'), GY = J('tieu-de-style.json'), { kieuCua, daiDung, DAI_GIA, KIEU_RIENG } = new Function('THEME_KIT', src('uu-dai.js') + src('dai-gia.js') + src('kieu.js') + ';return { kieuCua, daiDung, DAI_GIA, KIEU_RIENG };')(TK);
  const V = new Function('Buffer', src('dai-gia.js') + src('ve-bia.js') + src('hoa-tiet.js') + ';return { HOA_TIET, HOA_CO };')(Buffer), coHoa = [...Object.keys(V.HOA_TIET), ...V.HOA_CO];
  // Danh mục cho giao diện: mọi dịp, mọi style dựng sẵn kèm tiêu đề, họa tiết, màu và bảng giá đi kèm.
  const dip = Object.keys(TK).filter(t => t !== 'custom').map(t => ({ theme: t, ten: t === 'light' ? 'Bài không theo dịp' : TK[t].name, dai0: daiDung('pair', t, null).ma, kieu: kieuCua(t).map(k => { const g = CK[t] || CK.light, c = g.kieu?.[k.ma] || CK.light.kieu?.[k.ma] || {}, m = { ...g, ...c }; return { ma: k.ma, ten: k.ten, title: g.kieu?.[k.ma]?.title || g.title, deco: c.deco || (coHoa.includes(k.ma) ? k.ma : g.deco), dark: m.dark, light: m.light, accent: m.accent, dai: daiDung('pair.' + k.ma, t, null).ma }; }) }));
  const dm = { dip, dai: DAI_GIA.map(d => ({ ma: d.ma, ten: d.ten })), hoa: coHoa.map(ma => ({ ma, ten: GY.hoa[ma], rieng: KIEU_RIENG[ma] || '' })), hopHoa: GY.hopHoa, tieuDe: GY.tieuDe, mau: GY.mau.map(([ten, dark, light, accent]) => ({ ten, dark, light, accent })) };
  return `// Sinh bằng node scripts/gen-ve-web.mjs từ n8n/content-studio/code và data. Không sửa tay.
"use strict";
const Buffer = { alloc: n => new Uint8Array(n), from: (s, k) => k === "hex" ? Uint8Array.from({ length: s.length / 2 }, (_, i) => parseInt(s.substr(2 * i, 2), 16)) : Uint8Array.from(s) }; // bộ vẽ chỉ cần hai hàm này để đọc logo
${src('dai-gia.js')}${src('ve-bia.js')}${src('hoa-tiet.js')}
const COVER_KIT = ${JSON.stringify(CK)};
const COVER_FONT = ${JSON.stringify(J('cover-font.json'))};
const DM = ${JSON.stringify(dm)};
const LOGO_VE = loadLogo(${JSON.stringify(J('logo.json'))});
let ANH_VE = [];
onmessage = ({ data: v }) => {
  if (v.viec === "danhmuc") return postMessage({ id: v.id, dm: DM });
  if (v.viec === "anh") { ANH_VE = v.anh; return; }
  try {
    // them: style anh tự tạo hoặc đang thử, chưa có trong COVER_KIT. Ghép như node "Bìa: dựng" của bot.
    const goc = COVER_KIT[v.th] || COVER_KIT.light, kit = v.them ? { light: COVER_KIT.light, [v.th]: { ...goc, kieu: { ...goc.kieu, [v.ma]: v.them } } } : COVER_KIT;
    const c = buildCover(ANH_VE, v.th, v.bo, kit, COVER_FONT, LOGO_VE, v.gia, v.ma, DAI_GIA.find(d => d.ma === v.dai)), t = v.thu || 3, tu = v.tu || 0, w = Math.floor(c.w / t), h = Math.floor((c.h - tu) / t), d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; for (let q = 0; q < 3; q++) { let a = 0; for (let j = 0; j < t; j++) for (let l = 0; l < t; l++) a += c.d[((tu + y * t + j) * c.w + x * t + l) * 3 + q]; d[o + q] = a / t / t; } d[o + 3] = 255; }
    postMessage({ id: v.id, w, h, d }, [d.buffer]);
  } catch (e) { postMessage({ id: v.id, loi: String(e && e.message || e) }); }
};
`;
}
const dich = new URL('../dashboard/public/ve.js', import.meta.url);
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = lamVe(); fs.writeFileSync(dich, s); console.log('OK dashboard/public/ve.js', Math.round(Buffer.byteLength(s) / 1024) + ' KB'); }
