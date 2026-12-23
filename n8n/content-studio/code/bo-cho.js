// ==== bo-cho.js: các bộ ảnh đang chờ trong chat, đọc số bộ trong câu gõ, dựng menu chọn mẫu (dùng chung). Cần inbox.js, uu-dai.js, bai.js, gio.js ====
// Một bộ = mọi ảnh, clip cùng media_group chưa soạn. tt: 'cho' soạn được · 'tai' đang tải, menu sẽ tự tới · 'loi' thiếu tệp, chưa soạn được.
// Bộ thiếu tệp không được tính là "đang chờ mô tả": trước đây nó làm bot hỏi "có nhiều bộ" và nuốt mất chữ gõ mà không trả lời (22–23/12/2026).
const PHUT = 60e3;
function dsBo(all, now) {
  const an = anTrenTele(all), nhom = new Map();
  for (const r of all) if (isFile(r) && !an(r) && (free(r) || ['uploading', 'upload_error', 'error_menu'].includes(r.used_by))) { const k = r.media_group || ''; nhom.set(k, [...(nhom.get(k) || []), r]); }
  return [...nhom.values()].map(rows => {
    rows.sort((a, b) => a.id - b.id);
    const luc = Math.max(...rows.map(r => Number(r.created_ms) || 0)), ids = rows.map(r => String(r.id));
    const dangTai = r => r.used_by === 'uploading' && now - (Number(r.created_ms) || 0) < 10 * PHUT;
    // Dòng error_menu là dòng đầu của bộ lỗi: tệp của chính nó có trên kho hay không thì xem ma_file.
    const hong = rows.filter(r => r.used_by === 'upload_error' || r.used_by === 'uploading' && !dangTai(r) || r.used_by === 'error_menu' && !r.ma_file), du = rows.filter(r => !hong.includes(r) && !dangTai(r));
    const neo = rows.find(r => r.used_by === 'menu') || du[0] || rows[0], nhomChu = new Set(ids.map(i => 'brief:' + i));
    const chu = [...rows.filter(r => r.text), ...all.filter(r => !isFile(r) && r.kind !== 'theme' && free(r) && r.text && (nhomChu.has(r.media_group) || laWeb(neo) && r.media_group === neo.media_group))].map(r => String(r.text));
    const tt = rows.some(dangTai) || !hong.length && !rows.some(r => r.used_by === 'menu') && now - luc < PHUT / 2 ? 'tai' : hong.length ? 'loi' : 'cho';
    const dem = k => new Set(du.filter(r => r.kind === k).map(r => r.r2_key || r.id)).size;
    return { neo: String(neo.id), ids, rows, hong, du, tt, luc, web: laWeb(neo), anh: dem('photo'), clip: dem('video'), chu, coMoTa: chu.some(hasBrief) };
  }).sort((a, b) => b.luc - a.luc);
}
const timBo = (ds, so) => so ? ds.find(b => b.ids.includes(String(so))) : undefined;
const demBo = b => [b.anh && b.anh + ' ảnh', b.clip && b.clip + ' clip'].filter(Boolean).join(', ') || 'chưa có tệp nào';
const catChu = (s, n) => { const c = [...String(s || '').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim()]; return c.length > n ? c.slice(0, n - 1).join('').trim() + '…' : c.join(''); };
const tenBo = b => catChu(b.chu.find(hasBrief) || '', 34);

// Dòng đầu do Telegram Desktop tự thêm khi chép tin: "[22-Dec-26 20:37] Le Quoc Thai: [ 5 media ]". Không phải mô tả.
const boDauChep = t => String(t || '').replace(/^[ \t]*\[\d{1,2}[-./][\p{L}\d]{1,9}[-./]\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?\]\s*[^:\n]{1,60}:[ \t]*(?:\[[^\]\n]{1,30}\])?[ \t]*\n*/gimu, '').trim();

