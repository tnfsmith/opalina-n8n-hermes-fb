// Lời AI viết có câu nào gọi sai dáng chủ shop đặt không (tiêu đề ghi Hoa mà câu tả gọi cành lá). Có thì nhờ viết lại đúng những câu đó, một lần.
const res = $input.first().json || {}, f = $('Web: chuẩn bị').first().json._facts;
let ai = null; try { ai = JSON.parse(String(res.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/)[0]); } catch (e) {}
const sai = ai ? wSoatDang(ai, f, WEB).slice(0, 12) : [], ten = f.tieu_de || [WEB.loai[f.loai].ten, f.kieu_tay].filter(Boolean).join(' '), cam = [...new Set([...sai.map(x => x.sai), f.kieu_cu?.toLowerCase()].filter(Boolean))];
const messages = [{ role: 'system', content: 'Bạn sửa câu trong bài bán trang sức Opalina. Chỉ trả một JSON có đúng các khóa được đưa, mỗi khóa là câu đã sửa. Giữ độ dài, giọng văn và các dữ kiện khác; không thêm số đo, giá, loại đá, lời hứa.' },
  { role: 'user', content: 'Tên sản phẩm chủ shop đã chốt: “' + ten + '”.' + (f.kieu_tay ? ' Dáng: ' + f.kieu_tay + '.' : '') + ' Các câu dưới đây gọi sai dáng. Viết lại từng câu cho khớp tên sản phẩm, không dùng các từ: ' + cam.map(x => '“' + x + '”').join(', ') + ' hay từ cùng nghĩa.\n' + JSON.stringify(Object.fromEntries(sai.map((x, i) => ['c' + (i + 1), x.chu]))) }];
return [{ json: { ...res, _sai: sai, _sua: sai.length > 0, messages } }];
