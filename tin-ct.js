// Dùng chung cho chao-cong-trinh.html, viec.html, viec-hom-nay.html: gọi máy chủ hồ sơ + mẫu tin Zalo
var CT_API='https://script.google.com/macros/s/AKfycbzJuuVpMZgf2_Hdckq7zuHhf_BHtSeIjBZREvsek9TiggfoPUnA2vYM9SfiX--7yaJ-ug/exec';
var CT_TRANG='https://gachngoikeodongtam.com/';
function ctLinkViec(id,k){ return CT_TRANG+'viec.html#'+id+'.'+k; }
function ctSoKm(n){ return n<1 ? Math.round(n*1000)+' m' : n.toFixed(1).replace('.',',')+' km'; }
function ctGio(ms){ var s=new Date(ms+7*3600e3).toISOString(); return s.slice(11,16)+' '+s.slice(8,10)+'/'+s.slice(5,7); }
// Đọc: thử thẻ script (JSONP), lỗi thì thử fetch
function ctDoc(q,xong){
  var cb='_c'+Date.now()+Math.floor(Math.random()*1e4), s=document.createElement('script'), da=false;
  var u=CT_API+'?'+Object.keys(q).map(function(k){return k+'='+encodeURIComponent(q[k]);}).join('&');
  function ra(r){ if(da) return; da=true; window[cb]=function(){}; s.remove(); xong(r); }
  function thu(){ if(da) return; fetch(u,{redirect:'follow'}).then(function(x){return x.json();}).then(ra).catch(function(){ ra({ok:false,mang:true,loi:'Chưa tải được, kiểm tra mạng rồi thử lại.'}); }); }
  window[cb]=ra; s.onerror=thu; s.src=u+'&callback='+cb; document.head.appendChild(s); setTimeout(thu,9000);
}
function ctGhi(o){
  return fetch(CT_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o),redirect:'follow'}).then(function(r){return r.json();});
}
function ctChep(t){ if(navigator.clipboard) return navigator.clipboard.writeText(t).catch(function(){}); var a=document.createElement('textarea'); a.value=t; document.body.appendChild(a); a.select(); try{document.execCommand('copy');}catch(e){} a.remove(); return Promise.resolve(); }
// ----- Mẫu tin -----
// x: {id,k,dlTen,gd,can,km,ghiChu,khach,han,ghe}
function ctTinGiao(x){
  var d=[x.ghe?'Em Linh Đồng Tâm cập nhật công trình '+x.id+' cho '+x.dlTen+':':'Em Linh Đồng Tâm gửi '+x.dlTen+' 1 công trình'+(x.km!=null?', cách cửa hàng '+ctSoKm(x.km):'')+':'];
  var y=[x.gd,x.can?'cần '+x.can:''].filter(Boolean).join(', '); if(y) d.push('• '+y);
  if(x.ghiChu) d.push('• Ghi chú: '+x.ghiChu);
  if(x.khach) d.push('• Khách: '+x.khach);
  if(x.han&&!x.ghe) d.push('• Hạn nhận việc: '+ctGio(x.han));
  d.push('');
  if(x.k){ d.push(x.ghe?'Xem ảnh mới và cập nhật kết quả tại đây:':'Anh/chị bấm "Nhận việc", xem ảnh và chỉ đường tại đây:'); d.push(ctLinkViec(x.id,x.k)); }
  else if(x.map) d.push('Chỉ đường: '+x.map);
  return d.join('\n');
}
function ctTinNhac(x){
  var l=ctLinkViec(x.id,x.k), gd=x.gd?' ('+x.gd+')':'';
  if(x.tt===0) return 'Công trình '+x.id+gd+' '+x.dlTen+' nhận giúp em chưa ạ? Bấm 1 nút là xong:\n'+l+'\nNếu cửa hàng đang bận, bấm "Chưa nhận được" để em nhờ nơi khác.';
  if(x.tt===1) return 'Công trình '+x.id+gd+' mình liên hệ khách được chưa ạ? Em cần hỗ trợ mẫu hay báo giá gì, anh/chị nhắn em.\nCập nhật nhanh: '+l;
  if(x.tt===2) return 'Công trình '+x.id+gd+' mình báo giá cho khách chưa ạ? Cần mẫu thật để khách xem, anh/chị nhắn em.\nCập nhật nhanh: '+l;
  return 'Công trình '+x.id+gd+' khách phản hồi báo giá thế nào ạ? Chốt hay không chốt, anh/chị bấm giúp em:\n'+l;
}
