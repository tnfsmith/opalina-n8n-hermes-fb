// Màn Cài đặt, màn Dọn dẹp và màn Đăng lại. Worker không tự hiểu luật nào: cài đặt do cổng quản lý trên n8n soát bằng đúng tệp cai-dat.js của bot, rác do raKho của bot phân loại.
// Không có đường xóa nào ở đây: Dọn dẹp chỉ báo cáo.
import { Loi, can, cungTrang, json, laJson, than } from "./chung.js";
import { dungBang } from "./lenh.js";
import { goi } from "./n8n.js";
const MOI_PHUT = 30, cong = (env, body, cho) => goi(env, String(env.N8N_QUAN_LY_URL || String(env.N8N_READ_URL || "").replace(/doc$/, "quan-ly")), JSON.stringify(body), cho);

// Cổng tắt thì mo = false và trang ẩn cả hai màn.
export async function xemCai(env) {
  try { const v = await cong(env, { viec: "xem" }); can(v.ok, "n8n_down", 502); return json({ mo: true, ...v }); }
  catch (e) { if (e instanceof Loi && e.message === "n8n_off") return json({ mo: false }); throw e; }
}
// Rà kho đọc từng thư mục trên R2 nên lâu hơn các lượt khác.
export async function raKho(env) { const v = await cong(env, { viec: "kho" }, 55000); can(v.ok, "n8n_down", 502); return json(v); }

// Kiểm tra ngay một nguồn bên ngoài, hoặc gọi thử một model của 9router. Workflow đồng bộ ghi kết quả vào content_config, rồi trang đọc lại qua cổng quản lý.
// Không đổi cài đặt nào: chọn model vẫn phải bấm Lưu.
export async function dongBo(request, env, ai, email) {
  cungTrang(request); laJson(request); const { nguon, model } = await than(request, 500), thu = model !== undefined;
  can(thu ? nguon === undefined && typeof model === "string" && /^\w[\w.:/-]{1,79}$/.test(model) : ["dip", "model", "hermes", "web"].includes(nguon), "lenh_la");
  await dungBang(env); const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
  await q("INSERT INTO lenh(ma,ten,email,act,arg,bai,ket) VALUES(?,?,?,'dong-bo',?,'-','nhan')", "dong-bo-" + crypto.randomUUID(), ai.ten, email, thu ? model : nguon).run();
  const url = String(env.N8N_DONG_BO_URL || String(env.N8N_READ_URL || "").replace(/doc$/, "dong-bo")); let v;
  try { v = await goi(env, url, JSON.stringify(thu ? { viec: "thu", model } : { viec: "nguon", nguon }), 90000); } catch (e) { if (e instanceof Loi && e.message === "n8n_off") throw new Loi(502, "dong_bo_tat"); throw e; }
  can(v.ok, v.loi === "lenh_la" ? "lenh_la" : "n8n_down", v.loi === "lenh_la" ? 400 : 502);
  return json({ loiNguon: String(v.loi || ""), cai: await (await xemCai(env)).json() });
}

// Hai người lưu cùng lúc: mỗi mốc sửa (rev) chỉ một lượt lưu được đi, D1 giữ chỗ bằng khóa chính. Lượt kia được báo mở bản mới thay vì ghi đè.
export async function luuCai(request, env, ai, email) {
  cungTrang(request); laJson(request);
  const b = await than(request, 12000), doi = b.doi, khoa = doi && typeof doi === "object" && !Array.isArray(doi) ? Object.keys(doi) : [];
  can(khoa.length > 0 && khoa.length <= 10 && khoa.every(k => /^[a-zA-Z]{1,30}$/.test(k)) && Number.isSafeInteger(b.rev) && b.rev >= 0, "lenh_la");
  await dungBang(env);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a), ma = "cai-dat-" + b.rev;
  can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
  const cho = await q("INSERT INTO lenh(ma,ten,email,act,arg,bai) VALUES(?,?,?,'cai-dat',?,'-') ON CONFLICT(ma) DO UPDATE SET ten=excluded.ten, email=excluded.email, arg=excluded.arg, luc=unixepoch(), ket='' WHERE lenh.luc<unixepoch()-120", ma, ai.ten, email, JSON.stringify(doi)).run();
  can(cho.meta.changes, "cai_dat_moi", 409);
  const nha = () => q("DELETE FROM lenh WHERE ma=?", ma).run();
  let v; try { v = await cong(env, { viec: "luu", rev: b.rev, doi, ten: ai.ten }); } catch (e) { await nha(); throw e; }
  if (!v.ok) {
    await nha();
    if (v.loi === "cai_dat_sai") return json({ loi: "cai_dat_sai", khoa: String(v.khoa || ""), chu: String(v.chu || "") }, 422);
    throw v.loi === "cai_dat_moi" ? new Loi(409, "cai_dat_moi") : v.loi === "lenh_la" ? new Loi(400, "lenh_la") : new Loi(502, "n8n_down");
  }
  await q("UPDATE lenh SET ket='nhan' WHERE ma=?", ma).run();
  return json({ mo: true, ...v });
}

