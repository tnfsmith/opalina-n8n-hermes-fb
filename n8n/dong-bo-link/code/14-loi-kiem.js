// Đọc lại bài trên Page: thấy lời mới mới tính là xong. "cho" = Facebook đã nhận lệnh nhưng chưa hiện chữ mới.
const b = $('Lời: so với Page').first().json, p = $('Lời: FB sửa').first()?.json || {}, j = $input.first()?.json || {};
if (p.error || !(p.success || p.id)) return [{ json: { ...b, viec: 'loi', loi: 'Facebook: ' + String(p.error?.message || p.error || 'không nhận lệnh sửa').slice(0, 200) } }];
return [{ json: { ...b, viec: timLoi(String(j[b.truong] ?? '').normalize('NFC'), b.moi).length ? 'xong' : 'cho' } }];
