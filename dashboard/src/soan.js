// Soạn bài mới từ web. Ảnh, clip đi thẳng từ trang này lên kho R2; bộ tư liệu, mô tả, giá, dịp giao cho cổng soạn bài trên n8n, bot soạn bằng đúng đường của Telegram.
// Chống trùng: tên tệp là dấu vân tay nội dung nên tải lại không sinh tệp thứ hai; tệp bot đã có thì dùng lại; mỗi lần bấm có một mã, D1 và cổng chỉ cho mã đó chạy một lần.
import DS from "../../data/soan-web.json";
import { Loi, can, json, than } from "./chung.js";
import { dungBang } from "./lenh.js";
import { goi } from "./n8n.js";
import { ghiDuoc, xemTep, ghiTep } from "./r2.js";
const { _doc, lenh: LENH, ...HAN } = DS, MA_FILE = /^[0-9a-f]{32}$/, MOI_PHUT = 30;
const KHOA = /^inbox\/\d{4}\/\d\d\/[A-Za-z0-9_-]{1,80}\.([a-z0-9]{3,4})$/;
// Lý do cổng từ chối → mã HTTP. Câu chữ nằm ở public/app.js (LOI).
const TU_CHOI = { bo_dong: 409, dang_ban: 409, thieu_mo_ta: 422, chon_cach: 422, nhieu_tep: 422, tep_la: 400, chat_la: 400, lenh_la: 400, bot_tat: 502 };
const cong = (env, body) => goi(env, String(env.N8N_SOAN_URL || String(env.N8N_READ_URL || "").replace(/doc$/, "soan")), JSON.stringify(body));
const cungTrang = request => can(request.headers.get("sec-fetch-site") === "same-origin", "unauthorized", 403);
const laJson = request => can((request.headers.get("content-type") || "").startsWith("application/json"), "invalid_body", 415);

// Màn Soạn bài mới: cổng tắt thì mo = false và trang ẩn màn này; chưa có khóa ghi thì vẫn soạn được bộ gửi từ Telegram.
export async function dsBo(env) {
  let v; try { v = await cong(env, { viec: "hoi" }); } catch (e) { if (e instanceof Loi && e.message === "n8n_off") return json({ mo: false }); throw e; }
  can(v.ok, "n8n_down", 502);
  return json({ mo: true, tai: ghiDuoc(env), han: HAN, luc: v.luc, bo: v.bo, chats: v.chats, lenh: v.lenh });
}
// Tệp nào đã có trên kho thì khỏi tải. Hỏi bảng của bot, rồi nhìn tận kho xem tệp còn đó không.
export async function coSan(request, env) {
  cungTrang(request); laJson(request);
  const b = await than(request), ds = [...new Set(Array.isArray(b.ma_file) ? b.ma_file : [])]; can(ds.length && ds.length <= HAN.anh + HAN.clip && ds.every(m => typeof m === "string" && MA_FILE.test(m)), "lenh_la");
  const v = await cong(env, { viec: "tim", ma_file: ds }); can(v.ok, "n8n_down", 502);
  const co = {}; await Promise.all(Object.entries(v.co).filter(([, k]) => KHOA.test(k)).map(async ([m, k]) => { if (await xemTep(env, k)) co[m] = k; }));
  return json({ co });
}
const thangVN = () => { const d = new Date(Date.now() + 7 * 3600e3); return d.getUTCFullYear() + "/" + String(d.getUTCMonth() + 1).padStart(2, "0"); };
// Nhận một tệp. Kho tự so nội dung với dấu vân tay: đứt giữa chừng hay sai một byte thì kho từ chối, không có tệp hỏng nằm lại.
export async function nhanTep(request, env, ten) {
  cungTrang(request); can(ghiDuoc(env), "chua_co_khoa_ghi", 503);
  const m = /^([0-9a-f]{32})\.([a-z0-9]{3,4})$/.exec(ten), L = m && Object.hasOwn(HAN.loai, m[2]) ? HAN.loai[m[2]] : null; can(L, "tep_la");
  const n = Number(request.headers.get("content-length")); can(Number.isSafeInteger(n) && n > 0 && request.body, "tep_la", 411); can(n <= L.toi_da, "tep_lon", 413);
  const key = `inbox/${thangVN()}/w${m[1]}.${m[2]}`;
  await ghiTep(env, key, request.body, { bytes: n, mime: L.mime, md5: m[1] });
  return json({ key });
}
export async function soan(request, env, ai, email) {
  cungTrang(request); laJson(request);
  const b = await than(request, 12000), chu = v => typeof v === "string" ? v.trim() : "", L = Object.hasOwn(LENH, String(b.act)) ? LENH[b.act] : null, arg = b.arg ?? "", tep = b.tep ?? [];
  can(L && typeof arg === "string" && (L.arg ? new RegExp(L.arg).test(arg) : arg === "") && Array.isArray(tep) && tep.length <= HAN.anh + HAN.clip && tep.every(k => typeof k === "string" && KHOA.test(k)), "lenh_la");
  can(typeof b.ma === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(b.ma) && /^-?\d{1,20}$/.test(chu(b.chat)) && Boolean(chu(b.bo)) !== Boolean(tep.length), "lenh_la");
  can(chu(b.mo_ta).length <= HAN.mo_ta && chu(b.gia).length <= HAN.gia, "lenh_la");
  // Không tin lời trình duyệt: tệp phải đang nằm trên kho, cỡ và dấu vân tay lấy từ kho.
  const ds = await Promise.all([...new Set(tep)].map(async key => { const t = await xemTep(env, key); can(t, "tep_mat", 409); return { key, ...t }; }));
  await dungBang(env);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
  const ghi = await q("INSERT OR IGNORE INTO lenh(ma,ten,email,act,arg,bai) VALUES(?,?,?,?,?,?)", b.ma, ai.ten, email, b.act, arg, chu(b.bo) || "moi").run();
  if (!ghi.meta.changes) return json({ ok: true, trung: true, ma: b.ma });
  // Lệnh chưa tới nơi thì nhả mã ra, để bấm lại đúng mã đó: cổng nhận ra bộ đã ghi và chạy tiếp thay vì ghi thêm bộ nữa.
  const nha = () => q("DELETE FROM lenh WHERE ma=?", b.ma).run();
  let v; try { v = await cong(env, { viec: "soan", ma: b.ma, act: b.act, arg, chat: chu(b.chat), bo: chu(b.bo), tep: ds, mo_ta: chu(b.mo_ta), gia: chu(b.gia), dip: chu(b.dip), ten: ai.ten, email }); }
  catch (e) { await nha(); throw e; }
  if (!v.ok) { await nha(); throw Object.hasOwn(TU_CHOI, String(v.loi)) ? new Loi(TU_CHOI[v.loi], v.loi) : new Loi(502, "n8n_down"); }
  await q("UPDATE lenh SET ket='nhan', bai=? WHERE ma=?", String(v.bo || v.lenh?.bo || "moi"), b.ma).run();
  return json({ ok: true, ma: b.ma, bo: v.bo || v.lenh?.bo || "" });
}
