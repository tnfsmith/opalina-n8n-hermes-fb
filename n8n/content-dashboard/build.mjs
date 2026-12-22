// Dựng workflow n8n "Opalina: Content Dashboard (đọc)" cho content.opalina.vn. Chỉ có thao tác đọc bảng content_posts.
//   node n8n/content-dashboard/build.mjs → ghi n8n/content-dashboard/workflow.json
// Dùng lại code của bot (../content-studio/code) để giá, chữ, bìa trên web luôn khớp bot. Đổi các tệp đó thì build lại cả hai workflow.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../..'), studio = f => fs.readFileSync(path.join(root, 'n8n/content-studio/code', f + '.js'), 'utf8');
const KIT = JSON.parse(fs.readFileSync(path.join(root, 'data/theme-kit.json'), 'utf8')); delete KIT._doc;
const KIT_GON = Object.fromEntries(Object.entries(KIT).map(([k, v]) => [k, { name: v.name, ...(v.kieu ? { kieu: v.kieu.map(({ ma, ten }) => ({ ma, ten })) } : {}) }]));

// Năm giá trị cấu hình cần để dựng chữ và bìa. scripts/n8n-push-dashboard.js thay bằng giá trị đang chạy của bot khi đẩy.
export const KHOA_CFG = ['maxPhotos', 'kenh', 'nguongGhiTien', 'linkTrongBai', 'postSlots'];
const goc = studio('00-cau-hinh'), CFG = new Function(goc.slice(goc.indexOf('const CFG'), goc.indexOf('\n};') + 3) + ' return CFG;')();
const cauHinh = '// Bản chép từ node "Cấu hình" của bot. Đổi ở bot, rồi chạy lại scripts/n8n-push-dashboard.js.\nreturn [{ json: ' + JSON.stringify(Object.fromEntries(KHOA_CFG.map(k => [k, CFG[k]]))) + ' }];';

const uid = name => crypto.createHash('md5').update('cd:' + name).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5');
const N = (name, type, typeVersion, x, parameters, extra = {}) => ({ id: uid(name), name, type: 'n8n-nodes-base.' + type, typeVersion, position: [240 * x, 0], parameters, ...extra });
const nodes = [
  // Credential Header Auth "Opalina Dashboard (đọc)" do chủ shop tạo; script đẩy gắn vào theo tên. Không có credential thì cổng từ chối mọi yêu cầu.
  N('Cổng đọc', 'webhook', 2.1, 0, { httpMethod: 'POST', path: 'opalina-dashboard-doc', authentication: 'headerAuth', responseMode: 'lastNode', responseData: 'firstEntryJson', options: {} }, { webhookId: uid('webhook') }),
  N('Cấu hình', 'code', 2, 1, { jsCode: cauHinh }),
  N('Bài: đọc hết', 'dataTable', 1, 2, { operation: 'get', dataTableId: { __rl: true, mode: 'id', value: 'QM4qP8onotrKcV9j', cachedResultName: 'content_posts' }, matchType: 'allConditions', filters: { conditions: [] }, returnAll: true }, { alwaysOutputData: true }),
  N('Dựng kết quả', 'code', 2, 3, { jsCode: ['uu-dai', 'bai', 'kieu', 'bia'].map(studio).join('\n') + '\nconst THEME_KIT = ' + JSON.stringify(KIT_GON) + ';\n// ==== hết phần build.mjs chèn ====\n' + fs.readFileSync(path.join(here, 'code/doc.js'), 'utf8') }),
];
const connections = Object.fromEntries(nodes.slice(0, -1).map((n, i) => [n.name, { main: [[{ node: nodes[i + 1].name, type: 'main', index: 0 }]] }]));
// Không lưu lượt chạy nào: dữ liệu vào của webhook có cả header chứa khóa.
const settings = { executionOrder: 'v1', timezone: 'Asia/Ho_Chi_Minh', saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveManualExecutions: false, saveExecutionProgress: false, callerPolicy: 'workflowsFromSameOwner' };
fs.writeFileSync(path.join(here, 'workflow.json'), JSON.stringify({ name: 'Opalina: Content Dashboard (đọc)', nodes, connections, settings, pinData: {} }, null, 1) + '\n');
console.log('OK', nodes.length, 'node → n8n/content-dashboard/workflow.json');
