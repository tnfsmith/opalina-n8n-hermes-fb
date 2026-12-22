// Các thư mục cần đọc trên R2. Node S3 chỉ liệt kê đúng một cấp thư mục, nên liệt kê theo tháng, từ tháng đầu tiên của bot (12/2026).
const d = new Date(Date.now() + 7 * 3600e3), ds = ['inbox/test/'];
for (let y = 2026, m = 12; y < d.getUTCFullYear() || y === d.getUTCFullYear() && m <= d.getUTCMonth() + 1; m === 12 ? (y++, m = 1) : m++) for (const g of ['inbox', 'edited']) ds.push(g + '/' + y + '/' + String(m).padStart(2, '0') + '/');
return ds.map(thu_muc => ({ json: { thu_muc } }));
