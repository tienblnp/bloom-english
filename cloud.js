/* Bloom English on the web: progress sync between devices and the daily study reminder.
   Sync: a sync code works like an account (no email, no password). The device that creates it uploads its
   progress; every device that enters the same code shares that progress. Changes made on two devices
   are merged (XP and counts added up, review schedules and test results kept from both).
   Reminder: a phone notification at a time you pick (needs /api/remind on the server), or a daily
   event added to the phone's calendar (works everywhere, no server). */
(function(){
const B=window.BLOOM;if(!B||!/^https?:$/.test(location.protocol)||window.claude)return;
const {L,esc,toast}=B;
const $=s=>document.querySelector(s);
const META='bloom-cloud-meta',BASE='bloom-cloud-base',REM='bloom-remind',MAIN='bloom-b2c1-v1';
const SKIP=k=>k.startsWith('bloom-sync')||k.startsWith('bloom-cloud')||k===REM||k==='bloom-last-export'||k==='bloom-saved-at'||k.includes('-broken-');
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const jget=(k,d)=>{try{return JSON.parse(ls.get(k)||'null')||d}catch(e){return d}};
const hashS=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(36)+':'+s.length};
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const hm=t=>new Date(t).toLocaleTimeString(B.lang()==='en'?'en-GB':'vi-VN',{hour:'2-digit',minute:'2-digit'});
const when=t=>{if(!t)return '';const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?hm(t):d.toLocaleDateString(B.lang()==='en'?'en-GB':'vi-VN')+' '+hm(t)};

/* ---------- Sync ---------- */
let meta=jget(META,{});
const saveMeta=()=>ls.set(META,JSON.stringify(meta));
let SV=null;/* server status: null unknown, true, false */
const keys=()=>{const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('bloom')&&!SKIP(k))out.push(k)}}catch(e){}return out.sort()};
const snap=()=>{try{B.save()}catch(e){}const o={};keys().forEach(k=>o[k]=ls.get(k));return o};
const hashes=o=>{const h={};Object.keys(o).forEach(k=>h[k]=hashS(o[k]));return h};
const changedSince=(o,h)=>{const a=Object.keys(o),b=Object.keys(h||{});return a.length!==b.length||a.some(k=>!h||h[k]!==hashS(o[k]))};
function b64(u8){let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)}
function unb64(s){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
async function enc(o){const s=JSON.stringify(o);if(typeof CompressionStream==='undefined')return 'js:'+s;try{const buf=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return 'gz:'+b64(new Uint8Array(buf))}catch(e){return 'js:'+s}}
async function dec(d){if(!d)return {};if(d.startsWith('js:'))return JSON.parse(d.slice(3));if(d.startsWith('gz:')){if(typeof DecompressionStream==='undefined')throw new Error('old');const t=await new Response(new Blob([unb64(d.slice(3))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();return JSON.parse(t)}throw new Error('format')}
async function api(body,opt){const r=await fetch('/api/sync',Object.assign({method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)},opt||{}));let j={};try{j=await r.json()}catch(e){}j.status=r.status;return j}

/* merging */
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
function deep(a,b){
  if(a===undefined||a===null)return b;if(b===undefined||b===null)return a;
  if(Array.isArray(a)&&Array.isArray(b)){const seen=new Set(),out=[];[...a,...b].forEach(x=>{const k=JSON.stringify(x);if(!seen.has(k)){seen.add(k);out.push(x)}});return out}
  if(isObj(a)&&isObj(b)){const out=Object.assign({},b,a);Object.keys(a).forEach(k=>{if(k in b)out[k]=deep(a[k],b[k])});return out}
  if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);
  if(typeof a==='boolean'&&typeof b==='boolean')return a||b;
  return a}
const filled=a=>Array.isArray(a)?a.filter(x=>x!==null&&x!==undefined).length:0;
function mergeMain(A,Bv,O,first){const R=deep(A,Bv);
  const add=(a,b,o)=>{a=+a||0;b=+b||0;if(first||o===undefined)return Math.max(a,b);o=+o||0;return Math.max(0,a+b-o)};
  R.xp=add(A.xp,Bv.xp,O&&O.xp);
  R.count={};new Set([...Object.keys(A.count||{}),...Object.keys(Bv.count||{})]).forEach(k=>R.count[k]=add((A.count||{})[k],(Bv.count||{})[k],O&&O.count?O.count[k]:undefined));
  const al=A.last||'',bl=Bv.last||'';if(al>=bl){R.last=A.last;R.streak=al===bl?Math.max(A.streak||0,Bv.streak||0):A.streak}else{R.last=Bv.last;R.streak=Bv.streak}
  R.srs={};new Set([...Object.keys(A.srs||{}),...Object.keys(Bv.srs||{})]).forEach(k=>{const x=(A.srs||{})[k],y=(Bv.srs||{})[k];R.srs[k]=!x?y:!y?x:((x.last||'')>(y.last||'')||((x.last||'')===(y.last||'')&&(x.due||'')>=(y.due||'')))?x:y});
  R.vset=((A.vset&&A.vset.date)||'')>=((Bv.vset&&Bv.vset.date)||'')?A.vset:Bv.vset;
  const ws=[],seen=new Set();[...(A.words||[]),...(Bv.words||[])].forEach(w=>{const k=w&&w.w?String(w.w).toLowerCase():JSON.stringify(w);if(!seen.has(k)){seen.add(k);ws.push(w)}});R.words=ws;
  if(A.c1||Bv.c1){const ca=(A.c1&&A.c1.ans)||{},cb=(Bv.c1&&Bv.c1.ans)||{};R.c1.ans={};new Set([...Object.keys(ca),...Object.keys(cb)]).forEach(k=>R.c1.ans[k]=filled(ca[k])>=filled(cb[k])?ca[k]:cb[k])}
  const lv=R.lvl||{};R.lvlCur=(A.lvlCur&&!lv[A.lvlCur.k])?A.lvlCur:(Bv.lvlCur&&!lv[Bv.lvlCur.k])?Bv.lvlCur:null;
  if(Array.isArray(R.learned))R.learned=[...new Set(R.learned)];
  return R}
function mergeMist(A,Bv){const R={items:{},done:Math.max(A.done||0,Bv.done||0)};new Set([...Object.keys(A.items||{}),...Object.keys(Bv.items||{})]).forEach(k=>{const x=(A.items||{})[k],y=(Bv.items||{})[k];R.items[k]=!x?y:!y?x:((x.n||1)>(y.n||1)||((x.n||1)===(y.n||1)&&(x.due||'')>=(y.due||'')))?x:y});return Object.assign({},Bv,A,R)}
function mergeKey(k,a,b,first){let A,Bv;try{A=JSON.parse(a);Bv=JSON.parse(b)}catch(e){return first?b:a}
  if(k===MAIN&&isObj(A)&&isObj(Bv))return JSON.stringify(mergeMain(A,Bv,first?null:jget(BASE,null),first));
  if(k==='bloom-mist'&&isObj(A)&&isObj(Bv))return JSON.stringify(mergeMist(A,Bv));
  if(isObj(A)&&isObj(Bv))return JSON.stringify(first?deep(Bv,A):deep(A,Bv));
  return first?b:a}
function mergeAll(loc,rem){const first=!meta.hashes,base=meta.hashes||{},out={};
  new Set([...Object.keys(loc),...Object.keys(rem)]).forEach(k=>{const a=loc[k],b=rem[k],lc=first||hashS(a==null?'':a)!==(base[k]||hashS('')),rc=first||hashS(b==null?'':b)!==(base[k]||hashS(''));
    if(a==null&&b==null)return;
    if(a===b){out[k]=a;return}
    if(!lc){out[k]=b!=null?b:a;return}
    if(!rc||b==null){if(a!=null)out[k]=a;return}
    if(a==null){out[k]=b;return}
    out[k]=mergeKey(k,a,b,first)});return out}
/* Never deletes anything locally: keys missing on the server are simply kept. */
function apply(o){let changed=false;Object.entries(o).forEach(([k,v])=>{if(ls.get(k)!==v){if(!ls.set(k,v))throw new Error('storage');changed=true}});return changed}
function settle(o,rev){meta.rev=rev;meta.hashes=hashes(o);meta.last=Date.now();if(o[MAIN])ls.set(BASE,o[MAIN]);saveMeta()}

let busy=false,pendingRemote=false;
async function syncNow(opts){opts=opts||{};if(!meta.code||busy||!navigator.onLine)return {skipped:true};busy=true;meta.err='';draw();
  try{
    for(let tries=0;tries<2;tries++){
      const loc=snap();const r=await api({op:'get',code:meta.code});
      if(r.status===503){SV=false;throw new Error('off')}if(r.status!==200)throw new Error('get '+r.status);SV=true;
      if(!r.data||(r.rev===(meta.rev||0)&&meta.hashes)){
        if(!changedSince(loc,meta.hashes)&&r.data){meta.last=Date.now();saveMeta();return {ok:true}}
        const p=await api({op:'put',code:meta.code,ifRev:r.rev,data:await enc(loc)});
        if(p.status===409)continue;if(p.status!==200)throw new Error('put '+p.status);settle(loc,p.rev);pendingRemote=false;return {ok:true}}
      const rem=await dec(r.data);
      /* Progress made while the request was out: start again with it. */
      if(changedSince(snap(),hashes(loc)))continue;
      const merged=mergeAll(loc,rem);
      const changed=apply(merged);let rev=r.rev;
      if(changedSince(merged,hashes(rem))){const p=await api({op:'put',code:meta.code,ifRev:r.rev,data:await enc(merged)});if(p.status===409)continue;if(p.status!==200)throw new Error('put '+p.status);rev=p.rev}
      settle(merged,rev);pendingRemote=false;
      /* Reload at once so the page cannot save its older copy over the merged one. */
      if(changed){try{sessionStorage.setItem('bloom-cloud-loaded','1')}catch(e){}location.reload();return {ok:true,reload:true}}
      return {ok:true}}
    throw new Error('busy');
  }catch(e){meta.err=e.message==='off'?'off':(e.message||'err');saveMeta();if(opts.manual)toast(e.message==='off'?L('Máy chủ chưa bật đồng bộ','Sync is not switched on on the server'):e.message==='old'?L('Trình duyệt này đã cũ nên chưa đọc được dữ liệu đồng bộ. Hãy cập nhật trình duyệt rồi thử lại.','This browser is too old to read the synced data. Please update it and try again.'):L('Chưa đồng bộ được, mình sẽ thử lại sau','Could not sync now; it will try again later'));return {ok:false}}
  finally{busy=false;draw()}}
/* Push local changes without merging: only when nothing new is on the server. */
async function quickPush(keepalive){if(!meta.code||busy||!meta.hashes||!SV)return;const loc=snap();if(!changedSince(loc,meta.hashes))return;busy=true;
  try{const data=await enc(loc);const p=await api({op:'put',code:meta.code,ifRev:meta.rev||0,data},keepalive&&data.length<60000?{keepalive:true}:{});
    if(p.status===200)settle(loc,p.rev);else if(p.status===409)pendingRemote=true}catch(e){}finally{busy=false;draw()}}

function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(16));let s='';r.forEach((x,i)=>{s+=A[x%32];if(i%4===3&&i<15)s+='-'});return s}
const CODE=/^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/;
const tidy=s=>{const c=String(s).toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/O/g,'0').replace(/[I]/g,'1');return c.length===16?c.match(/.{4}/g).join('-'):String(s).toUpperCase().trim()};

