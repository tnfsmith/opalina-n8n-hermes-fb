// Ghi kết quả sửa ảnh vào media_json (cache theo chế độ: light, event_<dịp>).
const j = $('Ảnh: chuẩn bị').first().json;
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const media = j._media || [];
const warn = [...(j._warn || [])];
if (ran('Ảnh: lấy kết quả') || ran('Bìa: kiểm JPEG')) {
  const r = $(j._pair?'Bìa: kiểm JPEG':'Ảnh: lấy kết quả').first().json;
  const saved = ran('R2: lưu ảnh đã sửa') && !($('R2: lưu ảnh đã sửa').first().json || {}).error;
  if (r._ok && saved && j._ci >= 0) { media[j._ci].edits = { ...(media[j._ci].edits || {}), [j._cacheKey]: r._key }; }
  else { warn.push('Không sửa được ảnh (' + (r._why || 'lỗi lưu R2') + '): bản nháp dùng ảnh gốc.'); }
}
const row = { ...j, image_mode:j._edit && !media[j._ci]?.edits?.[j._cacheKey] ? 'original' : j.image_mode, media_json: JSON.stringify(media), updated_ms: Date.now(), _warn: warn };
for (const k of Object.keys(row)) if (/^_(media|ci|edit|keys|pair|cover|prompt|model|fallback|quality|editKey)$/.test(k)) delete row[k];
// Tách sau khi sửa ảnh để chỉ chạy model ảnh một lần. Mỗi bài có id và trạng thái riêng.
const result = [{json:row}];
if (row._split) result.push({json:{...row,draft_id:row.draft_id+'V',image_mode:'none',media_json:JSON.stringify([row._split]),caption:row._videoText}});
return result;
