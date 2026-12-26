// Đọc lại bài AI vừa viết: còn câu sáo, sai tiếng nói người tặng, dài quá mức hoặc chép lời trang web thì nhờ model sửa đúng một lần (nguoi-nhan.js → soatGiong).
// Bài gốc giữ ở goc: lượt sửa lỗi hay trả sai JSON thì Kiểm bài dùng lại bài gốc, không mất bài.
const j = $('Soạn: chuẩn bị').first().json, goc = $input.first().json || {};
const chu = String(goc.choices?.[0]?.message?.content || '');
let out = null; try { out = JSON.parse(chu.match(/\{[\s\S]*\}/)[0]); } catch (e) {}
const loi = !out || !String(out.caption || '').trim() ? [] : [
  ...soatGiong(out.caption, j.style).map(x => (j.split_video ? 'caption: ' : '') + x),
  ...(j.cd ? conDipCu([out.caption, out.uu_dai].join('\n'), j.cd.cu, j.cd.moi, j.cd.duoc).slice(0, 4).map(x => 'còn nhắc “' + x + '” của dịp ' + (j.cd.tenCu || 'cũ') + ', bài này là cho dịp ' + j.cd.tenMoi + ': đổi cả câu sang chuyện của dịp mới') : []),
  ...(j.split_video && out.video_caption ? soatGiong(out.video_caption, j.style).map(x => 'video_caption: ' + x) : []),
  ...(j.dai_tuy ? [] : soatDai(out.caption, j.style, !!j.video)), ...(j.dai_tuy || !j.split_video ? [] : soatDai(out.video_caption, j.style, true).map(x => 'video_caption: ' + x)),
  ...(j.web_van ? soatChep([out.caption, j.split_video ? out.video_caption : ''].join('\n'), ...j.web_van) : []),
  ...soatKhac(out.caption, out.uu_dai, j.khac), // trùng cảnh, câu mở, câu ưu đãi với các bài cùng dịp (da-viet.js)
  ...(Object.hasOwn(NGUOI_NHAN, j.style) && lanGiongTang(out.uu_dai) ? ['uu_dai: “' + String(out.uu_dai).slice(0, 90) + '” lẫn lời người tặng, phải là Opalina nói với người mua'] : []),
];
const de = $('Soạn: gắn ảnh').isExecuted ? $('Soạn: gắn ảnh').first().json.messages : j.messages;
return [{ json: { goc, loi, sua: loi.length > 0, hermes: !j.model || $('Hermes: viết bài').isExecuted, messages: loi.length ? [...de, { role: 'assistant', content: chu }, { role: 'user', content:
  'Đọc lại bài vừa viết thành tiếng. Những chỗ sau nghe chưa giống người thật nói, dài quá hoặc trùng bài khác:\n- ' + loi.join('\n- ') + '\nViết lại những đoạn đó, cần thì viết lại cả bài, cho thành lời nói thường ngày. Đừng chỉ thay chữ sáo này bằng chữ sáo khác. Giữ nguyên dữ kiện, km, product_ids, hashtags. Chỉ trả lại đủ một JSON như trước.' }] : [] } }];