/* ---------- Reminder ---------- */
let R=jget(REM,{time:'20:00',skip:true});
const saveR=()=>ls.set(REM,JSON.stringify(R));
let RS=null;/* {configured,key} */
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const tz=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Ho_Chi_Minh'}catch(e){return 'Asia/Ho_Chi_Minh'}};
function keyBytes(k){const p='='.repeat((4-k.length%4)%4),s=atob((k+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(s,c=>c.charCodeAt(0))}
async function rApi(body){const r=await fetch('/api/remind',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});let j={};try{j=await r.json()}catch(e){}j.status=r.status;return j}
/* With hourly cron jobs the notification comes some time within the chosen hour. */
const atT=()=>RS&&RS.hourly?L('trong khoảng ','between ')+R.time.slice(0,2)+':00'+L(' đến ',' and ')+R.time.slice(0,2)+':59':L('lúc ','at ')+R.time;
async function pushOn(btn){
  if(!pushOk())return toast(isIOS&&!standalone()?L('Trên iPhone, hãy cài app ra màn hình chính trước rồi mở từ biểu tượng đó.','On iPhone, add the app to your Home Screen first and open it from there.'):L('Trình duyệt này chưa hỗ trợ thông báo.','This browser does not support notifications.'));
  if(!RS||!RS.configured)return toast(L('Máy chủ chưa bật thông báo. Dùng nút thêm vào lịch nhé.','Notifications are not switched on on the server yet. Use the calendar button for now.'));
  btn.disabled=true;
  try{const perm=await Notification.requestPermission();if(perm!=='granted'){toast(L('Bạn chưa cho phép thông báo. Có thể bật lại trong cài đặt trình duyệt.','Notifications are blocked. You can allow them in the browser settings.'));return}
    const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(sub&&R.key&&R.key!==RS.key){try{await sub.unsubscribe()}catch(e){}sub=null}
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(RS.key)});
    const j=await rApi({op:'set',sub:sub.toJSON(),time:R.time,tz:tz(),skip:R.skip});
    if(!j.ok)throw new Error(j.error||'set');R.on=true;R.endpoint=sub.endpoint;R.key=RS.key;R.next=j.next;saveR();toast(L('Đã bật nhắc '+atT()+' mỗi ngày','Reminder set '+atT()+' every day'))}
  catch(e){toast(L('Chưa bật được thông báo, thử lại sau nhé','Could not turn on notifications; please try again later'))}
  finally{btn.disabled=false;draw()}}
