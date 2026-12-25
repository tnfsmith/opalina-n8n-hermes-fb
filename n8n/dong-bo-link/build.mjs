// Dựng workflow "Opalina: Đồng bộ link website → bài Facebook" (docs/DONG-BO-LINK.md).
//   node n8n/dong-bo-link/build.mjs
// Sản phẩm vừa đăng trên opalina.vn → tìm bài Facebook cùng mẫu → sửa link trang chủ thành link sản phẩm ngay trên Page → đọc lại để kiểm → ghi bảng → báo kênh.
// Dùng lại: bảng content_posts của bot Content Studio, token Page trong fb_pages (workflow CSKH làm mới), credential WordPress và bot Telegram. Không có khóa nào trong tệp này.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { gianNode } from '../content-studio/sap-xep.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../..');
const code = f => fs.readFileSync(path.join(here, 'code', f + '.js'), 'utf8'), LINK = code('link'), TEN_MON = fs.readFileSync(path.join(root, 'n8n/content-studio/code/uu-dai.js'), 'utf8').match(/\/\/ ---- ten-mon[^]*?\/\/ ---- hết ten-mon ----\n/)[0], CLIP = TEN_MON + code('clip'), SP = fs.readFileSync(path.join(root, 'n8n/content-studio/code/sp-web.js'), 'utf8');
const uid = name => crypto.createHash('md5').update('dbl:' + name).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5');
export const TEN = '▶️ Opalina: Đồng bộ link website → bài Facebook';
const nodes = [], conns = {}, X = c => 240 * c, Y = r => 160 * r;
const N = (name, type, typeVersion, c, r, parameters, extra = {}) => { nodes.push({ id: uid(name), name, type: 'n8n-nodes-base.' + type, typeVersion, position: [X(c), Y(r)], parameters, ...extra }); return name; };
const C = (from, to, out = 0, vao = 0) => { const m = (conns[from] ??= { main: [] }).main; while (m.length <= out) m.push([]); m[out].push({ node: to, type: 'main', index: vao }); };
const js = (name, c, r, f, chen = '') => N(name, 'code', 2, c, r, { jsCode: chen + code(f) });
const bang = (id, ten) => ({ __rl: true, mode: 'id', value: id, cachedResultName: ten }), POSTS = bang('QM4qP8onotrKcV9j', 'content_posts');
const CFG = "$('Cấu hình').first().json", TOKEN = "={{ $('Page: lấy token').first().json.access_token }}";
const TIN = { chatId: '={{ $json.chat_id }}', text: "={{ String($json.reply).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }}", additionalFields: { appendAttribution: false, disable_web_page_preview: true, parse_mode: 'HTML' } };
const TOKEN_PAGE = { operation: 'get', dataTableId: bang('q4nyA0Hw0I5zHTXI', 'fb_pages'), matchType: 'allConditions', filters: { conditions: [{ keyName: 'page_id', condition: 'eq', keyValue: `={{ ${CFG}.pageId }}` }] }, returnAll: true };
const DI_TIEP = { onError: 'continueRegularOutput', alwaysOutputData: true };
const fb = (name, c, r, method, url, them = {}) => N(name, 'httpRequest', 4.2, c, r, { method, url, sendQuery: true, queryParameters: { parameters: [{ name: 'access_token', value: TOKEN }, ...(them.q || [])] }, ...(them.body || {}), options: { timeout: 60000, batching: { batch: { batchSize: 1, batchInterval: 400 } }, response: { response: { neverError: true } } } }, DI_TIEP);
const DOC = [{ name: 'fields', value: "={{ 'id,' + $json.truong }}" }];

