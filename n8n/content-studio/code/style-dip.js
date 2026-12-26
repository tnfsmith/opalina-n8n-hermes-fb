// ==== style-dip.js: bật, tắt style theo dịp (lệnh /style). Cần kieu.js, dai-gia.js, THEME_KIT, OCC ====
// Dịp có thể gắn style, dịp đang chạy và sắp tới đứng trước; "light" là bài không theo dịp. Dịp chọn tay (flash, weekly…) không có trong lịch nên nằm cuối.
const dsDipStyle = now => {
  const luc = th => OCC.filter(o => o.theme === th && o.kind !== 'manual' && o.ends_ms >= now).sort((a, b) => a.starts_ms - b.starts_ms)[0], gan = o => o ? Math.max(0, Math.ceil(((o.kind === 'double' ? o.starts_ms : o.ends_ms) - now) / 864e5)) : 9e4;
  return Object.keys(THEME_KIT).filter(t => t !== 'custom').map(t => { const o = luc(t); return { theme: t, ten: t === 'light' ? 'Bài không theo dịp' : THEME_KIT[t].name, icon: t === 'light' ? '🤍' : o?.icon || '🎀', chay: !!o && o.starts_ms <= now, xep: t === 'light' ? 8e4 : o && o.starts_ms <= now ? 0 : 1 + (o ? Math.ceil((o.starts_ms - now) / 864e5) : 9e4), con: o ? gan(o) : null }; }).sort((a, b) => a.xep - b.xep);
};
const conChu = d => d.con === null ? '' : d.chay ? 'đang chạy' : 'còn ' + d.con + ' ngày';
const TEN_BO = { pair: 'Thiệp', pair_tapchi: 'Tạp chí', pair_lehoi: 'Lễ hội' };
// Bật hoặc tắt một style, một bố cục (b:<bố cục>), hoặc dùng lại tất cả ('*'). Trả { v: cài đặt mới } hoặc { loi }. Cái cuối cùng đang bật thì không tắt được.
function doiStyle(cu, theme, ma) {
  const x = { ...(cu?.[theme] || {}) }, v = { ...(cu || {}) }, bo = ma.startsWith('b:') ? ma.slice(2) : '';
  if (ma === '*') { delete x.tat; delete x.bo; }
  else if (bo) {
    if (!BO_GHEP.includes(bo)) return { loi: 'Bố cục này không còn.' };
    const dang = boDung(theme), sau = dang.includes(bo) ? dang.filter(b => b !== bo) : BO_GHEP.filter(b => b === bo || dang.includes(b));
    if (!sau.length) return { loi: 'Cần ít nhất một bố cục đang bật.' }; if (sau.length === BO_GHEP.length) delete x.bo; else x.bo = sau;
  } else {
    const tat = kieuCua(theme).map(k => k.ma); if (!tat.includes(ma)) return { loi: 'Style này không còn trong dịp.' };
    const dang = kieuDung(theme).map(k => k.ma), sau = dang.includes(ma) ? dang.filter(m => m !== ma) : [...dang, ma];
    if (!sau.length) return { loi: 'Cần ít nhất một style đang bật.' }; const t = tat.filter(m => !sau.includes(m)); if (t.length) x.tat = t; else delete x.tat;
  }
  if (Object.keys(x).length) v[theme] = x; else delete v[theme]; return { v };
}
// ==== hết style-dip.js ====
