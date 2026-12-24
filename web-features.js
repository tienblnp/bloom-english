/* Bloom English: features for the public website (outside the Claude app).
   - dictation(): free speech recognition from the browser (Chrome, Edge, Safari), with the same
     interface the page already uses for the microphone, so pronunciation scoring works.
   - makeAi(): AI feedback through the site's own /api/grade function.
   - installable app: service worker registration and the "Install app" button. */
(function(){
'use strict';
const isAndroid=/Android/i.test(navigator.userAgent);
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;

/* ---------- Speech recognition ---------- */
function dictation(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR||!window.isSecureContext)return null;
  const subs={state:[],partial:[],final:[],error:[]};
  const emit=(k,v)=>subs[k].forEach(f=>{try{f(v)}catch(e){}});
  let rec=null,state='idle',want=false,mode='short',restarts=[],silence=null,endWait=null,startWait=null;
  const setState=s=>{if(s!==state){state=s;emit('state',{state:s})}};
  const clearSilence=()=>{if(silence){clearTimeout(silence);silence=null}};
  function open(){
    const r=new SR();
    r.lang='en-US';r.interimResults=true;r.maxAlternatives=1;
    /* Android's continuous mode repeats text, so there we listen one phrase at a time and restart. */
    r.continuous=!isAndroid;
    r.onstart=()=>{setState('listening');if(startWait){startWait.res();startWait=null}};
    r.onresult=e=>{
      let interim='';
      for(let i=e.resultIndex;i<e.results.length;i++){const res=e.results[i],t=(res[0]&&res[0].transcript||'').trim();if(!t)continue;if(res.isFinal)emit('final',{text:t});else interim+=(interim?' ':'')+t}
      if(interim)emit('partial',{text:interim});
      /* For a word or one sentence, stop by itself after a short pause. */
      if(mode==='short'&&r.continuous){clearSilence();silence=setTimeout(()=>{if(rec===r){want=false;try{r.stop()}catch(er){}}},1800)}
    };
    r.onerror=e=>{
      const code=e.error;
      if(code==='not-allowed'||code==='service-not-allowed'){want=false;if(startWait){const w=startWait;startWait=null;w.rej({code:'not_granted'})}else emit('error',{code:'not_granted'});return}
      if(code==='no-speech'||code==='aborted')return;
      want=false;
      if(startWait){const w=startWait;startWait=null;w.rej({code})}else emit('error',{code});
    };
    r.onend=()=>{
      clearSilence();
      if(rec!==r)return;
      const now=Date.now();restarts=restarts.filter(t=>now-t<60000);
      if(want&&mode==='long'&&restarts.length<40){restarts.push(now);try{r.start();return}catch(er){}}
      rec=null;want=false;setState('idle');
      if(startWait){const w=startWait;startWait=null;w.rej({code:'no-speech'})}
      if(endWait){endWait();endWait=null}
    };
    return r;
  }
  return{
    setMode(m){mode=m==='long'?'long':'short'},
    onState(f){subs.state.push(f)},onPartial(f){subs.partial.push(f)},onFinal(f){subs.final.push(f)},onError(f){subs.error.push(f)},
    start(){
      if(rec){try{rec.abort()}catch(e){}rec=null}
      want=true;restarts=[];
      return new Promise((res,rej)=>{
        startWait={res,rej};
        try{rec=open();rec.start()}catch(e){startWait=null;want=false;rec=null;rej({code:'failed'})}
      });
    },
    stop(){
      want=false;clearSilence();
      if(!rec){setState('idle');return Promise.resolve()}
      const r=rec;
      return new Promise(res=>{endWait=res;try{r.stop()}catch(e){rec=null;setState('idle');res()}setTimeout(()=>{if(endWait===res){endWait=null;if(rec===r){rec=null;setState('idle')}res()}},2500)});
    }
  };
}

/* ---------- AI feedback through /api/grade ---------- */
const MSG={
  offline:['Cần có mạng để chấm bài bằng AI. Bài của bạn vẫn được giữ nguyên trên máy.','AI feedback needs an internet connection. Your answer is still saved here.'],
  not_configured:['Chấm bài bằng AI chưa được bật trên trang này. Chủ trang cần thêm AI_API_KEY và AI_BASE_URL trong cài đặt Vercel.','AI feedback is not switched on for this site yet. The site owner needs to add the AI_API_KEY and AI_BASE_URL settings in Vercel.'],
  not_deployed:['Chấm bài bằng AI chỉ chạy khi trang được đưa lên Vercel.','AI feedback only works when the site runs on Vercel.'],
  bad_key:['Khóa API của trang chưa đúng hoặc đã hết hạn, nên chưa chấm được.','The site\'s API key is not valid, so feedback is not available.'],
  need_pass:['Phần AI đang khóa. Cần nhập đúng mật khẩu để dùng.','AI features are locked. Enter the right passcode to use them.'],
  no_model:['Cổng API không có model Luna. Chủ trang cần đặt đúng tên model ở biến AI_MODEL trong Vercel.','The API gateway does not list a Luna model. The site owner needs to set the exact name in AI_MODEL in Vercel.'],
  no_vision:['Model AI của trang hiện chỉ đọc được chữ, chưa xem được ảnh. Muốn dùng phần này, chủ trang cần chọn một model đọc được ảnh ở biến AI_MODEL trong Vercel.','The site\'s AI model reads text only and cannot see pictures yet. The site owner can set a model that sees pictures in AI_MODEL in Vercel.'],
  rate_limited:['Đang quá tải, thử lại sau ít phút nhé.','Busy right now, please try again in a few minutes.'],
  too_long:['Bài quá dài để chấm một lần, hãy rút ngắn bớt.','The answer is too long to mark in one go. Please shorten it.'],
  refused:['Không nhận xét được bài này.','This answer could not be reviewed.'],
  failed:['Chưa nhận xét được lúc này.','Feedback is not available right now.']
};
const PK='bl-ai-pass';/* not a "bloom" key, so it is never synced or exported */
const getPass=()=>{try{return localStorage.getItem(PK)||''}catch(e){return window.__aiPass||''}};
const setPass=p=>{window.__aiPass=p;try{localStorage.setItem(PK,p)}catch(e){}};
let asking=null;
function askPass(en,wrong){
  if(asking)return asking;
  asking=new Promise(res=>{
    const d=document.createElement('div');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','apT');
    d.style.cssText='position:fixed;inset:0;z-index:110;background:rgba(6,18,48,.55);display:grid;place-items:center;padding:16px';
    d.innerHTML=`<form class="card" style="max-width:400px;width:100%"><h3 id="apT">${en?'AI features are locked':'Phần AI đang khóa'}</h3><p class="muted">${wrong?(en?'That passcode is not right. Please try again.':'Mật khẩu chưa đúng, bạn nhập lại nhé.'):(en?'Enter the passcode once on this device.':'Nhập mật khẩu một lần trên máy này.')}</p><input type="password" autocomplete="current-password" aria-label="${en?'Passcode':'Mật khẩu'}"><div class="row" style="margin-top:12px"><button>${en?'Unlock':'Mở khóa'}</button><button type="button" class="ghost">${en?'Cancel':'Để sau'}</button></div></form>`;
    const back=document.activeElement,done=v=>{d.remove();asking=null;try{back&&back.focus()}catch(e){}res(v)};
    d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const v=d.querySelector('input').value.trim();if(v)done(v)});
    d.querySelector('.ghost').addEventListener('click',()=>done(''));d.addEventListener('keydown',e=>{if(e.key==='Escape')done('')});
    document.body.appendChild(d);d.querySelector('input').focus()});
  return asking}
