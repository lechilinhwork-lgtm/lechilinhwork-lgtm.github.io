// Xuất toàn bộ sản phẩm Đồng Tâm (gạch, ngói, keo, kính) thành file CSV nhập thẳng vào WooCommerce
// (Sản phẩm → Nhập → chọn file). Đọc từ chính các trang sản phẩm đã dựng trên web (dữ liệu JSON-LD + bảng thông số),
// chỉ lấy trang có trong sitemap (đang bán). CHỈ có giá LẺ niêm yết, không có giá đại lý.
// Chạy:  node tools/xuat-woo.js "<thư mục ra>" [số mã thử]
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const RA = process.argv[2] || path.join(R, '..', 'xuat-woo'), THU = +process.argv[3] || 10;
const SITE = 'https://gachngoikeodongtam.com';
const sitemap = fs.readFileSync(path.join(R, 'sitemap.xml'), 'utf8');
const coTrongSitemap = u => sitemap.includes('<loc>' + u + '</loc>');
const giaiMa = s => String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]+>/g, '').trim();
const tien = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const NHOM = [
  { thu: 'gach', ten: 'Gạch ốp lát', dv: 'm²' },
  { thu: 'ngoi', ten: 'Ngói lợp', dv: 'viên' },
  { thu: 'keo', ten: 'Keo dán gạch, chà ron', dv: '' },
  { thu: 'kinh', ten: 'Gạch kính', dv: 'thùng' }
];
const ds = [];
NHOM.forEach(n => {
  fs.readdirSync(path.join(R, n.thu)).filter(f => f.endsWith('.html') && f !== 'index.html').sort().forEach(f => {
    const url = SITE + '/' + n.thu + '/' + f;
    if (!coTrongSitemap(url)) return;
    const s = fs.readFileSync(path.join(R, n.thu, f), 'utf8');
    const ld = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]); } catch (e) { return null; } }).find(x => x && x['@type'] === 'Product');
    if (!ld || !ld.offers || !(ld.offers.price > 0)) return;
    const tt = {}; [...s.matchAll(/<tr><t[hd]>([^<]*)<\/t[hd]><td>([\s\S]*?)<\/td><\/tr>/g)].forEach(m => { tt[giaiMa(m[1])] = giaiMa(m[2]); });
    const unit = (ld.offers.priceSpecification && ld.offers.priceSpecification.unitText) || n.dv;
    // ảnh: ảnh sản phẩm thật trước, mặt gạch sau, thẻ (có nhận diện thương hiệu) để cuối
    const hang = u => /\/anh\/sp\//.test(u) ? 0 : /\/anh\/face\//.test(u) ? 1 : 2;
    const anh = [].concat(ld.image || []).filter((u, i, a) => u && a.indexOf(u) === i).sort((a, b) => hang(a) - hang(b)).slice(0, 5);
    ds.push({ n, url, ld, tt, unit, anh, xa: /thuộc diện ngưng kinh doanh/.test(s) });
  });
});

