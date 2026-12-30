/* Bloom English: "Lên C2" (#c2). Long C2 readings and listenings (window.C2_LESSONS from c2-read-*.js and c2-listen-*.js),
   a C2 vocabulary bank (window.C2_THEMES, window.C2_VOCAB from c2-vocab.js) and practice papers in the format of
   Cambridge C2 Proficiency (exam key 'cpe' in the exam engine, exams.js).
   State: S.c2 = {done:{id:{sc,tot,d,last}}, ans:{id:[chosen option per question]}, quiz:{theme:{best,tot,d}}}; words saved go to S.words.
   Audio: recordings are keyed from exactly these calls (one B.speak call per action):
   reading aloud = every paragraph in order as {t, v:'airy'}; listening "Play all" = every paragraph in order as
   {t (without the "Name: " prefix), v:lesson.who[name]}; one paragraph = [{t,v}]; vocab word = [{t:w,v:'airy'}];
   vocab example = [{t:ex,v:'airy'}]. The speed is the second argument. */
(function(){
'use strict';
const B=window.BLOOM,root=document.getElementById('c2Root');if(!B||!root)return;
const {L,esc,toast,celebrate,shake}=B;
const LS=()=>window.C2_LESSONS||[],TH=()=>window.C2_THEMES||[],VO=()=>window.C2_VOCAB||[];
const $=s=>root.querySelector(s),on=()=>location.hash==='#c2';
const pad=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const wc=t=>(String(t).trim().match(/\S+/g)||[]).length;
const UKEY='bloom-c2-ui';
const U={tab:'ov',id:{read:null,listen:null},th:0,rate:1,tr:{},quiz:null,exv:{},open:{}};
try{const s=JSON.parse(localStorage.getItem(UKEY)||'null');if(s){U.tab=s.tab||U.tab;U.id=Object.assign(U.id,s.id||{});U.th=+s.th||0;U.rate=+s.rate||1}}catch(e){}
const saveU=()=>{try{localStorage.setItem(UKEY,JSON.stringify({tab:U.tab,id:U.id,th:U.th,rate:U.rate}))}catch(e){}};
const st=()=>{const S=B.getS();if(!S.c2||typeof S.c2!=='object')S.c2={};const c=S.c2;if(!c.done)c.done={};if(!c.ans)c.ans={};if(!c.quiz)c.quiz={};return S};
const lessons=k=>LS().filter(x=>x.kind===k);
const lesson=id=>LS().find(x=>x.id===id);
const paras=l=>String(l.p||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
/* listening paragraph: "Name: text" */
const parse=l=>paras(l).map(p=>{const m=/^([^:\n]{1,40}):\s+([\s\S]*)$/.exec(p);return m&&(!l.who||l.who[m[1]])?{who:m[1],t:m[2].trim()}:{who:'',t:p}});
const voiceOf=(l,who)=>(l.who&&l.who[who])||'airy';
const minsOf=l=>Math.max(1,Math.round(wc(l.p)/(l.kind==='listen'?140:170)));
const KIND={gist:['Ý chính','Gist'],detail:['Chi tiết','Detail'],inference:['Suy luận','Inference'],attitude:['Thái độ người viết','Attitude'],tone:['Giọng điệu','Tone'],vocab:['Từ trong ngữ cảnh','Word in context'],purpose:['Mục đích','Purpose'],opinion:['Ý kiến người nói','Opinion'],agree:['Điểm đồng ý','Agreement'],reference:['Quy chiếu','Reference']};
const kindTag=k=>`<span class="c1k c1k-${esc(k)}">${L(...(KIND[k]||[k,k]))}</span>`;
const kw=w=>String(w).replace(/\s*\([^)]*\)/g,'').replace(/\b(sb|sth|someone|something|one's)\b/g,'').replace(/\s+/g,' ').trim();
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const stem=t=>t.length>4&&/e$/i.test(t)?t.slice(0,-1):t.length>3&&/y$/i.test(t)?t.slice(0,-1):t;
const kwPat=w=>kw(w).split(' ').filter(Boolean).map(t=>reEsc(stem(t))+'[\\w’\']*').join('\\s+');
function markVocab(h,voc,used){(voc||[]).forEach(([w,vi],k)=>{if(used.has(k))return;const b=kw(w);if(!b||b.split(' ').length>4)return;
  let re;try{re=new RegExp('(^|[^\\w&;])('+kwPat(esc(b))+')','i')}catch(e){return}
  if(re.test(h)){h=h.replace(re,(m,a,x)=>`${a}<mark class="kv" title="${esc(vi)}">${x}</mark>`);used.add(k)}});return h}
function exampleFor(l,w){const b=kw(w);if(!b)return '';let re;try{re=new RegExp('(^|[^A-Za-z])'+kwPat(b),'i')}catch(e){return ''}
  const text=(l.kind==='listen'?parse(l).map(x=>x.t).join(' '):l.p).replace(/\s+/g,' ');const s=(text.match(/[^.!?]+[.!?]+["'”’]*/g)||[]).find(x=>re.test(x));return s?s.trim():''}
const known=(S,w)=>(S.words||[]).some(x=>x&&x.w&&String(x.w).toLowerCase()===String(w).toLowerCase());
function addWords(list){const S=st();S.words=S.words||[];let n=0;list.forEach(x=>{if(!x.w||known(S,x.w))return;S.words.push({w:x.w,m:x.m||'',e:x.e||'',x:x.x||''});n++});B.save();
  toast(n?L('Đã thêm '+n+' từ vào Ôn tập. Chúng sẽ hiện trong Ôn hôm nay theo lịch lặp lại.','Added '+n+' words to Review. They will come up in Today\'s review.'):L('Các từ này đã có trong Ôn tập','These words are already in Review'));return n}

/* ---------- sound ---------- */
const PL={on:false,what:'',tok:0};
function stop(){PL.tok++;PL.on=false;PL.what='';try{B.stopSpeak&&B.stopSpeak()}catch(e){}}
function play(lines,what){stop();const tok=++PL.tok;PL.on=true;PL.what=what;draw();
  Promise.resolve(B.speak(lines,U.rate)).catch(()=>{}).then(()=>{if(tok!==PL.tok)return;PL.on=false;PL.what='';if(on())draw()})}
const readLines=l=>paras(l).map(t=>({t,v:'airy'}));
const listenLines=l=>parse(l).map(x=>({t:x.t,v:voiceOf(l,x.who)}));
const speedSel=()=>`<label class="muted row c2rate">${L('Tốc độ','Speed')} <select data-c2="rate">${[['0.8','0.8×'],['0.9','0.9×'],['1','1×']].map(([v,t])=>`<option value="${v}" ${+v===U.rate?'selected':''}>${t}</option>`).join('')}</select></label>`;
const sayBtn=(kind,i,label)=>`<button class="c2say" data-c2say="${kind}" data-i="${i}" aria-label="${esc(label)}" title="${L('Nghe','Listen')}">🔊</button>`;

/* ---------- tabs ---------- */
const TABS=[['ov','Tổng quan','Overview'],['read','Bài đọc C2','C2 reading'],['listen','Bài nghe C2','C2 listening'],['vocab','Từ vựng C2','C2 vocabulary'],['exam','Đề C2 Proficiency','C2 Proficiency papers']];
function tabsHTML(){return `<div class="tabs c2tabs" role="group" aria-label="${L('Phần','Section')}">${TABS.map(([k,v,e])=>`<button data-c2tab="${k}" aria-pressed="${U.tab===k}">${L(v,e)}</button>`).join('')}</div>`}
function draw(){if(!root)return;const y=scrollY;root.innerHTML=`<h2 data-c2h>${L('Lên C2 · Đọc, nghe, từ vựng và đề C2 Proficiency','C2 track · Reading, listening, vocabulary and C2 Proficiency papers')}</h2>`+tabsHTML()+`<div id="c2Body"></div>`;
  const b=$('#c2Body');if(U.tab==='read'||U.tab==='listen')b.innerHTML=lessonsHTML(U.tab);else if(U.tab==='vocab')b.innerHTML=vocabHTML();else if(U.tab==='exam')b.innerHTML=examHTML();else b.innerHTML=ovHTML();
  scrollTo(0,y)}

/* ---------- overview ---------- */
function examStats(){let best=null,parts=0;try{const P=JSON.parse(localStorage.getItem('bloom-exam')||'null')||{};
  (P.mocks||[]).filter(m=>m.ex==='cpe'&&m.o!=null).forEach(m=>{if(best===null||m.o>best)best=m.o});
  parts=Object.keys(P.best||{}).filter(k=>/^cpe:/.test(k)).length}catch(e){}return {best,parts}}
function ovHTML(){const S=st(),c=S.c2,r=lessons('read'),l=lessons('listen'),dr=r.filter(x=>c.done[x.id]).length,dl=l.filter(x=>c.done[x.id]).length;
  const vs=VO(),saved=vs.filter(v=>known(S,v.w)).length,ex=examStats();
  const box=(n,t,go)=>`<button class="c2stat" data-c2tab="${go}"><b>${n}</b><span>${t}</span></button>`;
  return `<div class="card"><h3 style="margin-top:0">${L('C2 khác C1 ở đâu?','What does C2 add to C1?')}</h3>
  <p>${L('Ở C1 bạn hiểu và diễn đạt được ý phức tạp. C2 là mức gần như người bản ngữ có học: hiểu được hàm ý, giọng mỉa mai và những sắc thái rất nhỏ; đọc nhanh văn bản dài, trừu tượng; dùng đúng thành ngữ, cụm từ cố định và cách nói tinh tế; viết và nói chính xác, mạch lạc, đúng giọng văn cho từng hoàn cảnh.','At C1 you can understand and express complex ideas. C2 is close to an educated native speaker: you catch implication, irony and fine shades of meaning, read long abstract texts quickly, use idioms and fixed phrases precisely, and write and speak accurately in the right register for each situation.')}</p>
  <h3>${L('Cách học nhánh này','How to use this track')}</h3>
  <ol class="c2steps"><li>${L('Mỗi tuần làm 2 bài đọc và 2 bài nghe C2. Đọc câu hỏi trước, làm bài, rồi đọc lời giải để hiểu vì sao đáp án sai lại sai.','Each week, do 2 C2 readings and 2 listenings. Read the questions first, answer, then read the explanations, including why the wrong options are wrong.')}</li>
  <li>${L('Chạm vào từ bất kỳ trong bài để xem nghĩa và lưu vào Ôn tập. Bấm "Lưu từ khóa vào Ôn tập" để lưu cả danh sách từ của bài.','Tap any word in a text to see its meaning and save it. Use "Save key words to Review" to keep the whole list.')}</li>
  <li>${L('Học từ vựng C2 theo chủ đề, làm bài kiểm tra 10 câu cho đến khi đạt 9/10.','Learn C2 vocabulary by theme and take the 10-question quiz until you score 9/10.')}</li>
  <li>${L('Khoảng mỗi tháng làm một đề C2 Proficiency, lúc đầu từng phần, sau đó thi thử cả đề có tính giờ.','About once a month, do a C2 Proficiency paper: first part by part, then a full timed mock.')}</li></ol></div>
  <div class="c2stats">${box(dr+'/'+r.length,L('bài đọc đã làm','readings done'),'read')}${box(dl+'/'+l.length,L('bài nghe đã làm','listenings done'),'listen')}${box(saved+'/'+vs.length,L('từ C2 đã lưu','C2 words saved'),'vocab')}${box(ex.best!==null?Math.round(ex.best):ex.parts,ex.best!==null?L('điểm thi thử cao nhất','best mock score'):L('phần đề đã làm','paper parts done'),'exam')}</div>`}

/* ---------- readings and listenings ---------- */
function cardsHTML(kind){const S=st(),list=lessons(kind),done=list.filter(x=>S.c2.done[x.id]).length;
  if(!list.length)return `<div class="card"><p class="muted">${L('Bài học đang được chuẩn bị.','Lessons are on their way.')}</p></div>`;
  return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${kind==='read'?L('Bài đọc C2','C2 readings'):L('Bài nghe C2','C2 listenings')}</h3><span class="badge">${done}/${list.length} ${L('bài đã làm','done')}</span></div>
  <p class="muted" style="margin-top:6px">${kind==='read'?L('Mỗi bài khoảng 1 000 từ, viết riêng cho trang này: bình luận, tiểu luận, phê bình, hồi ký. 8 câu hỏi về ý chính, chi tiết, suy luận, thái độ người viết, mục đích và nghĩa trong ngữ cảnh.','Each text is about 1,000 words, written for this site: comment, essay, review, memoir. 8 questions on gist, detail, inference, the writer\'s attitude, purpose and meaning in context.'):L('Mỗi bài khoảng 7 phút: phỏng vấn, thảo luận, bài giảng, phóng sự, tranh luận, đọc bằng giọng thu sẵn. Đọc câu hỏi, nghe, trả lời, rồi mới mở lời thoại.','Each recording is about 7 minutes: interviews, panels, lectures, documentaries, debates, with recorded voices. Read the questions, listen, answer, then open the transcript.')}</p>
  <div class="rgrid">${list.map(x=>{const d=S.c2.done[x.id];return `<button data-c2open="${esc(x.id)}" class="${U.id[kind]===x.id?'cur':''}"><span class="rtop"><span>${esc(L(...(x.topic||['',''])))}</span><span>${esc(x.fmt?L(...x.fmt):x.genre?L(...x.genre):'')}</span></span><b>${esc(x.t)}</b><small>${esc(x.tv||'')}</small><span class="muted c2meta">${Math.round(wc(x.p)/10)*10} ${L('từ','words')} · ${L('khoảng','about')} ${minsOf(x)} ${L('phút','min')}</span>${d?`<span class="rdone">✓ ${d.sc}/${d.tot}</span>`:''}</button>`}).join('')}</div></div>`}
function lessonsHTML(kind){const list=lessons(kind);let l=lesson(U.id[kind]);if(!l||l.kind!==kind)l=null;
  let h=cardsHTML(kind);if(!l)return h;
  const S=st(),ans=S.c2.ans[l.id]||[],q=l.q||[],all=q.length&&q.every((_,i)=>ans[i]!==undefined),score=q.filter((x,i)=>ans[i]===x.a).length,listen=kind==='listen';
  const used=new Set(),ps=listen?parse(l):paras(l).map(t=>({who:'',t}));
  const textHTML=ps.map((p,i)=>`<p>${listen?sayBtn('para',i,L('Nghe đoạn ','Play paragraph ')+(i+1))+' ':''}${p.who?`<b class="c1who">${esc(p.who)}:</b> `:''}${markVocab(esc(p.t),l.v,used)}</p>`).join('');
  const playing=PL.on&&PL.what===l.id;
  const player=`<div class="c2play"><div class="row" style="gap:8px;flex-wrap:wrap">${playing?`<button data-c2="stop">⏹ ${L('Dừng','Stop')}</button>`:`<button data-c2="playall">▶ ${listen?L('Nghe cả bài','Play all'):L('Nghe đọc cả bài','Read aloud')}</button>`}${speedSel()}</div>
   ${listen?`<p class="muted c2small">${L('Nghe lại từng đoạn:','Replay one paragraph:')}</p><div class="c2paras">${ps.map((p,i)=>`<button class="soft" data-c2say="para" data-i="${i}">${i+1}${p.who?' · '+esc(p.who):''}</button>`).join('')}</div>`:''}</div>`;
  const shown=!listen||all||U.tr[l.id];
  const text=shown?`<div class="article c1art tapText">${textHTML}</div>${listen&&!all?`<button class="ghost" data-c2="hidetr">${L('Ẩn lời thoại','Hide transcript')}</button>`:''}`:`<div class="c2lock"><p class="muted">${L('Lời thoại đang ẩn. Hãy nghe và trả lời trước, lời thoại sẽ tự mở khi bạn trả lời xong.','The transcript is hidden. Listen and answer first; it opens when you finish.')}</p><button class="soft" data-c2="showtr">${L('Hiện lời','Show transcript')}</button></div>`;
  const qs=q.map((x,i)=>{const a=ans[i];return `<div class="q c2q" data-qi="${i}"><p>${i+1}. ${kindTag(x.k)} ${esc(x.q)}</p><div class="opts">${x.o.map((o,oi)=>{const cls=a===undefined?'':oi===x.a?'right':oi===a?'wrong':'';return `<button data-c2ans="${oi}" class="${cls}" ${a!==undefined?'disabled':''}><b>${'ABCD'[oi]}</b> ${esc(o)}</button>`}).join('')}</div>${a!==undefined?`<p class="muted c1ex">${a===x.a?'✓ ':'✗ '}${esc(x.ex)}</p>`:''}</div>`}).join('');
  const vocab=`<div class="card" style="margin-top:18px"><h3 style="font-size:21px;margin-top:0">${L('Từ khóa của bài','Key vocabulary')}</h3><div class="c2vlist">${(l.v||[]).map(([w,vi,en],i)=>`<div class="c2vrow">${sayBtn('lw',i,w)}<span><b>${esc(w)}</b> · ${esc(vi)}<span class="muted">${esc(en)}</span></span></div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="soft" data-c2="addv">${L('Lưu từ khóa vào Ôn tập','Save key words to Review')}</button></div></div>`;
  h+=`<div class="grid2 c2lesson" id="c2Lesson"><div class="card"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="badge">${esc(L(...(l.topic||['',''])))}${l.fmt?' · '+esc(L(...l.fmt)):l.genre?' · '+esc(L(...l.genre)):''}</span><span class="muted">${wc(l.p)} ${L('từ','words')} · ${L('khoảng','about')} ${minsOf(l)} ${listen?L('phút nghe','min listening'):L('phút đọc','min read')}</span></div>
   <h3 style="margin-top:12px">${esc(l.t)}</h3><p class="muted" style="margin-top:-4px">${esc(l.tv||'')}</p>${player}${text}</div>
   <div><div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:21px;margin:0">${L('Câu hỏi','Questions')}</h3>${all?`<span class="badge">${score}/${q.length}</span>`:''}</div>
   <p class="muted" style="margin-top:6px">${listen?L('Đọc câu hỏi trước khi nghe. Chọn một đáp án; lời giải hiện ngay.','Read the questions before you listen. Choose an answer and the explanation appears.'):L('Chọn một đáp án; lời giải hiện ngay sau khi chọn.','Choose an answer; the explanation appears straight away.')}</p>${qs}
   ${all?`<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="ghost" data-c2="redo">${L('Làm lại bài này','Try this lesson again')}</button>${nextBtnHTML(kind,l.id)}</div>`:''}</div>${vocab}</div></div>`;
  return h}
function nextBtnHTML(kind,id){const list=lessons(kind),S=st(),i=list.findIndex(x=>x.id===id);const nx=list.slice(i+1).concat(list.slice(0,i)).find(x=>!S.c2.done[x.id]);return nx?`<button data-c2open="${esc(nx.id)}">${L('Bài tiếp theo','Next lesson')} →</button>`:''}
function answer(btn){const kind=U.tab,l=lesson(U.id[kind]);if(!l)return;const qi=+btn.closest('[data-qi]').dataset.qi,oi=+btn.dataset.c2ans,S=st();
  const ans=S.c2.ans[l.id]=S.c2.ans[l.id]||[];if(ans[qi]!==undefined)return;ans[qi]=oi;const q=l.q[qi],ok=oi===q.a;
  if(!ok&&window.BLOOM_MIST)try{window.BLOOM_MIST.add({cat:kind==='listen'?'listen':'read',src:(kind==='listen'?L('Nghe C2','C2 listening'):L('Đọc C2','C2 reading'))+' · '+l.t,t:'mc',q:q.q,o:q.o,a:q.a,e:q.ex,y:q.o[oi]})}catch(e){}
  const all=l.q.every((_,i)=>ans[i]!==undefined);let sc=0;
  if(all){sc=l.q.filter((x,i)=>ans[i]===x.a).length;const prev=S.c2.done[l.id];S.c2.done[l.id]={sc:Math.max(sc,prev?prev.sc:0),tot:l.q.length,d:today(),last:sc}}
  B.save();draw();const nb=root.querySelector(`[data-qi="${qi}"] button[data-c2ans="${oi}"]`);if(nb)ok?celebrate(nb):shake(nb);
  if(all){try{B.awardOnce('c2'+l.id,12+sc*2,kind==='listen'?'listen':'read')}catch(e){}toast(L('Bạn đúng ','You got ')+sc+'/'+l.q.length+(kind==='listen'?L('. Lời thoại đã mở.','. The transcript is open.'):''))}}

/* ---------- vocabulary ---------- */
function themeItems(th){return VO().filter(v=>+v.th===+th)}
function gapOf(v){const ex=String(v.ex||''),b=kw(v.w);if(!b)return null;let re;try{re=new RegExp('(^|[^A-Za-z])('+kwPat(b)+')(?![A-Za-z])','i')}catch(e){return null}
  const m=re.exec(ex);if(!m)return null;const i=m.index+m[1].length;return {before:ex.slice(0,i),word:m[2],after:ex.slice(i+m[2].length)}}
function newQuiz(th){const it=B.shuffle?B.shuffle(themeItems(th).slice()):themeItems(th).slice().sort(()=>Math.random()-.5);const pool=themeItems(th);
  const pick3=(v,f)=>{const others=(B.shuffle?B.shuffle(pool.filter(x=>x!==v)):pool.filter(x=>x!==v).sort(()=>Math.random()-.5)).slice(0,3);const o=[v,...others];return (B.shuffle?B.shuffle(o):o.sort(()=>Math.random()-.5)).map(f)};
  const qs=it.slice(0,10).map((v,i)=>{const g=i%2?gapOf(v):null;
    if(g){const o=pick3(v,x=>x.w);return {t:'gap',v,g,o,a:o.indexOf(v.w)}}
    const o=pick3(v,x=>x.vi);return {t:'mean',v,o,a:o.indexOf(v.vi)}});
  U.quiz={th,qs,i:0,ans:[]}}
function quizHTML(){const Q=U.quiz,th=TH()[Q.th]||['',''];
  if(Q.i>=Q.qs.length){const sc=Q.ans.filter((a,i)=>a===Q.qs[i].a).length;return `<div class="card c2quiz"><h3 style="margin-top:0">${L('Kết quả','Result')}: ${sc}/${Q.qs.length}</h3><p class="muted">${esc(L(...th))}</p>
    <div class="c2vlist">${Q.qs.map((q,i)=>`<div class="c2vrow"><span>${Q.ans[i]===q.a?'✓':'✗'}</span><span><b>${esc(q.v.w)}</b> · ${esc(q.v.vi)}</span></div>`).join('')}</div>
    <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button data-c2="quiz">${L('Làm lại','Try again')}</button><button class="ghost" data-c2="quizend">${L('Về danh sách từ','Back to the word list')}</button></div></div>`}
  const q=Q.qs[Q.i],a=Q.ans[Q.i],done=a!==undefined;
  const stem=q.t==='gap'?`<p class="c2qtext">${esc(q.g.before)}<span class="c2gap">${done?esc(q.g.word):'______'}</span>${esc(q.g.after)}</p><p class="muted">${L('Chọn từ hợp với chỗ trống.','Choose the word that fits the gap.')}</p>`:`<p class="c2qtext"><b>${esc(q.v.w)}</b> <span class="muted">(${esc(q.v.pos||'')})</span></p><p class="muted">${L('Nghĩa đúng là gì?','What does it mean?')}</p>`;
  return `<div class="card c2quiz"><div class="row" style="justify-content:space-between"><span class="badge">${esc(L(...th))}</span><span class="muted">${L('Câu','Question')} ${Q.i+1}/${Q.qs.length}</span></div>${stem}
   <div class="opts">${q.o.map((o,oi)=>{const cls=!done?'':oi===q.a?'right':oi===a?'wrong':'';return `<button data-c2q="${oi}" class="${cls}" ${done?'disabled':''}>${esc(o)}</button>`}).join('')}</div>
   ${done?`<p class="muted c1ex">${a===q.a?'✓ ':'✗ '}<b>${esc(q.v.w)}</b>: ${esc(q.v.vi)} · ${esc(q.v.en||'')}</p><div class="row" style="margin-top:10px"><button data-c2="qnext">${Q.i+1<Q.qs.length?L('Câu tiếp','Next'):L('Xem kết quả','See the result')} →</button></div>`:''}
   <div class="row" style="margin-top:10px"><button class="ghost" data-c2="quizend">${L('Dừng bài kiểm tra','Stop the quiz')}</button></div></div>`}
function quizAnswer(oi){const Q=U.quiz;if(!Q||Q.ans[Q.i]!==undefined)return;Q.ans[Q.i]=oi;const q=Q.qs[Q.i],ok=oi===q.a;
  if(Q.i+1>=Q.qs.length){const sc=Q.ans.filter((a,i)=>a===Q.qs[i].a).length,S=st(),p=S.c2.quiz[Q.th];S.c2.quiz[Q.th]={best:Math.max(sc,p?p.best:0),tot:Q.qs.length,d:today()};B.save();if(sc>=9)try{B.awardOnce('c2quiz'+Q.th,15,'vocab')}catch(e){}}
  draw();const nb=root.querySelector(`button[data-c2q="${oi}"]`);if(nb)ok?celebrate(nb):shake(nb)}
function vocabHTML(){const th=TH(),vs=VO();if(!vs.length)return `<div class="card"><p class="muted">${L('Kho từ C2 đang được chuẩn bị.','The C2 word bank is on its way.')}</p></div>`;
  if(U.th>=th.length)U.th=0;const S=st(),items=themeItems(U.th),saved=items.filter(v=>known(S,v.w)).length,best=S.c2.quiz[U.th];
  const chips=`<div class="tabs c2themes" role="group" aria-label="${L('Chủ đề','Theme')}">${th.map((t,i)=>{const q=S.c2.quiz[i];return `<button data-c2th="${i}" aria-pressed="${U.th===i}">${esc(L(...t))}${q?` · ${q.best}/${q.tot}`:''}</button>`}).join('')}</div>`;
  if(U.quiz&&U.quiz.th===U.th)return chips+quizHTML();
  return chips+`<div class="card"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h3 style="margin:0">${esc(L(...(th[U.th]||['',''])))}</h3><span class="badge">${saved}/${items.length} ${L('từ đã lưu','saved')}${best?' · '+L('kiểm tra','quiz')+' '+best.best+'/'+best.tot:''}</span></div>
   <p class="muted" style="margin-top:6px">${L('Bấm vào câu ví dụ để xem bản dịch. Lưu cả chủ đề vào Ôn tập để từ quay lại theo lịch lặp lại ngắt quãng.','Tap an example to see its translation. Save the theme to Review so the words come back on a spaced schedule.')}</p>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0"><button data-c2="quiz">${L('Kiểm tra 10 câu','10-question quiz')}</button><button class="soft" data-c2="addth">${L('Thêm chủ đề này vào Ôn tập','Add this theme to Review')}</button></div>
   <div class="c2words">${items.map(v=>{const i=VO().indexOf(v),open=U.exv[i];return `<div class="c2word"><div class="c2wtop">${sayBtn('w',i,v.w)}<b>${esc(v.w)}</b><span class="c2pos">${esc(v.pos||'')}</span>${known(S,v.w)?'<span class="c2saved" title="'+L('Đã lưu','Saved')+'">✓</span>':''}</div>
     <p class="c2vi">${esc(v.vi)}<span class="muted"> · ${esc(v.en||'')}</span></p>
     <div class="c2ex">${sayBtn('ex',i,L('Nghe câu ví dụ','Hear the example'))}<button class="c2exbtn" data-c2exv="${i}" aria-expanded="${!!open}">${esc(v.ex||'')}</button></div>${open?`<p class="muted c2exv">${esc(v.exv||'')}</p>`:''}</div>`}).join('')}</div></div>`}

/* ---------- C2 Proficiency papers ---------- */
function examHTML(){const D=(window.EXAM_DATA||{}).cpe,av=((window.EXAM_AVAIL||{}).cpe||[]).slice().sort((a,b)=>a-b);
  let P={};try{P=JSON.parse(localStorage.getItem('bloom-exam')||'null')||{}}catch(e){}const best=P.best||{};
  const fmt=`<div class="card"><h3 style="margin-top:0">${L('Định dạng đề C2 Proficiency','The C2 Proficiency format')}</h3>
   <p class="muted">${L('Nội dung soạn mới cho trang này, chỉ mô phỏng định dạng đề thật. Điểm quy đổi theo thang Cambridge English Scale: từ 200 đạt C2 (220 trở lên là Grade A).','Written for this site; only the format follows the real exam. Scores are converted to the Cambridge English Scale: 200 or more is C2 (220+ is Grade A).')}</p>
   <ul class="c2fmt"><li><b>${L('Đọc & Use of English','Reading & Use of English')}</b> · 90 ${L('phút','min')} · ${L('7 phần, 53 câu: điền từ trắc nghiệm, điền từ tự do, biến đổi từ, viết lại câu với từ khóa (3–8 từ), trắc nghiệm bài dài, điền đoạn bị bỏ, nối thông tin.','7 parts, 53 questions: MC cloze, open cloze, word formation, key word transformations (3–8 words), long-text MC, gapped text, multiple matching.')}</li>
   <li><b>${L('Viết','Writing')}</b> · 90 ${L('phút','min')} · ${L('Phần 1 bắt buộc: bài luận tóm tắt và đánh giá hai văn bản (240–280 từ). Phần 2 chọn 1: bài báo, thư, báo cáo hoặc bài đánh giá (280–320 từ).','Part 1: essay summarising and evaluating two texts (240–280 words). Part 2: one of article, letter, report or review (280–320 words).')}</li>
   <li><b>${L('Nghe','Listening')}</b> · ${L('khoảng 40 phút','about 40 min')} · ${L('4 phần, 30 câu, mỗi bài nghe 2 lần.','4 parts, 30 questions, each heard twice.')}</li>
   <li><b>${L('Nói','Speaking')}</b> · 16 ${L('phút','min')} · ${L('phỏng vấn, thảo luận cặp với tranh, nói một mình 2 phút và thảo luận mở rộng.','interview, collaborative task with pictures, 2-minute long turn and discussion.')}</li></ul></div>`;
  if(!D||!av.length||!window.EXAM_OPEN)return fmt+`<div class="card"><p class="muted">${L('Các đề C2 Proficiency đang được chuẩn bị.','The C2 Proficiency papers are on their way.')}</p></div>`;
  const PARTS=[['uoe','Use of English','Use of English'],['read','Đọc','Reading'],['listen','Nghe','Listening'],['write','Viết','Writing'],['speak','Nói','Speaking']];
  const mocks=(P.mocks||[]).filter(m=>m.ex==='cpe');
  return fmt+`<div class="c2tests">${av.map(n=>{const done=Object.keys(best).filter(k=>k.indexOf('cpe:'+(n-1)+':')===0).length,mk=mocks.filter(m=>m.t===n-1&&m.o!=null).map(m=>m.o),mb=mk.length?Math.round(Math.max(...mk)):null;
    return `<div class="card c2test"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Đề','Test')} ${n}</h3><span class="badge">${mb!==null?L('Thi thử','Mock')+' '+mb:done?done+' '+L('phần đã làm','parts done'):L('Chưa làm','Not started')}</span></div>
     <div class="c2tparts">${PARTS.map(([k,v,e])=>`<button class="soft" data-c2exam="${n}" data-part="${k}">${L(v,e)}</button>`).join('')}</div>
     <button data-c2exam="${n}" data-part="mock">⏱ ${L('Thi thử cả đề có tính giờ','Full timed mock')}</button></div>`}).join('')}</div>`}

/* ---------- events ---------- */
root.addEventListener('click',e=>{const t=e.target.closest('button,select');if(!t||!root.contains(t))return;const d=t.dataset;
  if(d.c2tab){if(U.tab!==d.c2tab)stop();U.tab=d.c2tab;U.quiz=null;saveU();draw();scrollTo(0,root.offsetTop-70);return}
  if(d.c2open){stop();U.id[U.tab]=d.c2open;saveU();draw();const el=$('#c2Lesson');if(el)el.scrollIntoView({block:'start'});return}
  if(d.c2ans!==undefined){answer(t);return}
  if(d.c2th!==undefined){U.th=+d.c2th;U.quiz=null;saveU();draw();return}
  if(d.c2q!==undefined){quizAnswer(+d.c2q);return}
  if(d.c2exv!==undefined){U.exv[d.c2exv]=!U.exv[d.c2exv];draw();return}
  if(d.c2exam){stop();const n=+d.c2exam,p=d.part;try{window.EXAM_OPEN('cpe',n,p,0)}catch(er){location.hash='#exam'}return}
  if(d.c2say){const l=lesson(U.id[U.tab]),i=+d.i;
    if(d.c2say==='para'&&l){const p=parse(l)[i];if(p)play([{t:p.t,v:voiceOf(l,p.who)}],l.id+':p')}
    else if(d.c2say==='lw'&&l){const w=(l.v||[])[i];if(w)play([{t:kw(w[0]),v:'airy'}],'w')}
    else if(d.c2say==='w'){const v=VO()[i];if(v)play([{t:v.w,v:'airy'}],'w')}
    else if(d.c2say==='ex'){const v=VO()[i];if(v)play([{t:v.ex,v:'airy'}],'w')}
    return}
  const a=d.c2;if(!a)return;const l=lesson(U.id[U.tab]);
  if(a==='playall'&&l){play(l.kind==='listen'?listenLines(l):readLines(l),l.id);return}
  if(a==='stop'){stop();draw();return}
  if(a==='showtr'&&l){U.tr[l.id]=1;draw();return}
  if(a==='hidetr'&&l){delete U.tr[l.id];draw();return}
  if(a==='redo'&&l){const S=st();delete S.c2.ans[l.id];B.save();delete U.tr[l.id];draw();const el=$('#c2Lesson');if(el)el.scrollIntoView({block:'start'});return}
  if(a==='addv'&&l){addWords((l.v||[]).map(([w,vi,en])=>({w:kw(w)||w,m:vi,e:en,x:exampleFor(l,w)})));return}
  if(a==='addth'){addWords(themeItems(U.th).map(v=>({w:v.w,m:v.vi,e:v.en,x:v.ex})));draw();return}
  if(a==='quiz'){if(themeItems(U.th).length<4)return;newQuiz(U.th);draw();return}
  if(a==='qnext'&&U.quiz){U.quiz.i++;draw();return}
  if(a==='quizend'){U.quiz=null;draw();return}});
root.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.c2==='rate'){U.rate=+t.value||1;saveU()}});
/* Jump from search: C2_JUMP('c2read:c2r3'), 'c2listen:c2l2', 'c2vocab', 'c2exam'. */
window.C2_JUMP=id=>{const m=/^c2(read|listen|vocab|exam|ov)(?::(.+))?$/.exec(id||'');if(!m)return false;U.tab=m[1];if(m[2]&&(m[1]==='read'||m[1]==='listen'))U.id[m[1]]=m[2];saveU();
  if(location.hash!=='#c2')location.hash='#c2';else draw();setTimeout(()=>{const el=$('#c2Lesson');if(el)el.scrollIntoView({block:'start'})},60);return true};
document.addEventListener('bloom:view',e=>{if(e.detail==='c2')draw();else if(root.innerHTML){stop();root.innerHTML=''}});
const lb=document.querySelector('.lang');if(lb)lb.addEventListener('click',()=>setTimeout(()=>{if(on())draw()},0));
if(on())draw();
})();
