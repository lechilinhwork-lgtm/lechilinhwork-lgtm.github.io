// Gợi ý mẫu gửi khách: dùng ở trang đại lý (cong-trinh.html) và trang chào công trình. Dữ liệu chỉ tải khi mở.
// Nguồn: goi-y-mau.js (mẫu đang kinh doanh, giá lẻ niêm yết) + mẫu trưng bày từng cửa hàng và thứ tự bán chạy (app Quản lý mẫu).
// HÌNH GỬI KHÁCH: theo TB 60/2026 không có logo/nhận diện thương hiệu -> KHÔNG dùng ảnh thẻ (banner), chỉ dùng mặt gạch sạch; mã chưa có mặt gạch dùng ảnh thực tế (giống Sale tool).
var MAU_DL_URL='https://script.google.com/macros/s/AKfycbxeqnYKywzQqPH8dnpbQbmnvNBRndNNjkrtQNSKuVkYbVjsI107nIqsFIDnbc6QR5fWdQ/exec';
var GoiY=(function(){
  var PHONG=[
    {id:'khach',ten:'Phòng khách',kc:['60x60','80x80','60x120','100x100'],x:'p',cn:['LÁT_NỀN','ỐP_LÁT']},
    {id:'ngu',ten:'Phòng ngủ',kc:['60x60','80x80','15x60','20x80','20x120','60x120'],x:'p',cn:['LÁT_NỀN','ỐP_LÁT','GẠCH_GỖ']},
    {id:'bep',ten:'Nền bếp',kc:['60x60','80x80','30x60','40x80'],x:'p',cn:['LÁT_NỀN','ỐP_LÁT']},
    {id:'tuong',ten:'Tường bếp, WC',kc:['30x60','40x80','25x40','30x45','25x60'],cn:['ỐP_TƯỜNG','ỐP_LÁT']},
    {id:'wc',ten:'Nền WC',kc:['30x30','40x40','30x60','25x25'],x:'p',men:['MỜ'],cn:['LÁT_NỀN','ỐP_LÁT']},
    {id:'san',ten:'Sân, ban công',kc:['30x30','40x40','60x60','30x60','40x80'],x:'p',men:['MỜ'],cn:['LÁT_NỀN','ỐP_LÁT']}];
  var NGOI={id:'ngoi',ten:'Ngói'}, TOI_DA=10;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function boDau(s){return String(s||'').replace(/​/g,'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
  function nap(f){return new Promise(function(ok,loi){var s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=loi;document.head.appendChild(s);});}
  function napCss(){ if(document.getElementById('goi-y-css')) return; var l=document.createElement('link');l.id='goi-y-css';l.rel='stylesheet';l.href='goi-y.css?v=2';document.head.appendChild(l); }
  var daNap=null,CO={},HANG={};
  function ap(goc,d,chIdx){   // mẫu đang trưng bày tại đúng cửa hàng; cột không ghi cửa hàng = mọi cửa hàng của đại lý
    CO={};HANG={}; if(!goc||!goc.mau||!goc.dl) return;
    var cot={}; (d&&d.mau||[]).forEach(function(m){ if(!m.ch||m.ch.indexOf(chIdx)>=0) cot[boDau(m.ten)]=1; });
    var vt={}; goc.dl.forEach(function(t,i){ if(cot[boDau(t)]) vt[i]=1; });
    Object.keys(goc.mau).forEach(function(s){ if(goc.mau[s].some(function(i){return vt[i];})) CO[s]=1; });
    (goc.banChay||[]).forEach(function(s,i){ if(!(s in HANG)) HANG[s]=i; });
  }
  function tai(){
    if(!daNap) daNap=Promise.all([nap('goi-y-mau.js'),nap('mau-dai-ly.js'),typeof CT_THANG==='undefined'?nap('ct-thang.js').catch(function(){}):0]).then(function(){
      return new Promise(function(ok){
        var xong=false,cb='_gy'+Date.now(),s=document.createElement('script');
        function ra(r){if(xong)return;xong=true;window[cb]=function(){};ok(r&&r.mau&&r.dl&&r.dl.length?r:MAU_DAI_LY_CHUP);}
        window[cb]=ra;s.onerror=function(){ra();};s.src=MAU_DL_URL+'?action=mauKhach&callback='+cb;document.head.appendChild(s);setTimeout(ra,5000);
      });
    }).catch(function(e){daNap=null;throw e;});
    return daNap;
  }
  function loc(p){
    var ds=GOI_Y_MAU.filter(function(m){
      if(p.id==='ngoi') return m.cn==='NGOI';
      return m.cn!=='NGOI'&&p.kc.indexOf(m.kc)>=0&&(!p.x||m.x===p.x)&&(!m.cn||p.cn.indexOf(m.cn)>=0)&&(!p.men||!m.men||p.men.indexOf(m.men)>=0);
    });
    function hang(m){return m.s in HANG?HANG[m.s]:9999;}
    return ds.sort(function(a,b){return (CO[b.s]||0)-(CO[a.s]||0)||hang(a)-hang(b);});
  }
  function ctM(m){ try{ return typeof ctCua==='function'?ctCua(m.s):null; }catch(e){ return null; } }
  function hangM(m){ return m.s in HANG?HANG[m.s]:9999; }
  var NHOM=[{id:'co',ten:'Có tại cửa hàng'},{id:'ban',ten:'Bán chạy'},{id:'ct',ten:'Giá tốt'},{id:'moi',ten:'Mẫu mới'},{id:'tat',ten:'Mẫu khác'}];
  var MAU=[{id:'',ten:'Mọi màu'},{id:'trang',ten:'Trắng'},{id:'kem',ten:'Kem, be'},{id:'xam',ten:'Xám'},{id:'go',ten:'Vân gỗ'},{id:'dam',ten:'Màu đậm'}];
  // mẫu không có tại cửa hàng: chỉ đưa mẫu còn hàng (có cờ c); ngói không có số tồn trong dữ liệu nên giữ nguyên
  function conHang(m){ return m.cn==='NGOI'||m.c===1||m.c===undefined; }
  function gia(m){return String(m.g).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' đ/'+(m.cn==='NGOI'?'viên':'m²');}
  function kichTen(m){return m.kc?m.kc.replace('x',' x ')+' cm':'';}

  // ---------- VẼ HÌNH ----------
  function taiHinh(u){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i);};i.onerror=function(){ok(null);};i.src=u;});}
  // lát thử mặt gạch vào ô (không méo hình, ron mảnh); mã chỉ có ảnh thực tế thì đặt trọn ảnh
  // Ảnh chụp viên gạch thật (anh/sp, chụp riêng từng viên trên nền trơn) làm ảnh chính, góc dưới phải là ô nhỏ mặt gạch để thấy rõ vân.
  // Không tải được ảnh thật thì lát mặt gạch như cũ.
  function veO(g,m,hinh,x,y,w,h){
    if(hinh.that) return veThat(g,hinh,x,y,w,h);
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=hinh.mat.filter(Boolean).length?'#C9CED5':'#EEF0F2';g.fillRect(x,y,w,h);
    var f=hinh.mat.filter(Boolean);
    if(f.length){
      var a=f[0].width/f[0].height, tw,th;
      if(a>0.9&&a<1.1){ tw=w/Math.max(2,Math.ceil(w/400)); th=tw/a; } else if(a<1){ th=h*0.82; tw=th*a; } else { tw=w*0.82; th=tw/a; }
      for(var r=0,yy=y;yy<y+h;r++,yy+=th) for(var c=0,xx=x;xx<x+w;c++,xx+=tw) g.drawImage(f[(r*2+c)%f.length],xx+1,yy+1,tw-2,th-2);
    } else if(hinh.anh){
      var k=Math.min(w/hinh.anh.width,h/hinh.anh.height), iw=hinh.anh.width*k, ih=hinh.anh.height*k; g.drawImage(hinh.anh,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
    }
    g.restore();g.strokeStyle='#C9CED5';g.lineWidth=2;g.strokeRect(x+1,y+1,w-2,h-2);
  }
  function veThat(g,hinh,x,y,w,h){
    var a=hinh.that, f=hinh.mat.filter(Boolean)[0];
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#ECEEF1';g.fillRect(x,y,w,h);
    var k=Math.min(w/a.width,h/a.height), iw=a.width*k, ih=a.height*k; g.drawImage(a,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
    if(f){
      var s=Math.round(Math.min(w,h)*0.3), bv=Math.max(4,Math.round(s*0.035)), le=Math.round(Math.min(w,h)*0.035), ox=x+w-s-le, oy=y+h-s-le;
      g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=s*0.08;g.fillStyle='#fff';g.fillRect(ox-bv,oy-bv,s+bv*2,s+bv*2);g.shadowBlur=0;g.shadowColor='transparent';
      var kf=Math.max(s/f.width,s/f.height), cw=s/kf, chh=s/kf; g.drawImage(f,(f.width-cw)/2,(f.height-chh)/2,cw,chh,ox,oy,s,s);
      var co=Math.max(13,Math.round(s*0.1)); g.font='bold '+co+'px Arial, sans-serif'; var tw=g.measureText('Mặt gạch').width+co;
      g.fillStyle='rgba(17,24,39,.78)';g.fillRect(ox-bv,oy-bv-co*1.6,tw,co*1.6);g.fillStyle='#fff';g.textBaseline='middle';g.fillText('Mặt gạch',ox-bv+co/2,oy-bv-co*0.8);g.textBaseline='top';
    }
    g.restore();g.strokeStyle='#C9CED5';g.lineWidth=2;g.strokeRect(x+1,y+1,w-2,h-2);
  }
  function chu(g,t,x,y,rong,co,dam,mau){ var s=co; do{ g.font=(dam?'bold ':'')+s+'px Arial, sans-serif'; if(g.measureText(t).width<=rong) break; s*=0.96; }while(s>14); g.fillStyle=mau; g.fillText(t,x,y); }
  function tep(cv,ten){return new Promise(function(ok){cv.toBlob(function(b){ok(b?new File([b],ten,{type:'image/jpeg'}):null);},'image/jpeg',0.88);});}
  function napHinhMau(m){ return Promise.all([Promise.all((m.f||[]).slice(0,1).map(taiHinh)),m.p?taiHinh(m.p):null]).then(function(r){
    if(r[1]) return {mat:r[0],anh:null,that:r[1]};
    return Promise.all((m.f||[]).slice(1).map(taiHinh)).then(function(them){ return {mat:r[0].concat(them),anh:null}; });   // không có ảnh thật: lát mặt gạch như cũ
  }); }
  function veQR(g,link,x,y,s){
    if(typeof qrcode!=='function'||!link) return false;
    var q=qrcode(0,'M');q.addData(link);q.make();var n=q.getModuleCount(),o=s/(n+4);g.fillStyle='#fff';g.fillRect(x,y,s,s);g.fillStyle='#111';
    for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))g.fillRect(x+(c+2)*o,y+(r+2)*o,o+0.4,o+0.4);return true;
  }
  // chân hình: cửa hàng, địa chỉ, số gọi/Zalo, mã QR (quét hoặc nhấn giữ trong Zalo là mở trang chọn gạch gắn cửa hàng)
  function veChan(g,o,y,W,H){
    var q=o.link?170:0; g.fillStyle='#1F2937';g.fillRect(0,y,W,H); g.textBaseline='top';
    var co=veQR(g,o.link,W-q-28,y+(H-q)/2,q), rong=W-64-(co?q+30:0), yy=y+26;
    chu(g,'Xem mẫu thật: '+o.cuaHang,32,yy,rong,36,true,'#fff');yy+=50;
    if(o.diaChi){chu(g,o.diaChi,32,yy,rong,27,false,'#D1D5DB');yy+=40;}
    if(o.sdt){chu(g,'Gọi / Zalo: '+o.sdt,32,yy,rong,32,true,'#F3E2B3');yy+=46;}
    chu(g,'Giá niêm yết tham khảo'+(co?'. Nhấn giữ mã QR để xem thêm mẫu':''),32,yy,rong,22,false,'#A9A9A9');
  }
  function veTong(ds,p,o,hinh){
    var W=1080,L=32,K=24,n=ds.length,cot=n===1?1:2,ow=(W-L*2-K*(cot-1))/cot,oh=n===1?760:ow*0.86,tt=146,DAU=130,CH=232;
    var le=n>1&&n%2===1, hang=Math.ceil(n/cot), H=DAU+hang*(oh+tt+K)+8+CH, cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='top';g.fillStyle='#E81A21';g.fillRect(32,34,8,66);
    chu(g,'Gợi ý '+(p.id==='ngoi'?'ngói':'gạch '+p.ten.charAt(0).toLowerCase()+p.ten.slice(1)),58,32,W-90,48,true,'#111827');
    chu(g,n+' mẫu'+(o.khach?' gửi '+o.khach:'')+(ds.some(function(m){return CO[m.s];})?' · có mẫu xem tại cửa hàng':''),58,86,W-90,26,false,'#5B6472');
    ds.forEach(function(m,i){
      var cuoi=le&&i===n-1, w=ow, x=cuoi?(W-ow)/2:L+(i%cot)*(ow+K), y=DAU+Math.floor(i/cot)*(oh+tt+K);
      veO(g,m,hinh[i],x,y,w,oh);
      if(CO[m.s]){g.fillStyle='#0A6B49';g.fillRect(x+14,y+14,168,42);g.font='bold 24px Arial, sans-serif';g.fillStyle='#fff';g.fillText('Có mẫu thật',x+26,y+22);}
      chu(g,m.t,x,y+oh+12,w,34,true,'#111827');
      var phu=[kichTen(m),(m.n||[])[0]].filter(Boolean).join(' · ');if(phu)chu(g,phu,x,y+oh+54,w,26,false,'#5B6472');
      chu(g,gia(m),x,y+oh+(phu?90:54),w,34,true,'#E81A21');
    });
    veChan(g,o,H-CH,W,CH); return tep(cv,'goi-y-mau.jpg');
  }
  // Một mẫu = một ảnh: mảng lát nhiều viên + dải thông tin đáy kiểu Sale Tool (không logo), thêm cửa hàng và QR
  function veMot(m,o,hinh){
    var W=1080,HI=1000,CH=236,cv=document.createElement('canvas');cv.width=W;cv.height=HI+CH;var g=cv.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,W,HI+CH);
    veO(g,m,hinh,0,0,W,HI); g.fillStyle='#2A2A2A';g.fillRect(0,HI,W,CH);g.fillStyle='#3C3C3C';g.fillRect(0,HI,W,1);g.textBaseline='top';
    var q=o.link?176:0,co=veQR(g,o.link,W-q-30,HI+(CH-q)/2,q),R=W-64-(co?q+30:0),y=HI+24;
    chu(g,m.t,32,y,R,50,true,'#FFFFFF'); var rt=g.measureText(m.t).width; if(m.kc&&rt+250<R) chu(g,kichTen(m),32+rt+24,y+12,R-rt-24,36,false,'#A9A9A9');
    y+=64; g.font='34px Arial, sans-serif';g.fillStyle='#A9A9A9';g.fillText('Giá niêm yết',32,y+4);var rg=g.measureText('Giá niêm yết').width; chu(g,gia(m),32+rg+18,y,R-rg-18,42,true,'#F3E2B3');
    y+=62; chu(g,(CO[m.s]?'Có mẫu thật tại ':'Đặt qua cửa hàng ')+o.cuaHang+(o.sdt?' · '+o.sdt:''),32,y,R,30,true,'#FFFFFF'); y+=42;
    if(o.diaChi) chu(g,o.diaChi,32,y,R,26,false,'#A9A9A9');
    return tep(cv,m.t.replace(/[^A-Za-z0-9]+/g,'-')+(m.kc?'-'+m.kc:'')+'.jpg');
  }
  function chiaSeDuoc(fs){ try{ return !!(navigator.share&&navigator.canShare&&navigator.canShare({files:fs})); }catch(e){ return false; } }
  // Mở trong Zalo/Facebook: trình duyệt nhúng thường không có bảng chia sẻ ảnh -> chuyển sang Chrome, giữ nguyên mẫu đã chọn
  var UA=navigator.userAgent||'', AND=/Android/i.test(UA), DT=/Android|iPhone|iPad|iPod/i.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1), NHUNG=/Zalo|FBAN|FBAV|Instagram|; wv\)/i.test(UA);
  function coChiaSe(){ try{ return !!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'a.jpg',{type:'image/jpeg'})]})); }catch(e){ return false; } }
  function moChrome(url,bao){
    var roi=false; function an(){roi=true;} document.addEventListener('visibilitychange',an,{once:true});
    if(AND){
      location.href='googlechrome://navigate?url='+encodeURIComponent(url);
      setTimeout(function(){ if(roi||document.hidden) return; location.href='intent://'+url.replace(/^https?:\/\//,'')+'#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.android.chrome;end'; },1200);
    } else location.href='x-safari-'+url;
    setTimeout(function(){ if(!roi&&!document.hidden) bao('Nếu Chrome chưa mở: bấm dấu ⋮ góc trên, chọn "Mở bằng trình duyệt"'); },2800);
  }
  // máy tính: bảng chia sẻ của Windows/Mac không có Zalo -> chép ảnh (PNG) để dán Ctrl+V vào Zalo PC
  function chepAnh(f){ return new Promise(function(ok,loi){ var i=new Image(),u=URL.createObjectURL(f); i.onload=function(){ var c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);URL.revokeObjectURL(u); c.toBlob(function(b){ if(!b||!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write) return loi(); navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(ok,loi); },'image/png'); }; i.onerror=loi; i.src=u; }); }
  function taiVe(fs){ fs.forEach(function(f,i){setTimeout(function(){var a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},5000);},i*350);}); }

  // Nhớ mẫu đang chọn (12 giờ): điện thoại tắt trang khi qua Zalo thì vào lại vẫn còn mẫu đã chọn
  function khoaNhap(k){ return k||('gy:'+location.pathname+location.hash.split('.').slice(0,2).join('.')); }
  function docNhap(k){ try{ var n=JSON.parse(localStorage.getItem(khoaNhap(k))||'null'); if(n&&n.chon&&n.chon.length&&Date.now()-n.t<12*3600e3) return n; }catch(e){} return null; }
  function ghiNhap(k,v){ try{ if(v) localStorage.setItem(khoaNhap(k),JSON.stringify(v)); else localStorage.removeItem(khoaNhap(k)); }catch(e){} }
  // o: {el, d, chIdx, can, hinh:{cuaHang,diaChi,sdt,link,khach}, tin(ds,p), guiTin(tin), nutTin, bao, chep, daGui(ds,kieu), moZalo()}
  // Luồng nhanh: chạm mẫu -> ảnh vẽ ngầm -> bấm "Gửi Zalo" là mở bảng chia sẻ (chỉ gửi ảnh, không kèm chữ: Zalo Android nhận đủ ảnh)
  function mo(o){
    napCss(); o.el.classList.add('gy'); o.el.innerHTML='<p class="gy-p">Đang tìm mẫu…</p>';
    var cu=document.getElementById('gy-thanh'); if(cu) cu.remove(); document.body.classList.remove('gy-chon');
    var qr=typeof qrcode==='function'?Promise.resolve():nap('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js').catch(function(){});
    tai().then(function(goc){
      ap(goc,o.d,o.chIdx);
      var can=o.can||'',ph=[]; if(/Ngói/.test(can)) ph.push(NGOI); if(/Gạch|Keo/.test(can)||!ph.length) ph=ph.concat(PHONG);
      var p=ph[ph.length>1&&ph[0]===NGOI&&/Gạch/.test(can)?1:0], chon=[], tro=0, hien=6, tim='', nhom='', mauLoc='', kcLoc='', KHO={}, tepGop=null, lanGop=0;
      function mau(s){return GOI_Y_MAU.filter(function(m){return m.s===s;})[0];}
      function lay(){return chon.map(mau).filter(Boolean);}
      function danhSach(){
        var t=boDau(tim).replace(/ /g,'');
        if(t) return GOI_Y_MAU.filter(function(m){return boDau(m.t+m.kc).replace(/ /g,'').indexOf(t)>=0;}).sort(function(a,b){return (CO[b.s]||0)-(CO[a.s]||0);});
        var ds=loc(p).filter(function(m){ return (!mauLoc||m.gm===mauLoc)&&(!kcLoc||m.kc===kcLoc); });
        if(nhom==='co') return ds.filter(function(m){return CO[m.s];});
        ds=ds.filter(function(m){return !CO[m.s]&&conHang(m);});   // các nhóm khác: chỉ mẫu cửa hàng CHƯA có, còn hàng
        if(nhom==='ban') return ds.filter(function(m){return hangM(m)<300;}).sort(function(a,b){return hangM(a)-hangM(b);});
        if(nhom==='ct') return ds.filter(ctM).sort(function(a,b){return (ctM(a)[0]-ctM(b)[0])||hangM(a)-hangM(b);});
        if(nhom==='moi') return ds.filter(function(m){return m.mm;});
        return ds;
      }
      function demNhom(id){ var g=nhom; nhom=id; var n=danhSach().length; nhom=g; return n; }
      function nhan(m){ var c=ctM(m),h=hangM(m); return CO[m.s]?'<i>Có mẫu</i>':(c?'<i class="ct">'+(c[0]===1?'Giá tốt':'Xả kho')+'</i>':h<100?'<i class="bc">Bán chạy</i>':m.mm?'<i class="moi">Mới</i>':''); }
      var kep=DT&&NHUNG&&!coChiaSe()&&o.linkChrome; if(o.chonSan&&o.chonSan.length) chon=o.chonSan.filter(mau).slice(0,TOI_DA);
      else { var nh=docNhap(o.khoa); if(nh){ chon=nh.chon.filter(mau).slice(0,TOI_DA); if(nh.nhom) nhom=nh.nhom; if(ph[nh.p]) p=ph[nh.p]; if(nh.kc) kcLoc=nh.kc; } }
      o.el.innerHTML=(kep?'<div class="gy-kep"><b>Muốn gửi hình thẳng qua Zalo?</b><p>Trang đang mở trong Zalo nên chưa gửi thẳng được. Bấm nút dưới là xong, chỉ một lần.</p><button type="button" class="gy-b chinh" data-chrome>Mở bằng Chrome</button></div>':'')+'<div class="gy-tab" role="tablist" aria-label="Nhóm mẫu" id="gy-nhom"></div><div class="gy-loc"><label><span>Dùng cho</span><select id="gy-p">'+ph.map(function(x,i){return '<option value="'+i+'">'+x.ten+'</option>';}).join('')+'</select></label><label><span>Kích thước (cm)</span><select id="gy-kc"></select></label><label><span>Màu</span><select id="gy-mau">'+MAU.map(function(x){return '<option value="'+x.id+'">'+x.ten+'</option>';}).join('')+'</select></label><label class="gy-tim-o"><span>Tìm mã</span><input class="gy-tim" type="search" placeholder="Nhập mã gạch" autocomplete="off"></label></div><div id="gy-luoi"></div>';
      var luoi=o.el.querySelector('#gy-luoi'), otim=o.el.querySelector('.gy-tim');
      var sp=o.el.querySelector('#gy-p'), sm=o.el.querySelector('#gy-mau'), sk=o.el.querySelector('#gy-kc'); sp.value=String(ph.indexOf(p));
      // ô Kích thước: các cỡ hợp với chỗ dùng đang chọn, kèm số mẫu; ngói không có cỡ
      function veKc(){ var kcs=p.kc||[]; if(kcLoc&&kcs.indexOf(kcLoc)<0) kcLoc=''; var g=kcLoc,ds={};
        kcs.forEach(function(k){ kcLoc=k; ds[k]=demNhom(nhom||'ban'); }); kcLoc=g;
        sk.innerHTML='<option value="">Mọi cỡ</option>'+kcs.map(function(k){return '<option value="'+k+'"'+(ds[k]||k===kcLoc?'':' disabled')+'>'+k.replace('x',' x ')+' ('+ds[k]+')</option>';}).join('');
        sk.value=kcLoc; sk.disabled=!kcs.length; }
      sp.onchange=function(){p=ph[+sp.value];kcLoc='';hien=6;tim=otim.value='';veLuoi();};
      sk.onchange=function(){kcLoc=sk.value;hien=6;tim=otim.value='';veLuoi();};
      sm.onchange=function(){mauLoc=sm.value;hien=6;veLuoi();};
      var kc=o.el.querySelector('[data-chrome]'); if(kc) kc.onclick=function(){moChrome(o.linkChrome(chon),o.bao);};
      otim.oninput=function(){tim=otim.value;hien=6;veLuoi();};
      // ---- lưới mẫu
      function veLuoi(){
        sm.disabled=p.id==='ngoi';
        if(!nhom) nhom=demNhom('co')?'co':'ban';
        var thang=typeof CT_THANG!=='undefined'&&ctConHan()?CT_THANG.thang.split('/')[0]:'';
        o.el.querySelector('#gy-nhom').innerHTML=NHOM.filter(function(x){return x.id!=='ct'||thang;}).map(function(x){var n=demNhom(x.id),on=!tim&&x.id===nhom;return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" data-nhom="'+x.id+'"'+(n||x.id==='co'?'':' disabled')+'>'+x.ten+(x.id==='ct'?' T'+thang:'')+' <span>'+n+'</span></button>';}).join('');
        [].forEach.call(o.el.querySelectorAll('[data-nhom]'),function(b){b.onclick=function(){nhom=b.dataset.nhom;hien=6;tim=otim.value='';veLuoi();};});
        veKc(); var ds=danhSach();
        luoi.innerHTML=(tim?'':'<p class="gy-p">'+(nhom==='co'?(ds.length?'Mẫu đang trưng bày tại cửa hàng. Chạm mẫu để chọn.':'Cửa hàng chưa có mẫu loại này. Mình xem nhóm Bán chạy nhé.'):'Mẫu cửa hàng <b>chưa có mẫu thật</b>, kho <b>còn hàng</b>, đặt qua cửa hàng được. Khách thích mẫu nào chưa có mẫu thật, chọn rồi bấm ⋯ → Nhờ em Linh gửi mẫu.')+'</p>')
          +(ds.length?'<div class="gy-mau">'+ds.slice(0,hien).map(function(m){return '<button type="button" class="gy-m" data-s="'+m.s+'"><span class="gy-h"><img loading="lazy" alt="" src="'+(m.p||m.f&&m.f[0]||m.a)+'">'+nhan(m)+'</span><b>'+esc(m.t)+'</b>'+(m.kc?'<small class="gy-kc">'+m.kc.replace('x',' x ')+' cm</small>':'')+'<strong>'+gia(m)+'</strong>'+(CO[m.s]?'':'<em class="chua">Chưa có mẫu tại cửa hàng</em>')+'</button>';}).join('')+'</div>':'<p class="gy-p">Không thấy mẫu nào.</p>')
          +(ds.length>hien?'<button type="button" class="gy-b" data-them>Xem thêm (còn '+(ds.length-hien)+')</button>':'')+(nhom!=='co'&&!tim&&typeof GOI_Y_TON!=='undefined'&&GOI_Y_TON?'<p class="gy-p gy-nho">Còn hàng theo tồn kho ngày '+esc(String(GOI_Y_TON).split(' ')[0])+'. Đại lý kiểm lại trước khi báo khách.</p>':'');
        [].forEach.call(luoi.querySelectorAll('[data-s]'),function(b){b.onclick=function(){bat(b.dataset.s);};});
        var t=luoi.querySelector('[data-them]'); if(t) t.onclick=function(){hien+=8;veLuoi();};
        danhDau();
      }
      function danhDau(){[].forEach.call(luoi.querySelectorAll('[data-s]'),function(b){var i=chon.indexOf(b.dataset.s);b.classList.toggle('on',i>=0);b.setAttribute('aria-pressed',i>=0);b.querySelector('.gy-h').setAttribute('data-n',i>=0?i+1:'');});}
      function bat(s){
        var i=chon.indexOf(s); if(i>=0) chon.splice(i,1); else if(chon.length>=TOI_DA){o.bao('Chọn tối đa '+TOI_DA+' mẫu mỗi lần gửi');return;} else {chon.push(s);chuanBi(s);}
        tepGop=null; tro=0; danhDau(); veThanh();
      }
      // ---- vẽ ngầm từng ảnh, nhớ lại: chọn tới đâu sẵn tới đó
      function chuanBi(s){
        if(KHO[s]) return; KHO[s]={st:'dang'}; var m=mau(s);
        Promise.all([napHinhMau(m),qr]).then(function(r){return veMot(m,o.hinh,r[0]);}).then(function(f){KHO[s]=f?{st:'xong',f:f}:{st:'loi'};veThanh();}).catch(function(){KHO[s]={st:'loi'};veThanh();});
      }
      function tepSan(){return chon.map(function(s){return KHO[s]&&KHO[s].f;}).filter(Boolean);}
      // ---- thanh gửi ở đáy
      function veThanh(){
        ghiNhap(o.khoa, chon.length?{t:Date.now(),chon:chon,nhom:nhom,p:ph.indexOf(p),kc:kcLoc}:null);
        var t=document.getElementById('gy-thanh'); document.body.classList.toggle('gy-chon',chon.length>0);
        if(!chon.length){ if(t) t.remove(); return; }
        if(!t){ t=document.createElement('div');t.id='gy-thanh';t.className='gy gy-thanh'; t.innerHTML='<div><button type="button" class="gy-b" id="gy-them" aria-label="Thêm lựa chọn">⋯</button><button type="button" class="gy-b" id="gy-tai">Tải ảnh</button><button type="button" class="gy-b chinh" id="gy-hinh"></button></div>'; document.body.appendChild(t);
          t.querySelector('#gy-hinh').onclick=function(){ if(!DT){ var f=tepSan(); if(!f.length) return; var i=Math.min(tro,f.length-1); chepAnh(f[i]).then(function(){ o.bao('Đã chép ảnh '+(i+1)+'/'+f.length+'. Mở Zalo PC, bấm Ctrl+V rồi Enter'+(i+1<f.length?'. Bấm lại để chép ảnh tiếp':'')); if(i===0) ghi('chep'); tro=i+1>=f.length?0:i+1; veThanh(); }).catch(function(){ o.bao('Máy chưa cho chép ảnh, mình bấm Tải ảnh rồi kéo ảnh vào Zalo'); }); return; } if(kep) moChrome(o.linkChrome(chon),o.bao); else gui(tepSan(),'hinh'); }; t.querySelector('#gy-tai').onclick=function(){var f=tepSan();if(f.length){taiVe(f);ghi('tai');o.bao('Đang tải '+f.length+' ảnh về máy');}}; t.querySelector('#gy-them').onclick=moThem; }
        var dang=chon.filter(function(s){return !KHO[s]||KHO[s].st==='dang';}).length,n=tepSan().length,b=t.querySelector('#gy-hinh');
        b.disabled=dang>0||!n; t.querySelector('#gy-tai').disabled=dang>0||!n; b.textContent=!DT?(dang?'Đang vẽ '+n+'/'+chon.length+'…':'Chép ảnh '+(Math.min(tro,n-1)+1)+'/'+n+' để dán Zalo'):kep?'Mở Chrome để gửi':dang?'Đang vẽ '+n+'/'+chon.length+'…':n?'Gửi Zalo '+n+' ảnh':'Chưa vẽ được'; if(kep) b.disabled=false;
      }
      function ghi(kieu){ if(o.daGui) o.daGui(lay(),kieu); }
      function gui(fs,kieu){
        if(!fs||!fs.length) return;
        if(chiaSeDuoc(fs)) navigator.share({files:fs}).then(function(){ghi(kieu);xongGui();}).catch(function(e){ if(e&&e.name!=='AbortError') luu(fs,kieu); });
        else luu(fs,kieu);
      }
      function xongGui(){ chon=[];danhDau();veThanh();o.bao('Dạ đã gửi. Mình chọn mẫu khác để gửi tiếp'); }
      // ---- lựa chọn phụ
      function moThem(){
        var d=document.createElement('div');d.className='gy gy-lop';
        d.innerHTML='<div class="gy-the"><h4>Đã chọn '+chon.length+' mẫu</h4><button type="button" class="gy-b" data-gop>Gộp thành 1 hình rồi gửi</button><button type="button" class="gy-b" data-tin>'+esc(o.nutTin)+'</button>'+(o.xinMau&&lay().some(function(m){return !CO[m.s];})?'<button type="button" class="gy-b xin" data-xin>Nhờ em Linh gửi mẫu thật ('+lay().filter(function(m){return !CO[m.s];}).length+' mẫu)</button>':'')+'<button type="button" class="gy-b" data-bo>Bỏ chọn hết</button><button type="button" class="gy-b" data-dong>Đóng</button></div>';
        document.body.appendChild(d); function dong(){d.remove();} d.onclick=function(e){if(e.target===d)dong();}; d.querySelector('[data-dong]').onclick=dong;
        var xi=d.querySelector('[data-xin]'); if(xi) xi.onclick=function(){ dong(); var ds=lay().filter(function(m){return !CO[m.s];}); o.xinMau(ds.map(function(m){return m.t+(m.kc?' '+m.kc:'');}).join(', ')); };
        d.querySelector('[data-bo]').onclick=function(){dong();chon=[];danhDau();veThanh();};
        d.querySelector('[data-tin]').onclick=function(){dong();var n=lay();o.guiTin(o.tin(n,p));ghi('tin');};
        var g=d.querySelector('[data-gop]'),lanNay=++lanGop; g.disabled=true; g.textContent='Đang gộp hình…';
        Promise.all([Promise.all(lay().map(napHinhMau)),qr]).then(function(r){return veTong(lay(),p,o.hinh,r[0]);}).then(function(f){ if(lanNay!==lanGop||!f) return; tepGop=f; g.disabled=false; g.textContent='Gộp thành 1 hình rồi gửi'; }).catch(function(){g.textContent='Chưa gộp được hình';});
        g.onclick=function(){ if(tepGop){ var f=tepGop; dong(); gui([f],'gop'); } };
      }
      // không chia sẻ thẳng được (mở trong Zalo, máy tính): hiện ảnh để lưu rồi gửi
      function luu(fs,kieu){
        var d=document.createElement('div');d.className='gy gy-lop';
        d.innerHTML='<div class="gy-the"><h4>Lưu ảnh rồi gửi khách</h4><p class="gy-p">Nhấn giữ vào ảnh, chọn <b>Lưu</b>, hoặc bấm Tải ảnh. Muốn gửi thẳng: mở link này bằng Chrome hoặc Safari.</p><button type="button" class="gy-b chinh" data-tai>Tải '+fs.length+' ảnh</button>'+(o.moZalo?'<button type="button" class="gy-b" data-zalo>Mở Zalo khách</button>':'')+fs.map(function(f,i){return '<img class="gy-anh" alt="Ảnh '+(i+1)+'" data-i="'+i+'">';}).join('')+'<button type="button" class="gy-b" data-dong>Đóng</button></div>';
        document.body.appendChild(d);
        fs.forEach(function(f,i){var r=new FileReader();r.onload=function(){d.querySelector('[data-i="'+i+'"]').src=r.result;};r.readAsDataURL(f);});   // data URL: nhấn giữ lưu được cả trong Zalo
        d.querySelector('[data-tai]').onclick=function(){taiVe(fs);}; if(o.moZalo) d.querySelector('[data-zalo]').onclick=function(){o.moZalo();};
        d.querySelector('[data-dong]').onclick=function(){d.remove();}; d.onclick=function(e){if(e.target===d)d.remove();};
        ghi(kieu);
      }
      veLuoi(); chon.forEach(chuanBi); veThanh(); if(chon.length) o.el.scrollIntoView();
    }).catch(function(){o.el.innerHTML='<p class="gy-p">Chưa tải được mẫu.</p><button type="button" class="gy-b" data-lai>Tải lại</button>';o.el.querySelector('[data-lai]').onclick=function(){mo(o);};});
  }
  // gỡ thanh gửi khi trang đóng phần gợi ý
  function dong(){ var t=document.getElementById('gy-thanh'); if(t) t.remove(); document.body.classList.remove('gy-chon'); }
  return {mo:mo,gia:gia,dong:dong,coNhap:function(k){return !!docNhap(k);}};
})();
