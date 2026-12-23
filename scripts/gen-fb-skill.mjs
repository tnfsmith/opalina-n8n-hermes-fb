// Chép đề bài viết content, luật giá, phong tục và bộ trang trí theo dịp đang chạy trong n8n vào skill Hermes, để Hermes làm đúng một chuẩn với bot.
// Chạy: node scripts/gen-fb-skill.mjs   (sau mỗi lần sửa code/30-soan-chuan-bi.js, code/nguoi-nhan.js, code/uu-dai.js, code/styles.js, data/theme-kit.json, data/occasions*.json)
import fs from 'node:fs';
const R = new URL('../', import.meta.url), rd = p => fs.readFileSync(new URL(p, R), 'utf8'), wr = (p, s) => fs.writeFileSync(new URL(p, R), s);
export function noiDung() {
  const m = rd('n8n/content-studio/code/30-soan-chuan-bi.js').match(/const sys = (\[[\s\S]*?\n\])\.join/)[1];
  const de = new Function('split', 'videos', 'nn', 'return ' + m)(false, [], '').join('\n');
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
  return ['# Phong tục, thói quen mua và cách viết theo dịp', '', TU_DONG + ' Nguồn: `data/theme-kit.json`. Nghiên cứu và nguồn trích: `docs/DIP-LE.md` trong repo.', '',
    'Đọc để chọn cảnh, người nhận và lý do mua cho trúng. Không chép lại thành bài, không giảng giải phong tục trong caption.', '',
    ...KIT().filter(([, v]) => v.kieu?.length).flatMap(([k, v]) => [`## ${v.name} · \`${k}\``, '', `- Giọng: ${v.mood}`, `- Phong tục, thói quen mua: ${v.mua}`, `- Tránh: ${v.tranh}`, `- Kiểu trang trí bìa: ${v.kieu.map(x => x.ten).join(' · ')}`, ''])].join('\n');
}
export function kieuTrangTri() {
  const ds = KIT().filter(([, v]) => v.kieu?.length), n = ds.reduce((s, [, v]) => s + v.kieu.length, 0);
  return ['# Kiểu trang trí bìa theo dịp', '', TU_DONG + ' Nguồn: `data/theme-kit.json`, hình vẽ ở `code/hoa-tiet.js`, `code/ve-bia.js`.', '',
    `${ds.length} dịp, ${n} lựa chọn. Bản nháp mới tự xoay kiểu trong dịp. Đổi bằng nút 🎀 hoặc gõ tên kiểu ("trang trí bánh chưng").`, '',
    ...ds.flatMap(([k, v]) => [`## ${v.name} · \`${k}\``, '', '| Mã | Tên kiểu | Gõ được | Bối cảnh cho model ảnh |', '|---|---|---|---|', ...v.kieu.map(x => `| \`${x.ma}\` | ${x.ten} | ${x.tu.join(', ')} | ${x.scene} |`), ''])].join('\n');
}
export function lichDip() {
  const o = ['data/occasions.json', 'data/occasions-them.json'].flatMap(f => JSON.parse(rd(f))).filter(x => x.kind !== 'manual' && x.date <= '20281231').sort((a, b) => a.date.localeCompare(b.date) || a.theme.localeCompare(b.theme));
  return ['# Lịch dịp', '', TU_DONG + ' Dịp lớn và ngày đôi lấy từ telebot-shop (`scripts/gen-occasions.mjs`); dịp âm lịch thêm ở `data/occasions-them.json`.', '', '| ngày | theme | dịp | loại | tiêu đề |', '|---|---|---|---|---|',
    ...o.map(x => `| ${x.date.slice(6)}/${x.date.slice(4, 6)}/${x.date.slice(0, 4)} | ${x.theme} | ${x.label} | ${x.kind} | ${x.title} |`), ''].join('\n');
}
// Mẫu dải ưu đãi (code/dai-gia.js): tên, chữ gõ, dịp nào tự chọn mẫu nào.
const DG = new Function(fs.readFileSync(new URL('../n8n/content-studio/code/dai-gia.js', import.meta.url), 'utf8') + ';return { DAI_GIA, DAI_DIP };')(), tenMau = m => DG.DAI_GIA.find(d => d.ma === m).ten;
const TKD = JSON.parse(fs.readFileSync(new URL('../data/theme-kit.json', import.meta.url), 'utf8'));
export const daiGia = () => '# Mẫu dải giảm giá trên bìa\n\nSinh từ `code/dai-gia.js` bằng `node scripts/gen-fb-skill.mjs`, không sửa tay.\n\n| Mã | Mẫu | Chữ gõ sau chữ “dải” |\n|---|---|---|\n' + DG.DAI_GIA.map(d => '| `' + d.ma + '` | ' + d.ten + ' | ' + d.tu.join(', ') + ' |').join('\n') +
  '\n\n## Dịp nào tự dùng mẫu nào\n\n| Dịp | Mẫu chính | Riêng theo kiểu trang trí |\n|---|---|---|\n' + Object.entries(DG.DAI_DIP).map(([t, o]) => '| ' + (TKD[t]?.name || t) + ' | ' + tenMau(o['']) + ' | ' + Object.entries(o).filter(([k]) => k).map(([k, m]) => (TKD[t]?.kieu?.find(x => x.ma === k)?.ten || k) + ': ' + tenMau(m)).join('; ') + ' |').join('\n') + '\n';
export const TEP = { 'opalina-event-visual/references/dai-giam-gia.md': daiGia,  'opalina-fb-content/references/de-bai-n8n.md': noiDung, 'opalina-fb-content/references/nguoi-nhan.md': nguoiNhan, 'opalina-fb-content/references/dip-le.md': dipLe, 'opalina-event-visual/references/kieu-trang-tri.md': kieuTrangTri, 'opalina-event-visual/references/occasions.md': lichDip };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const [f, lam] of Object.entries(TEP)) wr('hermes/skills/' + f, lam());
  wr('hermes/skills/opalina-event-visual/references/theme-kit.json', rd('data/theme-kit.json'));
  console.log('OK skill opalina-fb-content và opalina-event-visual');
}
