// Dựng workflow "Opalina: Lấy sản phẩm opalina.vn về soạn bài FB" (docs/SAN-PHAM-WEB.md).
//   node n8n/san-pham-web/build.mjs
// Sản phẩm trên opalina.vn → so với bài của bot và bài trên Page → danh sách chưa đăng. Chọn một mẫu → ảnh về kho R2, thành một bộ đang chờ trong content_inbox. Soạn và đăng vẫn do bot.
// Dùng lại mã so khớp của workflow Đồng bộ link (link.js, clip.js) và cheo.js của bot. Không có khóa nào trong tệp này.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { gianNode } from '../content-studio/sap-xep.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../..'), doc = f => fs.readFileSync(path.join(root, f), 'utf8'), code = f => doc('n8n/san-pham-web/code/' + f + '.js');
const TEN_MON = doc('n8n/content-studio/code/uu-dai.js').match(/\/\/ ---- ten-mon[^]*?\/\/ ---- hết ten-mon ----\n/)[0], CHUNG = doc('n8n/content-studio/code/cheo.js') + doc('n8n/dong-bo-link/code/link.js') + TEN_MON + doc('n8n/dong-bo-link/code/clip.js') + doc('n8n/content-studio/code/gia-web.js') + code('quet') + code('sp'), LUU = (doc('n8n/dong-bo-link/code/link.js').match(/const docJson = .*\n/) || [])[0] + (doc('n8n/content-studio/code/gia-web.js').match(/const mangWeb = .*\n/) || [])[0] + code('quet');
const uid = name => crypto.createHash('md5').update('spw:' + name).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5');
export const TEN = '▶️ Opalina: Lấy sản phẩm opalina.vn về soạn bài FB';
const nodes = [], conns = {}, X = c => 240 * c, Y = r => 160 * r;
const N = (name, type, typeVersion, c, r, parameters, extra = {}) => { nodes.push({ id: uid(name), name, type: 'n8n-nodes-base.' + type, typeVersion, position: [X(c), Y(r)], parameters, ...extra }); return name; };
const C = (from, to, out = 0, vao = 0) => { const m = (conns[from] ??= { main: [] }).main; while (m.length <= out) m.push([]); m[out].push({ node: to, type: 'main', index: vao }); };
const js = (name, c, r, f, chen = '') => N(name, 'code', 2, c, r, { jsCode: chen + code(f) });
const bang = (id, ten) => ({ __rl: true, mode: 'id', value: id, cachedResultName: ten }), INBOX = bang('3aln5lmWCPnI10E3', 'content_inbox'), CFG = "$('Cấu hình').first().json", DI_TIEP = { onError: 'continueRegularOutput', alwaysOutputData: true };
const docBang = (name, c, r, B, dk = []) => N(name, 'dataTable', 1, c, r, { operation: 'get', dataTableId: B, matchType: 'allConditions', filters: { conditions: dk }, returnAll: true }, { executeOnce: true, alwaysOutputData: true });
const upsert = (name, c, r, B, khoa, cot, extra = {}) => N(name, 'dataTable', 1, c, r, { operation: 'upsert', dataTableId: B, matchType: 'allConditions', filters: { conditions: [{ keyName: khoa, condition: 'eq', keyValue: `={{ $json.${khoa} }}` }] }, columns: { mappingMode: 'defineBelow', value: Object.fromEntries(cot.map(s => s.split(':')[0]).map(k => [k, `={{ $json.${k} }}`])), matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false, schema: cot.map(s => { const [id, type] = s.split(':'); return { id, displayName: id, required: false, defaultMatch: false, display: true, type, readOnly: false, removed: false }; }) }, options: {} }, extra);
const neu = (name, c, r, dk) => N(name, 'if', 2.2, c, r, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: uid(name + 'c'), leftValue: dk, rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} });
const lay = (name, c, r, url, q, options = {}) => N(name, 'httpRequest', 4.2, c, r, { method: 'GET', url, sendQuery: true, queryParameters: { parameters: q.map(([n, value]) => ({ name: n, value })) }, options: { timeout: 60000, response: { response: { neverError: true } }, ...options } }, { ...DI_TIEP, executeOnce: true });
const PAGE = `={{ 'https://graph.facebook.com/' + ${CFG}.graphVersion + '/' + ${CFG}.pageId + '/`, TOKEN = "={{ $('Page: lấy token').first().json.access_token }}";

