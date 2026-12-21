// Đẩy n8n/content-studio/workflow.json lên n8n.ainextbrain.com (dán vào Console của tab n8n đang đăng nhập).
// 1) Chạy khối này: hiện ô chọn file góc trên trái. 2) Chọn workflow.json. 3) Gọi:
//    await csPush()                      → tạo workflow mới
//    await csPush('DCM19IahKqTTl0sT')    → cập nhật workflow Content Studio đang có (giữ credential Telegram đã gắn trong n8n)
// Script chép header Authorization 9router từ node "AI Fallback CSKH (9router)" của workflow CSKH vào 2 node gọi model ảnh,
// nên khóa không bao giờ nằm trong repo. Sau khi cập nhật: tải lại tab, mở workflow, kiểm rồi mới Publish.
(() => {
  let inp = document.getElementById('csUpload');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.id = 'csUpload'; inp.setAttribute('aria-label', 'CS workflow upload');
    inp.style.cssText = 'position:fixed;top:60px;left:300px;z-index:999999'; document.body.appendChild(inp); }
  inp.onchange = async () => { window.__wfText = await inp.files[0].text(); console.log('Đã đọc', window.__wfText.length, 'ký tự'); };
  window.csPush = async (targetId) => {
    const bid = localStorage.getItem('n8n-browserId');
    const H = { credentials: 'include', headers: { 'browser-id': bid, 'content-type': 'application/json' } };
    const wf = JSON.parse(window.__wfText);
    const cskh = (await (await fetch('/rest/workflows/AdVljr01b4n7vC8U', H)).json()).data;
    const fb = cskh.nodes.find(n => n.name === 'AI Fallback CSKH (9router)');
    const auth = fb.parameters.headerParameters.parameters.find(p => p.name === 'Authorization').value;
    let replaced = 0;
    for (const n of wf.nodes) for (const p of (n.parameters.headerParameters?.parameters || [])) if (p.value === '__COPY_9ROUTER_AUTH__') { p.value = auth; replaced++; }
    if (!targetId) {
      const r = await fetch('/rest/workflows', { ...H, method: 'POST', body: JSON.stringify({ ...wf, projectId: 'Bhz8ZQLKTvHMuLek' }) });
      const j = await r.json(); return { created: r.status, id: j.data?.id, err: j.message, replaced, nodes: wf.nodes.length };
    }
    const cur = (await (await fetch('/rest/workflows/' + targetId, H)).json()).data;
    const tg = cur.nodes.find(n => n.credentials?.telegramApi)?.credentials?.telegramApi;
    if (tg) for (const n of wf.nodes) if (/telegram/i.test(n.type)) n.credentials = { ...(n.credentials || {}), telegramApi: tg };
    // giữ Cấu hình đang chạy (allowedUserIds, notifyChatIds…) nếu repo còn để trống
    const curCfg = cur.nodes.find(n => n.name === 'Cấu hình')?.parameters?.jsCode || '';
    const keep = k => { const m = curCfg.match(new RegExp(k + ':\\s*\\[[^\\]]*\\]')); return m ? m[0] : null; };
    const cfgNode = wf.nodes.find(n => n.name === 'Cấu hình');
    for (const k of ['allowedUserIds', 'notifyChatIds']) { const v = keep(k); if (v && !/\[\s*\]/.test(v)) cfgNode.parameters.jsCode = cfgNode.parameters.jsCode.replace(new RegExp(k + ':\\s*\\[[^\\]]*\\]'), v); }
    const r = await fetch('/rest/workflows/' + targetId, { ...H, method: 'PATCH', body: JSON.stringify({ name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings, versionId: cur.versionId }) });
    const j = await r.json(); return { patched: r.status, versionId: j.data?.versionId, err: j.message, replaced, keptTelegram: !!tg, nodes: wf.nodes.length };
  };
  return 'Chọn file workflow.json ở ô góc trên, rồi gọi csPush(...)';
})();
