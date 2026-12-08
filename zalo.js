// Mở Zalo của một số điện thoại, gọi ngay trong lúc người dùng bấm.
// - Android (Chrome...): link ứng dụng zalo://zaloapp.com/qr/link/<số> — không qua trang zalo.me vì trang đó
//   bị chặn mở ứng dụng rồi sau 5 giây đẩy sang Google Play.
// - iPhone và khi đang mở trang bên trong Zalo: dùng https://zalo.me/<số>. iPhone tự mở thẳng ứng dụng Zalo
//   (universal link); link zalo://qr/link/... trên iPhone báo "Trang này không tìm thấy hoặc không hợp lệ".
(function(){
  'use strict';
  var ua=navigator.userAgent||'', AND=/Android/i.test(ua), IOS=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  var TRONG_ZALO=/Zalo/i.test(ua);
  var DUNG_APP=AND&&!TRONG_ZALO;   // chỉ Android ngoài Zalo mới dùng link zalo://
  function chuan(s){ return String(s||'').replace(/\D/g,'').replace(/^84(?=\d{9}$)/,'0'); }
  function thongBao(s){
    var cu=document.getElementById('zl-bao'); if(cu) cu.remove();
    var e=document.createElement('div'); e.id='zl-bao'; e.setAttribute('role','alert');
    e.style.cssText='position:fixed;left:12px;right:12px;bottom:16px;z-index:9999;background:#111827;color:#fff;border-radius:14px;padding:14px;font:15px/1.5 Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)';
    e.innerHTML='Nếu Zalo chưa mở: mở ứng dụng Zalo, bấm ô tìm kiếm và nhập số <b style="font-size:18px;white-space:nowrap">'+s+'</b><div style="display:flex;gap:8px;margin-top:10px"><button style="flex:1;min-height:44px;border:0;border-radius:10px;background:#0068FF;color:#fff;font-weight:700;font-size:15px">Chép số</button><button style="flex:1;min-height:44px;border:1px solid #6B7280;border-radius:10px;background:none;color:#fff;font-size:15px">Đóng</button></div>';
    var b=e.querySelectorAll('button');
    b[0].onclick=function(){ try{ navigator.clipboard.writeText(s); }catch(x){} b[0].textContent='Đã chép '+s; };
    b[1].onclick=function(){ e.remove(); };
    document.body.appendChild(e);
  }
  window.zaloMo=function(sdt){
    var s=chuan(sdt); if(!s) return;
    if(!AND&&!IOS){ window.open('https://zalo.me/'+s,'_blank','noopener'); return; }
    var roi=false; function an(){ roi=true; }
    document.addEventListener('visibilitychange',an,{once:true}); window.addEventListener('pagehide',an,{once:true});
    location.href=DUNG_APP?'zalo://zaloapp.com/qr/link/'+s:'https://zalo.me/'+s;
    if(DUNG_APP) setTimeout(function(){ if(!roi&&!document.hidden) thongBao(s); },2500);
  };
  // Link zalo.me/<số> trên trang: chỉ Android ngoài Zalo mới đổi sang mở thẳng ứng dụng; nơi khác để link chạy như thường
  if(DUNG_APP) document.addEventListener('click',function(ev){
    var a=ev.target&&ev.target.closest?ev.target.closest('a[href*="zalo.me/"]'):null; if(!a||ev.defaultPrevented) return;
    var m=a.getAttribute('href').match(/zalo\.me\/(\d{9,12})/); if(!m) return;
    ev.preventDefault(); window.zaloMo(m[1]);
  });
})();
