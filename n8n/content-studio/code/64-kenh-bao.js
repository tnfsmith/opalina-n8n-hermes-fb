// Chép tin báo (đăng Facebook, đăng website, đăng lại, gợi ý lịch) sang kênh Telegram ở notifyChatIds. Tin trong chat riêng vẫn gửi như cũ.
// Kênh không bấm nút, không gõ lệnh cho bot được, nên bỏ các dòng chỉ cách bấm và lệnh /xoay, /kho.
const ds = ($('Cấu hình').first().json.notifyChatIds || []).map(String), bo = /\/(?:xoay|kho)\b|^(?:Xem ổn thì bấm|Bấm )/;
return $input.all().flatMap(({ json: { chat_id, reply } }) => {
  const chu = String(reply || '').split('\n').filter(l => !bo.test(l.trim())).join('\n').trim();
  return !chu || chat_id === 'test' ? [] : ds.filter(c => c !== String(chat_id)).map(c => ({ json: { chat_id: c, reply: chu.slice(0, 3900) } }));
});
