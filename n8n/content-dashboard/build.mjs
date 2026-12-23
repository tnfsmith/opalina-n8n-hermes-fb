// Dựng bốn workflow n8n cho content.opalina.vn:
//   workflow.json      "Opalina: Content Dashboard (đọc)": chỉ có thao tác đọc bảng content_posts.
//   workflow-lenh.json "Opalina: Content Dashboard (ra lệnh)": kiểm lệnh, ghi sổ content_lenh, gọi workflow của bot. Tắt workflow này là web trở lại chỉ xem.
//   workflow-soan.json "Opalina: Content Dashboard (soạn bài)": bộ ảnh, clip tải từ web và các bộ đang chờ; ghi content_inbox, sổ content_lenh rồi gọi bot. Tắt workflow này là ẩn màn Soạn bài mới, phần khác vẫn chạy.
//   workflow-quan-ly.json "Opalina: Content Dashboard (cài đặt, dọn dẹp)": đọc và lưu bảng content_config, lịch đăng lại (bảng content_xoay), rà kho ảnh (chỉ báo cáo, không có node xóa). Tắt workflow này là ẩn hai màn đó, bot vẫn dùng cài đặt đã lưu.
//   node n8n/content-dashboard/build.mjs
// Dùng lại code của bot (../content-studio/code) để giá, chữ, bìa trên web luôn khớp bot. Đổi các tệp đó thì build lại cả bot lẫn dashboard.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../..'), studio = f => fs.readFileSync(path.join(root, 'n8n/content-studio/code', f + '.js'), 'utf8');
const KIT = JSON.parse(fs.readFileSync(path.join(root, 'data/theme-kit.json'), 'utf8')); delete KIT._doc;
const KIT_GON = Object.fromEntries(Object.entries(KIT).map(([k, v]) => [k, { name: v.name, ...(v.kieu ? { kieu: v.kieu.map(({ ma, ten }) => ({ ma, ten })) } : {}) }]));

// Dịp bán hàng 2 năm tới, cùng nguồn và cùng khoảng với bot.
const OCC = ['occasions', 'occasions-them'].flatMap(f => JSON.parse(fs.readFileSync(path.join(root, 'data/' + f + '.json'), 'utf8'))).filter(o => o.starts_ms < Date.now() + 730 * 86400e3).sort((a, b) => a.starts_ms - b.starts_ms).map(o => [o.theme, o.kind, o.label, o.starts_ms / 1000, o.ends_ms / 1000]);
const MA_OCC = '\nconst OCC = ' + JSON.stringify(OCC) + '.map(([theme, kind, label, s, e]) => ({ theme, kind, label, starts_ms: s * 1000, ends_ms: e * 1000 }));\n';

// Các giá trị trong node Cấu hình của bot mà cổng cần. scripts/n8n-push-dashboard.js thay bằng giá trị đang chạy của bot khi đẩy. Phần lưu trên web (bảng content_config) đè lên ở node "Cấu hình".
export const KHOA_CFG = ['maxPhotos', 'kenh', 'nguongGhiTien', 'linkTrongBai', 'postSlots'];
const goc = studio('00-cau-hinh'), CFG = new Function(goc.slice(goc.indexOf('const CFG'), goc.indexOf('\n};') + 3) + ' return CFG;')();
const cauHinh = khoa => '// Bản chép từ node "Cấu hình" của bot. Đổi ở bot, rồi chạy lại scripts/n8n-push-dashboard.js.\nreturn [{ json: ' + JSON.stringify(Object.fromEntries(khoa.map(k => [k, CFG[k]]))) + ' }];';
const gopWeb = studio('cai-dat') + "// Phần đã lưu trên web thắng node Cấu hình của bot, đúng như bot làm.\nreturn [{ json: gopCaiDat($('Cấu hình của bot').first().json, $('Cài đặt: đọc').all().map(i => i.json)) }];";

