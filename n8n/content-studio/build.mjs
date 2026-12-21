// Dựng workflow n8n "Opalina: Content Studio Page" từ code/*.js + data/*.json.
//   node n8n/content-studio/build.mjs            → ghi n8n/content-studio/workflow.json
// Sửa code trong code/*.js (không sửa trong n8n rồi quên chép về), build lại, import/cập nhật bằng scripts/n8n-push.md.
// File JSON KHÔNG chứa khóa: credential được tham chiếu theo id/tên; khóa 9router nằm trong credential, xem CRED dưới đây.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '../..');
const code = f => fs.readFileSync(path.join(here, 'code', f), 'utf8');
const OCC = JSON.parse(fs.readFileSync(path.join(root, 'data/occasions.json'), 'utf8'))
  .map(o => ({ key: o.key, theme: o.theme, label: o.label, kind: o.kind, icon: o.icon, date: o.date, starts_ms: o.starts_ms, ends_ms: o.ends_ms, title: o.title, pitch: o.pitch }));
const KIT = JSON.parse(fs.readFileSync(path.join(root, 'data/theme-kit.json'), 'utf8')); delete KIT._doc;
// OCC gọn: chỉ 2 năm tới, mảng [key, theme, label, kind, icon, date, startsSec, endsSec, title]; pitch theo theme.
const horizon = Date.now() + 730 * 86400e3;
const OCC_ROWS = OCC.filter(o => o.starts_ms < horizon).map(o => [o.key, o.theme, o.label, o.kind, o.icon, o.date, o.starts_ms / 1000, o.ends_ms / 1000, o.title]);
const PITCH = Object.fromEntries(OCC.map(o => [o.theme, o.pitch]));
const inject = (src, what) => '// ==== build.mjs chèn: ' + what.join(', ') + ' (sửa data/*.json, không sửa ở đây) ====\n' +
  (what.includes('OCC') ? 'const PITCH = ' + JSON.stringify(PITCH) + ';\nconst OCC = ' + JSON.stringify(OCC_ROWS) + '.map(([key, theme, label, kind, icon, date, s, e, title]) => ({ key, theme, label, kind, icon, date, starts_ms: s * 1000, ends_ms: e * 1000, title, pitch: PITCH[theme] || \'\' }));\n' : '') +
  (what.includes('THEME_KIT') ? 'const THEME_KIT = ' + JSON.stringify(KIT) + ';\n' : '') + '// ==== hết phần chèn ====\n' + src;

// ---- ID có sẵn trong n8n.ainextbrain.com (project Personal) ----
const T = { // Data Tables
  inbox: ['3aln5lmWCPnI10E3', 'content_inbox'], posts: ['QM4qP8onotrKcV9j', 'content_posts'],
  pages: ['q4nyA0Hw0I5zHTXI', 'fb_pages'], watch: ['GQO3ZP6chLCa0tMB', 'fb_watch_posts'],
};
const CRED = {
  r2: { s3: { id: 'oT7wtrygM578Xfhn', name: 'R2 sp.opalina@gmail.com' } },
  hermes: { httpHeaderAuth: { id: 'tuJpNj3yx6R2ApM3', name: 'Hermes Opalina CSKH (profile opalina_cskh)' } },
  telegram: null,  // bot riêng cho Content Studio: anh tạo bot + credential, rồi chạy scripts/n8n-set-telegram.js (xem RUNBOOK)
};
const HERMES_URL = 'http://192.168.1.7:8642/p/opalina_cskh/v1/chat/completions';
const ROUTER_IMG = 'http://192.168.1.201:20128/v1/images/generations?response_format=b64_json';
const BUCKET = 'opalina-media';

