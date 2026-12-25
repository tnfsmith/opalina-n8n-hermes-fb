// Sửa lời một bài đã đăng (viec "loi"): chỉ chạy khi bot hoặc content.opalina.vn gọi đích danh một bài kèm lời mới, sau khi anh đã bấm xác nhận.
const cfg = $('Cấu hình').first().json; if (cfg.route !== 'loi') return [];
const g = cfg.goi, chu = sachLoi(g.chu), hong = loi => [{ json: { viec: 'loi', loi, doc: false } }];
const r = $input.all().map(i => i.json).find(x => x.draft_id === g.bai && x.chat_id !== 'test' && (x.chat_id === g.chat_id || g.web === '1' && !g.chat_id)), M = docJson(r?.meta_json, null), fb = r?.permalink || (r?.fb_post_id ? 'https://www.facebook.com/' + r.fb_post_id : '');
if (!r) return hong('không tìm thấy bài này');
if (r.status !== 'posted' || !/^\d{6,25}(_\d{6,25})?$/.test(r.fb_post_id || '')) return hong('bài này chưa có trên Page');
if (!chu || chu.length > 2200) return hong(chu ? 'lời mới dài quá 2200 ký tự' : 'chưa có lời mới');
if (!M?.v || !M.than || !String(r.caption || '').includes(M.than)) return [{ json: { viec: 'loi', loi: 'bài soạn từ bản bot cũ, không tách được phần lời', doc: false, fb } }];
return [{ json: { doc: true, draft_id: r.draft_id, chat_id: r.chat_id, status: r.status, rev: r.updated_ms, updated_ms: r.updated_ms, fb_id: r.fb_post_id, truong: /_/.test(r.fb_post_id) ? 'message' : 'description', fb, cu: M.than, moi: chu } }];
