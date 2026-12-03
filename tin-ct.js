// Dùng chung cho chao-cong-trinh.html, cong-trinh.html (trang đại lý), viec-hom-nay.html: gọi máy chủ hồ sơ + mẫu tin Zalo
var CT_API='https://script.google.com/macros/s/AKfycbzJuuVpMZgf2_Hdckq7zuHhf_BHtSeIjBZREvsek9TiggfoPUnA2vYM9SfiX--7yaJ-ug/exec';
var CT_TRANG='https://gachngoikeodongtam.com/';
function ctLinkViec(id,k){ return CT_TRANG+'cong-trinh.html#'+id+'.'+k; }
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
// x: {id,k,dlTen,gd,can,km,ghiChu,khach,han,ghe,cat,qd}  cat = đã gửi khách catalogue, vt = người liên hệ là ai (chủ nhà, thầu...)
// Lời lẽ cho đại lý lớn tuổi: nhờ, dạ, ạ; xưng "em Linh"; không dùng "giao việc / nhận việc", không hối thúc
// Câu nhờ chào sản phẩm theo giai đoạn: xây thô / cất nóc -> ngói; tô tường -> gạch, keo; lát nền / hoàn thiện -> gạch, keo & chà ron.
// Chỉ nêu sản phẩm anh Linh đã chọn ở mục "Cần"; không khớp thì nêu đúng mục "Cần".
function ctNoi(a){ return a.length<2||/&/.test(a[a.length-1])?a.join(', '):a.slice(0,-1).join(', ')+' và '+a[a.length-1]; }
function ctChao(x){
  var gd=String(x.gd||''), can=String(x.can||'').toLowerCase(), sp, dau;
  if(/xây thô/i.test(gd)){ sp=['ngói']; dau='Đang xây thô, '; }
  else if(/cất nóc/i.test(gd)){ sp=['ngói']; dau='Sắp cất nóc, '; }
  else if(/tô tường/i.test(gd)){ sp=['gạch','keo']; dau='Sắp ốp lát, '; }
  else if(/lát nền/i.test(gd)){ sp=['gạch','keo & chà ron']; dau='Sắp lát nền, '; }
  else if(/hoàn thiện/i.test(gd)){ sp=['gạch','keo & chà ron']; dau='Đang hoàn thiện, '; }
  else { sp=[]; dau=''; }
  if(can) sp=sp.filter(function(s){ return can.indexOf(s.split(' ')[0])>=0; });
  if(!sp.length) sp=can?can.split(/,\s*/).filter(Boolean):['sản phẩm'];
  return (dau?dau+'nhờ':'Nhờ')+' đại lý liên hệ chào '+ctNoi(sp)+' Đồng Tâm giúp em nhé.';
}
function ctTinGiao(x){
  var d=[x.ghe?'Dạ, em Linh Đồng Tâm cập nhật công trình '+x.id+' để đại lý '+x.dlTen+' nắm thêm ạ:':'Dạ, em Linh Đồng Tâm gửi đại lý '+x.dlTen+' một công trình'+(x.km!=null?' cách cửa hàng '+ctSoKm(x.km):'')+' ạ:'];
  // ghi chú ngắn gộp vào dòng giai đoạn, ghi chú dài để dòng riêng cho dễ đọc
  var gc=String(x.ghiChu||'').trim(), ngan=gc && gc.length<=40;
  var y=[x.gd,ngan?gc:'',x.can?'cần '+x.can:''].filter(Boolean).join(' · '); if(y) d.push('• '+y);
  if(gc && !ngan) d.push('• Ghi chú: '+gc);
  if(x.khach) d.push('• Khách: '+x.khach+(x.vt?' ('+x.vt+')':''));
  if(x.cat && !x.ghe) d.push('• Em đã làm: gửi khách catalogue Đồng Tâm (có QR đại lý gần nhất)');
  d.push('');
  var coSo=/\d{6}/.test(String(x.khach||'').replace(/\D/g,'')), moLoi=coSo?' Khi gọi khách, mình mở lời: "Em được anh chị thầu, thợ tại công trình giới thiệu thông tin liên hệ của anh/chị, em xin phép kết nối để tư vấn sản phẩm cho công trình."':'';
  if(x.k){
    if(x.ghe) d.push('Ảnh mới và thông tin ở đây ạ:');
    else { d.push(ctChao(x)+moLoi); d.push('Ảnh, chỉ đường, mẫu gợi ý và tin Zalo soạn sẵn ở link này, nhận được thì mình bấm "Nhận công trình"'+(x.han>Date.now()?' trước '+ctGio(x.han):'')+' giúp em nha:'); }
    d.push(ctLinkViec(x.id,x.k));
  }
  else { d.push(ctChao(x)+moLoi); if(x.map) d.push('Chỉ đường: '+x.map); }
  d.push('Em cảm ơn nhiều ạ.');
  return d.join('\n');
}
function ctTinNhac(x){
  var l=ctLinkViec(x.id,x.k), gd=x.gd?' ('+x.gd.toLowerCase()+')':'';
  if(x.tt===0) return 'Dạ, em Linh Đồng Tâm hỏi thăm công trình '+x.id+gd+' em gửi, mình xem giúp được chưa ạ?\n'+l+'\nNếu cửa hàng đang bận thì mình bấm "Cửa hàng đang bận", em nhờ nơi khác, không sao đâu ạ.';
  if(x.tt===1) return 'Dạ, công trình '+x.id+gd+' mình gặp khách chưa ạ? Cần thông tin hay hỗ trợ báo giá gì mình nhắn em liền.\nCó gì mới mình bấm giúp em ở đây: '+l;
  if(x.tt===2) return 'Dạ, công trình '+x.id+gd+' mình báo giá cho khách chưa ạ? Trên trang có sẵn hình mẫu gợi ý, mình bấm gửi khách cho lẹ nha.\nCó gì mới mình bấm giúp em ở đây: '+l;
  return 'Dạ, công trình '+x.id+gd+' khách trả lời sao rồi ạ? Được hay chưa mình bấm giúp em ở đây nha: '+l;
}
