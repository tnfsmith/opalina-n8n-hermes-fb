// Đẩy n8n/content-studio/workflow.json lên n8n.ainextbrain.com (dán vào Console của tab n8n đang đăng nhập).
// 1) Chạy khối này: hiện ô chọn file góc trên trái. 2) Chọn workflow.json. 3) Gọi:
//    await csPush()                      → tạo workflow mới
//    await csPush('DCM19IahKqTTl0sT')    → cập nhật workflow Content Studio đang có (giữ credential Telegram đã gắn trong n8n)
// Khóa 9router nằm trong credential loại OpenAI tên "9router Opalina (IP LAN)" (docs/DATA.md). Script chỉ gắn credential đó vào các node "9router: …"
// và "Ảnh: gọi model …", không đọc khóa. Sau khi cập nhật: tải lại tab, mở workflow, kiểm rồi mới Publish.
// Phần đăng website: script tìm credential loại "WordPress API" đã tạo trong n8n (tên có chữ Opalina), gắn vào các node "WP: …" và bật webReady.
// Chưa có credential thì tắt các node "WP: …" (để vẫn Publish được) và giữ webReady: false; bot vẫn soạn và xem trước bài web, chỉ chưa đăng.
(() => {
  let inp = document.getElementById('csUpload');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.id = 'csUpload'; inp.setAttribute('aria-label', 'CS workflow upload');
    inp.style.cssText = 'position:fixed;top:60px;left:300px;z-index:999999'; document.body.appendChild(inp); }
  inp.onchange = async () => { window.__wfText = await inp.files[0].text(); console.log('Đã đọc', window.__wfText.length, 'ký tự'); };
  // Tìm bảng theo tên, chưa có thì tạo; không đụng bảng đang có.
  const bangTheoTen = async (H, ten, chu, so) => {
    const D = '/rest/projects/Bhz8ZQLKTvHMuLek/data-tables', tim = async () => { const d = (await (await fetch(D + '?take=250&filter=' + encodeURIComponent(JSON.stringify({ name: ten })), H)).json()).data; return (d?.data || d || []).find(t => t.name === ten)?.id; };
    const co = await tim(); if (co) return co;
    await fetch(D, { ...H, method: 'POST', body: JSON.stringify({ name: ten, columns: [...chu.map(name => ({ name, type: 'string' })), ...so.map(name => ({ name, type: 'number' }))] }) }); return tim();
  };
  window.csPush = async (targetId) => {
    const bid = localStorage.getItem('n8n-browserId');
    const H = { credentials: 'include', headers: { 'browser-id': bid, 'content-type': 'application/json' } };
    const wf = JSON.parse(window.__wfText);
    const moiCred = (await (await fetch('/rest/credentials', H)).json()).data || [], creds = moiCred.filter(c => c.type === 'wordpressApi');
    const cr9 = moiCred.find(c => c.type === 'openAiApi' && c.name === '9router Opalina (IP LAN)'), node9 = wf.nodes.filter(n => n.parameters.nodeCredentialType === 'openAiApi');
    if (!cr9) return { err: 'Chưa có credential loại OpenAI tên "9router Opalina (IP LAN)" (docs/DATA.md), chưa đẩy gì.' };
    for (const n of node9) n.credentials = { openAiApi: { id: cr9.id, name: cr9.name } };
    const wp = creds.find(c => /opalina/i.test(c.name)) || (creds.length === 1 ? creds[0] : null), wpNodes = wf.nodes.filter(n => n.parameters.nodeCredentialType === 'wordpressApi');
    for (const n of wpNodes) if (wp) { n.credentials = { wordpressApi: { id: wp.id, name: wp.name } }; delete n.disabled; } else { delete n.credentials; n.disabled = true; }
    const cfgNode = wf.nodes.find(n => n.name === 'Cấu hình');
    cfgNode.parameters.jsCode = cfgNode.parameters.jsCode.replace(/webReady: (true|false)/, 'webReady: ' + !!wp);
    const website = wp ? 'Đã nối WordPress bằng credential "' + wp.name + '" (' + wpNodes.length + ' node)' : creds.length ? 'CHƯA nối: có ' + creds.length + ' credential WordPress, đặt tên cái đúng là "WordPress opalina.vn" rồi chạy lại' : 'CHƯA nối: chưa có credential loại WordPress API (xem RUNBOOK mục Đăng website)';
    // Bảng content_posts cần cột meta_json (thân bài, ưu đãi, bản trước, kho mẫu). Thiếu thì thêm; chỉ thêm cột, không đụng dữ liệu cũ.
    // Bảng content_inbox cần cột ma_file (dấu vân tay file, để không lưu trùng).
    for (const [bang, ten, can] of [['QM4qP8onotrKcV9j', 'content_posts', 'meta_json'], ['3aln5lmWCPnI10E3', 'content_inbox', 'ma_file']]) {
      const TB = '/rest/projects/Bhz8ZQLKTvHMuLek/data-tables/' + bang + '/columns', cot = async () => ((await (await fetch(TB, H)).json()).data || []).map(c => c.name);
      let co = await cot(); if (co.length && !co.includes(can)) { await fetch(TB, { ...H, method: 'POST', body: JSON.stringify({ name: can, type: 'string' }) }); co = await cot(); }
      if (!co.includes(can)) return { err: 'Chưa thêm được cột ' + can + ' (kiểu string) vào bảng ' + ten + ', chưa đẩy gì. Thêm tay trong Data tables rồi chạy lại.', cot: co };
    }
    // content_lenh giữ sổ lệnh của dashboard, content_config giữ cài đặt lưu trên web, content_xoay giữ lịch đăng lại.
    const BANG = { __BANG_CONTENT_LENH__: await bangTheoTen(H, 'content_lenh', ['ma_lenh', 'draft_id', 'act', 'arg', 'ten', 'email', 'trang_thai', 'ket_qua', 'bai_moi'], ['created_ms', 'updated_ms']), __BANG_CONTENT_CONFIG__: await bangTheoTen(H, 'content_config', ['khoa', 'gia_tri', 'ten'], ['updated_ms']),
      __BANG_CONTENT_XOAY__: await bangTheoTen(H, 'content_xoay', ['ma', 'chat_id', 'ten', 'trang_thai', 'gio', 'theme', 'keo', 'bai', 'tiep', 'nhat_ky', 'nguoi', 'de_xuat'], ['tu_ms', 'den_ms', 'luot_cuoi', 'cho_ms', 'created_ms', 'updated_ms']) };
    { // bảng content_xoay tạo trước 23/12/2026 chưa có cột de_xuat (bài không muốn thêm, bài đã hỏi)
      const TB = '/rest/projects/Bhz8ZQLKTvHMuLek/data-tables/' + BANG.__BANG_CONTENT_XOAY__ + '/columns', cot = async () => ((await (await fetch(TB, H)).json()).data || []).map(c => c.name); let co = BANG.__BANG_CONTENT_XOAY__ ? await cot() : ['de_xuat'];
      if (co.length && !co.includes('de_xuat')) { await fetch(TB, { ...H, method: 'POST', body: JSON.stringify({ name: 'de_xuat', type: 'string' }) }); co = await cot(); } if (!co.includes('de_xuat')) return { err: 'Chưa thêm được cột de_xuat (kiểu string) vào bảng content_xoay, chưa đẩy gì. Thêm tay trong Data tables rồi chạy lại.', cot: co };
    }
    const LENH = window.csBangLenh = BANG.__BANG_CONTENT_LENH__; if (Object.values(BANG).some(v => !v)) return { err: 'Chưa tạo được bảng content_lenh, content_config hoặc content_xoay, chưa đẩy gì.', bang: BANG };
    for (const n of wf.nodes) if (BANG[n.parameters.dataTableId?.value]) n.parameters.dataTableId.value = BANG[n.parameters.dataTableId.value];
    // Hai workflow con tìm theo tên. Chưa có cái nào thì tắt node gọi nó để bot vẫn chạy; đẩy cái đó (scripts/n8n-push-link.js) rồi chạy lại script này.
    const workflowCon = {};
    for (const [LE, ten] of [['__WF_DONG_BO_LINK__', '▶️ Opalina: Đồng bộ link website → bài Facebook'], ['__WF_SAN_PHAM_WEB__', '▶️ Opalina: Lấy sản phẩm opalina.vn về soạn bài FB']]) {
      const goiCon = wf.nodes.filter(n => n.parameters.workflowId?.value === LE); if (!goiCon.length) continue;
      const ds = (await (await fetch('/rest/workflows?filter=' + encodeURIComponent(JSON.stringify({ name: ten })), H)).json()).data || [], x = ds.find(w => w.name === ten && !w.isArchived);
      for (const n of goiCon) if (x) n.parameters.workflowId.value = x.id; else n.disabled = true; workflowCon[ten] = x ? 'gọi ' + x.id : 'CHƯA có workflow này, ' + goiCon.length + ' node gọi đang tắt';
    }
    if (!targetId) {
      const r = await fetch('/rest/workflows', { ...H, method: 'POST', body: JSON.stringify({ ...wf, projectId: 'Bhz8ZQLKTvHMuLek' }) });
      const j = await r.json(); return { created: r.status, id: j.data?.id, err: j.message, node9router: node9.length, nodes: wf.nodes.length, website };
    }
    const cur = (await (await fetch('/rest/workflows/' + targetId, H)).json()).data;
    const tg = cur.nodes.find(n => n.credentials?.telegramApi)?.credentials?.telegramApi;
    if (tg) for (const n of wf.nodes) if (/telegram/i.test(n.type)) n.credentials = { ...(n.credentials || {}), telegramApi: tg };
    // giữ Cấu hình đang chạy (allowedUserIds, notifyChatIds…) nếu repo còn để trống
    const curCfg = cur.nodes.find(n => n.name === 'Cấu hình')?.parameters?.jsCode || '';
    const keep = k => { const m = curCfg.match(new RegExp(k + ':\\s*\\[[^\\]]*\\]')); return m ? m[0] : null; };
    for (const k of ['allowedUserIds', 'notifyChatIds']) { const v = keep(k); if (v && !/\[\s*\]/.test(v)) cfgNode.parameters.jsCode = cfgNode.parameters.jsCode.replace(new RegExp(k + ':\\s*\\[[^\\]]*\\]'), v); }
    // Kênh mua hàng, công tắc link và model viết: bản đang chạy trên n8n thắng repo (sửa thẳng ở node Cấu hình là giữ được qua các lần đẩy)
    const giu = [], thay = (ten, re) => { const v = curCfg.match(re)?.[0]; if (v && re.test(cfgNode.parameters.jsCode)) { cfgNode.parameters.jsCode = cfgNode.parameters.jsCode.replace(re, () => v); giu.push(ten); } };
    // Khóa đã lưu trên content.opalina.vn (bảng content_config) thì bot dùng bản đó, giá trị ở đây chỉ là mặc định.
    thay('kenh', /kenh:\s*\[[^\]]*\]/); thay('linkTrongBai', /linkTrongBai: (true|false)/); thay('modelViet', /modelViet: '[^']*'/); thay('modelWeb', /modelWeb: '[^']*'/); thay('nguongGhiTien', /nguongGhiTien: \d+/); thay('giuNgay', /giuNgay: \{[^}]*\}/); thay('postSlots', /postSlots: \[[^\]]*\]/); thay('occasionLeadDays', /occasionLeadDays: \d+/); thay('chuyenDip', /chuyenDip: '[^']*'/);
    // dryRunPost là công tắc của anh Thái: luôn giữ đúng giá trị đang chạy
    const dry = (curCfg.match(/dryRunPost: (true|false)/) || [])[1]; if (dry) cfgNode.parameters.jsCode = cfgNode.parameters.jsCode.replace(/dryRunPost: (true|false)/, 'dryRunPost: ' + dry);
    const r = await fetch('/rest/workflows/' + targetId, { ...H, method: 'PATCH', body: JSON.stringify({ name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: { ...cur.settings, ...wf.settings }, versionId: cur.versionId }) });
    const j = await r.json(); return { patched: r.status, versionId: j.data?.versionId, err: j.message, node9router: node9.length, bangLenh: LENH, bangCaiDat: BANG.__BANG_CONTENT_CONFIG__, keptTelegram: !!tg, dryRunPost: dry, giuCauHinh: giu, nodes: wf.nodes.length, website, workflowCon };
  };
  return 'Chọn file workflow.json ở ô góc trên, rồi gọi csPush(...)';
})();