async function pushOff(){try{if(R.endpoint)await rApi({op:'off',endpoint:R.endpoint});const reg=await navigator.serviceWorker.ready;const s=await reg.pushManager.getSubscription();if(s)await s.unsubscribe()}catch(e){}R.on=false;R.endpoint='';saveR();draw();toast(L('Đã tắt thông báo trên máy này','Notifications are off on this device'))}
async function studiedPing(){if(!R.on||!R.endpoint||!RS||!RS.configured)return;const S=B.getS(),d=today();if(R.ping===d||!S.days||!S.days[d]||!Object.keys(S.days[d]).length)return;
  try{const j=await rApi({op:'studied',endpoint:R.endpoint,date:d});if(j.ok){R.ping=d;saveR()}}catch(e){}}
function icsFile(){const [H,M]=R.time.split(':'),d=new Date(),ds=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate()),stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),url=location.origin+'/';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bloom English//Reminder//VI','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:bloom-daily-'+Date.now()+'@bloom-english','DTSTAMP:'+stamp,'DTSTART:'+ds+'T'+H+M+'00','DURATION:PT15M','RRULE:FREQ=DAILY',
    'SUMMARY:'+L('Học tiếng Anh với Bloom English','Study English with Bloom English'),'DESCRIPTION:'+L('Mở ','Open ')+url+L(' để học vài phút.',' for a few minutes of practice.'),'URL:'+url,
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+L('Đến giờ học tiếng Anh','Time for English'),'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'];
  const blob=new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='bloom-nhac-hoc.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function gcalUrl(){const [H,M]=R.time.split(':'),d=new Date(),ds=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate()),e=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+H,+M+15),de=e.getFullYear()+pad(e.getMonth()+1)+pad(e.getDate())+'T'+pad(e.getHours())+pad(e.getMinutes())+'00';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(L('Học tiếng Anh với Bloom English','Study English with Bloom English'))+'&dates='+ds+'T'+H+M+'00/'+de+'&ctz='+encodeURIComponent(tz())+'&recur='+encodeURIComponent('RRULE:FREQ=DAILY')+'&details='+encodeURIComponent(location.origin+'/')}

