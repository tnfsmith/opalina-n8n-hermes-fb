// Tab Bài opalina.vn (màn Bài website): sản phẩm trên opalina.vn chưa đăng lên Page, và lấy ảnh một sản phẩm về thành bộ để soạn. Cùng workflow với lệnh /chuafb của bot (n8n/san-pham-web), đi qua cổng quản lý.
// Worker không gọi Facebook, không tải ảnh. Lấy cùng một sản phẩm hai lần vẫn ra một bộ. Không đường nào ở đây đăng bài.
import { Loi, can, cungTrang, json, laJson, than } from "./chung.js";
import { dungBang } from "./lenh.js";
import { goi } from "./n8n.js";
const MOI_PHUT = 30, TAT = ["viec_la", "sp_tat"], cong = (env, body, cho) => goi(env, String(env.N8N_QUAN_LY_URL || String(env.N8N_READ_URL || "").replace(/doc$/, "quan-ly")), JSON.stringify(body), cho);
const LOI_LAY = ["dang_ban", "khong_anh", "khong_co", "chat_la", "tai_anh", "web_loi"];

// quet: luu = kết quả lần quét gần nhất (n8n giữ, không hỏi Facebook hay opalina.vn) · moi = hỏi phần mới · het = đọc lại từ đầu, khoảng nửa phút.
// Cổng hoặc workflow đang tắt thì mo = false và trang ẩn tab này.
export async function xemSanPham(env, quet = "") {
  let v; try { v = await cong(env, { viec: "sp-ds", quet: ["luu", "moi", "het"].includes(quet) ? quet : "" }, 90000); } catch (e) { if (e instanceof Loi && e.message === "n8n_off") return json({ mo: false }); throw e; }
  if (TAT.includes(v.loi)) return json({ mo: false });
  return json({ mo: true, luc: v.luc || Date.now(), loi: String(v.loi || ""), sp: Array.isArray(v.sp) ? v.sp : [], quet: String(v.quet || ""), quetLuc: Number(v.quetLuc) || 0, hetLuc: Number(v.hetLuc) || 0 });
}
// Trả bo = số bộ ảnh trong bot. cu = bộ này đã lấy từ trước.
export async function laySanPham(request, env, ai, email) {
  cungTrang(request); laJson(request); const { ma, sp, chat } = await than(request, 500);
  can(typeof ma === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(ma) && Number.isSafeInteger(sp) && sp > 0 && sp < 1e10 && typeof chat === "string" && /^-?\d{1,20}$/.test(chat), "lenh_la");
  await dungBang(env); const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  can(await q("SELECT count(*) AS n FROM lenh WHERE ten=? AND luc>unixepoch()-60", ai.ten).first("n") < MOI_PHUT, "qua_nhieu", 429);
  const ghi = await q("INSERT OR IGNORE INTO lenh(ma,ten,email,act,arg,bai) VALUES(?,?,?,'san-pham',?,'-')", ma, ai.ten, email, String(sp)).run(); can(ghi.meta.changes, "dang_ban", 409);
  const ket = s => q("UPDATE lenh SET ket=? WHERE ma=?", String(s).slice(0, 200), ma).run();
  let v; try { v = await cong(env, { viec: "sp-lay", sp, chat }, 90000); } catch (e) { await ket(e instanceof Loi ? e.message : "loi"); throw e; }
  await ket(v.ok ? "xong" : v.loi || "loi");
  can(!TAT.includes(v.loi), "sp_tat", 502); can(!LOI_LAY.includes(v.loi), "sp_" + v.loi, 409); can(v.loi !== "lenh_la", "lenh_la"); can(v.ok && /^\d{1,15}$/.test(v.bo || ""), "n8n_down", 502);
  return json({ ok: true, bo: v.bo, ten: String(v.ten || ""), anh: Number(v.anh) || 0, thieu: Number(v.thieu) || 0, cu: Boolean(v.cu) });
}
