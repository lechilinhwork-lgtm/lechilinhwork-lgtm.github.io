// Cập nhật TRẠNG THÁI, CHƯƠNG TRÌNH THÁNG và TỒN KHO cho web. Chạy:  node tools/cap-nhat-trang-thai.js
// Nguồn (nằm ngoài web, ở ../du-lieu-noi-bo/dau-vao.json, trích từ Google Sheet):
//   trangThai: {SAP: 'MX'...}   <- Sheet Quản lý mẫu, tab Products
//   ct:        {SAP: 1|2}       <- Sheet báo giá, tab CT1 và CT2
//   ton:       {SAP: số thùng}  <- Sheet "Thông tin tồn kho" (bản ERP), cộng cột Khả dụng các dòng đơn vị TH
// Kết quả công khai: ct-thang.js (mã + loại + cờ còn nhiều, KHÔNG có số tồn), trang-thai.js (chỉ danh sách mã ngưng).
// Kết quả nội bộ: du-lieu-noi-bo/nguon-bang-tinh.json (trạng thái mới, giữ nguyên MV_).
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..'), NB = require('./duong-dan').NB;
const DV = JSON.parse(fs.readFileSync(path.join(NB, 'dau-vao.json'), 'utf8'));
const DANG_KD = ['MX', 'MV', 'DDH', 'MM', 'MV_'];   // MV_: chưa rõ nghĩa, tạm coi như đang kinh doanh cho tới khi anh Linh chốt
const IT_NHAT = 20, NHIEU = 800, DAY = 100;         // thùng: dưới IT_NHAT coi như hết; từ NHIEU được cộng điểm; dưới DAY không đẩy lên mục "Giá tốt"
const dung = l => { console.log('DUNG LAI, khong ghi gi:', l); process.exit(1); };

// ---- kiểm tra bất thường trước khi ghi
const cu = JSON.parse(fs.readFileSync(path.join(NB, 'nguon-bang-tinh.json'), 'utf8'));
const nTT = Object.keys(DV.trangThai).length, nCu = Object.keys(cu.sp).length;
if (nTT < nCu * 0.9) dung('trang thai chi co ' + nTT + ' ma, lan truoc ' + nCu);
const la = [...new Set(Object.values(DV.trangThai))].filter(x => x && !DANG_KD.concat(['BM', 'MD', 'NSX']).includes(x));
if (la.length) console.log('CANH BAO trang thai la (coi nhu ngung):', la.join(', '));
const doi = Object.keys(cu.sp).filter(s => DV.trangThai[s] !== undefined && cu.sp[s].tt !== DV.trangThai[s] && cu.sp[s].tt !== DV.trangThai[s].replace(/_+$/, ''));
if (doi.length > nCu * 0.2 && !process.env.CHO_PHEP) dung(doi.length + ' ma doi trang thai cung luc');
if (Object.keys(DV.ct).length < 50 && !process.env.CHO_PHEP) dung('chuong trinh thang chi co ' + Object.keys(DV.ct).length + ' ma');
if (Object.keys(DV.ton).length < 500) dung('ton kho chi co ' + Object.keys(DV.ton).length + ' ma');

// ---- trạng thái nội bộ
const sp = {}; Object.keys(Object.assign({}, cu.sp, DV.trangThai)).forEach(s => { const o = cu.sp[s] || { hang: 0, pl: '', bst: '', nam: 0 }; sp[s] = Object.assign({}, o, { tt: DV.trangThai[s] !== undefined ? DV.trangThai[s] : o.tt }); });
fs.writeFileSync(path.join(NB, 'nguon-bang-tinh.json'), JSON.stringify({ ngay: DV.ngay, ghiChu: cu.ghiChu, sp }));

// ---- chương trình tháng: chỉ giữ mã còn hàng
const c = {}; vm.runInNewContext(fs.readFileSync(path.join(R, 'ct-thang.js'), 'utf8'), c); const CT = c.CT_THANG;
const ton = s => DV.ton[s] || 0, ma = {}, het = [];
Object.keys(DV.ct).sort().forEach(s => { if (ton(s) >= IT_NHAT) ma[s] = [DV.ct[s], ton(s) >= NHIEU ? 1 : 0]; else het.push(s); });
const loc = (ds, l) => ds.filter(s => ma[s] && ma[s][0] === l && ton(s) >= DAY);
const bo = CT.chon1.filter(s => !loc([s], 1).length).concat(CT.chon2.filter(s => !loc([s], 2).length));
const js = `// ===== MẪU CÓ CHƯƠNG TRÌNH THÁNG (CT1 "Giá tốt tháng này", CT2 "Xả kho") =====
// Tạo bởi tools/cap-nhat-trang-thai.js ngày ${DV.ngay}. CHỈ chứa mã SAP + loại + cờ còn nhiều: KHÔNG chứa giá sale/giá đại lý, KHÔNG chứa số tồn.
// Mã hết hàng không nằm ở đây nên trang tự bỏ nhãn. Quá hạn (hetHan) thì trang tự ẩn nhãn và mục này.
// ma: { SAP: [loại 1=CT1 | 2=CT2, 1 nếu còn nhiều] } ; chon1/chon2: các mã được ĐẨY lên mục "Giá tốt tháng này", theo thứ tự ưu tiên.
var CT_THANG = {
  thang: '${DV.thang}', hetHan: '${DV.hetHan}',
  ten1: '${CT.ten1}', ten2: '${CT.ten2}',
  chon1: ${JSON.stringify(loc(CT.chon1, 1))},
  chon2: ${JSON.stringify(loc(CT.chon2, 2))},
  ma: ${JSON.stringify(ma)}
};
function ctConHan(){ return new Date() <= new Date(CT_THANG.hetHan + 'T23:59:59+07:00'); }
function ctCua(sap){ return ctConHan() ? CT_THANG.ma[String(sap)] || null : null; }
`;
fs.writeFileSync(path.join(R, 'ct-thang.js'), js);

// ---- mã ngưng (công khai): trang chủ không đưa vào danh sách, trừ khi đang có chương trình và còn hàng
const G = (function () { const k = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(R, 'gia-snapshot.js'), 'utf8'), k); return k.window.GIA_SNAPSHOT; })();
const ngung = {}; G.gach.data.forEach(r => { const s = String(r.sap); if (sp[s] && !DANG_KD.includes(sp[s].tt)) ngung[s] = 1; });
fs.writeFileSync(path.join(R, 'trang-thai.js'), '// Tạo tự động bởi tools/cap-nhat-trang-thai.js: mã đã ngưng/bỏ mẫu (trang chủ ẩn khỏi danh sách, trừ mã đang có chương trình và còn hàng)\nwindow.MA_NGUNG=' + JSON.stringify(ngung) + ';\n');
console.log('Doi trang thai:', doi.length, '| CT', Object.keys(DV.ct).length, 'con hang', Object.keys(ma).length, 'bo vi het/it hon', IT_NHAT, 'thung:', het.length, '| bo khoi muc day:', bo.join(' ') || 'khong', '| ma ngung:', Object.keys(ngung).length, 'trong do con CT:', Object.keys(ngung).filter(s => ma[s]).length);