N('Bot gọi', 'executeWorkflowTrigger', 1.1, 0, 0, { inputSource: 'passthrough' });
N('Lịch: rà lại (5 phút)', 'scheduleTrigger', 1.2, 0, 1, { rule: { interval: [{ field: 'minutes', minutesInterval: 5 }] } });
N('Xem trước (không sửa)', 'manualTrigger', 1, 0, 2, {});
js('Cấu hình', 1, 1, '01-cau-hinh'); for (const t of ['Bot gọi', 'Lịch: rà lại (5 phút)', 'Xem trước (không sửa)']) C(t, 'Cấu hình');
N('Bài: đọc', 'dataTable', 1, 2, 1, { operation: 'get', dataTableId: POSTS, matchType: 'allConditions', filters: { conditions: [] }, returnAll: true }, { executeOnce: true, alwaysOutputData: true }); C('Cấu hình', 'Bài: đọc');
js('Tìm bài cần gắn link', 3, 1, '02-tim-bai', LINK); C('Sửa lời bài?', 'Tìm bài cần gắn link', 1);
N('WP: xem sản phẩm', 'httpRequest', 4.2, 4, 1, { method: 'GET', url: "={{ 'https://opalina.vn/wp-json/wc/v3/products/' + $json.product_id }}", authentication: 'predefinedCredentialType', nodeCredentialType: 'wordpressApi', sendQuery: true, queryParameters: { parameters: [{ name: '_fields', value: 'id,name,status,permalink,price,regular_price' }] }, options: { timeout: 60000, response: { response: { neverError: true } } } }, DI_TIEP); C('Tìm bài cần gắn link', 'WP: xem sản phẩm');
js('Kiểm sản phẩm', 5, 1, '03-kiem-san-pham'); C('WP: xem sản phẩm', 'Kiểm sản phẩm');
const dk = (name, l, r) => ({ conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }, conditions: [{ id: uid(name + r), leftValue: l, rightValue: r, operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } });
N('Bài đang ở đâu?', 'switch', 3.2, 6, 1, { rules: { values: ['page', 'hen', 'loi'].map(k => ({ ...dk('Bài đang ở đâu?', '={{ $json.viec }}', k), renameOutput: true, outputKey: k })) }, options: {} }); C('Kiểm sản phẩm', 'Bài đang ở đâu?');
N('Page: lấy token', 'dataTable', 1, 7, 0, { ...TOKEN_PAGE }, { executeOnce: true, alwaysOutputData: true }); C('Bài đang ở đâu?', 'Page: lấy token', 0);
js('Bài trên Page', 8, 0, '04-danh-sach-page'); C('Page: lấy token', 'Bài trên Page');
fb('FB: đọc bài', 9, 0, 'GET', `={{ 'https://graph.facebook.com/' + ${CFG}.graphVersion + '/' + $json.fb_id }}`, { q: DOC }); C('Bài trên Page', 'FB: đọc bài');
js('So link', 10, 0, '05-so-link', LINK); C('FB: đọc bài', 'So link');
N('Cần sửa trên Page?', 'if', 2.2, 11, 0, { ...dk('Cần sửa trên Page?', '={{ $json.viec }}', 'sua'), options: {} }); C('So link', 'Cần sửa trên Page?');
fb('FB: sửa bài', 12, -0.5, 'POST', `={{ 'https://graph.facebook.com/' + ${CFG}.graphVersion + '/' + $json.fb_id }}`, { body: { sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify({ [$json.truong]: $json.chu }) }}' } }); C('Cần sửa trên Page?', 'FB: sửa bài', 0);
N('Chờ Facebook lưu', 'wait', 1.1, 13, -0.5, { resume: 'timeInterval', amount: 5, unit: 'seconds' }, { webhookId: uid('cho') }); C('FB: sửa bài', 'Chờ Facebook lưu');
js('Bài vừa sửa', 14, -0.5, '05b-bai-vua-sua'); C('Chờ Facebook lưu', 'Bài vừa sửa');
fb('FB: đọc lại', 15, -0.5, 'GET', `={{ 'https://graph.facebook.com/' + ${CFG}.graphVersion + '/' + $json.fb_id }}`, { q: DOC }); C('Bài vừa sửa', 'FB: đọc lại');
js('Kiểm bài đã sửa', 16, -0.5, '06-kiem-da-sua', LINK); C('FB: đọc lại', 'Kiểm bài đã sửa');
N('Gom kết quả', 'merge', 3.1, 17, 1, { mode: 'append', numberInputs: 3 }); C('Kiểm bài đã sửa', 'Gom kết quả', 0, 0); C('Cần sửa trên Page?', 'Gom kết quả', 1, 1); C('Bài đang ở đâu?', 'Gom kết quả', 1, 2); C('Bài đang ở đâu?', 'Gom kết quả', 2, 2);
js('Ghi gì?', 18, 1, '07-ghi-gi', SP + LINK); C('Gom kết quả', 'Ghi gì?');
const COT = ['draft_id:string', 'chat_id:string', 'status:string', 'theme:string', 'image_mode:string', 'product_ids:string', 'product_json:string', 'caption:string', 'media_json:string', 'notes:string', 'schedule_ms:number', 'fb_post_id:string', 'permalink:string', 'error:string', 'attempts:number', 'created_ms:number', 'updated_ms:number', 'meta_json:string'], GHI = ['caption', 'product_ids', 'product_json', 'meta_json', 'updated_ms'];
const ghiBai = GHI => ({ operation: 'update', dataTableId: POSTS, matchType: 'allConditions', filters: { conditions: [['draft_id', 'draft_id'], ['chat_id', 'chat_id'], ['status', 'status'], ['updated_ms', 'rev']].map(([keyName, k]) => ({ keyName, condition: 'eq', keyValue: `={{ $json.${k} }}` })) },
  columns: { mappingMode: 'defineBelow', value: Object.fromEntries(GHI.map(k => [k, `={{ $json.${k} }}`])), matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false, schema: COT.map(s => { const [id, type] = s.split(':'); return { id, displayName: id, required: false, defaultMatch: false, display: true, type, readOnly: false, removed: !GHI.includes(id) }; }) }, options: {} });
N('Bài: ghi link', 'dataTable', 1, 19, 1, ghiBai(GHI), DI_TIEP); C('Ghi gì?', 'Bài: ghi link');
js('Tin báo', 20, 1, '08-tin-bao', LINK); C('Bài: ghi link', 'Tin báo');
N('TG: kênh báo', 'telegram', 1.2, 21, 1, TIN, { onError: 'continueRegularOutput' }); C('Tin báo', 'TG: kênh báo');
N('Trả lời bot', 'code', 2, 20, 3, { jsCode: code('11-tra-loi-bot') }); C('Bài: ghi link', 'Trả lời bot');

// ===== Clip và bài chưa có link: danh sách để bot hiện nút (/link), và câu hỏi sau khi một mẫu vừa lên web =====
js('Clip: cần xem?', 3, 3, '09-can-xem-clip'); C('Sửa lời bài?', 'Clip: cần xem?', 1);
N('Clip: lấy token', 'dataTable', 1, 4, 3, { ...TOKEN_PAGE }, { executeOnce: true, alwaysOutputData: true }); C('Clip: cần xem?', 'Clip: lấy token');
N('FB: clip trên Page', 'httpRequest', 4.2, 5, 3, { method: 'GET', url: `={{ 'https://graph.facebook.com/' + ${CFG}.graphVersion + '/' + ${CFG}.pageId + '/videos' }}`, sendQuery: true, queryParameters: { parameters: [{ name: 'access_token', value: '={{ $json.access_token }}' }, { name: 'fields', value: 'id,description,created_time,published,picture,format{width,height,picture}' }, { name: 'limit', value: '100' }] }, options: { timeout: 60000, response: { response: { neverError: true } } } }, { ...DI_TIEP, executeOnce: true }); C('Clip: lấy token', 'FB: clip trên Page');
N('Web: sản phẩm', 'httpRequest', 4.2, 6, 3, { url: 'https://opalina.vn/wp-json/wc/store/v1/products', sendQuery: true, queryParameters: { parameters: [{ name: 'per_page', value: '100' }, { name: '_fields', value: 'id,name,permalink,images,prices' }] }, options: { timeout: 30000, response: { response: { neverError: true } } } }, { ...DI_TIEP, executeOnce: true }); C('FB: clip trên Page', 'Web: sản phẩm');
js('Clip: soạn tin', 7, 3, '10-soan-tin-clip', LINK + CLIP); C('Web: sản phẩm', 'Clip: soạn tin');
N('Hỏi trong chat?', 'if', 2.2, 8, 3, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: uid('hoi'), leftValue: '={{ !!$json.hoi }}', rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} }); C('Clip: soạn tin', 'Hỏi trong chat?'); C('Hỏi trong chat?', 'Trả lời bot', 1);
N('TG: hỏi clip', 'telegram', 1.2, 9, 2.6, { ...TIN, replyMarkup: 'inlineKeyboard', inlineKeyboard: { rows: [['✅ Đúng, gắn link', '={{ $json.dung }}'], ['📋 Chọn mẫu khác', '={{ $json.khac }}']].map(([text, callback_data]) => ({ row: { buttons: [{ text, additionalFields: { callback_data } }] } })) } }, { onError: 'continueRegularOutput' }); C('Hỏi trong chat?', 'TG: hỏi clip', 0);

