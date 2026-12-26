// Dựng workflow n8n "Opalina: Content Studio Page" từ code/*.js + data/*.json.
//   node n8n/content-studio/build.mjs            → ghi n8n/content-studio/workflow.json
// Sửa code trong code/*.js (không sửa trong n8n rồi quên chép về), build lại, import/cập nhật bằng scripts/n8n-push.js.
// File JSON KHÔNG chứa khóa: credential được tham chiếu theo id/tên; khóa 9router nằm trong credential, xem CRED dưới đây.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { gianNode } from './sap-xep.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '../..');
const code = f => fs.readFileSync(path.join(here, 'code', f), 'utf8');
// occasions.json sinh từ telebot-shop; occasions-them.json là các dịp âm lịch bot có thêm (Vía Thần Tài, Thất Tịch, Vu Lan).
const OCC = ['occasions', 'occasions-them'].flatMap(f => JSON.parse(fs.readFileSync(path.join(root, 'data/' + f + '.json'), 'utf8'))).sort((a, b) => a.starts_ms - b.starts_ms)
  .map(o => ({ key: o.key, theme: o.theme, label: o.label, kind: o.kind, icon: o.icon, date: o.date, starts_ms: o.starts_ms, ends_ms: o.ends_ms, title: o.title, pitch: o.pitch }));
const KIT = JSON.parse(fs.readFileSync(path.join(root, 'data/theme-kit.json'), 'utf8')); delete KIT._doc;
const CANH = JSON.parse(fs.readFileSync(path.join(root, 'data/canh-dip.json'), 'utf8')); delete CANH._doc; // cảnh cho bài chuyển dịp (da-viet.js), chỉ node soạn bài cần
// Bản gọn cho các node chỉ cần tên dịp và tên kiểu trang trí; node viết bài và node ảnh dùng bản đủ ('THEME_KIT+').
const KIT_GON = Object.fromEntries(Object.entries(KIT).map(([k, v]) => [k, { name: v.name, ...(v.kieu ? { kieu: v.kieu.map(({ ma, ten, tu }) => ({ ma, ten, tu })) } : {}) }]));
// OCC gọn: chỉ 2 năm tới, mảng [key, theme, label, kind, icon, date, startsSec, endsSec, title]; pitch theo theme.
const horizon = Date.now() + 730 * 86400e3;
const OCC_ROWS = OCC.filter(o => o.starts_ms < horizon).map(o => [o.key, o.theme, o.label, o.kind, o.icon, o.date, o.starts_ms / 1000, o.ends_ms / 1000, o.title]);
const PITCH = Object.fromEntries(OCC.map(o => [o.theme, o.pitch]));
const COVER = ['cover-kit', 'cover-font', 'logo'].map(f => { const d = JSON.parse(fs.readFileSync(path.join(root, 'data/' + f + '.json'), 'utf8')); delete d._doc; return JSON.stringify(d); });
const WEB = (() => { const d = JSON.parse(fs.readFileSync(path.join(root, 'data/web-standard.json'), 'utf8')); delete d._doc; return JSON.stringify(d); })();
const LENH = (() => { const d = JSON.parse(fs.readFileSync(path.join(root, 'data/lenh-web.json'), 'utf8')); delete d._doc; return d; })();
const LENH_BO = JSON.parse(fs.readFileSync(path.join(root, 'data/soan-web.json'), 'utf8')).lenh;
// Mỗi tệp dùng chung chỉ chèn một lần, đúng thứ tự phụ thuộc. Khóa → tệp cần có.
const CAN = { uuDai: ['uu-dai'], bai: ['uu-dai', 'bai'], gio: ['gio'], web: ['uu-dai', 'web-chuan'], kieu: ['dai-gia', 'kieu'], bia: ['dai-gia', 'kieu', 'bia'], suaBai: ['uu-dai', 'gio', 'dai-gia', 'kieu', 'sua-bai'], veBia: ['uu-dai', 'dai-gia', 'bia', 've-bia', 'hoa-tiet'], styles: ['styles', 'nguoi-nhan'], nguoiNhan: ['nguoi-nhan'], inbox: ['inbox'], boCho: ['uu-dai', 'bai', 'inbox', 'bo-cho'], don: ['uu-dai', 'bai', 'dai-gia', 'kieu', 'bia', 'don'], tepWeb: ['uu-dai', 'bai', 'tu-lieu-web'], danhMuc: ['danh-muc'], phanLoai: ['phan-loai'], spWeb: ['sp-web'], giaWeb: ['gia-web'], banSua: ['ban-sua'], cheo: ['cheo'], tuLieuWeb: ['uu-dai', 'bai', 'dai-gia', 'kieu', 'bia', 'inbox', 'tu-lieu', 'tu-lieu-web'], veBang: ['ve-bia'], dash: ['dash'], luatChu: ['luat-chu'], caiDat: ['cai-dat'], tuLieu: ['uu-dai', 'bai', 'gio', 'inbox', 'bo-cho', 'tu-lieu'], the: ['uu-dai', 'the-su-kien'], chuyenDip: ['uu-dai', 'chuyen-dip'], daViet: ['uu-dai', 'bai', 'dai-gia', 'kieu', 'da-viet'], soatKhac: ['da-viet'], xoay: ['uu-dai', 'bai', 'gio', 'the-su-kien', 'xoay'], chienDich: ['uu-dai', 'bai', 'gio', 'the-su-kien', 'xoay', 'chien-dich'], styleDip: ['uu-dai', 'dai-gia', 'kieu', 'style-dip'] };
const THU_TU = ['cai-dat', 'dash', 'uu-dai', 'bai', 'gio', 'web-chuan', 'dai-gia', 'kieu', 'bia', 'sua-bai', 've-bia', 'hoa-tiet', 'styles', 'nguoi-nhan', 'inbox', 'bo-cho', 'tu-lieu', 'tu-lieu-web', 'danh-muc', 'phan-loai', 'sp-web', 'gia-web', 'ban-sua', 'cheo', 'luat-chu', 'don', 'the-su-kien', 'chuyen-dip', 'da-viet', 'xoay', 'chien-dich', 'style-dip'];
const SAU = { 'danh-muc': `\nconst DM_BOT = ${JSON.stringify(JSON.parse(WEB).dm_ten)};`, 'web-chuan': `\nconst WEB = ${WEB};`, 'hoa-tiet': `\nconst COVER_KIT = ${COVER[0]};\nconst COVER_FONT = ${COVER[1]};\nconst LOGO = ${COVER[2]};` };
// Ảnh mẫu mọi style của từng dịp (scripts/gen-style-anh.mjs), Telegram tải thẳng từ GitHub. v đổi theo nội dung ảnh để không hiện ảnh cũ.
const STYLE_ANH = Object.fromEntries(fs.existsSync(path.join(root, 'docs/style')) ? fs.readdirSync(path.join(root, 'docs/style')).filter(f => /^[a-z0-9]+\.jpg$/.test(f)).sort().map(f => [f.slice(0, -4), 'https://raw.githubusercontent.com/tnfsmith/opalina-n8n-hermes-fb/main/docs/style/' + f + '?v=' + crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'docs/style', f))).digest('hex').slice(0, 8)]) : []);
const inject = (src, what) => { const co = new Set(what.flatMap(k => CAN[k] || [])); return THU_TU.filter(f => co.has(f)).map(f => code(f + '.js') + (SAU[f] || '') + '\n').join('') + '// ==== build.mjs chèn: ' + what.join(', ') + ' (sửa data/*.json, không sửa ở đây) ====\n' +
  (what.includes('OCC') ? 'const PITCH = ' + JSON.stringify(PITCH) + ';\nconst OCC = ' + JSON.stringify(OCC_ROWS) + '.map(([key, theme, label, kind, icon, date, s, e, title]) => ({ key, theme, label, kind, icon, date, starts_ms: s * 1000, ends_ms: e * 1000, title, pitch: PITCH[theme] || \'\' }));\n' : '') +
  (what.includes('STYLE_ANH') ? 'const STYLE_ANH = ' + JSON.stringify(STYLE_ANH) + ';\n' : '') +
  (what.includes('CANH') ? 'const CANH = ' + JSON.stringify(CANH) + ';\n' : '') +
  (what.some(k => /^THEME_KIT/.test(k)) ? 'const THEME_KIT = ' + JSON.stringify(what.includes('THEME_KIT+') ? KIT : KIT_GON) + ';\n' : '') + (what.includes('LENH') ? 'const LENH = ' + JSON.stringify(LENH) + ';\nconst LENH_BO = ' + JSON.stringify(LENH_BO) + ';\n' : '') + (co.has('kieu') ? "try { napStyle($('Cấu hình').first().json); } catch {} // style anh bật, tắt, tự tạo (kieu.js); chưa có thì dùng style dựng sẵn\n" : '') + '// ==== hết phần chèn ====\n' + src; };

// ---- ID có sẵn trong n8n.ainextbrain.com (project Personal) ----
const T = { // Data Tables
  inbox: ['3aln5lmWCPnI10E3', 'content_inbox'], posts: ['QM4qP8onotrKcV9j', 'content_posts'],
  lenh: ['__BANG_CONTENT_LENH__', 'content_lenh'], // lệnh từ dashboard; scripts/n8n-push.js tìm bảng theo tên (chưa có thì tạo) rồi thay id
  config: ['__BANG_CONTENT_CONFIG__', 'content_config'], // cài đặt chỉnh trên dashboard; script đẩy tìm hoặc tạo như trên
  xoay: ['__BANG_CONTENT_XOAY__', 'content_xoay'], // lịch đăng lại bài đã đăng (code/xoay.js); script đẩy tìm hoặc tạo như trên
  pages: ['q4nyA0Hw0I5zHTXI', 'fb_pages'], watch: ['GQO3ZP6chLCa0tMB', 'fb_watch_posts'],
};
const CRED = {
  r2: { s3: { id: 'oT7wtrygM578Xfhn', name: 'R2 sp.opalina@gmail.com' } },
  hermes: { httpHeaderAuth: { id: 'tuJpNj3yx6R2ApM3', name: 'Hermes Opalina CSKH (profile opalina_cskh)' } },
  router: { openAiApi: { id: 'Ki4MqjBHeBaCB9M4', name: '9router Opalina (IP LAN)' } }, // loại OpenAI: API Key + Base URL http://192.168.1.201:20128/v1; n8n tự thêm "Bearer"
  wordpress: null, // credential loại "WordPress API" do anh Thái tạo trong n8n (tên gợi ý: WordPress opalina.vn); scripts/n8n-push.js tự gắn
  telegram: null,  // bot riêng cho Content Studio: anh tạo bot + credential, rồi chạy scripts/n8n-set-telegram.js (xem RUNBOOK)
};
const HERMES_URL = 'http://192.168.1.7:8642/p/opalina_cskh/v1/chat/completions';
const ROUTER_CHAT = 'http://192.168.1.201:20128/v1/chat/completions';
const ROUTER_IMG = 'http://192.168.1.201:20128/v1/images/generations?response_format=b64_json';
const KHOA_9ROUTER = { authentication: 'predefinedCredentialType', nodeCredentialType: 'openAiApi' }; // khóa nằm trong credential CRED.router, không ghi trong node
const BUCKET = 'opalina-media';

// Bảng ảnh đánh số chỉ cần chữ số trong bộ chữ của bìa.
const CHU_SO = 'const COVER_FONT = ' + JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(COVER[1]).sans).filter(([k]) => /^\d$/.test(k)))) + ';\n';

const nodes = [], conns = {};
const uid = name => crypto.createHash('md5').update('cs:' + name).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5');
function N(name, type, typeVersion, pos, parameters, extra = {}) { nodes.push({ id: uid(name), name, type, typeVersion, position: pos, parameters, ...extra }); return name; }
function C(from, to, out = 0) { (conns[from] ??= { main: [] }); while (conns[from].main.length <= out) conns[from].main.push([]); conns[from].main[out].push({ node: to, type: 'main', index: 0 }); }
const X = c => 240 * c, Y = r => 160 * r;
const jsNode = (name, pos, file, opts = {}) => N(name, 'n8n-nodes-base.code', 2, pos, { jsCode: opts.inject ? inject(code(file), opts.inject) : code(file), ...(opts.mode ? { mode: opts.mode } : {}) }, opts.extra || {});
const dtRef = t => ({ __rl: true, mode: 'id', value: T[t][0], cachedResultName: T[t][1] });
const dtGet = (name, pos, t, conds, extra = {}) => N(name, 'n8n-nodes-base.dataTable', 1, pos, { operation: 'get', dataTableId: dtRef(t), matchType: 'allConditions', filters: { conditions: conds }, returnAll: true }, { alwaysOutputData: true, ...extra });
const SCHEMA = {
  inbox: ['chat_id:string', 'msg_id:string', 'kind:string', 'r2_key:string', 'mime:string', 'bytes:number', 'text:string', 'media_group:string', 'used_by:string', 'created_ms:number', 'ma_file:string'],
  posts: ['draft_id:string', 'chat_id:string', 'status:string', 'theme:string', 'image_mode:string', 'product_ids:string', 'product_json:string', 'caption:string', 'media_json:string', 'notes:string', 'schedule_ms:number', 'fb_post_id:string', 'permalink:string', 'error:string', 'attempts:number', 'created_ms:number', 'updated_ms:number', 'meta_json:string'],
  lenh: ['ma_lenh:string', 'draft_id:string', 'act:string', 'arg:string', 'ten:string', 'email:string', 'trang_thai:string', 'ket_qua:string', 'bai_moi:string', 'created_ms:number', 'updated_ms:number'],
  xoay: ['ma:string', 'chat_id:string', 'ten:string', 'trang_thai:string', 'gio:string', 'theme:string', 'keo:string', 'bai:string', 'tiep:string', 'nhat_ky:string', 'nguoi:string', 'tu_ms:number', 'den_ms:number', 'luot_cuoi:number', 'cho_ms:number', 'created_ms:number', 'updated_ms:number', 'de_xuat:string'],
  config: ['khoa:string', 'gia_tri:string', 'ten:string', 'updated_ms:number'],
  watch: ['post_id:string', 'page_id:string', 'source:string', 'note:string', 'last_activity:string', 'active:boolean'],
};
const dtWrite = (name, pos, t, key, values, extra = {}, operation = 'upsert', conditions = []) => N(name, 'n8n-nodes-base.dataTable', 1, pos, {
  operation, dataTableId: dtRef(t), matchType: 'allConditions', filters: { conditions: key ? [{ keyName: key, keyValue: values[key] }] : conditions },
  columns: { mappingMode: 'defineBelow', value: values, matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false,
    schema: SCHEMA[t].map(s => { const [id, type] = s.split(':'); return { id, displayName: id, required: false, defaultMatch: false, display: true, type, readOnly: false, removed: !(id in values) }; }) },
  options: {} }, extra);
// Cập nhật có điều kiện: không khớp thì hết item; không upsert khi mất khóa.
const update = (name,pos,t,match,values,extra={}) => dtWrite(name,pos,t,null,values,extra,'update',
  Object.entries(match).map(([keyName,keyValue])=>({keyName,condition:'eq',keyValue})));
const unseen = (name,pos) => N(name,'n8n-nodes-base.dataTable',1,pos,{operation:'rowNotExists',dataTableId:dtRef('inbox'),matchType:'allConditions',filters:{conditions:[{keyName:'msg_id',keyValue:'={{ $json.msg_id }}'}]}});
const allCols = (t, src) => Object.fromEntries(SCHEMA[t].map(s => s.split(':')[0]).map(c => [c, '={{ ' + src + '.' + c + ' }}']));
const tgCred = () => (CRED.telegram ? { credentials: { telegramApi: CRED.telegram } } : {});
// Giá từng phân loại của các sản phẩm có khoảng giá (code/gia-web.js). Web không trả lời thì đi tiếp: bài chỉ ghi "từ …", không nói giảm bao nhiêu.
const COGIA = tu => `$('${tu}').all().some(i => (Array.isArray(i.json) ? i.json : [i.json]).some(p => p && p.prices && p.prices.price_range))`;
const giaPhanLoai = (name, pos, tu, timeout = 30000) => N(name, 'n8n-nodes-base.httpRequest', 4.2, pos, { url: 'https://opalina.vn/wp-json/wc/store/v1/products', sendQuery: true, queryParameters: { parameters: [{ name: 'type', value: 'variation' }, { name: 'parent', value: `={{ $('${tu}').all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(p => p && p.id && p.prices && p.prices.price_range).map(p => p.id).join(',') || '0' }}` }, { name: 'per_page', value: '100' }, { name: '_fields', value: 'id,parent,variation,prices,is_in_stock' }] },
  options: { timeout, response: { response: { neverError: true } }, pagination: { pagination: { paginationMode: 'updateAParameterInEachRequest', parameters: { parameters: [{ type: 'qs', name: 'page', value: '={{ $pageCount + 1 }}' }] }, paginationCompleteWhen: 'other', completeExpression: '={{ !Array.isArray($response.body) || $response.body.length < 100 }}', limitPagesFetched: true, maxRequests: 5 } } } }, { executeOnce: true, onError: 'continueRegularOutput', alwaysOutputData: true });
const KB = rows => ({ replyMarkup: 'inlineKeyboard', inlineKeyboard: { rows: rows.map(r => ({ row: { buttons: r.map(([text, data]) => ({ text, additionalFields: { callback_data: data } })) } })) } });
// Node Telegram của n8n mặc định gửi kiểu Markdown: một dấu _ hoặc * lẻ (như @opalinasell_bot) là mất chữ hoặc mất cả tin. Gửi kiểu HTML và đổi & < > thành ký tự an toàn.
const thoat = t => t.replace(/^=\{\{([\s\S]*)\}\}$/, (_, e) => `={{ String(${e.trim()}).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }}`);
const tgSend = (name, pos, chat, text, keyboard) => N(name, 'n8n-nodes-base.telegram', 1.2, pos, { chatId: chat, text: thoat(text), ...(keyboard ? KB(keyboard) : {}), additionalFields: { appendAttribution: false, disable_web_page_preview: true, parse_mode: 'HTML' } }, { onError: 'continueRegularOutput', ...tgCred() });
// Rớt mạng thoáng qua (20:37 22/12: một ảnh trong album đứt kết nối, cả bộ bị báo thiếu): tự thử lại, hết lượt mới báo lỗi.
const THU_LAI = { retryOnFail: true, maxTries: 3, waitBetweenTries: 1500 };
const s3Up = (name, pos, key) => N(name, 'n8n-nodes-base.s3', 1, pos, { operation: 'upload', bucketName: BUCKET, fileName: key, binaryData: true, binaryPropertyName: 'data', additionalFields: {} }, { credentials: CRED.r2, onError: 'continueRegularOutput', ...THU_LAI });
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
N('Lịch: rà kho (9h thứ Hai)', 'n8n-nodes-base.scheduleTrigger', 1.2, [X(0), Y(8)], { rule: { interval: [{ field: 'cronExpression', expression: '0 9 * * 1' }] } });
// Cài đặt lưu trên web. Bảng trống hay đọc lỗi thì vẫn đi tiếp, node Cấu hình dùng giá trị của chính nó.
dtGet('Cài đặt: đọc', [X(0.55), Y(3)], 'config', [], { executeOnce: true, onError: 'continueRegularOutput' });
jsNode('Cấu hình', [X(1), Y(3)], '00-cau-hinh.js', { inject: ['caiDat'] }); C('Cài đặt: đọc', 'Cấu hình');
// Lệnh từ content.opalina.vn: workflow "Opalina: Content Dashboard (ra lệnh)" kiểm khóa, kiểm bản sửa rồi gọi vào đây. Đi chung đường với nút Telegram.
N('Dash: nhận lệnh', 'n8n-nodes-base.executeWorkflowTrigger', 1.1, [X(0), Y(10)], { inputSource: 'passthrough' });
for (const t of ['Dash: nhận lệnh', 'TG: nhận tin (bot Content)', 'Lịch: đăng bài đến giờ (5 phút)', 'Lịch: nhắc dịp lễ (8h05)', 'Chạy thử bằng tay', 'Lịch: rà kho (9h thứ Hai)']) C(t, 'Cài đặt: đọc');
SW('Việc gì?', [X(2), Y(3)], '={{ $json.route }}', ['msg', 'btn', 'post_due', 'occ', 'test', 'don', 'chuyen']);
C('Cấu hình', 'Việc gì?');

