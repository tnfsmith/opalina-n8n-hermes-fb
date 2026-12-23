// 💡 Tự gợi ý lịch đăng lại theo dịp. Chạy khi vừa có bài mới lên Page, và mỗi sáng một lần để bắt dịp vừa tới. KHÔNG tự bật lịch nào: chỉ tạo bản nháp và hỏi.
// Dịp chưa có lịch: gom bài mang thẻ của dịp thành lịch nháp (từ 2 mẫu khác nhau), có bài mới thì thêm vào nháp. Đã có lịch: hỏi có thêm bài mới không. Anh đã bỏ lịch của dịp thì thôi.
if ($('Gợi ý: đọc lịch').all().some(i => i.json.error && !i.json.ma)) return []; // không đọc được bảng lịch thì thôi, không đoán là chưa có lịch
const now = Date.now(), rows = $('Gợi ý: đọc lịch').all().map(i => i.json).filter(r => r.ma && r.chat_id !== 'test').map(docLich).filter(x => !x.hong), posts = $input.all().map(i => i.json).filter(r => r.draft_id && r.chat_id && r.chat_id !== 'test'), viec = [];
for (const chat of new Set(posts.map(r => String(r.chat_id)))) {
  const map = dsDaDang(posts.filter(r => String(r.chat_id) === chat)), cua = rows.filter(x => x.chat === chat), ten = id => baiLoai(map.get(id)) + ' “' + catChu(map.get(id)?.ten || id, 50) + '”', lk = ids => ids.slice(0, 5).map(id => '• ' + loaiDau(map.get(id)) + catChu(map.get(id)?.ten || id, 60)).join('\n') + (ids.length > 5 ? '\n… và ' + (ids.length - 5) + ' bài nữa' : '');
  const them = (x, moi, reply, nut) => viec.push({ chat_id: chat, moi, rev: x.rev, ghi: dongLich(x, now), tin: { reply, ...(nut ? { ban_phim: banPhim(nut.map(([chu, v]) => [[chu, 'xv|' + x.ma + '|' + v]])) } : {}) } });
  const sapToi = (x, sap) => 'Mỗi ngày ' + x.gio.length + ' lần: ' + x.gio.join(', ') + ', ' + chuKeo(x) + ' (' + sap.filter(s => s.id).length + ' lượt), ' + CACH_XOAY[kieuXoay(x.xep)].toLowerCase() + '.';
  for (const d of dipDangCo(map, now)) {
    const lich = cua.filter(x => theLich(x) === d.the), xong = lich.filter(x => x.tt === 'xong').sort((a, b) => b.rev - a.rev)[0], nhap = lich.find(x => x.tt === 'nhap' && !nhapThua(x, lich)), chay = lich.find(x => ['chay', 'dung'].includes(x.tt)) || !nhap && xong, dau = d.ten + ' · ' + d.the;
    if (chay) {
      const ids = baiCho(chay, map, now).filter(id => !chay.dx.bao.includes(id)); if (!ids.length) continue; const dx = { ...chay.dx, bao: [...chay.dx.bao, ...ids] };
      // Bài cuối của dịp: vẫn vào nhóm và vào lịch cho đủ, chỉ là không còn lượt nào để đăng lại. Lịch xong sớm mà dịp còn thì chỉ đường mở lịch.
      const conDip = cacLuot(chay.gio, now, d.den, 1).length > 0; if (chay.tt === 'xong' || !conLuot(chay, now)) them({ ...chay, ...themVao(chay, ids, map), dx }, false, '🗂 Đã thêm vào nhóm ' + d.the + ' cho đủ:\n' + lk(ids) + (conDip ? '\nLịch “' + chay.ten + '” đã hết lượt nên bài này chưa được đăng lại. Dịp vẫn còn: muốn đăng tiếp thì mở lịch, đổi thời gian rồi chạy lại.' : '\nKhông đăng lại nữa, vì dịp không còn lượt đăng nào.'), conDip ? [['📋 Mở lịch', 'v']] : null);
      else them({ ...chay, dx }, false, '💡 ' + dau + '\nCó ' + (ids.length > 1 ? ids.length + ' bài mới' : 'bài mới') + ' chưa nằm trong lịch đăng lại “' + chay.ten + '”:\n' + lk(ids) + '\nThêm vào lịch không?', [['➕ Thêm vào lịch', ids.length > 1 ? 't:*' : 't:' + ids[0]], ['Không thêm', ids.length > 1 ? 'k:*' : 'k:' + ids[0]], ['📋 Mở lịch', 'v']]);
    } else if (nhap) {
      const ids = baiCho(nhap, map, now); if (!ids.length) continue; const x = xepLai({ ...nhap, ...themVao(nhap, ids, map) }, map, now), r = chayTiep(x, map, now); if (r.loi) { them(x, false, ''); continue; }
      them({ ...x, cho: now }, false, '💡 ' + dau + '\nĐã thêm ' + (ids.length > 1 ? ids.length + ' bài mới' : ten(ids[0])) + ' vào lịch nháp, giờ có ' + x.bai.length + ' bài. ' + sapToi(x, r.sap) + '\nLịch chưa bật nên chưa bài nào tự đăng lại.', [['▶️ BẬT LỊCH', 'bat'], ['📝 Xem và sửa', 'v']]);
    } else if (!lich.length && d.so >= 2) {
      const mau = cua.filter(x => ['chay', 'dung', 'xong'].includes(x.tt)).sort((a, b) => b.rev - a.rev)[0], x = xepLai(lichTrong(chat, now, { ma: maLich(now + viec.length), theme: d.theme, bai: baiMacDinh(map, d.theme, now), nguoi: 'Gợi ý', ...(mau ? { gio: mau.gio, xep: mau.xep === 'tay' ? 'ac' : mau.xep } : {}) }), map, now), r = batLich(x, map, now); if (r.loi) continue;
      them(x, true, '💡 GỢI Ý LỊCH ĐĂNG LẠI · ' + dau + '\nĐã gom ' + x.bai.length + ' bài đã đăng của dịp này (' + demLoai(x.bai, map) + ') thành lịch nháp:\n' + lk(x.bai) + '\n\n' + sapToi(x, r.sap) + '\nLịch chưa bật nên chưa bài nào tự đăng lại. Bài mới của dịp sẽ tự vào lịch nháp. Muốn đổi giờ thì gõ, ví dụ: ngày 3 lần 8h 12h 20h', [['▶️ BẬT LỊCH', 'bat'], ['📝 Xem và sửa', 'v'], ['🗑 Bỏ gợi ý này', 'het']]);
    }
  }
}
return viec.map(json => ({ json }));
