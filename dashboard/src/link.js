// Màn Gắn link: bài và clip trên Page chưa trỏ đúng sản phẩm opalina.vn. Cùng workflow với lệnh /link của bot (n8n/dong-bo-link), đi qua cổng quản lý.
// Worker không gọi Facebook và không giữ token: chỉ soát yêu cầu, ghi sổ rồi chuyển đi. Sửa cùng một bài hai lần cho kết quả như một lần.
import { Loi, can, cungTrang, json, laJson, than } from "./chung.js";
import { dungBang } from "./lenh.js";
import { goi } from "./n8n.js";
const MOI_PHUT = 30, TAT = ["viec_la", "link_tat"], cong = (env, body, cho) => goi(env, String(env.N8N_QUAN_LY_URL || String(env.N8N_READ_URL || "").replace(/doc$/, "quan-ly")), JSON.stringify(body), cho);

// Cổng hoặc workflow Đồng bộ link đang tắt thì mo = false và trang ẩn màn này.
export async function xemLink(env) {
  let v; try { v = await cong(env, { viec: "link-ds" }, 45000); } catch (e) { if (e instanceof Loi && e.message === "n8n_off") return json({ mo: false }); throw e; }
  if (TAT.includes(v.loi)) return json({ mo: false });
  if (!v.ok) return json({ mo: true, luc: v.luc || Date.now(), loi: String(v.loi || "Không đọc được bài trên Page."), bai: [], sp: [] });
  return json({ mo: true, luc: v.luc, loi: String(v.loi || ""), bai: v.bai || [], sp: v.sp || [] });
}
// Trả viec: xong (đã sửa, đã đọc lại thấy link mới), du (đã đúng từ trước), cho (Facebook nhận nhưng chưa hiện), mat (bài không còn trên Page), loi, bo.
export async function ganLink(request, env, ai, email) {
  cungTrang(request); laJson(request); const { ma, bai, sp } = await than(request, 500);
  can(typeof ma === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(ma) && typeof bai === "string" && /^\d{6,25}(_\d{6,25})?$/.test(bai) && Number.isSafeInteger(sp) && sp > 0 && sp < 1e10, "lenh_la");
  await dungBang(env); const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
  const ghi = await q("INSERT OR IGNORE INTO lenh(ma,ten,email,act,arg,bai) VALUES(?,?,?,'link',?,?)", ma, ai.ten, email, String(sp), bai).run(); can(ghi.meta.changes, "dang_ban", 409);
  const ket = s => q("UPDATE lenh SET ket=? WHERE ma=?", String(s).slice(0, 200), ma).run();
  let v; try { v = await cong(env, { viec: "link-gan", bai, sp }, 60000); } catch (e) { await ket(e instanceof Loi ? e.message : "loi"); throw e; }
  await ket(v.ok ? v.viec : v.loi || "loi");
  can(!TAT.includes(v.loi), "link_tat", 502); can(v.loi !== "lenh_la", "lenh_la"); can(v.ok && typeof v.viec === "string", "n8n_down", 502);
  return json({ ok: true, viec: v.viec, loi: String(v.loi || ""), ten: String(v.ten || ""), url: String(v.url || ""), fb: String(v.fb || "") });
}