// ===== Đăng lại: lịch xoay vòng bài đã đăng (bảng content_xoay). Luật chọn bài nằm ở cổng trên n8n, cùng bản xoay.js với bot. =====
// Cổng tắt, hoặc bản cổng cũ chưa biết lịch đăng lại, thì mo = false và trang ẩn màn này.
export async function xemXoay(env) {
  let v; try { v = await cong(env, { viec: "xoay" }, 30000); } catch (e) { if (e instanceof Loi && e.message === "n8n_off") return json({ mo: false }); throw e; }
  if (v.loi === "viec_la" || v.loi === "lenh_la") return json({ mo: false }); can(v.ok, "n8n_down", 502); return json({ mo: true, ...v });
}
const laMaBai = v => typeof v === "string" && /^D[A-Za-z0-9]{2,40}$/.test(v);
const TU_CHOI_XOAY = { lich_moi: 409, ban_moi: 409, khong_thay: 404, lenh_la: 400 };
// lam = thu: tính thử, không ghi gì. Các việc còn lại: mỗi bản của một lịch (ma + rev) chỉ một lượt lưu được đi, D1 giữ chỗ bằng khóa chính.
// Thẻ sự kiện của một bài (Christmas2026, 2-2-2027…). the = "" là để bot tự tính, "khong" là không thuộc sự kiện nào. Không đụng chữ, ảnh hay lịch của bài.
async function datThe(env, ai, email, { id, rev, the }) {
  can(laMaBai(id) && Number.isSafeInteger(rev) && rev > 0 && typeof the === "string" && the.length <= 24, "lenh_la"); await dungBang(env); const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
  const v = await cong(env, { viec: "xoay-the", id, rev, the }, 30000); if (!v.ok) throw TU_CHOI_XOAY[v.loi] ? new Loi(TU_CHOI_XOAY[v.loi], v.loi) : new Loi(502, "n8n_down");
  await q("INSERT INTO lenh(ma,ten,email,act,arg,bai,ket) VALUES(?,?,?,'the',?,'-','nhan')", "the-" + crypto.randomUUID(), ai.ten, email, JSON.stringify({ id, the })).run();
  return json({ ok: true, the: v.the });
}
export async function luuXoay(request, env, ai, email) {
  cungTrang(request); laJson(request);
  const { lam, ma = "", rev = 0, lich, bai, id, the, chat, tu, theme, che } = await than(request, 8000);
  if (lam === "the") return datThe(env, ai, email, { id, rev, the });
  can(["thu", "bat", "nhap", "doi", "dung", "chay", "huy", "them", "khong", "chuyen", "thoi"].includes(lam) && Number.isSafeInteger(rev) && rev >= 0 && (/^X[a-z0-9]{6,12}$/.test(ma) || lam === "thu" && ma === ""), "lenh_la");
  can(["thu", "bat", "nhap", "doi"].includes(lam) ? lich && typeof lich === "object" && !Array.isArray(lich) : lich === undefined, "lenh_la");
  can(["them", "khong", "chuyen"].includes(lam) ? Array.isArray(bai) && bai.length > 0 && bai.length <= 40 && bai.every(laMaBai) : bai === undefined, "lenh_la"); // bài mới của dịp: thêm vào lịch, hoặc thôi; hoặc các bài cũ cần chuyển sang dịp mới
  // chuyen: viết lại các bài của chiến dịch cũ (tu) thành bài mới cho dịp theme. che = nhap: chỉ viết bản nháp; chay: viết xong thì bật lịch luôn.
  const them = lam === "chuyen" ? { chat, tu, theme, che } : {};
  can(lam === "chuyen" ? rev === 0 && typeof chat === "string" && /^-?\d{1,20}$/.test(chat) && typeof tu === "string" && /^[A-Za-z0-9-]{2,24}$/.test(tu) && typeof theme === "string" && /^[a-z0-9_]{2,40}$/.test(theme) && ["nhap", "chay"].includes(che) : chat === undefined && tu === undefined && theme === undefined && che === undefined, "lenh_la");
  await dungBang(env);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a), khoa = "xoay-" + ma + "-" + rev, thu = lam === "thu"; let v;
  if (!thu) {
    can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
    const cho = await q("INSERT INTO lenh(ma,ten,email,act,arg,bai) VALUES(?,?,?,'xoay',?,'-') ON CONFLICT(ma) DO UPDATE SET ten=excluded.ten, email=excluded.email, arg=excluded.arg, luc=unixepoch(), ket='' WHERE lenh.luc<unixepoch()-120", khoa, ai.ten, email, JSON.stringify({ lam, ma, lich, bai, ...them })).run();
    can(cho.meta.changes, "lich_moi", 409);
  }
  const nha = () => thu ? null : q("DELETE FROM lenh WHERE ma=?", khoa).run();
  try { v = await cong(env, thu ? { viec: "xoay-thu", ma, lich } : { viec: "xoay-luu", lam, ma, rev, lich, bai, ...them, ten: ai.ten }, 30000); } catch (e) { await nha(); throw e; }
  if (!v.ok) { await nha(); if (v.loi === "lich_sai") return json({ loi: "lich_sai", chu: String(v.chu || "") }, 422); throw TU_CHOI_XOAY[v.loi] ? new Loi(TU_CHOI_XOAY[v.loi], v.loi) : new Loi(502, "n8n_down"); }
  if (!thu) await q("UPDATE lenh SET ket='nhan' WHERE ma=?", khoa).run();
  return json({ mo: true, ...v });
}
