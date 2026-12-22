/* Bloom English: "Trò chơi từ C1" tab inside the Lên C1 view.
   Games built only from the key words and phrases of the long C1 lessons (window.C1_LESSONS):
   - cloze: fill the gap in the real sentence from the lesson;
   - def: pick the word for an English definition;
   - match: pair words with their Vietnamese meanings against the clock.
   Wrong answers go to the mistake notebook (window.BLOOM_MIST); missed words can be added to Review (S.words).
   Best scores in S.c1.gm = {cloze, def, match} (numbers, so sync keeps the higher one).
   c1-plus.js calls window.C1_EXT.game.render(box, ctx) and .leave(). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate,shake,spk}=B;
const LS=window.C1_LESSONS||[];
const kw=w=>w.replace(/\s*\([^)]*\)/g,'').replace(/\bsb\b|\bsth\b/g,'').replace(/\s+/g,' ').trim();
const stem=t=>t.length>4&&/e$/i.test(t)?t.slice(0,-1):t.length>3&&/y$/i.test(t)?t.slice(0,-1):t;
const rx=w=>new RegExp('(^|[^A-Za-z])('+kw(w).split(' ').map(t=>stem(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"[A-Za-z']*").join('\\s+')+')','i');
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let POOL=null;
function pool(){if(POOL)return POOL;const out=[],seen=new Set();
  const dn=(B.getS().c1||{}).done||{};
  /* Lessons of the 48-week path join the games once they are done. */
  LS.filter(l=>!l.wk||dn[l.id]).forEach(l=>{const plain=l.p.replace(/^[A-Z][A-Za-z .']{0,20}:\s+/gm,'').replace(/\([^)]*\)\s*/g,'');const sents=plain.match(/[^.!?]+[.!?]+["'”’)]*/g)||[];
    l.v.forEach(([w,vi,en])=>{const k=kw(w);if(!k||seen.has(k.toLowerCase()))return;seen.add(k.toLowerCase());const re=rx(w);let sent='',form='';
      for(const s of sents){const m=s.match(re);if(m){sent=s.trim();form=m[2];break}}
      out.push({w,k,vi,en,lid:l.id,lt:l.t,kind:l.kind,sent,form,n:k.split(' ').length})})});
  return POOL=out}
const st=()=>{const S=B.getS();if(!S.c1||typeof S.c1!=='object')S.c1={done:{},ans:{}};if(!S.c1.gm||typeof S.c1.gm!=='object')S.c1.gm={};return S};
const MODES={cloze:{t:['Điền vào câu gốc','Fill the real sentence'],d:['Câu thật lấy từ bài đọc và bài nghe C1, bỏ trống một từ khóa. Chọn từ đúng trong 4 đáp án, 10 câu, mỗi câu 20 giây.','Real sentences from the C1 lessons with one key word missing. Pick the right word from 4, 10 questions, 20 seconds each.'],ic:'📝'},
  def:{t:['Đoán từ qua định nghĩa','Word from definition'],d:['Đọc định nghĩa tiếng Anh và chọn từ hoặc cụm từ khớp nhất. 10 câu, mỗi câu 15 giây.','Read an English definition and choose the matching word or phrase. 10 questions, 15 seconds each.'],ic:'🔎'},
  match:{t:['Nối từ với nghĩa','Match the meanings'],d:['Nối 6 từ tiếng Anh với nghĩa tiếng Việt, 3 bàn liên tiếp. Càng nhanh, càng ít sai thì càng nhiều điểm.','Match 6 English words with their Vietnamese meanings, 3 boards in a row. Faster and fewer mistakes means more points.'],ic:'🧩'}};
const G={mode:null,src:'all',qs:[],i:0,sc:0,combo:0,right:0,missed:[],ans:null,t0:0,tl:0,iv:0,board:null,bi:0,errs:0,sel:null,done:false,added:false};
try{const v=localStorage.getItem('bloom-c1gm-src');if(v==='done'||v==='all')G.src=v}catch(e){}
let box=null;
const q=s=>box&&box.querySelector(s);
const cellM=(side,k)=>box&&[...box.querySelectorAll('[data-gmm]')].find(b=>b.dataset.gmm===side+':'+k);