const KH = "$('Quét: kế hoạch').first().json", QUET_BANG = bang('__BANG_CONTENT_QUET__', 'content_quet'); // scripts/n8n-push-link.js tìm bảng theo tên, chưa có thì tạo
// Mỗi trang 100 dòng, lật tới khi hết. Web hơn 100 mẫu vẫn đọc đủ.
const LAT = { pagination: { pagination: { paginationMode: 'updateAParameterInEachRequest', parameters: { parameters: [{ type: 'qs', name: 'page', value: '={{ $pageCount + 1 }}' }] }, paginationCompleteWhen: 'other', completeExpression: '={{ !Array.isArray($response.body) || $response.body.length < 100 }}', limitPagesFetched: true, maxRequests: 30 } } };
N('Bot gọi', 'executeWorkflowTrigger', 1.1, 0, 0, { inputSource: 'passthrough' });
N('Xem trước (không ghi)', 'manualTrigger', 1, 0, 1, {});
js('Cấu hình', 1, 0, '01-cau-hinh'); C('Bot gọi', 'Cấu hình'); C('Xem trước (không ghi)', 'Cấu hình');
docBang('Bài: đọc', 2, 0, bang('QM4qP8onotrKcV9j', 'content_posts')); C('Cấu hình', 'Bài: đọc');
docBang('Tư liệu: đọc', 3, 0, INBOX); C('Bài: đọc', 'Tư liệu: đọc');
// Bản lưu của lần quét gần nhất (code/quet.js). Đọc hỏng thì coi như chưa quét lần nào: chạy như trước, chỉ chậm.
N('Quét: đọc', 'dataTable', 1, 3.6, 0, { operation: 'get', dataTableId: QUET_BANG, matchType: 'allConditions', filters: { conditions: [] }, returnAll: true }, { ...DI_TIEP, executeOnce: true }); C('Tư liệu: đọc', 'Quét: đọc');
js('Quét: kế hoạch', 4.2, 0, '08-ke-hoach-quet', LUU); C('Quét: đọc', 'Quét: kế hoạch');
neu('Hỏi Facebook?', 4.8, 0, '={{ $json.fb }}'); C('Quét: kế hoạch', 'Hỏi Facebook?');
docBang('Page: lấy token', 5.6, -1, bang('q4nyA0Hw0I5zHTXI', 'fb_pages'), [{ keyName: 'page_id', condition: 'eq', keyValue: `={{ ${CFG}.pageId }}` }]); C('Hỏi Facebook?', 'Page: lấy token');
lay('FB: clip trên Page', 6.4, -1, PAGE + "videos' }}", [['access_token', TOKEN], ['fields', 'id,description,created_time,published'], ['limit', `={{ ${KH}.trang }}`]]); C('Page: lấy token', 'FB: clip trên Page');
// Đọc lại từ đầu: 5 trang, mỗi trang 100 bài mới nhất. Chỉ đọc phần mới: một trang 50 bài; nhiều bài mới hơn thế thì ghepQuet hẹn lần sau đọc lại từ đầu.
// Biểu thức lật trang không gọi được $('tên node') trên n8n 3.6.8: ra rỗng, dừng ở trang đầu mà không báo lỗi. Chỉ dùng $response, $request, $pageCount.
lay('FB: bài trên Page', 7.2, -1, PAGE + "published_posts' }}", [['access_token', TOKEN], ['fields', 'id,message,created_time,permalink_url'], ['limit', `={{ ${KH}.trang }}`]], { pagination: { pagination: { paginationMode: 'updateAParameterInEachRequest', parameters: { parameters: [{ type: 'qs', name: 'after', value: "={{ $response.body.paging?.cursors?.after || '' }}" }] }, paginationCompleteWhen: 'other', completeExpression: `={{ !$response.body.paging?.next || Number($request.qs.limit) < 100 }}`, limitPagesFetched: true, maxRequests: 5 } } }); C('FB: clip trên Page', 'FB: bài trên Page');
neu('Hỏi website?', 8, 0, `={{ ${KH}.web !== 'khong' }}`); C('FB: bài trên Page', 'Hỏi website?'); C('Hỏi Facebook?', 'Hỏi website?', 1); C('Hỏi website?', 'Xét', 1);
neu('Biết sẵn mẫu cần đọc?', 8.6, 0, `={{ ${KH}.web === 'mot' }}`); C('Hỏi website?', 'Biết sẵn mẫu cần đọc?');
lay('Web: giờ sửa', 9.2, 1, 'https://opalina.vn/wp-json/wp/v2/product', [['per_page', '100'], ['orderby', 'id'], ['order', 'desc'], ['_fields', 'id,modified_gmt']], { timeout: 30000, ...LAT }); C('Biết sẵn mẫu cần đọc?', 'Web: giờ sửa', 1);
js('Web: mẫu cần đọc', 9.8, 0, '09-mau-can-doc', LUU); C('Web: giờ sửa', 'Web: mẫu cần đọc'); C('Biết sẵn mẫu cần đọc?', 'Web: mẫu cần đọc');
neu('Có mẫu cần đọc?', 10.4, 0, '={{ $json.hong || $json.ids.length > 0 }}'); C('Web: mẫu cần đọc', 'Có mẫu cần đọc?'); C('Có mẫu cần đọc?', 'Xét', 1);
lay('Web: sản phẩm', 11, 0, 'https://opalina.vn/wp-json/wc/store/v1/products', [['per_page', '100'], ['orderby', 'date'], ['include', "={{ $('Web: mẫu cần đọc').first().json.ids.join(',') }}"], ['_fields', 'id,name,permalink,images,prices,is_in_stock']], LAT); C('Có mẫu cần đọc?', 'Web: sản phẩm');
// Giá từng phân loại (gia-web.js): mẫu mặt dây báo giá chiếc mặt và mức giảm của nó, không phải giá sợi dây rời.
const NHIEU_LOAI = "$('Web: sản phẩm').all().flatMap(i => Array.isArray(i.json) ? i.json : [i.json]).filter(p => p && p.id && p.prices && p.prices.price_range).map(p => p.id).join(',')";
neu('Có mẫu nhiều phân loại?', 11.6, 0, `={{ ${KH}.web !== 'mot' && ${NHIEU_LOAI} !== '' }}`); C('Web: sản phẩm', 'Có mẫu nhiều phân loại?'); C('Có mẫu nhiều phân loại?', 'Xét', 1);
lay('Web: giá phân loại', 12.2, 0, 'https://opalina.vn/wp-json/wc/store/v1/products', [['type', 'variation'], ['parent', `={{ ${NHIEU_LOAI} }}`], ['per_page', '100'], ['_fields', 'id,parent,variation,prices,is_in_stock']], { timeout: 30000, ...LAT }); C('Có mẫu nhiều phân loại?', 'Web: giá phân loại');
js('Xét', 13, 0, '02-xet', CHUNG); C('Web: giá phân loại', 'Xét');
neu('Cần tải ảnh?', 14, 0, "={{ $json.viec === 'tai' }}"); C('Xét', 'Cần tải ảnh?');
js('Ảnh: danh sách', 15, -1, '03-danh-sach-anh'); C('Cần tải ảnh?', 'Ảnh: danh sách');
N('Ảnh: tải', 'httpRequest', 4.2, 16, -1, { method: 'GET', url: '={{ $json.url }}', options: { timeout: 60000, response: { response: { responseFormat: 'file' } } } }, { onError: 'continueRegularOutput', retryOnFail: true, maxTries: 2, waitBetweenTries: 1500 }); C('Ảnh: danh sách', 'Ảnh: tải');
js('Ảnh: kiểm', 17, -1, '04-kiem-anh'); C('Ảnh: tải', 'Ảnh: kiểm');
neu('Có ảnh nào không?', 18, -1, '={{ !$json.trong }}'); C('Ảnh: kiểm', 'Có ảnh nào không?'); C('Có ảnh nào không?', 'Trả lời', 1);
N('Ảnh: dấu vân tay', 'crypto', 1, 19, -1, { action: 'hash', type: 'MD5', binaryData: true, binaryPropertyName: 'data', dataPropertyName: 'ma_file', encoding: 'hex' }, { onError: 'continueRegularOutput' }); C('Có ảnh nào không?', 'Ảnh: dấu vân tay');
js('Ảnh: có sẵn chưa?', 20, -1, '05-co-san'); C('Ảnh: dấu vân tay', 'Ảnh: có sẵn chưa?');
neu('Ảnh: đã có trên kho?', 21, -1, '={{ $json.co_san }}'); C('Ảnh: có sẵn chưa?', 'Ảnh: đã có trên kho?');
// Tên tệp cố định theo sản phẩm và số ảnh, nên lấy lại cũng không sinh tệp thứ hai.
N('R2: lưu ảnh', 's3', 1, 22, -0.5, { operation: 'upload', bucketName: 'opalina-media', fileName: '={{ $json.r2_key }}', binaryData: true, binaryPropertyName: 'data', additionalFields: {} }, { credentials: { s3: { id: 'oT7wtrygM578Xfhn', name: 'R2 sp.opalina@gmail.com' } }, onError: 'continueRegularOutput', retryOnFail: true, maxTries: 3, waitBetweenTries: 2000 }); C('Ảnh: đã có trên kho?', 'R2: lưu ảnh', 1);
N('Gom ảnh', 'merge', 3.1, 23, -1, { mode: 'append', numberInputs: 2 }); C('Ảnh: đã có trên kho?', 'Gom ảnh', 0, 0); C('R2: lưu ảnh', 'Gom ảnh', 0, 1);
js('Tư liệu: dựng dòng', 24, -1, '06-dung-dong'); C('Gom ảnh', 'Tư liệu: dựng dòng');
neu('Có dòng để ghi?', 25, -1, '={{ !$json.trong }}'); C('Tư liệu: dựng dòng', 'Có dòng để ghi?'); C('Có dòng để ghi?', 'Trả lời', 1);
const COT = ['chat_id:string', 'msg_id:string', 'kind:string', 'r2_key:string', 'mime:string', 'bytes:number', 'text:string', 'media_group:string', 'used_by:string', 'created_ms:number', 'ma_file:string'];
upsert('Tư liệu: ghi', 26, -1, INBOX, 'msg_id', COT); C('Có dòng để ghi?', 'Tư liệu: ghi');
js('Trả lời', 27, 0, '07-tra-loi'); C('Tư liệu: ghi', 'Trả lời');
// Ghi phần vừa đổi vào bản lưu, theo khóa nên ghi lại không sinh dòng trùng. Ghi hỏng thì vẫn trả danh sách, lần sau đọc lại phần đó.
neu('Có gì mới để lưu?', 15, 1, '={{ $json.ghi.length > 0 }}'); C('Cần tải ảnh?', 'Có gì mới để lưu?', 1); C('Có gì mới để lưu?', 'Trả lời', 1);
js('Quét: dòng', 16, 1, '10-dong-quet'); C('Có gì mới để lưu?', 'Quét: dòng');
upsert('Quét: ghi', 17, 1, QUET_BANG, 'khoa', ['khoa:string', 'loai:string', 'chu:string', 'link:string', 'luc:number', 'updated_ms:number'], DI_TIEP); C('Quét: dòng', 'Quét: ghi'); C('Quét: ghi', 'Trả lời');

