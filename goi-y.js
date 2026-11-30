// Gợi ý mẫu gửi khách: dùng ở trang đại lý (viec.html) và trang chào công trình. Dữ liệu chỉ tải khi mở.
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
  var NGOI={id:'ngoi',ten:'Ngói'}, TOI_DA=5;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function boDau(s){return String(s||'').replace(/​/g,'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
  function nap(f){return new Promise(function(ok,loi){var s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=loi;document.head.appendChild(s);});}
  function napCss(){ if(document.getElementById('goi-y-css')) return; var l=document.createElement('link');l.id='goi-y-css';l.rel='stylesheet';l.href='goi-y.css';document.head.appendChild(l); }
  var daNap=null,CO={},HANG={};
  function ap(goc,d,chIdx){   // mẫu đang trưng bày tại đúng cửa hàng; cột không ghi cửa hàng = mọi cửa hàng của đại lý
    CO={};HANG={}; if(!goc||!goc.mau||!goc.dl) return;
    var cot={}; (d&&d.mau||[]).forEach(function(m){ if(!m.ch||m.ch.indexOf(chIdx)>=0) cot[boDau(m.ten)]=1; });
    var vt={}; goc.dl.forEach(function(t,i){ if(cot[boDau(t)]) vt[i]=1; });
    Object.keys(goc.mau).forEach(function(s){ if(goc.mau[s].some(function(i){return vt[i];})) CO[s]=1; });
    (goc.banChay||[]).forEach(function(s,i){ if(!(s in HANG)) HANG[s]=i; });
  }
  function tai(){
    if(!daNap) daNap=Promise.all([nap('goi-y-mau.js'),nap('mau-dai-ly.js')]).then(function(){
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
  function gia(m){return String(m.g).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' đ/'+(m.cn==='NGOI'?'viên':'m²');}
  function kichTen(m){return m.kc?m.kc.replace('x',' x ')+' cm':'';}

  // ---------- VẼ HÌNH ----------
  function taiHinh(u){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i);};i.onerror=function(){ok(null);};i.src=u;});}
  // lát thử mặt gạch vào ô (không méo hình, ron mảnh); mã chỉ có ảnh thực tế thì đặt trọn ảnh
  function veO(g,m,hinh,x,y,w,h){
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
  function chu(g,t,x,y,rong,co,dam,mau){ var s=co; do{ g.font=(dam?'bold ':'')+s+'px Arial, sans-serif'; if(g.measureText(t).width<=rong) break; s*=0.96; }while(s>14); g.fillStyle=mau; g.fillText(t,x,y); }
  function dongChu(g,t,rong){ var ds=[],cur=''; String(t).split(' ').forEach(function(w){ var thu=cur?cur+' '+w:w; if(g.measureText(thu).width>rong&&cur){ds.push(cur);cur=w;} else cur=thu; }); if(cur) ds.push(cur); return ds; }
  function tep(cv,ten){return new Promise(function(ok){cv.toBlob(function(b){ok(b?new File([b],ten,{type:'image/jpeg'}):null);},'image/jpeg',0.88);});}
  function napHinhMau(m){ return Promise.all([Promise.all((m.f||[]).map(taiHinh)),(m.f&&m.f.length)||!m.p?null:taiHinh(m.p)]).then(function(r){return {mat:r[0],anh:r[1]};}); }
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
  function veMot(m,o,hinh){
    var W=1080,HI=860,CH=420,cv=document.createElement('canvas');cv.width=W;cv.height=HI+CH;var g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,HI+CH);
    veO(g,m,hinh,0,0,W,HI);g.textBaseline='top';var y=HI+20;
    chu(g,m.t,32,y,W-64,50,true,'#111827');y+=62;
    chu(g,[kichTen(m)].concat(m.n||[]).filter(Boolean).slice(0,4).join(' · '),32,y,W-64,30,false,'#5B6472');y+=44;
    chu(g,'Giá niêm yết '+gia(m),32,y,W-64,38,true,'#E81A21');
    veChan(g,o,HI+CH-232,W,232); return tep(cv,m.t.replace(/[^A-Za-z0-9]+/g,'-')+(m.kc?'-'+m.kc:'')+'.jpg');
  }
  function chiaSeDuoc(fs){ try{ return !!(navigator.share&&navigator.canShare&&navigator.canShare({files:fs})); }catch(e){ return false; } }

  // o: {el, d, chIdx, can, khach, hinh:{cuaHang,diaChi,sdt,link,khach}, tin(ds,p), guiTin(tin), nutTin, bao, loi, daGui(ds,kieu), moZalo()}
  function mo(o){
    napCss(); o.el.classList.add('gy'); o.el.innerHTML='<p class="gy-p">Đang tìm mẫu…</p>';
    var qr=typeof qrcode==='function'?Promise.resolve():nap('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js').catch(function(){});
    tai().then(function(goc){
      ap(goc,o.d,o.chIdx);
      var can=o.can||'',ph=[]; if(/Ngói/.test(can)) ph.push(NGOI); if(/Gạch|Keo/.test(can)||!ph.length) ph=ph.concat(PHONG);
      var p=ph[ph.length>1&&ph[0]===NGOI&&/Gạch/.test(can)?1:0], chon=[], hien=4, lan=0, tepTong=null, tepLe=null;
      function coMau(m){return !!CO[m.s];}
      // chọn sẵn 3 mẫu khác màu nhau trong nhóm bán chạy có tại cửa hàng, đưa lên đầu cho dễ thấy
      var dau=[];
      function goiSan(ds){ if(ds.some(function(m){return m.f&&m.f.length;})) ds=ds.filter(function(m){return m.f&&m.f.length;}); var co=ds.filter(coMau).slice(0,20), nhom=co.length>=3?co:ds.slice(0,20), mau={}, r=[]; nhom.forEach(function(m){ var c=((m.n||[]).join(' ').match(/màu (\S+)/)||[])[1]||m.t.split(' ')[0]; if(r.length<3&&!mau[c]){mau[c]=1;r.push(m.s);} }); nhom.forEach(function(m){ if(r.length<3&&r.indexOf(m.s)<0) r.push(m.s); }); dau=r.slice(); return r; }
      function ve(){
        var ds=loc(p); if(!chon.length) chon=goiSan(ds); ds=ds.filter(function(m){return dau.indexOf(m.s)>=0;}).concat(ds.filter(function(m){return dau.indexOf(m.s)<0;})); var co=ds.filter(coMau).length;
        o.el.innerHTML='<div class="gy-chips" role="group" aria-label="Khu vực">'+ph.map(function(q,i){return '<button type="button" class="gy-chip'+(q===p?' on':'')+'" data-p="'+i+'">'+q.ten+'</button>';}).join('')+'</div>'
          +(ds.length?'<p class="gy-p">'+(co?'<b>'+co+' mẫu có sẵn tại cửa hàng</b>. Chạm để chọn, tối đa '+TOI_DA+'.':'Cửa hàng chưa có mẫu loại này, đây là mẫu bán chạy. Chạm để chọn, tối đa '+TOI_DA+'.')+'</p><div class="gy-mau">'
          +ds.slice(0,hien).map(function(m){return '<button type="button" class="gy-m" data-s="'+m.s+'"><span class="gy-h"><img loading="lazy" alt="" src="'+(m.f&&m.f[0]||m.p||m.a)+'">'+(CO[m.s]?'<i>Có mẫu</i>':'')+'</span><b>'+esc(m.t)+'</b><small>'+(m.kc?m.kc+' cm':'')+'</small><strong>'+gia(m)+'</strong>'+((m.n||[]).length?'<em>'+esc(m.n[0])+'</em>':'')+'</button>';}).join('')+'</div>'
          +(ds.length>hien?'<button type="button" class="gy-b" data-them>Xem thêm mẫu (còn '+(ds.length-hien)+')</button>':'')
          +'<div class="gy-gui"><h4>Gửi khách <span id="gy-dem"></span></h4><div id="gy-xem"></div><button type="button" class="gy-b chinh" id="gy-hinh">Gửi hình qua Zalo</button><div class="gy-hai"><button type="button" class="gy-b" id="gy-le">Gửi từng hình</button><button type="button" class="gy-b" id="gy-gui">'+esc(o.nutTin)+'</button></div><p class="gy-p" id="gy-hd">Tin nhắn kèm theo được chép sẵn: gửi hình xong, giữ ô chat rồi bấm Dán.</p><details><summary>Xem tin nhắn</summary><pre id="gy-tin"></pre></details></div>':'<p class="gy-p">Chưa có mẫu phù hợp.</p>');
        each('[data-p]',function(b){b.onclick=function(){p=ph[+b.dataset.p];hien=4;chon=[];ve();};});
        each('[data-them]',function(b){b.onclick=function(){hien+=6;ve();};});
        each('[data-s]',function(b){b.onclick=function(){var s=b.dataset.s,i=chon.indexOf(s);if(i>=0)chon.splice(i,1);else if(chon.length<TOI_DA)chon.push(s);else{o.bao('Chọn tối đa '+TOI_DA+' mẫu');return;}cap();};});
        
        if(!ds.length) return;
        q('#gy-gui').onclick=function(){var n=lay();o.guiTin(o.tin(n,p));if(o.daGui)o.daGui(n,'tin');};
        q('#gy-hinh').onclick=function(){gui(tepTong?[tepTong]:null,'hinh');};
        q('#gy-le').onclick=function(){gui(tepLe,'tung-hinh');};
        cap();
      }
      function q(s){return o.el.querySelector(s);}
      function each(s,f){[].forEach.call(o.el.querySelectorAll(s),f);}
      function lay(){return chon.map(function(s){return GOI_Y_MAU.filter(function(m){return m.s===s;})[0];}).filter(Boolean);}
      function cap(){
        each('[data-s]',function(b){var on=chon.indexOf(b.dataset.s)>=0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
        var n=lay(); q('#gy-dem').textContent=n.length+' mẫu'; q('#gy-tin').textContent=n.length?o.tin(n,p):'Chưa chọn mẫu nào.';
        q('#gy-gui').disabled=!n.length; tepTong=tepLe=null; q('#gy-hinh').disabled=q('#gy-le').disabled=true;
        if(!n.length){q('#gy-xem').innerHTML='';return;}
        q('#gy-hinh').textContent='Đang tạo hình…'; var lanNay=++lan;
        // vẽ sẵn ngay khi chọn: lúc bấm gửi không phải chờ (trình duyệt chỉ cho chia sẻ ngay trong lúc bấm)
        setTimeout(function(){ if(lanNay!==lan) return;
          Promise.all([Promise.all(n.map(napHinhMau)),qr]).then(function(r){ if(lanNay!==lan) return; return Promise.all([veTong(n,p,o.hinh,r[0]),Promise.all(n.map(function(m,i){return veMot(m,o.hinh,r[0][i]);}))]); })
          .then(function(r){ if(!r||lanNay!==lan) return; tepTong=r[0]; tepLe=r[1].filter(Boolean); xem(); })
          .catch(function(){ if(lanNay===lan) q('#gy-hinh').textContent='Chưa tạo được hình'; });
        },250);
      }
      var url=null;
      function xem(){
        if(url) URL.revokeObjectURL(url); url=URL.createObjectURL(tepTong);
        q('#gy-xem').innerHTML='<img class="gy-anh" alt="Hình gợi ý gửi khách" src="'+url+'">';
        q('#gy-hinh').disabled=q('#gy-le').disabled=false; q('#gy-hinh').textContent='Gửi hình qua Zalo'; q('#gy-le').textContent='Gửi từng hình ('+tepLe.length+')';
      }
      function gui(fs,kieu){
        if(!fs||!fs.length) return; var n=lay(),tin=o.tin(n,p); o.chep(tin);
        if(chiaSeDuoc(fs)){ navigator.share({files:fs}).then(function(){ if(o.daGui) o.daGui(n,kieu); o.bao('Đã gửi hình. Tin nhắn đã chép, giữ ô chat → Dán'); }).catch(function(e){ if(e&&e.name!=='AbortError') luu(fs,n,kieu); }); }
        else luu(fs,n,kieu);
      }
      // không chia sẻ thẳng được (mở trong Zalo, máy tính): lưu hình về máy rồi gửi trong Zalo
      function luu(fs,n,kieu){
        var d=document.createElement('div');d.className='gy gy-lop';
        d.innerHTML='<div class="gy-the"><h4>Lưu hình rồi gửi khách</h4><p class="gy-p">Nhấn giữ vào hình, chọn <b>Lưu hình</b> (hoặc bấm nút Tải). Xong mở Zalo khách, bấm biểu tượng hình để gửi.</p>'+fs.map(function(f,i){return '<img class="gy-anh" alt="Hình '+(i+1)+'" data-i="'+i+'">';}).join('')+'<button type="button" class="gy-b" data-tai>Tải '+(fs.length>1?fs.length+' hình':'hình')+'</button>'+(o.moZalo?'<button type="button" class="gy-b chinh" data-zalo>Mở Zalo khách</button>':'')+'<button type="button" class="gy-b" data-dong>Đóng</button></div>';
        document.body.appendChild(d);
        fs.forEach(function(f,i){var r=new FileReader();r.onload=function(){d.querySelector('[data-i="'+i+'"]').src=r.result;};r.readAsDataURL(f);});   // data URL: nhấn giữ lưu được cả trong Zalo
        d.querySelector('[data-tai]').onclick=function(){fs.forEach(function(f,i){setTimeout(function(){var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();},i*400);});};
        if(o.moZalo) d.querySelector('[data-zalo]').onclick=function(){o.moZalo();};
        d.querySelector('[data-dong]').onclick=function(){d.remove();}; d.onclick=function(e){if(e.target===d)d.remove();};
        if(o.daGui) o.daGui(n,kieu);
      }
      ve();
    }).catch(function(){o.el.innerHTML='<p class="gy-p">Chưa tải được mẫu.</p><button type="button" class="gy-b" data-lai>Tải lại</button>';o.el.querySelector('[data-lai]').onclick=function(){mo(o);};});
  }
  return {mo:mo,gia:gia};
})();