function source(){const S=st(),all=pool();if(G.src!=='done')return {list:all,note:''};const done=all.filter(x=>S.c1.done[x.lid]);return done.length>=16?{list:done,note:''}:{list:all,note:L('Bạn mới làm ít bài C1, nên trò chơi dùng từ của tất cả các bài.','You have done only a few C1 lessons, so the game uses words from all lessons.')}}
function homeHTML(){const S=st(),all=pool(),doneN=all.filter(x=>S.c1.done[x.lid]).length,best=S.c1.gm;
  return `<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Trò chơi từ C1','C1 word games')}</h3><span class="badge">${all.length} ${L('từ và cụm từ','words and phrases')}</span></div>
  <p class="muted" style="margin-top:6px">${L('Mọi từ ở đây là từ khóa của các bài Đọc dài và Nghe dài, nên chơi xong bạn nhận ra chúng ngay khi gặp lại trong bài. Câu sai được ghi vào Sổ lỗi sai để ôn lại.','Every word here is a key word from the long reading and listening lessons, so you will recognise them in the texts. Wrong answers go to your mistake notebook.')}</p>
  <div class="tabs" style="margin-top:6px">${[['all',L('Tất cả bài C1','All C1 lessons')+' ('+all.length+')'],['done',L('Chỉ bài đã làm','Lessons I have done')+' ('+doneN+')']].map(([k,v])=>`<button data-gmsrc="${k}" aria-pressed="${G.src===k}">${v}</button>`).join('')}</div>
  <div class="rgrid" style="margin-top:12px">${Object.entries(MODES).map(([k,m])=>`<button data-gmmode="${k}"><span class="rtop"><span>${m.ic}</span><span>${typeof best[k]==='number'?L('Kỷ lục ','Best ')+best[k]:L('Chưa chơi','Not played')}</span></span><b>${L(...m.t)}</b><small>${L(...m.d)}</small></button>`).join('')}</div></div>`}

function pickOpts(item,list,field){const same=list.filter(x=>x.k!==item.k&&(x.n>1)===(item.n>1)&&x[field]!==item[field]);const pool2=same.length>=3?same:list.filter(x=>x.k!==item.k);const other=shuffle(pool2.filter(x=>x.lid!==item.lid)).concat(shuffle(pool2.filter(x=>x.lid===item.lid)));const out=[],seen=new Set([item[field].toLowerCase()]);for(const x of other){const v=x[field];if(seen.has(v.toLowerCase()))continue;seen.add(v.toLowerCase());out.push(v);if(out.length>=3)break}return shuffle([item[field],...out])}
function start(mode){stop();const {list}=source();G.mode=mode;G.i=0;G.sc=0;G.combo=0;G.right=0;G.missed=[];G.ans=null;G.done=false;G.added=false;G.errs=0;G.sel=null;
  if(mode==='match'){G.bi=0;G.boards=[];const pl=shuffle(list);for(let b=0;b<3;b++){const used=new Set(),bd=[];for(const x of pl){if(bd.length>=6)break;if(used.has(x.vi.toLowerCase())||G.boards.some(o=>o.includes(x)))continue;used.add(x.vi.toLowerCase());bd.push(x)}G.boards.push(bd)}newBoard();return draw()}
  const cand=mode==='cloze'?list.filter(x=>x.sent):list;G.qs=shuffle(cand).slice(0,10).map(x=>({x,o:pickOpts(x,cand,'k')}));nextQ()}
