// Chép đề bài viết content đang chạy trong n8n và bộ trang trí theo dịp vào skill Hermes, để Hermes viết đúng một chuẩn với bot.
// Chạy: node scripts/gen-fb-skill.mjs   (sau mỗi lần sửa code/30-soan-chuan-bi.js, code/uu-dai.js, code/styles.js, data/theme-kit.json)
import fs from 'node:fs';
const R = new URL('../', import.meta.url), rd = p => fs.readFileSync(new URL(p, R), 'utf8'), wr = (p, s) => fs.writeFileSync(new URL(p, R), s);
export function noiDung() {
  const m = rd('n8n/content-studio/code/30-soan-chuan-bi.js').match(/const sys = (\[[\s\S]*?\n\])\.join/)[1];
  const de = new Function('split', 'videos', 'return ' + m)(false, []).join('\n');
  const { NHAN_UU_DAI } = new Function(rd('n8n/content-studio/code/uu-dai.js') + ';return {NHAN_UU_DAI}')();
  const styles = new Function(rd('n8n/content-studio/code/styles.js') + ';return styles')();
  return ['# Đề bài viết content đang chạy trong n8n', '', '> Tệp sinh tự động bởi `scripts/gen-fb-skill.mjs` từ `n8n/content-studio/code/`. Không sửa tay.', '',
    '## Đề bài (bài ảnh)', '', '```', de, '```', '', '## Góc viết khi bấm Viết lại', '', ...Object.entries(styles).map(([k, v]) => `- \`${k}\`: ${v}`), '',
    '## Nhãn khuyến mãi bot hiểu', '', ...NHAN_UU_DAI.map(x => `- ${x[1]}`), '- nhãn tự đặt: `nhãn “Quà cuối năm”`', ''].join('\n');
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  wr('hermes/skills/opalina-fb-content/references/de-bai-n8n.md', noiDung());
  wr('hermes/skills/opalina-event-visual/references/theme-kit.json', rd('data/theme-kit.json'));
  console.log('OK skill opalina-fb-content và opalina-event-visual');
}
