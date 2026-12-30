/* Bloom English · TOEIC Listening & Reading (trang Luyện thi, nút TOEIC cạnh IELTS, VSTEP, C1 Advanced).
   - Tests: tests/toeic-NN.js (200 self-written questions each, Parts 1-7), loaded when opened.
   - Part practice: any part of any test, replay allowed, transcript and explanations after marking.
   - Full mock: Listening plays once by itself (directions, questions read, real pauses), then Reading 75 minutes
     with auto-submit; everything is saved in localStorage 'bloom-toeic' and resumes after a reload.
   - Scores: approximate TOEIC scale (5-495 per section, 10-990 total), clearly marked as an estimate.
   - Listening uses recorded audio (audio/index-toeic.js) through BLOOM_TTS; the browser voice is only a fallback.
   No change to exams.js: this file adds its own button to the exam row and its own root after #exRoot. */
(function(){
const B=window.BLOOM,LIB=window.TOEIC_LIB;if(!B||!LIB)return;
const {L,esc,toast,celebrate}=B;
const NT=3,KEY='bloom-toeic',RMIN=75;
const TTS=()=>window.BLOOM_TTS;
const PN={1:['Mô tả tranh','Photographs'],2:['Hỏi đáp','Question-Response'],3:['Hội thoại','Conversations'],4:['Bài nói ngắn','Talks'],5:['Hoàn thành câu','Incomplete Sentences'],6:['Hoàn thành đoạn văn','Text Completion'],7:['Đọc hiểu','Reading Comprehension']};
const pName=p=>'Part '+p+' · '+L(...PN[p]);
const ACC=['Mỹ','Mỹ','Anh','Anh'],ACCE=['US','US','UK','UK'];
let P={on:false,tab:'ov',t:0,part:1,pr:{},mock:null,att:[],ph:[],rate:1};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)P=Object.assign(P,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const NORM={};
function test(t){const T=(window.TOEIC_TESTS||[])[t];if(!T)return null;if(!NORM[t])NORM[t]=LIB.norm(T,t+1);return NORM[t]}
const loading={};
function ensure(t){if(test(t))return true;if(loading[t]==null){loading[t]=1;const s=document.createElement('script');s.src='tests/toeic-'+String(t+1).padStart(2,'0')+'.js';s.onerror=()=>{loading[t]=-1;render()};document.head.appendChild(s)}return false}
window.TOEIC_ON_ADD=()=>render();

/* ---------- page wiring ---------- */
let root=null,mounted=false;
const css=`#toeicRoot{display:none}#v-exam.tcOn #toeicRoot{display:block}#v-exam.tcOn #exRoot>:not(.exExams){display:none!important}
.tcPic{width:100%;max-width:520px;height:auto;border-radius:16px;box-shadow:0 0 0 1px var(--line);display:block;margin:6px 0 10px}
.tcItem{margin:0 0 18px}.tcItem.cur{outline:3px solid var(--rose);outline-offset:6px;border-radius:12px}
.tcSel{display:flex;gap:8px;align-items:center;font-size:15.5px}#toeicRoot select{width:auto;min-width:80px;padding:6px 10px;font-size:15px}
.tcPlay{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}.tcPlay select{width:auto;min-width:80px;padding:6px 10px;font-size:15px}
.tcLet{display:flex;flex-wrap:wrap;gap:8px}.tcLet button{min-width:54px;min-height:44px;padding:0 14px;background:var(--bg);color:var(--ink);border:2px solid var(--line)}
.tcLet button.sel{background:var(--lav);border-color:var(--lav2)}.tcLet button.right{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 18%,var(--card));opacity:1}.tcLet button.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
.tcDoc{background:var(--bg);border-radius:16px;padding:14px 16px;margin:0 0 12px}.tcDoc h5{margin:0 0 6px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--soft)}.tcDoc h4{margin:0 0 8px}
.tcDoc .tcMeta{font-size:15px;color:var(--soft);margin:0 0 8px;line-height:1.5}.tcDoc p{margin:0 0 10px;line-height:1.7}
.tcChat{display:grid;gap:8px}.tcChat div{background:var(--card);border-radius:12px;padding:8px 12px;box-shadow:0 0 0 1px var(--line)}.tcChat b{font-size:14.5px}.tcChat small{color:var(--soft);margin-left:6px}
.tcBlank{display:inline-block;min-width:54px;text-align:center;border-bottom:2px solid var(--rose);font-weight:800;color:var(--rose);margin:0 2px}
.tcMark{font-weight:800;color:var(--rose)}
.tcBar{position:sticky;top:var(--tcTop,64px);z-index:5;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:var(--card);border-radius:18px;padding:10px 16px;margin:0 0 14px;box-shadow:0 0 0 1px var(--line),0 8px 20px rgba(9,49,141,.08)}
.tcBar .exClock{font-size:24px}.tcNow{font-weight:700}
.tcJump{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.tcJump button{min-height:36px;padding:0 12px;font-size:14px;background:var(--bg);color:var(--ink);border:2px solid var(--line)}
.tcSc{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:10px 0}.tcSc div{background:var(--bg);border-radius:16px;padding:12px 14px;text-align:center}.tcSc b{display:block;font-family:"Baloo 2",sans-serif;font-size:30px;line-height:1.1}.tcSc span{color:var(--soft);font-size:14px}
.tcRev summary{cursor:pointer;font-weight:700;padding:8px 0}.tcRevQ{padding:6px 0;border-bottom:1px solid var(--line);font-size:15.5px}.tcRevQ .ok{color:var(--ok)}.tcRevQ .bad{color:var(--bad)}
.tcWait{font-family:"Baloo 2",sans-serif;font-weight:800;color:var(--soft)}`;
function mount(){if(mounted)return true;const sec=document.getElementById('v-exam'),ex=document.getElementById('exRoot');if(!sec||!ex)return false;mounted=true;
  if(!document.getElementById('tcCss')){const s=document.createElement('style');s.id='tcCss';s.textContent=css;document.head.appendChild(s)}
  root=document.getElementById('toeicRoot');if(!root){root=document.createElement('div');root.id='toeicRoot';ex.after(root)}
  const fix=()=>{const row=ex.querySelector('.exExams');if(!row)return;let b=row.querySelector('[data-toeic]');
    if(!b){b=document.createElement('button');b.dataset.toeic='1';b.textContent='TOEIC';row.appendChild(b)}
    b.setAttribute('aria-pressed',String(!!P.on));if(P.on)row.querySelectorAll('[data-act="exam"]').forEach(x=>x.setAttribute('aria-pressed','false'))};
  new MutationObserver(fix).observe(ex,{childList:true});fix();
  ex.addEventListener('click',e=>{if(e.target.closest('[data-toeic]')){e.stopPropagation();e.preventDefault();if(!P.on){P.on=true;save();sync();fix();render()}return}
    if(e.target.closest('[data-act="exam"]')&&P.on){P.on=false;save();sync();mPause()}},true);
  sync();return true}
function sync(){const sec=document.getElementById('v-exam');if(sec)sec.classList.toggle('tcOn',!!P.on)}

/* ---------- small pieces ---------- */
const LET=LIB.LET;
const para=t=>String(t).split('\n\n').map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
const mark=t=>t.replace(/\[(\d)\]/g,'<span class="tcMark">[$1]</span>');
function tableBody(b){/* lines with " | " become a table */const blocks=String(b).split('\n\n');return blocks.map(bl=>{const lines=bl.split('\n');
  if(lines.length>1&&lines.every(l=>l.includes(' | '))){const rows=lines.map(l=>l.split(' | '));return `<div class="exTableW"><table class="exTable"><tr>${rows[0].map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${rows.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`}
  return `<p>${mark(esc(bl)).replace(/\n/g,'<br>')}</p>`}).join('')}
function graphic(g){return `<figure class="exChart"><figcaption>${esc(g.ti||'')}</figcaption><div class="exTableW"><table class="exTable"><tr>${g.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${g.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></figure>`}
function docHTML(d){let h=`<div class="tcDoc exPassage"><h5>${esc(d.h)}</h5>`;if(d.ti)h+=`<h4>${esc(d.ti)}</h4>`;if(d.m)h+=`<div class="tcMeta">${d.m.map(esc).join('<br>')}</div>`;
  if(d.chat)h+=`<div class="tcChat">${d.chat.map(c=>`<div><b>${esc(c[0])}</b><small>${esc(c[1])}</small><br>${esc(c[2])}</div>`).join('')}</div>`;else h+=tableBody(d.b);return h+'</div>'}
function p6Text(it,graded,ans){let t=esc(it.t);t=t.replace(/\{(\d)\}/g,(m,k)=>{const n=it._n+ +k-1;const a=ans[n];return `<span class="tcBlank">(${n})</span>`});
  return `<div class="tcDoc exPassage"><h5>${esc(it.h)}</h5>${t.split('\n\n').map(p=>`<p>${p.replace(/\n/g,'<br>')}</p>`).join('')}</div>`}
const spk=(code,slot)=>{const w=/^W/.test(code);return (w?L('Nữ','Woman'):L('Nam','Man'))+(/2$/.test(code)?' 2':'')+` (${L(ACC[slot],ACCE[slot])})`};
function transcript(p,it,i){const lines=LIB.itemLines(p,it,i);
  if(p===3){const sl=LIB.p3Slots(i);return it.c.map(l=>`<p><b>${spk(l[0],sl[l[0]])}:</b> ${esc(l[1])}</p>`).join('')}
  if(p===4)return `<p><b>${L('Người nói','Speaker')} (${L(ACC[lines[0].who],ACCE[lines[0].who])}):</b></p>`+it.c.map(t=>`<p>${esc(t)}</p>`).join('');
  return lines.map(l=>`<p>${esc(l.t)}</p>`).join('')}
/* one question: q {n,p,q,o,a,x}; v chosen; graded bool; key = data-k */
function qHTML(q,v,graded,k,opt){opt=opt||{};const res=graded?(v===q.a):null;let body;
  if(q.p<=2&&!opt.showOpts){body=`<div class="tcLet">${q.o.map((o,j)=>`<button data-k="${k}" data-n="${q.n}" data-v="${j}" class="${graded?(j===q.a?'right':v===j?'wrong':''):(v===j?'sel':'')}" ${graded||opt.lock?'disabled':''}>${LET[j]}</button>`).join('')}</div>`}
  else body=`<div class="opts">${q.o.map((o,j)=>`<button data-k="${k}" data-n="${q.n}" data-v="${j}" class="${graded?(j===q.a?'right':v===j?'wrong':''):(v===j?'sel':'')}" ${graded||opt.lock?'disabled':''}>(${LET[j]}) ${esc(o)}</button>`).join('')}</div>`;
  const stem=q.p===6?'':q.p<=2?(q.p===2&&graded?'':''):`<p class="exQ">${esc(q.q)}</p>`;
  const ex=graded?`<p class="exEx">${res?'✓':'✗'} ${L('Đáp án','Answer')}: <b>(${LET[q.a]})${q.p>2?' '+esc(q.o[q.a]):''}</b>${v==null?' · '+L('bạn chưa chọn','not answered'):''}${q.x?' · '+esc(q.x):''}</p>`:'';
  return `<div class="exItem ${res===true?'ok':res===false?'bad':''}" data-qn="${q.n}" id="tcq${q.n}"><span class="exN">${q.n}</span><div>${stem}${body}${ex}</div></div>`}
/* an item (picture, conversation, text...) with its questions */
function itemHTML(N,p,i,ans,graded,k,opt){opt=opt||{};const it=N.p[p][i],qs=N.qs.filter(q=>q.p===p&&q.it===i);let h=`<div class="tcItem${opt.cur?' cur':''}" id="tci${p}-${i}">`;
  if(p<=4&&opt.play)h+=`<div class="tcPlay"><button class="soft" data-act="tcPlay" data-p="${p}" data-i="${i}">▶ ${L('Nghe','Play')}</button><button class="ghost" data-act="tcStop">■ ${L('Dừng','Stop')}</button></div>`;
  if(p===1)h+=window.TOEIC_ART?TOEIC_ART(it[0]):'';
  if(p===2&&!graded)h+=`<p class="muted">${L('Nghe câu hỏi và ba câu trả lời, chọn câu đáp phù hợp nhất.','Listen to the question and three responses; pick the best one.')}</p>`;
  if((p===3||p===4)&&opt.intro)h+=`<p class="muted">${esc(LIB.intro(p,it,qs[0].n))}</p>`;
  if((p===3||p===4)&&it.g)h+=graphic(it.g);
  if(p===6)h+=p6Text(it,graded,ans);
  if(p===7)h+=it.d.map(docHTML).join('');
  qs.forEach(q=>{h+=qHTML(q,ans[q.n],graded,k,opt)});
  if(graded&&p<=4)h+=`<details class="exScript" ${p<=2?'open':''}><summary>${L('Lời nghe','Transcript')}</summary>${transcript(p,it,i)}</details>`;
  return h+'</div>'}

/* ---------- audio ---------- */
let playTok=0;
function playLines(lines,rate){const T=TTS();if(!T)return Promise.resolve('fail');return T.play(lines,{rate:rate||1})}
function stopAll(){playTok++;const T=TTS();if(T)T.stop()}

/* ---------- overview ---------- */
function ovHTML(){const rows=[[1,6,['Nhìn tranh, nghe 4 câu mô tả (không in trên đề), chọn câu đúng.','Look at a picture, hear four statements (not printed), choose the one that describes it.']],[2,25,['Nghe một câu hỏi hoặc câu nói và 3 câu đáp, chọn câu đáp hợp lý.','Hear a question or statement and three responses; choose the best one.']],[3,39,['13 đoạn hội thoại 2–3 người, mỗi đoạn 3 câu hỏi; có câu kèm bảng biểu và câu hỏi ý ngầm.','13 conversations with 2–3 speakers, 3 questions each; some with a graphic or implied meaning.']],[4,30,['10 bài nói của một người (tin nhắn thoại, thông báo, quảng cáo…), mỗi bài 3 câu hỏi.','10 talks by one speaker (messages, announcements, ads…), 3 questions each.']],[5,30,['Chọn từ hoặc cụm từ điền vào câu: ngữ pháp và từ vựng.','Choose a word or phrase to complete a sentence: grammar and vocabulary.']],[6,16,['4 đoạn văn, mỗi đoạn 4 chỗ trống, trong đó có một câu phải chọn cả câu.','4 texts with 4 gaps each, one gap needs a whole sentence.']],[7,54,['Đọc hiểu: 29 câu cho bài đơn, 10 câu cho 2 cặp bài kép, 15 câu cho 3 bộ ba bài.','Reading: 29 questions on single texts, 10 on two double sets, 15 on three triple sets.']]];
  return `<div class="card"><p>${L('TOEIC Listening & Reading đo tiếng Anh dùng trong công việc và đời sống hằng ngày: 200 câu trắc nghiệm trong khoảng 2 giờ. Phần Nghe khoảng 45 phút (100 câu, băng chỉ phát một lần); phần Đọc 75 phút (100 câu). Mỗi phần chấm từ 5 đến 495, tổng điểm từ 10 đến 990.','TOEIC Listening & Reading measures everyday and workplace English: 200 multiple-choice questions in about 2 hours. Listening is about 45 minutes (100 questions, audio played once); Reading is 75 minutes (100 questions). Each section is scored 5–495, total 10–990.')}</p>
  <div class="exTableW"><table class="exTable"><tr><th>Part</th><th>${L('Số câu','Questions')}</th><th>${L('Nội dung','Content')}</th></tr>${rows.map(r=>`<tr><td><b>${r[0]}</b> · ${esc(L(...PN[r[0]]))}</td><td>${r[1]}</td><td>${esc(L(...r[2]))}</td></tr>`).join('')}</table></div>
  <h4>${L('Cách tính điểm','Scoring')}</h4><p>${L('Điểm thật được quy đổi từ số câu đúng theo bảng riêng của từng đề và không bị trừ điểm khi sai, nên đừng bỏ trống câu nào. Trang này quy đổi theo một bảng gần đúng, chỉ để ước lượng.','Real scores come from a conversion table for each test form, and wrong answers cost nothing, so never leave a question blank. This site uses an approximate table, for estimates only.')}</p>
  <div class="exTableW"><table class="exTable"><tr><th>CEFR</th><th>${L('Nghe (tối thiểu)','Listening (min.)')}</th><th>${L('Đọc (tối thiểu)','Reading (min.)')}</th></tr><tr><td><b>C1</b></td><td>490</td><td>455</td></tr><tr><td><b>B2</b></td><td>400</td><td>385</td></tr><tr><td><b>B1</b></td><td>275</td><td>275</td></tr><tr><td><b>A2</b></td><td>110</td><td>115</td></tr></table></div>
  <h4>${L('Mẹo làm bài','Tips')}</h4><ol class="exTips">
  <li>${L('Part 1–2: câu trả lời đúng thường không lặp lại từ trong tranh hay câu hỏi; câu có từ phát âm giống (ví dụ copy / coffee) thường là bẫy.','Parts 1–2: the right answer rarely repeats words from the question; options with similar-sounding words are often traps.')}</li>
  <li>${L('Part 3–4: đọc trước 3 câu hỏi trong lúc nghe phần giới thiệu; câu hỏi đi theo thứ tự lời nói.','Parts 3–4: read the three questions during the introduction; they follow the order of the audio.')}</li>
  <li>${L('Part 5–6: làm khoảng 20 giây một câu, dành 55 phút cho Part 7.','Parts 5–6: about 20 seconds per question, leaving 55 minutes for Part 7.')}</li>
  <li>${L('Part 7: đọc câu hỏi trước, tìm thông tin; với bài kép và bộ ba, có câu phải nối thông tin từ hai văn bản.','Part 7: read the question first, then scan; in double and triple sets some answers combine two texts.')}</li></ol>
  <p class="muted">${L('Toàn bộ câu hỏi, bài đọc, lời nghe và hình vẽ ở đây do Bloom English tự soạn theo đúng định dạng đề, không lấy từ đề thi thật của ETS. Phần Nghe dùng giọng đọc thu sẵn (giọng Mỹ và giọng Anh).','All questions, texts, audio scripts and pictures here are original, written in the test format; none are taken from real ETS tests. Listening uses pre-recorded voices (American and British).')}</p>
  <div class="exAct"><button data-act="tcTab" data-tab="part">${L('Luyện từng phần','Practise by part')}</button> <button class="soft" data-act="tcTab" data-tab="mock">${L('Thi thử 200 câu','Full mock test')}</button></div></div>`}

/* ---------- part practice ---------- */
const prKey=()=>P.t+':'+P.part;
function prState(){return P.pr[prKey()]=P.pr[prKey()]||{a:{},done:false}}
function partHTML(){const N=test(P.t),s=prState(),p=P.part,items=N.p[p];
  const mins={1:3,2:8,3:20,4:16,5:10,6:8,7:55}[p];
  let h=`<div class="tabs tcParts">${[1,2,3,4,5,6,7].map(x=>{const st=P.pr[P.t+':'+x];return `<button data-act="tcPart" data-p="${x}" aria-pressed="${x===p}">Part ${x}${st&&st.done?' ✓':''}</button>`}).join('')}</div>`;
  h+=`<div class="card"><h3>${esc(pName(p))}</h3><p class="muted">${p<=4?L('Bấm Nghe để phát (được nghe lại khi luyện). Lời nghe hiện ra sau khi chấm.','Tap Play (replays allowed in practice). The transcript appears after marking.'):L('Thời gian gợi ý','Suggested time')+': '+mins+' '+L('phút','min')}</p>`;
  if(p<=4)h+=`<label class="tcSel">${L('Tốc độ','Speed')} <select data-act="tcRate">${[0.8,0.9,1,1.1].map(r=>`<option value="${r}" ${+P.rate===r?'selected':''}>${r}×</option>`).join('')}</select></label>`;
  if(s.done){const r=countRight(N,p,s.a);h+=`<div class="exRes"><b>${r.r}/${r.t}</b> ${L('câu đúng','correct')} (${Math.round(r.r/r.t*100)}%)</div>`}
  h+=`</div><div class="card">`;
  items.forEach((it,i)=>{h+=itemHTML(N,p,i,s.a,s.done,'pr',{play:p<=4,intro:true})});
  h+=`<div class="exAct">${s.done?`<button data-act="tcRedo">${L('Làm lại phần này','Try this part again')}</button> ${p<7?`<button class="soft" data-act="tcPart" data-p="${p+1}">Part ${p+1} →</button>`:''}`:`<button data-act="tcCheck">${L('Chấm phần này','Mark this part')}</button>`}</div></div>`;
  return h}
function countRight(N,p,a){const qs=N.qs.filter(q=>!p||q.p===p);return {r:qs.filter(q=>a[q.n]===q.a).length,t:qs.length}}
function toMist(N,a,parts,src){if(!window.BLOOM_MIST)return;N.qs.forEach(q=>{if(!parts.includes(q.p)||a[q.n]===q.a||a[q.n]==null&&parts.length>2)return;
  try{let stem=q.q;const it=N.p[q.p][q.it];
    if(q.p===1)stem=L('Câu mô tả đúng bức tranh (Part 1)','The statement that describes the picture (Part 1)');
    if(q.p===2)stem='“'+q.q+'”';
    if(q.p===6){const t=it.t.replace(/\{(\d)\}/g,(m,k)=>+k===q.g?'_____':'…');const i0=t.indexOf('_____');stem=t.slice(Math.max(0,i0-160),i0+120).replace(/\n+/g,' ')}
    BLOOM_MIST.add({cat:'exam',src:'TOEIC · '+L('Đề ','Test ')+(P.t+1)+' · Part '+q.p,t:'mc',q:stem,o:q.o.map(o=>[o,o]),a:q.a,e:q.x?[q.x,q.x]:['',''],y:a[q.n]==null?L('(bỏ trống)','(blank)'):q.o[a[q.n]]})}catch(e){}})}

/* ---------- full mock ---------- */
let segs=null,segT=-1,running=false,waitLeft=0,waitI=null;
function getSegs(){const m=P.mock,N=test(m.t);if(segT!==m.t||!segs){segs=LIB.script(N);segT=m.t}return segs}
window.TOEIC_MOCK_ON=()=>!!(P.on&&P.tab==='mock'&&P.mock&&(P.mock.ph==='L'||P.mock.ph==='R'));
{const prev=window.EXAM_MOCK_ON;window.EXAM_MOCK_ON=()=>!!((prev&&prev())||window.TOEIC_MOCK_ON())}
function mStart(secs){const id=Date.now();P.mock={id,t:P.t,secs,ph:secs.includes('L')?'L':'R',seg:0,a:{},st:Date.now()};if(P.mock.ph==='R')P.mock.rEnd=Date.now()+RMIN*60000;save();render();if(P.mock.ph==='L')mRun()}
async function mRun(){const m=P.mock;if(!m||m.ph!=='L'||running)return;running=true;m.paused=false;save();const tok=++playTok;render();
  const S=getSegs();
  while(m===P.mock&&m.ph==='L'&&m.seg<S.length&&tok===playTok){const sg=S[m.seg];paintNow(sg);
    const r=await playLines(sg.lines,1);if(tok!==playTok||m!==P.mock)break;
    if(r==='fail'){running=false;m.paused=true;save();render();toast(L('Chưa phát được âm thanh. Kiểm tra âm lượng rồi bấm Tiếp tục.','The audio did not play. Check the volume, then tap Continue.'));return}
    if(r==='stopped')break;
    await wait(sg.wait,tok);if(tok!==playTok||m!==P.mock)break;
    m.seg++;save()}
  running=false;
  if(m===P.mock&&m.ph==='L'&&m.seg>=S.length){if(m.secs.includes('R')){m.ph='R';m.rEnd=Date.now()+RMIN*60000;m.lEnd=Date.now();save();render();window.scrollTo(0,root.offsetTop-10);toast(L('Hết phần Nghe. Bắt đầu phần Đọc, 75 phút.','Listening finished. Reading starts now: 75 minutes.'))}else mFinish()}}
function wait(sec,tok){return new Promise(res=>{waitLeft=sec;paintWait();clearInterval(waitI);waitI=setInterval(()=>{if(tok!==playTok){clearInterval(waitI);waitLeft=0;paintWait();return res()}waitLeft-=.25;paintWait();if(waitLeft<=0){clearInterval(waitI);waitLeft=0;paintWait();res()}},250)})}
function paintWait(){const el=document.getElementById('tcWait');if(el)el.textContent=waitLeft>0?L('Thời gian trả lời','Answer time')+': '+Math.ceil(waitLeft)+'s':''}
function paintNow(sg){const el=document.getElementById('tcNow');if(!el){render();return}
  if(P.mock&&sg.p!==curPartShown){render();return}
  el.textContent=sg.dir?pName(sg.p)+' · '+L('Hướng dẫn','Directions'):sg.n?L('Câu ','Question ')+sg.n:pName(sg.p);
  document.querySelectorAll('#toeicRoot .tcItem.cur').forEach(x=>x.classList.remove('cur'));
  if(sg.it>=0){const box=document.getElementById('tci'+sg.p+'-'+sg.it);if(box){box.classList.add('cur');if(!sg.n||sg.p<=2)box.scrollIntoView({block:'start',behavior:'smooth'})}}}
let curPartShown=0;
function mPause(){if(P.mock&&P.mock.ph==='L'&&running){stopAll();running=false;P.mock.paused=true;save();render()}}
function mLeft(){const m=P.mock;return m&&m.rEnd?Math.max(0,(m.rEnd-Date.now())/1000):0}
let rI=null;
function rTick(){const m=P.mock;if(!m||m.ph!=='R'){clearInterval(rI);rI=null;return}const left=mLeft(),el=document.getElementById('tcClock');
  if(el){el.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(Math.floor(left%60)).padStart(2,'0');el.classList.toggle('late',left<300)}
  if(left<=0){clearInterval(rI);rI=null;toast(L('Hết giờ! Bài được nộp tự động.','Time is up! Your test was submitted.'));mFinish()}}
function mFinish(){const m=P.mock;if(!m)return;stopAll();running=false;clearInterval(rI);rI=null;const N=test(m.t);m.ph='done';m.fin=Date.now();
  const lr=N.qs.filter(q=>q.p<=4&&m.a[q.n]===q.a).length,rrw=N.qs.filter(q=>q.p>=5&&m.a[q.n]===q.a).length;
  const ls=m.secs.includes('L')?LIB.scaled('L',lr):null,rs=m.secs.includes('R')?LIB.scaled('R',rrw):null;
  const parts={};for(let p=1;p<=7;p++){const c=countRight(N,p,m.a);parts[p]=[c.r,c.t]}
  m.res={lr,rr:rrw,ls,rs,tot:ls!=null&&rs!=null?ls+rs:null,parts};
  P.att=(P.att||[]).filter(x=>x.id!==m.id);P.att.push({id:m.id,d:m.fin,t:m.t,secs:m.secs,lr,rr:rrw,ls,rs,tot:m.res.tot,parts,mins:Math.round((m.fin-m.st)/60000)});
  toMist(N,m.a,[3,4,5,6,7].filter(p=>m.secs.includes(p<=4?'L':'R')),'');
  save();try{B.awardOnce('toeic-mock-'+m.t+'-'+m.secs.join(''),40,m.secs.includes('L')?'listen':'read')}catch(e){}
  if(m.res.tot!=null&&m.res.tot>=785)celebrate();render();window.scrollTo(0,root.offsetTop-10)}
function scoreCards(res,secs){let h='<div class="tcSc">';
  if(secs.includes('L'))h+=`<div><span>${L('Nghe','Listening')}</span><b>${res.ls}</b><span>${res.lr}/100 · ≈ ${LIB.cefr('L',res.ls)}</span></div>`;
  if(secs.includes('R'))h+=`<div><span>${L('Đọc','Reading')}</span><b>${res.rs}</b><span>${res.rr}/100 · ≈ ${LIB.cefr('R',res.rs)}</span></div>`;
  if(res.tot!=null)h+=`<div><span>${L('Tổng','Total')}</span><b>${res.tot}</b><span>/990 · ≈ ${LIB.cefrTotal(res.tot)}</span></div>`;
  return h+'</div>'}
const estNote=()=>`<p class="muted">${L('Điểm ước lượng theo bảng quy đổi gần đúng, không phải điểm chính thức của ETS. Bảng thật khác nhau theo từng đề.','Estimated with an approximate conversion table; not an official ETS score. Real tables vary by test form.')}</p>`;
function mockHTML(){const m=P.mock;
  if(!m||(m.ph==='done'&&m.t!==P.t)){return `<div class="card"><h3>${L('Thi thử TOEIC','TOEIC mock test')} · ${L('Đề ','Test ')}${P.t+1}</h3>
    <p>${L('Làm như thi thật: phần Nghe tự phát từ đầu đến cuối, mỗi câu chỉ nghe một lần, có hướng dẫn, câu hỏi được đọc và thời gian trả lời như đề thật (khoảng 40–45 phút). Xong phần Nghe là sang phần Đọc 75 phút, hết giờ bài tự nộp. Tải lại trang vẫn làm tiếp được.','Like the real test: Listening plays straight through, each item once, with directions, questions read aloud and real answer pauses (about 40–45 minutes). Then Reading for 75 minutes, submitted automatically when time is up. You can resume after a reload.')}</p>
    <p class="muted">${L('Nên dùng tai nghe và làm ở nơi yên tĩnh. Có nút Tạm dừng nếu bạn bị gián đoạn.','Use headphones in a quiet place. There is a Pause button if you are interrupted.')}</p>
    ${m&&m.ph!=='done'&&m.t!==P.t?`<p class="exRes">${L('Bạn đang làm dở Đề ','You have an unfinished Test ')}${m.t+1}. <button class="soft" data-act="tcGoMock">${L('Mở lại','Open it')}</button></p>`:''}
    <div class="exAct"><button data-act="tcStart" data-s="LR">${L('Bắt đầu cả bài (Nghe + Đọc)','Start full test (L + R)')}</button> <button class="soft" data-act="tcStart" data-s="L">${L('Chỉ phần Nghe','Listening only')}</button> <button class="soft" data-act="tcStart" data-s="R">${L('Chỉ phần Đọc (75 phút)','Reading only (75 min)')}</button></div></div>`+histHTML(true)}
  const N=test(m.t);
  if(m.ph==='done'){const r=m.res;let h=`<div class="card"><h3>${L('Kết quả','Result')} · ${L('Đề ','Test ')}${m.t+1}</h3>${scoreCards(r,m.secs)}${estNote()}
      <div class="exTableW"><table class="exTable"><tr><th>Part</th><th>${L('Đúng','Correct')}</th></tr>${[1,2,3,4,5,6,7].filter(p=>m.secs.includes(p<=4?'L':'R')).map(p=>`<tr><td>${esc(pName(p))}</td><td>${r.parts[p][0]}/${r.parts[p][1]}</td></tr>`).join('')}</table></div>
      <p class="muted">${L('Câu sai ở Part 3–7 đã vào Sổ lỗi sai để ôn lại.','Wrong answers from Parts 3–7 were added to your mistake notebook.')}</p>
      <div class="exAct"><button data-act="tcNew">${L('Làm đề khác','Take another test')}</button> <button class="soft" data-act="tcTab" data-tab="hist">${L('Xem các lần thi','All attempts')}</button></div></div>`;
    h+=`<div class="card tcRev"><h3>${L('Xem lại từng câu','Review every question')}</h3>`;
    [1,2,3,4,5,6,7].filter(p=>m.secs.includes(p<=4?'L':'R')).forEach(p=>{h+=`<details><summary>${esc(pName(p))} · ${r.parts[p][0]}/${r.parts[p][1]}</summary>`;N.p[p].forEach((it,i)=>{h+=itemHTML(N,p,i,m.a,true,'mk',{play:p<=4,intro:true})});h+='</details>'});
    return h+'</div>'}
  if(m.ph==='L'){const S=getSegs(),sg=S[Math.min(m.seg,S.length-1)],p=sg.p;curPartShown=p;
    let h=`<div class="tcBar"><div><div class="tcNow" id="tcNow">${sg.dir?esc(pName(p))+' · '+L('Hướng dẫn','Directions'):sg.n?L('Câu ','Question ')+sg.n:esc(pName(p))}</div><div class="tcWait" id="tcWait"></div></div>
      <div>${running?`<button class="ghost" data-act="tcPause">${L('Tạm dừng','Pause')}</button>`:`<button data-act="tcGo">${m.seg?L('Tiếp tục','Continue'):L('Bắt đầu nghe','Start listening')}</button>`} <button class="ghost" data-act="tcQuit">${L('Bỏ bài','Quit')}</button></div></div>`;
    h+=`<div class="card"><h3>${esc(pName(p))}</h3><p class="muted">${L('Băng tự chuyển câu. Bạn có thể chọn đáp án bất cứ lúc nào trong phần này.','The audio moves on by itself. You can answer at any time in this part.')} ${L('Đã trả lời','Answered')}: ${Object.keys(m.a).filter(n=>+n<=100).length}/100</p>`;
    N.p[p].forEach((it,i)=>{h+=itemHTML(N,p,i,m.a,false,'mk',{cur:sg.it===i})});
    return h+'</div>'}
  /* Reading */
  const done=Object.keys(m.a).filter(n=>+n>100).length;
  let h=`<div class="tcBar"><div><span class="badge">${L('Phần Đọc','Reading')}</span> <span class="exClock" id="tcClock">--:--</span></div><div class="tcNow">${L('Đã làm','Answered')} ${done}/100</div><div><button data-act="tcSubmit">${L('Nộp bài','Submit')}</button></div></div>`;
  h+=`<div class="tcJump">${[5,6,7].map(p=>`<button data-act="tcJump" data-p="${p}">Part ${p}</button>`).join('')}</div>`;
  [5,6,7].forEach(p=>{h+=`<div class="card" id="tcP${p}"><h3>${esc(pName(p))}</h3>`;N.p[p].forEach((it,i)=>{h+=itemHTML(N,p,i,m.a,false,'mk',{})});h+='</div>'});
  return h}
function histHTML(short){const l=(P.att||[]).slice().sort((a,b)=>b.d-a.d);if(!l.length)return short?'':`<div class="card"><p class="muted">${L('Chưa có lần thi thử nào.','No mock tests yet.')}</p></div>`;
  const full=l.filter(x=>x.tot!=null),best=full.length?Math.max(...full.map(x=>x.tot)):null;
  let h=`<div class="card"><h3>${L('Các lần thi thử','Mock attempts')}</h3>${best!=null?`<p>${L('Tổng điểm cao nhất','Best total')}: <b>${best}</b>/990 · ≈ ${LIB.cefrTotal(best)}</p>`:''}<div class="exTableW"><table class="exTable"><tr><th>${L('Ngày','Date')}</th><th>${L('Đề','Test')}</th><th>${L('Nghe','L')}</th><th>${L('Đọc','R')}</th><th>${L('Tổng','Total')}</th></tr>`;
  l.slice(0,short?5:50).forEach(x=>{const d=new Date(x.d);h+=`<tr><td>${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}</td><td>${x.t+1}</td><td>${x.ls!=null?x.ls+' <small class="muted">('+x.lr+')</small>':'–'}</td><td>${x.rs!=null?x.rs+' <small class="muted">('+x.rr+')</small>':'–'}</td><td><b>${x.tot!=null?x.tot:'–'}</b></td></tr>`});
  h+=`</table></div><p class="muted">${L('Số trong ngoặc là số câu đúng trên 100. Biểu đồ nằm ở trang Tiến độ.','Numbers in brackets are correct answers out of 100. The chart is on the Progress page.')}</p></div>`;
  const ph=(P.ph||[]).slice(-12).reverse();if(!short&&ph.length)h+=`<div class="card"><h3>${L('Luyện từng phần gần đây','Recent part practice')}</h3><div class="exTableW"><table class="exTable"><tr><th>${L('Ngày','Date')}</th><th>${L('Đề','Test')}</th><th>Part</th><th>${L('Đúng','Correct')}</th></tr>${ph.map(x=>{const d=new Date(x.d);return `<tr><td>${d.getDate()}/${d.getMonth()+1}</td><td>${x.t+1}</td><td>${x.p}</td><td>${x.r}/${x.n}</td></tr>`}).join('')}</table></div></div>`;
  return h}
window.TOEIC_MOCKS=()=>(P.att||[]).filter(x=>x.tot!=null).map(x=>({ex:'toeic',d:x.d,o:x.tot,c:true}));

/* ---------- render ---------- */
function render(){if(!root&&!mount())return;if(!P.on){root.innerHTML='';return}
  const tabs=[['ov',L('Tổng quan & mẹo','Overview & tips')],['part',L('Luyện từng phần','Part practice')],['mock',L('Thi thử','Mock test')],['hist',L('Kết quả','Results')]];
  const inMock=P.mock&&(P.mock.ph==='L'||P.mock.ph==='R');
  let h=`<div class="tabs exTabs">${tabs.map(t=>`<button data-act="tcTab" data-tab="${t[0]}" aria-pressed="${P.tab===t[0]}">${t[1]}${t[0]==='mock'&&inMock?' ●':''}</button>`).join('')}</div>`;
  const needT=P.tab==='part'||P.tab==='mock';
  const lockT=P.tab==='mock'&&inMock;
  if(needT)h+=`<div class="tabs exPick" style="margin-top:12px">${Array.from({length:NT},(_,i)=>`<button data-act="tcTest" data-i="${i}" aria-pressed="${(lockT?P.mock.t:P.t)===i}" ${lockT&&P.mock.t!==i?'disabled':''}>${L('Đề ','Test ')}${i+1}</button>`).join('')}</div>`;
  const tn=lockT?P.mock.t:P.t;
  if(needT&&!ensure(tn)){root.innerHTML=h+`<div class="card"><p>${loading[tn]===-1?L('Không tải được đề này. Hãy thử tải lại trang.','Could not load this test. Try reloading the page.'):L('Đang tải đề…','Loading test…')}</p></div>`;return}
  if(P.tab==='ov')h+=ovHTML();else if(P.tab==='part')h+=partHTML();else if(P.tab==='mock')h+=mockHTML();else h+=histHTML(false);
  root.innerHTML=h;try{const hd=document.querySelector('header');if(hd)root.style.setProperty('--tcTop',(hd.getBoundingClientRect().height+6)+'px')}catch(e){}
  if(P.tab==='mock'&&P.mock&&P.mock.ph==='R'){if(!rI)rI=setInterval(rTick,500);rTick()}
  if(P.tab==='mock'&&P.mock&&P.mock.ph==='L'&&running){const S=getSegs();const sg=S[Math.min(P.mock.seg,S.length-1)];setTimeout(()=>paintNow(sg),0);paintWait()}}

/* ---------- events ---------- */
document.addEventListener('click',e=>{if(!root||!root.contains(e.target))return;
  const ans=e.target.closest('button[data-k]');
  if(ans&&!ans.disabled){const n=+ans.dataset.n,v=+ans.dataset.v,k=ans.dataset.k;
    if(k==='pr'){const s=prState();if(s.done)return;s.a[n]=v}else if(P.mock&&(P.mock.ph==='L'||P.mock.ph==='R')){P.mock.a[n]=v}else return;
    save();ans.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b===ans));
    if(k==='mk'&&P.mock.ph==='R'){const el=root.querySelector('.tcBar .tcNow');if(el)el.textContent=L('Đã làm','Answered')+' '+Object.keys(P.mock.a).filter(x=>+x>100).length+'/100'}return}
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='tcTab'){if(P.tab==='part')stopAll();P.tab=b.dataset.tab;save();render();return}
  if(a==='tcTest'){stopAll();P.t=+b.dataset.i;save();render();return}
  if(a==='tcPart'){stopAll();P.part=+b.dataset.p;save();render();window.scrollTo(0,root.offsetTop-10);return}
  if(a==='tcPlay'){const N=test(P.t),p=+b.dataset.p,i=+b.dataset.i;playTok++;playLines(LIB.itemLines(p,N.p[p][i],i),+P.rate||1);return}
  if(a==='tcStop'){stopAll();return}
  if(a==='tcCheck'){const N=test(P.t),s=prState();stopAll();s.done=true;const c=countRight(N,P.part,s.a);P.ph=(P.ph||[]).concat([{d:Date.now(),t:P.t,p:P.part,r:c.r,n:c.t}]).slice(-60);
    toMist(N,s.a,[P.part],'');save();render();if(c.r/c.t>=.8)celebrate();try{if(c.r/c.t>=.5)B.awardOnce('toeic-'+P.t+'-'+P.part,5+Math.round(c.r/c.t*10),P.part<=4?'listen':'read')}catch(er){}window.scrollTo(0,root.offsetTop-10);return}
  if(a==='tcRedo'){P.pr[prKey()]={a:{},done:false};save();render();return}
  if(a==='tcStart'){const s=b.dataset.s;if(P.mock&&(P.mock.ph==='L'||P.mock.ph==='R')&&!confirm(L('Bỏ bài thi thử đang làm dở?','Discard the unfinished mock test?')))return;stopAll();running=false;mStart(s==='LR'?['L','R']:[s]);return}
  if(a==='tcGo'){mRun();return}
  if(a==='tcPause'){mPause();return}
  if(a==='tcQuit'){if(!confirm(L('Bỏ bài thi thử này? Các câu đã làm sẽ không được tính.','Quit this mock test? Your answers will not be scored.')))return;stopAll();running=false;P.mock=null;save();render();return}
  if(a==='tcSubmit'){const left=100-Object.keys(P.mock.a).filter(n=>+n>100).length;if(left>0&&!confirm(L(`Còn ${left} câu chưa làm. Vẫn nộp bài?`,`${left} questions are unanswered. Submit anyway?`)))return;mFinish();return}
  if(a==='tcJump'){const el=document.getElementById('tcP'+b.dataset.p);if(el)el.scrollIntoView({behavior:'smooth'});return}
  if(a==='tcNew'){P.mock=null;P.t=(P.t+1)%NT;save();render();return}
  if(a==='tcGoMock'){P.t=P.mock.t;save();render();return}
});
document.addEventListener('change',e=>{if(!root||!root.contains(e.target))return;if(e.target.matches('[data-act="tcRate"]')){P.rate=+e.target.value;save()}});
window.addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='exam'){mPause();if(P.tab==='part')stopAll()}});
document.addEventListener('visibilitychange',()=>{/* keep playing in the background like a real test: nothing to do */});
function boot(){if(mount())render()}
if(document.readyState!=='loading')boot();else document.addEventListener('DOMContentLoaded',boot);
document.addEventListener('bloom:ready',boot);
window.TOEIC_RENDER=render;
})();