const uid = name => crypto.createHash('md5').update('cd:' + name).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5');
const N = (name, type, typeVersion, x, parameters, extra = {}) => ({ id: uid(name), name, type: 'n8n-nodes-base.' + type, typeVersion, position: [240 * x, 0], parameters, ...extra });
const nodes = [
  // Credential Header Auth "Opalina Dashboard (đọc)" do chủ shop tạo; script đẩy gắn vào theo tên. Không có credential thì cổng từ chối mọi yêu cầu.
  N('Cổng đọc', 'webhook', 2.1, 0, { httpMethod: 'POST', path: 'opalina-dashboard-doc', authentication: 'headerAuth', responseMode: 'lastNode', responseData: 'firstEntryJson', options: {} }, { webhookId: uid('webhook') }),
  N('Cấu hình của bot', 'code', 2, 1, { jsCode: cauHinh(KHOA_CFG) }),
  N('Cài đặt: đọc', 'dataTable', 1, 2, { operation: 'get', dataTableId: { __rl: true, mode: 'id', value: '__BANG_CONTENT_CONFIG__', cachedResultName: 'content_config' }, matchType: 'allConditions', filters: { conditions: [] }, returnAll: true }, { alwaysOutputData: true, onError: 'continueRegularOutput' }),
  N('Cấu hình', 'code', 2, 3, { jsCode: gopWeb }),
  N('Bài: đọc hết', 'dataTable', 1, 4, { operation: 'get', dataTableId: { __rl: true, mode: 'id', value: 'QM4qP8onotrKcV9j', cachedResultName: 'content_posts' }, matchType: 'allConditions', filters: { conditions: [] }, returnAll: true }, { alwaysOutputData: true }),
  // Ảnh, clip gửi lên chưa thành bài: chỉ đọc khi mở một bài website (để gom vào bảng chọn), các lượt khác lọc ra danh sách trống.
  N('Tư liệu: đọc', 'dataTable', 1, 5, { operation: 'get', dataTableId: { __rl: true, mode: 'id', value: '3aln5lmWCPnI10E3', cachedResultName: 'content_inbox' }, matchType: 'allConditions', filters: { conditions: [{ keyName: 'created_ms', condition: 'gt', keyValue: "={{ ($('Cổng đọc').first().json.body || {}).viec === 'bai' && /W$/.test(String($('Cổng đọc').first().json.body.id || '')) ? 0 : 9000000000000 }}" }] }, returnAll: true }, { alwaysOutputData: true, executeOnce: true, onError: 'continueRegularOutput' }),
  N('Dựng kết quả', 'code', 2, 6, { jsCode: ['uu-dai', 'bai', 'dai-gia', 'kieu', 'bia', 'inbox', 'tu-lieu', 'tu-lieu-web', 'the-su-kien'].map(studio).join('\n') + MA_OCC + 'const THEME_KIT = ' + JSON.stringify(KIT_GON) + ';\n// ==== hết phần build.mjs chèn ====\n' + fs.readFileSync(path.join(here, 'code/doc.js'), 'utf8') }),
];
const connections = Object.fromEntries(nodes.slice(0, -1).map((n, i) => [n.name, { main: [[{ node: nodes[i + 1].name, type: 'main', index: 0 }]] }]));
// Không lưu lượt chạy nào: dữ liệu vào của webhook có cả header chứa khóa.
const settings = { executionOrder: 'v1', timezone: 'Asia/Ho_Chi_Minh', saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveManualExecutions: false, saveExecutionProgress: false, callerPolicy: 'workflowsFromSameOwner' };
fs.writeFileSync(path.join(here, 'workflow.json'), JSON.stringify({ name: 'Opalina: Content Dashboard (đọc)', nodes, connections, settings, pinData: {} }, null, 1) + '\n');
console.log('OK', nodes.length, 'node → n8n/content-dashboard/workflow.json');

