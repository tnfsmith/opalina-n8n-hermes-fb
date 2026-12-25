// Đẩy năm workflow của content.opalina.vn lên n8n.ainextbrain.com: workflow.json (chỉ đọc), workflow-lenh.json (ra lệnh), workflow-soan.json (soạn bài), workflow-quan-ly.json (cài đặt, dọn dẹp) và workflow-dong-bo.json (đồng bộ nguồn), mỗi lần một tệp.
// Dán vào Console của tab n8n đang đăng nhập, chọn tệp ở ô góc trên trái, rồi gọi: await cdPush()
// Các cổng cần bảng content_lenh và content_config: chạy scripts/n8n-push.js cho workflow của bot trước (script đó tạo hai bảng), Publish bot xong mới Publish cổng ra lệnh.
// Có sẵn workflow cùng tên thì cập nhật, chưa có thì tạo. Script không Publish và không sửa workflow của bot, chỉ đọc node "Cấu hình" của bot để chép
// kênh mua hàng, giờ đăng, mức in số tiền, số ngày giữ khi rà kho. Đổi các giá trị đó trong node Cấu hình thì chạy lại script này; đổi trên trang Cài đặt thì không cần.
// Cần có trước: credential loại Header Auth tên "Opalina Dashboard (đọc)", Name = x-opalina-key, Value = khóa từ 32 ký tự (docs/DASHBOARD.md).
(() => {
  let inp = document.getElementById('cdUpload');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.id = 'cdUpload'; inp.setAttribute('aria-label', 'CD workflow upload'); inp.style.cssText = 'position:fixed;top:60px;left:300px;z-index:999999'; document.body.appendChild(inp); }
  inp.onchange = async () => { window.__cdText = await inp.files[0].text(); console.log('Đã đọc', window.__cdText.length, 'ký tự'); };
  window.cdPush = async (botId = 'DCM19IahKqTTl0sT', projectId = 'Bhz8ZQLKTvHMuLek') => {
    const H = { credentials: 'include', headers: { 'browser-id': localStorage.getItem('n8n-browserId'), 'content-type': 'application/json' } };
    const goi = async (d, o = {}) => { const r = await fetch('/rest/' + d, { ...H, ...o }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.split('?')[0] + ' → ' + r.status + ' ' + (j.message || '')); return j.data; };
    const wf = JSON.parse(window.__cdText), nut = t => wf.nodes.find(n => n.name === t);
    const cred = (await goi('credentials')).find(c => c.type === 'httpHeaderAuth' && c.name === 'Opalina Dashboard (đọc)');
    if (!cred) return { err: 'Chưa có credential Header Auth tên "Opalina Dashboard (đọc)". Tạo trước rồi chạy lại, chưa đẩy gì.' };
    (nut('Cổng đọc') || nut('Cổng lệnh') || nut('Cổng soạn') || nut('Cổng quản lý') || nut('Cổng đồng bộ')).credentials = { httpHeaderAuth: { id: cred.id, name: cred.name } };
    for (const [LE, ten] of [['__BANG_CONTENT_LENH__', 'content_lenh'], ['__BANG_CONTENT_CONFIG__', 'content_config'], ['__BANG_CONTENT_XOAY__', 'content_xoay']]) {
      const canBang = wf.nodes.filter(n => n.parameters.dataTableId?.value === LE); if (!canBang.length) continue;
      const d = await goi('projects/' + projectId + '/data-tables?take=250&filter=' + encodeURIComponent(JSON.stringify({ name: ten }))), t = (d.data || d).find(x => x.name === ten);
      if (!t) return { err: 'Chưa có bảng ' + ten + '. Đẩy workflow của bot bằng scripts/n8n-push.js trước.' }; for (const n of canBang) n.parameters.dataTableId.value = t.id;
    }
    // Khóa 9router nằm trong credential loại OpenAI, script chỉ gắn credential, không đọc khóa.
    const node9 = wf.nodes.filter(n => n.parameters.nodeCredentialType === 'openAiApi');
    if (node9.length) {
      const c = (await goi('credentials')).find(c => c.type === 'openAiApi' && c.name === '9router Opalina (IP LAN)');
      if (!c) return { err: 'Chưa có credential loại OpenAI tên "9router Opalina (IP LAN)" (docs/DATA.md), chưa đẩy gì.' }; for (const n of node9) n.credentials = { openAiApi: { id: c.id, name: c.name } };
    }
    // Màn Gắn link, Sửa lời bài trên Page và tab Bài opalina.vn gọi hai workflow con, tìm theo tên.
    for (const [LE, ten] of [['__WF_DONG_BO_LINK__', '▶️ Opalina: Đồng bộ link website → bài Facebook'], ['__WF_SAN_PHAM_WEB__', '▶️ Opalina: Lấy sản phẩm opalina.vn về soạn bài FB']]) {
      const goiCon = wf.nodes.filter(n => n.parameters.workflowId?.value === LE); if (!goiCon.length) continue;
      const x = (await goi('workflows?filter=' + encodeURIComponent(JSON.stringify({ name: ten })))).find(w => w.name === ten && !w.isArchived);
      if (!x) return { err: 'Chưa có workflow "' + ten + '". Đẩy bằng scripts/n8n-push-link.js trước.' }; for (const n of goiCon) n.parameters.workflowId.value = x.id;
    }
    if (nut('Gọi bot')) nut('Gọi bot').parameters.workflowId.value = botId;
    let moi; if (nut('Cấu hình của bot')) {
    const js = (await goi('workflows/' + botId)).nodes.find(n => n.name === 'Cấu hình').parameters.jsCode, dau = js.indexOf('const CFG'), bot = new Function(js.slice(dau, js.indexOf('\n};', dau) + 3) + ' return CFG;')();
    const cu = JSON.parse(nut('Cấu hình của bot').parameters.jsCode.match(/json: (\{.*\}) \}\];$/s)[1]);
    moi = Object.fromEntries(Object.keys(cu).map(k => [k, bot[k] ?? cu[k]]));
    nut('Cấu hình của bot').parameters.jsCode = nut('Cấu hình của bot').parameters.jsCode.replace(/json: \{.*\} \}\];$/s, () => 'json: ' + JSON.stringify(moi) + ' }];');
    }
    const co = (await goi('workflows?filter=' + encodeURIComponent(JSON.stringify({ name: wf.name })))).filter(w => w.name === wf.name && !w.isArchived);
    if (co.length > 1) return { err: 'Có ' + co.length + ' workflow cùng tên, xóa bớt rồi chạy lại.' };
    const than = { name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings };
    const j = co.length ? await goi('workflows/' + co[0].id, { method: 'PATCH', body: JSON.stringify({ ...than, versionId: (await goi('workflows/' + co[0].id)).versionId }) }) : await goi('workflows', { method: 'POST', body: JSON.stringify({ ...than, projectId }) });
    return { id: j.id, versionId: j.versionId, viec: co.length ? 'đã cập nhật' : 'đã tạo', cauHinh: moi, tiep: 'Mở workflow, kiểm rồi bấm Publish' };
  };
  return 'Chọn file workflow.json ở ô góc trên, rồi gọi: await cdPush()';
})();