/* ---------- UI ---------- */
function syncHTML(){
  const sa=+(ls.get('bloom-saved-at')||0);
  let h=`<h3>${L('Đồng bộ tiến độ','Sync your progress')}</h3>`+(sa?`<p class="muted" style="margin:0 0 8px">✓ ${L('Tiến độ đã lưu trên máy này lúc ','Progress saved on this device at ')}${when(sa)}</p>`:'');
  if(SV===false)return h+`<p class="muted">${L('Máy chủ chưa bật phần đồng bộ (cần tạo kho Blob riêng tư trong mục Storage của Vercel). Tiến độ vẫn lưu trên máy này; muốn chuyển sang máy khác thì dùng Xuất/Nhập tiến độ bên dưới.','Sync is not switched on on the server yet (it needs a private Blob store in Vercel Storage). Progress is still saved on this device; use Export/Import below to move it.')}</p>${meta.code?`<p class="muted" style="margin:0">${L('Mã của máy này','This device\'s code')}: <b>${esc(meta.code)}</b></p>`:''}`;
  if(!meta.code){
    return h+`<p class="muted">${L('Mã đồng bộ dùng như một tài khoản: không cần email hay mật khẩu. Tạo mã trên máy đang có tiến độ, rồi nhập đúng mã đó trên điện thoại hoặc máy khác. Từ đó các máy dùng chung XP, lịch ôn, sổ lỗi và điểm kiểm tra.','A sync code works like an account, with no email or password. Create one on the device that has your progress, then enter the same code on your other phone or computer. From then on they share XP, review schedule, mistakes and test results.')}</p>
    <div class="row"><button id="cdNew">${L('Tạo mã đồng bộ','Create a sync code')}</button><button class="ghost" id="cdJoinShow">${L('Nhập mã từ máy khác','Enter a code from another device')}</button></div>
    <div class="row" id="cdJoinRow" hidden style="margin-top:10px;flex-wrap:nowrap"><input id="cdIn" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase"><button id="cdJoin">${L('Kết nối','Connect')}</button></div>`}
  const st=busy?L('Đang đồng bộ…','Syncing…'):meta.err&&meta.err!=='off'?L('Lần đồng bộ trước bị lỗi, sẽ thử lại','The last sync failed; it will retry'):meta.last?L('Đồng bộ lần cuối: ','Last synced: ')+when(meta.last):'';
  return h+`<p class="muted">${L('Máy này đang dùng mã dưới đây. Nhập mã này trên máy khác để dùng chung tiến độ. Giữ mã riêng tư, và lưu lại ở chỗ an toàn: mất mã thì không lấy lại được.','This device uses the code below. Enter it on another device to share your progress. Keep it private and store it somewhere safe: a lost code cannot be recovered.')}</p>
  <div class="row" style="gap:8px;align-items:center"><code class="cdCode" id="cdCode">${meta.show?esc(meta.code):esc(meta.code.slice(0,4))+'-••••-••••-••••'}</code><button class="ghost" id="cdShow">${meta.show?L('Ẩn','Hide'):L('Hiện mã','Show')}</button><button class="ghost" id="cdCopy">${L('Chép mã','Copy')}</button></div>
  <p class="muted" style="margin:8px 0">${esc(st)}</p>
  <div class="row"><button id="cdNow" ${busy?'disabled':''}>${L('Đồng bộ ngay','Sync now')}</button><button class="ghost" id="cdLeave">${L('Ngừng đồng bộ trên máy này','Stop syncing on this device')}</button></div>`}