// ===== Cổng lệnh =====
const LENH = JSON.parse(fs.readFileSync(path.join(root, 'data/lenh-web.json'), 'utf8')); delete LENH._doc;
const BOT = 'DCM19IahKqTTl0sT', maLenh = f => 'const LENH = ' + JSON.stringify(LENH) + ';\n// ==== hết phần build.mjs chèn (data/lenh-web.json) ====\n' + fs.readFileSync(path.join(here, 'code', f), 'utf8');
const bang = (id, ten) => ({ __rl: true, mode: 'id', value: id, cachedResultName: ten }), COT_LENH = ['ma_lenh:string', 'draft_id:string', 'act:string', 'arg:string', 'ten:string', 'email:string', 'trang_thai:string', 'ket_qua:string', 'bai_moi:string', 'created_ms:number', 'updated_ms:number'];
const docTheoBai = (name, x, id, ten) => N(name, 'dataTable', 1, x, { operation: 'get', dataTableId: bang(id, ten), matchType: 'allConditions', filters: { conditions: [{ keyName: 'draft_id', keyValue: "={{ $('Đọc yêu cầu').first().json.id }}" }] }, returnAll: true }, { alwaysOutputData: true, executeOnce: true });
const ghi = (name, x, operation, dk, cot, COT = COT_LENH, B = ['__BANG_CONTENT_LENH__', 'content_lenh']) => N(name, 'dataTable', 1, x, { operation, dataTableId: bang(...B), matchType: 'allConditions', filters: { conditions: dk }, columns: { mappingMode: 'defineBelow', value: cot, matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false,
  schema: COT.map(s => { const [id, type] = s.split(':'); return { id, displayName: id, required: false, defaultMatch: false, display: true, type, readOnly: false, removed: !(id in cot) }; }) }, options: {} });
const chep = cot => Object.fromEntries(cot.map(s => s.split(':')[0]).map(c => [c, `={{ $json.${c} }}`]));
const neu = (name, x, dk) => N(name, 'if', 2.2, x, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: uid(name + 'c'), leftValue: dk, rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} });
const GOI = [['ma', 'string'], ['act', 'string'], ['id', 'string'], ['arg', 'string'], ['chu', 'string'], ['rev', 'number'], ['chat', 'string']]; // đúng những gì bot cần, không kèm khóa hay email
const goiBot = x => N('Gọi bot', 'executeWorkflow', 1.3, x, { source: 'database', workflowId: { __rl: true, mode: 'id', value: BOT }, workflowInputs: { mappingMode: 'defineBelow', value: Object.fromEntries(GOI.map(([k]) => [k, `={{ $json.${k} }}`])), matchingColumns: [], attemptToConvertTypes: false, convertFieldsToString: false,
    schema: GOI.map(([id, type]) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type, removed: false })) }, mode: 'each', options: { waitForSubWorkflow: false } }, { onError: 'continueErrorOutput' });
const khongGoi = (x, tu) => ghi('Lệnh: ghi không gọi được', x, 'update', [{ keyName: 'ma_lenh', condition: 'eq', keyValue: `={{ $('${tu}').first().json.ma_lenh }}` }], { trang_thai: 'loi', ket_qua: 'Không gọi được workflow của bot nên chưa làm gì. Kiểm tra workflow Content Studio có đang bật không.', updated_ms: '={{ Date.now() }}' });
const cong = [
  N('Cổng lệnh', 'webhook', 2.1, 0, { httpMethod: 'POST', path: 'opalina-dashboard-lenh', authentication: 'headerAuth', responseMode: 'lastNode', responseData: 'firstEntryJson', options: {} }, { webhookId: uid('webhook-lenh') }),
  N('Đọc yêu cầu', 'code', 2, 1, { jsCode: maLenh('lenh-doc.js') }),
  docTheoBai('Lệnh: đọc', 2, '__BANG_CONTENT_LENH__', 'content_lenh'),
  docTheoBai('Bài: đọc', 3, 'QM4qP8onotrKcV9j', 'content_posts'),
  N('Xét lệnh', 'code', 2, 4, { jsCode: maLenh('lenh.js') }),
  neu('Cho chạy?', 5, '={{ $json._chay }}'),
  ghi('Lệnh: ghi sổ', 6, 'insert', [], chep(COT_LENH)),
  N('Lệnh: gói cho bot', 'code', 2, 7, { jsCode: "return [{ json: $('Xét lệnh').first().json.lenh }];" }),
  // Không chờ: viết lại hay vẽ bìa mất vài phút. Kết quả do bot tự ghi vào content_lenh.
  // Phải là 'each': ở 'once', nhánh lỗi của n8n làm rỗng chính mảng vừa đưa cho bot nên bot chạy mà không có lệnh nào.
  goiBot(8),
  khongGoi(9, 'Xét lệnh'),
  N('Trả lời', 'code', 2, 10, { jsCode: "const x = $('Xét lệnh').first().json;\nreturn [{ json: !x._chay ? x.tra : $('Lệnh: ghi không gọi được').isExecuted ? { ok: false, luc: Date.now(), loi: 'bot_tat' } : { ok: true, luc: Date.now(), ma: x.ma_lenh } }];" }),
];
const day = (noi, tu, den, ra = 0) => { const m = (noi[tu] ??= { main: [] }).main; while (m.length <= ra) m.push([]); m[ra].push({ node: den, type: 'main', index: 0 }); }, chuoi = (noi, ds) => ds.reduce((a, b) => (day(noi, a, b), b)), noi = {};
chuoi(noi, ['Cổng lệnh', 'Đọc yêu cầu', 'Lệnh: đọc', 'Bài: đọc', 'Xét lệnh', 'Cho chạy?', 'Lệnh: ghi sổ', 'Lệnh: gói cho bot', 'Gọi bot', 'Trả lời']);
const nhanhLoi = noi => { day(noi, 'Cho chạy?', 'Trả lời', 1); day(noi, 'Gọi bot', 'Lệnh: ghi không gọi được', 1); day(noi, 'Lệnh: ghi không gọi được', 'Trả lời'); };
nhanhLoi(noi);
fs.writeFileSync(path.join(here, 'workflow-lenh.json'), JSON.stringify({ name: 'Opalina: Content Dashboard (ra lệnh)', nodes: cong, connections: noi, settings, pinData: {} }, null, 1) + '\n');
console.log('OK', cong.length, 'node → n8n/content-dashboard/workflow-lenh.json');

