// So với chữ đang hiện trên Page. Lời trên Page khác bản bot giữ (đã sửa tay trên Facebook) thì không đè lên.
const b = $('Lời: tìm bài').first().json, j = $input.first()?.json || {}, e = j.error;
if (e) return [{ json: { ...b, viec: Number(e.code) !== 190 && /does not exist/i.test(String(e.message || e)) ? 'mat' : 'loi', loi: 'Facebook: ' + String(e.message || e).slice(0, 200) } }];
const k = thayLoi(j[b.truong], b.cu, b.moi); return [{ json: { ...b, viec: k.kq, chu: k.chu, loi: '' } }];
