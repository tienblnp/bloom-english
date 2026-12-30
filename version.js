/* Bloom English version. Change BLOOM_VERSION on every push, so the footer shows which version a phone runs
   and offers a reload when the site has a newer one. A page left open (an installed app, a tab kept for hours)
   also updates itself: when it is opened again, or has been idle for a minute, it reloads into the new version,
   unless a mock exam is running or something has been typed that a reload would lose. */
window.BLOOM_VERSION={v:'2026-12-30 13:27',note:'Đề luyện TOEIC Nghe và Đọc: 3 đề 200 câu, luyện từng Part, thi thử có ghi âm, điểm theo thang TOEIC'};
(function(){
  let newer='',last=Date.now();
  function draw(){const el=document.getElementById('appVer');if(!el)return;const V=window.BLOOM_VERSION;
    const en=window.BLOOM&&BLOOM.lang&&BLOOM.lang()==='en';
    el.innerHTML=(en?'Version ':'Phiên bản ')+V.v+(newer?` · <a href="#" id="appVerUp" style="color:inherit;font-weight:700">${en?'New version '+newer+' available, tap to reload':'Có bản mới '+newer+', bấm để tải lại'}</a>`:(navigator.onLine===false?'':(en?' · up to date':' · đang dùng bản mới nhất')))}
  /* Fetch the new version whole (sw.js saves it), then reload. If no new worker turns up, drop the saved files so the reload uses the network. */
  let busy=0;
  async function update(ok){if(busy)return;busy=1;
    try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
      if(reg){const got=new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',()=>r(1),{once:true}));
        await reg.update().catch(()=>{});
        if(reg.installing||reg.waiting)await Promise.race([got,new Promise(r=>setTimeout(r,45000))]);
        else if(window.caches){const l=await caches.match('/version.js'),t=l?await l.text():'';if(!t.includes("v:'"+newer+"'"))for(const k of await caches.keys())if(/^bloom-v/.test(k))await caches.delete(k)}}}
    catch(e){}
    /* give the learner a calm moment: wait up to 20 seconds for a pause before reloading */
    for(let i=0;ok&&!ok()&&i<20;i++)await new Promise(r=>setTimeout(r,1000));
    busy=0;if(ok&&!ok()){try{sessionStorage.removeItem('bloom-autoup')}catch(e){}return}location.reload()}
  /* Safe to reload: not in an exam, not recording, nothing typed in a box, and this version has not been tried already. */
  function free(){if(document.visibilityState!=='visible'||/^#(exam|mock|young)/.test(location.hash)||window.BLOOM_REC_ON||document.querySelector('.mic.on'))return false;
    for(const f of document.querySelectorAll('textarea,input[type=text],input:not([type])'))if(f.value&&f.value.trim().length>2&&f.offsetParent)return false;return true}
  function safe(){try{if(sessionStorage.getItem('bloom-autoup')===newer)return false}catch(e){}return free()}
  function auto(){if(!newer||!safe())return;try{sessionStorage.setItem('bloom-autoup',newer)}catch(e){}update(()=>free()&&Date.now()-last>2500)}
  function check(then){fetch('/version.js?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{const m=/v:'([^']+)'/.exec(t||'');newer=m&&m[1]!==window.BLOOM_VERSION.v?m[1]:'';draw();if(then)then()}).catch(()=>draw())}
  document.addEventListener('click',e=>{if(e.target.id!=='appVerUp')return;e.preventDefault();update()});
  ['pointerdown','keydown','scroll'].forEach(t=>addEventListener(t,()=>{last=Date.now()},{passive:true,capture:true}));
  addEventListener('load',()=>{draw();check(auto)});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check(auto)});
  /* Every 5 minutes look for a new version; reload only after a minute without taps or keys. */
  setInterval(()=>check(()=>{if(Date.now()-last>60000)auto()}),300000);
  setInterval(()=>{if(newer&&Date.now()-last>60000)auto()},30000);
})();
