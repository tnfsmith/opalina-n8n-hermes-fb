// ==== luat-chu.js: câu chữ không được có trong bài (dùng chung cho bài AI viết và lời sửa tay trên web) ====
const chuCam = ud => [/chữa (khỏi|bệnh|lành)/i, /trị (bệnh|dứt)/i, /cam kết (100|tuyệt đối)/i, /rẻ nhất/i, /số\s?1\b/i, /tốt nhất (thị trường|việt nam)/i, /đảm bảo (giàu|phát tài|may mắn)/i, /\b(stk|số tài khoản|tài khoản ngân hàng|vietcombank|techcombank|mbbank)\b/i, /(?<![\d.,])\d{1,2}\s*%/, ...(ud?.tiet_kiem > 0 || ud?.ma && ud.ma !== 'hot' ? [] : [/giảm giá|khuyến mãi|flash sale|đang sale/i])];
const chuTien = () => /(?:giá\s*(?:từ\s*)?[:：]?\s*)?(?:\d{1,3}(?:[., ]\d{3}){1,3}(?:\s*(?:đồng|vnđ|vnd|đ|₫))?|\d+(?:[.,]\d+)?\s*(?:triệu|tr\d{0,3}|k|đồng|vnđ|vnd|đ|₫)(?![\p{L}\d])|\d{6,})/giu;
// Lời do người sửa: không tự cắt, chỉ chỉ ra câu nào cần xem lại trước khi đăng.
const soiChu = (than, ud) => String(than || '').split('\n').flatMap(l => { const c = l.trim().slice(0, 80); return !c ? [] : chuCam(ud).some(r => r.test(l)) ? ['Xem lại câu “' + c + '”: có cách nói hoặc con số mà bài Opalina không dùng.'] : chuTien().test(l) ? ['Câu “' + c + '” ghi giá bằng tay, đổi giá sau này câu đó không tự đổi.'] : []; }).slice(0, 4);
// ==== hết luat-chu.js ====
