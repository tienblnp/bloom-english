/* Bloom English: "Nghe lại giọng mình" (#voice). Record a sentence, play it next to the model, compare the melody of the two voices,
   and keep recordings to hear the difference a month later.
   Recordings stay on this device only (IndexedDB "bloom-voice"); they are not synced and not sent anywhere.
   For each line the first recording and the five newest are kept. */
(function(){
'use strict';
const B=window.BLOOM,root=document.getElementById('voiceRoot');if(!B||!root)return;
const {L,esc,tr,toast}=B,LN=window.VOICE_LINES||[],SET=window.VOICE_SETS||[],TX=window.VOICE_TEXTS||[];
const on=()=>location.hash==='#voice',$=s=>root.querySelector(s);
const U={g:'down',i:0,own:'',rec:null,list:[],err:'',model:null,mine:null,run:0};
const can=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder&&window.indexedDB);
/* ---------- storage ---------- */
let DB=null;
const db=()=>DB||(DB=new Promise((ok,no)=>{const r=indexedDB.open('bloom-voice',1);r.onupgradeneeded=()=>{r.result.createObjectStore('r',{keyPath:'id',autoIncrement:true}).createIndex('k','k')};r.onsuccess=()=>ok(r.result);r.onerror=()=>{DB=null;no(r.error)}}));
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('r',m),q=f(t.objectStore('r'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})};
const all=k=>tx('readonly',s=>s.index('k').getAll(k));
/* ---------- the line being practised: [group, English, Vietnamese, tip, title] ---------- */
const saved=()=>{const s=B.getS().talk&&B.getS().talk.s||{};return Object.entries(s).filter(([,x])=>(x.at||0)>(x.x||0)).map(([en,x])=>['saved',en,x.vi,''])};
const lines=()=>U.g==='text'?TX.map(x=>['text',x.p,'','',L(...x.t)]):U.g==='saved'?saved():U.g==='own'?[['own',U.own.trim(),'','']]:LN.filter(x=>x[0]===U.g);
const cur=()=>{const l=lines();return l[Math.min(U.i,l.length-1)]};
const slot=t=>window.TALK_REV?TALK_REV.slot(t):0;
/* ---------- play ---------- */
let AU=null;
function stop(){if(AU){AU.pause();const f=AU.fin;AU=null;if(f)f()}if(window.BLOOM_TTS)BLOOM_TTS.stop();B.stopSpeak()}
const playModel=t=>{stop();return window.BLOOM_TTS?BLOOM_TTS.play([{t,who:slot(t)}],{rate:1}):Promise.resolve()};
function playRec(r){stop();return new Promise(ok=>{const u=URL.createObjectURL(r.b),a=AU=new Audio(u);a.fin=()=>{URL.revokeObjectURL(u);ok()};a.onended=a.onerror=()=>{if(AU===a){AU=null;a.fin()}};a.play().catch(()=>{if(AU===a){AU=null;a.fin()}})})}
/* ---------- melody: pitch every 10 ms, by autocorrelation on 8 kHz sound ---------- */
let AC=null;const ac=()=>AC||(AC=new (window.AudioContext||window.webkitAudioContext)());
async function decode(buf){const a=await new Promise((ok,no)=>{const p=ac().decodeAudioData(buf,ok,no);if(p&&p.catch)p.catch(no)});const x=a.getChannelData(0),st=Math.max(1,Math.floor(a.sampleRate/8000)),n=Math.floor(x.length/st),o=new Float32Array(n);
  for(let i=0;i<n;i++){let s=0;for(let j=0;j<st;j++)s+=x[i*st+j];o[i]=s/st}return {x:o,r:a.sampleRate/st}}
