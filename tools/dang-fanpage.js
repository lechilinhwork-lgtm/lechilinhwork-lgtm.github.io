// Đăng bài lên Fanpage Facebook bằng Graph API (chính thức của Meta). Đọc bộ bài từ D:\Tờ rơi chào SP\bai-dang-fanpage\bo-bai-fanpage.md
//
// Cách dùng (PowerShell, ở thư mục web-khach):
//   node tools/dang-fanpage.js liet-ke                       -> xem danh sách bài (không đăng)
//   node tools/dang-fanpage.js xem 1                         -> xem nội dung bài 1 (không đăng)
//   node tools/dang-fanpage.js hen 1 "2026-12-01T19:30:00+07:00"  -> HẸN GIỜ đăng bài 1 (Facebook tự đăng đúng giờ)
//   node tools/dang-fanpage.js dang 1                        -> đăng NGAY bài 1
//
// Cấu hình (đặt biến môi trường, KHÔNG ghi vào file, KHÔNG gửi cho ai):
//   FB_PAGE_ID     = mã số fanpage
//   FB_PAGE_TOKEN  = Mã truy cập trang lâu dài (Page Access Token)
//
// An toàn: mọi lệnh đăng/hẹn đều cần đúng số bài trên dòng lệnh. Không có lệnh nào tự đăng hàng loạt.

const fs = require('fs'), path = require('path');
const FILE = 'D:\\Tờ rơi chào SP\\bai-dang-fanpage\\bo-bai-fanpage.md';
const API = 'https://graph.facebook.com/v21.0';

function docBo() {
  const t = fs.readFileSync(FILE, 'utf8').replace(/\r/g, '');
  const parts = t.split(/\n(?=## \d+\.)/).filter(p => /^## \d+\./.test(p));
  return parts.map((p, i) => {
    const tieu = (p.match(/\*\*Tiêu đề:\*\*\s*(.+)/) || [])[1] || '';
    const mo = (p.match(/\*\*Mở đầu:\*\*\s*\n([^\n]+)/) || [])[1] || '';
    const y = p.split('**Ý chính:**')[1] || '';
    const ys = y.split('\n').filter(l => /^- /.test(l)).map(l => l.replace(/^- /, '').trim());
    const link = (p.match(/\*\*Link:\*\*\s*(\S+)/) || [])[1] || '';
    const hoi = (p.match(/\*\*Câu hỏi gợi tương tác:\*\*\s*(.+)/) || [])[1] || '';
    return { so: i + 1, tieu, mo: mo.trim(), y: ys, link, hoi: hoi.trim() };
  });
}
function noiDung(b) {
  return [b.tieu, '', b.mo, '', ...b.y.map(x => '• ' + x), '', b.hoi, '', 'Xem bài đầy đủ:'].join('\n');
}
async function goi(duong, data) {
  const body = new URLSearchParams(Object.entries(data).map(([k, v]) => [k, String(v)]));
  const r = await fetch(API + duong, { method: 'POST', body });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message);
  return j;
}
function cauHinh() {
  const { bien } = require('./ma-fanpage'), id = bien('FB_PAGE_ID'), tok = bien('FB_PAGE_TOKEN');
  if (!id || !tok) { console.log('Chưa có cấu hình. Đặt FB_PAGE_ID và FB_PAGE_TOKEN trong môi trường (xem đầu file).'); process.exit(1); }
  return { id, tok };
}

(async () => {
  const [lenh, so, gio] = process.argv.slice(2);
  const bo = docBo();
  if (!lenh || lenh === 'liet-ke') { bo.forEach(b => console.log(b.so + '. ' + b.tieu + '  ->  ' + b.link)); return; }
  const b = bo.find(x => String(x.so) === String(so));
  if (lenh === 'xem') { if (!b) return console.log('Không có bài ' + so); console.log(noiDung(b) + '\n' + b.link); return; }
  if (!b) return console.log('Không có bài ' + so);
  const { id, tok } = cauHinh();
  const msg = noiDung(b);
  if (lenh === 'dang') {
    const r = await goi('/' + id + '/feed', { message: msg, link: b.link, access_token: tok });
    console.log('Đã đăng bài ' + b.so + '. Mã bài: ' + r.id);
  } else if (lenh === 'hen') {
    const t = Date.parse(gio); if (!t) return console.log('Giờ không hợp lệ, ví dụ: "2026-12-01T19:30:00+07:00"');
    const sec = Math.floor(t / 1000), now = Math.floor(Date.now() / 1000);
    if (sec - now < 600 || sec - now > 60 * 60 * 24 * 180) return console.log('Giờ hẹn phải cách hiện tại từ 10 phút đến 6 tháng.');
    const r = await goi('/' + id + '/feed', { message: msg, link: b.link, published: 'false', scheduled_publish_time: sec, access_token: tok });
    console.log('Đã hẹn bài ' + b.so + ' lúc ' + gio + '. Mã: ' + r.id);
  } else console.log('Lệnh không đúng: liet-ke | xem N | hen N "giờ" | dang N');
})().catch(e => { console.log('Lỗi: ' + e.message); process.exit(1); });
