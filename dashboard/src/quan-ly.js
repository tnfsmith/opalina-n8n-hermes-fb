// Màn Cài đặt và màn Dọn dẹp. Worker không tự hiểu luật nào: cài đặt do cổng quản lý trên n8n soát bằng đúng tệp cai-dat.js của bot, rác do raKho của bot phân loại.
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