const nodes = [], conns = {};
const uid = name => crypto.createHash('md5').update('cs:' + name).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5');
function N(name, type, typeVersion, pos, parameters, extra = {}) { nodes.push({ id: uid(name), name, type, typeVersion, position: pos, parameters, ...extra }); return name; }
function C(from, to, out = 0) { (conns[from] ??= { main: [] }); while (conns[from].main.length <= out) conns[from].main.push([]); conns[from].main[out].push({ node: to, type: 'main', index: 0 }); }
const X = c => 240 * c, Y = r => 160 * r;
const jsNode = (name, pos, file, opts = {}) => N(name, 'n8n-nodes-base.code', 2, pos, { jsCode: opts.inject ? inject(code(file), opts.inject) : code(file), ...(opts.mode ? { mode: opts.mode } : {}) }, opts.extra || {});
const dtRef = t => ({ __rl: true, mode: 'id', value: T[t][0], cachedResultName: T[t][1] });
const dtGet = (name, pos, t, conds, extra = {}) => N(name, 'n8n-nodes-base.dataTable', 1, pos, { operation: 'get', dataTableId: dtRef(t), matchType: 'allConditions', filters: { conditions: conds }, returnAll: true }, { alwaysOutputData: true, ...extra });
const SCHEMA = {
  inbox: ['chat_id:string', 'msg_id:string', 'kind:string', 'r2_key:string', 'mime:string', 'bytes:number', 'text:string', 'media_group:string', 'used_by:string', 'created_ms:number'],
  posts: ['draft_id:string', 'chat_id:string', 'status:string', 'theme:string', 'image_mode:string', 'product_ids:string', 'product_json:string', 'caption:string', 'media_json:string', 'notes:string', 'schedule_ms:number', 'fb_post_id:string', 'permalink:string', 'error:string', 'attempts:number', 'created_ms:number', 'updated_ms:number'],
  watch: ['post_id:string', 'page_id:string', 'source:string', 'note:string', 'last_activity:string', 'active:boolean'],
};
const dtUpsert = (name, pos, t, key, values, extra = {}) => N(name, 'n8n-nodes-base.dataTable', 1, pos, {
  operation: 'upsert', dataTableId: dtRef(t), matchType: 'allConditions', filters: { conditions: [{ keyName: key, keyValue: values[key] }] },
  columns: { mappingMode: 'defineBelow', value: values, matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false,
    schema: SCHEMA[t].map(s => { const [id, type] = s.split(':'); return { id, displayName: id, required: false, defaultMatch: false, display: true, type, readOnly: false, removed: !(id in values) }; }) },
  options: {} }, extra);