function melody({x,r}){const hop=Math.round(r*.01),win=Math.round(r*.04),lo=Math.floor(r/400),hi=Math.ceil(r/70),e=[],f=[];
  for(let p=0;p+win+hi<x.length;p+=hop){let s=0;for(let i=0;i<win;i++)s+=x[p+i]*x[p+i];e.push(Math.sqrt(s/win))}
  const mx=Math.max(...e,1e-6),v=e.map(q=>q>mx*.08),a=v.indexOf(true),z=v.lastIndexOf(true);if(a<0)return null;
  for(let k=a;k<=z;k++){if(!v[k]){f.push(0);continue}const p=k*hop,c=new Float32Array(hi+1);let best=0;
    for(let g=lo;g<=hi;g++){let s=0,q=0,w=0;for(let i=0;i<win;i++){const m=x[p+i],n=x[p+i+g];s+=m*n;q+=m*m;w+=n*n}c[g]=s/Math.sqrt(q*w+1e-9);if(c[g]>best)best=c[g]}
    /* the shortest period that is nearly as good as the best one, so the pitch does not jump an octave */
    let bg=0;if(best>.55)for(let g=lo+1;g<hi;g++)if(c[g]>=best*.9&&c[g]>=c[g-1]&&c[g]>=c[g+1]){bg=g;break}f.push(bg?r/bg:0)}
  const nz=f.filter(Boolean).sort((p,q)=>p-q);if(nz.length<8)return null;
  const med=nz[nz.length>>1],st=f.map(q=>{if(!q)return null;const s=12*Math.log2(q/med);return Math.abs(s)>14?null:s});
  return {st:st.map((q,i)=>{if(q==null)return null;const w=[];for(let j=-3;j<=3;j++)if(st[i+j]!=null)w.push(st[i+j]);w.sort((m,n)=>m-n);return w.length<4?null:w[w.length>>1]}),sec:(z-a+1)*.01}}
async function modelMel(t){if(!window.BLOOM_TTS||!BLOOM_TTS.sentences)return null;const s=slot(t),l=BLOOM_TTS.sentences(t),K=window.BLOOM_AUDIO_KEYS||'',pcs=[];let r=0;if(l.length>2)return null;
  for(const x of l){const k=BLOOM_TTS.audioKey(s,x);if(!K.includes(k))return null;const q=await fetch('/audio/'+k.slice(0,2)+'/'+k+'.mp3');if(!q.ok)return null;const d=await decode(await q.arrayBuffer());r=d.r;pcs.push(d.x)}
  const o=new Float32Array(pcs.reduce((a,x)=>a+x.length,0));let p=0;pcs.forEach(x=>{o.set(x,p);p+=x.length});return melody({x:o,r})}
async function compare(){const t=cur()&&cur()[1],me=++U.run,r=U.list[U.list.length-1];if(!t||!r||U.g==='text')return;
  try{const [a,b]=await Promise.all([modelMel(t).catch(()=>null),r.b.arrayBuffer().then(decode).then(melody)]);if(me!==U.run)return;U.model=a;U.mine=b}catch(e){}const el=$('#vcMel');if(el&&me===U.run)el.innerHTML=melHTML()}
