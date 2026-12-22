// Hỏi workflow chỉ đọc trên n8n. Worker không giữ bản sao lâu dài: bản trong bộ nhớ chỉ sống vài giây để nhiều thẻ mở cùng lúc không dồn vào n8n.
import { Loi } from "./chung.js";
const SONG = 8000, giu = new Map();

export async function hoi(env, viec) {
  const k = JSON.stringify(viec), c = giu.get(k);
  if (c && Date.now() - c.luc < SONG) return c.hen;
  const hen = goi(env, k); giu.set(k, { luc: Date.now(), hen });
  if (giu.size > 60) giu.delete(giu.keys().next().value);
  hen.catch(() => { if (giu.get(k)?.hen === hen) giu.delete(k); });
  return hen;
}
async function goi(env, body) {
  const url = String(env.N8N_READ_URL || ""), khoa = env.N8N_READ_KEY;
  if (!url.startsWith("https://") || typeof khoa !== "string" || khoa.length < 32) throw new Loi(503, "n8n_not_configured");
  let r;
  try { r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-opalina-key": khoa }, body, redirect: "manual", signal: AbortSignal.timeout(20000) }); }
  catch { throw new Loi(502, "n8n_down"); }
  if (r.status === 401 || r.status === 403) throw new Loi(502, "n8n_key");
  if (r.status === 404) throw new Loi(502, "n8n_off");
  if (!r.ok) throw new Loi(502, "n8n_down");
  let v; try { v = await r.json(); } catch { throw new Loi(502, "n8n_down"); }
  if (v?.loi === "khong_thay") throw new Loi(404, "khong_thay");
  if (v?.ok !== true) throw new Loi(502, "n8n_down");
  return v;
}