const allCols = (t, src) => Object.fromEntries(SCHEMA[t].map(s => s.split(':')[0]).map(c => [c, '={{ ' + src + '.' + c + ' }}']));
const tgCred = () => (CRED.telegram ? { credentials: { telegramApi: CRED.telegram } } : {});
const KB = rows => ({ replyMarkup: 'inlineKeyboard', inlineKeyboard: { rows: rows.map(r => ({ row: { buttons: r.map(([text, data]) => ({ text, additionalFields: { callback_data: data } })) } })) } });
const tgSend = (name, pos, chat, text, keyboard) => N(name, 'n8n-nodes-base.telegram', 1.2, pos, { chatId: chat, text, ...(keyboard ? KB(keyboard) : {}), additionalFields: { appendAttribution: false, disable_web_page_preview: true } }, { onError: 'continueRegularOutput', ...tgCred() });
const s3Up = (name, pos, key) => N(name, 'n8n-nodes-base.s3', 1, pos, { operation: 'upload', bucketName: BUCKET, fileName: key, binaryData: true, binaryPropertyName: 'data', additionalFields: {} }, { credentials: CRED.r2, onError: 'continueRegularOutput' });
const s3Down = (name, pos, key, extra = {}) => N(name, 'n8n-nodes-base.s3', 1, pos, { operation: 'download', bucketName: BUCKET, fileKey: key, binaryPropertyName: 'data' }, { credentials: CRED.r2, onError: 'continueRegularOutput', ...extra });
const IF = (name, pos, leftExpr) => N(name, 'n8n-nodes-base.if', 2.2, pos, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: uid(name + 'c'), leftValue: leftExpr, rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} });
const SW = (name, pos, expr, keys) => N(name, 'n8n-nodes-base.switch', 3.2, pos, { rules: { values: keys.map(k => ({ conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }, conditions: [{ id: uid(name + k), leftValue: expr, rightValue: k, operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: k })) }, options: {} });
const CHAT = "={{ $json.chat_id }}";
const btnChat = "={{ $('TG: đọc nút').first().json.chat_id }}";
const btnDraft = "={{ $('TG: đọc nút').first().json.draft_id }}";
const anyChat = "={{ $('TG: đọc nút').isExecuted ? $('TG: đọc nút').first().json.chat_id : ($('TG: đọc tin').isExecuted ? $('TG: đọc tin').first().json.chat_id : 'test') }}";

// ===== Lane 0: trigger + cấu hình =====
N('TG: nhận tin (bot Content)', 'n8n-nodes-base.telegramTrigger', 1.2, [X(0), Y(0)], { updates: ['message', 'callback_query'], additionalFields: {} }, { webhookId: uid('tgwebhook'), ...tgCred() });
N('Lịch: đăng bài đến giờ (5 phút)', 'n8n-nodes-base.scheduleTrigger', 1.2, [X(0), Y(2)], { rule: { interval: [{ field: 'minutes', minutesInterval: 5 }] } });
N('Lịch: nhắc dịp lễ (8h05)', 'n8n-nodes-base.scheduleTrigger', 1.2, [X(0), Y(4)], { rule: { interval: [{ field: 'cronExpression', expression: '5 8 * * *' }] } });
N('Chạy thử bằng tay', 'n8n-nodes-base.manualTrigger', 1, [X(0), Y(6)], {});
jsNode('Cấu hình', [X(1), Y(3)], '00-cau-hinh.js');
for (const t of ['TG: nhận tin (bot Content)', 'Lịch: đăng bài đến giờ (5 phút)', 'Lịch: nhắc dịp lễ (8h05)', 'Chạy thử bằng tay']) C(t, 'Cấu hình');
SW('Việc gì?', [X(2), Y(3)], '={{ $json.route }}', ['msg', 'btn', 'post_due', 'occ', 'test']);
C('Cấu hình', 'Việc gì?');

// ===== Lane A (y 0..2): tin nhắn → tư liệu =====
jsNode('TG: đọc tin', [X(3), Y(-4)], '10-tg-doc-tin.js'); C('Việc gì?', 'TG: đọc tin', 0);
SW('Tin loại gì?', [X(4), Y(-4)], '={{ $json.act }}', ['media', 'note', 'reply', 'drop']); C('TG: đọc tin', 'Tin loại gì?');
N('TG: tải file', 'n8n-nodes-base.telegram', 1.2, [X(5), Y(-5)], { resource: 'file', fileId: '={{ $json.file_id }}', download: true, additionalFields: {} }, { onError: 'continueRegularOutput', ...tgCred() });
C('Tin loại gì?', 'TG: tải file', 0);
jsNode('Tư liệu: gắn thông tin', [X(6), Y(-5)], '11-tu-lieu-gan.js'); C('TG: tải file', 'Tư liệu: gắn thông tin');
IF('Tải được file?', [X(7), Y(-5)], '={{ $json.ok }}'); C('Tư liệu: gắn thông tin', 'Tải được file?');
s3Up('Tư liệu: lưu R2', [X(8), Y(-5)], '={{ $json.r2_key }}'); C('Tải được file?', 'Tư liệu: lưu R2', 0);
const M = "$('Tư liệu: gắn thông tin').item.json";
dtUpsert('Tư liệu: ghi inbox', [X(9), Y(-5)], 'inbox', 'msg_id', { chat_id: `={{ ${M}.chat_id }}`, msg_id: `={{ ${M}.msg_id }}`, kind: `={{ ${M}.kind }}`, r2_key: `={{ ${M}.r2_key }}`, mime: `={{ ${M}.mime }}`, bytes: `={{ ${M}.bytes || 0 }}`, text: `={{ ${M}.text }}`, media_group: `={{ ${M}.media_group }}`, used_by: '', created_ms: '={{ Date.now() }}' });
C('Tư liệu: lưu R2', 'Tư liệu: ghi inbox');
jsNode('Tư liệu: báo đã nhận?', [X(10), Y(-5)], '12-bao-da-nhan.js'); C('Tư liệu: ghi inbox', 'Tư liệu: báo đã nhận?');
jsNode('Thử: sang soạn bài', [X(10), Y(-6)], '96-thu-sang-soan.js'); C('Tư liệu: ghi inbox', 'Thử: sang soạn bài');
dtUpsert('Tư liệu: ghi ghi chú', [X(5), Y(-3.5)], 'inbox', 'msg_id', { chat_id: '={{ $json.chat_id }}', msg_id: '={{ $json.msg_id }}', kind: '={{ $json.kind }}', r2_key: '', mime: '', bytes: 0, text: '={{ $json.text }}', media_group: '', used_by: '', created_ms: '={{ Date.now() }}' });
C('Tin loại gì?', 'Tư liệu: ghi ghi chú', 1);
N('Ghi chú: trả lời', 'n8n-nodes-base.code', 2, [X(6), Y(-3.5)], { jsCode: "const j = $('TG: đọc tin').first().json;\nreturn [{ json: { chat_id: j.chat_id, reply: j.reply } }];" });
C('Tư liệu: ghi ghi chú', 'Ghi chú: trả lời');

// Trả lời chung
tgSend('TG: trả lời', [X(12), Y(-2)], CHAT, '={{ $json.reply }}');
tgSend('TG: trả lời + nút Soạn bài', [X(12), Y(-4)], CHAT, '={{ $json.reply }}', [[['✍️ Soạn bài', 'c||'], ['🗑 Bỏ tư liệu', 'x0||']]]);
C('Tư liệu: báo đã nhận?', 'TG: trả lời + nút Soạn bài');
C('Ghi chú: trả lời', 'TG: trả lời + nút Soạn bài');
C('Tin loại gì?', 'TG: trả lời', 2);
N('Tải lỗi: trả lời', 'n8n-nodes-base.code', 2, [X(8), Y(-4)], { jsCode: "return $input.all().filter(i => i.json.chat_id !== 'test').map(i => ({ json: { chat_id: i.json.chat_id, reply: i.json.reply } }));" });
C('Tải được file?', 'Tải lỗi: trả lời', 1); C('Tải lỗi: trả lời', 'TG: trả lời');

// Bỏ tư liệu (/bo, nút 🗑)
dtGet('Bỏ tư liệu: lấy tư liệu', [X(5), Y(-2)], 'inbox', [{ keyName: 'chat_id', keyValue: anyChat }]);
C('Tin loại gì?', 'Bỏ tư liệu: lấy tư liệu', 3);
jsNode('Bỏ tư liệu: đánh dấu', [X(6), Y(-1.5)], '80-bo-tu-lieu.js'); C('Bỏ tư liệu: lấy tư liệu', 'Bỏ tư liệu: đánh dấu');
jsNode('Bỏ tư liệu: trả lời', [X(6), Y(-2.5)], '81-bo-tu-lieu-tra-loi.js'); C('Bỏ tư liệu: lấy tư liệu', 'Bỏ tư liệu: trả lời');
dtUpsert('Tư liệu: đánh dấu đã dùng', [X(7), Y(-1.5)], 'inbox', 'msg_id', { msg_id: '={{ $json.msg_id }}', used_by: '={{ $json.used_by }}' });
C('Bỏ tư liệu: đánh dấu', 'Tư liệu: đánh dấu đã dùng'); C('Bỏ tư liệu: trả lời', 'TG: trả lời');

// Chạy thử
jsNode('Thử: giả lập tư liệu', [X(3), Y(-7)], '95-thu-gia-lap.js'); C('Việc gì?', 'Thử: giả lập tư liệu', 4);
N('Thử: tải ảnh mẫu', 'n8n-nodes-base.httpRequest', 4.2, [X(4), Y(-7)], { url: '={{ $json.url }}', options: { response: { response: { responseFormat: 'file' } }, timeout: 60000 } }, { onError: 'continueRegularOutput' });
C('Thử: giả lập tư liệu', 'Thử: tải ảnh mẫu'); C('Thử: tải ảnh mẫu', 'Tư liệu: gắn thông tin');

// ===== Lane B: nút bấm =====
jsNode('TG: đọc nút', [X(3), Y(1)], '20-tg-doc-nut.js'); C('Việc gì?', 'TG: đọc nút', 1);
N('TG: đáp nút', 'n8n-nodes-base.telegram', 1.2, [X(4), Y(1)], { resource: 'callback', operation: 'answerQuery', queryId: '={{ $json.query_id }}', additionalFields: { text: '={{ $json.answer }}' } }, { onError: 'continueRegularOutput', ...tgCred() });
C('TG: đọc nút', 'TG: đáp nút');
N('Nút gì?', 'n8n-nodes-base.switch', 3.2, [X(5), Y(1)], { rules: { values: [
  ['compose', ['c']], ['rewrite', ['r']], ['image', ['o', 'l', 'e']], ['post', ['p', 'f']], ['schedule', ['s', 'x']], ['drop', ['x0']],
].map(([k, acts]) => ({ conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: uid('btn' + k), leftValue: `={{ ${JSON.stringify(acts)}.includes($('TG: đọc nút').first().json.act) }}`, rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, renameOutput: true, outputKey: k })) }, options: {} });
C('TG: đáp nút', 'Nút gì?');
C('Nút gì?', 'Bỏ tư liệu: lấy tư liệu', 5);

// ===== Lane C: soạn bài =====
dtGet('Soạn: tư liệu của chat', [X(6), Y(0)], 'inbox', [{ keyName: 'chat_id', keyValue: anyChat }], { executeOnce: true });
C('Nút gì?', 'Soạn: tư liệu của chat', 0); C('Thử: sang soạn bài', 'Soạn: tư liệu của chat');
dtGet('Bài: đọc (viết lại)', [X(6), Y(1)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }], { executeOnce: true });
C('Nút gì?', 'Bài: đọc (viết lại)', 1);
N('Catalog: sản phẩm opalina.vn', 'n8n-nodes-base.httpRequest', 4.2, [X(7), Y(0.5)], { url: 'https://opalina.vn/wp-json/wc/store/v1/products', sendQuery: true, queryParameters: { parameters: [{ name: 'per_page', value: '100' }] }, options: { timeout: 30000, response: { response: { neverError: true } } } }, { executeOnce: true, onError: 'continueRegularOutput', alwaysOutputData: true });
C('Soạn: tư liệu của chat', 'Catalog: sản phẩm opalina.vn'); C('Bài: đọc (viết lại)', 'Catalog: sản phẩm opalina.vn');
jsNode('Soạn: chuẩn bị', [X(8), Y(0.5)], '30-soan-chuan-bi.js', { inject: ['OCC', 'THEME_KIT'] }); C('Catalog: sản phẩm opalina.vn', 'Soạn: chuẩn bị');
IF('Có tư liệu?', [X(9), Y(0.5)], '={{ !$json.empty }}'); C('Soạn: chuẩn bị', 'Có tư liệu?'); C('Có tư liệu?', 'TG: trả lời', 1);
IF('Cần đọc ảnh?', [X(10), Y(0.5)], '={{ $json.needVision }}'); C('Có tư liệu?', 'Cần đọc ảnh?', 0);
s3Down('R2: tải ảnh bìa (nhận mẫu)', [X(11), Y(0)], '={{ $json.cover_key }}'); C('Cần đọc ảnh?', 'R2: tải ảnh bìa (nhận mẫu)', 0);
jsNode('Soạn: gắn ảnh', [X(12), Y(0)], '31-soan-gan-anh.js'); C('R2: tải ảnh bìa (nhận mẫu)', 'Soạn: gắn ảnh');
N('Hermes: viết bài', 'n8n-nodes-base.httpRequest', 4.2, [X(13), Y(0.5)], { method: 'POST', url: HERMES_URL, authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json',
  jsonBody: '={{ JSON.stringify({ model: "opalina_cskh", messages: $json.messages, temperature: 0.7, max_tokens: 900 }) }}', options: { timeout: 240000, response: { response: { neverError: true } } } },
  { credentials: CRED.hermes, onError: 'continueRegularOutput', alwaysOutputData: true });
