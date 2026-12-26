// Dữ liệu mẫu và cách chạy node "Dựng kết quả" của workflow đọc, không cần n8n.
import fs from "node:fs";
import { chay as chaySanPham } from "../../scripts/gia-san-pham.mjs";
const wf = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow.json", import.meta.url)));
const code = t => wf.nodes.find(n => n.name === t).parameters.jsCode;
export const cfg = new Function(code("Cấu hình của bot"))()[0].json;
// Node "Cấu hình" gộp bảng content_config lên cấu hình chép từ bot.
export const gopCfg = rows => new Function("$", code("Cấu hình"))(k => ({ first: () => ({ json: cfg }), all: () => (k === "Cài đặt: đọc" ? rows : []).map(json => ({ json })) }))[0].json;
export function chayDoc(body, rows, cauHinh = cfg, tuLieu = [], caiDat = []) {
  const ctx = { "Cổng đọc": [{ body }], "Cấu hình": [cauHinh], "Bài: đọc hết": rows.length ? rows : [{}], "Tư liệu: đọc": tuLieu.length ? tuLieu : [{}], "Cài đặt: đọc": caiDat.length ? caiDat : [{}] }, lay = ds => ({ first: () => ({ json: ds[0] }), all: () => ds.map(json => ({ json })) }), $ = k => ({ ...lay(ctx[k] || []), isExecuted: k in ctx });
  return new Function("$", "$input", code("Dựng kết quả"))($, lay(ctx["Tư liệu: đọc"]))[0].json;
}
// Cổng lệnh: chạy đúng mã của hai node Đọc yêu cầu và Xét lệnh, bảng content_lenh giả trong tt.soLenh, lệnh tới bot nằm ở tt.botNhan.
const wfLenh = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow-lenh.json", import.meta.url))), codeLenh = t => wfLenh.nodes.find(n => n.name === t).parameters.jsCode;
export function chayLenh(body, tt) {
  const q = new Function("$input", codeLenh("Đọc yêu cầu"))({ first: () => ({ json: { body } }) })[0].json, tra = { "Đọc yêu cầu": [q], "Lệnh: đọc": tt.soLenh.length ? tt.soLenh : [{}], "Bài: đọc": tt.rows.length ? tt.rows : [{}] };
  const r = new Function("$", codeLenh("Xét lệnh"))(k => ({ first: () => ({ json: tra[k][0] }), all: () => tra[k].map(json => ({ json })) }))[0].json;
  if (!r._chay) return r.tra;
  const { lenh, _chay, ...dong } = r; tt.soLenh.push(dong); tt.botNhan.push(lenh); return { ok: true, luc: Date.now(), ma: dong.ma_lenh };
}
// Cổng soạn bài: chạy đúng mã các node Đọc yêu cầu, Xét, Lệnh: dựng; bảng content_inbox giả nằm ở tt.tuLieu.
const wfSoan = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow-soan.json", import.meta.url))), codeSoan = t => wfSoan.nodes.find(n => n.name === t).parameters.jsCode;
export function chaySoan(body, tt) {
  const q = new Function("$input", codeSoan("Đọc yêu cầu"))({ first: () => ({ json: { body } }) })[0].json, ra = { "Đọc yêu cầu": [q], "Tư liệu: đọc": tt.tuLieu.length ? tt.tuLieu : [{}], "Lệnh: đọc": tt.soLenh.length ? tt.soLenh : [{}] };
  const $ = k => ({ isExecuted: k in ra, first: () => ({ json: ra[k][0] }), all: () => ra[k].map(json => ({ json })) }), x = new Function("$", codeSoan("Xét"))($)[0].json;
  if (!x._chay) return x.tra; ra["Xét"] = [x];
  if (x._dong.length) { let id = Math.max(0, ...tt.tuLieu.map(r => r.id)); ra["Tư liệu: thêm"] = x._dong.map(d => ({ id: ++id, ...d })); tt.tuLieu.push(...ra["Tư liệu: thêm"]); }
  if (tt.dutSauGhi) { tt.dutSauGhi = false; throw new Error("đứt"); }
  const { lenh, ...dong } = new Function("$", codeSoan("Lệnh: dựng"))($)[0].json; tt.soLenh.push(dong); tt.botNhan.push(lenh); return { ok: true, luc: Date.now(), ma: dong.ma_lenh, bo: lenh.id };
}
// Cổng quản lý: chạy đúng mã node Xét và Dọn: danh sách; bảng content_config giả nằm ở tt.caiDat, tệp trên R2 ở tt.tepR2.
const wfQL = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow-quan-ly.json", import.meta.url))), codeQL = t => wfQL.nodes.find(n => n.name === t).parameters.jsCode;
export const cfgQL = new Function(codeQL("Cấu hình của bot"))()[0].json;
export async function chayQuanLy(body, tt) {
  const ra = { "Cổng quản lý": [{ body }], "Cấu hình của bot": [cfgQL], "Cài đặt: đọc": tt.caiDat.length ? tt.caiDat : [{}], "Dọn: đọc bài": tt.rows.length ? tt.rows : [{}], "Dọn: đọc tư liệu": tt.tuLieu.length ? tt.tuLieu : [{}] };
  const $ = k => ({ isExecuted: k in ra, first: () => ({ json: ra[k][0] }), all: () => ra[k].map(json => ({ json })) }); ra["Cấu hình"] = [new Function("$", codeQL("Cấu hình"))($)[0].json];
  const x = new Function("$", codeQL("Xét"))($)[0].json;
  if (x._link) { const j = tt.linkTat ? {} : chayLink(x._link, tt); return new Function("$input", codeQL("Link: trả lời"))({ first: () => ({ json: j }) })[0].json; }
  if (x._sp) { const j = tt.spTat ? {} : await chaySanPham(x._sp, { rows: tt.rows, inbox: tt.tuLieu, kho: tt.khoSp ??= [], quet: tt.quet ??= [], hoi: tt.hoi ??= [], clip: tt.clip, feed: tt.feed, fbLoi: tt.fbLoi, ...(tt.spGia ? { sp: tt.spGia } : {}), taiLoi: tt.taiLoi }); return new Function("$input", codeQL("Sản phẩm: trả lời"))({ first: () => ({ json: j || {} }) })[0].json; }
  // tt.nay: giờ giả của cổng, để thử theo dịp cố định.
  if (x._xoay) { // như chuỗi node "Xoay: …": thêm mới, hoặc sửa có điều kiện theo mốc, rồi gỡ bài đã hẹn của lịch vừa dừng
    ra["Xoay: đọc lịch"] = tt.lich.length ? tt.lich : [{}]; ra["Xoay: đọc bài"] = tt.rows.length ? tt.rows : [{}]; const nay = tt.nay, Gio = nay ? class extends Date { constructor(...a) { a.length ? super(...a) : super(nay); } static now() { return nay; } } : Date, k = new Function("$", "Date", codeQL("Xoay: xét"))($, Gio)[0].json; if (k._the) { const r = tt.rows.find(r => r.draft_id === k._the.draft_id && r.updated_ms === k._the.rev); if (!r) return { ok: false, luc: Date.now(), loi: "ban_moi" }; r.meta_json = k._the.meta_json; return k.tra; } if (!k._luu) return k.tra;
    const i = tt.lich.findIndex(r => r.ma === k.ghi.ma && (k._moi || r.updated_ms === k.rev)); if (tt.chenXoay) { tt.chenXoay = false; return { ok: false, luc: Date.now(), loi: "lich_moi" }; } if (k._moi && i < 0) tt.lich.push({ ...k.ghi }); else if (i < 0) return { ok: false, luc: Date.now(), loi: "lich_moi" }; else tt.lich[i] = { ...tt.lich[i], ...k.ghi };
    for (const id of k.go) for (const r of tt.rows) if (r.draft_id === id && r.status === "scheduled") r.status = /^D\d{10}x/.test(id) ? "cancelled" : "review"; if (k._goi) (tt.botNhan ||= []).push(k._goi); return k.tra;
  }
  if (x._kho) return new Function("$", "$input", codeQL("Dọn: danh sách"))($, { all: () => tt.tepR2.map(json => ({ json })) })[0].json;
  if (x._ghi) for (const d of x.dong) { const i = tt.caiDat.findIndex(r => r.khoa === d.khoa); if (i < 0) tt.caiDat.push({ ...d }); else tt.caiDat[i] = { ...tt.caiDat[i], ...d }; }
  return x.tra;
}
// Workflow đồng bộ: chạy đúng mã node "Cần làm gì?" và "<nguồn>: xét". tt.nguon[<nguồn hoặc thu>] = câu trả lời giả của nguồn (như node HTTP với fullResponse).
const wfDB = JSON.parse(fs.readFileSync(new URL("../../n8n/content-dashboard/workflow-dong-bo.json", import.meta.url))), codeDB = t => wfDB.nodes.find(n => n.name === t).parameters.jsCode;
const TEN_XET = { dip: "Lịch lễ: xét", model: "Model: xét", hermes: "Hermes: xét", web: "Sản phẩm: xét", thu: "Thử model: xét" };
// Danh mục opalina.vn đúng như wp/v2/product_cat trả về (23/12/2026).
export const DM_WEB = { statusCode: 200, data: JSON.stringify([[22, "Bông Tai", "bong-tai", 12], [37, "Dây Chuyền &amp; Mặt Dây", "day-chuyen-mat-day", 16], [21, "Lắc Tay", "lac-tay", 1], [23, "Ngọc Trai", "ngoc-trai", 4], [24, "Nhẫn", "nhan", 5], [15, "Uncategorized", "uncategorized", 0]].map(([id, name, slug, count]) => ({ id, name, slug, count }))) };
export function chayDongBo(body, tt) { // body = null: chạy theo lịch mỗi giờ
  const ra = { "Cài đặt: đọc": tt.caiDat.length ? tt.caiDat : [{}], ...(body ? { "Cổng đồng bộ": [{ body }] } : {}) }, $ = k => ({ isExecuted: k in ra, first: () => ({ json: ra[k][0] }), all: () => ra[k].map(json => ({ json })) });
  const viec = new Function("$", codeDB("Cần làm gì?"))($).map(i => i.json); let cuoi = { ok: false, loi: "lenh_la" };
  for (const v of viec) {
    if (!TEN_XET[v.nguon]) continue; ra["Cần làm gì?"] = [v]; if (v.nguon === "web") ra["opalina.vn: danh mục"] = [tt.nguon.dm || DM_WEB]; ra["Cài đặt: đọc"] = tt.caiDat.length ? [...tt.caiDat] : [{}];
    const d = new Function("$", "$input", codeDB(TEN_XET[v.nguon]))($, { first: () => ({ json: tt.nguon[v.nguon] }) })[0].json, { ok, loi, ...dong } = d;
    const i = tt.caiDat.findIndex(r => r.khoa === dong.khoa); if (i < 0) tt.caiDat.push(dong); else tt.caiDat[i] = dong; cuoi = { ok: true, luc: Date.now(), khoa: dong.khoa, loi };
  }
  return body ? cuoi : viec.map(v => v.nguon);
}
const H = 3600e3, N = 24 * H, nay = Date.now(), anh = (n, edits) => Array.from({ length: n }, (_, i) => ({ key: `inbox/2026/12/7-${10 + i}.jpg`, kind: "photo", mime: "image/jpeg", ...(i ? {} : { edits }) }));
export const ud = { ma: "sale", ten: "SALE", icon: "🔥", thu: 3e6, goc: 429e4, giam: 30, pct: 30, tiet_kiem: 129e4, to: "tien", den: "", luat: 2 };
export const bai = (draft_id, status, o = {}) => {
  const { meta = {}, ...r } = o;
  return { draft_id, chat_id: "111", status, theme: "tet", image_mode: "pair.maidao", product_ids: "", product_json: "[]", caption: "Chữ đã lưu của " + draft_id, media_json: JSON.stringify(anh(2, { "v3_pair.maidao_tet_ukX": "edited/2026/12/bia.jpg" })), notes: "nhẫn garnet đỏ 7 li\n3tr 30%", schedule_ms: 0, fb_post_id: "", permalink: "", error: "", created_ms: nay - 2 * N, updated_ms: nay - 5 * H,
    meta_json: JSON.stringify({ v: 1, goc: draft_id, than: "Viên garnet đỏ như hạt than hồng giữa đêm giao thừa.", the: ["#Opalina"], ud, uk: "kX", cau: "", giong: "gift", ls: [], ...meta }), ...r };
};
export const baiWeb = (goc, status, P, o = {}) => ({ draft_id: goc + "W", chat_id: "111", status, theme: "", image_mode: "web", product_ids: "", product_json: P ? JSON.stringify(P) : "", caption: P?.name || "", media_json: JSON.stringify(anh(2)), notes: "nhẫn garnet đỏ 7 li, bạc S925", schedule_ms: 0, permalink: "", error: "", created_ms: nay - N, updated_ms: nay - 2 * H, meta_json: JSON.stringify({ v: 1, goc, fb: goc }), ...o });
export const SP = { name: "Nhẫn Garnet Đỏ Thiên Nhiên 7 Li – Bạc S925", slug: "nhan-garnet-do-7-li", sku: "OPL-RG-GAR-7", danh_muc: { id: 24, link: "Nhẫn" }, regular: 429e4, sale: 3e6, stock: 2, short: "<p>Nhẫn bạc S925 đính Garnet đỏ.</p>", html: "<h3>Thông số sản phẩm</h3><p>Garnet 7 li</p><script>alert(1)</script>", seo: { title: "Nhẫn Garnet Đỏ 7 Li Bạc S925 | Opalina", desc: "Bảo hành 12 tháng.", keyword: "nhẫn garnet" }, variations: [{ ten: "Size 6", sku: "OPL-RG-GAR-7-S6", regular_price: "4290000", sale_price: "3000000" }], loi: [], nhac: ["Xem lại ảnh thứ hai."] };
export const rowsMau = [
  bai("D1", "review"), bai("D2", "scheduled", { schedule_ms: nay + 5 * H }), bai("D3", "posted", { permalink: "https://www.facebook.com/1_2" }), bai("D4", "failed", { error: "Facebook từ chối" }),
  bai("D1k00001", "saved"), bai("D5", "posted", { meta: { an: true } }), bai("D6", "cancelled"), bai("D7", "review", { chat_id: "test" }), bai("D8", "review", { chat_id: "222" }),
  baiWeb("D1", "web_review", SP), baiWeb("D3", "web_need", null),
];

