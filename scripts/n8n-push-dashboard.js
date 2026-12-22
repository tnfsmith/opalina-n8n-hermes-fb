// Đẩy n8n/content-dashboard/workflow.json (workflow CHỈ ĐỌC của content.opalina.vn) lên n8n.ainextbrain.com.
// Dán vào Console của tab n8n đang đăng nhập, chọn file workflow.json ở ô góc trên trái, rồi gọi: await cdPush()
// Có sẵn workflow cùng tên thì cập nhật, chưa có thì tạo. Script không Publish và không sửa workflow của bot, chỉ đọc node "Cấu hình" của bot để chép
// kênh mua hàng, giờ đăng, mức in số tiền. Đổi các giá trị đó trên bot thì chạy lại script này.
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
    nut('Cổng đọc').credentials = { httpHeaderAuth: { id: cred.id, name: cred.name } };
    const js = (await goi('workflows/' + botId)).nodes.find(n => n.name === 'Cấu hình').parameters.jsCode, bot = new Function(js.slice(js.indexOf('const CFG'), js.indexOf('\n};') + 3) + ' return CFG;')();
    const cu = JSON.parse(nut('Cấu hình').parameters.jsCode.match(/json: (\{.*\}) \}\];$/s)[1]), moi = Object.fromEntries(Object.keys(cu).map(k => [k, bot[k] ?? cu[k]]));
    nut('Cấu hình').parameters.jsCode = nut('Cấu hình').parameters.jsCode.replace(/json: \{.*\} \}\];$/s, () => 'json: ' + JSON.stringify(moi) + ' }];');
    const co = (await goi('workflows?filter=' + encodeURIComponent(JSON.stringify({ name: wf.name })))).filter(w => w.name === wf.name && !w.isArchived);
    if (co.length > 1) return { err: 'Có ' + co.length + ' workflow cùng tên, xóa bớt rồi chạy lại.' };
    const than = { name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings };
    const j = co.length ? await goi('workflows/' + co[0].id, { method: 'PATCH', body: JSON.stringify({ ...than, versionId: (await goi('workflows/' + co[0].id)).versionId }) }) : await goi('workflows', { method: 'POST', body: JSON.stringify({ ...than, projectId }) });
    return { id: j.id, versionId: j.versionId, viec: co.length ? 'đã cập nhật' : 'đã tạo', cauHinh: moi, tiep: 'Mở workflow, kiểm rồi bấm Publish' };
  };
  return 'Chọn file workflow.json ở ô góc trên, rồi gọi: await cdPush()';
})();
