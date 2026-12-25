// Sinh docs/WORKFLOW-NODES.md từ workflow.json của bot, luồng đồng bộ link và luồng lấy sản phẩm (chạy sau mỗi lần build).
import fs from 'node:fs';
const doc = f => { const w = JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url))), out = {};
  for (const [f, o] of Object.entries(w.connections)) out[f] = o.main.map((arr, i) => arr.map(c => c.node + (o.main.length > 1 ? ` (nhánh ${i})` : ''))).flat();
  const writes = n => /^(Bài: |Lời: ghi bài|Tư liệu: |Đăng: khóa|Bài theo dõi|R2: lưu|TG: (trả|gửi|báo|đáp|kênh))/.test(n.name) && !/đọc|dựng/.test(n.name) && n.type !== 'n8n-nodes-base.code';
  const rows = w.nodes.filter(n => n.type !== 'n8n-nodes-base.stickyNote').map(n => `| ${n.name} | ${n.type.replace('n8n-nodes-base.', '')} | ${/^FB: (đăng|tải)/.test(n.name) ? '**ĐĂNG Facebook**' : ['FB: sửa bài', 'Lời: FB sửa'].includes(n.name) ? '**SỬA bài Facebook**' : writes(n) ? 'ghi' : 'đọc/xử lý'} | ${(out[n.name] || []).join(', ')} |`);
  return { so: w.nodes.length, bang: '| Node | Loại | Tác động | Nối tới |\n|---|---|---|---|\n' + rows.join('\n') + '\n' }; };
const bot = doc('n8n/content-studio/workflow.json'), link = doc('n8n/dong-bo-link/workflow.json'), sp = doc('n8n/san-pham-web/workflow.json');
fs.writeFileSync(new URL('../docs/WORKFLOW-NODES.md', import.meta.url),
  `# Node của workflow Content Studio (sinh tự động, đừng sửa tay)\n\nNguồn: \`n8n/content-studio/workflow.json\` (${bot.so} node). Tên node là khóa: code gọi node theo tên (\`$('Cấu hình')\`), đổi tên phải sửa mọi chỗ gọi.\n\n${bot.bang}\n# Node của workflow Đồng bộ link website → bài Facebook\n\nNguồn: \`n8n/dong-bo-link/workflow.json\` (${link.so} node). Cách chạy: docs/DONG-BO-LINK.md.\n\n${link.bang}\n# Node của workflow Lấy sản phẩm opalina.vn về soạn bài FB\n\nNguồn: \`n8n/san-pham-web/workflow.json\` (${sp.so} node). Cách chạy: docs/SAN-PHAM-WEB.md.\n\n${sp.bang}`);
console.log('docs/WORKFLOW-NODES.md:', bot.so, '+', link.so, '+', sp.so, 'node');
