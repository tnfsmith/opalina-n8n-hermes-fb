// Ghi kết quả sửa ảnh vào media_json (cache theo chế độ: light, event_<dịp>).
const j = $('Ảnh: chuẩn bị').first().json;
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
const media = j._media || [];
const warn = [...(j._warn || [])];
if (ran('Ảnh: lấy kết quả')) {
  const r = $('Ảnh: lấy kết quả').first().json;
  const saved = ran('R2: lưu ảnh đã sửa') && !($('R2: lưu ảnh đã sửa').first().json || {}).error;
  if (r._ok && saved && j._ci >= 0) { media[j._ci].edits = { ...(media[j._ci].edits || {}), [j._cacheKey]: r._key }; }
  else { warn.push('Không sửa được ảnh (' + (r._why || 'lỗi lưu R2') + '): bản nháp dùng ảnh gốc.'); }
}
const row = { ...j, media_json: JSON.stringify(media), updated_ms: Date.now(), _warn: warn };
for (const k of Object.keys(row)) if (/^_(media|ci|edit|cover|prompt|model|fallback|quality|editKey)$/.test(k)) delete row[k];
return [{ json: row }];
