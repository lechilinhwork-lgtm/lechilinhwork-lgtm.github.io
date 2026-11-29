// Bước 1 quản trị dữ liệu: xuất BẢNG MASTER (mỗi mã một dòng) và BẢNG QUY ĐỔI TRẠNG THÁI.
// Chỉ ghi file trong du-lieu-noi-bo (ngoài web), KHÔNG sửa Google Sheet. Chạy:  node tools/xuat-master.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), D = require('./duong-dan').NB;
const kho = JSON.parse(fs.readFileSync(path.join(D, 'san-pham.json'), 'utf8'));
const THE = JSON.parse(fs.readFileSync(path.join(D, 'the-san-pham.json'), 'utf8')).gach;
const khoa = ma => String(ma).toUpperCase().replace(/^\d{6}_/, '').replace(/[-_ ]?(H\+|FP|NUNG2L)/g, '').replace(/[^A-Z0-9]/g, '');
const ngayGia = kho.ngayGia || '';
// Quy đổi trạng thái gốc (Sheet) -> nhãn dùng trên web và Sale tool
const QUY_DOI = {
  MX: { nhan: 'Đang kinh doanh', web: 'hiện', kd: true },
  MV: { nhan: 'Đang kinh doanh (mã vàng, sắp ngưng)', web: 'hiện', kd: true },
  DDH: { nhan: 'Đặt hàng', web: 'hiện', kd: true },
  MV_: { nhan: 'Chưa rõ (MV_), tạm coi là đang kinh doanh', web: 'hiện', kd: true },
  MM: { nhan: 'Đang kinh doanh (mới)', web: 'hiện', kd: true },
  BM: { nhan: 'Bỏ mẫu', web: 'ẩn khỏi danh sách', kd: false },
  MD: { nhan: 'Ngừng bán (mẫu đã dỡ)', web: 'ẩn khỏi danh sách', kd: false },
  NSX: { nhan: 'Ngưng sản xuất', web: 'ẩn khỏi danh sách', kd: false },
  '': { nhan: 'Chưa rõ trạng thái', web: 'ẩn khỏi danh sách', kd: false }
};
fs.writeFileSync(path.join(D, 'bang-quy-doi-trang-thai.json'), JSON.stringify({ ghiChu: 'Trạng thái gốc trên Sheet -> nhãn dùng chung cho web và Sale tool. Chỉ mã đang kinh doanh được hiện trên danh sách web.', quyDoi: QUY_DOI }, null, 2));
const cot = ['ma', 'sap', 'kc', 'loai', 'giaLe', 'ngayGia', 'trangThaiGoc', 'nhanTrangThai', 'dangKinhDoanh', 'hienTrenWeb', 'chuLuc', 'moi', 'boSuuTap', 'namBoSuuTap', 'mauSac', 'congNang', 'hoaVan', 'men', 'khangKhuan', 'chongTruot', 'coAnhThe', 'coAnhThucTe'];
const esc = v => { const s = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const hang = kho.sp.map(x => {
  const q = QUY_DOI[x.trangThai] || QUY_DOI[''];
  const k = khoa(x.ma), the = (THE[k] || THE[k.replace(/^(DTD|DTS|CT|D)(?=\d)/, '')] || []).length > 0;
  return { ma: x.ma, sap: x.sap, kc: x.kc, loai: x.loai, giaLe: x.giaLe, ngayGia, trangThaiGoc: x.trangThai, nhanTrangThai: q.nhan, dangKinhDoanh: q.kd ? 'co' : 'khong', hienTrenWeb: q.kd ? 'co' : 'khong', chuLuc: x.chuLuc ? 'co' : '', moi: x.moi ? 'co' : '', boSuuTap: x.boSuuTap, namBoSuuTap: x.namBST || '', mauSac: x.mau, congNang: x.congNang, hoaVan: x.hoaVan, men: x.men, khangKhuan: x.khangKhuan ? 'co' : '', chongTruot: x.chongTruot ? 'co' : '', coAnhThe: the ? 'co' : '', coAnhThucTe: fs.existsSync(path.join(R, 'anh', 'sp', x.sap + '-1.webp')) ? 'co' : '' };
});
fs.writeFileSync(path.join(D, 'master-san-pham.csv'), '﻿' + [cot.join(',')].concat(hang.map(r => cot.map(c => esc(r[c])).join(','))).join('\n'));
console.log('Đã xuất', hang.length, 'mã vào du-lieu-noi-bo/master-san-pham.csv và du-lieu-noi-bo/bang-quy-doi-trang-thai.json');
