/* Bloom English: model answers by band score, and self-marking that works without AI.
   Writing (Viết page, #mdWrite): models-write.js (window.MODELS_W), 8 tasks, each answered at band 5.5, 6.5 and 7.5+,
   with a score and comment for each IELTS criterion and what lifts it to the next band.
   Speaking (Nói page, #mdSpeak): models-speak.js (window.MODELS_S), 9 tasks (IELTS Parts 1-3), same three bands,
   each answer playable from recorded MP3s.
   Self-marking: the learner writes (or records and notes) an answer, the page counts words, linkers, repeated words and
   C1 structures, and the learner picks the descriptor that fits for each criterion; the estimated band is their average.
   Saved in S.mdl = {taskId: {text, pick:{crit:band}, h:{date:band}}} (objects, so device sync merges them). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast}=B;
const T=x=>Array.isArray(x)?L(x[0],x[1]||x[0]):String(x||'');
const S=id=>{const s=B.getS();if(!s.mdl||typeof s.mdl!=='object'||Array.isArray(s.mdl))s.mdl={};const o=s.mdl[id]=s.mdl[id]||{};if(typeof o.text!=='string')o.text='';if(!o.pick||typeof o.pick!=='object')o.pick={};if(!o.h||typeof o.h!=='object'||Array.isArray(o.h))o.h={};return o};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const wc=t=>(String(t).match(/[A-Za-z0-9’']+/g)||[]).length;
const band=n=>{const f=Math.floor(n),r=n-f;return r<.25?f:r<.75?f+.5:f+1};
const fmtB=n=>Number(n).toFixed(1);

/* ---------- criteria and descriptors (our own short wording of what each band looks like) ---------- */
const CRIT={
 tr:[['Hoàn thành yêu cầu đề','Task response'],{5:['Trả lời được một phần đề; ý còn chung chung, ít ví dụ; quan điểm chưa rõ suốt bài.','Answers only part of the task; ideas are general with few examples; the position is not clear throughout.'],6:['Trả lời đủ các phần của đề, có quan điểm, nhưng vài ý chưa được phát triển đủ.','Covers all parts of the task with a position, but some ideas are not fully developed.'],7:['Quan điểm rõ từ đầu đến cuối; ý chính được mở rộng và có ví dụ, đôi chỗ hơi khái quát.','A clear position throughout; main ideas are extended and supported, sometimes a little general.'],8:['Trả lời đầy đủ và sâu; mọi ý chính đều được phát triển với ví dụ cụ thể, phù hợp.','Fully and deeply answers the task; every main idea is developed with relevant, specific support.']}],
 cc:[['Mạch lạc và liên kết','Coherence and cohesion'],{5:['Có chia đoạn nhưng chưa hợp lý; từ nối dùng máy móc hoặc lặp (Firstly, Secondly…).','Paragraphs are not always logical; linkers are mechanical or repetitive (Firstly, Secondly…).'],6:['Bố cục rõ, mỗi đoạn một ý chính; từ nối đúng phần lớn nhưng đôi khi sai hoặc thừa.','Clear overall progression, one main idea per paragraph; linkers mostly right but sometimes faulty or overused.'],7:['Ý sắp xếp hợp lý và tiến triển rõ; liên kết đa dạng (đại từ, từ thay thế), thỉnh thoảng hơi nhiều.','Logical organisation with clear progression; a range of cohesive devices (reference, substitution), with some overuse.'],8:['Mạch lạc tự nhiên, người đọc theo dõi dễ dàng; liên kết tinh tế, chia đoạn chuẩn.','Sequences ideas naturally and is easy to follow; cohesion is subtle and paragraphing is skilful.']}],
 lr:[['Từ vựng','Lexical resource'],{5:['Vốn từ hạn chế, lặp nhiều; lỗi chính tả hoặc dùng từ đôi khi làm người đọc khó hiểu.','Limited, repetitive vocabulary; spelling or word-choice errors sometimes make reading hard.'],6:['Đủ từ cho đề; có thử từ ít phổ biến nhưng còn sai collocation, chính tả.','Adequate vocabulary for the task; tries less common words with some collocation or spelling errors.'],7:['Dùng từ ít phổ biến và collocation khá linh hoạt; còn vài lỗi nhỏ về chọn từ.','Uses less common words and collocations flexibly; occasional errors in word choice.'],8:['Từ vựng rộng, chính xác và tự nhiên; lỗi rất hiếm.','Wide, precise and natural vocabulary; errors are rare.']}],
 gra:[['Ngữ pháp','Grammatical range and accuracy'],{5:['Chủ yếu câu đơn; câu phức thường sai; lỗi ngữ pháp xuất hiện thường xuyên.','Mostly simple sentences; complex ones often go wrong; frequent grammar errors.'],6:['Kết hợp câu đơn và câu phức; có lỗi nhưng hiếm khi làm khó hiểu.','A mix of simple and complex sentences; errors occur but rarely block meaning.'],7:['Nhiều cấu trúc phức; phần lớn câu không có lỗi; vài lỗi nhỏ.','A variety of complex structures; most sentences are error-free; a few slips.'],8:['Cấu trúc đa dạng, dùng linh hoạt, gần như không có lỗi.','A wide range of structures used flexibly; almost error-free.']}],
 flu:[['Trôi chảy và mạch lạc','Fluency and coherence'],{5:['Hay ngập ngừng, lặp lại, tự sửa; câu trả lời ngắn, nối ý đơn giản (and, because, so).','Frequent pauses, repetition and self-correction; short answers with simple links (and, because, so).'],6:['Nói được dài, đôi khi ngập ngừng tìm từ; dùng từ nối nhưng chưa linh hoạt.','Speaks at length with some hesitation to find words; uses linkers but not always flexibly.'],7:['Nói dài không vất vả, ít ngập ngừng; dùng nhiều từ nối và dấu hiệu chuyển ý.','Speaks at length without effort, little hesitation; uses a range of linkers and discourse markers.'],8:['Trôi chảy, hiếm khi ngập ngừng vì tìm từ; ý được phát triển đầy đủ, mạch lạc.','Fluent, rarely hesitates to find words; ideas are fully and coherently developed.']}],
 pr:[['Phát âm','Pronunciation'],{5:['Người nghe hiểu được nhưng phải cố: hay mất âm cuối, sai trọng âm, nói đều đều.','Understandable with effort: final sounds dropped, wrong word stress, flat delivery.'],6:['Dễ hiểu dù đôi chỗ phát âm sai; ngữ điệu còn hạn chế.','Generally clear despite some mispronounced words; limited intonation.'],7:['Dễ hiểu suốt bài; âm cuối, trọng âm khá chuẩn; có lên xuống giọng.','Easy to follow throughout; endings and stress mostly right; uses intonation.'],8:['Rõ ràng, tự nhiên; nối âm và ngữ điệu linh hoạt; giọng mẹ đẻ ít ảnh hưởng.','Clear and natural; flexible linking and intonation; little first-language influence.']}]};