function nextQ(){G.ans=null;if(G.i>=G.qs.length)return finish();G.tl=G.mode==='cloze'?20:15;G.t0=Date.now();clearInterval(G.iv);G.iv=setInterval(tickQ,200);draw()}
function tickQ(){const bar=q('#gmBar');if(!bar){clearInterval(G.iv);return}const left=G.tl-(Date.now()-G.t0)/1000;bar.style.width=Math.max(0,left/G.tl*100)+'%';if(left<=0&&G.ans===null)answer(-1)}
function blankHTML(it){const re=rx(it.w);return esc(it.sent.replace(re,(m,a)=>a+'\u0000')).replace('\u0000','<span class="gmBlank">______</span>')}
function blankText(it){return it.sent.replace(rx(it.w),(m,a)=>a+'______')}
function answer(oi){if(G.ans!==null)return;clearInterval(G.iv);const cur=G.qs[G.i],ok=oi>=0&&cur.o[oi]===cur.x.k;G.ans=oi;
  if(ok){const left=Math.max(0,Math.round(G.tl-(Date.now()-G.t0)/1000));G.combo++;G.right++;G.sc+=10+Math.min(G.combo,5)*2+Math.round(left/2)}
  else{G.combo=0;G.missed.push(cur.x);if(window.BLOOM_MIST)try{window.BLOOM_MIST.add({cat:'c1',src:L('Trò chơi từ C1','C1 word game')+' · '+cur.x.lt,t:'mc',q:G.mode==='cloze'?blankText(cur.x):'“'+cur.x.en+'”',o:cur.o,a:cur.o.indexOf(cur.x.k),e:cur.x.k+' = '+cur.x.vi+(cur.x.sent&&G.mode!=='cloze'?' · '+cur.x.sent:''),y:oi>=0?cur.o[oi]:L('(hết giờ)','(time ran out)')})}catch(e){}}
  draw();const btn=q(`[data-gmopt="${oi}"]`)||q('#gmQ');if(ok)celebrate(btn);else shake(btn)}
function newBoard(){const bd=G.boards[G.bi]||[];G.board={L:shuffle(bd),R:shuffle(bd),ok:new Set()};G.sel=null;G.t0=Date.now();clearInterval(G.iv);G.iv=setInterval(()=>{const el=q('#gmClock');if(!el){clearInterval(G.iv);return}el.textContent=Math.floor((Date.now()-G.t0)/1000)+'s'},500)}
function matchPick(side,k){const bd=G.board;if(bd.ok.has(k))return;if(!G.sel||G.sel.side===side){G.sel={side,k};return draw()}
  const a=G.sel;G.sel=null;if(a.k===k){bd.ok.add(k);G.right++;draw();celebrate(cellM('R',k));
    if(bd.ok.size>=bd.L.length){const sec=(Date.now()-G.t0)/1000;clearInterval(G.iv);G.sc+=Math.max(20,Math.round(120-sec*2));G.bi++;if(G.bi>=G.boards.length)return setTimeout(finish,500);setTimeout(()=>{newBoard();draw()},600)}}
  else{G.errs++;G.sc=Math.max(0,G.sc-5);const x=pool().find(p=>p.k===(side==='L'?k:a.k));if(x&&!G.missed.includes(x))G.missed.push(x);draw();shake(cellM(side,k))}}
function finish(){clearInterval(G.iv);G.done=true;const S=st(),prev=S.c1.gm[G.mode];G.newBest=typeof prev!=='number'||G.sc>prev;if(G.newBest)S.c1.gm[G.mode]=G.sc;B.save();
  if(G.right>=(G.mode==='match'?12:6))B.awardOnce('c1gm'+G.mode,8+Math.round(G.right/2),'games');draw();if(G.newBest&&G.sc>0)celebrate(q('#gmEnd'))}
function addMissed(){const S=B.getS();S.words=S.words||[];let n=0;G.missed.forEach(x=>{if(S.words.some(w=>w&&w.w&&w.w.toLowerCase()===x.k.toLowerCase()))return;S.words.push({w:x.k,m:x.vi,e:x.en,x:x.sent||''});n++});B.save();G.added=true;draw();
  toast(n?L('Đã thêm '+n+' từ vào Ôn tập','Added '+n+' words to Review'):L('Các từ này đã có trong Ôn tập','These words are already in Review'))}

