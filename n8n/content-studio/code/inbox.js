// id = dòng neo mà menu Telegram đã hiển thị; không lấy nhầm album khác cùng chat.
function selectInbox(all, chat, anchor) {
  const rows = all.filter(r => r.chat_id === chat && r.msg_id);
  const free = r => !r.used_by || r.used_by === 'menu';
  const media = r => ['photo','video'].includes(r.kind);
  const key = rows.find(r => String(r.id) === anchor);
  if (anchor && (!key || !free(key))) return [];
  const groups = new Set(rows.filter(r => free(r) && media(r)).map(r => r.media_group || ''));
  const group = key && media(key) ? key.media_group : groups.size === 1 ? [...groups][0] : null;
  if (group == null && groups.size > 1) return [];
  const own = rows.filter(r => media(r) && (r.media_group || '') === (group || ''));
  if (own.some(r => r.used_by === 'uploading' || ['upload_error','error_menu'].includes(r.used_by) || String(r.used_by).startsWith('busy:'))) return [];
  return rows.filter(r => free(r) && (!media(r) || own.includes(r)))
    .sort((a,b) => Number(a.msg_id.split(':').pop()) - Number(b.msg_id.split(':').pop()) || a.id-b.id);
}