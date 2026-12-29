/* Bloom English: reading aloud with the browser's own voices (speechSynthesis), made sturdy for Android.
   Android Chrome often drops speech that starts right after cancel(), cuts off long text, loads its
   voice list late and sometimes never fires onend. This player waits for voices, pauses briefly after a
   cancel, speaks short pieces one at a time, keeps going when an event never comes, and opens a help
   panel (how to turn on an English voice, check the volume) when nothing can be heard. */
(function(){
  const has=()=>'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
  const UA=navigator.userAgent||'';
  const OS=/Android/i.test(UA)?'android':/iPhone|iPad|iPod/i.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1)?'ios':'desktop';
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const vi=()=>{try{return !(window.BLOOM&&BLOOM.lang&&BLOOM.lang()==='en')}catch(e){return true}};
  const L=(a,b)=>vi()?a:b;
  const S={tok:0,cancelAt:0,voices:[],loaded:false,lastErr:'',shown:{},okOnce:false};

  function load(){try{const v=speechSynthesis.getVoices()||[];if(v.length){S.voices=v;S.loaded=true}}catch(e){}return S.voices}
  if(has()){load();try{speechSynthesis.addEventListener('voiceschanged',load)}catch(e){}
    /* Remember every cancel, whoever calls it, so the next speak waits long enough for Android. */
    try{const oc=speechSynthesis.cancel.bind(speechSynthesis);speechSynthesis.cancel=function(){S.cancelAt=Date.now();return oc()}}catch(e){}}
  function waitVoices(ms){return new Promise(res=>{if(load().length)return res(S.voices);const t0=Date.now(),iv=setInterval(()=>{if(load().length||Date.now()-t0>ms){clearInterval(iv);res(S.voices)}},100)})}
  const isEn=v=>/^en([-_]|$)/i.test(v.lang||'');
  function enVoices(){const rank=v=>(/en[-_]GB/i.test(v.lang)?0:/en[-_]US/i.test(v.lang)?1:2)+(v.localService===false?.5:0);return load().filter(isEn).sort((a,b)=>rank(a)-rank(b))}
  const langOf=v=>(v&&v.lang||'en-US').replace('_','-');

  /* Short pieces: Android's engine refuses long text and the desktop Chrome voice stops after about 15 seconds. */
  function pieces(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return [];if(t.length<=180)return [t];
    const out=[];let buf='';(t.match(/[^.!?;:]+[.!?;:]+["'”’)\]]*\s*|[^.!?;:]+$/g)||[t]).forEach(s=>{
      while(s.length>180){let k=s.lastIndexOf(',',180);if(k<60)k=s.lastIndexOf(' ',180);if(k<20)k=180;if(buf.trim()){out.push(buf.trim());buf=''}out.push(s.slice(0,k+1).trim());s=s.slice(k+1)}
      if((buf+s).length>180&&buf.trim()){out.push(buf.trim());buf=''}buf+=s});
    if(buf.trim())out.push(buf.trim());return out}

  /* ---------- Recorded audio (files made ahead of time, the same on every browser) ----------
     Each sentence of each speaker slot has its own MP3 under /audio/, named by a hash of slot and text.
     audio/index.js lists the files (window.BLOOM_AUDIO_KEYS). When every sentence of a line has a file,
     the line plays from the files; otherwise the browser voice reads it. */
  const SLOTS=4;
  function sentences(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return [];const out=[];
    (t.match(/[^.!?]+[.!?]+["'”’)]*\s*|[^.!?]+$/g)||[t]).forEach(x=>{x=x.trim();if(!x)return;
      while(x.length>220){let k=x.lastIndexOf(',',200);if(k<60)k=x.lastIndexOf(' ',200);if(k<20)k=200;out.push(x.slice(0,k+1).trim());x=x.slice(k+1).trim()}
      if(x)out.push(x)});return out}
  function hashKey(s){let h1=0x811c9dc5,h2=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=(Math.imul(h2,33)+c)>>>0}return ('000000'+h1.toString(36)).slice(-7)+('000000'+h2.toString(36)).slice(-7)}
  const audioKey=(slot,sent)=>hashKey((slot%SLOTS)+'|'+sent);
  const AUD={keys:null,el:null,pre:null,fin:null,bad:0};
  function keys(){const k=window.BLOOM_AUDIO_KEYS;/* the lists arrive one by one */if(typeof k==='string'&&k&&AUD.src!==k){AUD.src=k;AUD.keys=new Set(k.split(' '))}return AUD.keys}
  function fileFor(key){return '/audio/'+key.slice(0,2)+'/'+key+'.mp3'}
  function audioPlan(text,slot){const ks=keys();if(!ks||AUD.bad>=3)return null;const ss=sentences(text);if(!ss.length)return null;
    /* the speaker's own voice first; otherwise any recorded voice (single words and reading texts are recorded in voice 0) */
    const tryS=sl=>{const out=ss.map(x=>audioKey(sl,x));return out.every(k=>ks.has(k))?out:null};
    let p=tryS(slot);for(let sl=0;!p&&sl<SLOTS;sl++)if(sl!==slot%SLOTS)p=tryS(sl);
    if(!p&&ss.length===1&&/^[\p{L}'’ -]+$/u.test(ss[0])&&ss[0]!==ss[0].toLowerCase()){const k=audioKey(0,ss[0].toLowerCase());if(ks.has(k))p=[k]}
    return p}
  function prefetch(key){if(!key)return;try{const a=new Audio();a.preload='auto';a.src=fileFor(key);AUD.pre=a}catch(e){}}
  function playFile(key,rate,tok,next){return new Promise(res=>{
    let a=AUD.el;if(!a){try{a=AUD.el=new Audio()}catch(e){return res('err')}}
    let done=false,t=0;const fin=r=>{if(done)return;done=true;clearTimeout(t);a.onended=a.onerror=a.onplaying=null;AUD.fin=null;res(r)};AUD.fin=fin;
    a.onended=()=>fin('end');a.onerror=()=>fin('err');a.onplaying=()=>{S.okOnce=true;prefetch(next)};
    try{a.defaultPlaybackRate=rate||1}catch(e){}a.src=fileFor(key);try{a.playbackRate=rate||1}catch(e){}
    let p;try{p=a.play()}catch(e){return fin('err')}
    if(p&&p.catch)p.catch(e=>fin(e&&e.name==='NotAllowedError'?'notallowed':e&&e.name==='AbortError'?'stopped':'err'));
    /* Not started after 12 s (slow or no network): give up on files and let the browser voice read. */
    t=setTimeout(()=>{if(!done&&a.paused&&!(a.currentTime>0))fin('err')},12000);
    if(tok!==S.tok)fin('stopped')})}
  function stopAudio(){try{if(AUD.el){AUD.el.pause()}}catch(e){}if(AUD.fin)AUD.fin('stopped')}

  function busy(){try{return speechSynthesis.speaking||speechSynthesis.pending}catch(e){return false}}
  function stop(){S.tok++;stopAudio();if(!has())return;try{if(busy()||speechSynthesis.paused)speechSynthesis.cancel()}catch(e){}}

  /* One utterance. Resolves 'end', 'nostart', or 'err:<code>'. */
  function speakOne(text,voice,lang,rate,pitch,tok){return new Promise(res=>{
    let started=false,done=false,t1=0,t2=0,t3x=null;const fin=r=>{if(done)return;done=true;clearTimeout(t1);clearTimeout(t2);if(t3x)t3x();res(r)};
    let u;try{u=new SpeechSynthesisUtterance(text)}catch(e){return fin('err:construct')}
    if(voice)u.voice=voice;u.lang=lang;u.rate=rate||1;if(pitch)u.pitch=pitch;u.volume=1;
    const guard=()=>{const ms=text.length/(12*(rate||1))*1000*1.8+4000;t2=setTimeout(function chk(){if(done)return;if(tok!==S.tok)return fin('end');
      if(busy()&&!chk.again){chk.again=true;t2=setTimeout(chk,ms);return}if(busy()){try{speechSynthesis.cancel()}catch(e){}}fin('end')},ms)};
    /* Some Android engines never send onend: once speaking has stopped for a second, move on. */
    let quiet=0,t3=0;const poll=()=>{if(done)return;quiet=busy()?0:quiet+1;if(quiet>=2)return fin('end');t3=setTimeout(poll,500)};
    const begin=()=>{guard();t3=setTimeout(poll,1000);t3x=()=>clearTimeout(t3)};
    u.onstart=()=>{if(started)return;started=true;S.okOnce=true;clearTimeout(t1);begin()};
    u.onend=()=>fin('end');
    u.onerror=e=>fin('err:'+(e&&e.error||'unknown'));
    try{if(speechSynthesis.paused)speechSynthesis.resume()}catch(e){}
    try{speechSynthesis.speak(u)}catch(e){return fin('err:speak')}
    /* No start event after 5 s: nothing is playing (or the engine is stuck saying it speaks), so cancel and retry. */
    t1=setTimeout(()=>{if(done||started)return;const stuck=busy();try{speechSynthesis.cancel()}catch(e){}fin(stuck?'stuck':'nostart')},5000);
    u._keep=u;S.cur=u;})}

  /* items: [{t:text, who:speaker number or name}]; opt: {rate, onItem(i), lang}. Resolves 'end', 'stopped' or 'fail'. */
  async function play(items,opt){opt=opt||{};stop();const tok=++S.tok;
    const slotOf=[],names0=[];items.forEach(it=>{let w=(it||{}).who;if(typeof w!=='number'){if(!names0.includes(w))names0.push(w);w=names0.indexOf(w)}slotOf.push(Math.max(0,w))});
    if(opt.preferDevice&&has())await waitVoices(OS==='desktop'?800:2000);if(tok!==S.tok)return 'stopped';
    const device=opt.preferDevice&&has()&&enVoices().length>0;
    const plans=items.map((it,i)=>device?null:audioPlan((it||{}).t,slotOf[i]));
    if(!has()&&!plans.every(Boolean)){S.lastErr='nosupport';help('nosupport',true);return 'fail'}
    if(has()&&!plans.every(Boolean))await waitVoices(OS==='desktop'?800:2000);if(tok!==S.tok)return 'stopped';
    const gap=Date.now()-S.cancelAt;if(gap<350)await sleep(350-gap);if(tok!==S.tok)return 'stopped';
    const vs=has()?enVoices():[],names=[];
    const rank=v=>((opt.accent&&opt.accent!=='auto'&&langOf(v).toLowerCase().startsWith(opt.accent.toLowerCase()))?100:0)+(/natural|neural|premium|enhanced|google|microsoft.*online/i.test(v.name)?30:0)+(v.localService?2:0);
    const ranked=vs.slice().sort((a,b)=>rank(b)-rank(a)),selected=[];
    function pickVoice(w){if(!opt.natural)return vs.length?vs[Math.max(0,w)%vs.length]:null;if(selected[w])return selected[w];const preferred=vs.find(v=>v.name===opt.voiceNames?.[w]);return selected[w]=preferred||ranked.find(v=>!selected.includes(v))||ranked[w%ranked.length]||null}
    const pauseFor=it=>Math.min(1800,Math.max(100,Number(it.pause)||opt.gap||350));
    if(has()&&S.loaded&&!vs.length&&!plans.every(Boolean)){S.lastErr='novoice';help('novoice',true)}
    for(let i=0;i<items.length;i++){
      const it=items[i]||{};let w=it.who;if(typeof w!=='number'){if(!names.includes(w))names.push(w);w=names.indexOf(w)}
      const voice=pickVoice(Math.max(0,w)),pitch=vs.length<2&&w%2===1?.85:0;
      let lang=voice?langOf(voice):(opt.lang||'en-US'),useVoice=voice;
      if(opt.onItem)try{opt.onItem(i)}catch(e){}
      const plan=plans[i];
      if(plan){let r='end';
        for(let j=0;j<plan.length;j++){r=await playFile(plan[j],opt.rate,tok,plan[j+1]||(plans[i+1]||[])[0]);if(tok!==S.tok)return 'stopped';
          if(r==='notallowed'){toastMsg(L('Trình duyệt chặn tiếng. Bấm nút nghe một lần nữa nhé.','The browser blocked the sound. Tap the play button once more.'));return 'fail'}
          if(r!=='end')break;if(j<plan.length-1)await sleep(90)}
        if(r==='end'){AUD.bad=0;if(i<items.length-1)await sleep(opt.natural?pauseFor(it):220);continue}
        AUD.bad++;S.lastErr='audio-file';if(!has())return 'fail'}
      for(const p of pieces(it.t)){
        let r='',tries=0;
        while(tries<3){tries++;if(tok!==S.tok)return 'stopped';r=await speakOne(p,useVoice,lang,opt.rate,pitch,tok);if(tok!==S.tok)return 'stopped';
          if(r==='end')break;
          S.lastErr=r;
          if(r==='err:interrupted'||r==='err:canceled'){await sleep(300);continue}
          if(r==='err:not-allowed'){toastMsg(L('Trình duyệt chặn tiếng. Bấm nút nghe một lần nữa nhé.','The browser blocked the sound. Tap the play button once more.'));return 'fail'}
          if(/voice-unavailable|language-unavailable|synthesis/.test(r)&&useVoice){useVoice=null;lang='en-US';continue}
          if(r==='nostart'||r==='stuck'||r==='err:audio-busy'){try{speechSynthesis.cancel()}catch(e){}S.cancelAt=Date.now();await sleep(400);continue}
          break}
        if(r!=='end'){if(!S.okOnce||r==='nostart'||r==='stuck'||/unavailable|synthesis/.test(r)){help(r==='nostart'||r==='stuck'?'silent':'error',true);return 'fail'}}
      }
      if(opt.natural&&i<items.length-1)await sleep(pauseFor(it));
    }
    return tok===S.tok?'end':'stopped'}

  function toastMsg(m){try{if(window.BLOOM&&BLOOM.toast)return BLOOM.toast(m)}catch(e){}}

  /* ---------- Help panel ---------- */
  function steps(){
    const sb=/SamsungBrowser/i.test(UA);
    if(OS==='android'){const tip=sb?(vi()?['Bạn đang dùng <b>Samsung Internet</b>. Trình duyệt này hay không đọc được giọng trên máy không phải Samsung. Cách chắc nhất: mở trang bằng <b>Chrome</b> rồi cài lại app từ Chrome (menu ⋮ › Thêm vào màn hình chính).']:['You are using <b>Samsung Internet</b>, which often cannot speak on non-Samsung phones. The surest fix: open the page in <b>Chrome</b> and install the app again from Chrome (⋮ menu › Add to Home screen).']):[];return tip.concat(androidSteps())}
    function androidSteps(){return vi()?[
      'Tăng <b>âm lượng phương tiện</b>: bấm nút tăng âm lượng, kéo thanh có hình nốt nhạc lên (âm lượng chuông không ảnh hưởng). Tháo tai nghe Bluetooth nếu đang nối với máy khác.',
      'Mở <b>Cài đặt</b> của điện thoại, gõ tìm <b>“Chuyển văn bản thành giọng nói”</b> (hoặc “Text-to-speech”). Trên Xiaomi/Redmi: Cài đặt › Cài đặt bổ sung › Ngôn ngữ và nhập liệu › Đầu ra chuyển văn bản thành giọng nói. Trên Samsung: Cài đặt › Quản lý chung › Ngôn ngữ › Chuyển văn bản thành giọng nói.',
      'Ở <b>Công cụ ưu tiên</b>, chọn <b>Dịch vụ lời nói của Google</b> (Speech Services by Google). Nếu không có, tìm đúng tên này trên <b>CH Play</b> để cài hoặc cập nhật.',
      'Bấm <b>bánh răng</b> cạnh công cụ đó › <b>Cài đặt dữ liệu giọng nói</b> › <b>Tiếng Anh (Vương quốc Anh)</b> hoặc <b>Tiếng Anh (Hoa Kỳ)</b> › tải về (nên bật Wi-Fi). Bấm “Nghe thử” trong Cài đặt để chắc máy đọc được.',
      'Vuốt tắt hẳn Bloom English khỏi danh sách ứng dụng gần đây, mở lại rồi bấm <b>Thử giọng đọc</b> bên dưới.'
    ]:[
      'Turn up the <b>media volume</b> (the slider with a music note; ring volume does not matter). Disconnect Bluetooth headphones paired elsewhere.',
      'Open the phone’s <b>Settings</b> and search for <b>“Text-to-speech”</b>. On Xiaomi/Redmi: Settings › Additional settings › Languages & input › Text-to-speech output. On Samsung: Settings › General management › Language › Text-to-speech.',
      'Under <b>Preferred engine</b>, pick <b>Speech Services by Google</b>. If it is missing, install or update it from the <b>Play Store</b>.',
      'Tap the <b>gear</b> next to it › <b>Install voice data</b> › <b>English (United Kingdom)</b> or <b>English (United States)</b> › download (Wi-Fi helps). Use “Play” in Settings to check it speaks.',
      'Close Bloom English fully (swipe it away from recent apps), open it again and tap <b>Test the voice</b> below.'
    ]}
    if(OS==='ios')return vi()?[
      'Tăng âm lượng và gạt <b>nút im lặng</b> bên hông máy sang chế độ có tiếng.',
      'Vào <b>Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Anh</b>, tải một giọng (ví dụ Daniel hoặc Samantha).',
      'Mở trang bằng <b>Safari</b> (trình duyệt trong Zalo hay Facebook thường không đọc được), rồi bấm <b>Thử giọng đọc</b>.'
    ]:[
      'Turn the volume up and flip the <b>silent switch</b> on the side to sound.',
      'Go to <b>Settings › Accessibility › Spoken Content › Voices › English</b> and download a voice.',
      'Open the page in <b>Safari</b> (in-app browsers such as Zalo or Facebook often cannot speak), then tap <b>Test the voice</b>.'
    ];
    return vi()?[
      'Kiểm tra loa hoặc tai nghe và âm lượng của máy.',
      'Dùng Chrome, Edge hoặc Safari bản mới. Trên Windows: Cài đặt › Thời gian và ngôn ngữ › Giọng nói › thêm giọng tiếng Anh.',
      'Tải lại trang rồi bấm <b>Thử giọng đọc</b>.'
    ]:[
      'Check the speakers or headphones and the volume.',
      'Use an up-to-date Chrome, Edge or Safari. On Windows: Settings › Time & language › Speech › add an English voice.',
      'Reload the page and tap <b>Test the voice</b>.'
    ]}
  function status(){
    if(!has())return L('Trình duyệt này không có chức năng đọc. Hãy mở trang bằng Chrome (Android) hoặc Safari (iPhone).','This browser cannot read aloud. Open the page in Chrome (Android) or Safari (iPhone).');
    const all=load(),en=all.filter(isEn);
    const v=en.length?L(`Máy có ${en.length} giọng tiếng Anh (${esc(en[0].name)}).`,`${en.length} English voice(s) found (${esc(en[0].name)}).`)
      :all.length?L(`Máy có ${all.length} giọng đọc nhưng không có giọng tiếng Anh.`,`${all.length} voice(s) found but no English one.`)
      :L('Trình duyệt chưa báo giọng đọc nào.','The browser reports no voices yet.');
    return v+(S.lastErr?` <span class="muted">(${L('mã','code')}: ${esc(S.lastErr)})</span>`:'')}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function help(kind,auto){
    if(auto){if(S.shown[kind])return;S.shown[kind]=1}
    let box=document.getElementById('ttsHelp');if(box)box.remove();
    const title=kind==='novoice'?L('Máy chưa có giọng đọc tiếng Anh','No English voice on this device')
      :kind==='nosupport'?L('Trình duyệt này không đọc được','This browser cannot read aloud')
      :kind==='manual'?L('Không nghe thấy tiếng bài nghe?','Can’t hear the listening?')
      :L('Chưa phát được tiếng đọc','The voice did not play');
    box=document.createElement('div');box.id='ttsHelp';box.setAttribute('role','dialog');box.setAttribute('aria-label',title);
    box.style.cssText='position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:9999;width:min(560px,calc(100vw - 20px));max-height:80vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ddd);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);padding:16px 18px;font-size:16px;line-height:1.45';
    box.innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><b style="font-size:18px">🔈 ${title}</b><button type="button" class="ghost" data-tts="x" aria-label="${L('Đóng','Close')}" style="padding:2px 10px">✕</button></div>
      <p style="margin:8px 0">${L('Bài nghe dùng giọng đọc có sẵn trên máy. Thử lần lượt:','Listening uses the voices built into your device. Try these in order:')}</p>
      <ol style="margin:0 0 8px;padding-left:22px">${steps().map(s=>`<li style="margin:4px 0">${s}</li>`).join('')}</ol>
      <p id="ttsStat" style="margin:8px 0;font-size:14px">${status()}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-tts="test">▶ ${L('Thử giọng đọc','Test the voice')}</button><button type="button" class="ghost" data-tts="x">${L('Đóng','Close')}</button></div>`;
    document.body.appendChild(box)}
  document.addEventListener('click',e=>{
    const h=e.target.closest('[data-ttshelp]');if(h){e.preventDefault();help('manual');return}
    const b=e.target.closest('#ttsHelp [data-tts]');if(!b)return;
    if(b.dataset.tts==='x'){stop();document.getElementById('ttsHelp').remove();return}
    const st=document.getElementById('ttsStat');S.lastErr='';if(st)st.innerHTML=L('Đang phát thử…','Playing a test…');
    const was=S.okOnce;S.okOnce=false;S.shown={};
    play([{t:'Hello! If you can hear this, listening in Bloom English works.',who:0}],{rate:1}).then(r=>{
      const s=document.getElementById('ttsStat');if(!s)return;
      s.innerHTML=r==='fail'?L('<b>Máy chưa phát được câu thử.</b> Hãy làm bước 2 đến 4 rồi thử lại.','<b>The test did not play.</b> Do steps 2 to 4, then try again.')+'<br>'+status():r==='end'&&S.okOnce?L('<b>Máy đã đọc xong câu thử.</b> Nếu vẫn không nghe thấy gì, hãy tăng âm lượng phương tiện (bước 1).','<b>The test sentence finished.</b> If you heard nothing, turn up the media volume (step 1).')+'<br>'+status():status();
      if(!S.okOnce)S.okOnce=was})});

  window.BLOOM_TTS={ok:()=>has()||!!keys(),play,stop,help:()=>help('manual'),voices:enVoices,pieces,sentences,audioKey,hasAudio:(t,slot)=>!!audioPlan(t,slot||0),os:OS,state:S};
})();