// ===== Cổng soạn bài =====
const SOAN = JSON.parse(fs.readFileSync(path.join(root, 'data/soan-web.json'), 'utf8')); delete SOAN._doc;
const INBOX = ['3aln5lmWCPnI10E3', 'content_inbox'], COT_INBOX = ['chat_id:string', 'msg_id:string', 'kind:string', 'r2_key:string', 'mime:string', 'bytes:number', 'text:string', 'media_group:string', 'used_by:string', 'created_ms:number', 'ma_file:string'];
const maSoan = (f, them = '') => 'const SOAN = ' + JSON.stringify(SOAN) + ';\nconst DIP = ' + JSON.stringify(['light', 'auto', ...Object.keys(KIT).filter(k => k !== 'light')]) + ';\n' + them + '// ==== hết phần build.mjs chèn (data/soan-web.json, data/theme-kit.json) ====\n' + fs.readFileSync(path.join(here, 'code', f), 'utf8');
const docBang = (name, x, B, dk) => N(name, 'dataTable', 1, x, { operation: 'get', dataTableId: bang(...B), matchType: 'allConditions', filters: { conditions: dk }, returnAll: true }, { alwaysOutputData: true, executeOnce: true });
const soan = [
  N('Cổng soạn', 'webhook', 2.1, 0, { httpMethod: 'POST', path: 'opalina-dashboard-soan', authentication: 'headerAuth', responseMode: 'lastNode', responseData: 'firstEntryJson', options: {} }, { webhookId: uid('webhook-soan') }),
  N('Đọc yêu cầu', 'code', 2, 1, { jsCode: maSoan('soan-doc.js') }),
  docBang('Tư liệu: đọc', 2, INBOX, []),
  docBang('Lệnh: đọc', 3, ['__BANG_CONTENT_LENH__', 'content_lenh'], [{ keyName: 'created_ms', condition: 'gt', keyValue: '={{ Date.now() - 2 * 86400e3 }}' }]),
  N('Xét', 'code', 2, 4, { jsCode: maSoan('soan.js', studio('inbox')) }), // cách gom bộ và luật "đủ mô tả" lấy đúng từ bot
  neu('Cho chạy?', 5, '={{ $json._chay }}'),
  neu('Có dòng mới?', 6, '={{ $json._dong.length > 0 }}'),
  N('Dòng: tách', 'code', 2, 7, { jsCode: 'return $input.first().json._dong.map(json => ({ json }));' }),
  ghi('Tư liệu: thêm', 8, 'insert', [], chep(COT_INBOX), COT_INBOX, INBOX),
  N('Lệnh: dựng', 'code', 2, 9, { jsCode: fs.readFileSync(path.join(here, 'code/soan-lenh.js'), 'utf8') }),
  ghi('Lệnh: ghi sổ', 10, 'insert', [], chep(COT_LENH)),
  N('Lệnh: gói cho bot', 'code', 2, 11, { jsCode: "return [{ json: $('Lệnh: dựng').first().json.lenh }];" }),
  goiBot(12),
  khongGoi(13, 'Lệnh: dựng'),
  N('Trả lời', 'code', 2, 14, { jsCode: "const x = $('Xét').first().json;\nreturn [{ json: !x._chay ? x.tra : $('Lệnh: ghi không gọi được').isExecuted ? { ok: false, luc: Date.now(), loi: 'bot_tat' } : { ok: true, luc: Date.now(), ma: $('Lệnh: dựng').first().json.ma_lenh, bo: $('Lệnh: dựng').first().json.lenh.id } }];" }),
];
const noiSoan = {}; chuoi(noiSoan, ['Cổng soạn', 'Đọc yêu cầu', 'Tư liệu: đọc', 'Lệnh: đọc', 'Xét', 'Cho chạy?', 'Có dòng mới?', 'Dòng: tách', 'Tư liệu: thêm', 'Lệnh: dựng', 'Lệnh: ghi sổ', 'Lệnh: gói cho bot', 'Gọi bot', 'Trả lời']);
nhanhLoi(noiSoan); day(noiSoan, 'Có dòng mới?', 'Lệnh: dựng', 1);
fs.writeFileSync(path.join(here, 'workflow-soan.json'), JSON.stringify({ name: 'Opalina: Content Dashboard (soạn bài)', nodes: soan, connections: noiSoan, settings, pinData: {} }, null, 1) + '\n');
console.log('OK', soan.length, 'node → n8n/content-dashboard/workflow-soan.json');

