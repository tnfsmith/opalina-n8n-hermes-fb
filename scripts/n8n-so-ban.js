// Chỉ đọc, không ghi gì. Chạy trong tab n8n.ainextbrain.com đang đăng nhập (dán vào Console, hoặc eval qua trình duyệt của Claude).
//   await soBan()            → tám workflow của repo: mã bản nháp, mã bản đang chạy, node nào khác tệp workflow trên nhánh main
//   await soBan('<sha>')     → như trên nhưng so với một commit hoặc nhánh khác (repo phải public)
//   await soNhap('bot')      → so bản nháp với bản đang chạy trước khi Publish: node thêm, bỏ, đổi; dây nối; credential; mục phải giữ.
//                              caiDat là cài đặt chung của workflow (múi giờ, thứ tự chạy): n8n không lưu theo bản, nên chỉ in ra để đọc.
// Tên tắt: bot, link, doc, lenh, soan, quanly, dongbo, sanpham.
(() => {
  const M = {
    bot: ['DCM19IahKqTTl0sT', 'n8n/content-studio/workflow.json'], link: ['utO9kmdXq4IIXo8x', 'n8n/dong-bo-link/workflow.json'],
    doc: ['AZl29nIQmdXptwSB', 'n8n/content-dashboard/workflow.json'], lenh: ['3kNg0DVbPRs2RBSh', 'n8n/content-dashboard/workflow-lenh.json'],
    soan: ['FhAdHHM8xEd4qTYg', 'n8n/content-dashboard/workflow-soan.json'], quanly: ['qRhQarKbq1RW53Bu', 'n8n/content-dashboard/workflow-quan-ly.json'],
    dongbo: ['gHZTYEmTLHNa2Vze', 'n8n/content-dashboard/workflow-dong-bo.json'], sanpham: ['htTwYK4uISsr7oqN', 'n8n/san-pham-web/workflow.json'],
  };
  const g = async p => { const r = await fetch('/rest/' + p, { credentials: 'include', headers: { 'browser-id': localStorage.getItem('n8n-browserId') } }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(p.split('?')[0] + ' → ' + r.status + ' ' + (j.message || '')); return j.data; };
  const banCu = (id, v) => g('workflow-history/workflow/' + id + '/version/' + v);
  // Xếp khóa theo chữ cái, bỏ khóa rỗng: n8n đổi thứ tự khóa và bỏ tham số trùng mặc định khi lưu từ giao diện.
  const xep = o => Array.isArray(o) ? o.map(xep) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, xep(o[k])]).filter(([, v]) => v !== undefined && !(v && typeof v === 'object' && !Object.keys(v).length))) : o;
  const chuoi = o => JSON.stringify(xep(o ?? {})), theoTen = ds => Object.fromEntries(ds.map(n => [n.name, n]));
  const khac = (a, b, lay) => Object.keys(a).filter(k => b[k] && chuoi(lay(a[k])) !== chuoi(lay(b[k])));
  // Mã bảng và mã workflow con do script đẩy điền lúc đẩy, trong repo là chỗ giữ, nên không tính là khác. Node Cấu hình luôn khác repo vì người dùng, kênh báo chỉ ghi trên n8n.
  const thamSo = n => { const { dataTableId, workflowId, ...p } = n.parameters; return p; };
  const soHai = (cu, moi) => { const a = theoTen(cu.nodes), b = theoTen(moi.nodes);
    return { them: Object.keys(b).filter(k => !a[k]), bo: Object.keys(a).filter(k => !b[k]), doiMa: khac(b, a, thamSo), doiTat: khac(b, a, n => ({ t: !!n.disabled })), dayNoi: chuoi(cu.connections) !== chuoi(moi.connections) ? 'khác' : 'giống' }; };
  window.soBan = async (ref = 'main') => { const ra = {};
    for (const [ten, [id, tep]] of Object.entries(M)) {
      const w = await g('workflows/' + id), r = await fetch('https://raw.githubusercontent.com/tnfsmith/opalina-n8n-hermes-fb/' + ref + '/' + tep, { cache: 'no-store' });
      const chay = w.activeVersionId === w.versionId ? w : w.activeVersionId ? await banCu(id, w.activeVersionId) : null;
      ra[ten] = { dangBat: !!w.active, dangChay: (w.activeVersionId || '').slice(0, 8), nhap: w.versionId.slice(0, 8), soNode: w.nodes.length, soVoiRepo: !r.ok ? 'không đọc được tệp trên GitHub: ' + r.status : chay ? soHai(await r.json(), chay) : 'chưa bật' };
    } return ra; };
  // Các mục trong node Cấu hình không được đổi khi đẩy bản mới. Chỉ báo giống hay khác, không in giá trị (có ID Telegram).
  const GIU = ['allowedUserIds', 'notifyChatIds', 'dryRunPost', 'webReady'];
  const muc = (w, k) => { const n = w.nodes.find(x => x.name === 'Cấu hình'), s = n ? Object.values(n.parameters).filter(v => typeof v === 'string').join('\n') : ''; return (s.match(new RegExp('(?:^|[\\s,{])' + k + '\\s*:\\s*(\\[[^\\]]*\\]|[^,\\n]*)')) || [])[1]; };
  window.soNhap = async ten => { const [id] = M[ten] || [ten], w = await g('workflows/' + id); if (w.versionId === w.activeVersionId) return 'Bản nháp trùng bản đang chạy ' + w.versionId.slice(0, 8);
    const c = await banCu(id, w.activeVersionId);
    return { dangChay: w.activeVersionId.slice(0, 8), nhap: w.versionId, ...soHai(c, w), doiCredential: khac(theoTen(w.nodes), theoTen(c.nodes), n => n.credentials), thieuCredential: w.nodes.filter(n => !n.disabled && n.parameters.nodeCredentialType && !Object.keys(n.credentials || {}).length).map(n => n.name), caiDat: w.settings, giu: Object.fromEntries(GIU.map(k => [k, muc(w, k) === muc(c, k) ? 'giống' : 'KHÁC'])) }; };
})();
