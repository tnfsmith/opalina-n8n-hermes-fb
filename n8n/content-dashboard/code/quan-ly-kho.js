// Danh sách rà kho cho màn Dọn dẹp. CHỈ BÁO CÁO: workflow này không có node xóa nào. Phân loại bằng đúng hàm raKho của bot (don.js), trang web không tự xét.
const luc = Date.now(), giu = $('Cấu hình').first().json.giuNgay, list = $input.all().map(i => i.json), hong = list.find(f => f.error), TOI_DA = 600;
const o = hong ? { loi: 'Không đọc được danh sách file trên R2 (' + String(hong.error.message || hong.error).slice(0, 150) + ')' }
  : raKho({ posts: $('Dọn: đọc bài').all().map(i => i.json), inbox: $('Dọn: đọc tư liệu').all().map(i => i.json), files: list.filter(f => f.Key), now: luc, giu });
if (o.loi) return [{ json: { ok: true, luc, giuNgay: giu, dung: o.loi } }];
const { tong, giu: dang, trung, thieu, quen, baiHet, tinHet, soBai, soTin, baiDung, het } = o, ds = o.ds.sort((a, b) => a.den - b.den);
const nhom = Object.entries(NHOM).map(([ma, ten]) => ({ ma, ten, han: hanCua(ma, giu), het: o.het.nhom[ma]?.n || 0, hetB: o.het.nhom[ma]?.b || 0, cho: o.nhom[ma]?.n || 0, choB: o.nhom[ma]?.b || 0 })).filter(g => g.het || g.cho);
return [{ json: { ok: true, luc, giuNgay: giu, tong, dang, het: { n: het.n, b: het.b }, trung, thieu, quen, baiHet, tinHet, soBai, soTin, baiDung, nhom, soDs: ds.length, ds: ds.slice(0, TOI_DA).map(f => ({ ...f, bai: f.bai.slice(0, 6), nBai: f.bai.length })) } }];