// ===== Lane A (y 0..2): tin nhắn → tư liệu =====
jsNode('TG: đọc tin', [X(3), Y(-4)], '10-tg-doc-tin.js',{inject:['THEME_KIT','suaBai','boCho','xoay']}); C('Việc gì?', 'TG: đọc tin', 0);
SW('Tin loại gì?', [X(4), Y(-4)], '={{ $json.act }}', ['media', 'note', 'reply', 'drop','revise','don']); C('TG: đọc tin', 'Tin loại gì?');
unseen('Tư liệu: tin mới?', [X(4),Y(-8)]); C('Tin loại gì?', 'Tư liệu: tin mới?',0);
dtWrite('Tư liệu: giữ chỗ', [X(5), Y(-8)], 'inbox', 'msg_id', {chat_id:CHAT,msg_id:'={{ $json.msg_id }}',kind:'={{ $json.kind }}',r2_key:'={{ $json.r2_key }}',mime:'={{ $json.mime }}',bytes:'={{ $json.bytes }}',text:'={{ $json.text }}',media_group:'={{ $json.media_group }}',used_by:'uploading',created_ms:'={{ Date.now() }}'});
C('Tư liệu: tin mới?', 'Tư liệu: giữ chỗ');
IF('Đúng dung lượng?', [X(6),Y(-8)], "={{ !$('TG: đọc tin').first().json.tooBig }}"); C('Tư liệu: giữ chỗ','Đúng dung lượng?');
N('TG: tải file', 'n8n-nodes-base.telegram', 1.2, [X(5), Y(-5)], { resource: 'file', fileId: "={{ $('TG: đọc tin').first().json.file_id }}", download: true, additionalFields: {} }, { onError: 'continueRegularOutput', ...THU_LAI, ...tgCred() });
C('Đúng dung lượng?', 'TG: tải file', 0);
jsNode('Tư liệu: gắn thông tin', [X(6), Y(-5)], '11-tu-lieu-gan.js'); C('TG: tải file', 'Tư liệu: gắn thông tin');
IF('Tải được file?', [X(7), Y(-5)], '={{ $json.ok }}'); C('Tư liệu: gắn thông tin', 'Tải được file?');
// Gửi lại ảnh/clip cũ: so dấu vân tay nội dung, trùng thì dùng file đã có trên R2. Băm lỗi thì vẫn lưu như thường.
N('Tư liệu: dấu vân tay', 'n8n-nodes-base.crypto', 1, [X(7), Y(-6)], { action: 'hash', type: 'MD5', binaryData: true, binaryPropertyName: 'data', dataPropertyName: 'ma_file', encoding: 'hex' }, { onError: 'continueRegularOutput' }); C('Tải được file?', 'Tư liệu: dấu vân tay', 0);
dtGet('Tư liệu: file giống', [X(7.6), Y(-6)], 'inbox', [{ keyName: 'ma_file', keyValue: "={{ $json.ma_file || '-' }}" }], { onError: 'continueRegularOutput' }); C('Tư liệu: dấu vân tay', 'Tư liệu: file giống');
jsNode('Tư liệu: có sẵn chưa?', [X(8.2), Y(-6)], '15-file-co-san.js'); C('Tư liệu: file giống', 'Tư liệu: có sẵn chưa?');
IF('Đã có file?', [X(8.2), Y(-5)], '={{ $json.co_san }}'); C('Tư liệu: có sẵn chưa?', 'Đã có file?');
s3Up('Tư liệu: lưu R2', [X(8.8), Y(-5)], '={{ $json.r2_key }}'); C('Đã có file?', 'Tư liệu: lưu R2', 1);
IF('Tư liệu thử?', [X(9),Y(-6)], "={{ $('Cấu hình').first().json.route === 'test' }}"); C('Tư liệu: lưu R2','Tư liệu thử?'); C('Đã có file?','Tư liệu thử?',0);
const M = "$('Tư liệu: có sẵn chưa?').item.json";
dtWrite('Tư liệu: ghi inbox', [X(10), Y(-7)], 'inbox', 'msg_id', { chat_id: `={{ ${M}.chat_id }}`, msg_id: `={{ ${M}.msg_id }}`, kind: `={{ ${M}.kind }}`, r2_key: `={{ ${M}.r2_key }}`, mime: `={{ ${M}.mime }}`, bytes: `={{ ${M}.bytes || 0 }}`, text: `={{ ${M}.text }}`, media_group: `={{ ${M}.media_group }}`, used_by: '', created_ms: '={{ Date.now() }}', ma_file: `={{ $json.error ? '' : ${M}.ma_file }}` });
C('Tư liệu thử?', 'Tư liệu: ghi inbox', 0);
// File đã nằm trên R2: vừa lưu xong, hoặc có sẵn từ lần gửi trước
const CO_FILE = "($('Tư liệu: có sẵn chưa?').isExecuted && ($('Tư liệu: có sẵn chưa?').first().json.co_san || $('Tư liệu: lưu R2').isExecuted && !$json.error))";
update('Tư liệu: chốt file', [X(10),Y(-8)],'inbox',{msg_id:"={{ $('TG: đọc tin').first().json.msg_id }}",used_by:'uploading'},
  {used_by:`={{ ${CO_FILE} ? '' : 'upload_error' }}`,r2_key:`={{ ${CO_FILE} ? $('Tư liệu: có sẵn chưa?').first().json.r2_key : $('TG: đọc tin').first().json.r2_key }}`,ma_file:`={{ ${CO_FILE} ? $('Tư liệu: có sẵn chưa?').first().json.ma_file : '' }}`,created_ms:'={{ Date.now() }}'});
C('Tư liệu thử?', 'Tư liệu: chốt file',1); C('Đúng dung lượng?', 'Tư liệu: chốt file',1);
IF('Lỗi file Telegram?', [X(8),Y(-4)], "={{ $('TG: đọc tin').isExecuted }}"); C('Tải được file?', 'Lỗi file Telegram?',1); C('Lỗi file Telegram?', 'Tư liệu: chốt file');
N('Tư liệu: đợi album','n8n-nodes-base.wait',1.1,[X(11),Y(-8)],{resume:'timeInterval',amount:4,unit:'seconds'}); C('Tư liệu: chốt file','Tư liệu: đợi album');
dtGet('Tư liệu: đọc album',[X(12),Y(-8)],'inbox',[{keyName:'chat_id',keyValue:CHAT}]); C('Tư liệu: đợi album','Tư liệu: đọc album');
jsNode('Tư liệu: báo đã nhận?', [X(13), Y(-8)], '12-bao-da-nhan.js',{inject:['boCho']}); C('Tư liệu: đọc album', 'Tư liệu: báo đã nhận?');
update('Tư liệu: khóa menu',[X(14),Y(-8)],'inbox',{id:'={{ $json.anchor }}',used_by:'={{ $json.state }}'},{used_by:`={{ $json.bad ? 'error_menu' : 'menu' }}`}); C('Tư liệu: báo đã nhận?', 'Tư liệu: khóa menu');
N('Tư liệu: nội dung menu','n8n-nodes-base.code',2,[X(15),Y(-8)],{jsCode:"return $('Tư liệu: báo đã nhận?').all();"}); C('Tư liệu: khóa menu','Tư liệu: nội dung menu');
IF('Đủ file?', [X(16),Y(-8)],'={{ !$json.bad }}'); C('Tư liệu: nội dung menu','Đủ file?'); C('Đủ file?', 'Trả lời: loại nào?',1);
jsNode('Thử: sang soạn bài', [X(10), Y(-6)], '96-thu-sang-soan.js'); C('Tư liệu: ghi inbox', 'Thử: sang soạn bài');
dtWrite('Tư liệu: ghi ghi chú', [X(5), Y(-3.5)], 'inbox', 'msg_id', { chat_id: '={{ $json.chat_id }}', msg_id: '={{ $json.msg_id }}', kind: '={{ $json.kind }}', r2_key: '', mime: '', bytes: 0, text: '={{ $json.text }}', media_group: '={{ $json.media_group }}', used_by: "={{ $json.giu || '' }}", created_ms: '={{ Date.now() }}' });
unseen('Ghi chú: tin mới?', [X(4),Y(-2.5)]); C('Tin loại gì?', 'Ghi chú: tin mới?', 1); dtGet('Ghi chú: đọc bộ',[X(5),Y(-5.9)],'inbox',[{keyName:'chat_id',keyValue:CHAT}]);C('Ghi chú: tin mới?','Ghi chú: đọc bộ');
// Chữ gõ thẳng: đọc thêm các bản nháp đang chờ duyệt và bài đang mở (dòng focus), để "3tr 30%" áp đúng bài mà không phải bấm trả lời.
N('Ghi chú: đọc bản nháp','n8n-nodes-base.dataTable',1,[X(5.6),Y(-5.9)],{operation:'get',dataTableId:dtRef('posts'),matchType:'anyCondition',filters:{conditions:[...['review','web_need','web_review','web_draft','web_failed'].map(keyValue=>({keyName:'status',keyValue})),{keyName:'draft_id',keyValue:"={{ ($('Ghi chú: đọc bộ').all().map(i => i.json).find(r => r.kind === 'focus') || {}).text || '-' }}"}]},returnAll:true},{alwaysOutputData:true,executeOnce:true});C('Ghi chú: đọc bộ','Ghi chú: đọc bản nháp');
jsNode('Ghi chú: ghép đúng bộ',[X(6.2),Y(-5.9)],'13-ghep-mo-ta.js',{inject:['THEME_KIT','boCho','suaBai']}); C('Ghi chú: đọc bản nháp','Ghi chú: ghép đúng bộ');
IF('Ghi chú: sửa bài đang mở?',[X(6.8),Y(-6.6)],"={{ $json.act === 'revise' }}");C('Ghi chú: ghép đúng bộ','Ghi chú: sửa bài đang mở?');C('Ghi chú: sửa bài đang mở?','TG: đọc nút');
IF('Ghi chú hợp lệ?', [X(7.4),Y(-5.9)],'={{ !$json.skip }}');C('Ghi chú: sửa bài đang mở?','Ghi chú hợp lệ?',1); C('Ghi chú hợp lệ?', 'Trả lời: loại nào?',1); C('Ghi chú hợp lệ?', 'Tư liệu: ghi ghi chú');
N('Ghi chú: trả lời','n8n-nodes-base.code',2,[X(6),Y(-3.5)],{jsCode:"const j=$('Ghi chú: ghép đúng bộ').first().json; return j.silent?[]:[{json:{...j,anchor:j.anchor||$input.first().json.id}}];"}); C('Tư liệu: ghi ghi chú','Ghi chú: trả lời');
IF('Ghi chú: chỉ báo?', [X(7),Y(-3.5)], '={{ !!$json.plain }}');C('Ghi chú: trả lời','Ghi chú: chỉ báo?'); C('Ghi chú: chỉ báo?','Trả lời: loại nào?'); C('Ghi chú: chỉ báo?','Thiếu mô tả?',1);

// Trả lời chung
tgSend('TG: trả lời', [X(12), Y(-2)], CHAT, '={{ $json.reply }}');
// Ba kiểu trả lời: tin có nút riêng cho từng mẫu (ban_phim do code dựng), menu của một bộ ảnh, hoặc chỉ có chữ.
SW('Trả lời: loại nào?', [X(11), Y(-3)], "={{ $json.ban_phim ? 'nut' : $json.menu ? 'bo' : 'chu' }}", ['nut', 'bo', 'chu']);
// Bàn phím có số nút đổi theo số mẫu đang chờ. n8n bỏ trắng ô bàn phím nếu ghi cả bàn phím bằng một biểu thức, nên mỗi số nút (1…MAX_NUT trong code/bo-cho.js) là một node.
const MAX_NUT = Number(code('bo-cho.js').match(/const MAX_NUT = (\d+)/)[1]);
SW('Chọn mẫu: mấy nút?', [X(12), Y(-3)], `={{ String(Math.min($json.ban_phim.rows.length, ${MAX_NUT})) }}`, Array.from({ length: MAX_NUT }, (_, i) => String(i + 1)));
for (let n = 1; n <= MAX_NUT; n++) {
  const o = i => `$json.ban_phim.rows[${i}].row.buttons[0]`;
  tgSend('TG: chọn mẫu ' + n, [X(13), Y(-4.2) + (n - 1) * 90], CHAT, '={{ $json.reply }}', Array.from({ length: n }, (_, i) => [[`={{ ${o(i)}.text }}`, `={{ ${o(i)}.additionalFields.callback_data }}`]]));
  C('Chọn mẫu: mấy nút?', 'TG: chọn mẫu ' + n, n - 1);
}
C('Trả lời: loại nào?', 'Chọn mẫu: mấy nút?'); C('Trả lời: loại nào?', 'Thiếu mô tả?', 1); C('Trả lời: loại nào?', 'TG: trả lời', 2);
const dropButton = ['🗑 Bỏ tư liệu', "={{ 'x0|' + ($json.anchor || '') }}"];
const choose = (label,mode) => [label, `={{ 'c|' + ($json.anchor || '') + '|${mode}' }}`];
tgSend('TG: trả lời + nút Soạn bài', [X(12), Y(-4)], CHAT, '={{ $json.reply }}', [[choose('✍️ Soạn bài',''),dropButton]]);
tgSend('TG: chọn cách tách', [X(18), Y(-7)], CHAT,'={{ $json.reply }}',[
  [choose('🖼 Chỉ bài ảnh','photo'),choose('🎬 Chỉ video','video')], [choose('✂️ Tách hai bài · duyệt riêng','split')], [['💾 Lưu riêng ảnh, clip · soạn sau', "={{ 'lu|' + ($json.anchor || '') }}"]], [dropButton]
]);
IF('Tư liệu hỗn hợp?', [X(17),Y(-7)], '={{ !!$json.mixed }}'); IF('Thiếu mô tả?', [X(17),Y(-8)],'={{ !!$json.needsBrief }}');C('Đủ file?','Thiếu mô tả?'); C('Thiếu mô tả?', 'Tư liệu hỗn hợp?',1);
tgSend('TG: xin mô tả', [X(18),Y(-8.5)],CHAT,'={{ $json.reply }}',[[dropButton]]); C('Thiếu mô tả?', 'TG: xin mô tả');
C('Tư liệu hỗn hợp?', 'TG: chọn cách tách'); C('Tư liệu hỗn hợp?', 'TG: trả lời + nút Soạn bài',1);

C('Tin loại gì?', 'TG: trả lời', 2);

// Bỏ tư liệu (/bo, nút 🗑)
dtGet('Bỏ tư liệu: lấy tư liệu', [X(5), Y(-2)], 'inbox', [{ keyName: 'chat_id', keyValue: anyChat }]);
C('Tin loại gì?', 'Bỏ tư liệu: lấy tư liệu', 3);
jsNode('Bỏ tư liệu: đánh dấu', [X(6), Y(-1.5)], '80-bo-tu-lieu.js', {inject:['boCho'],extra:{alwaysOutputData:true}}); C('Bỏ tư liệu: lấy tư liệu', 'Bỏ tư liệu: đánh dấu');
IF('Có dòng để bỏ?', [X(7),Y(-2.5)], '={{ !!$json.msg_id }}'); C('Bỏ tư liệu: đánh dấu','Có dòng để bỏ?');
update('Bỏ tư liệu: xác nhận',[X(8),Y(-2.5)],'inbox',{msg_id:'={{ $json.msg_id }}',used_by:'={{ $json.state }}'},{used_by:'dropped'},{alwaysOutputData:true}); C('Có dòng để bỏ?','Bỏ tư liệu: xác nhận');
jsNode('Bỏ tư liệu: trả lời', [X(9), Y(-2.5)], '81-bo-tu-lieu-tra-loi.js', {inject:['boCho']}); C('Bỏ tư liệu: xác nhận', 'Bỏ tư liệu: trả lời'); C('Có dòng để bỏ?', 'Bỏ tư liệu: trả lời',1);
update('Tư liệu: đánh dấu đã dùng', [X(7), Y(-1.5)], 'inbox', {msg_id:'={{ $json.msg_id }}'}, {used_by: '={{ $json.used_by }}' });
C('Bỏ tư liệu: trả lời', 'Trả lời: loại nào?');

// Chạy thử
jsNode('Thử: giả lập tư liệu', [X(3), Y(-7)], '95-thu-gia-lap.js'); C('Việc gì?', 'Thử: giả lập tư liệu', 4);
N('Thử: tải ảnh mẫu', 'n8n-nodes-base.httpRequest', 4.2, [X(4), Y(-7)], { url: '={{ $json.url }}', options: { response: { response: { responseFormat: 'file' } }, timeout: 60000 } }, { onError: 'continueRegularOutput' });
C('Thử: giả lập tư liệu', 'Thử: tải ảnh mẫu'); C('Thử: tải ảnh mẫu', 'Tư liệu: gắn thông tin');