function remHTML(){
  let h=`<h3>${L('Nhắc học mỗi ngày','Daily study reminder')}</h3><p class="muted">${L('Chọn giờ bạn muốn được nhắc. Điện thoại sẽ báo mỗi ngày.','Pick a time and your phone will remind you every day.')}</p>
  <div class="row" style="gap:10px;align-items:center"><label class="row" style="gap:6px">${L('Giờ nhắc','Time')} <input type="time" id="rmTime" value="${esc(R.time)}" style="width:auto"></label>
  <label class="row muted" style="gap:6px"><input type="checkbox" id="rmSkip" ${R.skip?'checked':''} style="width:auto"> ${L('Bỏ qua nếu hôm nay đã học','Skip if I already studied today')}</label></div>`;
  const srv=RS&&RS.configured;
  h+=`<p style="margin:14px 0 6px"><b>${L('Cách 1: Thông báo của app','Option 1: App notification')}</b></p>`;
  if(!srv)h+=`<p class="muted" style="margin:0">${L('Chưa dùng được: máy chủ cần một kho Blob riêng tư trong Vercel. Hãy dùng cách 2, chạy được ngay.','Not available yet: the server needs a private Blob store in Vercel. Use option 2 for now.')}</p>`;
  else if(!pushOk())h+=`<p class="muted" style="margin:0">${isIOS&&!standalone()?L('Trên iPhone (iOS 16.4 trở lên), hãy cài app ra màn hình chính bằng nút "Cài app", mở app từ biểu tượng đó rồi bật ở đây.','On iPhone (iOS 16.4 or later), add the app to your Home Screen with "Install app", open it from that icon, then turn this on.'):L('Trình duyệt này chưa hỗ trợ thông báo. Hãy dùng Chrome trên Android hoặc cách 2.','This browser cannot show notifications. Use Chrome on Android, or option 2.')}</p>`;
  else if(R.on)h+=`<p class="muted" style="margin:0 0 8px">${L('Đang bật trên máy này, nhắc ','On for this device, every day ')}<b>${esc(atT())}</b>.</p><div class="row"><button class="ghost" id="rmTest">${L('Gửi thử một thông báo','Send a test notification')}</button><button class="ghost" id="rmOff">${L('Tắt thông báo','Turn off')}</button></div>`;
  else h+=`${srv&&RS.hourly?`<p class="muted" style="margin:0 0 8px">${L('Thông báo sẽ đến ','The notification comes ')}${esc(atT())}.</p>`:''}<div class="row"><button id="rmOn">${L('Bật thông báo trên máy này','Turn on notifications here')}</button></div>`;
  h+=`<p style="margin:14px 0 6px"><b>${L('Cách 2: Thêm vào lịch điện thoại','Option 2: Add to your phone calendar')}</b></p><p class="muted" style="margin:0 0 8px">${L('Tạo một sự kiện lặp lại mỗi ngày có chuông báo. Dùng được trên mọi điện thoại, kể cả khi không mở app.','Adds a daily repeating event with an alert. Works on any phone, even when the app is closed.')}</p>
  <div class="row"><button class="ghost" id="rmIcs">${L('Thêm vào lịch (iPhone, Samsung…)','Add to calendar (iPhone, Samsung…)')}</button><a href="${esc(gcalUrl())}" target="_blank" rel="noopener" id="rmG"><button class="ghost" tabindex="-1">${L('Thêm vào Google Lịch','Add to Google Calendar')}</button></a></div>`;
  return h}
