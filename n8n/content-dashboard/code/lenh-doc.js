// Soát hình thức yêu cầu trước khi đọc bảng. Khóa trong header chỉ nằm ở node cổng, không đi tiếp sang bot.
const b = $input.first().json.body || {}, chu = v => typeof v === 'string' ? v : '', loi = l => [{ json: { viec: '', id: '-', loi: l } }];
const MA = /^D[A-Za-z0-9]{2,40}$/, id = chu(b.id);
if (b.viec === 'hoi') return id && !MA.test(id) ? loi('khong_thay') : [{ json: { viec: 'hoi', id: id || '-' } }];
if (b.viec !== 'lenh') return loi('viec_la');
const L = Object.hasOwn(LENH, chu(b.act)) ? LENH[b.act] : null, arg = chu(b.arg), noi = chu(b.chu).trim();
if (!L || !(L.arg ? new RegExp(L.arg).test(arg) : arg === '') || noi.length > (L.chu || 0)) return loi('lenh_la');
if (!MA.test(id)) return loi('khong_thay');
if (!/^[0-9a-f-]{36}$/.test(chu(b.ma)) || !Number.isSafeInteger(b.rev)) return loi('lenh_la');
return [{ json: { viec: 'lenh', ma: b.ma, act: b.act, id, arg, chu: noi, rev: b.rev, ten: chu(b.ten).slice(0, 40), email: chu(b.email).slice(0, 120) } }];
