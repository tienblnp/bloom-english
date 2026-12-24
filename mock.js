/* Bloom English: "Thi nói với AI" (#mock). A speaking test in three parts. Questions come from mock-data.js and are read aloud;
   the AI asks follow-ups built on the learner's own answers in part 3, then marks the whole test (saved in the AI history, key "mock:<id>"). */
(function(){
'use strict';
const B=window.BLOOM,A=window.BLOOM_ASK,C=window.BLOOM_CARD,LOG=window.BLOOM_AILOG,root=document.getElementById('mockRoot'),TS=window.MOCK_TESTS||[],SAY=window.MOCK_SAY||{};if(!B||!A||!C||!root)return;
const {L,esc,toast}=B,$=s=>root.querySelector(s),on=()=>location.hash==='#mock',wc=A.wc;
/* X = {id, steps:[{p,q,ai?}], i, a:[answers], ph:'ask'|'prep'|'say'|'mark'|'end', notes, fb, sec:[]} */
let X=null,tm=0,run=0,hid=false,heard='',base='',mic=false,busy=false;
try{X=JSON.parse(sessionStorage.getItem('mock')||'null')}catch(e){}
const keep=()=>{try{X?sessionStorage.setItem('mock',JSON.stringify(X)):sessionStorage.removeItem('mock')}catch(e){}};
const test=()=>TS.find(t=>t.id===X.id),say=l=>window.BLOOM_TTS?BLOOM_TTS.play([].concat(l).map(t=>({t,who:1})),{rate:1}):Promise.resolve();
const best=()=>{const o={};if(LOG)LOG.list().forEach(e=>{const m=/^mock:(.+)/.exec(e.key||'');if(m&&e.pct!=null&&!(o[m[1]]&&o[m[1]].pct>=e.pct))o[m[1]]={pct:e.pct,lab:e.lab}});return o};
function build(t){return [...t.p1.flatMap((x,k)=>x[1].map((q,j)=>({p:1,q,pre:k===0&&j===0?SAY.hi:j===0?SAY.more:''}))),{p:2,q:t.card.t,pre:SAY.card},{p:2,q:t.after,short:1},{p:3,q:t.p3[0],pre:SAY.p3},{p:3,ai:1,q:''},{p:3,q:t.p3[1]},{p:3,ai:1,q:''},{p:3,q:t.p3[2]}]}
const st=()=>X.steps[X.i];
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function timer(sec,end){clearInterval(tm);const t0=Date.now(),me=run,f=()=>{const n=Math.max(0,sec-Math.floor((Date.now()-t0)/1000)),e=$('#mkClk');if(e)e.textContent=clock(n);if(!n){clearInterval(tm);if(me===run)end()}};f();tm=setInterval(f,250)}
/* ---------- microphone ---------- */
(window.DICT_EXT=window.DICT_EXT||{}).mock={text(t,f){if(f)heard+=' '+t;const e=$('#mkA');if(e)e.value=(base+' '+heard+' '+(f?'':t)).replace(/\s+/g,' ').trim();if(X&&f){X.a[X.i]=e?e.value:X.a[X.i];keep()}},
  state(o){mic=o;const b=$('#mkMic');if(b){b.classList.toggle('on',o);b.textContent=o?'⏹ '+L('Dừng nói','Stop'):'🎤 '+L('Nói','Speak')}if(!o){const e=$('#mkA');if(e&&X){X.a[X.i]=e.value;keep();cnt()}}}};
const micOff=()=>{if(B.dictTarget()==='mock')B.toggleDict('mock',null)};
const cnt=()=>{const e=$('#mkN'),a=$('#mkA');if(e&&a)e.textContent=wc(a.value)};
/* ---------- flow ---------- */
async function enter(){run++;clearInterval(tm);const me=run,s=st();heard='';base='';
  if(!s){X.ph='mark';keep();draw();say(SAY.end);return}
  if(s.ai&&!s.q){X.ph='think';keep();draw();const p=X.steps[X.i-1],a=X.a[X.i-1]||'';
    try{const t=await A.ask(`You are the examiner in part 3 of an English speaking test (abstract discussion, level B2 to C1).\nYou asked: "${p.q}"\nThe candidate answered (speech recognition, may contain errors): "${a.slice(0,1500)}"\nAsk ONE short follow-up question (at most 25 words) that picks up something specific the candidate said and pushes them to justify, compare or consider the other side. If the answer is empty or very short, ask the same thing in a simpler way. Write only the question.`,'chat');s.q=String(t).replace(/^["“\s]+|["”\s]+$/g,'').split('\n')[0].slice(0,260)}
    catch(e){if(me!==run)return;if(e&&e.userMsg)toast(e.userMsg);s.q='Can you give me an example of what you mean?'}
    if(me!==run||!on())return}
  if(s.p===2&&!s.short){X.ph='card';keep();draw();const r=await say([s.pre,s.q]);if(me!==run||!on())return;prep();return}
  X.ph='ask';keep();draw();await say([s.pre,s.q].filter(Boolean));if(me===run&&on()){X.ph='say';keep();draw()}}
function prep(){run++;X.ph='prep';keep();draw();timer(60,talk)}
async function talk(){run++;const me=run;clearInterval(tm);X.ph='say';keep();draw();await say(SAY.begin);if(me!==run||!on())return;timer(120,()=>{micOff();toast(L('Hết 2 phút.','Two minutes are up.'))});if(B.hasDict()&&!mic)micGo()}
function micGo(){const e=$('#mkA');base=e?e.value:'';heard='';if(window.BLOOM_TTS)BLOOM_TTS.stop();B.toggleDict('mock',$('#mkMic'))}
function next(){const e=$('#mkA');if(e)X.a[X.i]=e.value.trim();micOff();X.i++;keep();enter();scrollTo(0,0)}
async function markIt(){if(busy)return;busy=true;draw();const t=test(),sc=X.steps.map((s,i)=>`[Part ${s.p}] Examiner: ${s.q}\nCandidate: ${(X.a[i]||'(no answer)').slice(0,s.p===2&&!s.short?2600:800)}`).join('\n');
  try{const r=await A.ask(`Mark this practice speaking test in the style of IELTS. You only have a transcript, so you cannot judge pronunciation: do not mention it.\nTranscript:\n"""\n${sc.slice(0,8800)}\n"""\nIn CRIT reasons, quote short examples. Consider how far the candidate develops answers in part 3 and reacts to follow-ups. The learner may be B2; be fair and do not inflate.\n${C.format({vi:B.lang()==='vi',speak:true,label:'<estimated IELTS band, such as Band 6.0>',score:'<band 0-9>',crit:['Fluency and coherence','Vocabulary','Grammar']})}`,'grade',x=>C.parse(x).overall?x:null);
    X.fb=r;X.ph='end';keep();if(LOG)LOG.add({k:'speak',key:'mock:'+X.id,src:['Thi nói · '+t.t[0],'Speaking test · '+t.t[1]],task:'Speaking test in three parts: '+t.t[1],text:X.steps.map((s,i)=>X.a[i]).filter(Boolean).join('\n\n'),fb:r});B.awardOnce('mock'+X.id,40,'speak')}
  catch(e){toast(A.errMsg(e));X.err=A.errMsg(e)}busy=false;draw()}
/* ---------- page ---------- */
const PN={1:['Phần 1 · Hỏi đáp ngắn','Part 1 · Short questions'],2:['Phần 2 · Nói theo thẻ','Part 2 · Cue card'],3:['Phần 3 · Thảo luận','Part 3 · Discussion']};
function list(){const b=best();return `<h2>${L('Thi nói với AI','AI speaking test')}</h2><p class="muted">${L('Ba phần như IELTS Speaking, khoảng 12–15 phút. Ở phần 3, AI hỏi tiếp dựa trên câu bạn vừa trả lời. Cuối bài có điểm và lỗi cần sửa.','Three parts, like IELTS Speaking, in 12–15 minutes. In part 3 the AI follows up on what you just said. You get a score and corrections at the end.')}</p>
  ${B.hasDict()?'':`<p class="mkWarn">${L('Trình duyệt này chưa cho dùng micro. Bạn vẫn làm được bằng cách gõ, hoặc mở trang bằng Chrome hay Safari.','The mic is not available here. You can type instead, or use Chrome or Safari.')}</p>`}
  <div class="mkGrid">${TS.map((t,i)=>`<button data-t="${t.id}"><small>${L('Đề','Test')} ${i+1}</small><b>${esc(L(...t.t))}</b>${b[t.id]?`<span>${L('Cao nhất','Best')}: ${esc(b[t.id].lab)}</span>`:''}</button>`).join('')}</div><p class="muted" style="font-size:14.5px;margin-top:16px">${L('Điểm chỉ dựa trên lời nói đã chuyển thành chữ, không chấm phát âm, và là ước lượng.','The score is an estimate based on the transcript. Pronunciation is not marked.')}</p>`}
function draw(){if(!on())return;if(!X){root.innerHTML=list();return}const t=test(),s=st();
  if(X.ph==='end'){root.innerHTML=`<div class="row"><button class="ghost" data-x="quit">← ${L('Các đề khác','All tests')}</button><button class="soft" data-x="again">${L('Làm lại đề này','Take it again')}</button></div><div class="card" style="margin-top:14px"><h3>${esc(L(...t.t))}</h3><div class="fb">${C.html(X.fb)}</div><p class="muted" style="margin-top:12px">${L('Bài này đã lưu trong Luyện AI, mục Lịch sử chấm.','Saved in AI practice, under History.')}</p></div><div class="card" style="margin-top:22px"><h3>${L('Lời bạn đã nói','What you said')}</h3>${X.steps.map((q,i)=>`<div class="mkRv"><b>${esc(q.q)}</b><p>${esc(X.a[i]||'–')}</p></div>`).join('')}</div>`;return}
  if(X.ph==='mark'){const n=X.a.reduce((a,x)=>a+wc(x),0);root.innerHTML=`<div class="card mkC"><h3>${L('Xong bài thi nói!','Test finished!')}</h3><p>${L('Bạn đã nói khoảng '+n+' từ.','You said about '+n+' words.')}</p>${X.err?`<p role="alert" style="color:var(--bad)">${esc(X.err)}</p>`:''}<div class="row" style="justify-content:center">${n>=60?`<button data-x="mark" ${busy?'disabled':''}>${busy?L('AI đang chấm…','Marking…'):L('Chấm bài','Mark my test')}</button>`:`<span class="muted">${L('Cần ít nhất 60 từ để chấm.','At least 60 words are needed for marking.')}</span>`}<button class="ghost" data-x="quit">${L('Thoát','Quit')}</button></div></div>`;return}
  const pr=`<div class="row mkTop"><span class="badge">${L(...PN[s.p])}</span><div class="prog"><i style="width:${X.i/X.steps.length*100}%"></i></div><button class="ghost" data-x="quit">${L('Thoát','Quit')}</button></div>`,card=`<div class="mkCue"><b>${esc(s.q)}</b><p>You should say:</p><ul>${t.card.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`,big=s.p===2&&!s.short;
  if(X.ph==='think')return void(root.innerHTML=pr+`<div class="card mkC"><p>${L('Giám khảo đang nghĩ câu hỏi tiếp…','The examiner is thinking of the next question…')}</p></div>`);
  if(X.ph==='card'||X.ph==='prep'){root.innerHTML=pr+`<div class="card">${card}${X.ph==='prep'?`<div class="row" style="margin:14px 0"><span id="mkClk" class="mkClk">1:00</span><button data-x="talk">${L('Bắt đầu nói luôn','Start now')}</button></div><textarea id="mkNote" rows="4" placeholder="${L('Ghi vài từ khóa…','Note a few key words…')}" aria-label="${L('Ghi chú','Notes')}">${esc(X.notes||'')}</textarea>`:`<button data-x="prep" class="soft" style="margin-top:14px">${L('Bỏ qua phần nghe','Skip the instructions')}</button>`}</div>`;return}
  const q=big?card:`<p class="mkQ">${hid?`<span class="muted">${L('Câu hỏi đang ẩn, hãy nghe.','The question is hidden: listen.')}</span>`:esc(s.q)}</p>`;
  root.innerHTML=pr+`<div class="card">${q}<div class="row">${big?`<span id="mkClk" class="mkClk">2:00</span>`:`<button class="soft" data-x="hear">🔊 ${L('Nghe lại','Hear again')}</button><button class="ghost" data-x="hid">${hid?L('Hiện câu hỏi','Show question'):L('Ẩn câu hỏi','Hide question')}</button>`}</div>${big&&X.notes?`<p class="mkNo">${esc(X.notes)}</p>`:''}
  <textarea id="mkA" rows="${big?8:4}" style="margin-top:14px" placeholder="${B.hasDict()?L('Bấm Nói và trả lời, chữ sẽ hiện ở đây…','Press Speak and answer; your words appear here…'):L('Gõ câu trả lời…','Type your answer…')}" aria-label="${L('Câu trả lời','Your answer')}">${esc(X.a[X.i]||'')}</textarea><p class="muted" style="margin:6px 0 12px"><span id="mkN">${wc(X.a[X.i])}</span> ${L('từ','words')} · ${big?L('nên nói 1–2 phút','aim for 1–2 minutes'):s.p===3?L('nên nói 4–6 câu, có lý do và ví dụ','aim for 4–6 sentences with a reason and an example'):L('nên nói 2–3 câu','aim for 2–3 sentences')}</p>
  <div class="row">${B.hasDict()?`<button class="mic ${mic?'on':''}" id="mkMic" data-x="mic">${mic?'⏹ '+L('Dừng nói','Stop'):'🎤 '+L('Nói','Speak')}</button>`:''}<button class="${B.hasDict()?'ghost':''}" data-x="next">${X.i===X.steps.length-1?L('Kết thúc','Finish'):L('Câu tiếp','Next')} →</button></div></div>`}
function quit(){run++;clearInterval(tm);micOff();if(window.BLOOM_TTS)BLOOM_TTS.stop();X=null;keep();draw()}
function begin(id){const t=TS.find(x=>x.id===id);X={id,steps:build(t),i:0,a:[],ph:'ask',notes:''};enter();scrollTo(0,0)}
let arm=0;
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.t)return begin(d.t);
  switch(d.x){case 'quit':if(X&&X.ph!=='end'&&X.a.some(Boolean)&&Date.now()-arm>3500){arm=Date.now();b.textContent=L('Bấm lần nữa để bỏ bài','Press again to discard');return}return quit();
    case 'again':return begin(X.id);case 'prep':if(window.BLOOM_TTS)BLOOM_TTS.stop();return prep();case 'talk':return talk();case 'hear':micOff();return void say(st().q);case 'hid':{const a=$('#mkA');if(a)X.a[X.i]=a.value;hid=!hid;return draw()}
    case 'mic':return mic?micOff():(X.ph='say',micGo());case 'next':return next();case 'mark':X.err='';return void markIt()}});
