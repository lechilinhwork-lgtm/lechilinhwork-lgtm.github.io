// Đọc mã Fanpage, dùng chung cho dang-facebook.js và dang-fanpage.js.
// Ưu tiên biến môi trường Windows mức User (luôn là bản mới nhất), rồi tới biến của phiên đang chạy.
const cp = require('child_process');
function bien(k) {
  if (process.platform === 'win32') {
    try { const v = cp.execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('" + k + "','User')"], { encoding: 'utf8' }).trim(); if (v) return v; } catch (e) {}
  }
  return process.env[k] || '';
}
function luu(k, v) {   // truyền giá trị qua môi trường để mã không hiện trên dòng lệnh
  cp.execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::SetEnvironmentVariable('" + k + "', $env:FB_TMP, 'User')"], { env: { ...process.env, FB_TMP: v }, stdio: 'ignore' });
}
module.exports = { bien, luu };
