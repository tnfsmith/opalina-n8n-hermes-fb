// node scripts/gen-lenh-bot.mjs: data/lenh-bot.json → docs/LENH-BOT.md (khối dán vào BotFather để gõ / trong bot là hiện danh sách lệnh).
import fs from 'node:fs';
const goc = new URL('..', import.meta.url), { lenh } = JSON.parse(fs.readFileSync(new URL('data/lenh-bot.json', goc), 'utf8'));
for (const [ten, mo] of lenh) if (!/^[a-z0-9_]{1,32}$/.test(ten) || !mo || mo.length > 100) throw new Error('Lệnh không hợp lệ: ' + ten);
if (new Set(lenh.map(l => l[0])).size !== lenh.length) throw new Error('Trùng lệnh');
fs.writeFileSync(new URL('docs/LENH-BOT.md', goc), `# Danh sách lệnh hiện ra khi gõ / trong bot

Tệp này do \`scripts/gen-lenh-bot.mjs\` tạo từ \`data/lenh-bot.json\`. Muốn đổi thì sửa tệp json rồi chạy lại script.

Telegram giữ danh sách lệnh ở phía Telegram, không nằm trong workflow. n8n không có thao tác đặt danh sách này, nên phải dán ở BotFather. Chỉ dán lại khi danh sách đổi.

## Cách đặt

1. Mở **@BotFather**, gửi \`/setcommands\`.
2. Chọn **@opalinacontent_bot**.
3. Dán nguyên khối dưới đây thành một tin rồi gửi. BotFather trả lời "Success! Command list updated."
4. Mở lại khung chat với bot, gõ \`/\`. Chưa thấy thì đóng hẳn Telegram rồi mở lại.

\`\`\`text
${lenh.map(([t, m]) => t + ' - ' + m).join('\n')}
\`\`\`

Danh sách mới thay hẳn danh sách cũ. Chạm vào một lệnh là Telegram gửi ngay, không chờ gõ thêm, nên lệnh nào trong đây cũng chạy được khi đứng một mình và không lệnh nào xóa ngay thứ gì. Vẫn gõ tay kèm chữ phía sau được như trước, ví dụ \`/kho lắc tay\`, \`/web 49\`, \`/bo 49\`.
`);
console.log('OK', lenh.length, 'lệnh → docs/LENH-BOT.md');
