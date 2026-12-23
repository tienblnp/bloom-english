/* Bloom English: pronunciation practice (Nói → Luyện phát âm).
   Content in pron-data.js (window.PRON_DATA): confusable sound pairs, word stress, linking, -s/-ed endings.
   Model sounds play from recorded MP3s (audio/index-pron.js) in a British (slot 0) or American (slot 2) voice.
   The learner records their own voice with the microphone (MediaRecorder) and plays it back next to the model;
   recordings stay in this page only and are never uploaded.
   Progress in S.pron = {acc:0|2, q:{pairId:best of 10}, s:{stressGroup:best %}, e:{s|ed:best %}, r:{itemKey:1}}. */
(function(){
const B=window.BLOOM,P=window.PRON_DATA;if(!B||!P)return;
const {L,esc,shuffle,toast,celebrate,shake}=B;
const root=document.getElementById('pronRoot');if(!root)return;
const S=()=>{const s=B.getS();if(!s.pron||typeof s.pron!=='object')s.pron={};const p=s.pron;['q','s','e','r'].forEach(k=>{if(!p[k]||typeof p[k]!=='object'||Array.isArray(p[k]))p[k]={}});if(p.acc!==2)p.acc=p.acc===2?2:0;return p};
const T=x=>Array.isArray(x)?L(x[0],x[1]||x[0]):String(x||'');
const U={tab:'pairs',id:null,quiz:null};

/* ---------- sound ---------- */
function play(text,rate){const tt=window.BLOOM_TTS;if(!tt)return;stopRec();stopOwn();tt.play([{t:text,who:S().acc}],{rate:rate||1})}
const stressText=(g,w)=>g.words.filter(x=>x[0]===w[0]).length>1?(/động từ|verb/.test(w[3])?'to '+w[0]:'the '+w[0]):w[0];
const sayBtn=(t,lab,cls,hide)=>`<button class="pr-say ${cls||''}" data-psay="${esc(t)}" aria-label="${hide?L('Nghe lại','Play again'):L('Nghe','Listen')+': '+esc(t)}">🔊${lab?' '+lab:''}</button>`;

/* ---------- recording your own voice ---------- */
const REC={on:null,mr:null,stream:null,chunks:[],urls:{},t:0,own:null};
const recOk=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
function stopOwn(){if(REC.own){try{REC.own.pause()}catch(e){}REC.own=null}}
function stopRec(){if(REC.mr&&REC.mr.state==='recording')try{REC.mr.stop()}catch(e){}}
async function startRec(key,max){if(!recOk())return toast(L('Trình duyệt này chưa cho ghi âm. Hãy mở trang bằng Chrome hoặc Samsung Internet bản mới.','This browser cannot record. Try a recent Chrome or Samsung Internet.'));
  if(REC.on===key)return stopRec();stopRec();stopOwn();try{window.BLOOM_TTS&&window.BLOOM_TTS.stop()}catch(e){}
  try{REC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){return toast(L('Chưa dùng được micro. Hãy cho phép micro cho trang này trong cài đặt trình duyệt.','The microphone is blocked. Allow it for this site in the browser settings.'))}
  const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'];let type='';for(const x of types)try{if(MediaRecorder.isTypeSupported(x)){type=x;break}}catch(e){}
  let mr;try{mr=type?new MediaRecorder(REC.stream,{mimeType:type}):new MediaRecorder(REC.stream)}catch(e){REC.stream.getTracks().forEach(t=>t.stop());return toast(L('Không ghi âm được trên máy này.','Recording does not work on this device.'))}
  REC.mr=mr;REC.chunks=[];REC.on=key;
  mr.ondataavailable=e=>{if(e.data&&e.data.size)REC.chunks.push(e.data)};
  mr.onstop=()=>{clearTimeout(REC.t);try{REC.stream.getTracks().forEach(t=>t.stop())}catch(e){}
    if(REC.chunks.length){if(REC.urls[key])URL.revokeObjectURL(REC.urls[key]);REC.urls[key]=URL.createObjectURL(new Blob(REC.chunks,{type:mr.mimeType||type||'audio/webm'}));
      const p=S();if(!p.r[key]){p.r[key]=1;B.save()}}
    REC.on=null;REC.mr=null;draw();if(REC.urls[key])playOwn(key)};
  mr.start();REC.t=setTimeout(stopRec,(max||5)*1000);draw()}
function playOwn(key){const u=REC.urls[key];if(!u)return;stopOwn();try{window.BLOOM_TTS&&window.BLOOM_TTS.stop()}catch(e){}const a=new Audio(u);REC.own=a;a.play().catch(()=>{})}
const recBtns=(key,max)=>recOk()?`<span class="pr-rec"><button class="${REC.on===key?'pr-on':'ghost'}" data-prec="${esc(key)}" data-max="${max||5}">${REC.on===key?'⏹ '+L('Dừng','Stop'):'🎙 '+L('Nói','Record')}</button>${REC.urls[key]?`<button class="ghost" data-pown="${esc(key)}">▶ ${L('Giọng bạn','You')}</button>`:''}</span>`:'';

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
#pronRoot{margin:6px 0 30px}
.pr-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px}
.pr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px}
@media(max-width:640px){.pr-grid{grid-template-columns:1fr 1fr;gap:8px}.pr-grid>button{padding:10px}.pr-grid>button b{font-size:17px}.pr-grid>button small{font-size:13px}}
.pr-grid>button{height:auto;text-align:left;display:grid;gap:4px;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:18px;padding:12px 14px;font-weight:600}
.pr-grid>button b{font-family:"Baloo 2",sans-serif;font-size:20px;line-height:1.2}.pr-grid>button small{color:var(--soft);font-size:14px}
.pr-grid>button .pr-ok{color:var(--ok);font-weight:800;font-size:13.5px}
.pr-say{min-height:38px;padding:0 12px;font-size:15.5px;background:var(--lav);color:var(--ink);border-radius:999px;box-shadow:none}
.pr-say:hover{background:var(--lav2);color:#fff}
.pr-rec{display:inline-flex;gap:6px;flex-wrap:wrap}.pr-rec button{min-height:38px;padding:0 12px;font-size:15px}
.pr-on{background:var(--bad)!important;color:#fff!important;animation:prPulse 1s infinite}@keyframes prPulse{50%{opacity:.6}}
.pr-tips{display:grid;gap:8px;margin:10px 0}.pr-tips div{background:var(--bg);border-radius:14px;padding:10px 14px;border-left:4px solid var(--lav2)}
.pr-rows{display:grid;gap:6px}.pr-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:14px;background:var(--bg)}
.pr-row .pr-w{display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0}.pr-row .pr-w b{font-size:19px}
.pr-mean{color:var(--soft);font-size:14.5px}
.pr-q{text-align:center;padding:10px 0}.pr-q .pr-big{font-family:"Baloo 2",sans-serif;font-size:34px;font-weight:800;color:var(--rose)}
.pr-ch{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin:14px 0}
.pr-ch button{height:auto;min-height:56px;font-size:20px;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:16px}
.pr-ch button.right{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 15%,var(--card))}.pr-ch button.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--card))}
.pr-syl{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0}
.pr-syl button{min-height:52px;min-width:64px;font-size:22px;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:14px;text-transform:lowercase}
.pr-syl button.right{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 15%,var(--card));text-transform:uppercase;font-weight:800}.pr-syl button.wrong{border-color:var(--bad)}
.pr-st b.st{color:var(--rose);text-transform:uppercase}
.pr-fb{border-radius:14px;padding:10px 14px;margin-top:10px}.pr-fb.ok{background:color-mix(in srgb,var(--ok) 14%,var(--card))}.pr-fb.no{background:color-mix(in srgb,var(--bad) 10%,var(--card))}
.pr-link{font-size:15.5px;color:var(--soft);letter-spacing:.3px}
.pr-dots{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}.pr-dots i{width:18px;height:7px;border-radius:5px;background:var(--rose2)}.pr-dots i.ok{background:var(--ok)}.pr-dots i.no{background:var(--bad)}
`;document.head.appendChild(css);

/* ---------- lists ---------- */
const TABS=()=>[['pairs',L('Cặp âm dễ nhầm','Confusable sounds'),'👂'],['stress',L('Trọng âm','Word stress'),'🎯'],['link',L('Nối âm','Linking'),'🔗'],['end',L('Đuôi -s, -ed','-s and -ed endings'),'🔚']];
function head(){const p=S();return `<div class="pr-top"><div class="tabs" style="margin:0">${TABS().map(([k,n,ic])=>`<button data-ptab="${k}" aria-pressed="${U.tab===k&&!U.id}">${ic} ${n}</button>`).join('')}</div>
  <div class="row" style="gap:6px"><span class="muted">${L('Giọng mẫu','Model voice')}:</span><button class="${p.acc===0?'':'ghost'}" data-pacc="0" style="min-height:36px;padding:0 12px;font-size:15px">🇬🇧 ${L('Anh','UK')}</button><button class="${p.acc===2?'':'ghost'}" data-pacc="2" style="min-height:36px;padding:0 12px;font-size:15px">🇺🇸 ${L('Mỹ','US')}</button></div></div>`}
function listHTML(){const p=S();
  if(U.tab==='pairs')return `<div class="pr-grid">${P.pairs.map(x=>`<button data-pid="${x.id}"><b>${esc(x.ipa.join(' – '))}</b><small>${esc(T(x.t))}</small>${p.q[x.id]!=null?`<span class="pr-ok">✓ ${L('Nghe phân biệt','Listening')} ${p.q[x.id]}/10</span>`:`<small>${esc(x.words[0][0]+' / '+x.words[0][1])}</small>`}</button>`).join('')}</div>`;
  if(U.tab==='stress')return `<div class="pr-grid">${P.stress.map(g=>`<button data-pid="${g.id}"><b>${esc(T(g.t))}</b><small>${g.words.length} ${L('từ','words')}</small>${p.s[g.id]!=null?`<span class="pr-ok">✓ ${p.s[g.id]}%</span>`:''}</button>`).join('')}</div>`;
  if(U.tab==='link')return `<div class="pr-grid">${P.link.map(g=>{const n=g.items.filter((_,i)=>p.r['l:'+g.id+':'+i]).length;return `<button data-pid="${g.id}"><b>${esc(T(g.t))}</b><small>${esc(g.items[0][1])}</small>${n?`<span class="pr-ok">✓ ${L('Đã ghi âm','Recorded')} ${n}/${g.items.length}</span>`:''}</button>`}).join('')}</div>`;
  return `<div class="pr-grid">${P.end.map(g=>`<button data-pid="${g.id}"><b>${esc(T(g.t))}</b><small>${esc(g.opts.join(' · '))}</small>${p.e[g.id]!=null?`<span class="pr-ok">✓ ${p.e[g.id]}%</span>`:''}</button>`).join('')}</div>`}

/* ---------- one set ---------- */
const back=`<button class="ghost" data-pback>← ${L('Danh sách','All sets')}</button>`;
function pairHTML(x){const q=U.quiz;let h=`<div class="row" style="justify-content:space-between">${back}<span class="badge">${esc(x.ipa.join(' – '))}</span></div><h3 style="font-size:26px;margin-top:10px">${esc(T(x.t))}</h3>
  <div class="pr-tips">${x.how.map(t=>`<div>${esc(T(t))}</div>`).join('')}</div>`;
  h+=quizBox(q&&q.kind==='pair'?q:null,()=>`<p class="muted">${L('Nghe một từ rồi chọn từ bạn nghe được. 10 lượt.','Listen to one word and pick the one you heard. 10 rounds.')}</p><button data-pquiz="pair">👂 ${L('Nghe và chọn','Listen and choose')}</button>`);
  h+=`<h3 style="font-size:21px;margin-top:20px">${L('Từng cặp từ: nghe, nói, so sánh','Word pairs: listen, say, compare')}</h3><p class="muted" style="margin-top:-4px">${L('Bấm 🔊 nghe mẫu, bấm 🎙 nói cả hai từ (tự dừng sau 5 giây), rồi nghe lại giọng bạn.','Tap 🔊 for the model, 🎙 to say both words (stops after 5 seconds), then play yourself back.')}</p>
  <div class="pr-rows">${x.words.map((w,i)=>`<div class="pr-row"><span class="pr-w">${sayBtn(w[0],'')}<b>${esc(w[0])}</b> <span class="pr-mean">${esc(w[2])}</span> · ${sayBtn(w[1],'')}<b>${esc(w[1])}</b> <span class="pr-mean">${esc(w[3])}</span></span>${recBtns('p:'+x.id+':'+i,5)}</div>`).join('')}</div>
  <h3 style="font-size:21px;margin-top:20px">${L('Câu luyện','Practice sentences')}</h3><div class="pr-rows">${x.sents.map((s,i)=>`<div class="pr-row"><span class="pr-w">${sayBtn(s[0],'')}<span><b style="font-size:17px">${esc(s[0])}</b><br><span class="pr-mean">${esc(s[1])}</span></span></span><span class="pr-rec">${sayBtn(s[0],'🐢','slow')}${recBtns('ps:'+x.id+':'+i,10)}</span></div>`).join('')}</div>`;
  return h}
function stressHTML(g){const q=U.quiz;let h=`<div class="row" style="justify-content:space-between">${back}<span class="badge">🎯 ${L('Trọng âm','Word stress')}</span></div><h3 style="font-size:26px;margin-top:10px">${esc(T(g.t))}</h3><div class="pr-tips"><div>${esc(T(g.rule))}</div></div>`;
  h+=quizBox(q&&q.kind==='stress'?q:null,()=>`<p class="muted">${L('Mỗi từ chia thành âm tiết. Chạm vào âm tiết bạn nghĩ được nhấn mạnh, rồi nghe để kiểm tra.','Each word is split into syllables. Tap the one you think is stressed, then listen to check.')}</p><button data-pquiz="stress">🎯 ${L('Đoán trọng âm','Find the stress')} (${g.words.length})</button>`);
  h+=`<h3 style="font-size:21px;margin-top:20px">${L('Cả nhóm từ','All the words')}</h3><div class="pr-rows">${g.words.map((w,i)=>`<div class="pr-row"><span class="pr-w">${sayBtn(stressText(g,w),'')}<span class="pr-st">${sylHTML(w)}</span> <span class="pr-mean">${esc(w[3])}</span></span>${recBtns('s:'+g.id+':'+i,4)}</div>`).join('')}</div>`;
  return h}
const syls=w=>w[1].split('|').map(x=>x.trim());
const sylHTML=w=>syls(w).map((s,k)=>k===w[2]?`<b class="st">${esc(s)}</b>`:`<span>${esc(s)}</span>`).join(w[0].includes(' ')?' ':'·');
function linkHTML(g){return `<div class="row" style="justify-content:space-between">${back}<span class="badge">🔗 ${L('Nối âm','Linking')}</span></div><h3 style="font-size:26px;margin-top:10px">${esc(T(g.t))}</h3><div class="pr-tips"><div>${esc(T(g.rule))}</div></div>
  <p class="muted">${L('Nghe câu ở tốc độ thường và chậm, nhìn dòng nối âm (‿) để thấy các từ dính vào nhau, rồi ghi âm và so với mẫu.','Listen at normal and slow speed, follow the linking line (‿) to see where words join, then record and compare.')}</p>
  <div class="pr-rows">${g.items.map((it,i)=>`<div class="pr-row"><span class="pr-w">${sayBtn(it[0],'')}<span><b style="font-size:18px">${esc(it[0])}</b><br><span class="pr-link">${esc(it[1])}</span> <span class="pr-mean">· ${esc(it[2])}</span></span></span><span class="pr-rec">${sayBtn(it[0],'🐢','slow')}${recBtns('l:'+g.id+':'+i,8)}</span></div>`).join('')}</div>`}
function endHTML(g){const q=U.quiz;let h=`<div class="row" style="justify-content:space-between">${back}<span class="badge">🔚 ${esc(g.opts.join(' · '))}</span></div><h3 style="font-size:26px;margin-top:10px">${esc(T(g.t))}</h3><div class="pr-tips"><div>${esc(T(g.rule))}</div></div>`;
  h+=quizBox(q&&q.kind==='end'?q:null,()=>`<p class="muted">${L('Nghe từ rồi chọn đuôi được đọc thế nào. 12 từ mỗi lượt.','Hear the word and choose how the ending sounds. 12 words a round.')}</p><button data-pquiz="end">🔚 ${L('Bắt đầu','Start')}</button>`);
  h+=`<h3 style="font-size:21px;margin-top:20px">${L('Cả nhóm từ','All the words')}</h3><div class="pr-rows">${g.opts.map((o,k)=>`<div class="pr-row"><span class="pr-w"><b>${esc(o)}</b> ${g.words.filter(w=>w[1]===k).map(w=>sayBtn(w[0],esc(w[0]))).join(' ')}</span></div>`).join('')}</div>`;
  return h}

/* ---------- quizzes ---------- */
function newQuiz(kind,set){let items;
  if(kind==='pair')items=Array.from({length:10},()=>{const w=set.words[Math.floor(Math.random()*set.words.length)],k=Math.random()<.5?0:1;return {say:w[k],opts:[w[0],w[1]],a:k,lab:set.ipa}});
  else if(kind==='stress')items=shuffle(set.words.slice()).map(w=>({w,say:stressText(set,w),a:w[2]}));
  else items=shuffle(set.words.slice()).slice(0,12).map(w=>({say:w[0],word:w[0],a:w[1],opts:set.opts}));
  U.quiz={kind,id:set.id,items,i:0,ok:0,res:[],pick:null};if(kind!=='stress')setTimeout(()=>play(items[0].say),120)}
function quizBox(q,intro){if(!q)return `<div class="card" style="background:var(--bg);box-shadow:none">${intro()}</div>`;
  const dots=`<div class="pr-dots">${q.items.map((_,k)=>`<i class="${k<q.res.length?(q.res[k]?'ok':'no'):''}"></i>`).join('')}</div>`;
  if(q.i>=q.items.length){const pc=Math.round(q.ok/q.items.length*100);return `<div class="card" style="background:var(--bg);box-shadow:none;text-align:center">${dots}<h3 style="font-size:26px;margin-top:10px">${q.ok}/${q.items.length} (${pc}%)</h3><p>${pc>=80?L('Tai bạn phân biệt tốt lắm!','Your ear is sharp!'):L('Nghe lại các từ bên dưới rồi thử lần nữa nhé.','Listen to the words below and try again.')}</p><div class="row" style="justify-content:center"><button data-pquiz="${q.kind}">${L('Làm lại','Again')}</button><button class="ghost" data-pqx>${L('Đóng','Close')}</button></div></div>`}
  const it=q.items[q.i],an=q.pick!=null;let body='';
  if(q.kind==='pair')body=`<p class="muted">${L('Bạn nghe thấy từ nào?','Which word did you hear?')}</p><div class="pr-ch">${it.opts.map((o,k)=>`<button data-pans="${k}" class="${an?(k===it.a?'right':q.pick===k?'wrong':''):''}" ${an?'disabled':''}>${esc(o)}<br><small class="muted">${esc(it.lab[k])}</small></button>`).join('')}</div>`;
  else if(q.kind==='end')body=`<div class="pr-big">${an?esc(it.word):'?'}</div><div class="pr-ch">${it.opts.map((o,k)=>`<button data-pans="${k}" class="${an?(k===it.a?'right':q.pick===k?'wrong':''):''}" ${an?'disabled':''}>${esc(o)}</button>`).join('')}</div>`;
  else body=`<p class="muted">${esc(it.w[3])}</p><div class="pr-syl">${syls(it.w).map((s,k)=>`<button data-pans="${k}" class="${an?(k===it.a?'right':q.pick===k?'wrong':''):''}" ${an?'disabled':''}>${esc(s)}</button>`).join('')}</div>`;
  const fb=an?`<div class="pr-fb ${q.pick===it.a?'ok':'no'}"><b>${q.pick===it.a?L('Đúng rồi!','Correct!'):L('Chưa đúng.','Not quite.')}</b> ${q.kind==='pair'?L('Từ vừa đọc','The word was')+': <b>'+esc(it.say)+'</b>':q.kind==='end'?esc(it.word)+' → <b>'+esc(it.opts[it.a])+'</b>':'<span class="pr-st">'+sylHTML(it.w)+'</span>'}</div><div class="row" style="justify-content:center;margin-top:10px">${q.kind==='stress'?sayBtn(it.say,L('Nghe','Listen')):''}<button data-pnext>${q.i+1>=q.items.length?L('Xem kết quả','Results'):L('Câu tiếp','Next')} →</button></div>`:'';
  return `<div class="card pr-q" style="background:var(--bg);box-shadow:none">${dots}<p style="margin:8px 0 0"><span class="badge">${q.i+1}/${q.items.length}</span></p>${q.kind!=='stress'?`<div class="row" style="justify-content:center;margin-top:10px">${sayBtn(it.say,L('Nghe lại','Play again'),'',!an)}${sayBtn(it.say,'🐢','slow',!an)}</div>`:''}${body}${fb}</div>`}
function answer(k){const q=U.quiz;if(!q||q.pick!=null)return;const it=q.items[q.i];q.pick=k;const ok=k===it.a;q.res.push(ok);if(ok)q.ok++;
  if(q.kind==='stress'||!ok)play(it.say);draw();const fb=root.querySelector('.pr-fb');ok?celebrate(fb):shake(fb)}
function next(){const q=U.quiz;q.i++;q.pick=null;if(q.i>=q.items.length){const p=S(),pc=Math.round(q.ok/q.items.length*100);
    if(q.kind==='pair')p.q[q.id]=Math.max(p.q[q.id]||0,q.ok);else if(q.kind==='stress')p.s[q.id]=Math.max(p.s[q.id]||0,pc);else p.e[q.id]=Math.max(p.e[q.id]||0,pc);
    B.save();if(pc>=70)B.awardOnce('pron-'+q.kind+'-'+q.id,8,'speak')}
  else if(q.kind!=='stress'){const it=q.items[q.i];setTimeout(()=>{if(U.quiz===q&&q.items[q.i]===it)play(it.say)},150)}draw()}

/* ---------- draw ---------- */
function setOf(){return U.tab==='pairs'?P.pairs.find(x=>x.id===U.id):U.tab==='stress'?P.stress.find(x=>x.id===U.id):U.tab==='link'?P.link.find(x=>x.id===U.id):P.end.find(x=>x.id===U.id)}
function draw(){const p=S(),rec=Object.keys(p.r).length,set=U.id&&setOf();
  let h=`<div class="card"><div class="row" style="justify-content:space-between;gap:8px;margin-bottom:6px"><h3 style="font-size:26px;margin:0">🗣️ ${L('Luyện phát âm','Pronunciation practice')}</h3><span class="badge">${L('Đã ghi âm','Recorded')} ${rec} · ${Object.keys(p.q).length}/${P.pairs.length} ${L('cặp âm','sound pairs')}</span></div>
  <p class="muted" style="margin-top:0">${L('Giọng mẫu là file thu sẵn nên nghe được cả trên điện thoại. Giọng bạn chỉ ghi tạm trên trang này để nghe lại, không gửi đi đâu.','Model sounds are pre-recorded, so they play on any phone. Your own recordings stay on this page for playback only and are never uploaded.')}</p>${head()}`;
  h+=set?(U.tab==='pairs'?pairHTML(set):U.tab==='stress'?stressHTML(set):U.tab==='link'?linkHTML(set):endHTML(set)):listHTML();
  root.innerHTML=h+'</div>'}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.psay)return play(d.psay,b.classList.contains('slow')?.7:1);
  if(d.ptab){U.tab=d.ptab;U.id=null;U.quiz=null;return draw()}
  if(d.pacc!=null){S().acc=+d.pacc;B.save();return draw()}
  if(d.pid){U.id=d.pid;U.quiz=null;draw();return root.scrollIntoView({block:'start'})}
  if(d.pback!==undefined){U.id=null;U.quiz=null;return draw()}
  if(d.pquiz){newQuiz(d.pquiz,setOf());draw();const qb=root.querySelector('.pr-q');if(qb)qb.scrollIntoView({block:'center'});return}
  if(d.pqx!==undefined){U.quiz=null;return draw()}
  if(d.pans!=null)return answer(+d.pans);
  if(d.pnext!==undefined)return next();
  if(d.prec)return startRec(d.prec,+d.max||5);
  if(d.pown)return playOwn(d.pown)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')stopRec()});
addEventListener('hashchange',()=>{if(location.hash!=='#speak')stopRec()});
window.PRON_DRAW=draw;
draw();
document.querySelector('.lang')&&document.querySelector('.lang').addEventListener('click',()=>setTimeout(draw,0));
})();
