/* Bloom English: "Lên C1" view. Long C1 reading and listening lessons, and the monthly level test.
   Uses window.BLOOM (index.html), window.C1_LESSONS (c1-read.js, c1-listen.js) and window.LEVEL_TEST (level-test.js). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,spk,toast,celebrate,shake}=B;
const LS=window.C1_LESSONS||[],LT=window.LEVEL_TEST||[];
const root=document.getElementById('c1Root');if(!root)return;
const $=s=>root.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const monthKey=d=>(d=d||new Date(),d.getFullYear()+'-'+pad(d.getMonth()+1));
const monthName=k=>{const [y,m]=k.split('-');return L('Tháng '+(+m)+'/'+y,new Date(+y,+m-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'}))};
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
const fmtDay=s=>{const [y,m,d]=s.split('-');return (+d)+'/'+(+m)};
const wc=t=>(String(t).trim().match(/\S+/g)||[]).length;
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
function perm(key,n){let h=hash(key);const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=(Math.imul(h,1103515245)+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const st=()=>{const S=B.getS();if(!S.c1||typeof S.c1!=='object')S.c1={done:{},ans:{}};if(!S.c1.done)S.c1.done={};if(!S.c1.ans)S.c1.ans={};if(!S.lvl||typeof S.lvl!=='object')S.lvl={};return S};
const KIND={gist:['Ý chính','Gist'],detail:['Chi tiết','Detail'],inference:['Suy luận','Inference'],tone:['Thái độ, giọng điệu','Tone and attitude'],vocab:['Từ trong ngữ cảnh','Word in context']};
const kindTag=k=>`<span class="c1k c1k-${k}">${L(...(KIND[k]||KIND.detail))}</span>`;

/* ---------- Read aloud (browser voice, sentence by sentence) ---------- */
const TT={on:false,tok:0,chunks:[],i:0,rate:1,onTick:null,onEnd:null,cur:null};
const hasSS=()=>'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
function enVoices(){if(!hasSS())return [];const vs=speechSynthesis.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang));const rank=v=>(/en[-_]GB/i.test(v.lang)?0:/en[-_]US/i.test(v.lang)?1:2)+(v.localService?0:.5);return vs.sort((a,b)=>rank(a)-rank(b))}
if(hasSS()){try{speechSynthesis.getVoices();speechSynthesis.addEventListener('voiceschanged',()=>{})}catch(e){}}
window.C1_CHUNKIFY=p=>chunkify(parseScript(p));
function parseScript(p){return p.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^([A-Z][A-Za-z .']{0,20}):\s+([\s\S]*)$/);return m?{who:m[1],t:m[2]}:{who:'',t:x}})}
function chunkify(paras){const out=[],who=[];paras.forEach((pa,pi)=>{if(pa.who&&!who.includes(pa.who))who.push(pa.who);const clean=pa.t.replace(/\([^)]*\)\s*/g,'').trim();const sents=clean.match(/[^.!?]+[.!?]+["'”’)]*\s*|[^.!?]+$/g)||[clean];let buf='';sents.forEach(s=>{if((buf+s).length>230&&buf){out.push({p:pi,t:buf.trim(),who:pa.who});buf=''}buf+=s});if(buf.trim())out.push({p:pi,t:buf.trim(),who:pa.who})});return {chunks:out,who}}
function ttStop(){TT.on=false;TT.tok++;try{if(hasSS()&&!window.BLOOM_TTS)speechSynthesis.cancel()}catch(e){}try{B.stopSpeak&&B.stopSpeak()}catch(e){}if(TT.onTick)TT.onTick()}
function ttPlay(paras,from,opt){ttStop();const {chunks,who}=chunkify(paras);TT.chunks=chunks;TT.who=who;TT.i=Math.max(0,from||0);TT.rate=opt&&opt.rate||1;TT.onTick=opt&&opt.onTick||null;TT.onEnd=opt&&opt.onEnd||null;TT.on=true;const tok=++TT.tok;
  if(window.BLOOM_TTS){const from0=TT.i;BLOOM_TTS.play(TT.chunks.slice(from0).map(c=>({t:c.t,who:c.who?Math.max(0,TT.who.indexOf(c.who)):0})),{rate:TT.rate,onItem:k=>{if(tok!==TT.tok)return;TT.i=from0+k;if(TT.onTick)TT.onTick()}}).then(r=>{if(tok!==TT.tok)return;TT.on=false;if(r==='end')TT.i=TT.chunks.length;if(TT.onTick)TT.onTick();if(r==='end'&&TT.onEnd)TT.onEnd()});if(TT.onTick)TT.onTick();return}
  if(!hasSS()){B.speak(chunks.slice(TT.i).map(c=>({t:c.t,v:'airy'})),TT.rate).then(()=>{if(tok!==TT.tok)return;TT.on=false;if(TT.onTick)TT.onTick();if(TT.onEnd)TT.onEnd()});if(TT.onTick)TT.onTick();return}
  const vs=enVoices();
  const next=()=>{if(tok!==TT.tok)return;if(TT.i>=TT.chunks.length){TT.on=false;if(TT.onTick)TT.onTick();if(TT.onEnd)TT.onEnd();return}
    const c=TT.chunks[TT.i],u=new SpeechSynthesisUtterance(c.t),wi=c.who?TT.who.indexOf(c.who):0;u.lang='en-GB';u.rate=TT.rate;
    if(vs.length){const v=vs[wi%vs.length];u.voice=v;u.lang=v.lang}
    if(vs.length<2&&wi%2===1)u.pitch=.8;
    TT.cur=u;let done=false;const fin=()=>{if(done)return;done=true;if(tok!==TT.tok)return;TT.i++;next()};u.onend=fin;u.onerror=e=>{if(e&&(e.error==='interrupted'||e.error==='canceled'))return;fin()};
    try{speechSynthesis.speak(u)}catch(e){fin()}if(TT.onTick)TT.onTick()};
  let busy=false;try{busy=speechSynthesis.speaking||speechSynthesis.pending}catch(e){}if(busy){try{speechSynthesis.cancel()}catch(e){}setTimeout(next,80)}else next()}
addEventListener('hashchange',()=>{if(location.hash!=='#c1'&&TT.on)ttStop()});

/* ---------- UI state ---------- */
const P={tab:'read',id:{read:LS.find(x=>x.kind==='read')?.id,listen:LS.find(x=>x.kind==='listen')?.id},showAll:{}};
try{const v=JSON.parse(localStorage.getItem('bloom-c1ui')||'{}');if(v.tab)P.tab=v.tab;if(v.id)Object.assign(P.id,v.id)}catch(e){}
const saveP=()=>{try{localStorage.setItem('bloom-c1ui',JSON.stringify({tab:P.tab,id:P.id}))}catch(e){}};
const lesson=id=>LS.find(x=>x.id===id);
const kw=w=>w.replace(/\s*\([^)]*\)/g,'').replace(/\bsb\b|\bsth\b/g,'').replace(/\s+/g,' ').trim();
const stem=t=>t.length>4&&/e$/i.test(t)?t.slice(0,-1):t.length>3&&/y$/i.test(t)?t.slice(0,-1):t;
const kwPat=(w,escd)=>(escd?esc(kw(w)):kw(w)).split(' ').map(t=>stem(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\w*').join('\\s+');
function markVocab(htmlText,voc,used){let h=htmlText;voc.forEach(([w,vi,en],k)=>{if(used.has(k))return;const base=esc(kw(w));if(!base||base.split(' ').length>4)return;const re=new RegExp('(^|[^\\w&;])('+kwPat(w,true)+')','i');if(re.test(h)){h=h.replace(re,(m,a,b)=>`${a}<mark class="kv" title="${esc(vi)}">${b}</mark>`);used.add(k)}});return h}
function exampleFor(l,w){const base=kw(w);if(!base)return '';const re=new RegExp('(^|[^A-Za-z])'+kwPat(w),'i');const sents=l.p.replace(/^[A-Z][A-Za-z .']{0,20}:\s+/gm,'').replace(/\([^)]*\)\s*/g,'').match(/[^.!?]+[.!?]+/g)||[];const s=sents.find(x=>re.test(x));return s?s.trim():''}

function tabsHTML(){return `<div class="tabs" role="group" aria-label="${L('Phần','Section')}">${[['path','Lộ trình 48 tuần','48-week path'],['read','Đọc dài','Long reading'],['listen','Nghe dài','Long listening'],['voice','Nghe giọng thật','Real voices'],['ws','Viết, Nói C1','C1 Writing, Speaking'],['col','Cụm từ, diễn đạt','Collocations, paraphrase'],['game','Trò chơi từ C1','C1 word games'],['test','Kiểm tra tháng','Monthly test']].filter(([k])=>!EXTK.includes(k)||EXT()[k]).map(([k,v,e])=>`<button data-tab="${k}" aria-pressed="${P.tab===k}">${L(v,e)}${k==='test'&&testDue()?' <span class="c1dot" aria-hidden="true"></span>':''}</button>`).join('')}</div>`}
const EXT=()=>window.C1_EXT||{};
const EXTK=['ws','game','col','voice','path'];
function render(){if(EXTK.includes(P.tab)&&!EXT()[P.tab])P.tab='read';root.innerHTML=tabsHTML()+`<div id="c1Body"></div>`;const b=$('#c1Body');if(P.tab==='test')return renderTest(b);if(EXTK.includes(P.tab))return EXT()[P.tab].render(b,{aiStatus,today});renderLessons(b,P.tab)}
function leaveExt(){EXTK.forEach(k=>{try{const x=EXT()[k];if(x&&x.leave)x.leave()}catch(e){}})}

/* ---------- Lessons ---------- */
function libHTML(kind){const S=st(),list=LS.filter(x=>x.kind===kind&&!x.wk);const done=list.filter(x=>S.c1.done[x.id]).length;
  return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${kind==='read'?L('Bài đọc dài C1','Long C1 reading'):L('Bài nghe dài C1','Long C1 listening')}</h3><span class="badge">${done}/${list.length} ${L('bài đã làm','done')}</span></div>
  <p class="muted" style="margin-top:6px">${kind==='read'?L('Mỗi bài 500 đến 600 từ, viết riêng cho trang này, kèm 7 câu hỏi: ý chính, chi tiết, suy luận, thái độ của người viết và nghĩa của từ trong ngữ cảnh. Từ khóa được tô màu; chạm vào để xem nghĩa.','Each text is 500 to 600 words, written for this site, with 7 questions on gist, detail, inference, the writer\'s attitude and words in context. Key words are highlighted; tap one to see its meaning.'):L('Mỗi bài khoảng 4 đến 5 phút: phỏng vấn, bài giảng, podcast, phóng sự. Đọc câu hỏi trước, nghe, trả lời, rồi mới mở lời thoại. Bài nghe phát bằng file âm thanh thu sẵn, máy nào cũng nghe như nhau.','Each recording is about 4 to 5 minutes: interviews, lectures, podcasts and features. Read the questions, listen, answer, and only then open the transcript. The audio is pre-recorded, so it sounds the same on every device.')}</p>
  <div class="rgrid">${list.map(x=>{const d=S.c1.done[x.id];return `<button data-open="${x.id}" class="${P.id[kind]===x.id?'cur':''}"><span class="rtop"><span>${L(...x.topic)}</span><span>${x.fmt?L(...x.fmt):Math.round(x.p.split(/\s+/).length/10)*10+L(' từ',' words')}</span></span><b>${esc(x.t)}</b><small>${esc(x.tv)}</small>${d?`<span class="rdone">✓ ${d.sc}/${d.tot}</span>`:''}</button>`}).join('')}</div></div>`}
function renderLessons(b,kind){const l=lesson(P.id[kind])||LS.find(x=>x.kind===kind);if(!l){b.innerHTML='';return}P.id[kind]=l.id;
  const S=st(),ans=S.c1.ans[l.id]||[],allDone=l.q.every((_,i)=>ans[i]!==undefined),score=l.q.filter((q,i)=>ans[i]===q.a).length;
  const paras=parseScript(l.p),used=new Set();
  const textHTML=paras.map(pa=>`<p>${pa.who?`<b class="c1who">${esc(pa.who)}:</b> `:''}${markVocab(esc(pa.t),l.v,used)}</p>`).join('');
  const qs=l.q.map((q,i)=>{const o=perm(l.id+i,q.o.length),a=ans[i];return `<div class="q" data-qi="${i}"><p>${i+1}. ${kindTag(q.k)} ${esc(q.q)}</p><div class="opts">${o.map(oi=>{const cls=a===undefined?'':oi===q.a?'right':oi===a?'wrong':'';return `<button data-ans="${oi}" class="${cls}" ${a!==undefined?'disabled':''}>${esc(q.o[oi])}</button>`}).join('')}</div>${a!==undefined?`<p class="muted c1ex">${a===q.a?'✓ ':'✗ '}${esc(q.ex)}</p>`:''}</div>`}).join('');
  const listen=kind==='listen';
  const player=listen?`<div class="c1play"><div class="row" style="gap:8px"><button id="c1Play">${TT.on?L('Tạm dừng','Pause'):TT.i>0&&TT.lid===l.id&&TT.i<TT.chunks.length?L('Nghe tiếp','Resume'):L('Nghe bài','Play')}</button><button class="ghost" id="c1Back" aria-label="${L('Lùi một đoạn','Back one paragraph')}">⏮ ${L('Lùi','Back')}</button><button class="ghost" id="c1Restart">${L('Nghe lại từ đầu','Start again')}</button><label class="muted row" style="gap:6px">${L('Tốc độ','Speed')} <select id="c1Rate" style="width:auto">${['.85','1','1.15'].map(r=>`<option value="${r}" ${String(TT.rateSel||'1')===r?'selected':''}>${r==='1'?'1':r}×</option>`).join('')}</select></label></div><div class="prog" style="margin-top:10px"><i id="c1Bar" style="width:0"></i></div><p class="muted" id="c1Pos" style="margin:0"></p><p style="margin:4px 0 0;font-size:14px"><a href="#" data-ttshelp>${L('Không nghe thấy tiếng?','Can’t hear anything?')}</a></p>${hasSS()||window.claude||window.BLOOM_AUDIO_KEYS?'':`<p class="muted">${L('Trình duyệt này không có giọng đọc. Hãy mở trang trong Chrome, Edge hoặc Safari.','This browser has no read-aloud voice. Open the page in Chrome, Edge or Safari.')}</p>`}</div>`:'';
  const vocab=`<div class="card" style="margin-top:18px"><h3 style="font-size:21px">${L('Từ khóa của bài','Key vocabulary')}</h3><div class="vlist">${l.v.map(([w,vi,en])=>`<div class="wrow" style="gap:10px;padding:6px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap">${spk(kw(w),1)}<span style="flex:1"><b>${esc(w)}</b> · ${esc(vi)}<span class="muted" style="display:block;font-size:15px">${esc(en)}</span></span></div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="soft" id="c1AddV">${L('Thêm các từ này vào Ôn tập','Add these words to Review')}</button></div></div>`;
  const text=listen?`<details class="c1tr" ${allDone?'':'data-locked="1"'} ${allDone&&P.showAll[l.id]?'open':''}><summary class="muted" style="cursor:pointer">${allDone?L('Xem lời thoại','Show transcript'):L('Lời thoại sẽ mở sau khi bạn trả lời hết câu hỏi','The transcript opens after you answer every question')}</summary>${allDone?`<div class="article c1art" style="margin-top:10px">${textHTML}</div>`:''}</details>`:`<div class="article c1art">${textHTML}</div>`;
  b.innerHTML=(l.wk&&EXT().path?EXT().path.head(l.id):libHTML(kind))+`<div class="grid2 c1lesson" style="margin-top:22px"><div class="card" id="c1Reader"><div class="row" style="justify-content:space-between;gap:8px"><span class="badge">${L(...l.topic)}${l.fmt?' · '+L(...l.fmt):''}</span><span class="muted">${l.p.split(/\s+/).length} ${L('từ','words')} · ${listen?L('khoảng ','about ')+Math.round(l.p.split(/\s+/).length/140)+L(' phút',' min'):L('khoảng ','about ')+Math.round(l.p.split(/\s+/).length/180)+L(' phút đọc',' min read')}</span></div>
  <h3 style="margin-top:12px">${esc(l.t)}</h3><p class="muted" style="margin-top:-4px">${esc(l.tv)}</p>${player}<div id="c1Gloss" class="muted" aria-live="polite"></div>${text}</div>
  <div><div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:21px;margin:0">${L('Câu hỏi','Questions')}</h3>${allDone?`<span class="badge">${score}/${l.q.length}</span>`:''}</div><p class="muted" style="margin-top:6px">${listen?L('Đọc câu hỏi trước khi nghe. Bấm chọn một đáp án; lời giải hiện ngay.','Read the questions before you listen. Choose an answer and the explanation appears.'):L('Chọn một đáp án; lời giải hiện ngay sau khi chọn.','Choose an answer; the explanation appears straight away.')}</p>${qs}${allDone?`<div class="row" style="margin-top:12px"><button class="ghost" id="c1Redo">${L('Làm lại bài này','Try this one again')}</button><button id="c1Next">${L('Bài tiếp theo','Next lesson')}</button></div>`:''}</div>${listen?shHTML(l,allDone):''}${vocab}</div></div>`;
  if(listen)tick()}
function tick(){const bar=root.querySelector('#c1Bar'),pos=root.querySelector('#c1Pos'),pl=root.querySelector('#c1Play');const l=lesson(P.id.listen);if(!bar||!pos||!l)return;const same=TT.lid===l.id;const n=same?TT.chunks.length:0,i=same?Math.min(TT.i,n):0;bar.style.width=(n?i/n*100:0)+'%';
  const paras=parseScript(l.p).length,pi=same&&TT.chunks[Math.min(i,n-1)]?TT.chunks[Math.min(i,n-1)].p+1:0;pos.textContent=same&&n?L('Đoạn '+pi+'/'+paras,'Part '+pi+'/'+paras)+(TT.on?'':i>=n?L(' · đã nghe hết',' · finished'):L(' · đang dừng',' · paused')):'';
  if(pl)pl.textContent=same&&TT.on?L('Tạm dừng','Pause'):same&&i>0&&i<n?L('Nghe tiếp','Resume'):L('Nghe bài','Play')}
function lessonPlay(from){const l=lesson(P.id.listen);if(!l)return;TT.lid=l.id;ttPlay(parseScript(l.p),from,{rate:+(TT.rateSel||1),onTick:tick,onEnd:()=>{if(TT.lid===l.id)toast(L('Đã nghe hết bài. Hoàn thành câu hỏi để mở lời thoại.','Finished. Answer the questions to unlock the transcript.'))}})}
function lessonAnswer(btn){const kind=P.tab,l=lesson(P.id[kind]);const qi=+btn.closest('[data-qi]').dataset.qi,oi=+btn.dataset.ans,S=st();const ans=S.c1.ans[l.id]=S.c1.ans[l.id]||[];if(ans[qi]!==undefined)return;ans[qi]=oi;const ok=oi===l.q[qi].a;if(!ok&&window.BLOOM_MIST){const q=l.q[qi];window.BLOOM_MIST.add({cat:'c1',src:(kind==='listen'?L('Nghe dài','Long listening'):L('Đọc dài','Long reading'))+' · '+l.t,t:'mc',q:q.q,o:q.o,a:q.a,e:q.ex,y:q.o[oi]})}
  const all=l.q.every((_,i)=>ans[i]!==undefined);if(all){const sc=l.q.filter((q,i)=>ans[i]===q.a).length,prev=S.c1.done[l.id];S.c1.done[l.id]={sc:Math.max(sc,prev?prev.sc:0),tot:l.q.length,d:today(),last:sc}}
  B.save();const y=scrollY;render();scrollTo(0,y);const nb=root.querySelector(`[data-qi="${qi}"] button[data-ans="${oi}"]`);if(ok)celebrate(nb);else shake(nb);
  if(all&&l.wk&&EXT().path)setTimeout(()=>{try{EXT().path.sync()}catch(e){}},2600);
  if(all){const sc=l.q.filter((q,i)=>ans[i]===q.a).length;B.awardOnce('c1'+l.id,10+sc*2,kind==='listen'?'listen':'read');toast(L('Bạn đúng ','You got ')+sc+'/'+l.q.length+(kind==='listen'?L('. Lời thoại đã mở.','. The transcript is open.'):''))}}
function addVocab(){const l=lesson(P.id[P.tab]),S=st();S.words=S.words||[];let n=0;l.v.forEach(([w,vi,en])=>{const word=kw(w)||w;if(S.words.some(x=>x&&x.w&&x.w.toLowerCase()===word.toLowerCase()))return;if(B.VOC&&B.VOC.some((v,i)=>v.w.toLowerCase()===word.toLowerCase()&&S.learned.includes(i)))return;S.words.push({w:word,m:vi,e:en,x:exampleFor(l,w)});n++});B.save();
  toast(n?L('Đã thêm '+n+' từ vào Ôn tập. Chúng sẽ hiện trong phần Ôn tập ở trang Từ vựng.','Added '+n+' words. They will appear in Review on the Vocabulary page.'):L('Các từ này đã có trong Ôn tập','These words are already in Review'))}

/* ---------- Shadowing: listen to one sentence, say it back, the mic scores it ---------- */
const SH={lid:null,i:0,heard:'',res:null,hide:false,on:false};
try{SH.hide=localStorage.getItem('bloom-c1sh-hide')==='1'}catch(e){}
function shSents(l){if(l._sh)return l._sh;const out=[];parseScript(l.p).forEach(pa=>{const clean=pa.t.replace(/\([^)]*\)\s*/g,'').trim();(clean.match(/[^.!?]+[.!?]+["'”’)]*|[^.!?]+$/g)||[clean]).forEach(x=>{x=x.trim();if(x.split(/\s+/).length>=3)out.push({t:x,who:pa.who})})});l._sh=out;return out}
function shStore(lid){const S=st();if(!S.c1.sh)S.c1.sh={};return S.c1.sh[lid]=S.c1.sh[lid]||{}}
function shHTML(l,allDone){
  let h=`<div class="card c1sh" id="c1Sh" style="margin-top:18px"><h3 style="font-size:21px">${L('Luyện nói theo bài (shadowing)','Shadowing practice')}</h3><p class="muted">${L('Nghe từng câu trong bài rồi nói lại theo. Micro chấm xem bạn nói khớp bao nhiêu từ; từ bị đỏ là từ máy chưa nghe ra.','Listen to one sentence at a time and say it back. The mic checks how many words match; red words were not recognised.')}</p>`;
  if(!allDone)return h+`<p class="muted" style="margin:0">🔒 ${L('Trả lời hết câu hỏi để mở phần này, vì nó hiện lời thoại.','Answer every question first; this part shows the transcript.')}</p></div>`;
  const ss=shSents(l);if(SH.lid!==l.id){SH.lid=l.id;SH.i=0;SH.res=null;SH.heard=''}if(SH.i>=ss.length)SH.i=0;
  const best=shStore(l.id),vals=Object.values(best),avg=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0,c=ss[SH.i],b=best[SH.i],mic=B.hasDict();
  h+=`<div class="row" style="justify-content:space-between;gap:8px"><span class="badge">${L('Câu','Sentence')} ${SH.i+1}/${ss.length}</span><span class="muted">${vals.length?L('Đã luyện '+vals.length+' câu · trung bình '+avg+'%','Practised '+vals.length+' · average '+avg+'%'):L('Chưa luyện câu nào','Nothing practised yet')}</span></div>
  <div class="c1shBox">${c.who?`<b class="c1who">${esc(c.who)}:</b> `:''}${SH.hide&&!SH.res?`<span class="muted">${L('(Đang ẩn chữ. Nghe rồi nói lại.)','(Text hidden. Listen and repeat.)')}</span>`:SH.res?SH.res.html:esc(c.t)}</div>
  <div class="row" style="gap:8px"><button id="shPlayS">▶ ${L('Nghe câu','Play')}</button>${mic?`<button class="soft mic${SH.on?' on':''}" id="shMicS">${SH.on?L('Dừng','Stop'):'🎤 '+L('Nói lại','Say it')}</button>`:''}<button class="ghost" id="shPrevS" aria-label="${L('Câu trước','Previous sentence')}">⏮</button><button class="ghost" id="shNextS">${L('Câu tiếp','Next')} ⏭</button></div>
  <label class="muted row" style="gap:6px;margin-top:10px"><input type="checkbox" id="shHideS" ${SH.hide?'checked':''} style="width:auto"> ${L('Ẩn chữ, chỉ nghe rồi nói','Hide the text, listen only')}</label>
  <div id="shOutS" class="c1shOut" aria-live="polite">${SH.on?`<span class="muted">${L('Đang nghe: ','Listening: ')}${esc(SH.heard)}</span>`:SH.res?`<p style="margin:0"><b style="font-size:20px;color:${SH.res.score>=85?'var(--ok)':SH.res.score>=60?'var(--lav2)':'var(--bad)'}">${L('Khớp','Match')} ${SH.res.score}%</b>${b!=null?` <span class="muted">· ${L('tốt nhất','best')} ${b}%</span>`:''}</p>${SH.res.missed.length?`<p class="muted" style="margin:4px 0 0">${L('Luyện lại các từ','Practise these words')}: ${SH.res.missed.slice(0,8).map(esc).join(', ')}</p>`:''}`:b!=null?`<span class="muted">${L('Điểm tốt nhất câu này','Best for this sentence')}: ${b}%</span>`:''}</div>`;
  if(!mic)h+=`<p class="muted" style="margin:10px 0 0">${L('Trình duyệt này chưa cho dùng micro để chấm. Bạn vẫn nghe và nói theo được; để có điểm, hãy mở trang bằng Chrome trên Android hoặc máy tính, hoặc Safari trên iPhone.','This browser does not offer the mic for scoring. You can still listen and repeat; for a score, open the page in Chrome (Android or computer) or Safari (iPhone).')}</p>`;
  return h+'</div>'}
function shDraw(){const box=root.querySelector('#c1Sh');const l=lesson(P.id.listen);if(!box||!l)return;const S=st(),ans=S.c1.ans[l.id]||[];const tmp=document.createElement('div');tmp.innerHTML=shHTML(l,l.q.every((_,i)=>ans[i]!==undefined));box.replaceWith(tmp.firstElementChild)}
function shSpeak(c,l){if(TT.on)ttStop();const rate=+(TT.rateSel||1)*.95;
  const who=[];parseScript(l.p).forEach(p=>{if(p.who&&!who.includes(p.who))who.push(p.who)});const wi=c.who?who.indexOf(c.who):0;if(window.BLOOM_TTS){BLOOM_TTS.play([{t:c.t,who:Math.max(0,wi)}],{rate});return}
  if(!hasSS()){B.speak([{t:c.t,v:'airy'}],rate);return}
  try{speechSynthesis.cancel()}catch(e){}const vs=enVoices();
  const u=new SpeechSynthesisUtterance(c.t);u.lang='en-GB';u.rate=rate;if(vs.length){const v=vs[Math.max(0,wi)%vs.length];u.voice=v;u.lang=v.lang}if(vs.length<2&&wi%2===1)u.pitch=.8;try{speechSynthesis.speak(u)}catch(e){}}
function shScore(){const l=lesson(P.id.listen);if(!l||SH.lid!==l.id)return;const c=shSents(l)[SH.i];if(!c)return;if(!SH.heard.trim()){toast(L('Chưa nghe thấy gì, thử lại nhé','Nothing heard, please try again'));return shDraw()}
  SH.res=B.lcsMark(c.t,SH.heard);const best=shStore(l.id);best[SH.i]=Math.max(best[SH.i]||0,SH.res.score);B.save();shDraw();const o=root.querySelector('#shOutS');if(SH.res.score>=85)celebrate(o);else if(SH.res.score<60)shake(o);
  const ss=shSents(l),good=Object.values(best).filter(v=>v>=70).length;if(good>=Math.min(10,Math.ceil(ss.length/2)))B.awardOnce('c1sh'+l.id,12,'speak')}
root.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!t.closest('#c1Sh'))return;const l=lesson(P.id.listen);if(!l)return;const ss=shSents(l);
  if(t.id==='shPlayS'){shSpeak(ss[SH.i],l);return}
  if(t.id==='shMicS'){if(!SH.on){try{speechSynthesis.cancel()}catch(er){}SH.heard='';SH.res=null}B.toggleDict('c1sh',t);return}
  if(t.id==='shNextS'||t.id==='shPrevS'){if(SH.on){SH.on=false;B.toggleDict('c1sh',t)}SH.i=(SH.i+(t.id==='shNextS'?1:-1)+ss.length)%ss.length;SH.res=null;SH.heard='';shDraw();if(t.id==='shNextS')shSpeak(ss[SH.i],l);return}
});
root.addEventListener('change',e=>{if(e.target.id==='shHideS'){SH.hide=e.target.checked;try{localStorage.setItem('bloom-c1sh-hide',SH.hide?'1':'0')}catch(er){}shDraw()}});
window.C1_SH_TEXT=(text,final)=>{if(final)SH.heard=(SH.heard+' '+text).trim();const o=root.querySelector('#shOutS');if(o)o.innerHTML=`<span class="muted">${L('Đang nghe: ','Listening: ')}${esc((SH.heard+' '+(final?'':text)).trim())}</span>`};

/* ---------- Monthly test ---------- */
const T={cur:null,ai:null};
const SECT=[['vocab','Từ vựng','Vocabulary'],['grammar','Ngữ pháp','Grammar'],['read','Đọc','Reading'],['listen','Nghe','Listening'],['write','Viết','Writing'],['speak','Nói','Speaking']];
const band=p=>p>=78?'C1':p>=60?'B2+':p>=40?'B2':L('Dưới B2','Below B2');
const bandCol=p=>p>=78?'var(--ok)':p>=60?'var(--lav2)':p>=40?'var(--rose)':'var(--bad)';
const formFor=k=>{const [y,m]=k.split('-').map(Number);return LT[(y*12+m)%LT.length]};
function lastResult(){const S=st(),ks=Object.keys(S.lvl).sort();return ks.length?{k:ks[ks.length-1],r:S.lvl[ks[ks.length-1]]}:null}
function testDue(){const S=st(),k=monthKey();if(S.lvl[k])return false;const lr=lastResult();return !lr||dayDiff(lr.r.date,today())>=28}
function nextTestDay(){const lr=lastResult();if(!lr)return today();const d=new Date(lr.r.date+'T12:00:00');d.setDate(d.getDate()+28);const first=new Date();first.setDate(1);const k=monthKey();if(st().lvl[k]){const n=new Date();n.setMonth(n.getMonth()+1,1);return ymd(n)}return ymd(d)}
async function aiStatus(){if(T.ai!==null)return T.ai;if(window.claude&&B.getAi()){T.ai=true;return true}if(!/^https?:$/.test(location.protocol)){T.ai=false;return false}try{const r=await fetch('/api/grade',{method:'GET',cache:'no-store'});const j=await r.json();T.ai=!!(j&&j.configured)}catch(e){T.ai=false}return T.ai}
const WRUB=[['Trả lời đúng và đủ yêu cầu của đề, quan điểm rõ ràng từ đầu đến cuối','Answers every part of the task with a clear position throughout'],['Mỗi đoạn có một ý chính, có lý do và ví dụ cụ thể','Each paragraph has one main idea, with reasons and specific examples'],['Dùng từ nối đa dạng (however, consequently, by contrast…) mà không gượng ép','Uses a range of linking words (however, consequently, by contrast…) naturally'],['Có ít nhất 5 từ hoặc cụm C1 dùng đúng ngữ cảnh','Uses at least 5 C1 words or phrases correctly in context'],['Có câu phức: mệnh đề quan hệ, câu điều kiện, đảo ngữ hoặc câu bị động','Uses complex sentences: relative clauses, conditionals, inversion or passives'],['Lỗi ngữ pháp và chính tả hiếm, không làm khó hiểu','Grammar and spelling mistakes are rare and never block meaning']];
const SRUB=[['Nói liên tục khoảng 2 phút, ít ngập ngừng dài','Speaks for about 2 minutes without long pauses'],['Trả lời đủ các ý của đề, có ví dụ cụ thể','Covers every point of the task with specific examples'],['Ý được nối mạch lạc (first of all, what struck me most…)','Ideas are linked clearly (first of all, what struck me most…)'],['Dùng được vài từ hoặc cụm C1 tự nhiên','Uses some C1 words or phrases naturally'],['Câu đa dạng, ít lỗi ngữ pháp cơ bản','Varied sentences with few basic grammar mistakes'],['Phát âm rõ, người nghe không phải cố gắng','Pronunciation is clear and easy to follow']];
function newTest(){const k=monthKey(),f=formFor(k);T.cur={k,form:f.id,step:0,ans:{vocab:[],grammar:[],read:[],listen:[]},plays:0,text:{write:'',speak:''},self:{write:[],speak:[]},ai:{},skip:{},t0:Date.now()};st().lvlCur=T.cur;B.save()}
const form=()=>LT.find(x=>x.id===T.cur.form)||LT[0];
const items=s=>{const f=form();return s==='vocab'?f.vocab:s==='grammar'?f.grammar:s==='read'?f.reading.q:f.listening.q};
function qBlock(s,i,q,review){const o=perm(T.cur.k+s+i,q.o.length),a=T.cur.ans[s][i];return `<div class="q" data-tq="${s}:${i}"><p>${i+1}. ${q.k?kindTag(q.k)+' ':''}${esc(q.q)}</p><div class="opts">${o.map(oi=>{const cls=review?(oi===q.a?'right':oi===a?'wrong':''):a===oi?'picked':'';return `<button data-ta="${oi}" class="${cls}" ${review?'disabled':''} aria-pressed="${a===oi}">${esc(q.o[oi])}</button>`}).join('')}</div>${review&&a!==q.a?`<p class="muted c1ex">${a===undefined?L('Bạn bỏ trống. ','You left this blank. '):''}${esc(q.ex)}</p>`:''}</div>`}
function scoreObj(s){const it=items(s),a=T.cur.ans[s];return Math.round(it.filter((q,i)=>a[i]===q.a).length/it.length*100)}
function prodScore(s){const c=T.cur;if(c.skip[s])return null;if(c.ai[s]&&typeof c.ai[s].score==='number')return c.ai[s].score;const n=c.self[s].filter(Boolean).length;return wc(c.text[s])>=(s==='write'?120:60)||n?Math.round(n/6*100):null}
function renderTest(b){if(!T.cur)return renderTestHome(b);renderStep(b)}
function progressHTML(){const S=st(),ks=Object.keys(S.lvl).sort();if(!ks.length)return `<p class="muted">${L('Chưa có kết quả nào. Sau mỗi lần làm bài, kết quả của tháng đó được lưu ở đây để bạn so sánh.','No results yet. After each test, that month\'s result is saved here so you can compare.')}</p>`;
  return `<p><a href="#prog">${L('Xem biểu đồ tiến bộ theo tháng →','See the month-by-month chart →')}</a></p><div class="c1hist">${ks.slice(-12).reverse().map(k=>{const r=S.lvl[k];return `<div class="c1hrow"><div><b>${monthName(k)}</b><span class="muted" style="display:block;font-size:14px">${L('Đề','Form')} ${r.form} · ${fmtDay(r.date)}</span></div><div class="c1bars">${SECT.map(([s,v,e])=>{const p=r.sc[s];return `<div title="${L(v,e)}: ${p==null?'–':p+'%'}"><span>${L(v,e)}</span><div class="meter"><i style="width:${p||0}%;background:${p==null?'transparent':bandCol(p)}"></i></div><b>${p==null?'–':p}</b></div>`}).join('')}</div><span class="badge" style="background:${bandCol(r.overall)};color:#fff">${band(r.overall)} · ${r.overall}%</span></div>`}).join('')}</div>`}
function renderTestHome(b){const S=st(),k=monthKey(),r=S.lvl[k],due=testDue(),lr=lastResult();
  const intro=L('Mỗi tháng một lần: 12 câu từ vựng, 12 câu ngữ pháp, một bài đọc và một bài nghe (6 câu mỗi bài), cộng phần Viết và Nói nếu bạn muốn. Khoảng 35 đến 50 phút. Kết quả được so với các mức B2, B2+ và C1 để bạn thấy mình đã gần C1 đến đâu ở từng kỹ năng. Đây là ước lượng để theo dõi tiến bộ, không phải chứng chỉ.','Once a month: 12 vocabulary and 12 grammar questions, one reading and one listening task (6 questions each), plus Writing and Speaking if you like. About 35 to 50 minutes. Results are compared with B2, B2+ and C1 so you can see how close each skill is to C1. It is an estimate to track progress, not a certificate.');
  const head=r?`<p style="margin:0 0 6px">${L('Bạn đã làm bài kiểm tra của ','You have taken the test for ')+monthName(k)}: <b>${band(r.overall)} · ${r.overall}%</b></p><p class="muted">${L('Bài tiếp theo mở vào ngày ','The next test opens on ')+fmtDay(nextTestDay())}.</p><div class="row"><button class="ghost" id="tStart">${L('Làm lại bài tháng này','Retake this month\'s test')}</button></div>`
    :due?`<p style="margin:0 0 6px"><b>${lr?L('Đã đến lúc làm bài kiểm tra tháng này.','It\'s time for this month\'s test.'):L('Làm bài đầu tiên để có mốc so sánh.','Take your first test to set a starting point.')}</b></p><div class="row"><button id="tStart">${L('Bắt đầu bài kiểm tra','Start the test')} · ${monthName(k)}</button></div>`
    :`<p style="margin:0 0 6px">${L('Bạn vừa làm bài vào ngày ','Your last test was on ')+fmtDay(lr.r.date)}. ${L('Bài tiếp theo nên làm từ ngày ','The next one is best taken from ')+fmtDay(nextTestDay())}.</p><div class="row"><button class="ghost" id="tStart">${L('Vẫn làm bây giờ','Take it now anyway')}</button></div>`;
  const cur=S.lvlCur&&S.lvlCur.k===k&&S.lvlCur.step<SECT.length?`<div class="row" style="margin-bottom:12px"><button id="tResume">${L('Làm tiếp bài đang dở','Continue your test')} (${S.lvlCur.step+1}/${SECT.length})</button></div>`:'';
  b.innerHTML=`<div class="grid2"><div class="card"><h3>${L('Kiểm tra trình độ hằng tháng','Monthly level test')}</h3><p class="muted">${intro}</p>${cur}${head}</div><div class="card"><h3>${L('Tiến bộ theo tháng','Progress by month')}</h3><p class="muted" style="margin-top:-4px">C1 ≥ 78% · B2+ 60–77% · B2 40–59%</p>${progressHTML()}</div></div>`}
function stepNav(last){const c=T.cur;return `<div class="row" style="margin-top:16px;justify-content:space-between"><button class="ghost" id="tQuit">${L('Lưu và thoát','Save and exit')}</button><span class="row" style="gap:8px">${c.step>0?`<button class="ghost" id="tPrev">${L('Quay lại','Back')}</button>`:''}<button id="tNext">${last?L('Xem kết quả','See results'):L('Phần tiếp','Next part')}</button></span></div>`}
function renderStep(b){const c=T.cur,f=form(),s=SECT[c.step]?SECT[c.step][0]:'done';if(s==='done')return renderResult(b);
  const steps=`<div class="c1steps">${SECT.map(([k,v,e],i)=>`<span class="${i<c.step?'ok':i===c.step?'cur':''}">${i+1}. ${L(v,e)}</span>`).join('')}</div>`;let body='';
  if(s==='vocab'||s==='grammar')body=`<p class="muted">${s==='vocab'?L('Chọn từ hoặc cụm từ đúng nhất cho mỗi chỗ trống.','Choose the best word or phrase for each gap.'):L('Chọn đáp án đúng ngữ pháp cho mỗi câu.','Choose the grammatically correct option.')} ${L('Đáp án hiện ở cuối bài.','Answers are shown at the end.')}</p>`+items(s).map((q,i)=>qBlock(s,i,q)).join('');
  if(s==='read')body=`<div class="grid2"><div><h3 style="font-size:22px">${esc(f.reading.t)}</h3><div class="article">${f.reading.p.split(/\n\s*\n/).map(x=>`<p>${esc(x)}</p>`).join('')}</div></div><div>${items(s).map((q,i)=>qBlock(s,i,q)).join('')}</div></div>`;
  if(s==='listen')body=`<p class="muted">${L('Bạn được nghe tối đa 2 lần, như trong phòng thi. Đọc câu hỏi trước rồi bấm nghe.','You can listen up to twice, as in an exam. Read the questions first, then press play.')}</p><div class="row" style="gap:8px"><button id="tPlay" ${c.plays>=2&&!TT.on?'disabled':''}>${TT.on&&T.cur?L('Dừng','Stop'):c.plays?L('Nghe lần 2','Play again'):L('Nghe','Play')}</button><span class="muted">${L('Đã nghe ','Played ')+c.plays+'/2'}</span></div><div class="prog" style="margin-top:10px"><i id="c1Bar" style="width:0"></i></div>`+items(s).map((q,i)=>qBlock(s,i,q)).join('');
  if(s==='write'||s==='speak'){const task=s==='write'?f.write.task:f.speak.task,rub=s==='write'?WRUB:SRUB,ai=c.ai[s];
    body=`<div class="prompt" style="min-height:0"><b>${L('Đề bài','Task')}:</b> ${esc(task)}</div>
    <div class="row" style="justify-content:space-between;margin-top:12px"><span class="muted" id="tWc">${wc(c.text[s])} ${L('từ','words')}${s==='write'?' · '+L('nên viết 180–250 từ','aim for 180–250'):''}</span>${s==='speak'&&B.hasDict()?`<button class="mic" id="tMic">${L('Bật micro','Start mic')}</button>`:''}</div>
    <textarea id="tTxt" rows="${s==='write'?10:6}" style="margin-top:8px" placeholder="${s==='write'?L('Viết bài của bạn ở đây…','Write your essay here…'):L('Bấm micro và nói, hoặc gõ những gì bạn đã nói…','Press the mic and speak, or type what you said…')}">${esc(c.text[s])}</textarea>
    <div id="tAiBox" style="margin-top:12px"></div>
    <h3 style="font-size:20px;margin-top:16px">${L('Tự đánh giá theo tiêu chí C1','Self-check against C1 criteria')}</h3><p class="muted" style="margin-top:-4px">${L('Tích những điều bài của bạn đã làm được. Nếu có chấm bằng AI, điểm AI sẽ được dùng thay cho phần tự chấm.','Tick what your answer does. If AI marking is used, its score replaces the self-check.')}</p>
    <div class="check">${rub.map((r,i)=>`<label><input type="checkbox" data-self="${i}" ${c.self[s][i]?'checked':''}> <span>${L(...r)}</span></label>`).join('')}</div>
    <label class="muted row" style="gap:8px;margin-top:8px"><input type="checkbox" id="tSkip" style="width:20px;height:20px" ${c.skip[s]?'checked':''}> ${L('Bỏ qua phần này (không tính vào kết quả)','Skip this part (not counted)')}</label>`}
  b.innerHTML=`<div class="card">${steps}<h3 style="margin-top:12px">${L(SECT[c.step][1],SECT[c.step][2])} · ${monthName(c.k)}</h3>${body}${stepNav(c.step===SECT.length-1)}</div>`;
  if(s==='write'||s==='speak')drawAi(s);if(s==='listen')tick2()}
function tick2(){const bar=root.querySelector('#c1Bar');if(!bar||!T.cur)return;const n=TT.chunks.length;bar.style.width=(TT.lid==='test'&&n?Math.min(TT.i,n)/n*100:0)+'%';const p=root.querySelector('#tPlay');if(p){p.textContent=TT.on?L('Dừng','Stop'):T.cur.plays?L('Nghe lần 2','Play again'):L('Nghe','Play');p.disabled=!TT.on&&T.cur.plays>=2}}
async function drawAi(s){const box=root.querySelector('#tAiBox');if(!box)return;const c=T.cur,a=c.ai[s];const ok=await aiStatus();if(!root.querySelector('#tAiBox'))return;
  if(a&&a.text){box.innerHTML=`<div class="fb">${esc(a.text)}</div>${typeof a.score==='number'?`<p><b>${L('AI ước lượng','AI estimate')}: ${band(a.score)} · ${a.score}%</b></p>`:''}<button class="ghost" id="tAi">${L('Chấm lại bằng AI','Mark again with AI')}</button>`;return}
  box.innerHTML=ok?`<button class="soft" id="tAi">${L('Chấm bằng AI','Mark with AI')}</button> <span class="muted">${L('Cần ít nhất ','Needs at least ')+(s==='write'?80:40)+L(' từ.',' words.')}</span>`:`<p class="muted">${L('Chấm bằng AI chưa bật trên trang này, nên phần này dùng tự đánh giá bên dưới.','AI marking is not switched on for this site, so this part uses the self-check below.')}</p>`}
async function runAi(s,btn){const c=T.cur,f=form(),text=c.text[s],vi=B.lang()==='vi';const ai=B.getAi&&B.getAi();if(!ai)return;if(wc(text)<(s==='write'?80:40))return toast(L('Hãy viết hoặc nói thêm trước khi chấm','Write or say a bit more first'));
  const task=s==='write'?f.write.task:f.speak.task;const box=root.querySelector('#tAiBox');btn.disabled=true;
  const prompt=`You are an experienced CEFR examiner. Assess this ${s==='write'?'essay':'spoken answer (transcribed by speech recognition, so ignore punctuation and small transcription errors)'} by a ${vi?'Vietnamese ':''}learner aiming for C1. Judge task achievement, organisation, range of vocabulary and grammar, and accuracy${s==='speak'?', and fluency as far as the transcript shows it':''}.
Task: ${task}
Learner's answer (${wc(text)} words):
"""${text.slice(0,5000)}"""
Reply in ${vi?'Vietnamese, keeping English examples in English':'English'}, plain text, no markdown, at most 180 words: one line with the estimated CEFR level and why, two strengths, two most important fixes with corrected examples.
The very last line must be exactly in this form, in English: LEVEL=<B1|B2|B2+|C1|C2> SCORE=<0-100>, where SCORE follows this scale: below B2 0-39, B2 40-59, B2+ 60-77, C1 78-92, C2 93-100.`;
  box.innerHTML=`<div class="fb" id="tAiOut">${L('Đang chấm…','Marking…')}</div>`;
  try{const r=await ai(prompt,{onText:({text})=>{const o=root.querySelector('#tAiOut');if(o)o.textContent=text.replace(/LEVEL=.*$/s,'')},modelTier:'default'});
    const m=r.text.match(/LEVEL\s*=\s*(B1|B2\+?|C1|C2)\s*SCORE\s*=\s*(\d{1,3})/i);const LV={B1:25,B2:50,'B2+':68,C1:85,C2:96};
    c.ai[s]={text:r.text.replace(/\n?\s*LEVEL\s*=.*$/is,'').trim(),score:m?Math.max(0,Math.min(100,+m[2]||LV[m[1].toUpperCase()]||0)):null};B.save()}
  catch(er){c.ai[s]=null;const msg=er&&er.userMsg?er.userMsg:L('Chưa chấm được lúc này. Bạn có thể dùng phần tự đánh giá.','Marking is not available right now. You can use the self-check.');box.innerHTML=`<p class="muted">${esc(msg)}</p><button class="soft" id="tAi">${L('Thử lại','Try again')}</button>`;return}
  drawAi(s)}
function finish(){const c=T.cur,S=st();if(TT.on)ttStop();
  if(window.BLOOM_MIST)SECT.slice(0,4).forEach(([s,v,e])=>items(s).forEach((q,i)=>{const a=c.ans[s][i];if(a!==undefined&&a!==q.a)window.BLOOM_MIST.add({cat:'test',src:L('Kiểm tra ','Test ')+monthName(c.k)+' · '+L(v,e),t:'mc',q:q.q,o:q.o,a:q.a,e:q.ex,y:q.o[a]})}));const sc={};['vocab','grammar','read','listen'].forEach(s=>sc[s]=scoreObj(s));['write','speak'].forEach(s=>sc[s]=prodScore(s));
  const vals=Object.values(sc).filter(v=>v!=null),overall=Math.round(vals.reduce((a,b)=>a+b,0)/vals.length);
  S.lvl[c.k]={date:today(),form:c.form,sc,overall,how:{write:sc.write==null?'skip':c.ai.write&&c.ai.write.score!=null?'ai':'self',speak:sc.speak==null?'skip':c.ai.speak&&c.ai.speak.score!=null?'ai':'self'}};c.step=SECT.length;c.doneAt=Date.now();S.lvlCur=null;B.save();B.awardOnce('lvl'+c.k,30,'read')}
function renderResult(b){const c=T.cur,S=st(),r=S.lvl[c.k];if(!r){T.cur=null;return renderTestHome(b)}const ks=Object.keys(S.lvl).sort(),pi=ks.indexOf(c.k),prev=pi>0?S.lvl[ks[pi-1]]:null;
  const weakest=SECT.filter(([s])=>r.sc[s]!=null).sort((a,b2)=>r.sc[a[0]]-r.sc[b2[0]])[0];
  const tips={vocab:['Ôn tập mỗi ngày và thêm từ khóa của các bài đọc dài vào Ôn tập.','Review every day and add the key words from the long texts to Review.'],grammar:['Luyện mục Ngữ pháp, nhất là đảo ngữ, câu điều kiện hỗn hợp và bị động nâng cao.','Practise Grammar, especially inversion, mixed conditionals and advanced passives.'],read:['Làm 2 bài Đọc dài mỗi tuần, chú ý câu hỏi suy luận và thái độ người viết.','Do 2 long readings a week, focusing on inference and the writer\'s attitude.'],listen:['Làm 2 bài Nghe dài mỗi tuần; nghe lần 2 sau khi xem lời thoại.','Do 2 long listenings a week; listen again after reading the transcript.'],write:['Viết 1 bài luận mỗi tuần ở mục Viết và nhờ AI nhận xét nếu có.','Write one essay a week in Writing and ask for AI feedback if available.'],speak:['Nói 2 phút mỗi ngày ở mục Nói, rồi đọc lại bản ghi để sửa lỗi.','Speak for 2 minutes a day in Speaking, then reread the transcript to fix mistakes.']};
  const review=['vocab','grammar','read','listen'].map(s=>{const it=items(s),wrong=it.map((q,i)=>[q,i]).filter(([q,i])=>c.ans[s][i]!==q.a);return wrong.length?`<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">${L(...SECT.find(x=>x[0]===s).slice(1))}: ${wrong.length} ${L('câu sai','to review')}</summary>${wrong.map(([q,i])=>qBlock(s,i,q,true)).join('')}</details>`:''}).join('');
  b.innerHTML=`<div class="grid2"><div class="card"><h3>${L('Kết quả ','Results · ')+monthName(c.k)}</h3><p style="font-size:22px;margin:4px 0"><span class="badge" style="background:${bandCol(r.overall)};color:#fff;font-size:20px">${band(r.overall)} · ${r.overall}%</span></p>${prev?`<p class="muted">${L('Tháng trước: ','Last time: ')+band(prev.overall)+' · '+prev.overall+'% ('+(r.overall-prev.overall>=0?'+':'')+(r.overall-prev.overall)+')'}</p>`:''}
  <div class="c1bars big">${SECT.map(([s,v,e])=>{const p=r.sc[s];return `<div><span>${L(v,e)}</span><div class="meter"><i style="width:${p||0}%;background:${p==null?'transparent':bandCol(p)}"></i></div><b>${p==null?L('bỏ qua','skipped'):band(p)+' '+p+'%'}</b></div>`}).join('')}</div>
  <p class="muted" style="margin-top:10px">${L('Viết và Nói: ','Writing and Speaking: ')+['write','speak'].map(s=>r.how[s]==='ai'?L('chấm bằng AI','AI-marked'):r.how[s]==='skip'?L('bỏ qua','skipped'):L('tự đánh giá','self-checked')).join(', ')}. ${L('Kết quả là ước lượng để theo dõi tiến bộ.','Results are an estimate for tracking progress.')}</p>
  ${weakest?`<p><b>${L('Nên tập trung tháng này','Focus for this month')}:</b> ${L(...tips[weakest[0]])}</p>`:''}<div class="row"><button class="ghost" id="tHome">${L('Xem tiến bộ','See progress')}</button></div></div>
  <div class="card"><h3>${L('Xem lại câu sai','Review mistakes')}</h3>${review||`<p class="muted">${L('Bạn không sai câu nào ở 4 phần chấm tự động. Tuyệt vời!','No mistakes in the four auto-marked parts. Excellent!')}</p>`}</div></div>`}

/* ---------- Events ---------- */
root.addEventListener('click',e=>{const t=e.target.closest('button,summary');if(!t)return;
  if(t.dataset.tab){if(TT.on)ttStop();if(t.dataset.tab!==P.tab)leaveExt();P.tab=t.dataset.tab;saveP();render();return}
  if(t.dataset.open){if(TT.on)ttStop();P.id[P.tab]=t.dataset.open;saveP();render();const r=root.querySelector('#c1Reader');if(r)r.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(t.matches('summary')&&t.parentElement.dataset.locked){e.preventDefault();toast(L('Trả lời hết câu hỏi để mở lời thoại','Answer every question to unlock the transcript'));return}
  if(t.dataset.ans!==undefined&&!t.disabled)return lessonAnswer(t);
  if(t.id==='c1Play'){if(TT.on){ttStop();tick();return}const l=lesson(P.id.listen);lessonPlay(TT.lid===l.id&&TT.i<TT.chunks.length?TT.i:0);return}
  if(t.id==='c1Restart'){lessonPlay(0);return}
  if(t.id==='c1Back'){const l=lesson(P.id.listen);if(TT.lid!==l.id||!TT.chunks.length){lessonPlay(0);return}const cp=(TT.chunks[Math.min(TT.i,TT.chunks.length-1)]||{p:0}).p;const target=Math.max(0,cp-(TT.chunks.findIndex(c=>c.p===cp)===TT.i&&cp>0?1:0));lessonPlay(TT.chunks.findIndex(c=>c.p===target));return}
  if(t.id==='c1AddV')return addVocab();
  if(t.id==='c1Redo'){const S=st();delete S.c1.ans[P.id[P.tab]];B.save();render();return}
  if(t.id==='c1Next'){const cl=lesson(P.id[P.tab]);if(cl&&cl.wk&&EXT().path){if(TT.on)ttStop();EXT().path.next(cl.id);return}const list=LS.filter(x=>x.kind===P.tab&&!x.wk),i=list.findIndex(x=>x.id===P.id[P.tab]),S=st();const nx=list.slice(i+1).concat(list.slice(0,i)).find(x=>!S.c1.done[x.id])||list[(i+1)%list.length];if(TT.on)ttStop();P.id[P.tab]=nx.id;saveP();render();root.querySelector('#c1Reader').scrollIntoView({behavior:'smooth',block:'start'});return}
  /* test */
  if(t.id==='tResume'){T.cur=st().lvlCur;render();root.scrollIntoView({block:'start'});return}
  if(t.id==='tStart'){newTest();render();root.scrollIntoView({block:'start'});return}
  if(t.dataset.ta!==undefined){const [s,i]=t.closest('[data-tq]').dataset.tq.split(':');T.cur.ans[s][+i]=+t.dataset.ta;B.save();t.closest('.opts').querySelectorAll('button').forEach(x=>{x.classList.toggle('picked',x===t);x.setAttribute('aria-pressed',x===t)});return}
  if(t.id==='tPlay'){if(TT.on){ttStop();tick2();return}if(T.cur.plays>=2)return;T.cur.plays++;B.save();TT.lid='test';ttPlay(parseScript(form().listening.p),0,{rate:1,onTick:tick2,onEnd:tick2});tick2();return}
  if(t.id==='tNext'||t.id==='tPrev'){const c=T.cur,s=SECT[c.step][0];if(TT.on)ttStop();
    if(t.id==='tNext'&&['vocab','grammar','read','listen'].includes(s)){const n=items(s).filter((_,i)=>c.ans[s][i]===undefined).length;if(n&&!t.dataset.sure){t.dataset.sure='1';t.textContent=L('Còn '+n+' câu trống, bấm lần nữa để tiếp','You have '+n+' blank, press again to go on');return}}
    if(t.id==='tNext'&&c.step===SECT.length-1){finish();render();root.scrollIntoView({block:'start'});return}
    c.step+=t.id==='tNext'?1:-1;B.save();render();root.scrollIntoView({block:'start'});return}
  if(t.id==='tQuit'){if(TT.on)ttStop();T.cur=null;render();toast(L('Đã lưu. Bạn có thể làm tiếp trong tháng này.','Saved. You can continue any time this month.'));return}
  if(t.id==='tHome'){T.cur=null;render();return}
  if(t.id==='tAi')return runAi(SECT[T.cur.step][0],t);
  if(t.id==='tMic'){B.toggleDict('c1',t);return}
});
root.addEventListener('input',e=>{const t=e.target;if(!T.cur)return;const s=SECT[T.cur.step]&&SECT[T.cur.step][0];if(t.id==='tTxt'){T.cur.text[s]=t.value;const w=root.querySelector('#tWc');if(w)w.textContent=wc(t.value)+' '+L('từ','words')+(s==='write'?' · '+L('nên viết 180–250 từ','aim for 180–250'):'');B.save()}});
root.addEventListener('change',e=>{const t=e.target;if(t.id==='c1Rate'){TT.rateSel=t.value;if(TT.on&&TT.lid!=='test'){lessonPlay(TT.i)}return}if(!T.cur||!SECT[T.cur.step]||P.tab!=='test')return;const s=SECT[T.cur.step][0];if(t.dataset.self!==undefined){T.cur.self[s][+t.dataset.self]=t.checked;B.save()}if(t.id==='tSkip'){T.cur.skip[s]=t.checked;B.save()}});
root.addEventListener('click',e=>{const m=e.target.closest('mark.kv');if(!m)return;const g=root.querySelector('#c1Gloss');if(g){g.innerHTML=`<b>${esc(m.textContent)}</b>: ${esc(m.title)}`}});
let micBase='';
window.C1_DICT=(text,final)=>{if(P.tab==='ws'&&EXT().ws){EXT().ws.dict(text,final);return}if(!T.cur)return;const ta=root.querySelector('#tTxt');const v=(micBase?micBase+' ':'')+text;if(final)micBase=v;T.cur.text.speak=v;if(ta)ta.value=v;const w=root.querySelector('#tWc');if(w)w.textContent=wc(v)+' '+L('từ','words')};
window.C1_DICTSTATE=(on,target)=>{if(target==='c1sh'){const was=SH.on;SH.on=on;if(was&&!on)shScore();else shDraw();return}if(P.tab==='ws'&&EXT().ws){EXT().ws.dictState(on,target);return}const b=root.querySelector('#tMic');if(on&&target==='c1')micBase=T.cur?T.cur.text.speak:'';if(b){b.textContent=on&&target==='c1'?L('Dừng','Stop'):L('Bật micro','Start mic');b.classList.toggle('on',on&&target==='c1')}if(!on&&T.cur)B.save()};

/* ---------- Home and jumps ---------- */
window.C1_PLAN=()=>{const S=st(),k=monthKey(),r=S.lvl[k],due=testDue();const d=r?`<span class="muted">${L('Tháng này: ','This month: ')+band(r.overall)+' · '+r.overall+'%'}</span>`:due?`<span class="muted">${S.lvlCur&&S.lvlCur.k===k?L('Đang làm dở, bấm để làm tiếp','In progress, tap to continue'):L('Đã đến lúc làm bài tháng này','Time for this month\'s test')}</span>`:`<span class="muted">${L('Bài tiếp theo từ ngày ','Next test from ')+fmtDay(nextTestDay())}</span>`;
  return `<a href="#c1" data-jump="c1test" class="${r?'done':''}${due?' c1due':''}"><span class="tick">${r?'✓':due?'!':''}</span><b>${L('Kiểm tra tháng','Monthly test')}</b>${d}</a>`};
window.C1_JUMP=id=>{const m=/^c1(read|listen|test|ws|game|col|voice|path)(?::(.+))?$/.exec(id);if(!m)return false;
  /* A part of the 48-week path whose week file is not loaded yet: c1-path.js loads it, then jumps. */
  if(m[2]&&/^(?:\w+:)?w\d\d\w+$/.test(m[2])&&window.C1_PATH_GO){const pid=m[2].replace(/^\w+:/,'');if(!lesson(pid)&&!(window.C1_TASKS||[]).some(x=>x.id===pid))return window.C1_PATH_GO(id)}const tab=m[1],sub=m[2];if(tab!==P.tab)leaveExt();if(TT.on&&TT.lid!=='test')ttStop();P.tab=tab;
  /* Optional target: c1read:r5, c1listen:l3, c1ws:write:w2, c1col:kwt (used by the 30-minute plan). */
  if(sub){const l=lesson(sub);if((tab==='read'||tab==='listen')&&l&&l.kind===tab)P.id[tab]=sub;else if(tab==='ws'&&EXT().ws&&EXT().ws.pick){const [k,i]=sub.split(':');EXT().ws.pick(k,i)}else if(tab==='col'&&EXT().col&&EXT().col.mode)EXT().col.mode(sub)}
  saveP();render();const tgt=sub&&(tab==='read'||tab==='listen')?root.querySelector('#c1Reader'):null;const v=tgt||document.getElementById('v-c1');if(v)v.scrollIntoView({block:'start'});return true};
window.C1_RENDER=()=>{if(T.cur&&T.cur.step>=SECT.length)T.cur=null;render()};
render();
if(B.renderHome)try{B.renderHome()}catch(e){}
})();