function makeAi(getLang){
  const pick=code=>{const m=MSG[code]||MSG.failed;return getLang()==='en'?m[1]:m[0]};
  const fail=code=>{const e=new Error(code);e.code=code;e.userMsg=pick(code);return e};
  const MARK=/\n?\[\[BLOOM_ERROR:([a-z_]+)\]\]\s*$/;
  return async function ai(prompt,opts){
    opts=opts||{};
    if(!navigator.onLine)throw fail('offline');
    let r;
    const send=()=>fetch('/api/grade',{method:'POST',headers:{'content-type':'application/json','x-ai-pass':encodeURIComponent(getPass())},body:JSON.stringify({prompt:String(prompt),mode:opts.mode||'grade',image:opts.image||undefined})});
    try{r=await send();
      /* Locked site: ask for the passcode, keep it on this device only, then send again. */
      for(let n=0;r.status===401&&n<4;n++){const p=await askPass(getLang()==='en',n>0||!!getPass());if(!p)break;setPass(p);r=await send()}}
    catch(e){throw fail(navigator.onLine?'failed':'offline')}
    if(!r.ok){let code=(r.status===404||r.status===405||r.status===501)?'not_deployed':'failed';try{const j=await r.json();if(j&&j.error)code=j.error}catch(e){}throw fail(code)}
    let text='';
    if(r.body&&r.body.getReader){
      const rd=r.body.getReader(),dec=new TextDecoder();
      for(;;){const {done,value}=await rd.read();if(done)break;text+=dec.decode(value,{stream:true});const shown=text.replace(/\n?\[\[BLOOM_ERROR[^\]]*\]?\]?\s*$/,'');if(opts.onText&&shown)opts.onText({text:shown})}
      text+=dec.decode();
    }else text=await r.text();
    const m=text.match(MARK);
    if(m){text=text.replace(MARK,'').trim();if(!text)throw fail(m[1])}
    return{text:text.trim()};
  };
}