// Số bộ trong câu gõ. "Bộ #49: …", "bộ 49 …", "#49 …", "mô tả bộ số 49 - …", "… cho bộ #49". lenh = đứng sau /mota, /sua, /xem, /bo: số trần cũng là số bộ.
// chac = chắc chắn đang nói số bộ (có dấu #, có lệnh, hoặc cả tin chỉ có vậy). Không chắc ("bộ 3 món", "nhẫn cho bộ 2") thì nơi gọi chỉ nhận khi đúng là số của một bộ đang chờ.
function docSoBo(text, lenh = false) {
  const t = String(text || '').normalize('NFC').trim();
  const dau = t.match(/^(?:(?:mô tả|mo ta|thông tin|nội dung|ghi chú|đây là|cho|của|là)\s+){0,3}(?:(bộ|bo|mẫu|mau|album|bài|bai)\s*(?:ảnh\s*)?(?:số\s*|so\s+)?)?([#＃№]\s*)?(\d{1,9})(?![\p{L}\d%]|[.,]\d)\s*[:：.,;·|)\]\-–—]*\s*([\s\S]*)$/iu);
  if (dau) {
    const con = dau[4].trim();
    if (!dau[2] && /^(?:li|ly|mm|cm|ct|carat|viên|hạt|cái|chiếc|món|đôi|sợi|tr|triệu|k|%|giờ|h)(?![\p{L}])/iu.test(con)) return null; // "bộ 3 món", "/mota 8 li ngọc trai"
    if (dau[2] || lenh || dau[1] && !con) return { so: dau[3], con, chac: true };
    if (dau[1] || !con) return { so: dau[3], con, chac: false };
  }
  const giua = t.match(/(?:^|[\s(,;.:–-])(?:(?:cho|vào|của|là)\s+)?(?:(?:bộ|bo|mẫu|album|bài)\s*(?:số\s*)?)?[#＃№]\s*(\d{1,9})(?![\p{L}\d])/iu) || t.match(/(?:^|\s)(?:cho|vào|của)\s+bộ\s*(?:số\s*)?(\d{1,9})(?![\p{L}\d%]|[.,]\d)/iu);
  if (!giua) return null;
  return { so: giua[1], con: (t.slice(0, giua.index) + ' ' + t.slice(giua.index + giua[0].length)).replace(/[ \t]+/g, ' ').replace(/^[\s:,.;–-]+|[\s:,;–-]+$/g, '').trim(), chac: false };
}
// Câu có nội dung để ghi cho mẫu, khác với "ok", "cảm ơn em", biểu tượng cảm xúc.
const coNghia = t => hasBrief(t) || !!docDongGia(t) || String(t || '').toLowerCase().normalize('NFC').replace(/https?:\/\/\S+/g, 'link sản phẩm').replace(/(?<![\p{L}])(?:ok|oke|okay|cảm ơn|cám ơn|thanks?|dạ|vâng|ừ|uh|hi|hello|alo|chào|bot|rồi|được|thế|gì|sao|vậy|thử|lại|lỗi|đi|em|anh|chị|mình|nhé|nha|ạ|à|này|không|ko|có|xong|chưa|hả|hử|đâu|soạn|viết|gửi|đăng|làm|bài|bộ|mẫu|ảnh|luôn|ngay)(?![\p{L}])/gu, '').replace(/[^\p{L}\d]/gu, '').length >= 4;

const nutBam = (chu, du_lieu) => ({ text: chu, additionalFields: { callback_data: du_lieu } });
const banPhim = hang => ({ rows: hang.map(h => ({ row: { buttons: h.map(x => nutBam(...x)) } })) });
const nhanBo = b => (b.tt === 'loi' ? '⚠️' : b.tt === 'tai' ? '⏳' : '🖼') + ' Bộ #' + b.neo + ' · ' + (tenBo(b) || demBo(b)) + (b.tt === 'loi' ? ' · thiếu ' + b.hong.length + ' tệp' : b.coMoTa ? '' : ' · chưa có mô tả');
const TT_WEB = { web_need: 'thiếu thông tin', web_review: 'chờ đăng', web_draft: 'nháp WordPress', web_failed: 'đăng lỗi' };
const tenBai = r => { const w = /^web_/.test(r.status), sp = rdJson(r.product_json, null), chu = String(r.notes || '').split('\n').map(s => s.trim()); return catChu(w && sp?.name || !w && sp?.[0]?.name || chu.find(hasBrief) || chu.find(Boolean) || 'Mẫu chưa đặt tên', 32); };
// Menu các mẫu đang chờ. tin = số tin Telegram của dòng vừa gõ (đã lưu với used_by "chon"): bấm mẫu nào thì dòng đó vào mẫu ấy, không phải gõ lại.
// chi: 'bo' chỉ hiện bộ ảnh · 'web' chọn mẫu để soạn bài website. Nhiều hơn MAX_NUT mẫu thì có nút lật trang, không mẫu nào bị giấu.
const MAX_NUT = 8; // khớp với số node "TG: chọn mẫu 1…8": n8n không nhận bàn phím có số nút thay đổi nên mỗi số nút là một node
function menuCho({ ds, bai, dau = '', tin = '', chu = '', chi = '', trang = 0, tuLieu = false }) {
  const moi = (a, b) => b.updated_ms - a.updated_ms, boHien = chi === 'web' ? [] : ds, fb = chi === 'bo' ? [] : bai.filter(r => r.status === 'review' && !r.fb_post_id).sort(moi), web = chi ? [] : bai.filter(r => TT_WEB[r.status]).sort(moi);
  const duoi = tin ? '|' + tin : '', het = [
    ...boHien.map(b => [[nhanBo(b), 'cn|' + b.neo + duoi]]),
    ...fb.map(r => [['📝 Facebook · ' + tenBai(r), chi === 'web' ? 'w|' + r.draft_id + '|' + (docMeta(r).goc || r.draft_id) : tin ? 'cn|' + r.draft_id + duoi : 'v|' + r.draft_id]]),
    ...web.map(r => [['🌐 Website · ' + tenBai(r) + ' · ' + TT_WEB[r.status], tin ? 'cn|' + r.draft_id + duoi : 'wv|' + r.draft_id]]),
  ];
  if (tuLieu && het.length && !tin && !chi) het.push([['📦 Ảnh, clip đã lưu riêng', 'tl|ds']]);
  if (!het.length) return null;
  const moiTrang = MAX_NUT - 1, soTrang = het.length > MAX_NUT ? Math.ceil(het.length / moiTrang) : 1, tr = Math.max(0, Math.floor(Number(trang) || 0)) % soTrang;
  const hang = soTrang > 1 ? [...het.slice(tr * moiTrang, (tr + 1) * moiTrang), [[tr + 1 < soTrang ? '▶️ Xem tiếp (' + (tr + 2) + '/' + soTrang + ')' : '⏮ Về đầu danh sách', 'cn|' + (chi || 'ds') + '|' + tin + '|' + (tr + 1) % soTrang]]] : het;
  const dem = [boHien.length && boHien.length + ' bộ ảnh', fb.length && fb.length + ' bài Facebook', web.length && web.length + ' bài website'].filter(Boolean).join(', ');
  const hoi = chi === 'web' ? '🌐 Chọn mẫu để soạn bài website:' : tin ? '👇 Dòng này dành cho mẫu nào? Bấm một lần là xong, không cần gõ lại.' : '📋 Đang chờ: ' + dem + '. Bấm mẫu muốn làm tiếp:';
  return { reply: [dau, chu && '📝 “' + catChu(chu, 160) + '”', hoi].filter(Boolean).join('\n'), ban_phim: banPhim(hang) };
}
// Những gì bot đọc được từ mọi dòng của bộ, để chủ shop thấy ngay là bot hiểu đúng hay sai.
function docHieu(rows) {
  const chu = rows.filter(r => r.kind !== 'theme' && r.text).map(r => String(r.text)); if (!chu.length) return '';
  const u = docUuDai(chu), gia = giaChu(u), kem = kemChu(u);
  return ['📝 ' + catChu([...new Set(chu)].join(' · '), 220), gia && '💰 ' + hoa(gia), ...(gia ? monChu(u).map(x => '▫️ ' + x) : []), kem && '➕ ' + kem, ...u.nhac.map(x => '⚠️ ' + x)].filter(Boolean).join('\n');
}
// Menu của một bộ: đúng các nút như lúc vừa gửi ảnh, kèm phần bot đã đọc được. them = dòng chữ sắp ghi vào bộ.
function menuBo(all, b, dau = '', them = null) {
  if (b.tt === 'loi') return menuLoi(b, dau, [...b.chu.map(text => ({ text })), ...(them ? [them] : [])]);
  const kho = them ? [...all, { ...them, id: 9e15, used_by: '' }] : all, chon = selectInbox(kho, b.rows[0].chat_id, b.neo), rows = chon.length ? chon : [...b.rows, ...(them ? [them] : [])], menu = menuFor(rows, Number(b.neo));
  const hoi = menu.needsBrief ? '📌 Bộ #' + b.neo + ' (' + demBo(b) + ') còn thiếu tên mẫu hoặc chất liệu. Gõ thẳng vào chat là xong, không cần gửi lại ảnh.\nVí dụ: Lắc tay bạc S925, xà cừ đen và ngọc biển 8 li, 3tr 30%' : menu.reply;
  return { ...menu, menu: true, reply: [dau, docHieu(rows), hoi].filter(Boolean).join('\n') };
}
// Bộ thiếu tệp: cho dùng phần đã nhận hoặc bỏ riêng bộ đó, không bắt dùng /bo vì lệnh ấy bỏ luôn các bộ khác.
function menuLoi(b, dau = '', rows = b.chu.map(text => ({ text }))) {
  const co = b.anh + b.clip, hang = [...(co ? [[['✅ Dùng ' + demBo(b) + ' đã nhận', 'ck|' + b.neo]]] : []), [['🗑 Bỏ bộ #' + b.neo, 'x0|' + b.neo]]];
  return { anchor: Number(b.neo), reply: [dau, docHieu(rows), '⚠️ Bộ #' + b.neo + ' thiếu ' + b.hong.length + ' tệp do tải lỗi hoặc nặng quá 20 MB' + (co ? ', đã nhận ' + demBo(b) + '.\nBấm dùng phần đã nhận, hoặc bỏ bộ này rồi gửi lại cả bộ.' : '.\nBỏ bộ này rồi gửi lại giúp em.')].filter(Boolean).join('\n'), ban_phim: banPhim(hang) };
}
// ==== hết bo-cho.js ====
