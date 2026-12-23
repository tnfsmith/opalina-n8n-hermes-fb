// Mỗi 5 phút: có lịch đăng lại nào tới lượt không. Làn này chỉ TẠO bài hẹn trước khoảng 10 phút, việc đăng vẫn do làn đăng bài đến giờ làm như mọi bài hẹn khác;
// nên lỗi ở đây không chặn bài anh đã hẹn, và mỗi lượt chạy chỉ nhận một việc của một lịch.
const now = Date.now(), viec = [];
for (const r of $input.all().map(i => i.json).filter(r => r.ma && r.trang_thai === 'chay')) {
  const x = docLich(r); if (x.hong) continue;
  const luot = cacLuot(x.gio, x.luot, Math.min(now + XV.truoc, x.den)).at(-1), cuoi = x.log.at(-1), cho = cuoi?.k === 'hen' && !cuoi.xet;
  if (luot) viec.push({ k: 'luot', t: luot, r }); // máy tắt lâu có nhiều lượt lỡ thì chỉ xét lượt gần nhất, không đăng dồn
  else if (cho && cuoi.t + XV.tre < now) viec.push({ k: 'ra', t: cuoi.t, r });
  else if (!cho && now > x.den) viec.push({ k: 'xong', t: now, r });
}
viec.sort((a, b) => (b.k === 'luot') - (a.k === 'luot') || a.t - b.t);
return viec.slice(0, 1).map(v => ({ json: { ...v.r, _viec: v.k, _luot: v.t } }));
