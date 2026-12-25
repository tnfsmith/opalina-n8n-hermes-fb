// Bài website trên dashboard với bot giả chạy đúng mã trong workflow.json: lưu từng phần, lưu nhiều phần, lỗi giữa chừng, sửa phân loại, Nên xem lại, soạn lại, màn điện thoại.
// Chép tệp này thành dashboard/test/xem-web.mjs rồi chạy `node test/xem-web.mjs` trong dashboard/ (sau `npm run build`), sau đó `NODE_PATH=$(npm root -g) node scripts/may-thu/kb-web.cjs`. Xong thì xóa bản chép.
import fs from "node:fs"; import http from "node:http"; import { mo, the } from "./may.js"; import { bai, baiWeb } from "./mau.js";
const w = JSON.parse(fs.readFileSync(new URL("../../n8n/content-studio/workflow.json", import.meta.url))), ma = Object.fromEntries(w.nodes.map(n => [n.name, n.parameters.jsCode]));
const items = a => ({ all: () => a.map(json => ({ json })), first: () => ({ json: a[0] }) });
const goi = (n, d, i = []) => new Function("$", "$input", ma[n])(k => ({ isExecuted: k in d, ...items(d[k] || []) }), items(i)).map(x => x.json)[0];
const p = (k, o = {}) => ({ key: "inbox/2026/12/" + k + ".jpg", kind: "photo", mime: "image/jpeg", ...o }), cfg = { maxPhotos: 10, allowedUserIds: ["111"], webReady: true, site: "https://opalina.vn", kenh: [] };
const OC = "Mặt dây kiểu vỏ ốc bạc S925 xi bạch kim, ngọc trai biển 8 li\nmặt dây 1tr6 30% + dây 550k 30%", MM = [p("g1", { edits: { v3_pair: "edited/2026/12/t1.jpg" } }), p("g2"), p("g3")];
function soan(old, brief, ai) {
  const nen = { "Cấu hình": [cfg], "TG: đọc nút": [{ chat_id: "111", act: "w", draft_id: "DOC1W", arg: "", brief }], "Web: tìm bài FB": [{ goc: "DOC1" }], "Web: đọc bài FB": [{ draft_id: "DOC1", chat_id: "111", status: "posted", notes: "", media_json: JSON.stringify(MM), meta_json: "{}" }], "Web: đọc bài web": [old], "Web: sản phẩm hiện có": [{ id: 9, name: "Lắc", slug: "l", sku: "OPL-BR-SIL-1", description: "" }], "Web: đọc mọi bài": [], "Web: đọc tư liệu": [] };
  const cb = goi("Web: chuẩn bị", nen); if (cb._route !== "go") return cb;
  const tra = x => ({ choices: [{ message: { content: JSON.stringify(x) } }] }), sl = goi("Web: soát lời", { ...nen, "Web: chuẩn bị": [cb] }, [tra(ai)]);
  return goi("Web: kiểm bài", { ...nen, "Web: chuẩn bị": [cb], "Web: gắn ảnh": [{ small: 1280 }], "Web: soát lời": [sl], ...(sl._sua ? { "Hermes: sửa câu sai dáng": [tra({})] } : {}) }, [{}]);
}
const a = soan({}, OC, { kieu: "Vỏ Ốc", canh_bao: "dáng giống vỏ sò dạng quạt hơn vỏ ốc", kieu_dung: "Vỏ Sò" }), dong = (id, tt, r, o = {}) => ({ ...baiWeb(id, tt, {}), notes: r.notes, product_json: r.product_json, meta_json: r.meta_json, media_json: JSON.stringify([p("g1"), p("g2")]), ...o });
const rows = [bai("DOC1", "posted", { notes: OC, media_json: JSON.stringify(MM), meta: { goc: "DOC1" } }), dong("DOC1", "web_review", a), bai("DP1", "posted", { notes: OC, media_json: JSON.stringify(MM), meta: { goc: "DP1" } }), dong("DP1", "web_posted", a, { product_ids: "99", permalink: "https://opalina.vn/x", meta_json: a.meta_json.replaceAll("DOC1", "DP1") })];
const CAT = [{ id: 21, name: "Lắc Tay", count: 1 }, { id: 23, name: "Ngọc Trai", count: 4 }, { id: 37, name: "Dây Chuyền &amp; Mặt Dây", count: 16 }];
const m = await mo({ rows, anh: k => { const f = "/tmp/may-thu/mau/" + k.split("/").pop(); return fs.existsSync(f) ? fs.readFileSync(f) : null; } }), cookie = await m.vao();
let hong = "";
setInterval(() => { for (const l of m.tt.soLenh.filter(x => x.trang_thai === "cho" && Date.now() - x.created_ms > 900)) {
  const b = m.tt.botNhan.find(x => JSON.stringify(x).includes(l.ma_lenh)), row = m.tt.rows.find(r => r.draft_id === l.draft_id), n = { "Cấu hình": [{ ...cfg, dash: { ma: l.ma_lenh, rev: row.updated_ms } }], "TG: đọc nút": [{ chat_id: "111", act: l.act, draft_id: l.draft_id, arg: l.arg, brief: b?.chu ?? b?.brief ?? "" }] };
  let r = { loi: "", reply: "?" }; if (hong === l.act) r = { loi: "Thử lỗi " + l.act };
  else if (l.act === "wm") r = goi("Tệp: xử lý", { ...n, "Tệp: đọc bài": m.tt.rows }, []);
  else if (["wc", "wk"].includes(l.act)) r = goi("Danh mục: xử lý", { ...n, "Danh mục: đọc bài": [row], "Danh mục: trên opalina.vn": CAT, "Danh mục: của sản phẩm": [{ id: 99, categories: [CAT[1]] }] });
  else if (l.act === "w") { const s = soan(row, n["TG: đọc nút"][0].brief, { kieu_dung: "" }); r = { ghi: s, loi: "", reply: "Đã soạn xong bài website, đọc lại rồi đăng.\n" + s._bao }; }
  else r = { loi: "", reply: "Đã nhận " + l.act };
  if (r.ghi) Object.assign(row, Object.fromEntries(Object.entries(r.ghi).filter(([k]) => ["product_json", "meta_json", "media_json", "notes", "status"].includes(k))), { updated_ms: Date.now() });
  Object.assign(l, { trang_thai: r.loi ? "loi" : "xong", ket_qua: r.loi || r.reply, updated_ms: Date.now() });
} }, 200);
http.createServer(async (q, r) => { try { const bs = []; for await (const c of q) bs.push(c); const v = await m.mf.dispatchFetch("https://content.opalina.vn" + q.url, { method: q.method, redirect: "manual", body: bs.length ? Buffer.concat(bs) : undefined, headers: { ...q.headers, host: "content.opalina.vn", "cf-access-jwt-assertion": the(), cookie, "sec-fetch-site": "same-origin", ...(q.method !== "GET" ? { origin: "https://content.opalina.vn" } : {}) } }); const h = {}; v.headers.forEach((x, k) => { if (!["content-encoding", "content-length", "transfer-encoding"].includes(k)) h[k] = x; }); r.writeHead(v.status, h); r.end(Buffer.from(await v.arrayBuffer())); } catch (e) { r.writeHead(500); r.end(String(e)); } }).listen(8099, "127.0.0.1", () => console.log("san sang"));
http.createServer((q, r) => { if (q.url.startsWith("/hong/")) hong = q.url.slice(6); r.end(JSON.stringify({ so: m.tt.soLenh.map(l => [l.act, l.arg, l.trang_thai, l.ket_qua]), bot: m.tt.botNhan, row: m.tt.rows.find(x => x.draft_id === "DOC1W") })); }).listen(8098, "127.0.0.1");