const WCRIT=['tr','cc','lr','gra'],SCRIT=['flu','lr','gra','pr'];

/* ---------- text checks (no AI needed) ---------- */
const LINK=['however','moreover','furthermore','in addition','nevertheless','nonetheless','consequently','therefore','as a result','on the other hand','in contrast','whereas','although','even though','despite','in spite of','for instance','for example','such as','in particular','to some extent','admittedly','that said','overall','in conclusion','to sum up','firstly','secondly','finally','besides','meanwhile','similarly','likewise','thus','hence','while','not only','as well as','rather than','instead'];
const STRUCT=[[/\b(not only|no sooner|hardly|seldom|rarely|never before|little did|only (when|after|by|if|then))\b[^.?!]*\b(do|does|did|is|are|was|were|have|has|had|can|could|will|would|should)\b/i,['Đảo ngữ','Inversion']],[/\b(had|were|should) (i|we|they|he|she|it|you|governments?|people)\b[^.?!]{3,}\b(would|could|might|will)\b/i,['Đảo ngữ điều kiện','Inverted conditional']],[/\bif\b[^.?!]*\b(would|could|might)\b/i,['Câu điều kiện','Conditional']],[/\b(is|are|was|were|be|been|being) \w+(ed|en|wn)\b/i,['Bị động','Passive']],[/\b(who|which|whose|whom)\b/i,['Mệnh đề quan hệ','Relative clause']],[/(^|[.!?]\s+)(having \w+|\w+ing\b[^,.]{0,40},)/i,['Mệnh đề phân từ','Participle clause']],[/\bit (is|was) [^.?!]{1,40}\b(that|who)\b/i,['Câu chẻ / chủ ngữ giả it','Cleft / it-clause']],[/\b(what|whatever)\b[^.?!]{2,30}\b(is|was)\b/i,['Mệnh đề danh từ','Noun clause']],[/\b(must|might|may|could|should) have \w+/i,['Động từ khuyết thiếu hoàn thành','Modal perfect']]];
const STOP=new Set('the a an and or but of to in on at for with by from as is are was were be been being it its this that these those they them their there i we you he she his her our your my me us not no do does did have has had will would can could should may might also so very more most than then which who what when where why how if about into over such some any all many much one two other just only own same too can\'t don\'t'.split(' '));
function check(text,target){const t=String(text||''),n=wc(t),paras=t.split(/\n\s*\n/).filter(x=>x.trim()).length,sents=(t.match(/[^.!?]+[.!?]/g)||[]).length||1;
  const low=t.toLowerCase(),links=LINK.filter(x=>new RegExp('\\b'+x.replace(/ /g,'\\s+')+'\\b').test(low));
  const cnt={};(low.match(/[a-z']+/g)||[]).forEach(w=>{if(w.length>3&&!STOP.has(w))cnt[w]=(cnt[w]||0)+1});
  const rep=Object.entries(cnt).filter(([w,c])=>c>=(n>200?5:4)).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const st=STRUCT.filter(([re])=>re.test(t)).map(x=>x[1]);
  return {n,paras,avg:Math.round(n/sents),links,rep,st,short:target&&n<target}}
function checkHTML(c,target,kind){if(!c.n)return '';
  const li=(ok,txt)=>`<li class="${ok?'ok':'no'}">${ok?'✓':'•'} ${txt}</li>`;
  return `<ul class="md-chk">${li(!c.short,L('Số từ','Words')+': <b>'+c.n+'</b>'+(target?' / '+target+(c.short?' · '+L('còn thiếu, bài ngắn bị trừ điểm phần đề','too short, this costs task marks'):''):''))}
  ${kind==='w'?li(c.paras>=4,L('Số đoạn','Paragraphs')+': <b>'+c.paras+'</b>'+(c.paras<4?' · '+L('bài luận thường có 4 đến 5 đoạn','an essay usually has 4 to 5'):'')):''}
  ${li(c.avg>=12&&c.avg<=28,L('Độ dài câu trung bình','Average sentence length')+': <b>'+c.avg+'</b> '+L('từ','words')+(c.avg<12?' · '+L('câu hơi ngắn, thử nối ý bằng mệnh đề phụ','short sentences; try joining ideas with clauses'):c.avg>28?' · '+L('câu quá dài, dễ sai','very long sentences are risky'):''))}
  ${li(c.links.length>=5,L('Từ nối','Linkers')+' ('+c.links.length+'): '+(c.links.length?esc(c.links.join(', ')):L('chưa có','none yet')))}
  ${li(c.st.length>=3,L('Cấu trúc nâng cao','Advanced structures')+' ('+c.st.length+'): '+(c.st.length?c.st.map(x=>esc(T(x))).join(', '):L('chưa thấy','none found')))}
  ${li(!c.rep.length,c.rep.length?L('Từ lặp nhiều','Repeated words')+': '+c.rep.map(([w,k])=>esc(w)+' ×'+k).join(', ')+' · '+L('thử thay bằng từ đồng nghĩa','try synonyms'):L('Không có từ nào lặp quá nhiều','No word is overused'))}</ul>`}

/* ---------- recording for speaking ---------- */
const REC={on:null,mr:null,stream:null,chunks:[],urls:{},secs:{},t0:0,tick:0,own:null};
const recOk=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
function stopRec(){if(REC.mr&&REC.mr.state==='recording')try{REC.mr.stop()}catch(e){}}
async function startRec(id,max,redraw){if(REC.on===id)return stopRec();if(!recOk())return toast(L('Trình duyệt này chưa cho ghi âm.','This browser cannot record.'));stopRec();try{window.BLOOM_TTS&&window.BLOOM_TTS.stop()}catch(e){}
  try{REC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){return toast(L('Chưa dùng được micro. Hãy cho phép micro cho trang này.','The microphone is blocked. Allow it for this site.'))}
  let type='';for(const x of ['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'])try{if(MediaRecorder.isTypeSupported(x)){type=x;break}}catch(e){}
  const mr=type?new MediaRecorder(REC.stream,{mimeType:type}):new MediaRecorder(REC.stream);REC.mr=mr;REC.chunks=[];REC.on=id;REC.t0=Date.now();
  mr.ondataavailable=e=>{if(e.data&&e.data.size)REC.chunks.push(e.data)};
  mr.onstop=()=>{clearInterval(REC.tick);try{REC.stream.getTracks().forEach(t=>t.stop())}catch(e){}REC.secs[id]=Math.round((Date.now()-REC.t0)/1000);
    if(REC.chunks.length){if(REC.urls[id])URL.revokeObjectURL(REC.urls[id]);REC.urls[id]=URL.createObjectURL(new Blob(REC.chunks,{type:mr.mimeType||type||'audio/webm'}))}REC.on=null;REC.mr=null;redraw()};
  mr.start();REC.tick=setInterval(()=>{const el=document.getElementById('mdTimer');if(el)el.textContent=Math.round((Date.now()-REC.t0)/1000)+' s';if(Date.now()-REC.t0>max*1000)stopRec()},500);redraw()}
function playOwn(id){const u=REC.urls[id];if(!u)return;try{window.BLOOM_TTS&&window.BLOOM_TTS.stop()}catch(e){}if(REC.own)try{REC.own.pause()}catch(e){}REC.own=new Audio(u);REC.own.play().catch(()=>{})}

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
.md-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:10px}
.md-grid>button{height:auto;text-align:left;display:grid;gap:4px;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:18px;padding:12px 14px;font-weight:600}
.md-grid>button b{font-family:"Baloo 2",sans-serif;font-size:19px;line-height:1.2}.md-grid>button small{color:var(--soft);font-size:14px}.md-grid>button .md-my{color:var(--ok);font-weight:800;font-size:13.5px}
.md-prompt{white-space:pre-line;background:var(--lav);border-radius:16px;padding:12px 16px;font-weight:600;margin:10px 0}
.md-bands{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 10px}.md-bands button{min-height:44px}
.md-text{background:var(--bg);border-radius:16px;padding:14px 18px;line-height:1.7;font-size:17.5px}.md-text p{margin:0 0 12px}.md-text p:last-child{margin:0}
.md-crit{display:grid;gap:8px;margin-top:12px}.md-crit>div{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:8px 12px}
.md-crit b.sc{font-family:"Baloo 2",sans-serif;font-size:24px;color:var(--rose);min-width:44px;text-align:center;line-height:1.2}
.md-up{margin:10px 0 0;padding-left:20px}.md-up li{margin:4px 0}
.md-chk{list-style:none;padding:0;margin:10px 0;display:grid;gap:4px}.md-chk li.ok{color:var(--ok)}.md-chk li.no{color:var(--ink)}
.md-pick{display:grid;gap:6px;margin:6px 0 14px}.md-pick label{display:flex;gap:10px;align-items:flex-start;background:var(--bg);border-radius:12px;padding:8px 12px;cursor:pointer;border:2px solid transparent}
.md-pick label.on{border-color:var(--rose)}.md-pick input{width:auto;margin-top:5px}.md-pick b{min-width:2.2em}
.md-est{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--lav);border-radius:16px;padding:12px 16px;margin-top:6px}.md-est b{font-family:"Baloo 2",sans-serif;font-size:34px;line-height:1;color:var(--rose)}
.md-on{background:var(--bad)!important;color:#fff!important}
@media(min-width:1000px){.md-two{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;align-items:start}}
`;document.head.appendChild(css);

/* ---------- one section (writing or speaking) ---------- */
function section(rootId,DATA,kind){const root=document.getElementById(rootId);if(!root||!DATA||!DATA.length)return null;
  const CR=kind==='w'?WCRIT:SCRIT,U={id:null,v:2,mine:false};
  const findT=()=>DATA.find(x=>x.id===U.id);
  const para=t=>String(t).split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  const target=t=>kind==='w'?t.words:0;
  function list(){const s=B.getS().mdl||{};
    return `<div class="md-grid">${DATA.map(t=>{const h=s[t.id]&&s[t.id].h?Object.values(s[t.id].h):[];const best=h.length?Math.max(...h):null;
      return `<button data-mdt="${t.id}"><small>${esc(kind==='w'?T(t.exam):L('IELTS Nói, phần ','IELTS Speaking, Part ')+t.part)}</small><b>${esc(T(t.t))}</b><small>${t.v.map(v=>v.band).join(' · ')}</small>${best!=null?`<span class="md-my">✓ ${L('Bạn tự chấm','Your self-mark')}: ${fmtB(best)}</span>`:''}</button>`}).join('')}</div>`}
  function modelHTML(t){const v=t.v[U.v];
    return `<div class="md-bands" role="group">${t.v.map((x,k)=>`<button class="${k===U.v&&!U.mine?'':'ghost'}" data-mdv="${k}">Band ${esc(x.band)} · ${esc(x.cefr)}</button>`).join('')}<button class="${U.mine?'':'ghost'}" data-mdmine>✍️ ${L('Bài của bạn và tự chấm','Your answer and self-mark')}</button></div>`
    +(U.mine?mineHTML(t):`<div class="md-two"><div>${kind==='s'?`<div class="row" style="margin-bottom:8px"><button class="soft" data-mdplay>▶ ${L('Nghe bài nói mẫu','Play this answer')}</button><button class="ghost" data-mdstop>⏹</button></div>`:''}
      <div class="md-text">${para(v.text)}</div><p class="muted" style="margin:6px 0 0">${wc(v.text)} ${L('từ','words')}${kind==='s'?' · '+L('giọng đọc máy, chỉ để nghe nội dung và nhịp; cách phát âm của người thật ở band này được nói trong mục Phát âm','a synthetic voice for content and pace; the Pronunciation note says how a real speaker at this band sounds'):''}</p></div>
      <div><div class="md-crit">${CR.map(k=>{const c=v.c[k];return c?`<div><b class="sc">${fmtB(c[0])}</b><span><b>${esc(T(CRIT[k][0]))}</b><br>${esc(L(c[1],c[2]))}</span></div>`:''}).join('')}</div>
      <h4 style="margin:14px 0 0">${U.v<t.v.length-1?L('Để lên band tiếp theo','To reach the next band'):L('Vì sao bài này đạt band cao','Why this scores high')}</h4><ul class="md-up">${v.up.map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul></div></div>`)}
  function estimate(o){const ks=CR.filter(k=>o.pick[k]);return ks.length===CR.length?band(ks.reduce((a,k)=>a+ +o.pick[k],0)/ks.length):null}
  function mineHTML(t){const o=S(t.id),c=check(o.text,target(t)),est=estimate(o),id=t.id;
    let h=kind==='w'?`<p class="muted">${L('Viết bài của bạn cho đề này (hoặc dán bài đã viết ở chỗ khác). Bài được lưu tự động.','Write your answer to this task (or paste one written elsewhere). It saves automatically.')}</p><textarea id="mdTxt" rows="12" placeholder="${L('Viết ở đây…','Write here…')}">${esc(o.text)}</textarea>`
      :`<p class="muted">${L('Ghi âm câu trả lời của bạn (tối đa ','Record your answer (up to ')+(t.sec+30)+L(' giây), nghe lại, rồi gõ lại những gì bạn đã nói nếu muốn máy đếm từ nối và cấu trúc.',' seconds), play it back, then type what you said if you want the linkers and structures counted.')}</p>
        <div class="row" style="gap:8px;align-items:center">${recOk()?`<button class="${REC.on===id?'md-on':''}" data-mdrec>${REC.on===id?'⏹ '+L('Dừng','Stop'):'🎙 '+L('Bắt đầu nói','Start speaking')}</button>`:`<span class="muted">${L('Trình duyệt này chưa cho ghi âm.','This browser cannot record.')}</span>`}${REC.on===id?`<span class="badge" id="mdTimer">0 s</span>`:''}${REC.urls[id]&&REC.on!==id?`<button class="ghost" data-mdown>▶ ${L('Nghe lại giọng bạn','Play yourself back')}</button><span class="badge">${REC.secs[id]} s / ${t.sec} s</span>`:''}</div>
        <textarea id="mdTxt" rows="6" style="margin-top:10px" placeholder="${L('Gõ lại những gì bạn đã nói (không bắt buộc)…','Type what you said (optional)…')}">${esc(o.text)}</textarea>`;
    h+=`<div id="mdChk">${checkHTML(c,target(t),kind)}</div>`;
    h+=`<h3 style="font-size:20px;margin-top:16px">${L('Tự chấm theo 4 tiêu chí','Mark yourself on 4 criteria')}</h3><p class="muted" style="margin-top:-4px">${L('Với mỗi tiêu chí, chọn dòng mô tả đúng nhất bài của bạn. So với bài mẫu ở các band nếu phân vân.','For each criterion, pick the line that best describes your answer. Compare with the models if unsure.')}</p>`;
    CR.forEach(k=>{h+=`<b>${esc(T(CRIT[k][0]))}</b><div class="md-pick">${[5,6,7,8].map(b=>`<label class="${+o.pick[k]===b?'on':''}"><input type="radio" name="md-${k}" value="${b}" data-mdpick="${k}" ${+o.pick[k]===b?'checked':''}><b>${b}</b><span>${esc(L(...CRIT[k][1][b]))}</span></label>`).join('')}</div>`});
    h+=`<div class="md-est">${est!=null?`<b>${fmtB(est)}</b><span>${L('Band ước tính của bạn','Your estimated band')}${est>=7?' · C1':est>=5.5?' · B2':''}</span>`:`<span>${L('Chọn đủ 4 tiêu chí để xem band ước tính.','Pick all 4 criteria to see your estimated band.')}</span>`}${est!=null?`<button class="soft" data-mdsave>${L('Lưu kết quả hôm nay','Save today\'s result')}</button>`:''}</div>`;
    const hist=Object.entries(o.h).sort();if(hist.length)h+=`<p class="muted" style="margin-top:8px">${L('Các lần tự chấm','Your self-marks')}: ${hist.slice(-6).map(([d,b])=>d.split('-').reverse().slice(0,2).join('/')+' → '+fmtB(b)).join(' · ')}</p>`;
    return h}
  function draw(){const t=U.id&&findT();
    root.innerHTML=`<div class="row" style="justify-content:space-between;gap:8px"><h3 style="font-size:24px;margin:0">📑 ${kind==='w'?L('Bài mẫu Viết theo band điểm','Writing models by band score'):L('Bài mẫu Nói theo band điểm','Speaking models by band score')}</h3>${t?`<button class="ghost" data-mdback>← ${L('Tất cả đề','All tasks')}</button>`:''}</div>
    <p class="muted">${kind==='w'?L('Mỗi đề có ba bài trả lời ở band 5.5, 6.5 và 7.5 trở lên, kèm điểm và nhận xét từng tiêu chí, để bạn thấy cần thay đổi gì để lên band. Sau đó tự viết và tự chấm theo bảng tiêu chí, không cần AI.','Each task has three answers at band 5.5, 6.5 and 7.5+, with a score and comment per criterion, so you can see what changes between bands. Then write your own and mark it against the criteria, no AI needed.'):L('Mỗi câu hỏi có ba câu trả lời ở band 5.5, 6.5 và 7.5 trở lên, nghe được bằng giọng thu sẵn, kèm điểm và nhận xét từng tiêu chí. Sau đó ghi âm câu trả lời của bạn, nghe lại và tự chấm.','Each question has three answers at band 5.5, 6.5 and 7.5+, recorded so you can listen, with a score and comment per criterion. Then record your own answer, play it back and mark yourself.')}</p>`
      +(t?`<span class="badge">${esc(kind==='w'?T(t.exam):L('IELTS Nói, phần ','IELTS Speaking, Part ')+t.part)}</span><h3 style="font-size:24px;margin-top:8px">${esc(T(t.t))}</h3><div class="md-prompt">${esc(t.prompt||t.q)}</div><p class="muted" style="margin:0">${esc(t.pv||t.qv)}${kind==='w'?' · '+L('ít nhất ','at least ')+t.words+L(' từ',' words'):' · '+L('nói khoảng ','speak for about ')+t.sec+L(' giây',' seconds')}</p>`+modelHTML(t):list());
    const ta=root.querySelector('#mdTxt');if(ta){ta.oninput=()=>{const o=S(U.id);o.text=ta.value;clearTimeout(ta._t);ta._t=setTimeout(()=>{B.save();const c=root.querySelector('#mdChk');if(c)c.innerHTML=checkHTML(check(o.text,target(findT())),target(findT()),kind)},500)}}}
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.mdt){U.id=d.mdt;U.v=0;U.mine=false;draw();return root.scrollIntoView({block:'start'})}
    if(d.mdback!==undefined){U.id=null;try{window.BLOOM_TTS&&window.BLOOM_TTS.stop()}catch(er){}return draw()}
    if(d.mdv){U.v=+d.mdv;U.mine=false;try{window.BLOOM_TTS&&window.BLOOM_TTS.stop()}catch(er){}return draw()}
    if(d.mdmine!==undefined){U.mine=true;return draw()}
    if(d.mdplay!==undefined){const v=findT().v[U.v];if(window.BLOOM_TTS)window.BLOOM_TTS.play([{t:v.text,who:0}],{});return}
    if(d.mdstop!==undefined){try{window.BLOOM_TTS.stop()}catch(er){}return}
    if(d.mdrec!==undefined)return startRec(U.id,findT().sec+30,draw);
    if(d.mdown!==undefined)return playOwn(U.id);
    if(d.mdsave!==undefined){const o=S(U.id),est=estimate(o);if(est==null)return;o.h[today()]=est;B.save();B.awardOnce('mdl-'+U.id,10,kind==='w'?'write':'speak');draw();return}});
  root.addEventListener('change',e=>{const r=e.target.closest('[data-mdpick]');if(!r)return;const o=S(U.id);o.pick[r.dataset.mdpick]=+r.value;B.save();draw()});
  return draw}
const dw=section('mdWrite',window.MODELS_W,'w'),ds=section('mdSpeak',window.MODELS_S,'s');
[dw,ds].forEach(f=>f&&f());
addEventListener('hashchange',()=>{if(location.hash!=='#speak')stopRec()});
document.querySelector('.lang')&&document.querySelector('.lang').addEventListener('click',()=>setTimeout(()=>{dw&&dw();ds&&ds()},0));
})();
