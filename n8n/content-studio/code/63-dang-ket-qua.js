// Kết quả đăng → cập nhật content_posts, thêm vào fb_watch_posts (để luồng CSKH quét comment), báo Telegram.
const cfg = $('Cấu hình').first().json;
const row = $('Đăng: chọn bài').first().json;
const ran = n => { try { return $(n).isExecuted; } catch (e) { return false; } };
let id = '', err = '';
if (ran('FB: đăng video')) { const r = $('FB: đăng video').first().json || {}; id = r.id || ''; err = r.error ? (r.error.message || JSON.stringify(r.error)) : ''; }
else if (ran('FB: đăng bài')) { const r = $('FB: đăng bài').first().json || {}; id = r.id || r.post_id || ''; err = r.error ? (r.error.message || JSON.stringify(r.error)) : ''; }
else if (ran('FB: gom ảnh') && !$('FB: gom ảnh').first().json._ok) err = 'Tải ảnh lên Facebook lỗi: ' + $('FB: gom ảnh').first().json._errors.join('; ');
else if (cfg.dryRunPost) { id = 'DRYRUN-' + row.draft_id; }
if (!id && !err) err = 'Facebook không trả id bài.';
const ok = !!id && !err;
const permalink = ok && !id.startsWith('DRYRUN') ? 'https://www.facebook.com/' + id : '';
// Bài do lịch đăng lại tạo ra: báo gọn lượt thứ mấy, bài kế tiếp là gì, và không nhắc các phần còn lại của bộ ảnh.
// Bản nháp viết cho dịp mới, tới lượt trong lịch, thì lên Page lần đầu: cũng báo gọn như vậy.
const laLai = /^D\d{10}x/.test(row.draft_id), X = (() => { try { const x = JSON.parse(row.meta_json).xoay; return laLai || row.status === 'scheduled' && Number(x?.luot) === Number(row.schedule_ms) ? x : null; } catch (e) { return null; } })();
const gioX = ms => { const d = new Date(ms + 7 * 3600e3), p = v => String(v).padStart(2, '0'); return p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' ' + p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1); };
return [{ json: { xoay: !!X,
  draft_id: row.draft_id, chat_id: row.chat_id, status: ok ? 'posted' : 'failed', fb_post_id: id, permalink,
  error: String(err).slice(0, 500), attempts: Number(row.attempts || 0), updated_ms: Date.now(),
  watch: ok && !cfg.dryRunPost, page_id: cfg.pageId, post_id: id, source: 'content', note: 'Content Studio ' + row.draft_id,
  last_activity: new Date().toISOString(), active: true,
  reply: ok && X ? (laLai ? '🔁 Đã đăng lại, lượt ' : '🆕 Đã đăng bài mới, lượt ') + X.lan + ' của lịch “' + X.ten + '”' + (permalink ? '\n' + permalink : ' (chạy thử, không đăng thật)') + (X.nhac || []).map(n => '\n⚠️ ' + n).join('') + (X.sau ? '\nLượt tới: ' + gioX(X.sau) + (X.sauTen ? ' · ' + X.sauTen : '') : '\nĐây là lượt cuối của lịch.') + '\nĐổi hoặc tạm dừng: /xoay'
            : ok ? '✅ Đã đăng ' + row.draft_id + (permalink ? '\n' + permalink : ' (chạy thử, không đăng thật)') + '\nComment dưới bài sẽ được luồng CSKH tự trả lời.\n📂 Bản này đã nằm trong kho. Muốn đăng lại với bìa, giá hay lời văn khác: /kho rồi bấm ♻️ Dùng lại.'
            : '❌ Đăng ' + row.draft_id + ' lỗi: ' + String(err).slice(0, 300) + '\nKiểm tra Page trước khi bấm Thử lại (tránh đăng trùng).',
} }];
