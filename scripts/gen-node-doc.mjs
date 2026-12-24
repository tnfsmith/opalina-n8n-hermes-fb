// Sinh docs/WORKFLOW-NODES.md từ workflow.json của bot và của luồng đồng bộ link (chạy sau mỗi lần build).
import fs from 'node:fs';
const doc = f => { const w = JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url))), out = {};
  for (const [f, o] of Object.entries(w.connections)) out[f] = o.main.map((arr, i) => arr.map(c => c.node + (o.main.length > 1 ? ` (nhánh ${i})` : ''))).flat();
  const writes = n => /^(FB:|Bài: |Tư liệu: |Đăng: khóa|Bài theo dõi|R2: lưu|TG: (trả|gửi|báo|đáp|kênh))/.test(n.name) && !/đọc/.test(n.name);
  const rows = w.nodes.filter(n => n.type !== 'n8n-nodes-base.stickyNote').map(n => `| ${n.name} | ${n.type.replace('n8n-nodes-base.', '')} | ${/^FB: (đăng|tải)/.test(n.name) ? '**ĐĂNG Facebook**' : n.name === 'FB: sửa bài' ? '**SỬA bài Facebook**' : writes(n) ? 'ghi' : 'đọc/xử lý'} | ${(out[n.name] || []).join(', ')} |`);
  return { so: w.nodes.length, bang: '| Node | Loại | Tác động | Nối tới |\n|---|---|---|---|\n' + rows.join('\n') + '\n' }; };
const bot = doc('n8n/content-studio/workflow.json'), link = doc('n8n/dong-bo-link/workflow.json');
fs.writeFileSync(new URL('../docs/WORKFLOW-NODES.md', import.meta.url),
  `# Node của workflow Content Studio (sinh tự động, đừng sửa tay)\n\nNguồn: \`n8n/content-studio/workflow.json\` (${bot.so} node). Tên node là khóa: code gọi node theo tên (\`$('Cấu hình')\`), đổi tên phải sửa mọi chỗ gọi.\n\n${bot.bang}\n# Node của workflow Đồng bộ link website → bài Facebook\n\nNguồn: \`n8n/dong-bo-link/workflow.json\` (${link.so} node). Cách chạy: docs/DONG-BO-LINK.md.\n\n${link.bang}`);
console.log('docs/WORKFLOW-NODES.md:', bot.so, '+', link.so, 'node');