/* ---------- Installable app ---------- */
let deferred=null;
const UA=navigator.userAgent;
const inApp=/Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|musical_ly|BytedanceWebview|TikTok|; wv\)/i.test(UA);
const iosSafari=isIOS&&/Safari/i.test(UA)&&!/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//i.test(UA)&&!inApp;
const samsung=/SamsungBrowser/i.test(UA);
const mobile=isIOS||isAndroid;
const T={
  vi:{btn:'Cài app',title:'Đưa Bloom English lên màn hình chính',close:'Đã hiểu',
    iosSafari:['Bấm nút Chia sẻ (ô vuông có mũi tên đi lên) ở thanh dưới hoặc trên của Safari.','Kéo xuống và chọn "Thêm vào MH chính".','Bấm "Thêm". Biểu tượng bông hoa Bloom English sẽ hiện trên màn hình chính.'],
    iosOther:['Bấm nút Chia sẻ của trình duyệt (ô vuông có mũi tên đi lên, hoặc trong menu ⋯).','Chọn "Thêm vào MH chính", rồi bấm "Thêm".','Nếu không thấy mục này, hãy mở trang bằng Safari và làm lại.'],
    iosInApp:['Bạn đang mở trang trong một ứng dụng khác (ví dụ Zalo hay Facebook), nơi này không cài được app.','Bấm ⋯ hoặc biểu tượng la bàn rồi chọn "Mở bằng Safari" (hoặc sao chép đường link và dán vào Safari).','Trong Safari: bấm nút Chia sẻ, chọn "Thêm vào MH chính", rồi bấm "Thêm".'],
    androidInApp:['Bạn đang mở trang trong một ứng dụng khác (ví dụ Zalo hay Facebook), nơi này không cài được app.','Bấm ⋮ ở góc trên rồi chọn "Mở bằng trình duyệt" hoặc "Mở trong Chrome".','Trong Chrome, bấm lại nút "Cài app" trên trang.'],
    samsung:['Bấm nút menu ≡ ở thanh dưới của Samsung Internet.','Chọn "Thêm trang vào", rồi chọn "Màn hình chính".','Bấm "Thêm".'],
    android:['Bấm nút ⋮ ở góc trên bên phải của Chrome.','Chọn "Cài đặt ứng dụng" hoặc "Thêm vào Màn hình chính".','Bấm "Cài đặt". Nếu không thấy biểu tượng trên màn hình chính, hãy tìm "Bloom English" trong danh sách ứng dụng rồi giữ và kéo ra.'],
    installing:'Điện thoại đang cài Bloom English. Biểu tượng sẽ hiện trên màn hình chính sau vài giây. Nếu không thấy, hãy tìm "Bloom English" trong danh sách ứng dụng rồi giữ và kéo ra màn hình chính.',
    installed:'Đã cài xong Bloom English.'},
  en:{btn:'Install app',title:'Add Bloom English to your home screen',close:'Got it',
    iosSafari:['Tap the Share button (the square with an arrow pointing up) in Safari.','Scroll down and choose "Add to Home Screen".','Tap "Add". The Bloom English flower icon appears on your home screen.'],
    iosOther:['Tap the browser\'s Share button (the square with an up arrow, or in the ⋯ menu).','Choose "Add to Home Screen", then tap "Add".','If you can\'t see it, open the page in Safari and try again.'],
    iosInApp:['This page is open inside another app (such as Zalo or Facebook), which can\'t install apps.','Tap ⋯ or the compass icon and choose "Open in Safari" (or copy the link into Safari).','In Safari, tap Share, choose "Add to Home Screen", then tap "Add".'],
    androidInApp:['This page is open inside another app (such as Zalo or Facebook), which can\'t install apps.','Tap ⋮ at the top and choose "Open in browser" or "Open in Chrome".','In Chrome, tap the "Install app" button on the page again.'],
    samsung:['Tap the ≡ menu at the bottom of Samsung Internet.','Choose "Add page to", then "Home screen".','Tap "Add".'],
    android:['Tap the ⋮ button at the top right of Chrome.','Choose "Install app" or "Add to Home screen".','Tap "Install". If the icon isn\'t on your home screen, find "Bloom English" in your app list, then press and drag it out.'],
    installing:'Your phone is installing Bloom English. The icon appears on the home screen in a few seconds. If you can\'t see it, find "Bloom English" in your app list and drag it to the home screen.',
    installed:'Bloom English is installed.'}
};
function showGuide(t,steps,note){
  let box=document.getElementById('installGuide');if(box)box.remove();
  box=document.createElement('div');box.id='installGuide';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(30,10,30,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px';
  const card=document.createElement('div');
  card.style.cssText='background:var(--card,#fff);color:var(--ink,#0b1f52);border-radius:22px;max-width:460px;width:100%;padding:20px 22px;box-shadow:0 10px 40px rgba(0,0,0,.25);font-size:16px;line-height:1.5';
  const h=document.createElement('h3');h.textContent=t.title;h.style.cssText='margin:0 0 10px;font-size:20px';card.appendChild(h);
  if(note){const p=document.createElement('p');p.textContent=note;p.style.margin='0 0 10px';card.appendChild(p)}
  if(steps&&steps.length){const ol=document.createElement('ol');ol.style.cssText='margin:0 0 14px;padding-left:22px';for(const st of steps){const li=document.createElement('li');li.textContent=st;li.style.marginBottom='6px';ol.appendChild(li)}card.appendChild(ol)}
  const b=document.createElement('button');b.textContent=t.close;b.style.cssText='width:100%';b.addEventListener('click',()=>box.remove());card.appendChild(b);
  box.addEventListener('click',e=>{if(e.target===box)box.remove()});
  box.appendChild(card);document.body.appendChild(box);
}
function setupInstall(getLang){
  const btn=document.getElementById('installBtn');
  const tx=()=>T[getLang()==='en'?'en':'vi'];
  const label=()=>{if(btn)btn.textContent=tx().btn};
  if('serviceWorker' in navigator&&window.isSecureContext){
    window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})});
  }
  if(!btn||standalone())return{label};
  const show=()=>{label();btn.hidden=false};
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;show()});
  window.addEventListener('appinstalled',()=>{deferred=null;btn.hidden=true;if(window.BLOOM_TOAST)window.BLOOM_TOAST(tx().installed)});
  /* On phones the button always shows, so every browser gets a way in. */
  if(mobile)show();
  btn.addEventListener('click',async()=>{
    const t=tx();
    if(deferred){
      const d=deferred;deferred=null;
      try{d.prompt();const c=await d.userChoice;if(c&&c.outcome==='accepted'){if(isAndroid)showGuide(t,null,t.installing);return}}catch(e){}
      if(!mobile)btn.hidden=true;
      return;
    }
    if(isIOS)return showGuide(t,inApp?t.iosInApp:iosSafari?t.iosSafari:t.iosOther);
    if(isAndroid)return showGuide(t,inApp?t.androidInApp:samsung?t.samsung:t.android);
    showGuide(t,null,getLang()==='en'?'Open the browser menu and choose "Install Bloom English".':'Mở menu của trình duyệt và chọn "Cài đặt Bloom English".');
  });
  return{label};
}

window.BLOOM_WEB={dictation,makeAi,setupInstall};
})();
