export class Loi extends Error { constructor(status, ma) { super(ma); this.status = status; } }
export const can = (dung, ma, status = 400) => { if (!dung) throw new Loi(status, ma); };
export const json = (value, status = 200, them = {}) => new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json; charset=utf-8", ...them } });
export function giongNhau(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
// Đường ghi chỉ nhận lời gọi từ chính trang này, thân là JSON.
export const cungTrang = request => can(request.headers.get("sec-fetch-site") === "same-origin", "unauthorized", 403);
export const laJson = request => can((request.headers.get("content-type") || "").startsWith("application/json"), "invalid_body", 415);
// Đọc thân JSON nhỏ (đăng nhập). Quá cỡ hoặc hỏng thì từ chối.
export async function than(request, max = 4000) {
  can(Number(request.headers.get("content-length") || 0) <= max, "invalid_body", 413);
  const s = await request.text(); can(s.length <= max, "invalid_body", 413);
  try { const v = JSON.parse(s); if (v && typeof v === "object") return v; } catch {}
  throw new Loi(400, "invalid_body");
}