root.addEventListener('input',e=>{if(e.target.id==='mkA'){X.a[X.i]=e.target.value;cnt();keep()}if(e.target.id==='mkNote'){X.notes=e.target.value;keep()}});
const resume=()=>{if(X&&X.ph==='think')enter();else if(X&&(X.ph==='prep'||X.ph==='card'))prep();else draw()};
document.addEventListener('bloom:view',e=>{if(e.detail==='mock')resume();else{run++;clearInterval(tm);micOff();if(root.innerHTML&&window.BLOOM_TTS)BLOOM_TTS.stop();if(X&&X.ph==='ask')X.ph='say';root.innerHTML=''}});
document.querySelector('.lang').addEventListener('click',()=>setTimeout(()=>{if(X&&X.ph==='prep')return;draw()},0));
const css=document.createElement('style');
css.textContent=`.mkGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:14px;margin-top:16px}.mkGrid button{display:grid;gap:2px;justify-items:start;align-content:start;text-align:left;height:auto;padding:16px 18px;border-radius:20px;background:var(--card);color:var(--ink);border:2px solid var(--line);line-height:1.3}.mkGrid button:hover{border-color:var(--rose)}.mkGrid small{color:var(--soft)}.mkGrid b{font:700 21px/1.2 "Baloo 2",sans-serif}.mkGrid span{color:var(--ok);font-size:15px}
.mkTop{flex-wrap:nowrap;margin-bottom:14px}.mkTop .prog{flex:1;margin:0}.mkQ{font:700 26px/1.3 "Baloo 2",sans-serif;margin:0 0 14px}.mkCue{background:var(--bg);border-radius:18px;padding:18px 20px;font-size:19px}.mkCue b{font-size:21px}.mkCue p{margin:10px 0 4px}.mkCue ul{margin:0;padding-left:22px}.mkClk{font:800 34px/1 "Baloo 2",sans-serif;color:var(--rose);min-width:84px}.mkC{text-align:center}.mkNo{white-space:pre-wrap;background:var(--rose2);border-radius:14px;padding:10px 14px;margin:12px 0 0}.mkWarn{background:var(--rose2);border-radius:14px;padding:10px 14px}.mkRv{border-bottom:1px solid var(--line);padding:10px 0}.mkRv p{margin:4px 0 0}`;
document.head.appendChild(css);
if(on())resume();
})();
