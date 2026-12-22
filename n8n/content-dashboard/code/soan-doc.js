// Soát hình thức yêu cầu của màn Soạn bài mới trước khi đọc bảng. Khóa trong header chỉ nằm ở node cổng, không đi tiếp.
// Vào: { viec: 'hoi' } = các bộ đang chờ và lệnh gần đây; { viec: 'tim', ma_file: [md5…] } = tệp nào đã có trên kho;
//      { viec: 'soan', ma, act, arg, chat, bo, tep: [{key, ma_file, bytes}], mo_ta, gia, dip, ten, email } = bộ mới (có tep) hoặc bộ đang chờ (có bo).
const b = $input.first().json.body || {}, chu = v => typeof v === 'string' ? v.trim() : '', ra = o => [{ json: o }], loi = l => ra({ viec: '', loi: l });
const LAN = /^[0-9a-f]{32}$/;
if (b.viec === 'hoi') return ra({ viec: 'hoi' });
if (b.viec === 'tim') return Array.isArray(b.ma_file) && b.ma_file.length && b.ma_file.length <= 20 && b.ma_file.every(m => LAN.test(chu(m))) ? ra({ viec: 'tim', ma_file: b.ma_file }) : loi('lenh_la');
if (b.viec !== 'soan') return loi('viec_la');
const L = Object.hasOwn(SOAN.lenh, chu(b.act)) ? SOAN.lenh[b.act] : null, arg = chu(b.arg), mo_ta = chu(b.mo_ta), gia = chu(b.gia), dip = chu(b.dip), bo = chu(b.bo), tep = Array.isArray(b.tep) ? b.tep : [];
if (!L || !(L.arg ? new RegExp(L.arg).test(arg) : arg === '') || mo_ta.length > SOAN.mo_ta || gia.length > SOAN.gia || dip && !DIP.includes(dip)) return loi('lenh_la');
if (!/^[0-9a-f-]{36}$/.test(chu(b.ma)) || !/^-?\d{1,20}$/.test(chu(b.chat)) || !!bo === !!tep.length || bo && !/^\d{1,15}$/.test(bo) || b.act === 'x0' && !bo) return loi('lenh_la');
const ds = tep.map(t => { const key = chu(t?.key), duoi = /^inbox\/\d{4}\/\d\d\/[A-Za-z0-9_-]{1,80}\.([a-z0-9]{3,4})$/.exec(key)?.[1], T = Object.hasOwn(SOAN.loai, duoi || '-') ? SOAN.loai[duoi] : null; return T && { key, kind: T.kind, mime: T.mime, bytes: Number(t.bytes) || 0, ma_file: LAN.test(chu(t.ma_file)) ? t.ma_file : '' }; });
if (ds.some(t => !t) || new Set(ds.map(t => t.key)).size !== ds.length) return loi('tep_la');
return ra({ viec: 'soan', ma: b.ma, act: b.act, arg, chat: chu(b.chat), bo, tep: ds, mo_ta, gia, dip, ten: chu(b.ten).slice(0, 40), email: chu(b.email).slice(0, 120) });
