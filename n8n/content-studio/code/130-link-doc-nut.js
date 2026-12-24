// Nút lk: "lk||<trang>" mở danh sách bài trên Page · "lk|<mã bài>" chọn sản phẩm · "lk|<mã bài>|p<trang>" lật trang · "lk|<mã bài>|<mã sản phẩm>" gắn link.
const b = $('TG: đọc nút').first().json, fb = /^\d{6,25}(_\d{6,25})?$/.test(b.draft_id) ? b.draft_id : '', arg = String(b.arg || ''), sp = fb && /^[1-9]\d{0,9}$/.test(arg) ? arg : '';
return [{ json: { viec: sp ? 'gan' : fb ? 'mau' : 'menu', chat_id: b.chat_id, fb_id: fb, product_id: sp, trang: Number((arg.match(/^p?(\d{1,3})$/) || [])[1]) || 0 } }];