C('Soạn: gắn ảnh', 'Hermes: viết bài'); C('Cần đọc ảnh?', 'Hermes: viết bài', 1);
jsNode('Kiểm bài', [X(14), Y(0.5)], '32-kiem-bai.js'); C('Hermes: viết bài', 'Kiểm bài');
jsNode('Soạn: tư liệu đã dùng', [X(15), Y(-0.5)], '33-danh-dau-da-dung.js'); C('Kiểm bài', 'Soạn: tư liệu đã dùng'); C('Soạn: tư liệu đã dùng', 'Tư liệu: đánh dấu đã dùng');

// ===== Lane D: ảnh =====
dtGet('Bài: đọc (đổi ảnh)', [X(6), Y(2)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }], { executeOnce: true }); C('Nút gì?', 'Bài: đọc (đổi ảnh)', 2);
jsNode('Ảnh: đổi chế độ', [X(7), Y(2)], '40-anh-doi-che-do.js', { inject: ['OCC', 'THEME_KIT'] }); C('Bài: đọc (đổi ảnh)', 'Ảnh: đổi chế độ');
jsNode('Ảnh: chuẩn bị', [X(15), Y(1.5)], '41-anh-chuan-bi.js', { inject: ['THEME_KIT'] }); C('Kiểm bài', 'Ảnh: chuẩn bị'); C('Ảnh: đổi chế độ', 'Ảnh: chuẩn bị');
IF('Sửa ảnh?', [X(16), Y(1.5)], '={{ $json._edit }}'); C('Ảnh: chuẩn bị', 'Sửa ảnh?');
s3Down('R2: tải ảnh bìa', [X(17), Y(1)], '={{ $json._cover }}'); C('Sửa ảnh?', 'R2: tải ảnh bìa', 0);
jsNode('Ảnh: data URL', [X(18), Y(1)], '42-anh-data-url.js'); C('R2: tải ảnh bìa', 'Ảnh: data URL');
const imgBody = model => `={{ JSON.stringify({ model: ${model}, prompt: $('Ảnh: data URL').first().json.prompt, image: $('Ảnh: data URL').first().json.image, size: $('Ảnh: data URL').first().json.size, quality: $('Ảnh: data URL').first().json.quality, output_format: "jpeg", response_format: "b64_json" }) }}`;
// Khóa 9router: hiện workflow CSKH để khóa trong header node (chưa có credential). Repo chỉ giữ chỗ __COPY_9ROUTER_AUTH__;
// script đẩy lên n8n (scripts/n8n-push.js) chép header Authorization từ node "AI Fallback CSKH (9router)" vào đây.
const imgNode = (name, pos, model) => N(name, 'n8n-nodes-base.httpRequest', 4.2, pos, { method: 'POST', url: ROUTER_IMG, sendHeaders: true, headerParameters: { parameters: [{ name: 'Authorization', value: '__COPY_9ROUTER_AUTH__' }] }, sendBody: true, specifyBody: 'json', jsonBody: imgBody(model), options: { timeout: 240000, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput', alwaysOutputData: true });
imgNode('Ảnh: gọi model (9router)', [X(19), Y(1)], "$('Ảnh: data URL').first().json.model"); C('Ảnh: data URL', 'Ảnh: gọi model (9router)');
IF('Model trả ảnh?', [X(20), Y(1)], '={{ !!($json.data && $json.data[0] && $json.data[0].b64_json) }}'); C('Ảnh: gọi model (9router)', 'Model trả ảnh?');
imgNode('Ảnh: gọi model dự phòng', [X(21), Y(1.6)], "$('Ảnh: data URL').first().json.fallback"); C('Model trả ảnh?', 'Ảnh: gọi model dự phòng', 1);
jsNode('Ảnh: lấy kết quả', [X(22), Y(1)], '43-anh-lay-ket-qua.js'); C('Model trả ảnh?', 'Ảnh: lấy kết quả', 0); C('Ảnh: gọi model dự phòng', 'Ảnh: lấy kết quả');
IF('Có ảnh mới?', [X(23), Y(1)], '={{ $json._ok }}'); C('Ảnh: lấy kết quả', 'Có ảnh mới?');
s3Up('R2: lưu ảnh đã sửa', [X(24), Y(0.6)], '={{ $json._key }}'); C('Có ảnh mới?', 'R2: lưu ảnh đã sửa', 0);
jsNode('Ảnh: ghi vào bài', [X(25), Y(1.5)], '44-anh-ghi-vao-bai.js'); C('R2: lưu ảnh đã sửa', 'Ảnh: ghi vào bài'); C('Có ảnh mới?', 'Ảnh: ghi vào bài', 1); C('Sửa ảnh?', 'Ảnh: ghi vào bài', 1);

// ===== Lane E: lưu + xem trước =====
dtUpsert('Bài: lưu bản xem trước', [X(26), Y(1.5)], 'posts', 'draft_id', allCols('posts', '$json'));
C('Ảnh: ghi vào bài', 'Bài: lưu bản xem trước');
jsNode('Xem trước: chuẩn bị', [X(27), Y(1.5)], '50-xem-truoc.js'); C('Bài: lưu bản xem trước', 'Xem trước: chuẩn bị');
IF('Có ảnh xem trước?', [X(28), Y(1.5)], "={{ !!$json.preview_key }}"); C('Xem trước: chuẩn bị', 'Có ảnh xem trước?');
s3Down('R2: tải ảnh xem trước', [X(29), Y(1)], '={{ $json.preview_key }}'); C('Có ảnh xem trước?', 'R2: tải ảnh xem trước', 0);
N('TG: gửi ảnh xem trước', 'n8n-nodes-base.telegram', 1.2, [X(30), Y(1)], { operation: 'sendPhoto', chatId: "={{ $('Xem trước: chuẩn bị').first().json.chat_id }}", binaryData: true, binaryPropertyName: 'data', additionalFields: { caption: "={{ $('Xem trước: chuẩn bị').first().json.photo_caption }}" } }, { onError: 'continueRegularOutput', ...tgCred() });
C('R2: tải ảnh xem trước', 'TG: gửi ảnh xem trước');
const P = "$('Xem trước: chuẩn bị').first().json";
tgSend('TG: gửi bài + nút duyệt', [X(31), Y(1.5)], `={{ ${P}.chat_id }}`, `={{ ${P}.text }}`, [
  [['✅ Đăng ngay', `={{ 'p|' + ${P}.draft_id }}`], ['🕚 11:30', `={{ 's|' + ${P}.draft_id + '|1' }}`], ['🕗 20:00', `={{ 's|' + ${P}.draft_id + '|2' }}`]],
  [['🖼 Ảnh gốc', `={{ 'o|' + ${P}.draft_id }}`], ['✨ Ảnh nhẹ', `={{ 'l|' + ${P}.draft_id }}`], ['🎨 Ảnh dịp lễ', `={{ 'e|' + ${P}.draft_id }}`]],
  [['♻️ Viết lại', `={{ 'r|' + ${P}.draft_id }}`], ['❌ Hủy', `={{ 'x|' + ${P}.draft_id }}`]],
]);
C('TG: gửi ảnh xem trước', 'TG: gửi bài + nút duyệt'); C('Có ảnh xem trước?', 'TG: gửi bài + nút duyệt', 1);

// ===== Lane F: lên lịch / hủy =====
dtGet('Bài: đọc (lịch/hủy)', [X(6), Y(4)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }], { executeOnce: true }); C('Nút gì?', 'Bài: đọc (lịch/hủy)', 4);
jsNode('Bài: đặt lịch / hủy', [X(7), Y(4)], '70-bai-lich-huy.js'); C('Bài: đọc (lịch/hủy)', 'Bài: đặt lịch / hủy');
IF('Đổi được?', [X(8), Y(4)], '={{ !$json._skip }}'); C('Bài: đặt lịch / hủy', 'Đổi được?');
dtUpsert('Bài: ghi lịch / hủy', [X(9), Y(3.6)], 'posts', 'draft_id', { draft_id: '={{ $json.draft_id }}', status: '={{ $json.status }}', schedule_ms: '={{ $json.schedule_ms }}', updated_ms: '={{ $json.updated_ms }}' });
C('Đổi được?', 'Bài: ghi lịch / hủy', 0);
N('Lịch/hủy: trả lời', 'n8n-nodes-base.code', 2, [X(10), Y(4)], { jsCode: "const j = $('Bài: đặt lịch / hủy').first().json;\nreturn [{ json: { chat_id: j.chat_id || $('TG: đọc nút').first().json.chat_id, reply: j.reply } }];" });
C('Bài: ghi lịch / hủy', 'Lịch/hủy: trả lời'); C('Đổi được?', 'Lịch/hủy: trả lời', 1); C('Lịch/hủy: trả lời', 'TG: trả lời');

// ===== Lane G: đăng =====
dtGet('Đăng: bài đã lên lịch', [X(3), Y(6)], 'posts', [{ keyName: 'status', keyValue: 'scheduled' }]); C('Việc gì?', 'Đăng: bài đã lên lịch', 2);
dtGet('Bài: đọc (đăng)', [X(6), Y(5.2)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }], { executeOnce: true }); C('Nút gì?', 'Bài: đọc (đăng)', 3);
jsNode('Đăng: chọn bài', [X(7), Y(6)], '60-dang-chon-bai.js'); C('Đăng: bài đã lên lịch', 'Đăng: chọn bài'); C('Bài: đọc (đăng)', 'Đăng: chọn bài');
IF('Đăng được?', [X(8), Y(6)], '={{ !$json._skip }}'); C('Đăng: chọn bài', 'Đăng được?');
N('Đăng: trả lời không đăng', 'n8n-nodes-base.code', 2, [X(9), Y(6.8)], { jsCode: "const j = $input.first().json;\nreturn [{ json: { chat_id: j.chat_id, reply: j.reply } }];" });
C('Đăng được?', 'Đăng: trả lời không đăng', 1); C('Đăng: trả lời không đăng', 'TG: trả lời');
dtUpsert('Đăng: khóa bài', [X(9), Y(6)], 'posts', 'draft_id', { draft_id: '={{ $json.draft_id }}', status: 'posting', attempts: '={{ Number($json.attempts || 0) + 1 }}', updated_ms: '={{ Date.now() }}' });
C('Đăng được?', 'Đăng: khóa bài', 0);
dtGet('Page: lấy token', [X(10), Y(6)], 'pages', [{ keyName: 'page_id', keyValue: "={{ $('Cấu hình').first().json.pageId }}" }], { executeOnce: true }); C('Đăng: khóa bài', 'Page: lấy token');
jsNode('Đăng: danh sách media', [X(11), Y(6)], '61-dang-danh-sach-media.js'); C('Page: lấy token', 'Đăng: danh sách media');
SW('Đăng loại gì?', [X(12), Y(6)], '={{ $json.kind }}', ['photo', 'video', 'text', 'dry']); C('Đăng: danh sách media', 'Đăng loại gì?');
s3Down('R2: tải ảnh đăng', [X(13), Y(5.4)], '={{ $json.key }}'); C('Đăng loại gì?', 'R2: tải ảnh đăng', 0);
s3Down('R2: tải video đăng', [X(13), Y(6.6)], '={{ $json.key }}'); C('Đăng loại gì?', 'R2: tải video đăng', 1);
const TOKEN = "={{ $('Page: lấy token').first().json.access_token }}";
const GV = "$('Cấu hình').first().json.graphVersion", PG = "$('Cấu hình').first().json.pageId";
N('FB: tải ảnh lên (ẩn)', 'n8n-nodes-base.httpRequest', 4.2, [X(14), Y(5.4)], { method: 'POST', url: `={{ 'https://graph.facebook.com/' + ${GV} + '/' + ${PG} + '/photos' }}`, sendQuery: true, queryParameters: { parameters: [{ name: 'access_token', value: TOKEN }] }, sendBody: true, contentType: 'multipart-form-data', bodyParameters: { parameters: [{ name: 'published', value: 'false' }, { parameterType: 'formBinaryData', name: 'source', inputDataFieldName: 'data' }] }, options: { timeout: 120000, batching: { batch: { batchSize: 1, batchInterval: 300 } }, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput' });
C('R2: tải ảnh đăng', 'FB: tải ảnh lên (ẩn)');
jsNode('FB: gom ảnh', [X(15), Y(5.4)], '62-fb-gom-anh.js'); C('FB: tải ảnh lên (ẩn)', 'FB: gom ảnh'); C('Đăng loại gì?', 'FB: gom ảnh', 2);
IF('Ảnh lên đủ?', [X(16), Y(5.4)], '={{ $json._ok }}'); C('FB: gom ảnh', 'Ảnh lên đủ?');
N('FB: đăng bài', 'n8n-nodes-base.httpRequest', 4.2, [X(17), Y(5.2)], { method: 'POST', url: `={{ 'https://graph.facebook.com/' + ${GV} + '/' + ${PG} + '/feed' }}`, sendQuery: true, queryParameters: { parameters: [{ name: 'access_token', value: TOKEN }] }, sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify($json.body) }}', options: { timeout: 60000, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput' });
C('Ảnh lên đủ?', 'FB: đăng bài', 0);
N('FB: đăng video', 'n8n-nodes-base.httpRequest', 4.2, [X(14), Y(6.6)], { method: 'POST', url: `={{ 'https://graph-video.facebook.com/' + ${GV} + '/' + ${PG} + '/videos' }}`, sendQuery: true, queryParameters: { parameters: [{ name: 'access_token', value: TOKEN }] }, sendBody: true, contentType: 'multipart-form-data', bodyParameters: { parameters: [{ name: 'description', value: "={{ $('Đăng: chọn bài').first().json.caption }}" }, { parameterType: 'formBinaryData', name: 'source', inputDataFieldName: 'data' }] }, options: { timeout: 600000, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput' });
C('R2: tải video đăng', 'FB: đăng video');
jsNode('Đăng: kết quả', [X(18), Y(6)], '63-dang-ket-qua.js'); C('FB: đăng bài', 'Đăng: kết quả'); C('FB: đăng video', 'Đăng: kết quả'); C('Ảnh lên đủ?', 'Đăng: kết quả', 1); C('Đăng loại gì?', 'Đăng: kết quả', 3);
dtUpsert('Bài: ghi kết quả đăng', [X(19), Y(6)], 'posts', 'draft_id', { draft_id: '={{ $json.draft_id }}', status: '={{ $json.status }}', fb_post_id: '={{ $json.fb_post_id }}', permalink: '={{ $json.permalink }}', error: '={{ $json.error }}', updated_ms: '={{ $json.updated_ms }}' });
C('Đăng: kết quả', 'Bài: ghi kết quả đăng');
IF('Theo dõi comment?', [X(20), Y(6)], "={{ $('Đăng: kết quả').first().json.watch }}"); C('Bài: ghi kết quả đăng', 'Theo dõi comment?');
const R = "$('Đăng: kết quả').first().json";
dtUpsert('Bài theo dõi: thêm bài mới đăng', [X(21), Y(5.6)], 'watch', 'post_id', { post_id: `={{ ${R}.post_id }}`, page_id: `={{ ${R}.page_id }}`, source: 'content', note: `={{ ${R}.note }}`, last_activity: `={{ ${R}.last_activity }}`, active: '={{ true }}' });
C('Theo dõi comment?', 'Bài theo dõi: thêm bài mới đăng', 0);
N('Đăng: tin báo', 'n8n-nodes-base.code', 2, [X(22), Y(6)], { jsCode: `const j = ${R};\nreturn [{ json: { chat_id: j.chat_id, reply: j.reply, failed: j.status !== 'posted', draft_id: j.draft_id } }];` });
C('Bài theo dõi: thêm bài mới đăng', 'Đăng: tin báo'); C('Theo dõi comment?', 'Đăng: tin báo', 1);
IF('Đăng lỗi?', [X(23), Y(6)], '={{ $json.failed }}'); C('Đăng: tin báo', 'Đăng lỗi?');
tgSend('TG: báo đăng lỗi', [X(24), Y(5.6)], CHAT, '={{ $json.reply }}', [[['🔁 Thử đăng lại', "={{ 'f|' + $json.draft_id }}"], ['❌ Hủy', "={{ 'x|' + $json.draft_id }}"]]]);
C('Đăng lỗi?', 'TG: báo đăng lỗi', 0); C('Đăng lỗi?', 'TG: trả lời', 1);

// ===== Lane H: nhắc dịp =====
jsNode('Lịch dịp: hôm nay', [X(3), Y(8)], '90-lich-dip.js', { inject: ['OCC'] }); C('Việc gì?', 'Lịch dịp: hôm nay', 3); C('Lịch dịp: hôm nay', 'TG: trả lời');

// Viết lại → nối vào soạn bài
// (Bài: đọc (viết lại) đã nối vào Catalog ở trên.)

// ===== Ghi chú =====
const note = (name, pos, w, h, content) => nodes.push({ id: uid(name), name, type: 'n8n-nodes-base.stickyNote', typeVersion: 1, position: pos, parameters: { content, width: w, height: h } });
note('Ghi chú: Content Studio', [X(-3), Y(-7)], 620, 900, fs.readFileSync(path.join(here, 'STICKY.md'), 'utf8'));

const wf = { name: '▶️ Opalina: Content Studio Page (Telegram → Facebook)', nodes, connections: conns, settings: { executionOrder: 'v1', binaryMode: 'separate', timezone: 'Asia/Ho_Chi_Minh', saveManualExecutions: true, callerPolicy: 'workflowsFromSameOwner' }, pinData: {} };
// Kiểm nối dây: mọi đích phải tồn tại
const names = new Set(nodes.map(n => n.name));
for (const [f, o] of Object.entries(conns)) { if (!names.has(f)) throw new Error('Thiếu node nguồn ' + f); for (const outs of o.main) for (const c of outs) if (!names.has(c.node)) throw new Error('Thiếu node đích ' + c.node); }
if (names.size !== nodes.length) throw new Error('Trùng tên node');
fs.writeFileSync(path.join(here, 'workflow.json'), JSON.stringify(wf, null, 1) + '\n');
fs.writeFileSync('/tmp/cs-workflow.min.json', JSON.stringify(wf));
console.log('OK', nodes.length, 'node →', path.relative(root, path.join(here, 'workflow.json')));