function draw(){const a=$('#syncCard'),b=$('#remCard');if(a)a.innerHTML=syncHTML();if(b)b.innerHTML=remHTML();try{window.EXAM_SYNCLINE&&window.EXAM_SYNCLINE()}catch(e){}}
window.BLOOM_CLOUD_LINE=()=>meta.code&&SV!==false?(L('☁ Tiến độ đồng bộ bằng mã','☁ Progress syncs with your code')+(meta.last?' · '+L('lần cuối ','last ')+when(meta.last):'')):L('Tiến độ đang lưu trong trình duyệt này. Tạo mã đồng bộ ở trang chủ để dùng trên nhiều máy.','Progress is stored in this browser. Create a sync code on the home page to use it on several devices.');

document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='cdNew'){if(SV===false)return;meta={code:newCode(),rev:0,show:true};saveMeta();draw();const r=await syncNow({manual:true});if(r.ok)toast(L('Đã tạo mã. Nhập mã này trên máy khác để dùng chung tiến độ.','Code created. Enter it on your other device to share progress.'));return}
  if(t.id==='cdJoinShow'){$('#cdJoinRow').hidden=false;$('#cdIn').focus();return}
  if(t.id==='cdJoin'){const c=tidy($('#cdIn').value);if(!CODE.test(c))return toast(L('Mã gồm 16 ký tự dạng XXXX-XXXX-XXXX-XXXX','The code has 16 characters: XXXX-XXXX-XXXX-XXXX'));
    t.disabled=true;let r;try{r=await api({op:'get',code:c})}catch(er){r={status:0}}t.disabled=false;
    if(r.status===503){SV=false;draw();return}if(r.status!==200)return toast(L('Chưa kết nối được, thử lại nhé','Could not connect; please try again'));
    if(!r.data)return toast(L('Không tìm thấy mã này. Kiểm tra lại từng ký tự nhé.','That code was not found. Check each character.'));
    meta={code:c,rev:0};saveMeta();const res=await syncNow({manual:true});if(!res.ok){meta={};saveMeta();draw();return}if(!res.reload)toast(L('Đã kết nối. Tiến độ của hai máy đã được gộp.','Connected. Progress from both devices has been merged.'));return}
  if(t.id==='cdShow'){meta.show=!meta.show;saveMeta();draw();return}
  if(t.id==='cdCopy'){try{await navigator.clipboard.writeText(meta.code);toast(L('Đã chép mã','Code copied'))}catch(er){meta.show=true;saveMeta();draw();toast(L('Hãy chép mã đang hiện','Copy the code shown'))}return}
  if(t.id==='cdNow'){const r=await syncNow({manual:true});if(r.ok&&!r.reload)toast(L('Đã đồng bộ','Synced'));return}
  if(t.id==='cdLeave'){if(!confirm(L('Ngừng đồng bộ trên máy này? Tiến độ vẫn giữ trong máy, và dữ liệu trên máy chủ vẫn còn cho các máy khác.','Stop syncing on this device? Your progress stays here, and the copy on the server stays for your other devices.')))return;meta={};saveMeta();ls.del(BASE);draw();return}
  if(t.id==='rmOn')return pushOn(t);
  if(t.id==='rmOff')return pushOff();
  if(t.id==='rmTest'){const j=await rApi({op:'test',endpoint:R.endpoint}).catch(()=>({}));toast(j.ok?L('Đã gửi. Thông báo sẽ hiện trong vài giây.','Sent. It should appear in a few seconds.'):L('Gửi thử không được. Hãy tắt rồi bật lại thông báo.','The test failed. Try turning notifications off and on again.'));return}
  if(t.id==='rmIcs'){icsFile();toast(L('Mở tệp vừa tải để thêm vào lịch','Open the downloaded file to add it to your calendar'));return}
});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='rmTime'&&/^\d{2}:\d{2}$/.test(t.value)){R.time=t.value;saveR();const g=$('#rmG');if(g)g.href=gcalUrl();if(R.on&&R.endpoint){try{const reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();if(s){const j=await rApi({op:'set',sub:s.toJSON(),time:R.time,tz:tz(),skip:R.skip});if(j.ok)toast(L('Đã đổi giờ nhắc: '+atT(),'Reminder moved: '+atT()))}}catch(er){}}draw();return}
  if(t.id==='rmSkip'){R.skip=t.checked;saveR();if(R.on&&R.endpoint){try{const reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();if(s)await rApi({op:'set',sub:s.toJSON(),time:R.time,tz:tz(),skip:R.skip})}catch(er){}}return}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cdIn'){e.preventDefault();const b=$('#cdJoin');b&&b.click()}});
document.querySelector('.lang')&&document.querySelector('.lang').addEventListener('click',()=>setTimeout(draw,0));

/* ---------- start ---------- */
draw();
try{if(sessionStorage.getItem('bloom-cloud-loaded')){sessionStorage.removeItem('bloom-cloud-loaded');setTimeout(()=>toast(L('Đã lấy tiến độ mới từ máy khác','Loaded new progress from your other device')),400)}}catch(e){}
fetch('/api/sync',{cache:'no-store'}).then(r=>r.json()).then(j=>{SV=!!j.configured;draw();if(SV&&meta.code)syncNow()}).catch(()=>{});
fetch('/api/remind',{cache:'no-store'}).then(r=>r.json()).then(j=>{RS=j;draw();studiedPing()}).catch(()=>{});
setInterval(()=>{if(document.visibilityState!=='visible')return;quickPush(false);studiedPing()},60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){quickPush(true);studiedPing()}else if(meta.code&&SV&&(pendingRemote||Date.now()-(meta.last||0)>5*60000))syncNow()});
addEventListener('online',()=>{if(meta.code&&SV)syncNow()});
window.BLOOM_CLOUD={syncNow,meta:()=>meta,_merge:mergeAll,_mergeMain:mergeMain};
})();