// Workflow Đồng bộ link: chạy đúng mã các node, theo đúng thứ tự, với Page giả ở tt.clip (bài có cam thì Facebook từ chối sửa) và sản phẩm giả ở tt.spWeb.
const wfLink = JSON.parse(fs.readFileSync(new URL("../../n8n/dong-bo-link/workflow.json", import.meta.url))), codeLink = t => wfLink.nodes.find(n => n.name === t).parameters.jsCode;
export function chayLink(goi, tt) {
  const ra = { "Bot gọi": [goi], "Bài: đọc": tt.rows }, items = a => ({ all: () => a.map(json => ({ json })), first: () => ({ json: a[0] }) }), $ = k => ({ isExecuted: k in ra, ...items(ra[k] || []) }), chay = (t, vao = []) => (ra[t] = new Function("$", "$input", codeLink(t))($, items(vao)).map(i => i.json));
  if (!chay("Cấu hình").length) return {};
  if (ra["Cấu hình"][0].route === "loi") { // nhánh "Lời: …": đọc Page, thay khối lời, đọc lại, ghi kho
    const [b] = chay("Lời: tìm bài", tt.rows); if (!b.doc) return chay("Lời: trả lời")[0]; const t = (tt.trang ??= {}), chuPage = () => t[b.fb_id] ?? tt.rows.find(r => r.fb_post_id === b.fb_id).caption, doc = () => [{ id: b.fb_id, [b.truong]: chuPage() }];
    let [k] = chay("Lời: so với Page", doc()); if (k.viec === "sua") { ra["Lời: FB sửa"] = [tt.fbCam ? { error: { message: tt.fbCam } } : { success: true }]; if (!tt.fbCam) t[b.fb_id] = k.chu; [k] = chay("Lời: kiểm bài đã sửa", doc()); }
    const [g] = chay("Lời: ghi gì?", [k]); if (g.ghi) { const r = tt.rows.find(r => r.draft_id === g.draft_id && r.updated_ms === g.rev); Object.assign(r, { caption: g.caption, meta_json: g.meta_json, updated_ms: g.updated_ms }); } return chay("Lời: trả lời")[0];
  } const dang = tt.rows.find(r => r.fb_post_id && r.fb_post_id === goi.fb_id), v = tt.clip.find(x => x.id === goi.fb_id) || dang && { id: dang.fb_post_id, description: dang.caption }, doc = b => v ? { id: v.id, [b.truong]: v.description } : { error: { message: "(#100) Object does not exist", code: 100 } };
  if (ra["Cấu hình"][0].route !== "gan") { chay("Clip: cần xem?", tt.rows); ra["FB: clip trên Page"] = [tt.fbLoi ? { error: { message: tt.fbLoi } } : { data: tt.clip }]; chay("Clip: soạn tin", tt.spWeb); return chay("Trả lời bot")[0]; }
  chay("Tìm bài cần gắn link", tt.rows); chay("Kiểm sản phẩm", ra["Tìm bài cần gắn link"].map(b => { const p = tt.spWeb.find(x => x.id === b.product_id); return p ? { ...p, status: "publish", price: "1000000", regular_price: "" } : { code: "woocommerce_rest_product_invalid_id" }; }));
  let kq = ra["Kiểm sản phẩm"]; if (kq[0].viec !== "loi") {
    chay("Bài trên Page", [{}]); kq = chay("So link", ra["Bài trên Page"].map(doc));
    if (kq[0].viec === "sua") { ra["FB: sửa bài"] = [v.cam ? { error: { message: v.cam } } : { success: true }]; if (!v.cam) v.description = kq[0].chu; chay("Bài vừa sửa", [{}]); kq = chay("Kiểm bài đã sửa", ra["Bài vừa sửa"].map(doc)); }
  }
  for (const g of chay("Ghi gì?", kq)) { const r = tt.rows.find(r => r.draft_id === g.draft_id && r.status === g.status && r.updated_ms === g.rev); if (r) Object.assign(r, { caption: g.caption, product_ids: g.product_ids, product_json: g.product_json, meta_json: g.meta_json }); }
  return chay("Trả lời bot", [{}])[0];
}