gianNode(nodes);
const tren = Math.min(...nodes.map(n => n.position[1])), trai = Math.min(...nodes.map(n => n.position[0]));
nodes.push({ id: uid('ghi chu'), name: 'Ghi chú: Lấy sản phẩm', type: 'n8n-nodes-base.stickyNote', typeVersion: 1, position: [trai - 608, tren], parameters: { width: 544, height: 640, content: fs.readFileSync(path.join(here, 'STICKY.md'), 'utf8') } });
const names = new Set(nodes.map(n => n.name)); if (names.size !== nodes.length) throw new Error('Trùng tên node');
for (const [f, o] of Object.entries(conns)) { if (!names.has(f)) throw new Error('Thiếu node nguồn ' + f); for (const c of o.main.flat()) if (!names.has(c.node)) throw new Error('Thiếu node đích ' + c.node); }
const wf = { name: TEN, nodes, connections: conns, settings: { executionOrder: 'v1', binaryMode: 'separate', timezone: 'Asia/Ho_Chi_Minh', callerPolicy: 'workflowsFromSameOwner', saveManualExecutions: true, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'all' }, pinData: {} };
fs.writeFileSync(path.join(here, 'workflow.json'), JSON.stringify(wf, null, 1) + '\n');
console.log('OK', nodes.length, 'node → n8n/san-pham-web/workflow.json');