// ===== Sửa lời một bài đã đăng (viec "loi"): đọc Page → thay đúng khối lời → đọc lại → ghi kho. Nhánh riêng, không đụng luồng link =====
const LOI = LINK + code('loi'), dung = (name, c, r, l) => N(name, 'if', 2.2, c, r, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: uid(name), leftValue: l, rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} });
const L1 = "$('Lời: tìm bài').first().json", fbLoi = (name, c, r, method, them) => N(name, 'httpRequest', 4.2, c, r, { method, url: `={{ 'https://graph.facebook.com/' + ${CFG}.graphVersion + '/' + ${L1}.fb_id }}`, sendQuery: true, queryParameters: { parameters: [{ name: 'access_token', value: "={{ $('Lời: lấy token').first().json.access_token }}" }, ...(method === 'GET' ? [{ name: 'fields', value: `={{ 'id,' + ${L1}.truong }}` }] : [])] }, ...them, options: { timeout: 60000, response: { response: { neverError: true } } } }, { ...DI_TIEP, executeOnce: true });
// n8n trả cho bên gọi dữ liệu của node chạy SAU CÙNG. Nhánh sửa lời phải tách hẳn bằng cửa này: để nó chạy chung (dù không có việc) là /link và màn Gắn link nhận về trống.
dung('Sửa lời bài?', 2, 3.2, `={{ ${CFG}.route === 'loi' }}`); C('Bài: đọc', 'Sửa lời bài?');
js('Lời: tìm bài', 3, 5, '12-loi-tim-bai', LOI); C('Sửa lời bài?', 'Lời: tìm bài');
dung('Lời: có bài?', 4, 5, '={{ $json.doc }}'); C('Lời: tìm bài', 'Lời: có bài?');
N('Lời: lấy token', 'dataTable', 1, 5, 4.6, { ...TOKEN_PAGE }, { executeOnce: true, alwaysOutputData: true }); C('Lời: có bài?', 'Lời: lấy token');
fbLoi('Lời: FB đọc', 6, 4.6, 'GET', {}); C('Lời: lấy token', 'Lời: FB đọc');
js('Lời: so với Page', 7, 4.6, '13-loi-so', LOI); C('Lời: FB đọc', 'Lời: so với Page');
dung('Lời: cần sửa?', 8, 4.6, "={{ $json.viec === 'sua' }}"); C('Lời: so với Page', 'Lời: cần sửa?');
fbLoi('Lời: FB sửa', 9, 4, 'POST', { sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify({ [$json.truong]: $json.chu }) }}' }); C('Lời: cần sửa?', 'Lời: FB sửa');
N('Lời: chờ Facebook lưu', 'wait', 1.1, 10, 4, { resume: 'timeInterval', amount: 5, unit: 'seconds' }, { webhookId: uid('cho loi') }); C('Lời: FB sửa', 'Lời: chờ Facebook lưu');
fbLoi('Lời: FB đọc lại', 11, 4, 'GET', {}); C('Lời: chờ Facebook lưu', 'Lời: FB đọc lại');
js('Lời: kiểm bài đã sửa', 12, 4, '14-loi-kiem', LOI); C('Lời: FB đọc lại', 'Lời: kiểm bài đã sửa');
js('Lời: ghi gì?', 13, 4.6, '15-loi-ghi', LOI); C('Lời: kiểm bài đã sửa', 'Lời: ghi gì?'); C('Lời: cần sửa?', 'Lời: ghi gì?', 1);
dung('Lời: có gì để ghi?', 14, 4.6, '={{ $json.ghi }}'); C('Lời: ghi gì?', 'Lời: có gì để ghi?');
const GHI_LOI = ['caption', 'meta_json', 'updated_ms'];
N('Lời: ghi bài', 'dataTable', 1, 15, 4.6, ghiBai(GHI_LOI), DI_TIEP); C('Lời: có gì để ghi?', 'Lời: ghi bài');
js('Lời: trả lời', 16, 5, '16-loi-tra-loi'); C('Lời: ghi bài', 'Lời: trả lời'); C('Lời: có gì để ghi?', 'Lời: trả lời', 1); C('Lời: có bài?', 'Lời: trả lời', 1);
gianNode(nodes);
const tren = Math.min(...nodes.map(n => n.position[1])), trai = Math.min(...nodes.map(n => n.position[0]));
nodes.push({ id: uid('ghi chu'), name: 'Ghi chú: Đồng bộ link', type: 'n8n-nodes-base.stickyNote', typeVersion: 1, position: [trai - 608, tren], parameters: { width: 544, height: 560, content: fs.readFileSync(path.join(here, 'STICKY.md'), 'utf8') } });

const names = new Set(nodes.map(n => n.name)); if (names.size !== nodes.length) throw new Error('Trùng tên node');
for (const [f, o] of Object.entries(conns)) { if (!names.has(f)) throw new Error('Thiếu node nguồn ' + f); for (const c of o.main.flat()) if (!names.has(c.node)) throw new Error('Thiếu node đích ' + c.node); }
const wf = { name: TEN, nodes, connections: conns, settings: { executionOrder: 'v1', binaryMode: 'separate', timezone: 'Asia/Ho_Chi_Minh', callerPolicy: 'workflowsFromSameOwner', saveManualExecutions: true, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'all' }, pinData: {} };
fs.writeFileSync(path.join(here, 'workflow.json'), JSON.stringify(wf, null, 1) + '\n');
console.log('OK', nodes.length, 'node → n8n/dong-bo-link/workflow.json');
