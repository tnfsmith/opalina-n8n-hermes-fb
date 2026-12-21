// Sinh docs/WORKFLOW-NODES.md từ n8n/content-studio/workflow.json (chạy sau mỗi lần build).
import fs from 'node:fs';
const w = JSON.parse(fs.readFileSync(new URL('../n8n/content-studio/workflow.json', import.meta.url)));
const out = {}; for (const [f, o] of Object.entries(w.connections)) out[f] = o.main.map((arr, i) => arr.map(c => c.node + (o.main.length > 1 ? ` (nhánh ${i})` : ''))).flat();
const kind = t => t.replace('n8n-nodes-base.', '');
const writes = n => /^(FB:|Bài: |Tư liệu: |Đăng: khóa|Bài theo dõi|R2: lưu|TG: (trả|gửi|báo|đáp))/.test(n.name) && !/đọc/.test(n.name);
const rows = w.nodes.filter(n => n.type !== 'n8n-nodes-base.stickyNote').map(n =>
  `| ${n.name} | ${kind(n.type)} | ${/^FB: (đăng|tải)/.test(n.name) ? '**ĐĂNG Facebook**' : writes(n) ? 'ghi' : 'đọc/xử lý'} | ${(out[n.name] || []).join(', ')} |`);
fs.writeFileSync(new URL('../docs/WORKFLOW-NODES.md', import.meta.url),
  `# Node của workflow Content Studio (sinh tự động, đừng sửa tay)\n\nNguồn: \`n8n/content-studio/workflow.json\` (${w.nodes.length} node). Tên node là khóa: code gọi node theo tên (\`$('Cấu hình')\`), đổi tên phải sửa mọi chỗ gọi.\n\n| Node | Loại | Tác động | Nối tới |\n|---|---|---|---|\n${rows.join('\n')}\n`);
console.log('docs/WORKFLOW-NODES.md:', rows.length, 'node');
