// Sinh tài liệu tham chiếu cho skill Hermes opalina-web-product từ data/web-standard.json (nguồn duy nhất).
// Chạy: node scripts/gen-web-skill.mjs   (sau mỗi lần sửa data/web-standard.json hoặc code/web-chuan.js, code/uu-dai.js)
import fs from 'node:fs';
const R = new URL('../', import.meta.url), rd = p => fs.readFileSync(new URL(p, R), 'utf8');
const S = JSON.parse(rd('data/web-standard.json')), out = new URL('hermes/skills/opalina-web-product/references/', R);
const m = new Function(rd('n8n/content-studio/code/uu-dai.js') + rd('n8n/content-studio/code/web-chuan.js') + ';return {wFacts,wBuild,wCheck}')();
const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const L = [];
L.push('# Chuẩn bài sản phẩm opalina.vn', '', '> Tệp sinh tự động bởi `scripts/gen-web-skill.mjs` từ `data/web-standard.json`. Không sửa tay.', '> ' + plain(S._doc), '');
L.push('## Khung bài (thứ tự thẻ h3)', '', 'Đoạn mở `<p>` (từ khóa chính trong 200 ký tự đầu, có liên kết nội bộ) rồi lần lượt:', '', ...S.khung.map((k, i) => `${i + 1}. ${k}${/về$/.test(k) ? ' <tên sản phẩm>' : ''}`), '');
L.push('## Loại trang sức', '', '| Loại | Mã SKU | Danh mục WP | Nhận ra khi ghi chú có | Trọn bộ |', '|---|---|---|---|---|');
for (const [k, v] of Object.entries(S.loai)) L.push(`| ${v.ten} (${k}) | ${v.sku} | ${v.dm || 'chưa có (không đăng được)'} | ${v.tim.replace(/\|/g, ', ')} | ${v.bo} |`);
L.push('', `Dây chuyền, lắc tay ngọc trai vào cả danh mục của loại lẫn Ngọc Trai ${S.dm_ngoc_trai.id}. Nhẫn có phân loại Size ${S.size_nhan[0]}–${S.size_nhan[1]}. Mặt dây có 4 phân loại: Mặt dây, Dây (${S.day_le.goc.toLocaleString('vi-VN')} → ${S.day_le.ban.toLocaleString('vi-VN')}đ), Combo 42cm, Combo 45cm (giá combo = mặt + dây).`, '');
L.push('## Kiểu dáng đã có lời chuẩn', '', '| Loại | Kiểu | Mã | Nhận ra khi có |', '|---|---|---|---|');
for (const k of S.kieu) L.push(`| ${k.loai} | ${k.kieu || '(cơ bản)'} | ${k.sku} | ${k.tim.replace(/\|/g, ', ')} |`);
L.push('', 'Kiểu khác: Hermes đặt tên dáng 1–4 từ (ví dụ "Trái Tim", "Giọt Nước"), mã SKU dùng mã loại.', '');
L.push('## Loại đá có sẵn lời', '');
for (const [k, d] of Object.entries(S.da)) L.push(`### ${d.ten} · mã ${k} · ${{ tunhien: 'thiên nhiên', lab: 'nhân tạo', ngoctrai: 'nuôi cấy' }[d.loai] || d.loai}`, '', `- Nhận ra: ${d.tim.replace(/\|/g, ', ')}`, `- Màu: ${d.mau}`, `- Câu chốt: ${d.tagline}`, `- Ý nghĩa: ${d.y_nghia}`, `- Phong thủy: ${d.phong_thuy}`, `- Mệnh hợp: ${d.menh} (${d.menh_ly_do})`, '');
L.push('## Đá chưa có lời chuẩn', '', 'Bot hỏi Hermes viết: màu, câu chốt, ý nghĩa, phong thủy (có "thuộc hành …", "Theo quan niệm phong thủy", kết bằng "hợp với người mệnh …"), năng lượng, mệnh, 4 dòng "Người …". Thiếu thì khóa nút đăng.', '', S.da_khac.map(x => `${x[1]} (${x[0]})`).join(', '), '');
L.push('## SKU, tên, đường dẫn, SEO', '', '- SKU: `OPL-<mã kiểu hoặc loại>-<mã đá>-<li>` (ví dụ OPL-E4-MSW-4). Ngọc trai, đá không rõ li: số thứ tự 1, 2, 3… Trùng mã thì thêm -V2, -V3. Phân loại: -S8…-S17 (size), -M, -D, -C42, -C (mặt/dây/combo).', '- Tên: `<Loại> <Kiểu> <Đá> <li> Li – Bạc S925[ Xi …]`, viết hoa chữ đầu mỗi từ, dưới 110 ký tự.', '- Đường dẫn: tên bỏ dấu, chữ thường, nối gạch ngang, bỏ phần xi.', '- Tiêu đề SEO ≤ 60 ký tự, kết thúc `| Opalina`. Mô tả SEO 110–160 ký tự. Từ khóa chính = tên ngắn + "bạc s925". Lưu vào Rank Math (rank_math_title, rank_math_description, rank_math_focus_keyword).', '- Chữ mô tả ảnh (alt): `<tên ngắn> bạc S925 Opalina`, ảnh sau thêm "- ảnh chi tiết".', '');
L.push('## Khối cố định', '', '**Trọn bộ:** ' + S.hop.join(' '), '', '**Cam kết:** ' + S.cam_ket.join(' '), '', '**Bảo quản:** ' + S.bao_quan.join(' '), '', '**Bảo quản ngọc trai:** ' + S.bao_quan_ngoc.join(' '), '', '**Dành cho ai theo giá:** ' + S.gia.map(g => (g[0] < 1e12 ? '≤ ' + g[0].toLocaleString('vi-VN') + 'đ: ' : 'cao hơn: ') + g[1]).join('; '), '');
L.push('## FAQ dùng chung (câu hỏi)', '', ...Object.entries(S.faq).map(([k, v]) => `- ${k}: ${plain(Array.isArray(v[0]) ? v.map(x => x[0]).join(' / ') : v[0])}`), '');
fs.writeFileSync(new URL('web-standard.md', out), L.join('\n'));
// Bài mẫu dựng bằng đúng code workflow, để Hermes thấy đầu ra cuối cùng.
const f = m.wFacts(['Bông tai nữ 4 cánh hoa mini moissanite trắng 4 li bạc S925 giá gốc 1.000.000 giá bán 800.000'], S), P = m.wBuild(f, {}, S, [], []);
fs.writeFileSync(new URL('sample-product.html', out), `<!-- Sinh tự động bởi scripts/gen-web-skill.mjs. Bài mẫu: ${P.name} · SKU ${P.sku} · /san-pham/${P.slug}/ -->\n<!-- SEO title: ${P.seo.title} -->\n<!-- SEO desc: ${P.seo.desc} -->\n<!-- Mô tả ngắn: ${plain(P.short)} -->\n${P.html}\n`);
console.log('OK', L.length, 'dòng web-standard.md; mẫu', P.sku, P.slug);