// ===== Lane B: nút bấm =====
jsNode('TG: đọc nút', [X(3), Y(1)], '20-tg-doc-nut.js', { inject: ['LENH'] });
// Nút trong menu "đang chờ" (cn, ck): phải đọc bảng mới biết dòng chữ nào vào mẫu nào, rồi mới tới "TG: đọc nút". Nút khác đi thẳng như cũ.
IF('Nút chọn mẫu?', [X(2.5), Y(0.4)], "={{ /^c[nk]\\|/.test(String($json.cq?.data || '')) && !$json.dash }}"); C('Việc gì?', 'Nút chọn mẫu?', 1); C('Nút chọn mẫu?', 'TG: đọc nút', 1);
dtGet('Chọn mẫu: đọc bộ', [X(2.5), Y(-1)], 'inbox', [{ keyName: 'chat_id', keyValue: '={{ String($json.cq.message?.chat?.id || $json.cq.from.id) }}' }], { executeOnce: true }); C('Nút chọn mẫu?', 'Chọn mẫu: đọc bộ');
N('Chọn mẫu: đọc bài','n8n-nodes-base.dataTable',1,[X(3.1),Y(-1)],{operation:'get',dataTableId:dtRef('posts'),matchType:'anyCondition',filters:{conditions:['review','web_need','web_review','web_draft','web_failed'].map(keyValue=>({keyName:'status',keyValue}))},returnAll:true},{alwaysOutputData:true,executeOnce:true}); C('Chọn mẫu: đọc bộ','Chọn mẫu: đọc bài');
jsNode('Chọn mẫu: xử lý', [X(3.7), Y(-1)], '17-chon-mau.js', { inject: ['THEME_KIT', 'boCho', 'suaBai'] }); C('Chọn mẫu: đọc bài', 'Chọn mẫu: xử lý');
N('Chọn mẫu: dòng cần ghi', 'n8n-nodes-base.code', 2, [X(4.3), Y(-1)], { jsCode: "const g=$input.first().json.ghi; return (g.length?g:[{msg_id:'-',cu:'-',used_by:'',media_group:''}]).map(json=>({json}));" }); C('Chọn mẫu: xử lý', 'Chọn mẫu: dòng cần ghi');
update('Chọn mẫu: ghi', [X(4.9), Y(-1)], 'inbox', { msg_id: '={{ $json.msg_id }}', used_by: '={{ $json.cu }}' }, { used_by: '={{ $json.used_by }}', media_group: '={{ $json.media_group }}' }, { alwaysOutputData: true }); C('Chọn mẫu: dòng cần ghi', 'Chọn mẫu: ghi'); C('Chọn mẫu: ghi', 'TG: đọc nút');
N('TG: đáp nút', 'n8n-nodes-base.telegram', 1.2, [X(4), Y(1)], { resource: 'callback', operation: 'answerQuery', queryId: '={{ $json.query_id }}', additionalFields: { text: '={{ $json.answer }}' } }, { onError: 'continueRegularOutput', ...tgCred() });
C('Tin loại gì?','TG: đọc nút',4);
IF('Cần đáp nút?',[X(3),Y(2)],'={{ !!$json.query_id }}');C('TG: đọc nút','Cần đáp nút?');C('Cần đáp nút?','TG: đáp nút');C('Cần đáp nút?','Nút gì?',1);
N('Nút gì?', 'n8n-nodes-base.switch', 3.2, [X(5), Y(1)], { rules: { values: [
  ['compose', ['c']], ['rewrite', ['r', 'cd']], ['image', ['o', 'l', 'e', 'g', 'tt', 'dg']], ['post', ['p', 'f']], ['schedule', ['s', 'x', 'sd']], ['drop', ['x0']], ['web', ['w']], ['webpost', ['wp', 'wd', 'wx']], ['sua', ['km', 'z', 'kn', 'v', 'u', 'sl']], ['kho', ['k']], ['luu', ['kl', 'kx']], ['webxem', ['wv']], ['menubo', ['mb']], ['chonmau', ['cn', 'ck', 'cm']], ['tulieu', ['tl', 'lu', 'tc', 'tx']], ['xoay', ['xv']], ['webtep', ['wm', 'wu']], ['webdm', ['wc', 'wk']], ['link', ['lk']], ['webtd', ['wt']], ['websua', ['wn', 'wh', 'wr']], ['danhsach', ['ds']], ['sanpham', ['sp']], ['loipage', ['lp']], ['bang', ['mn']], ['style', ['st']],
].map(([k, acts]) => ({ conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: uid('btn' + k), leftValue: `={{ ${JSON.stringify(acts)}.includes($('TG: đọc nút').first().json.act) }}`, rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, renameOutput: true, outputKey: k })) }, options: {} });
C('TG: đáp nút', 'Nút gì?');
C('Nút gì?', 'Bỏ tư liệu: lấy tư liệu', 5);
N('Chọn mẫu: tin', 'n8n-nodes-base.code', 2, [X(6), Y(-10.5)], { jsCode: "const c=$('Chọn mẫu: xử lý').first().json; if ($('TG: đọc nút').first().json.act!==c.act || !c.tin) return []; return [{json:{chat_id:c.chat_id,...c.tin}}];" }); C('Nút gì?', 'Chọn mẫu: tin', 13); C('Chọn mẫu: tin', 'Trả lời: loại nào?');
// Bộ tải từ web, bấm "Gửi sang Telegram": gửi đúng menu mà bộ ảnh gửi qua Telegram vẫn có, từ đó soạn tiếp trên bot như thường.
dtGet('Bộ: đọc tư liệu', [X(6), Y(-9.5)], 'inbox', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Bộ: đọc tư liệu', 12);
jsNode('Bộ: dựng menu', [X(7), Y(-9.5)], '16-menu-bo-web.js', { inject: ['inbox'] }); C('Bộ: đọc tư liệu', 'Bộ: dựng menu');
IF('Bộ: gửi được?', [X(8), Y(-9.5)], '={{ !$json.dong }}'); C('Bộ: dựng menu', 'Bộ: gửi được?'); C('Bộ: gửi được?', 'TG: trả lời', 1);
update('Bộ: khóa menu', [X(9), Y(-9.5)], 'inbox', { id: '={{ $json.anchor }}', used_by: '={{ $json.state }}' }, { used_by: 'menu' }, { alwaysOutputData: true }); C('Bộ: gửi được?', 'Bộ: khóa menu');
IF('Bộ: giành được?', [X(10), Y(-9.5)], '={{ !!$json.id }}'); C('Bộ: khóa menu', 'Bộ: giành được?');
N('Bộ: nội dung menu', 'n8n-nodes-base.code', 2, [X(11), Y(-9.5)], { jsCode: "return $('Bộ: dựng menu').all();" }); C('Bộ: giành được?', 'Bộ: nội dung menu'); C('Bộ: nội dung menu', 'Thiếu mô tả?');

// ===== Lane T: tư liệu ảnh và clip gửi chung (lưu riêng từng phần, nhắc phần còn lại) =====
// Vào từ nút tl, lu, tc, tx hoặc lệnh /tulieu, và từ "Nhắc: việc gì?" sau khi soạn, đăng, hẹn giờ, hủy.
const luuTuLieu = (name, pos) => dtWrite(name, pos, 'inbox', 'msg_id', { chat_id: CHAT, msg_id: '={{ $json.msg_id }}', kind: 'tulieu', r2_key: '', mime: '', bytes: 0, text: '={{ $json.text }}', media_group: '={{ $json.media_group }}', used_by: '={{ $json.used_by }}', created_ms: '={{ $json.created_ms }}' }, { alwaysOutputData: true, onError: 'continueRegularOutput' });
const TL_CHAT = "={{ $('Nhắc: việc gì?').isExecuted ? $('Nhắc: việc gì?').first().json.chat_id : $('TG: đọc nút').first().json.chat_id }}";
dtGet('Tư liệu: đọc dòng của chat', [X(6), Y(28)], 'inbox', [{ keyName: 'chat_id', keyValue: TL_CHAT }], { executeOnce: true }); C('Nút gì?', 'Tư liệu: đọc dòng của chat', 14);
dtGet('Tư liệu: đọc bài của chat', [X(7), Y(28)], 'posts', [{ keyName: 'chat_id', keyValue: TL_CHAT }], { executeOnce: true }); C('Tư liệu: đọc dòng của chat', 'Tư liệu: đọc bài của chat');
jsNode('Tư liệu: xử lý', [X(8), Y(28)], '18-tu-lieu.js', { inject: ['tuLieu'] }); C('Tư liệu: đọc bài của chat', 'Tư liệu: xử lý');
const TL = "$('Tư liệu: xử lý').first().json";
IF('Tư liệu: cần lưu?', [X(9), Y(28)], '={{ $json.luu.length > 0 }}'); C('Tư liệu: xử lý', 'Tư liệu: cần lưu?');
N('Tư liệu: các phần', 'n8n-nodes-base.code', 2, [X(10), Y(27)], { jsCode: `return ${TL}.luu.map(json => ({ json }));` }); C('Tư liệu: cần lưu?', 'Tư liệu: các phần');
luuTuLieu('Tư liệu: lưu từng phần', [X(11), Y(27)]); C('Tư liệu: các phần', 'Tư liệu: lưu từng phần');
// Bộ đang chờ được cất lại: chỉ đổi dòng còn đúng trạng thái lúc đọc, nên không giành với lượt đang soạn.
N('Tư liệu: dòng cần cất', 'n8n-nodes-base.code', 2, [X(12), Y(28)], { jsCode: `const d = ${TL}.doi; return (d.length ? d : [{ msg_id: '-', cu: '-', used_by: '' }]).map(json => ({ json }));` }); C('Tư liệu: lưu từng phần', 'Tư liệu: dòng cần cất'); C('Tư liệu: cần lưu?', 'Tư liệu: dòng cần cất', 1);
update('Tư liệu: cất bộ', [X(13), Y(28)], 'inbox', { msg_id: '={{ $json.msg_id }}', used_by: '={{ $json.cu }}' }, { used_by: '={{ $json.used_by }}' }, { alwaysOutputData: true }); C('Tư liệu: dòng cần cất', 'Tư liệu: cất bộ');
N('Tư liệu: tiếp theo', 'n8n-nodes-base.code', 2, [X(14), Y(28)], { jsCode: `const j = ${TL}; return [{ json: { chat_id: j.chat_id, soan: !!j.soan, ...(j.tin || {}) } }];` }); C('Tư liệu: cất bộ', 'Tư liệu: tiếp theo');
IF('Tư liệu: soạn luôn?', [X(15), Y(28)], '={{ $json.soan }}'); C('Tư liệu: tiếp theo', 'Tư liệu: soạn luôn?'); C('Tư liệu: soạn luôn?', 'Trả lời: loại nào?', 1);
jsNode('Nhắc: việc gì?', [X(5), Y(29.5)], '19-nhac-phan-con-lai.js'); C('Nhắc: việc gì?', 'Tư liệu: đọc dòng của chat');

// ===== Lane C: soạn bài =====
dtGet('Soạn: tư liệu của chat', [X(6), Y(0)], 'inbox', [{ keyName: 'chat_id', keyValue: anyChat }], { executeOnce: true });
C('Nút gì?', 'Soạn: tư liệu của chat', 0); C('Tư liệu: soạn luôn?', 'Soạn: tư liệu của chat'); C('Thử: sang soạn bài', 'Soạn: tư liệu của chat');
dtGet('Bài: đọc (viết lại)', [X(6), Y(1)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true });
C('Nút gì?', 'Bài: đọc (viết lại)', 1);
N('Catalog: sản phẩm opalina.vn', 'n8n-nodes-base.httpRequest', 4.2, [X(7), Y(0.5)], { url: 'https://opalina.vn/wp-json/wc/store/v1/products', sendQuery: true, queryParameters: { parameters: [{ name: 'per_page', value: '100' }] }, options: { timeout: 30000, response: { response: { neverError: true } } } }, { executeOnce: true, onError: 'continueRegularOutput', alwaysOutputData: true });
giaPhanLoai('Catalog: giá phân loại', [X(7.5), Y(0.5)], 'Catalog: sản phẩm opalina.vn');
jsNode('Viết lại: chọn giọng',[X(7),Y(1.4)],'21-chon-giong.js',{inject:['dash','styles','THEME_KIT','inbox']});C('Bài: đọc (viết lại)','Viết lại: chọn giọng');
SW('Viết lại: bước nào?',[X(8),Y(3)],'={{ $json.route }}',['styles','dates','rewrite','stop']); C('Viết lại: chọn giọng','Viết lại: bước nào?'); C('Viết lại: bước nào?','TG: trả lời',3);
const rewriteButton=(label,arg)=>[label,`={{ 'r|' + $json.draft_id + '|${arg}' }}`];
tgSend('TG: chọn giọng',[X(9),Y(2.7)],CHAT,'={{ $json.reply }}',[
 [rewriteButton('Tự chọn theo mẫu','auto'),rewriteButton('Tạp chí','editor')],
 [rewriteButton('❤️ Tặng người yêu','yeu'),rewriteButton('🌷 Tặng mẹ','me')],
 [rewriteButton('☕ Tặng đồng nghiệp','dongnghiep'),rewriteButton('🎁 Quà tặng chung','gift')],
 [rewriteButton('Gợi ý phối đồ','stylist'),rewriteButton('Bán hàng','sell')],
 [rewriteButton('Đời thường · bỏ lễ','daily'),rewriteButton('Chọn dịp cho bài và bìa','dates')]
]); C('Viết lại: bước nào?','TG: chọn giọng');
const dates=['auto','christmas','newyear','tet','thantai','valentine','women83','reunify','mother','thattich','vulan','national','midautumn','women2010','teacher','blackfriday','double','thanks'];
tgSend('TG: chọn dịp',[X(10),Y(2.7)],CHAT,'={{ $json.reply }}',Array.from({length:dates.length/2},(_,i)=>dates.slice(i*2,i*2+2).map(k=>rewriteButton(KIT[k]?.name||'Theo lịch 7 ngày','event:'+k)))); C('Viết lại: bước nào?','TG: chọn dịp',1);
// Bài mới, viết lại, chuyển dịp: đọc các bài đã có của chat để bìa (và cảnh, câu mở của bài chuyển dịp) không trùng. Đọc lỗi thì vẫn viết như thường.
dtGet('Soạn: bài gần đây', [X(8), Y(3.9)], 'posts', [{ keyName: 'chat_id', keyValue: anyChat }], { executeOnce: true, onError: 'continueRegularOutput' }); C('Soạn: tư liệu của chat','Soạn: bài gần đây'); C('Viết lại: bước nào?','Soạn: bài gần đây',2); C('Soạn: bài gần đây','Catalog: sản phẩm opalina.vn');
jsNode('Soạn: chuẩn bị', [X(8), Y(0.5)], '30-soan-chuan-bi.js', { inject: ['OCC', 'THEME_KIT+', 'CANH', 'tuLieu','styles','bia','the','chuyenDip','daViet','giaWeb'] }); C('Catalog: sản phẩm opalina.vn', 'Catalog: giá phân loại'); C('Catalog: giá phân loại', 'Soạn: chuẩn bị');
IF('Có tư liệu?', [X(9), Y(0.5)], '={{ !$json.empty }}'); C('Soạn: chuẩn bị', 'Có tư liệu?'); IF('Cần chọn lại?', [X(10),Y(-2)], '={{ !!$json.mixed }}'); C('Có tư liệu?', 'Cần chọn lại?',1); C('Cần chọn lại?','TG: chọn cách tách'); C('Cần chọn lại?', 'TG: trả lời', 1);
IF('Soạn mới?', [X(9),Y(-1)], '={{ !$json.rewrite }}'); C('Có tư liệu?', 'Soạn mới?');
update('Soạn: khóa bộ tư liệu',[X(10),Y(-1)],'inbox',{id:'={{ $json.anchor }}',chat_id:CHAT,used_by:'={{ $json.anchor_state }}'},{used_by:`={{ 'busy:' + $json.draft_id }}`}); C('Soạn mới?', 'Soạn: khóa bộ tư liệu');
N('Soạn: dữ liệu đã khóa','n8n-nodes-base.code',2,[X(11),Y(-1)],{jsCode:"return $('Soạn: chuẩn bị').all();"}); C('Soạn: khóa bộ tư liệu','Soạn: dữ liệu đã khóa');
// Ảnh và clip gửi chung: ghi mỗi phần thành một dòng tư liệu trước khi gọi AI, nên soạn lỗi giữa chừng cũng không mất phần nào. Ghi lỗi thì vẫn soạn bài như thường.
N('Soạn: phần cần lưu riêng','n8n-nodes-base.code',2,[X(11),Y(-1.8)],{jsCode:"return ($('Soạn: chuẩn bị').first().json.luu_rieng || []).map(json => ({ json }));"}); C('Soạn: khóa bộ tư liệu','Soạn: phần cần lưu riêng');
luuTuLieu('Soạn: lưu riêng từng phần',[X(12),Y(-1.8)]); C('Soạn: phần cần lưu riêng','Soạn: lưu riêng từng phần');
IF('Cần đọc ảnh?', [X(10), Y(0.5)], '={{ $json.needVision }}'); C('Soạn: dữ liệu đã khóa', 'Cần đọc ảnh?'); C('Soạn mới?', 'Cần đọc ảnh?',1);
N('Soạn: hai góc ảnh','n8n-nodes-base.code',2,[X(11),Y(0.4)],{jsCode:'return $input.first().json.vision_keys.map(key=>({json:{key}}));'});C('Cần đọc ảnh?', 'Soạn: hai góc ảnh');
s3Down('R2: tải ảnh bìa (nhận mẫu)', [X(12), Y(-0.6)], '={{ $json.key }}'); C('Soạn: hai góc ảnh','R2: tải ảnh bìa (nhận mẫu)');
jsNode('Soạn: gắn ảnh', [X(12), Y(0)], '31-soan-gan-anh.js'); C('R2: tải ảnh bìa (nhận mẫu)', 'Soạn: gắn ảnh');
// Người viết: model trong cfg.modelViet gọi thẳng 9router; để trống hoặc model lỗi thì Hermes viết. Cùng một đề bài.
const DE_BAI = "($('Soạn: gắn ảnh').isExecuted ? $('Soạn: gắn ảnh').first().json.messages : $('Soạn: chuẩn bị').first().json.messages)";
IF('Viết bằng model riêng?', [X(12.6), Y(0.9)], "={{ !!$('Soạn: chuẩn bị').first().json.model }}");
N('9router: viết bài', 'n8n-nodes-base.httpRequest', 4.2, [X(13.2), Y(0)], { method: 'POST', url: ROUTER_CHAT, ...KHOA_9ROUTER, sendBody: true, specifyBody: 'json',
  jsonBody: `={{ JSON.stringify({ model: $('Soạn: chuẩn bị').first().json.model, messages: ${DE_BAI}, max_tokens: 16000, stream: false }) }}`, options: { timeout: 240000, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput', alwaysOutputData: true, credentials: CRED.router }); C('Viết bằng model riêng?', '9router: viết bài');
IF('9router trả bài?', [X(13.6), Y(0)], "={{ $json.choices?.[0]?.finish_reason !== 'length' && /\"caption\"/.test(String($json.choices?.[0]?.message?.content || '')) }}"); C('9router: viết bài', '9router trả bài?');
N('Hermes: viết bài', 'n8n-nodes-base.httpRequest', 4.2, [X(13), Y(0.5)], { method: 'POST', url: HERMES_URL, authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json',
  jsonBody: `={{ JSON.stringify({ model: "opalina_cskh", messages: ${DE_BAI}, temperature: 0.7, max_tokens: 8192 }) }}`, options: { timeout: 240000, response: { response: { neverError: true } } } },
  { credentials: CRED.hermes, onError: 'continueRegularOutput', alwaysOutputData: true });
C('Soạn: gắn ảnh', 'Viết bằng model riêng?'); C('Cần đọc ảnh?', 'Viết bằng model riêng?', 1); C('Viết bằng model riêng?', 'Hermes: viết bài', 1); C('9router trả bài?', 'Hermes: viết bài', 1);
// Đọc lại bài vừa viết; còn câu sáo hoặc sai tiếng nói người tặng thì model sửa một lượt, đạt rồi thì đi thẳng.
jsNode('Soát giọng', [X(13.6), Y(1.2)], '34-soat-giong.js', { inject: ['nguoiNhan', 'chuyenDip', 'soatKhac'] }); C('Hermes: viết bài', 'Soát giọng'); C('9router trả bài?', 'Soát giọng');
IF('Cần sửa giọng?', [X(14), Y(1.2)], '={{ $json.sua }}'); C('Soát giọng', 'Cần sửa giọng?');
N('9router: sửa giọng', 'n8n-nodes-base.httpRequest', 4.2, [X(14.4), Y(1.1)], { method: 'POST', url: ROUTER_CHAT, ...KHOA_9ROUTER, sendBody: true, specifyBody: 'json',
  jsonBody: "={{ JSON.stringify({ model: $('Soạn: chuẩn bị').first().json.model, messages: $json.messages, max_tokens: 16000, stream: false }) }}", options: { timeout: 180000, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput', alwaysOutputData: true, credentials: CRED.router });
// Bài do Hermes viết (chưa chọn model riêng, hoặc 9router vừa lỗi) thì Hermes tự sửa, không gọi lại 9router đang hỏng.
IF('Hermes sửa giọng?', [X(14.2), Y(1.3)], '={{ $json.hermes }}'); C('Cần sửa giọng?', 'Hermes sửa giọng?'); C('Hermes sửa giọng?', '9router: sửa giọng', 1);
N('Hermes: sửa giọng', 'n8n-nodes-base.httpRequest', 4.2, [X(14.4), Y(1.5)], { method: 'POST', url: HERMES_URL, authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json',
  jsonBody: '={{ JSON.stringify({ model: "opalina_cskh", messages: $json.messages, temperature: 0.7, max_tokens: 8192 }) }}', options: { timeout: 240000, response: { response: { neverError: true } } } }, { credentials: CRED.hermes, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Hermes sửa giọng?', 'Hermes: sửa giọng');
jsNode('Kiểm bài', [X(14), Y(0.5)], '32-kiem-bai.js', { inject: ['THEME_KIT', 'kieu', 'bai', 'luatChu', 'nguoiNhan', 'chuyenDip'] }); C('9router: sửa giọng', 'Kiểm bài'); C('Hermes: sửa giọng', 'Kiểm bài'); C('Cần sửa giọng?', 'Kiểm bài', 1);
jsNode('Soạn: tư liệu đã dùng', [X(15), Y(-0.5)], '33-danh-dau-da-dung.js'); C('Bài: lưu bản xem trước', 'Soạn: tư liệu đã dùng'); C('Soạn: tư liệu đã dùng', 'Tư liệu: đánh dấu đã dùng');

// ===== Lane D: ảnh =====
dtGet('Bài: đọc (đổi ảnh)', [X(6), Y(2)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Bài: đọc (đổi ảnh)', 2);
jsNode('Ảnh: đổi chế độ', [X(7), Y(2)], '40-anh-doi-che-do.js', { inject: ['dash', 'OCC', 'THEME_KIT', 'bai', 'bia'] }); C('Bài: đọc (đổi ảnh)', 'Ảnh: đổi chế độ');
jsNode('Ảnh: chuẩn bị', [X(15), Y(1.5)], '41-anh-chuan-bi.js', { inject: ['THEME_KIT+', 'bia', 'bai'] }); IF('Giữ bản cũ?', [X(14),Y(1.6)],'={{ !!$json._reject }}'); C('Kiểm bài','Giữ bản cũ?'); C('Giữ bản cũ?', 'TG: trả lời'); C('Giữ bản cũ?', 'Ảnh: chuẩn bị',1); SW('Ảnh: đi đâu?', [X(8),Y(2)],"={{ $json._menu === 'dai' ? 'dai' : $json._menu ? 'menu' : $json._stop ? 'bao' : 'anh' }}",['anh','menu','bao','dai']); C('Ảnh: đổi chế độ','Ảnh: đi đâu?'); C('Ảnh: đi đâu?', 'Ảnh: chuẩn bị'); C('Ảnh: đi đâu?', 'TG: trả lời',2);
// 🎀 Style bìa của dịp đang dùng, mỗi trang sáu nút (kieu.js → trangKieu), mỗi style một tông màu và họa tiết riêng.
const kieuNut = i => [`={{ $json.o[${i}][0] }}`, `={{ $json.o[${i}][1] }}`];
tgSend('TG: menu trang trí', [X(9), Y(2.2)], CHAT, '={{ $json.reply }}', [[kieuNut(0), kieuNut(1)], [kieuNut(2), kieuNut(3)], [kieuNut(4), kieuNut(5)], [['={{ $json.them }}', "={{ 'tt|' + $json.draft_id + '|trang' + $json.tiep }}"]], [['📅 Đổi dịp (viết lại bài)', "={{ 'r|' + $json.draft_id + '|dates' }}"], ['⬅️ Về bài', "={{ 'v|' + $json.draft_id }}"]]]); C('Ảnh: đi đâu?', 'TG: menu trang trí', 1);
// 🏷 Mười sáu mẫu dải ưu đãi (dai-gia.js). Thêm bớt mẫu thì sửa số hàng ở đây (test kiểm).
tgSend('TG: menu dải giá', [X(9), Y(2.9)], CHAT, '={{ $json.reply }}', [...Array.from({ length: 8 }, (_, i) => [kieuNut(2 * i), kieuNut(2 * i + 1)]), [['={{ $json.tu }}', "={{ 'dg|' + $json.draft_id + '|auto' }}"], ['⬅️ Về bài', "={{ 'v|' + $json.draft_id }}"]]]); C('Ảnh: đi đâu?', 'TG: menu dải giá', 3);
IF('Sửa ảnh?', [X(16), Y(1.5)], '={{ $json._edit }}'); C('Ảnh: chuẩn bị', 'Sửa ảnh?');
s3Down('R2: tải ảnh bìa', [X(17), Y(1)], '={{ $json._cover }}');
IF('Cần model ảnh?', [X(16),Y(3)],'={{ $json._ai }}'); C('Sửa ảnh?', 'Cần model ảnh?'); C('Cần model ảnh?','R2: tải ảnh bìa');
// Bìa: ảnh gốc (hoặc ảnh model đã trang trí) → BMP đúng hướng → vẽ bìa + logo bằng JS → JPEG.
N('Bìa: các tệp','n8n-nodes-base.code',2,[X(17),Y(3)],{jsCode:'return $input.first().json._keys.map(key=>({json:{key}}));'}); C('Cần model ảnh?', 'Bìa: các tệp',1);
s3Down('R2: ảnh gốc làm bìa',[X(18),Y(3)],'={{ $json.key }}'); C('Bìa: các tệp','R2: ảnh gốc làm bìa');
const imageStep=(name,x,y,params,options)=>N(name,'n8n-nodes-base.editImage',2,[X(x),Y(y)],{operation:'resize',resizeOption:'onlyIfLarger',dataPropertyName:'data',...params,options},{onError:'continueRegularOutput'});
const box="={{ $('Ảnh: chuẩn bị').first().json._pair ? 1300 : 2048 }}";
imageStep('Bìa: chuẩn hóa',23,3,{width:box,height:box},{format:'bmp'}); C('R2: ảnh gốc làm bìa','Bìa: chuẩn hóa');
jsNode('Bìa: dựng',[X(24),Y(3)],'45-bia-dung.js',{inject:['veBia']}); C('Bìa: chuẩn hóa','Bìa: dựng');
imageStep('Bìa: xuất JPEG',25,3,{width:4096,height:4096},{format:'jpeg',quality:93,fileName:'cover.jpg'}); C('Bìa: dựng','Bìa: xuất JPEG');
jsNode('Bìa: kiểm JPEG',[X(26),Y(3)],'46-kiem-bia.js'); C('Bìa: xuất JPEG','Bìa: kiểm JPEG'); C('Bìa: kiểm JPEG','Có ảnh mới?');

jsNode('Ảnh: data URL', [X(18), Y(1)], '42-anh-data-url.js'); C('R2: tải ảnh bìa', 'Ảnh: data URL');
const imgBody = model => `={{ JSON.stringify({ model: ${model}, prompt: $('Ảnh: data URL').first().json.prompt, image: $('Ảnh: data URL').first().json.image, size: $('Ảnh: data URL').first().json.size, quality: $('Ảnh: data URL').first().json.quality, output_format: "jpeg", response_format: "b64_json" }) }}`;
// Khóa 9router nằm trong credential CRED.router (anh Thái dán trên n8n). Node chỉ trỏ tới credential, địa chỉ gọi là IP LAN.
const imgNode = (name, pos, model) => N(name, 'n8n-nodes-base.httpRequest', 4.2, pos, { method: 'POST', url: ROUTER_IMG, ...KHOA_9ROUTER, sendBody: true, specifyBody: 'json', jsonBody: imgBody(model), options: { timeout: model.endsWith(".model") ? 600000 : 240000, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput', alwaysOutputData: true, credentials: CRED.router });
imgNode('Ảnh: gọi model (9router)', [X(19), Y(1)], "$('Ảnh: data URL').first().json.model"); IF('Đọc được ảnh gốc?', [X(18.5), Y(1.8)], '={{ !!$json.image }}'); C('Ảnh: data URL', 'Đọc được ảnh gốc?'); C('Đọc được ảnh gốc?', 'Ảnh: gọi model (9router)');
IF('Model trả ảnh?', [X(20), Y(1)], '={{ !!($json.data && $json.data[0] && $json.data[0].b64_json) }}'); C('Ảnh: gọi model (9router)', 'Model trả ảnh?');
imgNode('Ảnh: gọi model dự phòng', [X(21), Y(1.6)], "$('Ảnh: data URL').first().json.fallback"); C('Model trả ảnh?', 'Ảnh: gọi model dự phòng', 1);
jsNode('Ảnh: lấy kết quả', [X(22), Y(1)], '43-anh-lay-ket-qua.js'); C('Model trả ảnh?', 'Ảnh: lấy kết quả', 0); C('Ảnh: gọi model dự phòng', 'Ảnh: lấy kết quả'); C('Đọc được ảnh gốc?', 'Ảnh: lấy kết quả', 1);
IF('Có ảnh mới?', [X(23), Y(1)], '={{ $json._ok }}'); C('Ảnh: lấy kết quả', 'Bìa: chuẩn hóa');
s3Up('R2: lưu ảnh đã sửa', [X(24), Y(0.6)], '={{ $json._key }}'); C('Có ảnh mới?', 'R2: lưu ảnh đã sửa', 0);
jsNode('Ảnh: ghi vào bài', [X(25), Y(1.5)], '44-anh-ghi-vao-bai.js'); C('R2: lưu ảnh đã sửa', 'Ảnh: ghi vào bài'); C('Có ảnh mới?', 'Ảnh: ghi vào bài', 1); C('Sửa ảnh?', 'Ảnh: ghi vào bài', 1);

// ===== Lane E: lưu + xem trước =====
IF('Bản mới?', [X(26),Y(1.5)], '={{ $json._revision == null }}'); C('Ảnh: ghi vào bài','Bản mới?');
dtWrite('Bài: lưu bản xem trước', [X(27), Y(0.6)], 'posts', null, allCols('posts', '$json'),{},'insert');
C('Bản mới?', 'Bài: lưu bản xem trước');
const sameDraft = {draft_id:'={{ $json.draft_id }}',chat_id:CHAT};
// _cu: trạng thái trước khi sửa (gỡ lịch: scheduled). Dòng đã đổi ở lượt khác thì không ghi đè, "Xem trước: bài" báo lại.
update('Bài: cập nhật nếu chưa đăng',[X(27),Y(2.2)],'posts',{...sameDraft,status:"={{ $json._cu || 'review' }}",updated_ms:'={{ $json._revision }}'},
  Object.fromEntries(['status','schedule_ms','caption','theme','image_mode','media_json','product_ids','product_json','notes','updated_ms','meta_json'].map(k=>[k,`={{ $json.${k} }}`])),{alwaysOutputData:true});
C('Bản mới?', 'Bài: cập nhật nếu chưa đăng',1);
N('Xem trước: bài', 'n8n-nodes-base.code', 2, [X(28), Y(1.5)], { jsCode: "// Dòng vừa lưu, hoặc bài được mở lại. Lưu không trúng dòng nào (đã sửa ở lượt khác) thì báo, không im lặng.\nconst rows=$input.all().map(i=>i.json).filter(r=>r.draft_id);\nconst goc=r=>{try{return JSON.parse(r.meta_json).goc}catch(e){return ''}};\nif(rows.length) return rows.map(r=>({json:{...r,_web:(goc(r)||r.draft_id.replace(/[VW]$/i,''))+'W'}}));\nconst b=$('TG: đọc nút').isExecuted?$('TG: đọc nút').first().json:{chat_id:'test',draft_id:''};\nreturn [{json:{_mat:true,chat_id:b.chat_id,draft_id:b.act==='kn'?'':b.draft_id,_web:'-'}}];" });
C('Bài: lưu bản xem trước', 'Xem trước: bài'); C('Bài: cập nhật nếu chưa đăng', 'Xem trước: bài');
dtGet('Xem trước: bài web', [X(28.6), Y(1.5)], 'posts', [{ keyName: 'draft_id', keyValue: '={{ $json._web }}' }, { keyName: 'chat_id', keyValue: CHAT }], { executeOnce: true }); C('Xem trước: bài', 'Xem trước: bài web');
jsNode('Xem trước: chuẩn bị', [X(29.2), Y(1.5)], '50-xem-truoc.js',{inject:['OCC','THEME_KIT','bia','bai','gio','the']}); C('Xem trước: bài web', 'Xem trước: chuẩn bị');
IF('Có ảnh xem trước?', [X(29.8), Y(1.5)], "={{ !!$json.preview_key }}"); C('Xem trước: chuẩn bị', 'Có ảnh xem trước?');
s3Down('R2: tải ảnh xem trước', [X(30.4), Y(1)], '={{ $json.preview_key }}'); C('Có ảnh xem trước?', 'R2: tải ảnh xem trước', 0);
N('TG: gửi ảnh xem trước', 'n8n-nodes-base.telegram', 1.2, [X(31), Y(1)], { operation: 'sendPhoto', chatId: "={{ $('Có ảnh xem trước?').first(0).json.chat_id }}", binaryData: true, binaryPropertyName: 'data', additionalFields: { caption: "={{ $('Có ảnh xem trước?').first(0).json.photo_caption }}" } }, { onError: 'continueRegularOutput', ...tgCred() });
C('R2: tải ảnh xem trước', 'TG: gửi ảnh xem trước');
N('Xem trước: tin kèm nút', 'n8n-nodes-base.code', 2, [X(31.6), Y(1)], { jsCode: "return [$('Có ảnh xem trước?').first(0)].map(i=>({json:i.json}));" }); C('TG: gửi ảnh xem trước', 'Xem trước: tin kèm nút');
// Năm bộ nút theo trạng thái: bài ảnh chờ duyệt, bài video/chữ chờ duyệt, bài đang hẹn giờ, bài trong kho (đã lưu, đã hủy, đăng lỗi), bài đang có trên Page.
SW('Xem trước: bộ nút nào?', [X(32.2), Y(1.5)], '={{ $json.kb }}', ['anh', 'chu', 'hen', 'kho', 'bao', 'dang']); C('Xem trước: tin kèm nút', 'Xem trước: bộ nút nào?'); C('Có ảnh xem trước?', 'Xem trước: bộ nút nào?', 1);
const nut = (label, act, arg = '') => [label, `={{ '${act}|' + $json.draft_id${arg ? ` + '|${arg}'` : ''} }}`];
const WEB_NUT = ['={{ $json.web_label }}', '={{ $json.web_cb }}'], KHO_NUT = ['📂 Kho mẫu', '={{ $json.kho_cb }}'], LUU_NUT = nut('💾 Lưu vào kho', 'kl');
const nutGio = n => ["={{ '🕗 ' + $('Cấu hình').first().json.postSlots[" + (n - 1) + "] }}", `={{ 's|' + $json.draft_id + '|${n}' }}`]; // giờ đăng chỉnh được trên web
const DANG = [nut('✅ Đăng ngay', 'p'), nutGio(1), nutGio(2), nut('📅 Chọn giờ', 'sd')];
const SUA = [nut('♻️ Viết lại', 'r'), ['={{ $json.prev_label }}', "={{ 'z|' + $json.draft_id }}"]], KM_NUT = ['={{ $json.km_label }}', "={{ 'km|' + $json.draft_id }}"];
tgSend('TG: gửi bài + nút duyệt', [X(33), Y(0)], CHAT, '={{ $json.text }}', [DANG, [nut('🖼 Ảnh gốc', 'o'), nut('✨ Ảnh nhấn', 'l'), nut('🎨 Ảnh dịp lễ', 'e')], [nut('🧩 Bìa ghép', 'g'), nut('📰 Ghép tạp chí', 'g', 'tapchi'), nut('🎉 Ghép lễ hội', 'g', 'lehoi')], [['={{ $json.tt_label }}', "={{ 'tt|' + $json.draft_id }}"]], [['={{ $json.dai_label }}', "={{ 'dg|' + $json.draft_id }}"]], [KM_NUT, WEB_NUT], SUA, [LUU_NUT, KHO_NUT, nut('❌ Hủy', 'x')]]);
tgSend('TG: duyệt video hoặc chữ', [X(33), Y(1)], CHAT, '={{ $json.text }}', [DANG, [KM_NUT, ...SUA], [LUU_NUT, KHO_NUT, nut('❌ Hủy', 'x')]]);
tgSend('TG: bài đang hẹn giờ', [X(33), Y(2)], CHAT, '={{ $json.text }}', [[nut('✏️ Gỡ lịch để sửa', 'u'), nut('📅 Đổi giờ', 'sd')], [nut('✅ Đăng ngay', 'p'), WEB_NUT], [LUU_NUT, KHO_NUT, nut('❌ Hủy', 'x')]]);
tgSend('TG: bài trong kho', [X(33), Y(3)], CHAT, '={{ $json.text }}', [[nut('♻️ Dùng lại để đăng bài mới', 'kn')], [WEB_NUT, KHO_NUT], [['={{ $json.ba_label }}', '={{ $json.ba_cb }}']]]);
tgSend('TG: bài trên Page', [X(33), Y(3.8)], CHAT, '={{ $json.text }}', [[nut('✏️ Sửa lời trên Page', 'lp'), ['🔗 Đổi link', '={{ $json.lk_cb }}']], [nut('♻️ Dùng lại để đăng bài mới', 'kn')], [WEB_NUT, KHO_NUT], [['={{ $json.ba_label }}', '={{ $json.ba_cb }}'], ['📄 Bài trên Page', 'ds|fb|0']]]);
['TG: gửi bài + nút duyệt', 'TG: duyệt video hoặc chữ', 'TG: bài đang hẹn giờ', 'TG: bài trong kho', 'TG: trả lời', 'TG: bài trên Page'].forEach((n, i) => C('Xem trước: bộ nút nào?', n, i));

// ===== Lane S: sửa nhanh (giá và ưu đãi, bản trước, dùng lại, gỡ lịch, mở bài) =====
dtGet('Sửa: đọc bài', [X(6), Y(16)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Sửa: đọc bài', 8);
jsNode('Sửa: tìm mã', [X(7), Y(16)], '23-sua-tim-ma.js', { inject: ['bai'] }); C('Sửa: đọc bài', 'Sửa: tìm mã');
IF('Sửa: cần giá web?', [X(8), Y(16)], '={{ $json.can }}'); C('Sửa: tìm mã', 'Sửa: cần giá web?');
dtGet('Sửa: đọc bài web', [X(9), Y(15.5)], 'posts', [{ keyName: 'draft_id', keyValue: '={{ $json.web_id }}' }, { keyName: 'chat_id', keyValue: CHAT }], { executeOnce: true }); C('Sửa: cần giá web?', 'Sửa: đọc bài web');
IF('Sửa: có mã sản phẩm?', [X(10), Y(15.5)], "={{ !!($('Sửa: tìm mã').first().json.ids || ($json.status === 'web_posted' && $json.product_ids)) }}"); C('Sửa: đọc bài web', 'Sửa: có mã sản phẩm?');
N('Sửa: giá web', 'n8n-nodes-base.httpRequest', 4.2, [X(11), Y(15)], { url: 'https://opalina.vn/wp-json/wc/store/v1/products', sendQuery: true, queryParameters: { parameters: [{ name: 'include', value: "={{ $('Sửa: tìm mã').first().json.ids || $json.product_ids }}" }] }, options: { timeout: 12000, response: { response: { neverError: true } } } }, { executeOnce: true, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Sửa: có mã sản phẩm?', 'Sửa: giá web');
IF('Sửa: nhiều phân loại?', [X(11.4), Y(15)], `={{ ${COGIA('Sửa: giá web')} }}`); C('Sửa: giá web', 'Sửa: nhiều phân loại?'); // mẫu một giá thì khỏi chờ thêm một lượt đọc web
giaPhanLoai('Sửa: giá phân loại', [X(11.7), Y(14.6)], 'Sửa: giá web', 12000); C('Sửa: nhiều phân loại?', 'Sửa: giá phân loại');
jsNode('Bài: sửa nhanh', [X(12), Y(16)], '22-sua-nhanh.js', { inject: ['dash', 'THEME_KIT', 'bia', 'bai', 'gio', 'luatChu', 'giaWeb'] }); C('Sửa: giá phân loại', 'Bài: sửa nhanh'); C('Sửa: nhiều phân loại?', 'Bài: sửa nhanh', 1); C('Sửa: có mã sản phẩm?', 'Bài: sửa nhanh', 1); C('Sửa: cần giá web?', 'Bài: sửa nhanh', 1);
SW('Sửa: đi đâu?', [X(13), Y(16)], '={{ $json._route }}', ['anh', 'xem', 'menu', 'bao']); C('Bài: sửa nhanh', 'Sửa: đi đâu?'); C('Sửa: đi đâu?', 'Ảnh: chuẩn bị'); C('Sửa: đi đâu?', 'Xem trước: bài', 1); C('Sửa: đi đâu?', 'TG: trả lời', 3);
const km = (label, arg) => nut(label, 'km', arg);
tgSend('TG: menu ưu đãi', [X(14), Y(16.5)], CHAT, '={{ $json.reply }}', [[km('10%', 'p10'), km('15%', 'p15'), km('20%', 'p20'), km('30%', 'p30'), km('50%', 'p50')], [km('🔥 Sale', 'sale'), km('🔥 Hot', 'hot'), km('⚡ Flash sale', 'flash')], [km('🔥 Siêu khuyến mãi', 'sieu'), km('🎁 Ưu đãi', 'uudai')], [km('🎉 Ngày đôi', 'doi'), km('🖤 Black Friday', 'bf')], [km('💝 Tri ân', 'trian'), km('🧡 Tạ ơn', 'taon'), km('🎊 Khai trương', 'khai')], [km('🌐 Theo giá đang bán trên web', 'web')], [km('🙈 Ẩn giá', 'an'), km('🚫 Bỏ ưu đãi', 'tat'), nut('⬅️ Về bài', 'v')]]); C('Sửa: đi đâu?', 'TG: menu ưu đãi', 2);

// ===== Lane K: kho mẫu =====
dtGet('Kho: đọc bài', [X(6), Y(18)], 'posts', [{ keyName: 'chat_id', keyValue: btnChat }, { keyName: 'status', keyValue: "={{ ({ luu: 'saved', dang: 'posted', hen: 'scheduled', nhap: 'review' })[String($('TG: đọc nút').first().json.arg || 'luu').split(':')[0]] || 'saved' }}" }], { executeOnce: true }); C('Nút gì?', 'Kho: đọc bài', 9);
jsNode('Kho: dựng trang', [X(7), Y(18)], '25-kho-trang.js', { inject: ['OCC', 'THEME_KIT', 'bia', 'xoay'] }); C('Kho: đọc bài', 'Kho: dựng trang');
SW('Kho: loại tin?', [X(8), Y(18)], '={{ $json.loai }}', ['anh', 'chu', 'nav']); C('Kho: dựng trang', 'Kho: loại tin?');
s3Down('R2: ảnh trong kho', [X(9), Y(17)], '={{ $json.key }}'); C('Kho: loại tin?', 'R2: ảnh trong kho');
N('Kho: gắn ảnh', 'n8n-nodes-base.code', 2, [X(10), Y(17)], { jsCode: "const s=$('Kho: loại tin?').all(0); return $input.all().map((it,i)=>({json:s[i].json,...(it.binary?{binary:it.binary}:{})}));" }); C('R2: ảnh trong kho', 'Kho: gắn ảnh');
const THE_KHO = [[nut('♻️ Dùng lại', 'kn'), nut('👁 Xem bài', 'v'), nut('🗑 Bỏ', 'kx')]];
N('TG: ảnh trong kho', 'n8n-nodes-base.telegram', 1.2, [X(11), Y(17)], { operation: 'sendPhoto', chatId: CHAT, binaryData: true, binaryPropertyName: 'data', ...KB(THE_KHO), additionalFields: { caption: '={{ $json.text }}' } }, { onError: 'continueRegularOutput', ...tgCred() }); // Ảnh không tải được (đã xóa trên R2) thì thẻ vẫn hiện bằng chữ, không mất bài khỏi kho
IF('Kho: tải được ảnh?', [X(10.5), Y(17)], '={{ !!$binary?.data }}'); C('Kho: gắn ảnh', 'Kho: tải được ảnh?'); C('Kho: tải được ảnh?', 'TG: ảnh trong kho');
tgSend('TG: chữ trong kho', [X(9), Y(18)], CHAT, '={{ $json.text }}', THE_KHO); C('Kho: loại tin?', 'TG: chữ trong kho', 1); C('Kho: tải được ảnh?', 'TG: chữ trong kho', 1);
const muc = k => [`={{ $json.n_${k} }}`, `={{ $json.c_${k} }}`];
tgSend('TG: menu kho', [X(9), Y(19)], CHAT, '={{ $json.text }}', [[muc('luu'), muc('dang')], [muc('hen'), muc('nhap')], [['📦 Ảnh, clip gửi chung', 'tl|ds'], ['🔁 Lịch đăng lại', 'xv||m']], [['⬅️ Trước', '={{ $json.c_truoc }}'], ['Sau ➡️', '={{ $json.c_sau }}']]]); C('Kho: loại tin?', 'TG: menu kho', 2);
dtGet('Kho: đọc bản cần lưu', [X(6), Y(20)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Kho: đọc bản cần lưu', 10);
jsNode('Kho: chụp bản lưu', [X(7), Y(20)], '24-kho-luu.js', { inject: ['dash', 'bai'] }); C('Kho: đọc bản cần lưu', 'Kho: chụp bản lưu');
IF('Kho: lưu được?', [X(8), Y(20)], '={{ $json._ok }}'); C('Kho: chụp bản lưu', 'Kho: lưu được?');
dtWrite('Kho: ghi', [X(9), Y(20)], 'posts', 'draft_id', allCols('posts', '$json')); C('Kho: lưu được?', 'Kho: ghi');
N('Kho: tin báo', 'n8n-nodes-base.code', 2, [X(10), Y(20.5)], { jsCode: "const j=$('Kho: chụp bản lưu').first().json;\nreturn [{json:{chat_id:j.chat_id,reply:j.reply,l1:'📂 Mở kho mẫu',c1:'k|'+(j.goc||'')+'|luu:0',l2:'⬅️ Về bài',c2:'v|'+(j.ve||'')}}];" }); C('Kho: ghi', 'Kho: tin báo'); C('Kho: lưu được?', 'Kho: tin báo', 1);
tgSend('TG: trả lời + hai nút', [X(11), Y(20.5)], CHAT, '={{ $json.reply }}', [[['={{ $json.l1 }}', '={{ $json.c1 }}'], ['={{ $json.l2 }}', '={{ $json.c2 }}']]]); C('Kho: tin báo', 'TG: trả lời + hai nút');

// ===== Lane W: bài sản phẩm cho opalina.vn (post website) =====
const WPB = 'https://opalina.vn/wp-json', wpNode = (name, pos, method, url, extra = {}, more = {}) => N(name, 'n8n-nodes-base.httpRequest', 4.2, pos, { method, url, authentication: 'predefinedCredentialType', nodeCredentialType: 'wordpressApi', ...extra, options: { timeout: 120000, response: { response: { neverError: true } }, ...(extra.options || {}) } }, { ...(CRED.wordpress ? { credentials: { wordpressApi: CRED.wordpress } } : {}), onError: 'continueRegularOutput', alwaysOutputData: true, ...more });
const wpJson = body => ({ sendBody: true, specifyBody: 'json', jsonBody: `={{ JSON.stringify(${body}) }}` });
const webId = "={{ (/^D[A-Za-z0-9]{2,35}$/.test($('TG: đọc nút').first().json.arg || '') ? $('TG: đọc nút').first().json.arg : $('TG: đọc nút').first().json.draft_id).replace(/W$/i, '') + 'W' }}";
const wRow = (name, pos, id) => dtGet(name, pos, 'posts', [{ keyName: 'draft_id', keyValue: id }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true });
wRow('Web: đọc bài web', [X(6), Y(10)], webId); C('Nút gì?', 'Web: đọc bài web', 6);
jsNode('Web: tìm bài FB', [X(6.6), Y(10)], '99-web-tim-bai.js'); C('Web: đọc bài web', 'Web: tìm bài FB');
wRow('Web: đọc bài FB', [X(7.2), Y(10)], '={{ $json.fb_id }}'); C('Web: tìm bài FB', 'Web: đọc bài FB');
// Mọi bài và tư liệu của chat: ảnh trang trí, clip của cùng mẫu nằm ở bài khác cũng được gom vào bài web.
dtGet('Web: đọc mọi bài', [X(7.5), Y(9.4)], 'posts', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Web: đọc bài FB', 'Web: đọc mọi bài');
dtGet('Web: đọc tư liệu', [X(7.8), Y(10.6)], 'inbox', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Web: đọc mọi bài', 'Web: đọc tư liệu');
N('Web: sản phẩm hiện có', 'n8n-nodes-base.httpRequest', 4.2, [X(8.2), Y(10)], { url: 'https://opalina.vn/wp-json/wc/store/v1/products', sendQuery: true, queryParameters: { parameters: [{ name: 'per_page', value: '100' }, { name: 'orderby', value: 'date' }] }, options: { timeout: 30000, response: { response: { neverError: true } } } }, { executeOnce: true, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Web: đọc tư liệu', 'Web: sản phẩm hiện có');
// Sản phẩm đang bán thì soạn bản sửa: đọc trang thật trước (context=edit: đúng chữ đang lưu, chưa qua bộ dựng trang của WordPress).
const WP_LOI = id => ({ sendQuery: true, queryParameters: { parameters: [{ name: 'include', value: id }, { name: 'status', value: 'any' }, { name: 'context', value: 'edit' }, { name: '_fields', value: 'id,status,slug,name,description,short_description,meta_data' }] } });
IF('Web: đang bán?', [X(8.5), Y(10)], "={{ (r => r.status === 'web_posted' && /^[1-9]\\d*$/.test(r.product_ids || ''))($('Web: đọc bài web').first().json) }}"); C('Web: sản phẩm hiện có', 'Web: đang bán?');
wpNode('Web: trang đang bán', [X(8.8), Y(9.4)], 'GET', WPB + '/wc/v3/products', WP_LOI("={{ $('Web: đọc bài web').first().json.product_ids }}"), { executeOnce: true }); C('Web: đang bán?', 'Web: trang đang bán');
jsNode('Web: chuẩn bị', [X(9), Y(10)], '100-web-chuan-bi.js', { inject: ['dash', 'web', 'OCC', 'THEME_KIT', 'tuLieuWeb', 'banSua'] }); C('Web: trang đang bán', 'Web: chuẩn bị'); C('Web: đang bán?', 'Web: chuẩn bị', 1);
SW('Web: đủ thông tin?', [X(10), Y(10)], '={{ $json._route }}', ['go', 'need', 'stop']); C('Web: chuẩn bị', 'Web: đủ thông tin?'); C('Web: đủ thông tin?', 'Trả lời: loại nào?', 2);
N('Web: hai ảnh', 'n8n-nodes-base.code', 2, [X(11), Y(10)], { jsCode: 'return $input.first().json.vision_keys.map(key=>({json:{key}}));' }); C('Web: đủ thông tin?', 'Web: hai ảnh');
s3Down('R2: ảnh nhận mẫu (web)', [X(12), Y(10)], '={{ $json.key }}'); C('Web: hai ảnh', 'R2: ảnh nhận mẫu (web)');
jsNode('Web: gắn ảnh', [X(13), Y(10)], '101-web-gan-anh.js'); C('R2: ảnh nhận mẫu (web)', 'Web: gắn ảnh');
// Người viết bài web: cfg.modelWeb gọi thẳng 9router; để trống (mặc định) hoặc model lỗi thì Hermes viết. Cùng một đề bài.
IF('Web: chọn người viết', [X(13.3), Y(10)], "={{ !!$('Web: chuẩn bị').first().json._model }}"); C('Web: gắn ảnh', 'Web: chọn người viết');
N('9router: viết bài web', 'n8n-nodes-base.httpRequest', 4.2, [X(13.5), Y(9.8)], { method: 'POST', url: ROUTER_CHAT, ...KHOA_9ROUTER, sendBody: true, specifyBody: 'json',
  jsonBody: "={{ JSON.stringify({ model: $('Web: chuẩn bị').first().json._model, messages: $('Web: gắn ảnh').first().json.messages, max_tokens: 16000, stream: false }) }}", options: { timeout: 240000, response: { response: { neverError: true } } } }, { onError: 'continueRegularOutput', alwaysOutputData: true, credentials: CRED.router }); C('Web: chọn người viết', '9router: viết bài web');
jsNode('Web: bài 9router', [X(13.7), Y(9.8)], '101b-web-bai-9router.js'); C('9router: viết bài web', 'Web: bài 9router');
IF('Web: dùng bài 9router?', [X(13.9), Y(9.8)], '={{ $json._dung }}'); C('Web: bài 9router', 'Web: dùng bài 9router?');
N('Hermes: viết bài web', 'n8n-nodes-base.httpRequest', 4.2, [X(14.2), Y(10)], { method: 'POST', url: HERMES_URL, authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify({ model: "opalina_cskh", messages: $("Web: gắn ảnh").first().json.messages, temperature: 0.4, max_tokens: 8192 }) }}', options: { timeout: 240000, response: { response: { neverError: true } } } }, { credentials: CRED.hermes, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Web: chọn người viết', 'Hermes: viết bài web', 1); C('Web: dùng bài 9router?', 'Hermes: viết bài web', 1);
// Lời bài phải khớp tiêu đề và dáng chủ shop đặt: câu nào gọi sai dáng thì nhờ viết lại đúng câu đó, vẫn sai thì "Web: kiểm bài" bỏ câu.
jsNode('Web: soát lời', [X(14.5), Y(10)], '101c-web-soat-loi.js', { inject: ['web'] }); C('Hermes: viết bài web', 'Web: soát lời'); C('Web: dùng bài 9router?', 'Web: soát lời');
IF('Web: câu sai dáng?', [X(14.7), Y(10)], '={{ $json._sua }}'); C('Web: soát lời', 'Web: câu sai dáng?');
N('Hermes: sửa câu sai dáng', 'n8n-nodes-base.httpRequest', 4.2, [X(14.9), Y(9.8)], { method: 'POST', url: HERMES_URL, authentication: 'genericCredentialType', genericAuthType: 'httpHeaderAuth', sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify({ model: "opalina_cskh", messages: $json.messages, temperature: 0.3, max_tokens: 4096 }) }}', options: { timeout: 180000, response: { response: { neverError: true } } } }, { credentials: CRED.hermes, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Web: câu sai dáng?', 'Hermes: sửa câu sai dáng');
jsNode('Web: kiểm bài', [X(15), Y(10)], '102-web-kiem-bai.js', { inject: ['web', 'danhMuc', 'phanLoai', 'banSua'] }); C('Hermes: sửa câu sai dáng', 'Web: kiểm bài'); C('Web: câu sai dáng?', 'Web: kiểm bài', 1);
// Ghi: bài mới thì thêm dòng; bài cũ chỉ ghi khi trạng thái và bản sửa chưa đổi (đang đăng thì không ghi đè).
IF('Web: bài mới?', [X(16), Y(10.5)], '={{ !$json._old }}'); C('Web: kiểm bài', 'Web: bài mới?'); C('Web: đủ thông tin?', 'Web: bài mới?', 1);
dtWrite('Web: thêm bài', [X(17), Y(10)], 'posts', 'draft_id', allCols('posts', '$json'), {}); C('Web: bài mới?', 'Web: thêm bài');
update('Web: cập nhật bài', [X(17), Y(11)], 'posts', { draft_id: '={{ $json.draft_id }}', chat_id: CHAT, status: '={{ $json._old.status }}', updated_ms: '={{ $json._old.updated_ms }}' }, Object.fromEntries(['status', 'caption', 'media_json', 'product_json', 'notes', 'updated_ms', 'meta_json'].map(k => [k, `={{ $json.${k} }}`]))); C('Web: bài mới?', 'Web: cập nhật bài', 1);
IF('Web: còn thiếu?', [X(18), Y(10.5)], "={{ $('Web: chuẩn bị').first().json._route === 'need' }}"); C('Web: thêm bài', 'Web: còn thiếu?'); C('Web: cập nhật bài', 'Web: còn thiếu?');
tgSend('TG: hỏi thông tin web', [X(19), Y(11)], "={{ $('Web: chuẩn bị').first().json.chat_id }}", "={{ $('Web: chuẩn bị').first().json.reply }}", [[['⬅️ Về bài Facebook', "={{ 'v|' + JSON.parse($('Web: chuẩn bị').first().json.meta_json).fb }}"], ['❌ Bỏ bài web', "={{ 'wx|' + $('Web: chuẩn bị').first().json.draft_id }}"]]]); C('Web: còn thiếu?', 'TG: hỏi thông tin web');
jsNode('Web: xem trước', [X(19), Y(10)], '103-web-xem-truoc.js', { inject: ['banSua'] }); C('Web: còn thiếu?', 'Web: xem trước', 1);
N('TG: gửi tệp bài web', 'n8n-nodes-base.telegram', 1.2, [X(20), Y(10)], { operation: 'sendDocument', chatId: CHAT, binaryData: true, binaryPropertyName: 'data', additionalFields: { caption: '={{ $json.chu_tep }}' } }, { onError: 'continueRegularOutput', ...tgCred() }); C('Web: xem trước', 'TG: gửi tệp bài web');
const webKeys = P => [[['✅ Đăng lên web', `={{ 'wp|' + ${P}.draft_id }}`], ['📥 Lưu nháp WP', `={{ 'wd|' + ${P}.draft_id }}`]], [['♻️ Viết lại', `={{ 'w|' + ${P}.draft_id }}`], ['❌ Bỏ bài web', `={{ 'wx|' + ${P}.draft_id }}`]], [['🗂 Ảnh, clip', `={{ 'wm|' + ${P}.draft_id }}`], ['📂 Danh mục', `={{ 'wc|' + ${P}.draft_id }}`]], [['✏️ Sửa tiêu đề', `={{ 'wt|' + ${P}.draft_id }}`], ['⬅️ Về bài Facebook', `={{ 'v|' + ${P}.fb_id }}`]]];
const WP0 = "$('Web: xem trước').first().json";
tgSend('TG: duyệt bài web', [X(21), Y(10)], `={{ ${WP0}.chat_id }}`, `={{ ${WP0}.text }}`, webKeys(WP0));
IF('Web: là bản sửa?', [X(20.5), Y(10)], `={{ !!${WP0}.sua }}`); C('TG: gửi tệp bài web', 'Web: là bản sửa?'); C('Web: là bản sửa?', 'TG: duyệt bài web', 1);
tgSend('TG: duyệt bản sửa', [X(21), Y(9.4)], `={{ ${WP0}.chat_id }}`, `={{ ${WP0}.text }}`, [[[`={{ ${WP0}.nut_len }}`, `={{ 'wn|' + ${WP0}.draft_id + '|' + ${WP0}.ma }}`]], [['♻️ Viết lại', `={{ 'w|' + ${WP0}.draft_id }}`], ['❌ Bỏ bản sửa', `={{ 'wh|' + ${WP0}.draft_id + '|' + ${WP0}.ma.split('.')[0] }}`]], [['✏️ Sửa tiêu đề', `={{ 'wt|' + ${WP0}.draft_id }}`], ['📝 Sửa nội dung', `={{ 'wt|' + ${WP0}.draft_id + '|nd' }}`]], [['🗂 Ảnh, clip', `={{ 'wm|' + ${WP0}.draft_id }}`], ['📂 Danh mục', `={{ 'wc|' + ${WP0}.draft_id }}`]]]); C('Web: là bản sửa?', 'TG: duyệt bản sửa');
wRow('Web: đọc để xem', [X(6), Y(9)], webId); C('Nút gì?', 'Web: đọc để xem', 11);
jsNode('Web: mở bài đã soạn', [X(7), Y(9)], '99b-web-mo-bai.js', { inject: ['banSua'] }); C('Web: đọc để xem', 'Web: mở bài đã soạn');
IF('Web: mở được?', [X(8), Y(9)], "={{ $json._route === 'xem' }}"); C('Web: mở bài đã soạn', 'Web: mở được?'); C('Web: mở được?', 'Web: xem trước'); C('Web: mở được?', 'Trả lời: loại nào?', 1);

// ✏️ Sửa tiêu đề: hiện tiêu đề đang dùng, chữ gõ tiếp theo là tiêu đề mới, rồi đi đúng đường soạn lại ở trên để lời bài viết theo tiêu đề.
wRow('Tiêu đề: đọc bài', [X(6), Y(8)], webId); C('Nút gì?', 'Tiêu đề: đọc bài', 19);
jsNode('Tiêu đề: hỏi', [X(7), Y(8)], '126-web-tieu-de.js', { inject: ['banSua'] }); C('Tiêu đề: đọc bài', 'Tiêu đề: hỏi'); C('Tiêu đề: hỏi', 'Trả lời: loại nào?');
wRow('Web: đọc bài (đăng)', [X(6), Y(13)], webId); C('Nút gì?', 'Web: đọc bài (đăng)', 7);
jsNode('Web: chọn bài đăng', [X(7), Y(13)], '104-web-chon-bai.js', { inject: ['dash'] }); C('Web: đọc bài (đăng)', 'Web: chọn bài đăng');
SW('Web: làm gì?', [X(8), Y(13)], '={{ $json._route }}', ['post', 'drop', 'stop']); C('Web: chọn bài đăng', 'Web: làm gì?'); C('Web: làm gì?', 'TG: trả lời', 2);
const webRow = { draft_id: '={{ $json.draft_id }}', chat_id: CHAT, status: '={{ $json.status }}', updated_ms: '={{ $json.updated_ms }}' };
update('Web: bỏ bài', [X(9), Y(14)], 'posts', webRow, { status: 'web_cancelled', updated_ms: '={{ Date.now() }}' }); C('Web: làm gì?', 'Web: bỏ bài', 1);
N('Web: báo đã bỏ', 'n8n-nodes-base.code', 2, [X(10), Y(14)], { jsCode: "const r=$('Web: chọn bài đăng').first().json;\nreturn [{json:{chat_id:r.chat_id,reply:'🗑 Đã bỏ bài web '+r.draft_id+'. Bài Facebook không ảnh hưởng.'+(r.product_ids?' Bản nháp trong WordPress vẫn còn, xóa trong WordPress nếu không dùng.':'')}}];" }); C('Web: bỏ bài', 'Web: báo đã bỏ'); C('Web: báo đã bỏ', 'TG: trả lời');
update('Web: khóa bài', [X(9), Y(13)], 'posts', webRow, { status: 'web_posting', attempts: '={{ Number($json.attempts || 0) + 1 }}', updated_ms: '={{ Date.now() }}' }); C('Web: làm gì?', 'Web: khóa bài');
// Ảnh, clip bot đã tải lên WordPress những lần trước: hỏi xem còn trong thư viện không, còn thì không tải lại (0 = chưa có, WordPress trả danh sách trống).
const WPM = "(() => { try { return Object.values(JSON.parse($('Web: chọn bài đăng').first().json.meta_json).wpm || {}).map(Number).filter(n => n > 0).slice(-100).join(',') || '0'; } catch (e) { return '0'; } })()";
wpNode('WP: tệp đã có', [X(9.5), Y(12.2)], 'GET', WPB + '/wp/v2/media', { sendQuery: true, queryParameters: { parameters: [{ name: 'include', value: `={{ ${WPM} }}` }, { name: 'per_page', value: '100' }, { name: '_fields', value: 'id,source_url,mime_type' }] } }, { executeOnce: true }); C('Web: khóa bài', 'WP: tệp đã có');
wpNode('WP: tìm SKU', [X(10), Y(13)], 'GET', WPB + '/wc/v3/products', { sendQuery: true, queryParameters: { parameters: [{ name: 'sku', value: "={{ JSON.parse($('Web: chọn bài đăng').first().json.product_json).sku }}" }, { name: 'status', value: 'any' }] } }, { executeOnce: true }); C('WP: tệp đã có', 'WP: tìm SKU');
// Bản nháp lần trước, tìm theo số sản phẩm đã lưu (0 = chưa có, WordPress trả danh sách trống)
wpNode('WP: nháp đã có', [X(10.5), Y(13.7)], 'GET', WPB + '/wc/v3/products', { sendQuery: true, queryParameters: { parameters: [{ name: 'include', value: "={{ /^[1-9]\\d*$/.test($('Web: chọn bài đăng').first().json.product_ids || '') ? $('Web: chọn bài đăng').first().json.product_ids : '0' }}" }, { name: 'status', value: 'any' }] } }, { executeOnce: true }); C('WP: tìm SKU', 'WP: nháp đã có');
jsNode('Web: kế hoạch đăng', [X(11), Y(13)], '105-web-ke-hoach.js', { inject: ['tepWeb'] }); C('WP: nháp đã có', 'Web: kế hoạch đăng');
SW('Web: bước nào?', [X(12), Y(13)], '={{ $json._route }}', ['anh', 'san_pham', 'loi', 'xong']); C('Web: kế hoạch đăng', 'Web: bước nào?');
s3Down('R2: ảnh lên web', [X(13), Y(12.5)], '={{ $json.key }}'); C('Web: bước nào?', 'R2: ảnh lên web');
wpNode('WP: tải ảnh', [X(14), Y(12.5)], 'POST', WPB + '/wp/v2/media', { sendHeaders: true, headerParameters: { parameters: [{ name: 'Content-Disposition', value: "={{ 'attachment; filename=\"' + $('Web: kế hoạch đăng').all()[$itemIndex].json.file + '\"' }}" }, { name: 'Content-Type', value: "={{ $('Web: kế hoạch đăng').all()[$itemIndex].json.mime }}" }] }, sendBody: true, contentType: 'binaryData', inputDataFieldName: 'data', options: { timeout: 300000, batching: { batch: { batchSize: 1, batchInterval: 300 } } } }); C('R2: ảnh lên web', 'WP: tải ảnh');
jsNode('Web: dựng sản phẩm', [X(15), Y(13)], '106-web-dung-san-pham.js', { inject: ['web', 'tepWeb'] }); C('WP: tải ảnh', 'Web: dựng sản phẩm'); C('Web: bước nào?', 'Web: dựng sản phẩm', 1);
IF('Web: ảnh đủ?', [X(16), Y(13)], '={{ $json._ok }}'); C('Web: dựng sản phẩm', 'Web: ảnh đủ?');
wpNode('WP: lưu sản phẩm (nháp)', [X(17), Y(13)], 'POST', `={{ '${WPB}/wc/v3/products' + $json.path }}`, wpJson('$json.body')); C('Web: ảnh đủ?', 'WP: lưu sản phẩm (nháp)');
jsNode('Web: phân loại', [X(18), Y(13)], '107-web-phan-loai.js'); C('WP: lưu sản phẩm (nháp)', 'Web: phân loại');
SW('Web: có phân loại?', [X(19), Y(13)], "={{ !$json._ok ? 'loi' : $json._var ? 'co' : 'khong' }}", ['co', 'khong', 'loi']); C('Web: phân loại', 'Web: có phân loại?');
wpNode('WP: phân loại đang có', [X(19.7), Y(12)], 'GET', `={{ '${WPB}/wc/v3/products/' + $json.id + '/variations' }}`, { sendQuery: true, queryParameters: { parameters: [{ name: 'per_page', value: '100' }, { name: 'status', value: 'any' }] } }); C('Web: có phân loại?', 'WP: phân loại đang có');
jsNode('Web: ghép phân loại', [X(20.4), Y(12)], '107b-web-ghep-phan-loai.js'); C('WP: phân loại đang có', 'Web: ghép phân loại');
wpNode('WP: lưu phân loại', [X(20.4), Y(12.7)], 'POST', `={{ '${WPB}/wc/v3/products/' + $json.id + '/variations/batch' }}`, wpJson('$json.body')); C('Web: ghép phân loại', 'WP: lưu phân loại');
jsNode('Web: kiểm phân loại', [X(21), Y(13)], '108-web-kiem-phan-loai.js'); C('WP: lưu phân loại', 'Web: kiểm phân loại'); C('Web: có phân loại?', 'Web: kiểm phân loại', 1);
IF('Web: công khai?', [X(22), Y(13)], '={{ !!$json._publish }}'); C('Web: kiểm phân loại', 'Web: công khai?');
wpNode('WP: đăng công khai', [X(23), Y(12.5)], 'PUT', `={{ '${WPB}/wc/v3/products/' + $json.id }}`, wpJson('{ status: "publish" }')); C('Web: công khai?', 'WP: đăng công khai');
jsNode('Web: kết quả', [X(24), Y(13)], '109-web-ket-qua.js', { inject: ['tepWeb'] }); C('WP: đăng công khai', 'Web: kết quả'); C('Web: công khai?', 'Web: kết quả', 1); C('Web: bước nào?', 'Web: kết quả', 2); C('Web: bước nào?', 'Web: kết quả', 3); C('Web: ảnh đủ?', 'Web: kết quả', 1); C('Web: có phân loại?', 'Web: kết quả', 2);
update('Web: ghi kết quả', [X(25), Y(13)], 'posts', { ...sameDraft, status: 'web_posting' }, Object.fromEntries(['status', 'permalink', 'error', 'product_ids', 'meta_json', 'updated_ms'].map(k => [k, `={{ $json.${k} }}`])), { alwaysOutputData: true }); C('Web: kết quả', 'Web: ghi kết quả');
dtGet('Web: bài FB cùng mẫu', [X(26), Y(13)], 'posts', [{ keyName: 'chat_id', keyValue: btnChat }, { keyName: 'status', keyValue: 'review' }], { executeOnce: true }); C('Web: ghi kết quả', 'Web: bài FB cùng mẫu');
jsNode('Web: gắn link bài FB', [X(27), Y(13)], '110-web-gan-link-fb.js', { inject: ['bai', 'spWeb'] }); C('Web: bài FB cùng mẫu', 'Web: gắn link bài FB');
IF('Web: bài FB cần link?', [X(28), Y(13)], '={{ $json._fb }}'); C('Web: gắn link bài FB', 'Web: bài FB cần link?');
update('Bài: gắn link sản phẩm', [X(29), Y(12.5)], 'posts', { draft_id: '={{ $json.fb_id }}', chat_id: CHAT, status: 'review', updated_ms: '={{ $json.fb_rev }}' }, { caption: '={{ $json.caption }}', product_ids: '={{ $json.fb_products }}', product_json: '={{ $json.fb_json }}', meta_json: '={{ $json.meta_json }}', updated_ms: '={{ Date.now() }}' }, { alwaysOutputData: true }); C('Web: bài FB cần link?', 'Bài: gắn link sản phẩm');
N('Web: tin báo', 'n8n-nodes-base.code', 2, [X(30), Y(13)], { jsCode: "const all=$('Web: gắn link bài FB').all().map(i=>i.json), k=all[0], ok=$('Bài: gắn link sản phẩm').isExecuted ? $('Bài: gắn link sản phẩm').all().map(i=>i.json.draft_id).filter(Boolean) : [], n=[...new Set(all.map(x=>x._nhac).filter(Boolean))];\nreturn [{json:{chat_id:k.chat_id,draft_id:k.draft_id,fb_id:k.ve,done:k.status==='web_posted',reply:k.reply+(ok.length?'\\n\\n🔗 Bài Facebook '+ok.join(', ')+' đã gắn link mẫu này, nút Đăng ngay dùng nội dung mới.':'')+(n.length?'\\n⚠️ '+n.join('\\n⚠️ '):''),l1:'⬅️ Về bài Facebook',c1:'v|'+k.ve,l2:'📂 Kho mẫu',c2:'k|'+k.ve+'|luu:0'}}];" }); C('Bài: gắn link sản phẩm', 'Web: tin báo'); C('Web: bài FB cần link?', 'Web: tin báo', 1);
IF('Web: xong hẳn?', [X(31), Y(13)], '={{ $json.done }}'); C('Web: tin báo', 'Web: xong hẳn?'); C('Web: xong hẳn?', 'TG: trả lời + hai nút');
tgSend('TG: bài web còn bước', [X(32), Y(13.5)], CHAT, '={{ $json.reply }}', webKeys('$json')); C('Web: xong hẳn?', 'TG: bài web còn bước', 1);
// Đăng web xong thì gọi workflow "Đồng bộ link website → bài Facebook" (n8n/dong-bo-link) để sửa link ở các bài cùng mẫu đã lên Page hoặc đang hẹn giờ. Không chờ kết quả; gọi hỏng thì lịch 5 phút của workflow đó làm bù.
const GOI_LINK = ['draft_id', 'product_ids', 'permalink'];
N('Gọi: đồng bộ link bài Facebook', 'n8n-nodes-base.executeWorkflow', 1.3, [X(32), Y(15)], { source: 'database', workflowId: { __rl: true, mode: 'id', value: '__WF_DONG_BO_LINK__' }, workflowInputs: { mappingMode: 'defineBelow', value: Object.fromEntries(GOI_LINK.map(k => [k, `={{ $('Web: kết quả').first().json.${k} }}`])), matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false, schema: GOI_LINK.map(id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type: 'string', removed: false })) }, mode: 'once', options: { waitForSubWorkflow: false } }, { onError: 'continueRegularOutput' }); C('Web: xong hẳn?', 'Gọi: đồng bộ link bài Facebook');

// ===== Lane W2: ảnh gốc, ảnh trang trí, clip của bài website (code/tu-lieu-web.js) =====
// wm chọn tệp, wu cập nhật sản phẩm đang bán: lưu lựa chọn trước rồi đi tiếp đúng đường đăng web ở trên.
dtGet('Tệp: đọc bài', [X(6), Y(16)], 'posts', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Tệp: đọc bài', 16);
dtGet('Tệp: đọc tư liệu', [X(7), Y(16)], 'inbox', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Tệp: đọc bài', 'Tệp: đọc tư liệu');
jsNode('Tệp: xử lý', [X(8), Y(16)], '121-web-tep.js', { inject: ['dash', 'OCC', 'THEME_KIT', 'tuLieuWeb'] }); C('Tệp: đọc tư liệu', 'Tệp: xử lý');
IF('Tệp: cần ghi?', [X(9), Y(16)], '={{ !!$json.ghi }}'); C('Tệp: xử lý', 'Tệp: cần ghi?');
update('Tệp: ghi', [X(10), Y(15.5)], 'posts', { draft_id: '={{ $json.draft_id }}', chat_id: CHAT, status: '={{ $json.status }}', updated_ms: '={{ $json.rev }}' }, { media_json: '={{ $json.ghi.media_json }}', meta_json: '={{ $json.ghi.meta_json }}', status: '={{ $json.ghi.status || $json.status }}', updated_ms: '={{ Date.now() }}' }, { alwaysOutputData: true }); C('Tệp: cần ghi?', 'Tệp: ghi');
N('Tệp: kết quả', 'n8n-nodes-base.code', 2, [X(11), Y(16)], { jsCode: "const j = $('Tệp: xử lý').first().json, hut = !!j.ghi && !$input.first().json.draft_id;\nreturn [{ json: hut ? { chat_id: j.chat_id, draft_id: j.draft_id, di: 'chu', loi: 'Bài vừa được sửa ở nơi khác nên chưa lưu lựa chọn. Mở lại rồi chọn.', reply: '⚠️ Bài vừa được sửa ở nơi khác nên chưa lưu lựa chọn. Mở lại rồi chọn.', ban_phim: { rows: [{ row: { buttons: [{ text: '🗂 Mở lại ảnh, clip', additionalFields: { callback_data: 'wm|' + j.draft_id } }] } }] } } : j }];" }); C('Tệp: ghi', 'Tệp: kết quả'); C('Tệp: cần ghi?', 'Tệp: kết quả', 1);
SW('Tệp: đi đâu?', [X(12), Y(16)], '={{ $json.di }}', ['len', 'moi', 'sua', 'chu']); C('Tệp: kết quả', 'Tệp: đi đâu?'); C('Tệp: đi đâu?', 'Web: đọc bài (đăng)', 0); C('Tệp: đi đâu?', 'Trả lời: loại nào?', 3);
// Bảng ảnh đánh số. Hỏng ở bước nào cũng đi tiếp tới tin có nút, chỉ thiếu ảnh minh họa.
const DI_TIEP = { onError: 'continueRegularOutput', alwaysOutputData: true };
N('Tệp: ảnh cần xem', 'n8n-nodes-base.code', 2, [X(13), Y(15)], { jsCode: "const a = $input.first().json.anh.filter(x => x.kind === 'photo'); return a.map(({ so, key }) => ({ json: { so, key } }));" }, DI_TIEP); C('Tệp: đi đâu?', 'Tệp: ảnh cần xem', 1);
s3Down('R2: ảnh cho bảng', [X(14), Y(15)], '={{ $json.key }}', { alwaysOutputData: true }); C('Tệp: ảnh cần xem', 'R2: ảnh cho bảng');
imageStep('Tệp: thu nhỏ', 15, 15, { width: 480, height: 480 }, { format: 'bmp' }); C('R2: ảnh cho bảng', 'Tệp: thu nhỏ');
N('Tệp: ghép bảng ảnh', 'n8n-nodes-base.code', 2, [X(16), Y(15)], { jsCode: inject(CHU_SO + code('122-web-bang-anh.js'), ['veBang']) }, DI_TIEP); C('Tệp: thu nhỏ', 'Tệp: ghép bảng ảnh');
imageStep('Tệp: xuất JPEG', 17, 15, { width: 2000, height: 2000 }, { format: 'jpeg', quality: 86, fileName: 'anh-clip.jpg' }); C('Tệp: ghép bảng ảnh', 'Tệp: xuất JPEG');
N('TG: bảng ảnh', 'n8n-nodes-base.telegram', 1.2, [X(18), Y(15)], { operation: 'sendPhoto', chatId: "={{ $('Tệp: kết quả').first().json.chat_id }}", binaryData: true, binaryPropertyName: 'data', additionalFields: { caption: 'Số vàng là ảnh trang trí, ▶ là clip. Chọn ở tin bên dưới 👇' } }, { ...DI_TIEP, ...tgCred() }); C('Tệp: xuất JPEG', 'TG: bảng ảnh');
N('Tệp: bảng nút', 'n8n-nodes-base.code', 2, [X(19), Y(16)], { jsCode: "const j = $('Tệp: kết quả').first().json; return [{ json: { chat_id: j.chat_id, sua: j.sua, reply: j.reply, nut: j.nut, phu: j.phu, so: (j.sua ? 's' : 'm') + Math.max(1, j.nut.length / 5) } }];" }); C('TG: bảng ảnh', 'Tệp: bảng nút'); C('Tệp: đi đâu?', 'Tệp: bảng nút', 2);
SW('Tệp: mấy hàng?', [X(20), Y(16)], '={{ $json.so }}', ['m1', 'm2', 'm3', 'm4', 's1', 's2', 's3', 's4']); C('Tệp: bảng nút', 'Tệp: mấy hàng?');
for (let n = 1; n <= 4; n++) {
  const o = (t, i) => [`={{ $json.${t}[${i}][0] }}`, `={{ $json.${t}[${i}][1] }}`], ban = [...Array.from({ length: n }, (_, r) => Array.from({ length: 5 }, (_, i) => o('nut', r * 5 + i))), [o('phu', 0), o('phu', 1)], [o('phu', 2), o('phu', 3)]];
  tgSend('TG: bảng tệp ' + n, [X(21), Y(15) + (n - 1) * 90], CHAT, '={{ $json.reply }}', ban); C('Tệp: mấy hàng?', 'TG: bảng tệp ' + n, n - 1);
  N('TG: sửa bảng tệp ' + n, 'n8n-nodes-base.telegram', 1.2, [X(22), Y(15) + (n - 1) * 90], { operation: 'editMessageText', messageType: 'message', chatId: CHAT, messageId: '={{ $json.sua }}', text: thoat('={{ $json.reply }}'), ...KB(ban), additionalFields: { appendAttribution: false, disable_web_page_preview: true, parse_mode: 'HTML' } }, { onError: 'continueRegularOutput', ...tgCred() }); C('Tệp: mấy hàng?', 'TG: sửa bảng tệp ' + n, n + 3);
}

// ===== Lane F: lên lịch / hủy =====
dtGet('Bài: đọc (lịch/hủy)', [X(6), Y(4)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Bài: đọc (lịch/hủy)', 4);
jsNode('Bài: đặt lịch / hủy', [X(7), Y(4)], '70-bai-lich-huy.js',{inject:['dash','inbox','gio']}); C('Bài: đọc (lịch/hủy)', 'Bài: đặt lịch / hủy');
IF('Đổi được?', [X(8), Y(4)], '={{ !$json._skip }}'); C('Bài: đặt lịch / hủy', 'Đổi được?');
update('Bài: ghi lịch / hủy', [X(9), Y(3.6)], 'posts', {...sameDraft,status:'={{ $json.previous }}',updated_ms:'={{ $json.revision }}'}, { status: '={{ $json.status }}', schedule_ms: '={{ $json.schedule_ms }}', updated_ms: '={{ $json.updated_ms }}' }, { alwaysOutputData: true });
C('Đổi được?', 'Bài: ghi lịch / hủy', 0);
N('Lịch/hủy: trả lời', 'n8n-nodes-base.code', 2, [X(10), Y(3.6)], { jsCode: "const j = $('Bài: đặt lịch / hủy').first().json, ghi = $input.first().json.draft_id;\nreturn [{ json: ghi ? { chat_id: j.chat_id, reply: j.reply, l1: j.l1, c1: j.c1, l2: j.l2, c2: j.c2 } : { chat_id: j.chat_id, reply: 'Bài ' + j.draft_id + ' vừa được đổi ở lượt khác nên chưa ghi. Mở lại để xem bản mới nhất.', l1: '👁 Xem bài', c1: 'v|' + j.draft_id, l2: '📂 Kho mẫu', c2: 'k||luu:0' } }];" });
C('Bài: ghi lịch / hủy', 'Lịch/hủy: trả lời'); C('Lịch/hủy: trả lời', 'TG: trả lời + hai nút');
IF('Lịch: chọn giờ?', [X(9), Y(4.4)], '={{ !!$json._chon }}'); C('Đổi được?', 'Lịch: chọn giờ?', 1); C('Lịch: chọn giờ?', 'TG: trả lời', 1);
const gio = i => [`={{ $json.o[${i}][0] }}`, `={{ $json.o[${i}][1] }}`];
tgSend('TG: chọn ngày giờ', [X(10), Y(4.4)], CHAT, '={{ $json.reply }}', [[gio(0), gio(1)], [gio(2), gio(3)], [gio(4), gio(5)], [nut('⬅️ Về bài', 'v')]]); C('Lịch: chọn giờ?', 'TG: chọn ngày giờ');

// ===== Lane G: đăng =====
dtGet('Đăng: bài đã lên lịch', [X(3), Y(6)], 'posts', [{ keyName: 'status', keyValue: 'scheduled' }]); C('Việc gì?', 'Đăng: bài đã lên lịch', 2);
dtGet('Bài: đọc (đăng)', [X(6), Y(5.2)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Bài: đọc (đăng)', 3);
jsNode('Đăng: chọn bài', [X(7), Y(6)], '60-dang-chon-bai.js',{inject:['OCC','dash','inbox','bai','xoay']}); C('Đăng: bài đã lên lịch', 'Đăng: chọn bài'); C('Bài: đọc (đăng)', 'Đăng: chọn bài');
IF('Đăng được?', [X(8), Y(6)], '={{ !$json._skip }}'); C('Đăng: chọn bài', 'Đăng được?');
N('Đăng: trả lời không đăng', 'n8n-nodes-base.code', 2, [X(9), Y(6.8)], { jsCode: "const j = $input.first().json;\nreturn [{ json: { chat_id: j.chat_id, reply: j.reply } }];" });
C('Đăng được?', 'Đăng: trả lời không đăng', 1); C('Đăng: trả lời không đăng', 'TG: trả lời');
update('Đăng: khóa bài', [X(9), Y(6)], 'posts', {...sameDraft,status:'={{ $json.status }}',updated_ms:'={{ $json.updated_ms }}'}, { status: 'posting', caption: '={{ $json.caption }}', attempts: '={{ Number($json.attempts || 0) + 1 }}', updated_ms: '={{ Date.now() }}' });
C('Đăng được?', 'Đăng: khóa bài', 0);
dtGet('Page: lấy token', [X(10), Y(6)], 'pages', [{ keyName: 'page_id', keyValue: "={{ $('Cấu hình').first().json.pageId }}" }], { executeOnce: true }); C('Đăng: khóa bài', 'Page: lấy token');
jsNode('Đăng: danh sách media', [X(11), Y(6)], '61-dang-danh-sach-media.js',{inject:['bia','bai']}); C('Page: lấy token', 'Đăng: danh sách media');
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
update('Bài: ghi kết quả đăng', [X(19), Y(6)], 'posts', {...sameDraft,status:'posting'}, { status: '={{ $json.status }}', fb_post_id: '={{ $json.fb_post_id }}', permalink: '={{ $json.permalink }}', error: '={{ $json.error }}', updated_ms: '={{ $json.updated_ms }}' });
C('Đăng: kết quả', 'Bài: ghi kết quả đăng');
IF('Theo dõi comment?', [X(20), Y(6)], "={{ $('Đăng: kết quả').first().json.watch }}"); C('Bài: ghi kết quả đăng', 'Theo dõi comment?');
const R = "$('Đăng: kết quả').first().json";
dtWrite('Bài theo dõi: thêm bài mới đăng', [X(21), Y(5.6)], 'watch', 'post_id', { post_id: `={{ ${R}.post_id }}`, page_id: `={{ ${R}.page_id }}`, source: 'content', note: `={{ ${R}.note }}`, last_activity: `={{ ${R}.last_activity }}`, active: '={{ true }}' });
C('Theo dõi comment?', 'Bài theo dõi: thêm bài mới đăng', 0);
N('Đăng: tin báo', 'n8n-nodes-base.code', 2, [X(22), Y(6)], { jsCode: `const j = ${R};\nreturn [{ json: { chat_id: j.chat_id, reply: j.reply, failed: j.status !== 'posted', draft_id: j.draft_id } }];` });
C('Bài theo dõi: thêm bài mới đăng', 'Đăng: tin báo'); C('Theo dõi comment?', 'Đăng: tin báo', 1);
IF('Đăng lỗi?', [X(23), Y(6)], '={{ $json.failed }}'); C('Đăng: tin báo', 'Đăng lỗi?');
tgSend('TG: báo đăng lỗi', [X(24), Y(5.6)], CHAT, '={{ $json.reply }}', [[['🔁 Thử đăng lại', "={{ 'f|' + $json.draft_id }}"], ['❌ Hủy', "={{ 'x|' + $json.draft_id }}"]]]);
C('Đăng lỗi?', 'TG: báo đăng lỗi', 0); C('Đăng lỗi?', 'TG: trả lời', 1);

// ===== Lane H: nhắc dịp =====
jsNode('Lịch dịp: hôm nay', [X(3), Y(8)], '90-lich-dip.js', { inject: ['OCC'] }); C('Việc gì?', 'Lịch dịp: hôm nay', 3); C('Lịch dịp: hôm nay', 'TG: trả lời');

// ===== Lane I: rà kho (/don, 9h thứ Hai) — chỉ báo cáo, không có node xóa =====
N('Dọn: đọc bài', 'n8n-nodes-base.dataTable', 1, [X(3), Y(24)], { operation: 'get', dataTableId: dtRef('posts'), returnAll: true }, { alwaysOutputData: true, executeOnce: true }); C('Việc gì?', 'Dọn: đọc bài', 5); C('Tin loại gì?', 'Dọn: đọc bài', 5);
N('Dọn: đọc tư liệu', 'n8n-nodes-base.dataTable', 1, [X(4), Y(24)], { operation: 'get', dataTableId: dtRef('inbox'), returnAll: true }, { alwaysOutputData: true, executeOnce: true }); C('Dọn: đọc bài', 'Dọn: đọc tư liệu');
jsNode('Dọn: các thư mục', [X(5), Y(24)], '97-don-thu-muc.js'); C('Dọn: đọc tư liệu', 'Dọn: các thư mục');
// Đọc từng thư mục một lượt riêng: node S3 giữ dấu trang của thư mục trước, đọc chung một lượt sẽ sót file khi một tháng có trên 1.000 file.
N('Dọn: từng thư mục', 'n8n-nodes-base.splitInBatches', 3, [X(6), Y(24)], { batchSize: 1, options: {} }); C('Dọn: các thư mục', 'Dọn: từng thư mục');
N('Dọn: đọc file R2', 'n8n-nodes-base.s3', 1, [X(7), Y(24.6)], { operation: 'getAll', bucketName: BUCKET, returnAll: true, options: { folderKey: '={{ $json.thu_muc }}' } }, { credentials: CRED.r2, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Dọn: từng thư mục', 'Dọn: đọc file R2', 1); C('Dọn: đọc file R2', 'Dọn: từng thư mục');
jsNode('Dọn: báo cáo', [X(7), Y(23.5)], '98-don-bao-cao.js', { inject: ['THEME_KIT', 'don'] }); C('Dọn: từng thư mục', 'Dọn: báo cáo', 0); C('Dọn: báo cáo', 'TG: trả lời');

// ===== Lane X: lịch đăng lại, xoay vòng bài đã đăng (code/xoay.js, bảng content_xoay) =====
// Nút xv, lệnh /xoay hoặc câu gõ tay "ngày 2 lần 8h sáng 18h chiều".
dtGet('Xoay: đọc lịch', [X(6), Y(32)], 'xoay', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Xoay: đọc lịch', 15);
dtGet('Xoay: đọc bài', [X(7), Y(32)], 'posts', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Xoay: đọc lịch', 'Xoay: đọc bài');
jsNode('Xoay: xử lý', [X(8), Y(32)], '26-xoay-xu-ly.js', { inject: ['OCC', 'boCho', 'chienDich'] }); C('Xoay: đọc bài', 'Xoay: xử lý');
const XL = "$('Xoay: xử lý').first().json", cotXoay = src => allCols('xoay', src);
SW('Xoay: cần lưu?', [X(9), Y(32)], "={{ !$json.ghi ? 'khong' : $json.moi ? 'moi' : 'doi' }}", ['moi', 'doi', 'khong']); C('Xoay: xử lý', 'Xoay: cần lưu?');
dtWrite('Xoay: thêm lịch', [X(10), Y(31)], 'xoay', null, cotXoay('$json.ghi'), {}, 'insert'); C('Xoay: cần lưu?', 'Xoay: thêm lịch');
// Lịch vừa đổi ở nơi khác (web, người kia, hoặc vừa tới lượt đăng) thì không ghi đè, "Xoay: tin" báo lại.
update('Xoay: lưu lịch', [X(10), Y(32)], 'xoay', { ma: '={{ $json.ghi.ma }}', updated_ms: '={{ $json.rev }}' }, cotXoay('$json.ghi'), { alwaysOutputData: true }); C('Xoay: cần lưu?', 'Xoay: lưu lịch', 1);
N('Xoay: tin', 'n8n-nodes-base.code', 2, [X(12), Y(32)], { jsCode: `const j = ${XL}, hut = !!j.ghi && !$input.first().json.ma;\nreturn [{ json: hut ? { chat_id: j.chat_id, sua: '', reply: '⚠️ Lịch này vừa được đổi ở nơi khác hoặc vừa tới lượt đăng, nên chưa ghi. Mở lại để xem bản mới nhất.', ban_phim: { rows: [{ row: { buttons: [{ text: '🔁 Mở lại lịch', additionalFields: { callback_data: 'xv|' + (j.ghi.ma || '') + '|v' } }] } }] } } : { chat_id: j.chat_id, sua: j.sua, ...j.tin } }];` });
C('Xoay: thêm lịch', 'Xoay: tin'); C('Xoay: lưu lịch', 'Xoay: tin'); C('Xoay: cần lưu?', 'Xoay: tin', 2);
// Dừng lịch, đổi giờ hay bỏ bài ngay trước lượt đăng: bài đã hẹn sẵn cho lượt đó được gỡ theo.
N('Xoay: bài cần gỡ', 'n8n-nodes-base.code', 2, [X(12), Y(33.5)], { jsCode: `return $input.first().json.ma ? ${XL}.go.map(draft_id => ({ json: { draft_id } })) : [];` }); C('Xoay: lưu lịch', 'Xoay: bài cần gỡ');
// Bản đăng lại thì bỏ hẳn; bản nháp của dịp mới bị gỡ thì về lại bản nháp, không mất bài.
const goHen = (name, pos) => update(name, pos, 'posts', { draft_id: '={{ $json.draft_id }}', status: 'scheduled' }, { status: "={{ /^D\\d{10}x/.test($json.draft_id) ? 'cancelled' : 'review' }}", schedule_ms: 0, updated_ms: '={{ Date.now() }}' });
goHen('Xoay: gỡ bài hẹn', [X(13), Y(33.5)]); C('Xoay: bài cần gỡ', 'Xoay: gỡ bài hẹn');
// Bấm trong thẻ lịch thì sửa ngay tin đó, không gửi thêm tin mới mỗi lần chọn một bài. Cùng cách một-node-một-số-nút như "TG: chọn mẫu 1…8".
IF('Xoay: sửa tại chỗ?', [X(13), Y(32)], '={{ !!$json.sua }}'); C('Xoay: tin', 'Xoay: sửa tại chỗ?'); C('Xoay: sửa tại chỗ?', 'Trả lời: loại nào?', 1);
SW('Xoay: mấy nút?', [X(14), Y(32)], `={{ String(Math.min($json.ban_phim.rows.length, ${MAX_NUT})) }}`, Array.from({ length: MAX_NUT }, (_, i) => String(i + 1))); C('Xoay: sửa tại chỗ?', 'Xoay: mấy nút?');
for (let n = 1; n <= MAX_NUT; n++) {
  const o = i => `$json.ban_phim.rows[${i}].row.buttons[0]`;
  N('TG: sửa menu ' + n, 'n8n-nodes-base.telegram', 1.2, [X(15), Y(31) + (n - 1) * 90], { operation: 'editMessageText', messageType: 'message', chatId: CHAT, messageId: '={{ $json.sua }}', text: thoat('={{ $json.reply }}'), ...KB(Array.from({ length: n }, (_, i) => [[`={{ ${o(i)}.text }}`, `={{ ${o(i)}.additionalFields.callback_data }}`]])), additionalFields: { appendAttribution: false, disable_web_page_preview: true, parse_mode: 'HTML' } }, { onError: 'continueRegularOutput', ...tgCred() });
  C('Xoay: mấy nút?', 'TG: sửa menu ' + n, n - 1);
}
// Mỗi 5 phút, sau làn đăng bài (node đặt thấp hơn nên chạy sau): lịch nào sắp tới lượt thì tạo bài hẹn trước khoảng 10 phút. Hỏng ở đây không chặn bài hẹn khác.
dtGet('Xoay: lịch đang chạy', [X(3), Y(36)], 'xoay', [{ keyName: 'trang_thai', keyValue: 'chay' }], { executeOnce: true, onError: 'continueRegularOutput' }); C('Việc gì?', 'Xoay: lịch đang chạy', 2);
jsNode('Xoay: tới lượt?', [X(4), Y(36)], '27-xoay-toi-luot.js', { inject: ['xoay'] }); C('Xoay: lịch đang chạy', 'Xoay: tới lượt?');
dtGet('Xoay: đọc bài của lịch', [X(5), Y(36)], 'posts', [{ keyName: 'chat_id', keyValue: CHAT }], { executeOnce: true }); C('Xoay: tới lượt?', 'Xoay: đọc bài của lịch');
// Giá và tồn kho lúc này của các sản phẩm trong lịch. Web không trả lời thì vẫn đăng theo giá đã duyệt.
N('Xoay: giá web', 'n8n-nodes-base.httpRequest', 4.2, [X(6), Y(36)], { url: 'https://opalina.vn/wp-json/wc/store/v1/products', sendQuery: true, queryParameters: { parameters: [{ name: 'include', value: "={{ [...new Set($('Xoay: đọc bài của lịch').all().map(i => i.json).filter(r => String($('Xoay: tới lượt?').first().json.bai).includes('\"' + r.draft_id + '\"')).flatMap(r => String(r.product_ids || '').split(',')).filter(s => /^[1-9]\\d*$/.test(s)))].slice(0, 100).join(',') || '0' }}" }, { name: 'per_page', value: '100' }] }, options: { timeout: 12000, response: { response: { neverError: true } } } }, { executeOnce: true, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Xoay: đọc bài của lịch', 'Xoay: giá web');
giaPhanLoai('Xoay: giá phân loại', [X(6.5), Y(36)], 'Xoay: giá web', 12000); C('Xoay: giá web', 'Xoay: giá phân loại');
jsNode('Xoay: chọn bài', [X(7), Y(36)], '28-xoay-chon-bai.js', { inject: ['OCC', 'chienDich', 'giaWeb'] }); C('Xoay: giá phân loại', 'Xoay: chọn bài');
// Giành lượt trước, tạo bài sau: hai lượt chạy chồng nhau thì chỉ một lượt ghi được.
update('Xoay: giành lượt', [X(8), Y(36)], 'xoay', { ma: '={{ $json.ma }}', updated_ms: '={{ $json.rev }}', trang_thai: 'chay' }, cotXoay('$json.dong')); C('Xoay: chọn bài', 'Xoay: giành lượt');
const XC = "$('Xoay: chọn bài').first().json";
N('Xoay: bài hẹn mới', 'n8n-nodes-base.code', 2, [X(9), Y(35)], { jsCode: `const b = ${XC}.bai;\nreturn b ? [{ json: b }] : [];` }); C('Xoay: giành lượt', 'Xoay: bài hẹn mới');
dtWrite('Xoay: thêm bài hẹn', [X(10), Y(35)], 'posts', 'draft_id', allCols('posts', '$json')); C('Xoay: bài hẹn mới', 'Xoay: thêm bài hẹn');
N('Xoay: bản nháp tới lượt', 'n8n-nodes-base.code', 2, [X(9), Y(34)], { jsCode: `const b = ${XC}.nhap;\nreturn b ? [{ json: b }] : [];` }); C('Xoay: giành lượt', 'Xoay: bản nháp tới lượt');
// Chỉ hẹn khi bản nháp còn đúng bản vừa xét: anh vừa sửa hay vừa hẹn riêng thì thôi, lượt này bỏ qua.
update('Xoay: hẹn bản nháp', [X(10), Y(34)], 'posts', { draft_id: '={{ $json.draft_id }}', status: 'review', updated_ms: '={{ $json.rev }}' }, { status: 'scheduled', schedule_ms: '={{ $json.schedule_ms }}', caption: '={{ $json.caption }}', product_json: '={{ $json.product_json }}', meta_json: '={{ $json.meta_json }}', error: '', updated_ms: '={{ Date.now() }}' }); C('Xoay: bản nháp tới lượt', 'Xoay: hẹn bản nháp');
N('Xoay: bài lỡ giờ', 'n8n-nodes-base.code', 2, [X(9), Y(36)], { jsCode: `const g = ${XC}.go;\nreturn g ? [{ json: { draft_id: g } }] : [];` }); C('Xoay: giành lượt', 'Xoay: bài lỡ giờ');
goHen('Xoay: gỡ bài lỡ giờ', [X(10), Y(36)]); C('Xoay: bài lỡ giờ', 'Xoay: gỡ bài lỡ giờ');
N('Xoay: tin báo', 'n8n-nodes-base.code', 2, [X(9), Y(37)], { jsCode: `const j = ${XC};\nreturn j.reply ? [{ json: { chat_id: j.chat_id, reply: j.reply } }] : [];` }); C('Xoay: giành lượt', 'Xoay: tin báo'); C('Xoay: tin báo', 'TG: trả lời');

// Gợi ý lịch theo dịp (29-xoay-goi-y.js): chỉ đọc hết bài khi 5 phút vừa rồi có bài mới lên Page, và mỗi sáng 8h05. Không bao giờ tự bật lịch.
// Bài đăng từ 22h tới 7h thì để sáng hôm sau mới nhắn.
dtGet('Gợi ý: bài vừa đăng', [X(3), Y(39)], 'posts', [{ keyName: 'status', keyValue: 'posted' }, { keyName: 'updated_ms', condition: 'gt', keyValue: '={{ Date.now() - 11 * 60e3 }}' }], { executeOnce: true, onError: 'continueRegularOutput' }); C('Việc gì?', 'Gợi ý: bài vừa đăng', 2);
N('Gợi ý: có bài mới?', 'n8n-nodes-base.code', 2, [X(4), Y(39)], { jsCode: "const gio = new Date(Date.now() + 7 * 3600e3).getUTCHours(), co = $input.all().some(i => /^D/.test(i.json.draft_id || '') && !/^D\\d{10}x/.test(i.json.draft_id));\nreturn co && gio >= 7 && gio < 22 ? [{ json: { co } }] : []; // bài do chính lịch đăng lại thì không tính là bài mới" }); C('Gợi ý: bài vừa đăng', 'Gợi ý: có bài mới?');
dtGet('Gợi ý: đọc lịch', [X(5), Y(39)], 'xoay', [], { executeOnce: true, onError: 'continueRegularOutput' }); C('Gợi ý: có bài mới?', 'Gợi ý: đọc lịch'); C('Việc gì?', 'Gợi ý: đọc lịch', 3);
dtGet('Gợi ý: đọc bài', [X(6), Y(39)], 'posts', [], { executeOnce: true }); C('Gợi ý: đọc lịch', 'Gợi ý: đọc bài');
jsNode('Gợi ý: tính', [X(7), Y(39)], '29-xoay-goi-y.js', { inject: ['OCC', 'boCho', 'chienDich'], extra: { onError: 'continueRegularOutput' } }); C('Gợi ý: đọc bài', 'Gợi ý: tính');
SW('Gợi ý: lưu cách nào?', [X(8), Y(39)], "={{ !$json.ghi ? 'thoi' : $json.moi ? 'moi' : 'doi' }}", ['moi', 'doi', 'thoi']); C('Gợi ý: tính', 'Gợi ý: lưu cách nào?');
dtWrite('Gợi ý: thêm lịch nháp', [X(9), Y(38.5)], 'xoay', null, cotXoay('$json.ghi'), {}, 'insert'); C('Gợi ý: lưu cách nào?', 'Gợi ý: thêm lịch nháp');
update('Gợi ý: lưu lịch', [X(9), Y(39.5)], 'xoay', { ma: '={{ $json.ghi.ma }}', updated_ms: '={{ $json.rev }}' }, cotXoay('$json.ghi')); C('Gợi ý: lưu cách nào?', 'Gợi ý: lưu lịch', 1);
// Chỉ nhắn khi dòng đã lưu được; lịch vừa đổi ở nơi khác thì im, lượt sau xét lại.
N('Gợi ý: tin', 'n8n-nodes-base.code', 2, [X(10), Y(39)], { jsCode: "const luu = new Set($input.all().map(i => i.json.ma));\nreturn $('Gợi ý: tính').all().map(i => i.json).filter(j => luu.has(j.ghi.ma) && j.tin.reply).map(j => ({ json: { chat_id: j.chat_id, ...j.tin } }));" }); C('Gợi ý: thêm lịch nháp', 'Gợi ý: tin'); C('Gợi ý: lưu lịch', 'Gợi ý: tin'); C('Gợi ý: tin', 'Trả lời: loại nào?');

// ===== Lane C: chuyển chiến dịch cũ sang dịp mới (code/chien-dich.js) =====
// Mỗi bài một lượt chạy riêng (lệnh cd của chính bot), viết xong bài này thì gọi bài kế. Đứt giữa chừng thì tick 5 phút nối tiếp. Làn này không đăng gì.
// Vào từ: nút bắt đầu trên Telegram, web vừa mở lượt chuyển, một bài vừa viết xong, và mỗi 5 phút.
jsNode('Chuyển: việc gì?', [X(36), Y(52)], '150-chuyen-viec-gi.js', { extra: { onError: 'continueRegularOutput' } }); C('Việc gì?', 'Chuyển: việc gì?', 6); C('Việc gì?', 'Chuyển: việc gì?', 2); C('Xoay: lưu lịch', 'Chuyển: việc gì?');
dtGet('Chuyển: đọc lịch', [X(37), Y(52)], 'xoay', [], { executeOnce: true, onError: 'continueRegularOutput' }); C('Chuyển: việc gì?', 'Chuyển: đọc lịch');
jsNode('Chuyển: chọn lịch', [X(38), Y(52)], '151-chuyen-chon-lich.js', { inject: ['OCC', 'chienDich'], extra: { onError: 'continueRegularOutput' } }); C('Chuyển: đọc lịch', 'Chuyển: chọn lịch');
dtGet('Chuyển: đọc bài', [X(39), Y(52)], 'posts', [{ keyName: 'chat_id', keyValue: CHAT }], { executeOnce: true }); C('Chuyển: chọn lịch', 'Chuyển: đọc bài');
jsNode('Chuyển: tính', [X(40), Y(52)], '152-chuyen-tinh.js', { inject: ['OCC', 'chienDich'], extra: { onError: 'continueRegularOutput' } }); C('Chuyển: đọc bài', 'Chuyển: tính');
// Lưu bước trước, gọi viết sau: hai lượt chạy chồng nhau thì chỉ một lượt ghi được, nên không bài nào bị viết hai lần.
update('Chuyển: lưu bước', [X(41), Y(52)], 'xoay', { ma: '={{ $json.ma }}', updated_ms: '={{ $json.rev }}' }, cotXoay('$json.dong')); C('Chuyển: tính', 'Chuyển: lưu bước');
N('Chuyển: bài kế', 'n8n-nodes-base.code', 2, [X(42), Y(51.5)], { jsCode: "const j = $('Chuyển: tính').first().json;\nreturn j.viec ? [{ json: j.viec }] : [];" }); C('Chuyển: lưu bước', 'Chuyển: bài kế');
const GOI_VIET = [['ma', 'string'], ['act', 'string'], ['id', 'string'], ['arg', 'string'], ['chu', 'string'], ['rev', 'number'], ['chat', 'string']]; // đúng khuôn lệnh mà content.opalina.vn gửi
N('Chuyển: viết một bài', 'n8n-nodes-base.executeWorkflow', 1.3, [X(43), Y(51.5)], { source: 'database', workflowId: { __rl: true, mode: 'id', value: '={{ $workflow.id }}' }, workflowInputs: { mappingMode: 'defineBelow', value: Object.fromEntries(GOI_VIET.map(([k]) => [k, `={{ $json.${k} }}`])), matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false, schema: GOI_VIET.map(([id, type]) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type, removed: false })) }, mode: 'each', options: { waitForSubWorkflow: false } }, { onError: 'continueRegularOutput' }); C('Chuyển: bài kế', 'Chuyển: viết một bài');
N('Chuyển: tin', 'n8n-nodes-base.code', 2, [X(42), Y(52.5)], { jsCode: "const j = $('Chuyển: tính').first().json;\nreturn j.tin ? [{ json: { chat_id: j.chat_id, ...j.tin } }] : [];" }); C('Chuyển: lưu bước', 'Chuyển: tin');

// Viết lại → nối vào soạn bài
// (Bài: đọc (viết lại) đã nối vào Catalog ở trên.)

// ===== Gắn link sản phẩm vào bài đã đăng (/link, nút lk) =====
// Bot chỉ chuyển lời. Đọc clip trên Page, xếp gợi ý sản phẩm và sửa bài đều nằm ở workflow đồng bộ link (n8n/dong-bo-link), bot chờ kết quả rồi hiện menu hoặc tin trả lời.
jsNode('Link: đọc nút', [X(6), Y(26.5)], '130-link-doc-nut.js'); C('Nút gì?', 'Link: đọc nút', 18);
const GOI_CLIP = [['viec', 'string'], ['chat_id', 'string'], ['fb_id', 'string'], ['product_id', 'string'], ['trang', 'number']];
N('Link: gọi workflow', 'n8n-nodes-base.executeWorkflow', 1.3, [X(7), Y(26.5)], { source: 'database', workflowId: { __rl: true, mode: 'id', value: '__WF_DONG_BO_LINK__' }, workflowInputs: { mappingMode: 'defineBelow', value: Object.fromEntries(GOI_CLIP.map(([k]) => [k, `={{ $json.${k} }}`])), matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false, schema: GOI_CLIP.map(([id, type]) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type, removed: false })) }, mode: 'once', options: { waitForSubWorkflow: true } }, { onError: 'continueRegularOutput', alwaysOutputData: true }); C('Link: đọc nút', 'Link: gọi workflow');
jsNode('Link: tin', [X(8), Y(26.5)], '131-link-tin.js'); C('Link: gọi workflow', 'Link: tin'); C('Link: tin', 'Trả lời: loại nào?');

// ===== Danh sách bài để mở ra sửa, và bảng mọi chức năng (/menu, /baifb, /baiweb, /chuaweb, /nhap, /loi…) =====
dtGet('Danh sách: đọc bài', [X(6), Y(45)], 'posts', [{ keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Danh sách: đọc bài', 21);
jsNode('Danh sách: dựng', [X(7), Y(45)], '140-danh-sach.js', { inject: ['THEME_KIT', 'boCho', 'gio', 'banSua', 'cheo'] }); C('Danh sách: đọc bài', 'Danh sách: dựng'); C('Danh sách: dựng', 'Trả lời: loại nào?');
tgSend('TG: bảng chức năng', [X(6), Y(46)], btnChat, `={{ '☰ MỌI CHỨC NĂNG\\nGửi ảnh, clip kèm vài dòng mô tả là soạn được bài mới. Việc khác bấm nút dưới đây.' }}`, [
  [['🛍 Sản phẩm chưa đăng Page', 'sp||0'], ['📋 Đang chờ làm', 'cn|ds']], [['📄 Bài trên Page', 'ds|fb|0'], ['🌐 Bài trên website', 'ds|web|0']], [['🔎 Chưa lên website', 'ds|chuaweb|0'], ['📝 Bản nháp', 'ds|nhap|0']],
  [['🗓 Đang hẹn giờ', 'k||hen:0'], ['⚠️ Bài đăng lỗi', 'ds|loi|0']], [['📂 Kho mẫu', 'k||luu:0'], ['🔁 Lịch đăng lại', 'xv||m']], [['📦 Ảnh, clip đã lưu', 'tl|ds'], ['🗂 Theo sự kiện', 'xv||n']], [['🔗 Gắn link vào bài', 'lk'], ['🎨 Style theo dịp', 'st||m:0']], [['⚙️ Cài đặt đang dùng', 'mn|cd']] ]);
IF('Bảng: xem cài đặt?', [X(5.6), Y(46)], "={{ $('TG: đọc nút').first().json.draft_id === 'cd' }}"); C('Nút gì?', 'Bảng: xem cài đặt?', 24); C('Bảng: xem cài đặt?', 'TG: bảng chức năng', 1);
jsNode('Bảng: cài đặt', [X(7), Y(47)], '145-cai-dat-dang-dung.js'); C('Bảng: xem cài đặt?', 'Bảng: cài đặt'); C('Bảng: cài đặt', 'Trả lời: loại nào?');

// ===== 🎨 Style theo dịp (/style, nút st): bật tắt style, bố cục cho từng dịp. Lưu vào content_config khóa styleDip, chung với màn Style theo dịp trên web =====
jsNode('Style: xử lý', [X(6), Y(51)], '155-style-dip.js', { inject: ['THEME_KIT', 'OCC', 'STYLE_ANH', 'boCho', 'styleDip'] }); C('Nút gì?', 'Style: xử lý', 25);
SW('Style: cần lưu?', [X(7), Y(51)], "={{ !$json.ghi ? 'khong' : $json.rev ? 'doi' : 'moi' }}", ['moi', 'doi', 'khong']); C('Style: xử lý', 'Style: cần lưu?');
dtWrite('Style: thêm dòng', [X(8), Y(50)], 'config', null, allCols('config', '$json.ghi'), {}, 'insert'); C('Style: cần lưu?', 'Style: thêm dòng');
// Web vừa lưu trước đó một nhịp thì không ghi đè, "Style: tin" báo bấm lại.
update('Style: lưu', [X(8), Y(51)], 'config', { khoa: 'styleDip', updated_ms: '={{ $json.rev }}' }, allCols('config', '$json.ghi'), { alwaysOutputData: true }); C('Style: cần lưu?', 'Style: lưu', 1);
IF('Style: gửi ảnh?', [X(8), Y(52)], '={{ !!$json.anh }}'); C('Style: cần lưu?', 'Style: gửi ảnh?', 2);
N('TG: ảnh style', 'n8n-nodes-base.telegram', 1.2, [X(9), Y(52)], { operation: 'sendPhoto', chatId: CHAT, file: '={{ $json.anh }}', additionalFields: { caption: 'Mỗi ô là một style, tên ghi bên dưới. Style anh tự tạo xem trên web.' } }, { onError: 'continueRegularOutput', ...tgCred() }); C('Style: gửi ảnh?', 'TG: ảnh style');
N('Style: tin', 'n8n-nodes-base.code', 2, [X(10), Y(51)], { jsCode: "const j = $('Style: xử lý').first().json, hut = !!j.ghi && !$input.first().json.khoa;\nif (hut) j.tin = { reply: '⚠️ Bộ style vừa được đổi ở nơi khác nên chưa lưu. Mở lại để xem bản mới nhất.', ban_phim: { rows: [{ row: { buttons: [{ text: '🎨 Mở lại', additionalFields: { callback_data: 'st|' + j.dip + '|v:0' } }] } }] } };\nreturn [{ json: { chat_id: j.chat_id, sua: j.sua, ...j.tin } }];" });
C('Style: thêm dòng', 'Style: tin'); C('Style: lưu', 'Style: tin'); C('TG: ảnh style', 'Style: tin'); C('Style: gửi ảnh?', 'Style: tin', 1); C('Style: tin', 'Xoay: sửa tại chỗ?');

// ===== Sản phẩm opalina.vn chưa đăng lên Page (/chuafb, nút sp) =====
// Bot chỉ chuyển lời. So với Page, tải ảnh, ghi bộ mới đều nằm ở workflow riêng (n8n/san-pham-web); workflow đó tắt hay hỏng thì phần còn lại của bot vẫn chạy.
jsNode('SP: đọc nút', [X(6), Y(48)], '141-san-pham-doc-nut.js'); C('Nút gì?', 'SP: đọc nút', 22);
const goiCon = (name, pos, wf, vao) => N(name, 'n8n-nodes-base.executeWorkflow', 1.3, pos, { source: 'database', workflowId: { __rl: true, mode: 'id', value: wf }, workflowInputs: { mappingMode: 'defineBelow', value: Object.fromEntries(vao.map(([k]) => [k, `={{ $json.${k} }}`])), matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false, schema: vao.map(([id, type]) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type, removed: false })) }, mode: 'once', options: { waitForSubWorkflow: true } }, { onError: 'continueRegularOutput', alwaysOutputData: true });
goiCon('SP: gọi workflow', [X(7), Y(48)], '__WF_SAN_PHAM_WEB__', [['viec', 'string'], ['chat_id', 'string'], ['product_id', 'string'], ['xem_page', 'string'], ['trang', 'number']]); C('SP: đọc nút', 'SP: gọi workflow');
IF('SP: báo chờ?', [X(7), Y(47.2)], '={{ $json.bao }}'); C('SP: đọc nút', 'SP: báo chờ?');
tgSend('TG: báo đang so sản phẩm', [X(8), Y(47.2)], CHAT, "={{ '⏳ Đang so sản phẩm trên opalina.vn với bài trên Page, khoảng 15 giây…' }}"); C('SP: báo chờ?', 'TG: báo đang so sản phẩm');
jsNode('SP: tin', [X(8), Y(48)], '142-san-pham-tin.js'); C('SP: gọi workflow', 'SP: tin');
IF('SP: có bộ ảnh?', [X(9), Y(48)], '={{ !!$json.bo }}'); C('SP: tin', 'SP: có bộ ảnh?'); C('SP: có bộ ảnh?', 'Bộ: đọc tư liệu'); C('SP: có bộ ảnh?', 'Trả lời: loại nào?', 1);

// ===== Sửa lời bài đã đăng, ngay trên Page (nút lp) =====
dtGet('Lời: đọc bài', [X(6), Y(49)], 'posts', [{ keyName: 'draft_id', keyValue: btnDraft }, { keyName: 'chat_id', keyValue: btnChat }], { executeOnce: true }); C('Nút gì?', 'Lời: đọc bài', 23);
jsNode('Lời: xét', [X(7), Y(49)], '143-loi-tren-page.js', { inject: ['bai', 'luatChu'] }); C('Lời: đọc bài', 'Lời: xét');
IF('Lời: đã xác nhận?', [X(8), Y(49)], '={{ !!$json.goi }}'); C('Lời: xét', 'Lời: đã xác nhận?'); C('Lời: đã xác nhận?', 'Trả lời: loại nào?', 1);
goiCon('Lời: gọi workflow', [X(9), Y(49)], '__WF_DONG_BO_LINK__', [['viec', 'string'], ['chat_id', 'string'], ['bai', 'string'], ['chu', 'string']]); C('Lời: đã xác nhận?', 'Lời: gọi workflow');
jsNode('Lời: tin', [X(10), Y(49)], '144-loi-tren-page-tin.js'); C('Lời: gọi workflow', 'Lời: tin'); C('Lời: tin', 'Trả lời: loại nào?');

// ===== Lane W3: danh mục của bài website (code/danh-muc.js) =====
// Danh mục đọc thẳng từ opalina.vn mỗi lần mở. Sản phẩm đang bán chỉ được gửi đúng trường categories, không đụng ảnh, giá, chữ, tồn kho.
wRow('Danh mục: đọc bài', [X(6), Y(25)], webId); C('Nút gì?', 'Danh mục: đọc bài', 17);
N('Danh mục: trên opalina.vn', 'n8n-nodes-base.httpRequest', 4.2, [X(7), Y(25)], { url: WPB + '/wp/v2/product_cat', sendQuery: true, queryParameters: { parameters: [{ name: 'per_page', value: '100' }, { name: '_fields', value: 'id,name,slug,count' }] }, options: { timeout: 30000, response: { response: { neverError: true } } } }, { executeOnce: true, onError: 'continueRegularOutput', alwaysOutputData: true }); C('Danh mục: đọc bài', 'Danh mục: trên opalina.vn');
wpNode('Danh mục: của sản phẩm', [X(8), Y(25)], 'GET', WPB + '/wc/v3/products', { sendQuery: true, queryParameters: { parameters: [{ name: 'include', value: "={{ /^[1-9]\\d*$/.test($('Danh mục: đọc bài').first().json.product_ids || '') ? $('Danh mục: đọc bài').first().json.product_ids : '0' }}" }, { name: 'status', value: 'any' }, { name: '_fields', value: 'id,status,categories' }] } }, { executeOnce: true }); C('Danh mục: trên opalina.vn', 'Danh mục: của sản phẩm');
jsNode('Danh mục: xử lý', [X(9), Y(25)], '124-web-danh-muc.js', { inject: ['dash', 'tepWeb', 'danhMuc', 'phanLoai'] }); C('Danh mục: của sản phẩm', 'Danh mục: xử lý');
IF('Danh mục: lên web?', [X(10), Y(25)], "={{ $json.di === 'len' }}"); C('Danh mục: xử lý', 'Danh mục: lên web?');
wpNode('WP: đổi danh mục', [X(11), Y(24.5)], 'PUT', `={{ '${WPB}/wc/v3/products/' + $json.wp }}`, wpJson('{ categories: $json.dm.map(d => ({ id: d.id })) }')); C('Danh mục: lên web?', 'WP: đổi danh mục');
jsNode('Danh mục: đã lên web', [X(12), Y(24.5)], '125-web-danh-muc-len.js', { inject: ['tepWeb', 'danhMuc'] }); C('WP: đổi danh mục', 'Danh mục: đã lên web');
IF('Danh mục: cần ghi?', [X(13), Y(25)], '={{ !!$json.ghi }}'); C('Danh mục: đã lên web', 'Danh mục: cần ghi?'); C('Danh mục: lên web?', 'Danh mục: cần ghi?', 1);
update('Danh mục: ghi', [X(14), Y(24.5)], 'posts', { draft_id: '={{ $json.draft_id }}', chat_id: CHAT, status: '={{ $json.status }}', updated_ms: '={{ $json.rev }}' }, { product_json: '={{ $json.ghi.product_json }}', meta_json: '={{ $json.ghi.meta_json }}', updated_ms: '={{ Date.now() }}' }, { alwaysOutputData: true }); C('Danh mục: cần ghi?', 'Danh mục: ghi');
N('Danh mục: kết quả', 'n8n-nodes-base.code', 2, [X(15), Y(25)], { jsCode: "const len = $('Danh mục: đã lên web').isExecuted, j = $(len ? 'Danh mục: đã lên web' : 'Danh mục: xử lý').first().json, hut = !len && !!j.ghi && !$input.first().json.draft_id, s = 'Bài vừa được sửa ở nơi khác nên chưa lưu danh mục. Mở lại rồi chọn.';\nconst k = hut ? { chat_id: j.chat_id, draft_id: j.draft_id, di: 'chu', loi: s, reply: '⚠️ ' + s } : j;\nreturn [{ json: { ...k, so: k.di === 'chu' ? 'chu' : (k.sua ? 's' : 'm') + Math.max(1, k.nut.length / 2) } }];" }); C('Danh mục: ghi', 'Danh mục: kết quả'); C('Danh mục: cần ghi?', 'Danh mục: kết quả', 1);
SW('Danh mục: đi đâu?', [X(16), Y(25)], '={{ $json.so }}', ['m1', 'm2', 'm3', 'm4', 'm5', 's1', 's2', 's3', 's4', 's5', 'chu']); C('Danh mục: kết quả', 'Danh mục: đi đâu?'); C('Danh mục: đi đâu?', 'TG: trả lời', 10);
for (let n = 1; n <= 5; n++) {
  const o = (t, i) => [`={{ $json.${t}[${i}][0] }}`, `={{ $json.${t}[${i}][1] }}`], ban = [...Array.from({ length: n }, (_, r) => [o('nut', r * 2), o('nut', r * 2 + 1)]), [o('phu', 0), o('phu', 1)]];
  tgSend('TG: danh mục ' + n, [X(17), Y(24) + (n - 1) * 90], CHAT, '={{ $json.reply }}', ban); C('Danh mục: đi đâu?', 'TG: danh mục ' + n, n - 1);
  N('TG: sửa danh mục ' + n, 'n8n-nodes-base.telegram', 1.2, [X(18), Y(24) + (n - 1) * 90], { operation: 'editMessageText', messageType: 'message', chatId: CHAT, messageId: '={{ $json.sua }}', text: thoat('={{ $json.reply }}'), ...KB(ban), additionalFields: { appendAttribution: false, disable_web_page_preview: true, parse_mode: 'HTML' } }, { onError: 'continueRegularOutput', ...tgCred() }); C('Danh mục: đi đâu?', 'TG: sửa danh mục ' + n, n + 4);
}

// ===== Lane W4: bản sửa tiêu đề, nội dung của sản phẩm đang bán (code/ban-sua.js) =====
// wn cập nhật lên opalina.vn, wh bỏ bản sửa, wr lấy lại bản cũ. Khóa dòng (mốc sửa + khoaLoi) rồi mới gọi WordPress, nên bấm hai lần hay bấm cả web và Telegram cũng chỉ ghi một lần. WordPress chỉ nhận đúng các trường trong bsGui.
wRow('Bản sửa: đọc bài', [X(6), Y(23)], webId); C('Nút gì?', 'Bản sửa: đọc bài', 20);
wpNode('Bản sửa: trang đang bán', [X(7), Y(23)], 'GET', WPB + '/wc/v3/products', WP_LOI("={{ /^[1-9]\\d*$/.test($('Bản sửa: đọc bài').first().json.product_ids || '') ? $('Bản sửa: đọc bài').first().json.product_ids : '0' }}"), { executeOnce: true }); C('Bản sửa: đọc bài', 'Bản sửa: trang đang bán');
jsNode('Bản sửa: xử lý', [X(8), Y(23)], '127-web-ban-sua.js', { inject: ['dash', 'tepWeb', 'banSua'] }); C('Bản sửa: trang đang bán', 'Bản sửa: xử lý');
IF('Bản sửa: cần ghi?', [X(9), Y(23)], '={{ !!$json.ghi }}'); C('Bản sửa: xử lý', 'Bản sửa: cần ghi?');
const BS_DONG = { draft_id: '={{ $json.draft_id }}', chat_id: CHAT, status: 'web_posted', updated_ms: '={{ $json.rev }}' };
update('Bản sửa: ghi', [X(10), Y(22.5)], 'posts', BS_DONG, { meta_json: '={{ $json.ghi.meta_json }}', updated_ms: '={{ Date.now() }}' }, { alwaysOutputData: true }); C('Bản sửa: cần ghi?', 'Bản sửa: ghi');
N('Bản sửa: đã khóa', 'n8n-nodes-base.code', 2, [X(11), Y(23)], { jsCode: "const j = $('Bản sửa: xử lý').first().json, r = $('Bản sửa: ghi').isExecuted ? $('Bản sửa: ghi').first().json : null, s = 'Bài vừa được sửa hoặc đang cập nhật ở nơi khác nên lượt này không làm gì. Mở lại bài để xem.';\nreturn [{ json: r && !r.draft_id ? { chat_id: j.chat_id, draft_id: j.draft_id, act: j.act, di: 'chu', loi: s, reply: '⚠️ ' + s, ban_phim: { rows: [{ row: { buttons: [{ text: '🌐 Xem bài website', additionalFields: { callback_data: 'wv|' + j.draft_id } }] } }] } } : { ...j, rev: r ? r.updated_ms : j.rev, ghi: null } }];" }); C('Bản sửa: ghi', 'Bản sửa: đã khóa'); C('Bản sửa: cần ghi?', 'Bản sửa: đã khóa', 1);
IF('Bản sửa: lên web?', [X(12), Y(23)], "={{ $json.di === 'len' }}"); C('Bản sửa: đã khóa', 'Bản sửa: lên web?');
wpNode('WP: cập nhật lời bài', [X(13), Y(22.5)], 'PUT', `={{ '${WPB}/wc/v3/products/' + $json.wp }}`, wpJson('$json.body')); C('Bản sửa: lên web?', 'WP: cập nhật lời bài');
wpNode('WP: đọc lại lời bài', [X(14), Y(22.5)], 'GET', WPB + '/wc/v3/products', WP_LOI("={{ $('Bản sửa: đã khóa').first().json.wp }}"), { executeOnce: true }); C('WP: cập nhật lời bài', 'WP: đọc lại lời bài');
jsNode('Bản sửa: đã lên web', [X(15), Y(22.5)], '128-web-ban-sua-len.js', { inject: ['tepWeb', 'banSua'] }); C('WP: đọc lại lời bài', 'Bản sửa: đã lên web');
update('Bản sửa: lưu kết quả', [X(16), Y(22.5)], 'posts', BS_DONG, Object.fromEntries([...['product_json', 'notes', 'caption', 'meta_json'].map(k => [k, `={{ $json.ghi.${k} }}`]), ['updated_ms', '={{ Date.now() }}']]), { alwaysOutputData: true }); C('Bản sửa: đã lên web', 'Bản sửa: lưu kết quả');
N('Bản sửa: kết quả', 'n8n-nodes-base.code', 2, [X(17), Y(23)], { jsCode: "const len = $('Bản sửa: đã lên web').isExecuted, j = $(len ? 'Bản sửa: đã lên web' : 'Bản sửa: đã khóa').first().json, hut = len && !$input.first().json.draft_id, s = ' Bot chưa ghi nhớ được vì bài vừa đổi ở nơi khác, mở lại bản sửa rồi bấm cập nhật lần nữa để bot ghi nhận.';\nreturn [{ json: hut ? { ...j, reply: j.reply + '\\n⚠️' + s, ...(j.loi ? { loi: j.loi + s } : { dash: j.dash + s }) } : j }];" }); C('Bản sửa: lưu kết quả', 'Bản sửa: kết quả'); C('Bản sửa: lên web?', 'Bản sửa: kết quả', 1); C('Bản sửa: kết quả', 'Trả lời: loại nào?');
N('Bản sửa: báo kênh', 'n8n-nodes-base.code', 2, [X(18), Y(23)], { jsCode: "const j = $input.first().json; return j.kenh ? [{ json: { chat_id: j.chat_id, reply: j.kenh } }] : [];" }, { onError: 'continueRegularOutput' }); C('Bản sửa: kết quả', 'Bản sửa: báo kênh');

// ===== Nhắc phần còn lại của bộ ảnh + clip =====
// Node đặt thấp nhất nên n8n chạy nhánh này sau cùng: tin nhắc tới sau bản nháp hoặc tin đã đăng.
for (const n of ['Bài: lưu bản xem trước', 'Đăng: tin báo', 'Lịch/hủy: trả lời']) C(n, 'Nhắc: việc gì?');

// ===== Nhắc ảnh, clip vừa đăng Facebook mà bài website chưa có =====
N('Nhắc web: việc gì?', 'n8n-nodes-base.code', 2, [X(24), Y(43)], { jsCode: "const r = $('Đăng: kết quả').first().json; return r.status === 'posted' && !r.xoay && r.chat_id !== 'test' && !/^DRYRUN/.test(r.fb_post_id) ? [{ json: { chat_id: r.chat_id, draft_id: r.draft_id } }] : [];" }, { onError: 'continueRegularOutput' }); C('Đăng: tin báo', 'Nhắc web: việc gì?');
const NW = "={{ $('Nhắc web: việc gì?').first().json.chat_id }}";
dtGet('Nhắc web: đọc bài', [X(25), Y(43)], 'posts', [{ keyName: 'chat_id', keyValue: NW }], { executeOnce: true }); C('Nhắc web: việc gì?', 'Nhắc web: đọc bài');
dtGet('Nhắc web: đọc tư liệu', [X(26), Y(43)], 'inbox', [{ keyName: 'chat_id', keyValue: NW }], { executeOnce: true }); C('Nhắc web: đọc bài', 'Nhắc web: đọc tư liệu');
jsNode('Nhắc web: tính', [X(27), Y(43)], '123-web-nhac-moi.js', { inject: ['OCC', 'THEME_KIT', 'tuLieuWeb'] }); C('Nhắc web: đọc tư liệu', 'Nhắc web: tính'); C('Nhắc web: tính', 'Trả lời: loại nào?');

// ===== Nhớ bài đang mở =====
jsNode('Nhớ: bài đang mở?', [X(6), Y(22)], '14-nho-ban-dang-mo.js', { extra: { onError: 'continueRegularOutput' } });
for (const n of ['TG: đọc nút', 'Ghi chú: ghép đúng bộ', 'Xem trước: chuẩn bị', 'Web: xem trước', 'Web: tin báo', 'Tiêu đề: hỏi']) C(n, 'Nhớ: bài đang mở?'); C('Web: còn thiếu?', 'Nhớ: bài đang mở?');
dtWrite('Nhớ: ghi', [X(7), Y(22)], 'inbox', 'msg_id', { chat_id: CHAT, msg_id: '={{ $json.msg_id }}', kind: 'focus', r2_key: '', mime: '', bytes: 0, text: '={{ $json.text }}', media_group: '={{ $json.media_group }}', used_by: 'focus', created_ms: '={{ $json.created_ms }}' }, { onError: 'continueRegularOutput' }); C('Nhớ: bài đang mở?', 'Nhớ: ghi');

// ===== Lệnh từ dashboard: kết quả về web, không nhắn Telegram =====
// Mọi node nhắn Telegram mà nút bấm đi tới được đều có một cửa đứng trước: lệnh từ web thì rẽ sang ghi kết quả, lệnh từ Telegram thì qua như cũ.
// Riêng tin đăng xong hoặc đăng lỗi (Facebook và opalina.vn) vẫn gửi Telegram (anh Thái duyệt 22/12/2026), kể cả khi bấm đăng trên web.
jsNode('Dash: kết quả', [X(34), Y(5)], '120-dash-ket-qua.js');
update('Dash: ghi kết quả', [X(35), Y(5)], 'lenh', { ma_lenh: '={{ $json.ma_lenh }}' }, Object.fromEntries(['trang_thai', 'ket_qua', 'bai_moi', 'updated_ms'].map(k => [k, `={{ $json.${k} }}`]))); C('Dash: kết quả', 'Dash: ghi kết quả');
for (const n of ['TG: xin mô tả', 'TG: chọn cách tách', 'TG: trả lời + nút Soạn bài', 'TG: trả lời + hai nút', 'TG: bài web còn bước']) C(n, 'Dash: kết quả'); // menu của bộ gửi từ web: báo về web sau khi Telegram đã nhận. Không phải lệnh từ web thì node này không làm gì
{
  const MENU_NHIEU_NUT = ['Chọn mẫu: mấy nút?', 'Xoay: mấy nút?', 'Tệp: mấy hàng?', 'Danh mục: đi đâu?'];
  const den = new Set(), hang = ['Nút gì?']; while (hang.length) { const t = hang.pop(); if (den.has(t)) continue; den.add(t); for (const o of conns[t]?.main || []) for (const c of o) hang.push(c.node); }
  for (const n of nodes.filter(n => den.has(n.name) && (MENU_NHIEU_NUT.includes(n.name) || n.type === 'n8n-nodes-base.telegram' && !/^TG: (chọn mẫu|sửa menu|bảng tệp|sửa bảng tệp|danh mục|sửa danh mục) /.test(n.name)))) { // menu mẫu chờ: một cửa trước chỗ chia số nút là đủ
    const cua = 'Dash? ' + n.name, sau = MENU_NHIEU_NUT.includes(n.name) ? [] : (conns[n.name]?.main[0] || []).map(c => c.node), chan = "={{ !!$('Cấu hình').first().json.dash && !$('Đăng: kết quả').isExecuted && !$('Bộ: nội dung menu').isExecuted && !($('Web: kết quả').isExecuted && $('Cấu hình').first().json.dash.act === 'wp') }}"; // tin đăng xong (Facebook, website) và menu của bộ gửi từ web vẫn cần tới Telegram
    for (const o of Object.values(conns)) for (const out of o.main) for (const c of out) if (c.node === n.name) c.node = cua;
    IF(cua, [n.position[0] - 90, n.position[1] - 70], chan);
    for (const t of sau.length ? sau : ['Dash: kết quả']) C(cua, t, 0); C(cua, n.name, 1); // tin có bước sau (ảnh rồi tới bài kèm nút) thì đi tiếp bước đó
  }
}
C('Đăng: tin báo', 'Dash: kết quả'); C('Bộ: giành được?', 'Dash: kết quả', 1);
// Một bài của lượt chuyển chiến dịch vừa viết xong (hoặc hỏng) thì viết bài kế. Tin báo xong cả lượt luôn tới Telegram nên node gửi nằm ngoài các cửa "Dash?".
C('Dash: kết quả', 'Chuyển: việc gì?');
tgSend('TG: chuyển xong', [X(43), Y(52.5)], CHAT, '={{ $json.reply }}', [0, 1, 2].map(i => [[`={{ $json.nut[${i}][0] }}`, `={{ $json.nut[${i}][1] }}`]])); C('Chuyển: tin', 'TG: chuyển xong');

// ===== Kênh báo: chép mọi tin báo sang kênh Telegram ở notifyChatIds. Nằm thấp nhất nên chạy sau cùng, kênh hỏng cũng không ảnh hưởng việc đăng =====
jsNode('Kênh báo: tin', [X(26), Y(47)], '64-kenh-bao.js', { extra: { onError: 'continueRegularOutput' } }); tgSend('TG: kênh báo', [X(27), Y(47)], CHAT, '={{ $json.reply }}'); C('Kênh báo: tin', 'TG: kênh báo');
for (const n of ['Đăng: tin báo', 'Web: tin báo', 'Xoay: tin báo', 'Gợi ý: tin', 'Bản sửa: báo kênh']) C(n, 'Kênh báo: tin');

// ===== Ghi chú =====
const note = (name, pos, w, h, content) => nodes.push({ id: uid(name), name, type: 'n8n-nodes-base.stickyNote', typeVersion: 1, position: pos, parameters: { content, width: w, height: h } });
note('Ghi chú: Content Studio', [X(-3), Y(-7)], 620, 900, fs.readFileSync(path.join(here, 'STICKY.md'), 'utf8'));

gianNode(nodes); // chỉ giãn vị trí cho dễ đọc, không đổi thứ tự trên dưới của các nhánh
// Sáu node khởi động nằm đúng chỗ anh Thái kéo ngày 24/12/2026, gần node Cấu hình.
for (const [ten, p] of Object.entries({ 'TG: nhận tin (bot Content)': [-176, 3808], 'Lịch: đăng bài đến giờ (5 phút)': [-192, 4064], 'Lịch: nhắc dịp lễ (8h05)': [-208, 4336], 'Chạy thử bằng tay': [-208, 4608], 'Lịch: rà kho (9h thứ Hai)': [-224, 4848], 'Dash: nhận lệnh': [-224, 5120] })) nodes.find(n => n.name === ten).position = p;
const wf = { name: '▶️ Opalina: Content Studio Page (Telegram → Facebook + Post Website)', nodes, connections: conns, settings: { executionOrder: 'v1', binaryMode: 'separate', timezone: 'Asia/Ho_Chi_Minh', saveManualExecutions: true, callerPolicy: 'workflowsFromSameOwner' }, pinData: {} };
export { LENH, SCHEMA };
// Kiểm nối dây: mọi đích phải tồn tại
const names = new Set(nodes.map(n => n.name));
for (const [f, o] of Object.entries(conns)) { if (!names.has(f)) throw new Error('Thiếu node nguồn ' + f); for (const outs of o.main) for (const c of outs) if (!names.has(c.node)) throw new Error('Thiếu node đích ' + c.node); }
if (names.size !== nodes.length) throw new Error('Trùng tên node');
fs.writeFileSync(path.join(here, 'workflow.json'), JSON.stringify(wf, null, 1) + '\n');

console.log('OK', nodes.length, 'node →', path.relative(root, path.join(here, 'workflow.json')));
