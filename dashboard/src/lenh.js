// Lệnh sửa bài, hẹn giờ, đăng bài. Worker không tự làm gì với bài: chỉ soát, ghi sổ rồi chuyển cho cổng lệnh trên n8n; bot làm bằng đúng các nút của Telegram.
// Ba lớp chống trùng: mỗi lần bấm có một mã, D1 chỉ cho mã đó đi một lần; cổng so mốc sửa của bản đang xem; bot giành bài trước khi đăng.
import DS from "../../data/lenh-web.json";
import { Loi, can, json, than } from "./chung.js";
import { goi } from "./n8n.js";
const { _doc, ...LENH } = DS, MA_BAI = /^D[A-Za-z0-9]{2,40}$/, MOI_PHUT = 30;
// Lý do cổng từ chối → mã HTTP. Câu chữ nằm ở public/app.js (LOI).
const TU_CHOI = { ban_moi: 409, dang_ban: 409, dang_dang: 409, khong_thay: 404, lenh_la: 400, bot_tat: 502 };
// Khóa tay phần website: đặt biến TAT_DANG_WEB = 1 trên Cloudflare thì trang ẩn các nút bài website và Worker từ chối lệnh đó, phần Facebook vẫn chạy.
const tatWeb = env => String(env.TAT_DANG_WEB ?? "") === "1";
const san = new WeakSet();
export async function dungBang(env) {
  if (san.has(env.DB)) return;
  await env.DB.batch(["CREATE TABLE IF NOT EXISTS lenh (ma TEXT PRIMARY KEY, ten TEXT NOT NULL, email TEXT NOT NULL, act TEXT NOT NULL, arg TEXT NOT NULL, bai TEXT NOT NULL, luc INTEGER NOT NULL DEFAULT (unixepoch()), ket TEXT NOT NULL DEFAULT '')", "CREATE INDEX IF NOT EXISTS lenh_ten ON lenh(ten, luc)"].map(s => env.DB.prepare(s)));
  san.add(env.DB);
}
const cong = (env, body) => goi(env, String(env.N8N_LENH_URL || String(env.N8N_READ_URL || "").replace(/doc$/, "lenh")), JSON.stringify(body));

// Cổng chưa bật thì trang ẩn nút và về lại chỉ xem.
export async function congMo(env) {
  try { const v = await cong(env, { viec: "hoi" }); return json({ bat: v.ok === true, web: v.ok === true && v.web === true && !tatWeb(env) }); }
  catch (e) { if (e instanceof Loi && e.message === "n8n_off") return json({ bat: false, web: false }); throw e; }
}
export async function tinhTrang(env, id) {
  can(MA_BAI.test(id), "khong_thay", 404);
  const v = await cong(env, { viec: "hoi", id }); can(v.ok, "n8n_down", 502);
  return json({ luc: v.luc, bai: v.bai, lenh: v.lenh });
}
export async function raLenh(request, env, ai, email) {
  can(request.headers.get("sec-fetch-site") === "same-origin", "unauthorized", 403);
  can((request.headers.get("content-type") || "").startsWith("application/json"), "invalid_body", 415);
  const b = await than(request, 12000), L = Object.hasOwn(LENH, String(b.act)) ? LENH[b.act] : null, arg = b.arg ?? "", chu = b.chu ?? "";
  can(L && typeof arg === "string" && typeof chu === "string" && (L.arg ? new RegExp(L.arg).test(arg) : arg === "") && chu.trim().length <= (L.chu || 0), "lenh_la");
  can(typeof b.id === "string" && MA_BAI.test(b.id), "khong_thay", 404);
  can(typeof b.ma === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(b.ma) && Number.isSafeInteger(b.rev) && b.rev > 0, "lenh_la");
  can(!(L.bai && tatWeb(env)), "web_tat", 409);
  await dungBang(env);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
  const ghi = await q("INSERT OR IGNORE INTO lenh(ma,ten,email,act,arg,bai) VALUES(?,?,?,?,?,?)", b.ma, ai.ten, email, b.act, arg, b.id).run();
  if (!ghi.meta.changes) return json({ ok: true, trung: true, ma: b.ma });
  const ket = s => q("UPDATE lenh SET ket=? WHERE ma=?", s, b.ma).run();
  let v; try { v = await cong(env, { viec: "lenh", ma: b.ma, act: b.act, id: b.id, arg, chu: chu.trim(), rev: b.rev, ten: ai.ten, email }); }
  catch (e) { await ket(e instanceof Loi ? e.message : "loi"); throw e; }
  await ket(v.ok ? "nhan" : String(v.loi || "loi"));
  if (!v.ok) throw Object.hasOwn(TU_CHOI, String(v.loi)) ? new Loi(TU_CHOI[v.loi], v.loi) : new Loi(502, "n8n_down");
  return json({ ok: true, ma: b.ma });
}
