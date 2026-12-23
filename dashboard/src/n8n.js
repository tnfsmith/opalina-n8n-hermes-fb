// Gọi workflow trên n8n. hoi() = cổng đọc, goi() = một lượt gọi thô, cổng lệnh cũng dùng. Worker không giữ bản sao lâu dài: bản trong bộ nhớ chỉ sống vài giây để nhiều thẻ mở cùng lúc không dồn vào n8n.
import { Loi } from "./chung.js";
const SONG = 8000, giu = new Map();

// moi = true: bỏ qua bản vài giây trước, dùng ngay sau khi một lệnh vừa xong.
export async function hoi(env, viec, moi = false) {
  const k = JSON.stringify(viec), c = giu.get(k);
  if (!moi && c && Date.now() - c.luc < SONG) return c.hen;
  const hen = doc(env, k); giu.set(k, { luc: Date.now(), hen });
  if (giu.size > 60) giu.delete(giu.keys().next().value);
  hen.catch(() => { if (giu.get(k)?.hen === hen) giu.delete(k); });
  return hen;
}
async function doc(env, body) {
  const v = await goi(env, String(env.N8N_READ_URL || ""), body);
  if (v?.loi === "khong_thay") throw new Loi(404, "khong_thay");
  if (v?.ok !== true) throw new Loi(502, "n8n_down");
  return v;
}
export async function goi(env, url, body, cho = 20000) {
  const khoa = env.N8N_READ_KEY;
  if (!url.startsWith("https://") || typeof khoa !== "string" || khoa.length < 32) throw new Loi(503, "n8n_not_configured");
  let r;
  try { r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-opalina-key": khoa }, body, redirect: "manual", signal: AbortSignal.timeout(cho) }); }
  catch { throw new Loi(502, "n8n_down"); }
  if (r.status === 401 || r.status === 403) throw new Loi(502, "n8n_key");
  if (r.status === 404) throw new Loi(502, "n8n_off");
  if (!r.ok) throw new Loi(502, "n8n_down");
  try { const v = await r.json(); if (v && typeof v === "object") return v; } catch {}
  throw new Loi(502, "n8n_down");
}
