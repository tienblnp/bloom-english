/* Bloom English version. Change BLOOM_VERSION on every push, so the footer shows which version a phone runs
   and offers a reload when the site has a newer one. */
window.BLOOM_VERSION={v:'2026-12-23 09:55',note:'Sửa lỗi mất tiến độ khi mở app và trình duyệt cùng lúc; 10 từ mới mỗi ngày không lặp lại; đồng bộ dùng được với Vercel Blob'};
(function(){
  function draw(newer){const el=document.getElementById('appVer');if(!el)return;const V=window.BLOOM_VERSION;
    const en=window.BLOOM&&BLOOM.lang&&BLOOM.lang()==='en';
    el.innerHTML=(en?'Version ':'Phiên bản ')+V.v+(newer?` · <a href="#" id="appVerUp" style="color:#fff;font-weight:700">${en?'New version '+newer+' available, tap to reload':'Có bản mới '+newer+', bấm để tải lại'}</a>`:(navigator.onLine===false?'':(en?' · up to date':' · đang dùng bản mới nhất')))}
  function check(){fetch('/version.js?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{const m=/v:'([^']+)'/.exec(t||'');draw(m&&m[1]!==window.BLOOM_VERSION.v?m[1]:'')}).catch(()=>draw(''))}
  document.addEventListener('click',e=>{if(e.target.id!=='appVerUp')return;e.preventDefault();
    (navigator.serviceWorker?navigator.serviceWorker.getRegistrations():Promise.resolve([])).then(rs=>Promise.all(rs.map(r=>r.update().catch(()=>{})))).finally(()=>location.reload())});
  addEventListener('load',()=>{draw('');check()});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
})();
