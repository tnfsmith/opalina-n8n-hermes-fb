// Ghi ảnh bìa mới vào media_json (nhớ theo chế độ + dịp, khóa v3_… ở bia.js). Ảnh gốc luôn giữ nguyên trong danh sách.
const j = $('Ảnh: chuẩn bị').first().json;
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const media = j._media || [];
const warn = [...(j._warn || [])];
let mode = j.image_mode;
if (j._edit && j._ci >= 0) {
  const r = ran('Bìa: kiểm JPEG') ? $('Bìa: kiểm JPEG').first().json : { _ok: false, _why: 'không dựng được ảnh' };
  const saved = ran('R2: lưu ảnh đã sửa') && !($('R2: lưu ảnh đã sửa').first().json || {}).error;
  if (r._ok && saved) {
    media[j._ci].edits = { ...(media[j._ci].edits || {}), [r._cacheKey]: r._key };
    if (r._plain) { mode = 'original'; if (j._ai) warn.push('Model ảnh không trang trí được (' + r._why + '): bản nháp dùng ảnh gốc có logo. Bấm lại nút ảnh để thử lại.'); }
  } else { mode = 'original'; warn.push('Không dựng được bìa (' + (r._why || 'lỗi lưu R2') + '): bản nháp đang dùng ảnh gốc.'); }
}
const row = { ...j, image_mode: mode, media_json: JSON.stringify(media), updated_ms: Date.now(), _warn: warn };
for (const k of Object.keys(row)) if (/^_(media|ci|ai|edit|keys|pair|cover|cacheKey|prompt|model|fallback|quality|editKey|plainKey)$/.test(k)) delete row[k];
// Tách sau khi sửa ảnh để chỉ chạy model ảnh một lần. Mỗi bài có id và trạng thái riêng.
const result = [{json:row}];
if (row._split) result.push({json:{...row,draft_id:row.draft_id+'V',image_mode:'none',media_json:JSON.stringify([row._split]),caption:row._videoText}});
return result;