// Mô tả viết theo mẫu riêng cho web đại lý (khác chữ với gachngoikeodongtam.com để Google không coi là sao chép)
function moTa(x) {
  const t = x.tt, ten = x.ld.name.replace(/ Đồng Tâm$/, '');
  if (x.n.thu === 'gach') {
    const y = [t['Xương gạch'] && 'xương ' + t['Xương gạch'], t['Bề mặt'] && t['Bề mặt'].toLowerCase(), t['Hoa văn'] && t['Hoa văn'].toLowerCase(), t['Màu sắc'] && 'tông ' + t['Màu sắc'].toLowerCase()].filter(Boolean).join(', ');
    let h = '<p>' + ten + ' là mẫu gạch chính hãng Đồng Tâm' + (y ? ' (' + y + ')' : '') + (t['Công năng'] ? ', phù hợp ' + t['Công năng'].toLowerCase() : '') + '.</p>';
    if (t['Không gian phù hợp']) h += '<p>Gợi ý dùng cho: ' + t['Không gian phù hợp'] + '.</p>';
    if (t['Tính năng'] === 'Kháng khuẩn') h += '<p>Bề mặt men Nano kháng khuẩn, dễ lau chùi.</p>';
    if (t['Quy cách']) h += '<p>Đóng gói: ' + t['Quy cách'] + '. Khi đặt hàng nên cộng thêm khoảng 5–7% hao hụt cắt gạch.</p>';
    if (x.xa) h += '<p><b>Mẫu thuộc diện ngưng kinh doanh, số lượng có hạn.</b> Vui lòng liên hệ để kiểm tra hàng trước khi đặt.</p>';
    return h + '<p>Giá trên là giá bán lẻ niêm yết tham khảo theo m². Liên hệ cửa hàng để xem mẫu thật và nhận báo giá theo số lượng công trình.</p>';
  }
  const goc = giaiMa((x.ld.description || '').replace(/Xem[^.]*\.?$/, ''));
  return '<p>' + goc + '</p><p>Sản phẩm chính hãng Đồng Tâm. Giá trên là giá bán lẻ niêm yết tham khảo' + (x.unit ? ' theo ' + x.unit : '') + '. Liên hệ cửa hàng để được tư vấn và báo giá theo công trình.</p>';
}
function ngan(x) {
  const t = x.tt, gia = tien(x.ld.offers.price) + ' đ' + (x.unit ? '/' + x.unit : '');
  if (x.n.thu === 'gach') return [t['Kích thước'], t['Bề mặt'], t['Màu sắc'], t['Quy cách']].filter(Boolean).join(' · ') + ' · Giá lẻ niêm yết ' + gia;
  return 'Giá lẻ niêm yết ' + gia;
}
// Thuộc tính lọc trong WooCommerce (Kích thước, Bề mặt, Màu sắc, Công năng, Quy cách)
const THUOC = ['Kích thước', 'Bề mặt', 'Màu sắc', 'Công năng', 'Quy cách'];
const COT = ['Type', 'SKU', 'Name', 'Published', 'Is featured?', 'Visibility in catalog', 'Short description', 'Description', 'Tax status', 'In stock?', 'Regular price', 'Categories', 'Tags', 'Images']
  .concat(...THUOC.map((a, i) => ['Attribute ' + (i + 1) + ' name', 'Attribute ' + (i + 1) + ' value(s)', 'Attribute ' + (i + 1) + ' visible', 'Attribute ' + (i + 1) + ' global']));
const o = v => { v = String(v == null ? '' : v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function dong(x, nhap) {
  const t = x.tt, sku = String(x.ld.sku || x.tt['Mã sản phẩm'] || ''), nhom = x.n.ten + (x.n.thu === 'gach' && t['Kích thước'] ? ' > Gạch ' + t['Kích thước'].replace(' cm', '') : '');
  const tag = ['Đồng Tâm', t['Xương gạch'], t['Tính năng'] === 'Kháng khuẩn' ? 'Kháng khuẩn' : '', x.xa ? 'Số lượng có hạn' : ''].filter(Boolean).join(', ');
  const r = ['simple', sku, x.ld.name, nhap || !x.anh.length ? 0 : 1, 0, 'visible', ngan(x), moTa(x), 'none', 1, Math.round(x.ld.offers.price), nhom, tag, x.anh.join(', ')];
  THUOC.forEach(a => r.push(t[a] ? a : '', t[a] || '', t[a] ? 1 : '', t[a] ? 1 : ''));
  return r.map(o).join(',');
}
fs.mkdirSync(RA, { recursive: true });
const BOM = '﻿', ghi = (f, arr, nhap) => fs.writeFileSync(path.join(RA, f), BOM + [COT.join(',')].concat(arr.map(x => dong(x, nhap))).join('\r\n') + '\r\n');
// Bản thử: mỗi nhóm vài mã, để ở chế độ NHÁP (chưa hiện ra web) cho anh duyệt
const thu = [];
NHOM.forEach(n => { const c = ds.filter(x => x.n === n && x.anh.length && !x.xa).sort((a, b) => (b.tt['Quy cách'] ? 1 : 0) - (a.tt['Quy cách'] ? 1 : 0)); thu.push(...c.slice(0, n.thu === 'gach' ? Math.max(1, THU - 3) : 1)); });
ghi('woo-thu-' + thu.length + '-ma-nhap.csv', thu, true);
ghi('woo-toan-bo-' + ds.length + '-ma.csv', ds, false);
const dem = {}; ds.forEach(x => { dem[x.n.ten] = (dem[x.n.ten] || 0) + 1; });
console.log('Xuat', ds.length, 'ma:', JSON.stringify(dem), '| thu:', thu.length, '| thieu quy cach (gach):', ds.filter(x => x.n.thu === 'gach' && !x.tt['Quy cách']).length, '| khong anh:', ds.filter(x => !x.anh.length).length, '| ra:', RA);