const nums=m=>m.st.filter(x=>x!=null),avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const end=m=>{const v=nums(m),n=v.length;return n<12?0:avg(v.slice(-Math.ceil(n*.12)))-avg(v.slice(-Math.ceil(n*.4),-Math.ceil(n*.2)))};
const span=m=>{const v=nums(m).sort((a,b)=>a-b);return v[Math.floor(v.length*.95)]-v[Math.floor(v.length*.05)]};
function melHTML(){if(!U.mine)return '';const W=640,H=180,y=v=>H/2-Math.max(-10,Math.min(10,v))*8;
  const path=m=>{let d='',pen=0;m.st.forEach((v,i)=>{if(v==null){pen=0;return}d+=(pen?'L':'M')+(12+i/(m.st.length-1||1)*(W-24)).toFixed(1)+' '+y(v).toFixed(1);pen=1});return d},tip=[];
  if(U.model){const a=U.model,b=U.mine,ea=end(a),eb=end(b);
    if(span(b)<span(a)*.6)tip.push(L('Giọng bạn phẳng hơn mẫu. Thử nói cao hơn hẳn ở từ quan trọng.','Your voice is flatter than the model. Go clearly higher on the key word.'));
    if(ea>1.5&&eb<0)tip.push(L('Mẫu lên giọng ở cuối, còn bạn xuống giọng.','The model rises at the end; yours falls.'));else if(ea<-1.5&&eb>.8)tip.push(L('Mẫu xuống giọng ở cuối, còn bạn lên giọng.','The model falls at the end; yours rises.'));
    if(b.sec>a.sec*1.45)tip.push(L('Bạn nói chậm hơn mẫu khá nhiều. Thử nối các từ nhỏ lại.','You are much slower than the model. Try linking the small words.'));else if(b.sec<a.sec*.7)tip.push(L('Bạn nói nhanh hơn mẫu nhiều. Thử dừng nhẹ giữa các ý.','You are much faster than the model. Pause lightly between ideas.'));
    if(!tip.length)tip.push(L('Đường giọng khá gần mẫu. Nghe lại để tự kiểm tra từng âm.','Your melody is close to the model. Listen again to check single sounds.'))}
  const ln=(m,c)=>`<path d="${path(m)}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<h4>${L('Đường lên xuống của giọng','The melody of your voice')}</h4><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('Cao độ giọng của bạn và giọng mẫu','Pitch of your voice and the model')}"><line x1="12" x2="${W-12}" y1="${H/2}" y2="${H/2}" stroke="var(--line)"/>${U.model?ln(U.model,'var(--lav2)'):''}${ln(U.mine,'#e0559f')}</svg>
  <p class="muted vcLeg">${U.model?`<span><i style="background:var(--lav2)"></i>${L('Mẫu','Model')} · ${U.model.sec.toFixed(1)}s</span>`:''}<span><i style="background:#e0559f"></i>${L('Bạn','You')} · ${U.mine.sec.toFixed(1)}s</span></p>${tip.length?`<ul>${tip.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}<p class="muted" style="font-size:14.5px">${L('Máy ước lượng nên có thể lệch khi có tiếng ồn. Tai bạn vẫn là thước đo chính.','An estimate that noise can disturb. Your own ear is still the best judge.')}</p>`}
/* ---------- record ---------- */
let opening=false;
async function start(){if(opening||U.rec)return;stop();U.err='';let st;opening=true;
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){U.err=e&&e.name==='NotAllowedError'?L('Bạn chưa cho phép dùng micro. Mở cài đặt của trình duyệt cho trang này và bật micro.','Microphone access is off. Turn it on for this site in your browser settings.'):L('Không mở được micro trên máy này.','Could not open the microphone on this device.');return draw()}finally{opening=false}
  if(!on())return st.getTracks().forEach(t=>t.stop());
  const k=cur()[1],ty=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t)),r=new MediaRecorder(st,ty?{mimeType:ty}:undefined),ch=[],t0=Date.now(),mx=U.g==='text'?120:30;
  U.rec=r;window.BLOOM_REC_ON=true;r.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
  r.onstop=async()=>{clearInterval(r.tm);st.getTracks().forEach(t=>t.stop());U.rec=null;window.BLOOM_REC_ON=false;const s=(Date.now()-t0)/1000;if(r.drop)return draw();
    if(s<.6||!ch.length){U.err=L('Bản ghi quá ngắn, bạn thử lại nhé.','That was too short, please try again.');return draw()}
    let good=false;
    try{await tx('readwrite',o=>o.add({k,at:Date.now(),s,b:new Blob(ch,{type:r.mimeType||ty||'audio/webm'})}));good=true;const l=await all(k);if(l.length>6)for(const x of l.slice(1,l.length-5))await tx('readwrite',o=>o.delete(x.id))}
    catch(e){U.err=L('Không lưu được bản ghi trên máy này.','The recording could not be saved on this device.')}
    if(good)B.awardOnce('voice'+k.slice(0,40),6,'speak');await load();const n=U.list[U.list.length-1];if(good&&n&&on())playRec(n)};
  r.start();r.tm=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000),e=$('#vcT');if(e)e.textContent=s+'s';if(s>=mx&&r.state==='recording')r.stop()},250);draw()}
function cancel(){if(U.rec){U.rec.drop=1;U.rec.stop()}}
/* ---------- page ---------- */
async function load(){const c=cur();U.list=[];U.model=U.mine=null;U.run++;if(can&&c&&c[1])try{U.list=await all(c[1])}catch(e){}draw();compare()}
const dt=t=>new Date(t).toLocaleDateString(B.lang()==='en'?'en-GB':'vi-VN',{day:'numeric',month:'numeric',year:'numeric'});
function draw(){if(!on())return;const l=lines(),c=cur(),n=U.list.length,last=U.list[n-1],R=!!U.rec,dis=R?'disabled':'';
  const listHTML=n?`${n>1?`<button class="soft" data-x="cmp" style="margin-bottom:10px">${L('Nghe bản đầu tiên rồi bản mới nhất','First recording, then the newest')}</button>`:''}${U.list.slice().reverse().map((r,i)=>`<div class="vcR"><button class="ghost" data-p="${r.id}" aria-label="${L('Nghe','Play')}">▶</button><span><b>${dt(r.at)}</b> <span class="muted">${r.s.toFixed(1)}s${i===n-1&&n>1?' · '+L('bản đầu tiên','first one'):i===0&&n>1?' · '+L('mới nhất','newest'):''}</span></span><button class="ghost" data-d="${r.id}" aria-label="${L('Xóa','Delete')}">✕</button></div>`).join('')}`:`<p class="muted">${U.g==='text'?L('Mỗi tháng đọc đoạn này một lần. Sau vài tháng, nghe lại bản đầu tiên để so với bây giờ.','Read this text once a month. After a few months, play the first recording and compare.'):L('Chưa có bản ghi nào.','Nothing recorded yet.')}</p>`;
  const main=c&&c[1]?`${l.length>1?`<div class="row" style="justify-content:space-between"><button class="ghost" data-x="prev" ${dis} aria-label="${L('Câu trước','Previous')}">←</button><span class="badge">${Math.min(U.i,l.length-1)+1}/${l.length}</span><button class="ghost" data-x="next" ${dis} aria-label="${L('Câu sau','Next')}">→</button></div>`:''}
  ${c[4]?`<h3 style="margin-top:14px">${esc(c[4])}</h3>`:''}${U.g==='own'?'':`<p class="${U.g==='text'?'vcTx':'vcS'}">${esc(c[1])}${c[2]?tr(esc(c[2])):''}</p>`}${c[3]?`<p class="vcTip">👂 ${esc(c[3])}</p>`:''}
  <div class="row" style="margin-top:12px"><button class="soft" data-x="model" ${dis}>🔊 ${L('Nghe mẫu','Model')}</button>${R?`<button class="mic on" data-x="stop">⏹ ${L('Dừng','Stop')} <span id="vcT">0s</span></button>`:`<button class="mic" data-x="rec">⏺ ${n?L('Ghi lại','Record again'):L('Ghi âm','Record')}</button>`}</div>
  ${last&&!R?`<div class="row" style="margin-top:12px"><button data-x="me">▶ ${L('Nghe tôi','Play mine')}</button><button class="ghost" data-x="both">${L('Mẫu rồi tôi','Model, then me')}</button></div><div id="vcMel">${melHTML()}</div>`:''}`:U.g==='saved'?`<p>${L('Bạn chưa lưu câu nào. Bấm ☆ cạnh một câu ở mục Giao tiếp.','No saved sentences yet. Tap ☆ next to a sentence in Real life.')}</p>`:'';
  root.innerHTML=`<h2>${L('Nghe lại giọng mình','Hear yourself')}</h2><p class="muted">${L('Nghe mẫu, ghi âm, rồi nghe hai giọng cạnh nhau. Bản ghi chỉ nằm trên máy này.','Hear the model, record yourself, then play both side by side. Recordings stay on this device.')}</p>
  <div class="tabs" role="group">${[...SET,['text',['Đoạn mốc hằng tháng','Monthly milestone']],['saved',['Câu đã lưu','Saved sentences']],['own',['Câu của tôi','My own sentence']]].map(([k,t])=>`<button data-g="${k}" aria-pressed="${U.g===k}" ${dis}>${L(...t)}</button>`).join('')}</div>
  ${!can?`<div class="card"><p>${L('Trình duyệt này chưa hỗ trợ ghi âm. Bạn mở trang bằng Chrome, Edge hoặc Safari bản mới nhé.','This browser cannot record. Please use a recent Chrome, Edge or Safari.')}</p></div>`:`<div class="vcG"><div class="card">${U.g==='own'?`<label><b>${L('Gõ một câu tiếng Anh bạn muốn luyện, rồi bấm Enter','Type an English sentence to practise, then press Enter')}</b><input id="vcOwn" maxlength="200" value="${esc(U.own)}" style="margin-top:8px" ${dis}></label>`:''}${main}${U.err?`<p role="alert" style="color:var(--bad);margin:12px 0 0">${esc(U.err)}</p>`:''}</div>
  <div class="card"><h3>${L('Bản ghi của câu này','Recordings of this line')}</h3>${listHTML}<p class="muted" style="margin:12px 0 0;font-size:14.5px">${L('Trang giữ bản đầu tiên và 5 bản mới nhất của mỗi câu. Xóa dữ liệu trình duyệt sẽ mất bản ghi.','The first and the five newest recordings of each line are kept. Clearing browser data removes them.')} <button class="vcDel" data-x="wipe">${L('Xóa tất cả bản ghi','Delete all recordings')}</button></p></div></div>`}`}
let arm=0;
root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,c=cur(),last=U.list[U.list.length-1];
  if(d.g){stop();U.g=d.g;U.i=0;U.err='';return load()}
  if(d.p){const r=U.list.find(x=>x.id===+d.p);return void(r&&playRec(r))}
  if(d.d){stop();await tx('readwrite',o=>o.delete(+d.d));return load()}
  switch(d.x){
    case 'prev':case 'next':{const n=lines().length;stop();U.err='';U.i=(Math.min(U.i,n-1)+(d.x==='next'?1:-1)+n)%n;return load()}
    case 'model':return void playModel(c[1]);
    case 'rec':return start();
    case 'stop':return U.rec&&U.rec.stop();
    case 'me':return void playRec(last);
    case 'both':if(await playModel(c[1])==='stopped')return;if(on()&&!U.rec&&cur()&&cur()[1]===c[1])playRec(last);return;
    case 'cmp':{const a=U.list[0];await playRec(a);if(on()&&!U.rec&&U.list.includes(last)&&!AU)playRec(last);return}
    case 'wipe':if(Date.now()-arm>3500){arm=Date.now();b.textContent=L('Bấm lần nữa để xóa hết','Press again to delete all');return}arm=0;stop();await tx('readwrite',o=>o.clear());toast(L('Đã xóa các bản ghi','Recordings deleted'));return load()}});
root.addEventListener('change',e=>{if(e.target.id==='vcOwn'){U.own=e.target.value;load()}});
document.addEventListener('bloom:view',e=>{if(e.detail==='voice')load();else{cancel();if(root.innerHTML){stop();root.innerHTML=''}}});
document.querySelector('.lang').addEventListener('click',()=>setTimeout(draw,0));
const css=document.createElement('style');
css.textContent=`.vcG{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;align-items:start;margin-top:14px}.vcS{font:700 27px/1.3 "Baloo 2",sans-serif;margin:16px 0 10px}.vcS .tr{font-family:Quicksand,sans-serif}.vcTx{font-size:19px;line-height:1.75}.vcTip{background:var(--lav);border-radius:14px;padding:10px 14px}
#vcMel svg{width:100%;height:auto;background:var(--bg);border-radius:16px}#vcMel h4{margin:18px 0 8px}.vcLeg{display:flex;gap:18px;margin:8px 0}.vcLeg i{display:inline-block;width:14px;height:14px;border-radius:5px;margin-right:6px;vertical-align:-2px}
.vcR{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}.vcR>span{flex:1}.vcR button{padding:0;width:44px;min-height:44px;flex:none}.vcDel{background:none;color:var(--soft);text-decoration:underline;padding:0;min-height:0;font-size:14.5px;font-weight:600}
@media(max-width:860px){.vcG{grid-template-columns:1fr}}`;
document.head.appendChild(css);
if(on())load();
})();
