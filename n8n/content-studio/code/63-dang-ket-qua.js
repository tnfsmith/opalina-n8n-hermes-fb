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
return [{ json: {
  draft_id: row.draft_id, chat_id: row.chat_id, status: ok ? 'posted' : 'failed', fb_post_id: id, permalink,
  error: String(err).slice(0, 500), attempts: Number(row.attempts || 0), updated_ms: Date.now(),
  watch: ok && !cfg.dryRunPost, page_id: cfg.pageId, post_id: id, source: 'content', note: 'Content Studio ' + row.draft_id,
  last_activity: new Date().toISOString(), active: true,
  reply: ok ? '✅ Đã đăng ' + row.draft_id + (permalink ? '\n' + permalink : ' (chạy thử, không đăng thật)') + '\nComment dưới bài sẽ được luồng CSKH tự trả lời.\n📂 Bản này đã nằm trong kho. Muốn đăng lại với bìa, giá hay lời văn khác: /kho rồi bấm ♻️ Dùng lại.'
            : '❌ Đăng ' + row.draft_id + ' lỗi: ' + String(err).slice(0, 300) + '\nKiểm tra Page trước khi bấm Thử lại (tránh đăng trùng).',
} }];
