// Ghi ảnh bìa mới vào media_json (nhớ theo chế độ + dịp + ưu đãi, khóa v3_… ở bia.js). Ảnh gốc luôn giữ nguyên trong danh sách.
const j = $('Ảnh: chuẩn bị').first().json;
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const media = j._media || [];
const warn = [...(j._warn || [])];
let mode = j.image_mode;
if (j._edit && j._ci >= 0) {
  // Mỗi lượt dựng ra 1 bìa, hoặc 2 khi nhờ model ảnh và bài có ưu đãi (bản trơn để dành + bản có dải giá). Bản cuối là bản đang dùng.
  const list = ran('Bìa: kiểm JPEG') ? $('Bìa: kiểm JPEG').all().map(i => i.json) : [], up = ran('R2: lưu ảnh đã sửa') ? $('R2: lưu ảnh đã sửa').all().map(i => i.json) : [];
  const good = list.filter(r => r._ok), r = list[list.length - 1] || { _ok: false, _why: 'không dựng được ảnh' };
  good.forEach((g, i) => { if (up[i] && !up[i].error) media[j._ci].edits = { ...(media[j._ci].edits || {}), [g._cacheKey]: g._key }; });
  const saved = r._ok && media[j._ci].edits?.[r._cacheKey] === r._key;
  if (saved) {
    if (r._plain) { mode = j._plainMode || 'original'; if (j._ai) warn.push('Model ảnh không trang trí được (' + r._why + '): bản nháp dùng ảnh gốc có logo. Bấm lại nút ảnh để thử lại.'); }
  } else { mode = 'original'; warn.push('Không dựng được bìa (' + (r._why || 'lỗi lưu R2') + '): bản nháp đang dùng ảnh gốc.'); }
}
const row = { ...j, image_mode: mode, media_json: JSON.stringify(media), updated_ms: Date.now(), _warn: warn };
for (const k of Object.keys(row)) if (/^_(media|ma|dai|plainMode|ci|ai|noi|ud|edit|keys|pair|cover|cacheKey|baseKey|baseFile|plainCache|prompt|model|fallback|quality|editKey|plainKey)$/.test(k)) delete row[k];
// Tách sau khi sửa ảnh để chỉ chạy model ảnh một lần. Mỗi bài có id và trạng thái riêng.
const result = [{json:row}];
if (row._split) result.push({json:{...row,draft_id:row.draft_id+'V',image_mode:'none',media_json:JSON.stringify([row._split]),caption:row._videoText,meta_json:row._videoMeta || row.meta_json}});
return result;
