// Gợi ý mẫu gửi khách (trang đại lý viec.html). Chỉ tải khi bấm mở.
// Nguồn: goi-y-mau.js (mẫu đang kinh doanh, giá lẻ niêm yết) + mẫu trưng bày từng cửa hàng và thứ tự bán chạy (app Quản lý mẫu).
var MAU_DL_URL='https://script.google.com/macros/s/AKfycbxeqnYKywzQqPH8dnpbQbmnvNBRndNNjkrtQNSKuVkYbVjsI107nIqsFIDnbc6QR5fWdQ/exec';
var GoiY=(function(){
  var PHONG=[
    {id:'khach',ten:'Phòng khách',kc:['60x60','80x80','60x120','100x100'],x:'p',cn:['LÁT_NỀN','ỐP_LÁT']},
    {id:'ngu',ten:'Phòng ngủ',kc:['60x60','80x80','15x60','20x80','20x120','60x120'],x:'p',cn:['LÁT_NỀN','ỐP_LÁT','GẠCH_GỖ']},
    {id:'bep',ten:'Nền bếp',kc:['60x60','80x80','30x60','40x80'],x:'p',cn:['LÁT_NỀN','ỐP_LÁT']},
    {id:'tuong',ten:'Tường bếp, WC',kc:['30x60','40x80','25x40','30x45','25x60'],cn:['ỐP_TƯỜNG','ỐP_LÁT']},
    {id:'wc',ten:'Nền WC',kc:['30x30','40x40','30x60','25x25'],x:'p',men:['MỜ'],cn:['LÁT_NỀN','ỐP_LÁT']},
    {id:'san',ten:'Sân, ban công',kc:['30x30','40x40','60x60','30x60','40x80'],x:'p',men:['MỜ'],cn:['LÁT_NỀN','ỐP_LÁT']}];
  var NGOI={id:'ngoi',ten:'Ngói'};
  function boDau(s){return String(s||'').replace(/​/g,'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
  function nap(f){return new Promise(function(ok,loi){var s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=loi;document.head.appendChild(s);});}
  var daNap=null,CO={},HANG={};
  // mẫu đang trưng bày tại đúng cửa hàng (chIdx); cột không ghi cửa hàng = mọi cửa hàng của đại lý
  function ap(goc,d,chIdx){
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
        window[cb]=ra;s.onerror=function(){ra();};
        if(typeof MAU_DL_URL==='undefined'||!MAU_DL_URL) return ra();
        s.src=MAU_DL_URL+'?action=mauKhach&callback='+cb;document.head.appendChild(s);setTimeout(ra,6000);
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
    ds.sort(function(a,b){return (CO[b.s]||0)-(CO[a.s]||0)||hang(a)-hang(b);});
    return ds.slice(0,12);
  }
  // o: {el, d (đại lý), chIdx, can, tin(ds,p) -> chuỗi, gui(tin)}
  function mo(o){
    o.el.innerHTML='<p class="p">Đang tìm mẫu…</p>';
    tai().then(function(goc){
      ap(goc,o.d,o.chIdx);
      var can=o.can||'',ph=[]; if(/Ngói/.test(can)) ph.push(NGOI); if(/Gạch|Keo/.test(can)||!ph.length) ph=ph.concat(PHONG);
      var p=ph[0];
      function ve(){
        var ds=loc(p),chon={},coMau=ds.filter(function(m){return CO[m.s];}).length;
        ds.slice(0,3).forEach(function(m){chon[m.s]=1;});
        o.el.innerHTML='<div class="chips" role="group" aria-label="Khu vực">'+ph.map(function(q,i){return '<button class="chip'+(q===p?' on':'')+'" data-p="'+i+'">'+q.ten+'</button>';}).join('')+'</div>'
          +(ds.length?'<p class="p">'+(coMau?'Mẫu có dấu "Có mẫu" đang trưng bày tại cửa hàng.':'Chưa ghi nhận mẫu trưng bày loại này tại cửa hàng, đây là mẫu bán chạy.')+' Chạm để chọn, tối đa 5 mẫu.</p><div class="mau">'+ds.map(function(m){return '<button class="m'+(chon[m.s]?' on':'')+'" data-s="'+m.s+'" aria-pressed="'+!!chon[m.s]+'"><span class="h" style="'+(m.a?'background-image:url(\''+m.a+'\')':'')+'">'+(CO[m.s]?'<i>Có mẫu</i>':'')+'</span><b>'+m.t+'</b><small>'+(m.kc?m.kc+' · ':'')+gia(m)+'</small></button>';}).join('')+'</div><div class="hang"><button class="b zl to" id="gy-gui"></button></div><pre id="gy-tin"></pre>':'<p class="p">Chưa có mẫu phù hợp.</p>');
        function lay(){return ds.filter(function(m){return chon[m.s];});}
        function cap(){var n=lay(),b=o.el.querySelector('#gy-gui');if(!b)return;b.disabled=!n.length;b.textContent=o.nut+' ('+n.length+' mẫu)';o.el.querySelector('#gy-tin').textContent=n.length?o.tin(n,p):'Chưa chọn mẫu nào.';}
        [].forEach.call(o.el.querySelectorAll('[data-p]'),function(b){b.onclick=function(){p=ph[+b.dataset.p];ve();};});
        [].forEach.call(o.el.querySelectorAll('[data-s]'),function(b){b.onclick=function(){var s=b.dataset.s;if(chon[s])delete chon[s];else if(lay().length<5)chon[s]=1;else{o.bao('Tối đa 5 mẫu');return;}b.classList.toggle('on',!!chon[s]);b.setAttribute('aria-pressed',!!chon[s]);cap();};});
        var g=o.el.querySelector('#gy-gui'); if(g) g.onclick=function(){o.gui(o.tin(lay(),p));};
        cap();
      }
      ve();
    }).catch(function(){o.el.innerHTML='<p class="p">Chưa tải được mẫu, nhờ mình bấm lại.</p>';o.loi();});
  }
  function gia(m){return String(m.g).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' đ/'+(m.cn==='NGOI'?'viên':'m²');}
  return {mo:mo,gia:gia};
})();
