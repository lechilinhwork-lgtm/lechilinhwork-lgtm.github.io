// Lưu Mã truy cập trang Facebook từ clipboard vào máy (biến môi trường), KHÔNG hiện mã ra màn hình.
// Cách dùng: anh copy mã trang trong Trình khám phá API, rồi chạy (ở thư mục web-khach):
//   node tools/luu-ma-trang.js
const cp = require('child_process');
const ID = '1351912357985947';
let ma = '';
try { ma = cp.execSync('powershell -NoProfile -Command "Get-Clipboard"', { encoding: 'utf8' }).trim(); } catch (e) { ma = ''; }
// chấp nhận cả khi clipboard có nhiều chữ (ví dụ cả dòng "access_token": "EAA..."): lấy đúng chuỗi EAA...
const tim = ma.match(/EAA[A-Za-z0-9]{20,}/g) || [];
if (!tim.length) { console.log('Clipboard chưa có mã trang hợp lệ. Anh copy lại mã rồi chạy lại.'); process.exit(1); }
ma = tim.sort((a, b) => b.length - a.length)[0];
cp.execSync('powershell -NoProfile -Command "[Environment]::SetEnvironmentVariable(\'FB_PAGE_TOKEN\', $env:FB_TMP, \'User\')"', { env: { ...process.env, FB_TMP: ma }, stdio: 'ignore' });
cp.execSync('powershell -NoProfile -Command "[Environment]::SetEnvironmentVariable(\'FB_PAGE_ID\', \'' + ID + '\', \'User\')"', { stdio: 'ignore' });
console.log('Đã lưu mã trang và mã fanpage vào máy. Đóng PowerShell, mở lại rồi báo em "xong".');
