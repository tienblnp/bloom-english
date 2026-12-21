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
  not_configured:['Chấm bài bằng AI chưa được bật trên trang này. Chủ trang cần thêm khóa ANTHROPIC_API_KEY trong cài đặt Vercel.','AI feedback is not switched on for this site yet. The site owner needs to add the ANTHROPIC_API_KEY setting in Vercel.'],
  not_deployed:['Chấm bài bằng AI chỉ chạy khi trang được đưa lên Vercel.','AI feedback only works when the site runs on Vercel.'],
  bad_key:['Khóa API của trang chưa đúng hoặc đã hết hạn, nên chưa chấm được.','The site\'s API key is not valid, so feedback is not available.'],
  rate_limited:['Đang quá tải, thử lại sau ít phút nhé.','Busy right now, please try again in a few minutes.'],
  too_long:['Bài quá dài để chấm một lần, hãy rút ngắn bớt.','The answer is too long to mark in one go. Please shorten it.'],
  refused:['Không nhận xét được bài này.','This answer could not be reviewed.'],
  failed:['Chưa nhận xét được lúc này.','Feedback is not available right now.']
};
function makeAi(getLang){
  const pick=code=>{const m=MSG[code]||MSG.failed;return getLang()==='en'?m[1]:m[0]};
  const fail=code=>{const e=new Error(code);e.code=code;e.userMsg=pick(code);return e};
  const MARK=/\n?\[\[BLOOM_ERROR:([a-z_]+)\]\]\s*$/;
  return async function ai(prompt,opts){
    opts=opts||{};
    if(!navigator.onLine)throw fail('offline');
    let r;
    try{r=await fetch('/api/grade',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:String(prompt)})})}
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
function setupInstall(getLang){
  const btn=document.getElementById('installBtn');
  const label=()=>{if(btn)btn.textContent=getLang()==='en'?'Install app':'Cài app'};
  if('serviceWorker' in navigator&&window.isSecureContext){
    window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})});
  }
  if(!btn||standalone())return{label};
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;label();btn.hidden=false});
  window.addEventListener('appinstalled',()=>{deferred=null;btn.hidden=true});
  if(isIOS){label();btn.hidden=false}
  btn.addEventListener('click',async()=>{
    if(deferred){deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;btn.hidden=true;return}
    if(isIOS&&window.BLOOM_TOAST)window.BLOOM_TOAST(getLang()==='en'?'In Safari, tap Share, then "Add to Home Screen".':'Trong Safari, bấm nút Chia sẻ rồi chọn "Thêm vào MH chính".');
  });
  return{label};
}

window.BLOOM_WEB={dictation,makeAi,setupInstall};
})();