// ===== Cổng quản lý: Cài đặt và Dọn dẹp =====
export const KHOA_QL = [...new Set([...KHOA_CFG, 'modelViet', 'occasionLeadDays', 'giuNgay'])];
const CONFIG = ['__BANG_CONTENT_CONFIG__', 'content_config'], COT_CONFIG = ['khoa:string', 'gia_tri:string', 'ten:string', 'updated_ms:number'];
const BUCKET = 'opalina-media', chenDon = ['uu-dai', 'bai', 'dai-gia', 'kieu', 'bia', 'don'].map(studio).join('\n') + '\nconst THEME_KIT = ' + JSON.stringify(KIT_GON) + ';\n// ==== hết phần build.mjs chèn ====\n';
const POSTS = ['QM4qP8onotrKcV9j', 'content_posts'], XOAY = ['__BANG_CONTENT_XOAY__', 'content_xoay'], COT_XOAY = ['ma:string', 'chat_id:string', 'ten:string', 'trang_thai:string', 'gio:string', 'theme:string', 'keo:string', 'bai:string', 'tiep:string', 'nhat_ky:string', 'nguoi:string', 'tu_ms:number', 'den_ms:number', 'luot_cuoi:number', 'cho_ms:number', 'created_ms:number', 'updated_ms:number', 'de_xuat:string'];
const cotGhi = Object.fromEntries(COT_XOAY.map(c => c.split(':')[0]).map(c => [c, `={{ $json.ghi.${c} }}`]));
const quanLy = [
  N('Cổng quản lý', 'webhook', 2.1, 0, { httpMethod: 'POST', path: 'opalina-dashboard-quan-ly', authentication: 'headerAuth', responseMode: 'lastNode', responseData: 'firstEntryJson', options: {} }, { webhookId: uid('webhook-quan-ly') }),
  N('Cấu hình của bot', 'code', 2, 1, { jsCode: cauHinh(KHOA_QL) }),
  docBang('Cài đặt: đọc', 2, CONFIG, []), // ở đây đọc lỗi thì báo lỗi hẳn, không hiện nhầm mặc định thành cài đặt đang dùng
  N('Cấu hình', 'code', 2, 3, { jsCode: gopWeb }),
  N('Xét', 'code', 2, 4, { jsCode: studio('cai-dat') + fs.readFileSync(path.join(here, 'code/quan-ly.js'), 'utf8') }),
  // Lịch đăng lại: cùng bảng, cùng xoay.js với bot. Không gọi bot, không đăng bài: chỉ ghi lịch, bộ hẹn giờ của bot tự lấy bài theo lịch.
  neu('Đăng lại?', 4.5, '={{ $json._xoay }}'),
  docBang('Xoay: đọc lịch', 5.5, XOAY, []),
  docBang('Xoay: đọc bài', 6.5, POSTS, []),
  N('Xoay: xét', 'code', 2, 7.5, { jsCode: ['uu-dai', 'bai', 'gio', 'the-su-kien', 'xoay'].map(studio).join('\n') + MA_OCC + '// ==== hết phần build.mjs chèn ====\n' + fs.readFileSync(path.join(here, 'code/quan-ly-xoay.js'), 'utf8') }),
  neu('Xoay: đổi thẻ?', 8, '={{ !!$json._the }}'),
  // Thẻ sự kiện nằm trong meta_json. Không đụng updated_ms: với bài đã đăng, đó là giờ bài lên Page.
  { ...ghi('Thẻ: lưu', 9, 'update', [{ keyName: 'draft_id', condition: 'eq', keyValue: '={{ $json._the.draft_id }}' }, { keyName: 'updated_ms', condition: 'eq', keyValue: '={{ $json._the.rev }}' }], { meta_json: '={{ $json._the.meta_json }}' }, ['meta_json:string'], POSTS), alwaysOutputData: true },
  N('Thẻ: trả lời', 'code', 2, 10, { jsCode: "return [{ json: $input.first().json.draft_id ? $('Xoay: xét').first().json.tra : { ok: false, luc: Date.now(), loi: 'ban_moi' } }];" }),
  neu('Xoay: cần lưu?', 8.5, '={{ $json._luu }}'),
  neu('Xoay: lịch mới?', 9.5, '={{ $json._moi }}'),
  ghi('Xoay: thêm lịch', 10.5, 'upsert', [{ keyName: 'ma', condition: 'eq', keyValue: '={{ $json.ghi.ma }}' }], cotGhi, COT_XOAY, XOAY), // bấm hai lần vẫn một lịch
  { ...ghi('Xoay: lưu lịch', 10.5, 'update', [{ keyName: 'ma', condition: 'eq', keyValue: '={{ $json.ghi.ma }}' }, { keyName: 'updated_ms', condition: 'eq', keyValue: '={{ $json.rev }}' }], cotGhi, COT_XOAY, XOAY), alwaysOutputData: true },
  N('Xoay: bài cần gỡ', 'code', 2, 11.5, { jsCode: "const x = $('Xoay: xét').first().json; return $input.first().json.ma && x.go.length ? x.go.map(draft_id => ({ json: { draft_id } })) : [{ json: { draft_id: '-' } }];" }),
  { ...ghi('Xoay: gỡ bài hẹn', 12.5, 'update', [{ keyName: 'draft_id', condition: 'eq', keyValue: '={{ $json.draft_id }}' }, { keyName: 'status', condition: 'eq', keyValue: 'scheduled' }], { status: 'cancelled', updated_ms: '={{ Date.now() }}' }, ['status:string', 'updated_ms:number'], POSTS), alwaysOutputData: true },
  N('Xoay: trả lời', 'code', 2, 13.5, { jsCode: "const x = $('Xoay: xét').first().json, hut = $('Xoay: lưu lịch').isExecuted && !$('Xoay: lưu lịch').first().json.ma;\nreturn [{ json: hut ? { ok: false, luc: Date.now(), loi: 'lich_moi' } : x.tra }];" }),
  neu('Rà kho?', 5, '={{ $json._kho }}'),
  docBang('Dọn: đọc bài', 6, ['QM4qP8onotrKcV9j', 'content_posts'], []),
  docBang('Dọn: đọc tư liệu', 7, INBOX, []),
  N('Dọn: các thư mục', 'code', 2, 8, { jsCode: studio('97-don-thu-muc') }),
  N('Dọn: từng thư mục', 'splitInBatches', 3, 9, { batchSize: 1, options: {} }), // từng thư mục một lượt riêng, như /don của bot
  N('Dọn: đọc file R2', 's3', 1, 10, { operation: 'getAll', bucketName: BUCKET, returnAll: true, options: { folderKey: '={{ $json.thu_muc }}' } }, { credentials: { s3: { id: 'oT7wtrygM578Xfhn', name: 'R2 sp.opalina@gmail.com' } }, onError: 'continueRegularOutput', alwaysOutputData: true }),
  N('Dọn: danh sách', 'code', 2, 11, { jsCode: chenDon + fs.readFileSync(path.join(here, 'code/quan-ly-kho.js'), 'utf8') }),
  neu('Có gì để lưu?', 6, '={{ $json._ghi }}'),
  N('Cài đặt: tách dòng', 'code', 2, 7, { jsCode: 'return $input.first().json.dong.map(json => ({ json }));' }),
  ghi('Cài đặt: lưu', 8, 'upsert', [{ keyName: 'khoa', condition: 'eq', keyValue: '={{ $json.khoa }}' }], chep(COT_CONFIG), COT_CONFIG, CONFIG),
  N('Trả lời', 'code', 2, 9, { jsCode: "return [{ json: $('Xét').first().json.tra }];" }),
];
for (const n of quanLy) if (['Có gì để lưu?', 'Cài đặt: tách dòng', 'Cài đặt: lưu', 'Trả lời'].includes(n.name)) n.position[1] = 240; else if (/^Xoay: /.test(n.name)) n.position[1] = -240; else if (/^Thẻ: /.test(n.name)) n.position[1] = -480;
const noiQL = {}; chuoi(noiQL, ['Cổng quản lý', 'Cấu hình của bot', 'Cài đặt: đọc', 'Cấu hình', 'Xét', 'Đăng lại?']); day(noiQL, 'Đăng lại?', 'Rà kho?', 1); chuoi(noiQL, ['Rà kho?', 'Dọn: đọc bài', 'Dọn: đọc tư liệu', 'Dọn: các thư mục', 'Dọn: từng thư mục', 'Dọn: danh sách']);
day(noiQL, 'Dọn: từng thư mục', 'Dọn: đọc file R2', 1); day(noiQL, 'Dọn: đọc file R2', 'Dọn: từng thư mục');
day(noiQL, 'Rà kho?', 'Có gì để lưu?', 1); chuoi(noiQL, ['Có gì để lưu?', 'Cài đặt: tách dòng', 'Cài đặt: lưu', 'Trả lời']); day(noiQL, 'Có gì để lưu?', 'Trả lời', 1);
chuoi(noiQL, ['Đăng lại?', 'Xoay: đọc lịch', 'Xoay: đọc bài', 'Xoay: xét', 'Xoay: đổi thẻ?', 'Thẻ: lưu', 'Thẻ: trả lời']); day(noiQL, 'Xoay: đổi thẻ?', 'Xoay: cần lưu?', 1); chuoi(noiQL, ['Xoay: cần lưu?', 'Xoay: lịch mới?', 'Xoay: thêm lịch', 'Xoay: trả lời']);
day(noiQL, 'Xoay: cần lưu?', 'Xoay: trả lời', 1); day(noiQL, 'Xoay: lịch mới?', 'Xoay: lưu lịch', 1); chuoi(noiQL, ['Xoay: lưu lịch', 'Xoay: bài cần gỡ', 'Xoay: gỡ bài hẹn', 'Xoay: trả lời']);
fs.writeFileSync(path.join(here, 'workflow-quan-ly.json'), JSON.stringify({ name: 'Opalina: Content Dashboard (cài đặt, dọn dẹp)', nodes: quanLy, connections: noiQL, settings, pinData: {} }, null, 1) + '\n');
console.log('OK', quanLy.length, 'node → n8n/content-dashboard/workflow-quan-ly.json');
