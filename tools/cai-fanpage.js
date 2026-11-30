// Cài mã Fanpage DÀI HẠN (làm 1 lần). Chạy bằng cách bấm đúp D:\Tờ rơi chào SP\CAI-FANPAGE.bat
// Đọc 3 mã từ bộ nhớ chép (clipboard), đổi sang mã dài hạn, lưu vào Windows. Không in mã ra màn hình, không lưu khóa bí mật.
const cp = require('child_process'), rl = require('readline').createInterface({ input: process.stdin, output: process.stdout });
const { luu } = require('./ma-fanpage');
const GRAPH = 'https://graph.facebook.com/v21.0', PAGE = '1351912357985947';
const hoi = q => new Promise(r => rl.question(q, r));
const clip = () => { try { return cp.execFileSync('powershell', ['-NoProfile', '-Command', 'Get-Clipboard -Raw'], { encoding: 'utf8' }).trim(); } catch (e) { return ''; } };
async function lay(ten, mau) {
  for (;;) {
    await hoi('\nCopy ' + ten + ' rồi quay lại đây bấm phím Enter... ');
    const m = clip().match(mau);
    if (m) { console.log('  Đã nhận ' + ten + '.'); return m[0]; }
    console.log('  Chưa đúng: thứ vừa copy không phải ' + ten + '. Copy lại giúp em.');
  }
}
async function goi(duong, { token, body } = {}) {
  const r = await fetch(GRAPH + duong, { method: body ? 'POST' : 'GET', headers: token ? { Authorization: 'Bearer ' + token } : {}, body: body ? new URLSearchParams(body) : undefined });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j;
}
(async () => {
  console.log('CÀI MÃ FANPAGE DÀI HẠN. Mã sẽ không hiện ra màn hình.');
  const id = await lay('ID ứng dụng (dãy số)', /^\d{12,20}$/);
  const bm = await lay('Khóa bí mật của ứng dụng (32 ký tự)', /^[a-f0-9]{32}$/i);
  const ngan = await lay('Mã truy cập người dùng (bắt đầu bằng EAA)', /EAA[A-Za-z0-9]{20,}/);
  const dai = await goi('/oauth/access_token', { body: { grant_type: 'fb_exchange_token', client_id: id, client_secret: bm, fb_exchange_token: ngan } });
  const ds = (await goi('/me/accounts?fields=id,name,access_token&limit=100', { token: dai.access_token })).data || [];
  const t = ds.find(x => x.id === PAGE);
  if (!t) throw new Error('mã này chưa được cấp quyền cho fanpage gạch. Lấy lại mã và tick chọn đúng fanpage.');
  const d = (await goi('/debug_token?input_token=' + encodeURIComponent(t.access_token), { token: id + '|' + bm })).data;
  const thieu = ['pages_manage_posts', 'pages_read_engagement'].filter(q => !(d.scopes || []).includes(q));
  if (thieu.length) throw new Error('thiếu quyền ' + thieu.join(', ') + '. Thêm quyền rồi lấy lại mã.');
  if (d.expires_at) throw new Error('mã vẫn có hạn (' + new Date(d.expires_at * 1000).toLocaleString('vi-VN') + '), chưa lưu.');
  luu('FB_PAGE_ID', t.id); luu('FB_PAGE_TOKEN', t.access_token);
  try { cp.execFileSync('powershell', ['-NoProfile', '-Command', "Set-Clipboard -Value ' '"]); } catch (e) {}
  console.log('\nXONG. Đã lưu mã không hết hạn cho trang: ' + t.name + '\nNhắn Claude: "đã cài fanpage".');
})().catch(e => console.log('\nCHƯA ĐƯỢC: ' + e.message + '\nChụp màn hình này gửi Claude (không có mã bí mật trong ảnh).')).finally(() => rl.close());
