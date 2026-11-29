// Nơi để dữ liệu NỘI BỘ (trạng thái, hạng bán chạy, tồn kho...). Nằm NGOÀI thư mục web nên không bao giờ bị đưa lên mạng.
const path = require('path');
module.exports = { NB: path.join(__dirname, '..', '..', 'du-lieu-noi-bo') };
