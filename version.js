/* Bloom English version. Change BLOOM_VERSION on every push, so the footer shows which version a phone runs
   and offers a reload when the site has a newer one. A page left open (an installed app, a tab kept for hours)
   also updates itself: when it is opened again, or has been idle for a minute, it reloads into the new version,
   unless a mock exam is running or something has been typed that a reload would lose. */
window.BLOOM_VERSION={v:'2026-12-24 17:24',note:'Giao tiếp: ôn câu, phản xạ 5 giây, kể theo tranh, giọng nhiều nước, hội thoại B2–C1'};
(function(){
  let newer='',last=Date.now();
  function draw(){const el=document.getElementById('appVer');if(!el)return;const V=window.BLOOM_VERSION;
    const en=window.BLOOM&&BLOOM.lang&&BLOOM.lang()==='en';
    el.innerHTML=(en?'Version ':'Phiên bản ')+V.v+(newer?` · <a href="#" id="appVerUp" style="color:inherit;font-weight:700">${en?'New version '+newer+' available, tap to reload':'Có bản mới '+newer+', bấm để tải lại'}</a>`:(navigator.onLine===false?'':(en?' · up to date':' · đang dùng bản mới nhất')))}
  function update(){(navigator.serviceWorker?navigator.serviceWorker.getRegistrations():Promise.resolve([])).then(rs=>Promise.all(rs.map(r=>r.update().catch(()=>{})))).finally(()=>location.reload())}
  /* Safe to reload: not in a mock exam, nothing typed in a box, and this version has not been tried already. */
  function safe(){if(/^#exam/.test(location.hash))return false;
    for(const f of document.querySelectorAll('textarea,input[type=text],input:not([type])'))if(f.value&&f.value.trim().length>2&&f.offsetParent)return false;
    try{if(sessionStorage.getItem('bloom-autoup')===newer)return false}catch(e){}return true}
  function auto(){if(!newer||document.visibilityState!=='visible'||!safe())return;try{sessionStorage.setItem('bloom-autoup',newer)}catch(e){}update()}
  function check(then){fetch('/version.js?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{const m=/v:'([^']+)'/.exec(t||'');newer=m&&m[1]!==window.BLOOM_VERSION.v?m[1]:'';draw();if(then)then()}).catch(()=>draw())}
  document.addEventListener('click',e=>{if(e.target.id!=='appVerUp')return;e.preventDefault();update()});
  ['pointerdown','keydown','scroll'].forEach(t=>addEventListener(t,()=>{last=Date.now()},{passive:true,capture:true}));
  addEventListener('load',()=>{draw();check(auto)});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check(auto)});
  /* Every 5 minutes look for a new version; reload only after a minute without taps or keys. */
  setInterval(()=>check(()=>{if(Date.now()-last>60000)auto()}),300000);
  setInterval(()=>{if(newer&&Date.now()-last>60000)auto()},30000);
})();
