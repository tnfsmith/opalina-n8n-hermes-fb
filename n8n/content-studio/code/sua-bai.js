// ==== sua-bai.js: một dòng gõ cho bản nháp thuộc việc gì (dùng chung khi bấm trả lời và khi gõ thẳng). Cần gio.js, uu-dai.js, kieu.js ====
// w: bài web · s: hẹn giờ · km: giá, ưu đãi · tt: trang trí · r: sửa nội dung
const nutSua = (id, brief, now) => { if (/W$/i.test(id)) return ['w', '']; if (docNgayGio(brief, now)) return ['s', '']; if (chiUuDai(brief, true)) return ['km', '']; const k = timKieu(brief); return k?.chi ? ['tt', k.ma] : ['r', 'auto']; };
// Đã bấm sẵn một mức giảm khi bài chưa có giá: chỉ gõ "3tr" là đủ.
const themPct = (brief, pct) => { const d = pct && docDongGia(brief); return d && d.thu && !d.pct && !d.goc && !d.bot && !d.huy ? pct + '% ' + brief : brief; };
// ==== hết sua-bai.js ====
