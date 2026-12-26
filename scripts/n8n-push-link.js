// Đẩy hai workflow con của bot lên n8n.ainextbrain.com, mỗi lần một tệp: n8n/dong-bo-link/workflow.json (Đồng bộ link, sửa lời bài trên Page) và
// n8n/san-pham-web/workflow.json (Lấy sản phẩm opalina.vn). Dán vào Console của tab n8n đang đăng nhập. Chỉ lưu bản nháp, không Publish.
// 1) Chạy khối này: hiện ô chọn file. 2) Chọn một trong hai tệp trên. 3) Gọi: await dblPush()
// Tìm workflow theo tên: có rồi thì cập nhật, chưa có thì tạo mới ở trạng thái tắt.
// Credential gắn theo cái bot Content Studio đang dùng (WordPress, Telegram, R2), không đọc khóa. Kênh nhận tin (notifyChatIds), Page, bản Graph API và số ảnh tối đa chép từ node Cấu hình của bot.
(() => {
  let inp = document.getElementById('dblUpload');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.id = 'dblUpload'; inp.setAttribute('aria-label', 'Link workflow upload'); inp.style.cssText = 'position:fixed;top:100px;left:300px;z-index:999999'; document.body.appendChild(inp); }
  inp.onchange = async () => { window.__lkText = await inp.files[0].text(); console.log('Đã đọc', window.__lkText.length, 'ký tự'); };
  window.dblPush = async (botId = 'DCM19IahKqTTl0sT', projectId = 'Bhz8ZQLKTvHMuLek') => {
    const goi = async (p, o = {}) => { const r = await fetch('/rest/' + p, { credentials: 'include', headers: { 'browser-id': localStorage.getItem('n8n-browserId'), 'content-type': 'application/json' }, ...o }), j = await r.json(); if (!r.ok) throw new Error(p.split('?')[0] + ': ' + r.status + ' ' + (j.message || '')); return j.data; };
    const wf = JSON.parse(window.__lkText), bot = await goi('workflows/' + botId), cr = k => bot.nodes.find(n => n.credentials?.[k])?.credentials[k], loai = n => n.parameters.nodeCredentialType === 'wordpressApi' ? 'wordpressApi' : n.type === 'n8n-nodes-base.telegram' ? 'telegramApi' : n.type === 'n8n-nodes-base.s3' ? 's3' : '';
    const thieu = [...new Set(wf.nodes.map(loai).filter(k => k && !cr(k)))]; if (thieu.length) return { err: 'Bot Content Studio chưa gắn credential ' + thieu.join(', ') + ', chưa đẩy gì.' };
    for (const n of wf.nodes) if (loai(n)) n.credentials = { [loai(n)]: cr(loai(n)) };
    const jsBot = bot.nodes.find(n => n.name === 'Cấu hình').parameters.jsCode, cfg = wf.nodes.find(n => n.name === 'Cấu hình').parameters, lay = re => jsBot.match(re)?.[0], kenh = lay(/notifyChatIds:\s*\[[^\]]*\]/);
    if (kenh) cfg.jsCode = cfg.jsCode.replace(/notifyChatIds:\s*\[[^\]]*\]/, () => kenh);
    for (const re of [/pageId:\s*'[^']*'/, /graphVersion:\s*'[^']*'/, /maxPhotos:\s*\d+/]) if (lay(re)) cfg.jsCode = cfg.jsCode.replace(re, () => lay(re)); // cùng Page, cùng bản Graph API, cùng số ảnh với bot
    // Bảng content_quet giữ kết quả lần quét gần nhất của workflow lấy sản phẩm. Chưa có thì tạo, có rồi thì dùng, không đụng dữ liệu.
    const canBang = wf.nodes.filter(n => n.parameters.dataTableId?.value === '__BANG_CONTENT_QUET__'); let bangQuet;
    if (canBang.length) {
      const D = 'projects/' + projectId + '/data-tables', tim = async () => { const d = await goi(D + '?take=250&filter=' + encodeURIComponent(JSON.stringify({ name: 'content_quet' }))); return (d?.data || d || []).find(t => t.name === 'content_quet')?.id; };
      bangQuet = await tim(); if (!bangQuet) { await goi(D, { method: 'POST', body: JSON.stringify({ name: 'content_quet', columns: [...['khoa', 'loai', 'chu', 'link'].map(name => ({ name, type: 'string' })), ...['luc', 'updated_ms'].map(name => ({ name, type: 'number' }))] }) }); bangQuet = await tim(); }
      if (!bangQuet) return { err: 'Chưa tạo được bảng content_quet, chưa đẩy gì.' }; for (const n of canBang) n.parameters.dataTableId.value = bangQuet;
    }
    const co = (await goi('workflows?filter=' + encodeURIComponent(JSON.stringify({ name: wf.name })))).filter(w => w.name === wf.name && !w.isArchived);
    if (co.length > 1) return { err: 'Có ' + co.length + ' workflow cùng tên, xóa bớt rồi chạy lại.' };
    const than = { name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings };
    const j = co.length ? await goi('workflows/' + co[0].id, { method: 'PATCH', body: JSON.stringify({ ...than, versionId: (await goi('workflows/' + co[0].id)).versionId }) }) : await goi('workflows', { method: 'POST', body: JSON.stringify({ ...than, projectId }) });
    return { id: j.id, versionId: j.versionId, viec: co.length ? 'đã cập nhật bản nháp' : 'đã tạo, đang tắt', coKenhBao: !!kenh && !/\[\s*\]/.test(kenh), nodes: wf.nodes.length, ...(bangQuet ? { bangQuet } : {}), credential: [...new Set(wf.nodes.map(loai).filter(Boolean))], tiep: 'Chạy node "Xem trước" rồi mới Publish. Lần đầu tạo: chạy lại csPush và cdPush (workflow-quan-ly.json) để bot và dashboard biết mã workflow này, rồi ghi mã vào scripts/n8n-so-ban.js.' };
  };
  return 'Chọn file workflow.json ở ô góc trên, rồi gọi: await dblPush()';
})();
