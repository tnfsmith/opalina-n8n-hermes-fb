// Chép đề bài viết content, luật giá, phong tục và bộ trang trí theo dịp đang chạy trong n8n vào skill Hermes, để Hermes làm đúng một chuẩn với bot.
// Chạy: node scripts/gen-fb-skill.mjs   (sau mỗi lần sửa code/30-soan-chuan-bi.js, code/nguoi-nhan.js, code/uu-dai.js, code/chuyen-dip.js, code/styles.js, data/theme-kit.json, data/occasions*.json)
import fs from 'node:fs';
const R = new URL('../', import.meta.url), rd = p => fs.readFileSync(new URL(p, R), 'utf8'), wr = (p, s) => fs.writeFileSync(new URL(p, R), s);
export function noiDung() {
  const m = rd('n8n/content-studio/code/30-soan-chuan-bi.js').match(/const sys = (\[[\s\S]*?\n\])\.join/)[1];
  const { DO_DAI } = new Function(rd('n8n/content-studio/code/nguoi-nhan.js') + ';return { DO_DAI }')(), de = new Function('split', 'videos', 'nn', 'DO_DAI', 'return ' + m)(false, [], '', DO_DAI).join('\n');
  const { NHAN_UU_DAI } = new Function(rd('n8n/content-studio/code/uu-dai.js') + ';return {NHAN_UU_DAI}')();
  const styles = new Function(rd('n8n/content-studio/code/styles.js') + ';return styles')();
  return ['# Đề bài viết content đang chạy trong n8n', '', '> Tệp sinh tự động bởi `scripts/gen-fb-skill.mjs` từ `n8n/content-studio/code/`. Không sửa tay.', '',
    '## Đề bài (bài ảnh)', '', '```', de, '```', '', '## Góc viết khi bấm Viết lại', '', ...Object.entries(styles).map(([k, v]) => `- \`${k}\`: ${v}`), '',
    '## Giá: bảng tính mẫu (tính bằng code đang chạy)', '', bangGia(), '', '## Nhãn khuyến mãi bot hiểu', '', ...NHAN_UU_DAI.map(x => `- ${x[1]}`), '- nhãn tự đặt: `nhãn “Quà cuối năm”`', ''].join('\n');
}
const KIT = () => Object.entries(JSON.parse(rd('data/theme-kit.json'))).filter(([k]) => k !== '_doc');
const TU_DONG = '> Tệp sinh tự động bởi `scripts/gen-fb-skill.mjs`. Không sửa tay.';
// Bảng giá mẫu tính bằng đúng code đang chạy, để tài liệu không bao giờ lệch với bot.
export function bangGia() {
  const src = ['uu-dai', 'bai'].map(f => rd('n8n/content-studio/code/' + f + '.js')).join(''), L = new Function(src + ';return {docUuDai,giamTo,tien}')();
  return ['| Chủ shop gõ | Khách trả | Giá gốc | Giảm in ra | Tiết kiệm | Con số in to |', '|---|---|---|---|---|---|',
    ...['3tr 30%', '30% 3tr6', 'sale 20% 2tr5', '890k 30%', '350k 30%', '5tr 10%', 'giá gốc 3tr9 còn 3tr', 'giảm 500k giá 3tr'].map(s => { const u = L.docUuDai([s]); return `| \`${s}\` | ${L.tien(u.thu)} | ${L.tien(u.goc)} | ${u.giam}% | ${L.tien(u.tiet_kiem)} | ${L.giamTo(u)} |`; })].join('\n');
}
// Bài bằng lời người tặng (code/nguoi-nhan.js): tiếng nói, tình huống và bài đạt của từng người nhận.
export function nguoiNhan() {
  const N = new Function(rd('n8n/content-studio/code/nguoi-nhan.js') + ';return { NGUOI_NHAN, deBaiNguoiNhan, mauNguoiNhan }')();
  return ['# Bài viết bằng lời người tặng nói với người nhận', '', TU_DONG + ' Nguồn: `code/nguoi-nhan.js`.', '',
    'Dùng khi chủ shop chọn hoặc nhắc người nhận. Phần này thay cho “BƯỚC 2” và hai bài đạt trong `de-bai-n8n.md`; luật sự thật, giá, JSON giữ nguyên.', '',
    ...Object.entries(N.NGUOI_NHAN).flatMap(([k, p]) => [`## ${p.ten} · \`${k}\``, '', '```', ...N.deBaiNguoiNhan(k), ...N.mauNguoiNhan(k), '```', '', 'Tình huống xoay vòng:', '', ...p.tinh_huong.map(t => '- ' + t), ''])].join('\n');
}
export function dipLe() {
  const { _doc, ...CANH } = JSON.parse(rd('data/canh-dip.json')), GOC = { event: 'theo dịp', gift: 'quà tặng', stylist: 'phối đồ', sell: 'bán hàng', editor: 'tạp chí' };
  return ['# Phong tục, thói quen mua và cách viết theo dịp', '', TU_DONG + ' Nguồn: `data/theme-kit.json`, `data/canh-dip.json`. Nghiên cứu và nguồn trích: `docs/DIP-LE.md` trong repo.', '',
    'Đọc để chọn cảnh, người nhận và lý do mua cho trúng. Không chép lại thành bài, không giảng giải phong tục trong caption.', '',
    'Viết nhiều bài cho cùng một dịp thì mỗi bài lấy **một cảnh khác nhau** trong danh sách cảnh của dịp đó, kèm góc viết ghi trong ngoặc. Dùng hết các cảnh rồi mới quay lại.', '',
    ...KIT().filter(([, v]) => v.kieu?.length).flatMap(([k, v]) => [`## ${v.name} · \`${k}\``, '', `- Giọng: ${v.mood}`, `- Phong tục, thói quen mua: ${v.mua}`, `- Tránh: ${v.tranh}`, `- Kiểu trang trí bìa: ${v.kieu.map(x => x.ten).join(' · ')}`, ...(CANH[k] ? ['- Cảnh, mỗi bài một cảnh:', ...CANH[k].map(([, g, t]) => `  - (${GOC[g]}) ${t}`)] : []), ''])].join('\n');
}
export function kieuTrangTri() {
  const ds = KIT().filter(([, v]) => v.kieu?.length), n = ds.reduce((s, [, v]) => s + v.kieu.length, 0);
  return ['# Kiểu trang trí bìa theo dịp', '', TU_DONG + ' Nguồn: `data/theme-kit.json`, hình vẽ ở `code/hoa-tiet.js`, `code/ve-bia.js`.', '',
    `${ds.length} dịp, ${n} lựa chọn. Bản nháp mới tự xoay kiểu trong dịp. Đổi bằng nút 🎀 hoặc gõ tên kiểu ("trang trí bánh chưng").`, '',
    ...ds.flatMap(([k, v]) => [`## ${v.name} · \`${k}\``, '', '| Mã | Tên kiểu | Gõ được | Bối cảnh cho model ảnh |', '|---|---|---|---|', ...v.kieu.map(x => `| \`${x.ma}\` | ${x.ten} | ${x.tu.join(', ')} | ${x.scene} |`), ''])].join('\n');
}
const ngayVn = ms => { const d = new Date(ms + 7 * 3600e3), p = n => String(n).padStart(2, '0'); return p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); };
const quaNgay = x => x.ends_ms > Date.UTC(+x.date.slice(0, 4), x.date.slice(4, 6) - 1, +x.date.slice(6)) + 17 * 3600e3;
// Chuyển bài của dịp vừa hết sang dịp mới (code/chuyen-dip.js): chữ, ngày, hình ảnh, hashtag của từng dịp phải bỏ khi viết cho dịp khác. Bảng sinh từ đúng mã bot đang chạy.
export function chuyenDip() {
  const L = new Function('$', ['uu-dai', 'chuyen-dip'].map(f => rd('n8n/content-studio/code/' + f + '.js')).join('') + ';return { TU_DIP, doiGhiChu }')(() => ({ first: () => ({ json: {} }) })), K = Object.fromEntries(KIT());
  const o = ['data/occasions.json', 'data/occasions-them.json'].flatMap(f => JSON.parse(rd(f))).filter(x => x.kind === 'major' && x.date >= '20261201' && x.date <= '20280131').sort((a, b) => a.starts_ms - b.starts_ms);
  // Mẫu tìm chữ → chữ đọc được: bỏ phần "không phải là" (?!…), nhóm lựa chọn thành (a / b).
  const boNhin = w => { for (let i; (i = w.search(/\(\?[!=]/)) >= 0;) { let d = 0, k = i; do { d += w[k] === '(' ? 1 : w[k] === ')' ? -1 : 0; k++; } while (d); w = w.slice(0, i) + w.slice(k); } return w; };
  const chu = w => { let t = boNhin(w).replace(/\[- \]\??|\\s\??|-\?/g, ' ').replace(/\[’'\]\??/g, '’').replace(/ \?/g, ' '); for (let c = ''; c !== t;) { c = t; t = t.replace(/\(\?:([^()]*)\)([?*]?)/g, (_, x, o) => { const g = x.trim().split('|').map(a => a.trim()).join(' / '); return ' ' + (o || g.includes('/') ? '⟨' + g + '⟩' : g) + ' '; }); } return t.replace(/⟨/g, '(').replace(/⟩/g, ')').replace(/\s+/g, ' ').replace(/ ([’)])/g, '$1').replace('h (óa / oá)', 'hóa').trim(); };
  const mau = [['christmas', 'newyear', 'Nhẫn bạc S925 đính Garnet đỏ 7 li, quà Noel cho bạn gái\n3tr 30% đến 25/12'], ['christmas', 'newyear', 'Mặt dây garnet 1tr6 30% + dây bạc 550k 30% đến 25/12, quà giáng sinh ấm áp'], ['newyear', 'tet', 'Dây chuyền ngọc trai quà năm mới, 2tr5 20% đến 09/01'], ['tet', 'valentine', 'Lắc tay bạc lì xì đầu xuân, trang trí hoa mai, tết này giảm 30% 1tr2']];
  return ['# Chuyển bài của dịp vừa hết sang dịp mới', '', TU_DONG + ' Nguồn: `code/chuyen-dip.js`, `data/occasions.json`.', '',
    '## Dịp nào nối sang dịp nào', '', '| Dịp vừa hết | Hết ngày | Dịp lớn kế tiếp | Bán từ | Bán đến |', '|---|---|---|---|---|',
    ...o.map(x => [x, o.find(y => y.ends_ms > x.ends_ms && y.theme !== x.theme && y.starts_ms > x.starts_ms)]).filter(([, y]) => y).map(([x, y]) => `| ${x.label} | ${ngayVn(x.ends_ms)} | ${y.label} | ${ngayVn(y.starts_ms)} | ${ngayVn(y.ends_ms)} |`), '',
    '## Ghi chú cũ đổi thành ghi chú mới (tính bằng code đang chạy)', '', '| Từ | Sang | Ghi chú của bài cũ | Ghi chú cho bài mới |', '|---|---|---|---|',
    ...mau.map(([a, b, n]) => { const t = o.find(x => x.theme === b), r = L.doiGhiChu(n, a, b, { now: t.starts_ms + 9 * 3600e3, dang: t.starts_ms - 5 * 86400e3, den_moi: t.starts_ms, tenMoi: K[b].name }); return `| ${K[a].name} | ${K[b].name} | ${n.replace(/\n/g, ' ⏎ ')} | ${r.notes.join(' ⏎ ')} |`; }), '',
    '## Dấu vết của từng dịp, phải bỏ khi viết cho dịp khác', '', 'Chữ mà dịp mới cũng dùng thì được giữ: Năm mới sang Tết vẫn nói “năm mới”, “giao thừa”, “pháo hoa”. Hình ảnh trùng với chính món hàng cũng được giữ: mặt dây hình bông tuyết thì vẫn gọi là bông tuyết.', '',
    ...Object.entries(L.TU_DIP).filter(([k]) => K[k]).flatMap(([k, v]) => [`### ${K[k].name} · \`${k}\``, '', `- Tên gọi: ${v.ten.map(chu).join(' · ')}`, ...(v.hinh.length ? [`- Hình ảnh: ${v.hinh.map(chu).join(' · ')}`] : []), ''])].join('\n');
}
export function lichDip() {
  const o = ['data/occasions.json', 'data/occasions-them.json'].flatMap(f => JSON.parse(rd(f))).filter(x => x.kind !== 'manual' && x.date <= '20281231').sort((a, b) => a.date.localeCompare(b.date) || a.theme.localeCompare(b.theme));
  return ['# Lịch dịp', '', TU_DONG + ' Dịp lớn và ngày đôi lấy từ telebot-shop (`scripts/gen-occasions.mjs`); dịp âm lịch thêm ở `data/occasions-them.json`.', '', '“Bán từ” và “bán đến” là đợt bán của dịp: bài của dịp chỉ lên Page và đăng lại trong khoảng này. Dịp có dấu ★ còn bán tiếp sau ngày chính, nên lời bài phải đúng cả trước lẫn sau ngày đó.', '', '| ngày | theme | dịp | loại | bán từ | bán đến | tiêu đề |', '|---|---|---|---|---|---|---|',
    ...o.map(x => `| ${x.date.slice(6)}/${x.date.slice(4, 6)}/${x.date.slice(0, 4)} | ${x.theme} | ${x.label} | ${x.kind} | ${ngayVn(x.starts_ms)} | ${ngayVn(x.ends_ms)}${quaNgay(x) ? ' ★' : ''} | ${x.title} |`), ''].join('\n');
}
// Mẫu dải ưu đãi (code/dai-gia.js): tên, chữ gõ, dịp nào tự chọn mẫu nào.
const DG = new Function(fs.readFileSync(new URL('../n8n/content-studio/code/dai-gia.js', import.meta.url), 'utf8') + ';return { DAI_GIA, DAI_DIP };')(), tenMau = m => DG.DAI_GIA.find(d => d.ma === m).ten;
const TKD = JSON.parse(fs.readFileSync(new URL('../data/theme-kit.json', import.meta.url), 'utf8'));
export const daiGia = () => '# Mẫu dải giảm giá trên bìa\n\nSinh từ `code/dai-gia.js` bằng `node scripts/gen-fb-skill.mjs`, không sửa tay.\n\n| Mã | Mẫu | Chữ gõ sau chữ “dải” |\n|---|---|---|\n' + DG.DAI_GIA.map(d => '| `' + d.ma + '` | ' + d.ten + ' | ' + d.tu.join(', ') + ' |').join('\n') +
  '\n\n## Dịp nào tự dùng mẫu nào\n\n| Dịp | Mẫu chính | Riêng theo kiểu trang trí |\n|---|---|---|\n' + Object.entries(DG.DAI_DIP).map(([t, o]) => '| ' + (TKD[t]?.name || t) + ' | ' + tenMau(o['']) + ' | ' + Object.entries(o).filter(([k]) => k).map(([k, m]) => (TKD[t]?.kieu?.find(x => x.ma === k)?.ten || k) + ': ' + tenMau(m)).join('; ') + ' |').join('\n') + '\n';
export const TEP = { 'opalina-event-visual/references/dai-giam-gia.md': daiGia,  'opalina-fb-content/references/de-bai-n8n.md': noiDung, 'opalina-fb-content/references/nguoi-nhan.md': nguoiNhan, 'opalina-fb-content/references/dip-le.md': dipLe, 'opalina-fb-content/references/chuyen-dip.md': chuyenDip, 'opalina-event-visual/references/kieu-trang-tri.md': kieuTrangTri, 'opalina-event-visual/references/occasions.md': lichDip };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const [f, lam] of Object.entries(TEP)) wr('hermes/skills/' + f, lam());
  wr('hermes/skills/opalina-event-visual/references/theme-kit.json', rd('data/theme-kit.json'));
  console.log('OK skill opalina-fb-content và opalina-event-visual');
}