function playHTML(){const m=MODES[G.mode];const top=`<div class="row" style="justify-content:space-between;gap:8px"><span class="badge">${m.ic} ${L(...m.t)}</span><span class="row" style="gap:10px"><b>${L('Điểm','Score')}: ${G.sc}</b>${G.combo>1?`<span class="badge" style="background:var(--lav)">🔥 ${L('chuỗi','combo')} ${G.combo}</span>`:''}<button class="ghost" data-gmquit="1" style="height:auto;padding:4px 12px">${L('Thoát','Quit')}</button></span></div>`;
  if(G.done){const th=G.missed.length;return `<div class="card" id="gmEnd">${top}<h3 style="margin-top:12px">${G.newBest&&G.sc>0?L('Kỷ lục mới! ','New best! '):''}${L('Bạn được ','You scored ')}${G.sc} ${L('điểm','points')}</h3>
    <p class="muted">${G.mode==='match'?L('Nối đúng '+G.right+' cặp, sai '+G.errs+' lần.','Matched '+G.right+' pairs with '+G.errs+' mistakes.'):L('Đúng '+G.right+'/'+G.qs.length+' câu.','Correct: '+G.right+'/'+G.qs.length+'.')} ${L('Kỷ lục','Best')}: ${st().c1.gm[G.mode]}</p>
    ${th?`<h3 style="font-size:20px">${L('Từ cần ôn lại','Words to review')}</h3><div>${G.missed.map(x=>`<div class="wrow" style="gap:10px;padding:6px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap">${spk(x.k,1)}<span style="flex:1"><b>${esc(x.k)}</b> · ${esc(x.vi)}<span class="muted" style="display:block;font-size:15px">${esc(x.lt)}${x.sent?' · “'+esc(x.sent)+'”':''}</span></span></div>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="soft" data-gmadd="1" ${G.added?'disabled':''}>${G.added?L('Đã thêm vào Ôn tập','Added to Review'):L('Thêm các từ này vào Ôn tập','Add these words to Review')}</button></div>`:`<p>${L('Không sai từ nào. Tuyệt vời!','No mistakes at all. Excellent!')}</p>`}
    <div class="row" style="margin-top:14px;gap:8px"><button data-gmmode="${G.mode}">${L('Chơi lại','Play again')}</button><button class="ghost" data-gmquit="1">${L('Chọn trò khác','Choose another game')}</button></div></div>`}
  if(G.mode==='match'){const bd=G.board;const cell=(side,x)=>{const k=x.k,ok=bd.ok.has(k),sel=G.sel&&G.sel.side===side&&G.sel.k===k;return `<button data-gmm="${side}:${esc(k)}" class="${ok?'right':sel?'sel':''}" ${ok?'disabled':''}>${esc(side==='L'?k:x.vi)}</button>`};
    return `<div class="card">${top}<p class="muted" style="margin-top:10px">${L('Bàn ','Board ')}${G.bi+1}/${G.boards.length} · ${L('Chọn một từ, rồi chọn nghĩa của nó.','Pick a word, then its meaning.')} <b id="gmClock">0s</b></p>
      <div class="grid2 gmMatch"><div class="opts">${bd.L.map(x=>cell('L',x)).join('')}</div><div class="opts">${bd.R.map(x=>cell('R',x)).join('')}</div></div></div>`}
  const cur=G.qs[G.i],x=cur.x,a=G.ans;
  const prompt=G.mode==='cloze'?`<p class="gmSent">${blankHTML(x)}</p><p class="muted" style="margin:0;font-size:15px">${L('Từ bài: ','From: ')}${esc(x.lt)} · ${L('đáp án ở dạng gốc, trong câu có thể đã chia','answers are base forms; the sentence may use another form')}</p>`
    :`<p class="gmSent">“${esc(x.en)}”</p>`;
  const opts=`<div class="opts" style="margin-top:12px">${cur.o.map((o,i)=>{const cls=a===null?'':o===x.k?'right':i===a?'wrong':'';return `<button data-gmopt="${i}" class="${cls}" ${a!==null?'disabled':''}><span class="muted" style="font-size:14px">${i+1}</span> ${esc(o)}</button>`}).join('')}</div>`;
  const fb=a===null?'':`<div class="fb" style="margin-top:12px">${a>=0&&cur.o[a]===x.k?'✓ ':'✗ '}${a<0?L('Hết giờ. ','Time is up. '):''}<b>${esc(x.k)}</b>${G.mode==='cloze'&&x.form&&x.form.toLowerCase()!==x.k.toLowerCase()?' ('+L('trong câu: ','in the sentence: ')+esc(x.form)+')':''} · ${esc(x.vi)}${G.mode==='def'&&x.sent?`\n“${esc(x.sent)}”`:''}${G.mode==='cloze'?`\n${esc(x.en)}`:''}</div><div class="row" style="margin-top:10px;gap:8px">${spk(x.k,1)}<button id="gmNext">${G.i+1>=G.qs.length?L('Xem kết quả','See results'):L('Câu tiếp','Next')} ⏎</button></div>`;
  return `<div class="card">${top}<div class="row" style="justify-content:space-between;margin-top:10px"><span class="muted">${L('Câu ','Question ')}${G.i+1}/${G.qs.length}</span></div><div class="prog" style="margin:6px 0 12px"><i id="gmBar" style="width:${a===null?100:0}%"></i></div><div id="gmQ">${prompt}</div>${opts}${fb}</div>`}
function draw(){if(!box||!box.isConnected)return;const {note}=source();box.innerHTML=`<div id="c1Game">${G.mode?playHTML():homeHTML()}${!G.mode&&note&&G.src==='done'?`<p class="muted" style="margin-top:8px">${note}</p>`:''}</div>`}
function stop(){clearInterval(G.iv)}
function leave(){stop();if(G.mode&&!G.done){G.mode=null}}
function render(b){box=b;POOL=POOL&&POOL.length?POOL:null;if(G.mode&&!G.done&&G.mode!=='match'&&G.ans===null){G.t0=Date.now();clearInterval(G.iv);G.iv=setInterval(tickQ,200)}draw()}

document.addEventListener('click',e=>{if(!box||!box.contains(e.target))return;const b=e.target.closest('button');if(!b||!b.closest('#c1Game')||b.disabled)return;
  if(b.dataset.gmsrc){G.src=b.dataset.gmsrc;try{localStorage.setItem('bloom-c1gm-src',G.src)}catch(er){}return draw()}
  if(b.dataset.gmmode){start(b.dataset.gmmode);const c=q('#c1Game');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(b.dataset.gmquit){stop();G.mode=null;return draw()}
  if(b.dataset.gmopt!==undefined)return answer(+b.dataset.gmopt);
  if(b.id==='gmNext'){G.i++;return nextQ()}
  if(b.dataset.gmadd)return addMissed();
  if(b.dataset.gmm){const i=b.dataset.gmm.indexOf(':');return matchPick(b.dataset.gmm.slice(0,i),b.dataset.gmm.slice(i+1))}
});
document.addEventListener('keydown',e=>{if(!box||!box.isConnected||!G.mode||G.done||G.mode==='match'||location.hash!=='#c1')return;if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  if(G.ans===null&&/^[1-4]$/.test(e.key)){const i=+e.key-1;if(i<G.qs[G.i].o.length){e.preventDefault();answer(i)}}
  else if(G.ans!==null&&(e.key==='Enter'||e.key===' ')){e.preventDefault();G.i++;nextQ()}});
addEventListener('hashchange',()=>{if(location.hash!=='#c1')stop()});

window.C1_EXT=window.C1_EXT||{};
window.C1_EXT.game={render,leave,pool};
})();
