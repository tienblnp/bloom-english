/* Bloom English: tap any word in a reading text or transcript to hear it and save it to the spaced review (Ôn tập).
   Saved words go into S.words {w, m (Vietnamese), e (English), x (the sentence it came from)}, which the
   SM-2 review schedules from today. Works in: reading library (#art), listening transcript (#lScript),
   long C1 texts (.c1art) and practice-test passages and transcripts (not during a timed mock). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast}=B;
const SEL='#art, #lScript, .c1art, .exPassage, .exScript, .tapText';
const OFF='bloom-tap-off';
const on=()=>{try{return localStorage.getItem(OFF)!=='1'}catch(e){return true}};
const setOn=v=>{try{v?localStorage.removeItem(OFF):localStorage.setItem(OFF,'1')}catch(e){}hints()};
const lc=s=>String(s).replace(/’/g,"'").toLowerCase();

/* ---------- meaning lookup ---------- */
let IDX=null;
function index(){if(IDX)return IDX;IDX=new Map();const put=(w,vi,en,src)=>{const k=lc(w).trim();if(!k||IDX.has(k))return;IDX.set(k,{w:String(w).trim(),vi:vi||'',en:en||'',src})};
  (B.VOC||[]).forEach((v,i)=>put(v.w,v.vi,v.en,'voc:'+i));
  Object.values(window.EXAM_VOCAB||{}).forEach(g=>(g.items||[]).forEach(x=>put(x[0],x[2],x[3]&&!/[.!?]$/.test(x[3])?x[3]:'','ev')));
  (window.C1_LESSONS||[]).forEach(l=>(l.v||[]).forEach(v=>{const w=String(v[0]).replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+sth\b|\s+sb\b|\s+something\b|\s+someone\b/g,'').trim();put(w,v[1],v[2],'c1');if(/^\S+$/.test(w)===false){const head=w.split(/\s+/)[0];if(head.length>3)put(head,v[1],v[2],'c1')}}));
  (window.C2_VOCAB||[]).forEach(v=>put(v.w,v.vi,v.en,'c2'));
  (window.C2_LESSONS||[]).forEach(l=>(l.v||[]).forEach(v=>{const w=String(v[0]).replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+sth\b|\s+sb\b|\s+something\b|\s+someone\b/g,'').trim();put(w,v[1],v[2],'c2');if(/^\S+$/.test(w)===false){const head=w.split(/\s+/)[0];if(head.length>3)put(head,v[1],v[2],'c2')}}));
  const RD=window.READ_DICT||{};Object.keys(RD).forEach(k=>put(k,RD[k],'','rd'));
  const D2=window.BLOOM_DICT2||{};Object.keys(D2).forEach(k=>put(k,D2[k],'','d2'));
  return IDX}
function stems(w){const o=[w],add=x=>{if(x&&x.length>1&&!o.includes(x))o.push(x)};
  if(/ies$/.test(w))add(w.slice(0,-3)+'y');if(/es$/.test(w))add(w.slice(0,-2));if(/s$/.test(w)&&!/ss$/.test(w))add(w.slice(0,-1));
  if(/ied$/.test(w))add(w.slice(0,-3)+'y');if(/ed$/.test(w)){add(w.slice(0,-2));add(w.slice(0,-1));const b=w.slice(0,-2);if(/(.)\1$/.test(b))add(b.slice(0,-1))}
  if(/ing$/.test(w)){const b=w.slice(0,-3);add(b);add(b+'e');if(/(.)\1$/.test(b))add(b.slice(0,-1))}
  if(/ly$/.test(w)){add(w.slice(0,-2));if(/ily$/.test(w))add(w.slice(0,-3)+'y')}
  if(/ers?$/.test(w))add(w.replace(/ers?$/,''));if(/est$/.test(w))add(w.slice(0,-3));
  if(/'s$/.test(w))add(w.slice(0,-2));
  if(/ier$/.test(w))add(w.slice(0,-3)+'y');if(/iest$/.test(w))add(w.slice(0,-4)+'y');
  if(/er$/.test(w)){add(w.slice(0,-1));const b=w.slice(0,-2);if(/(.)\1$/.test(b))add(b.slice(0,-1))}
  if(/est$/.test(w)){add(w.slice(0,-2));const b=w.slice(0,-3);if(/(.)\1$/.test(b))add(b.slice(0,-1))}
  if(/ae$/.test(w))add(w.slice(0,-1));if(/ses$/.test(w))add(w.slice(0,-3)+'sis');
  return o}
function lookup(word,el){const ix=index(),k=lc(word);
  let hint=null;const h=el&&el.closest&&el.closest('[data-vi],mark.kv,[data-m]');
  if(h){if(h.matches('mark.kv'))hint={vi:h.title||h.dataset.vi||'',en:''};else if(h.dataset.m)hint={vi:h.dataset.m,en:h.dataset.e||''};else hint={vi:h.dataset.vi||'',en:''}}
  if(ix.has(k)){const r=Object.assign({},ix.get(k));if(hint&&!r.vi)r.vi=hint.vi;return {base:r.w,form:word,vi:r.vi||(hint&&hint.vi)||'',en:r.en||(hint&&hint.en)||'',src:r.src}}
  for(const s of stems(k).slice(1))if(ix.has(s)){const r=ix.get(s);return {base:r.w,form:word,vi:hint&&hint.vi||r.vi,en:hint&&hint.en||r.en,src:r.src,stem:true}}
  if(/^\p{Lu}\p{Ll}+$/u.test(word)&&!ix.has(k))return {base:word,form:word,vi:hint&&hint.vi||'',en:'',src:'',name:true};
  return {base:k,form:word,vi:hint&&hint.vi||'',en:hint&&hint.en||'',src:''}}

/* ---------- word under the finger ---------- */
const isL=c=>/[\p{L}'’-]/u.test(c);
function wordAt(e){
  const w=e.target.closest&&e.target.closest('.w,mark.kv');if(w&&/^[\p{L}'’ -]+$/u.test(w.textContent.trim()))return {text:w.textContent.trim(),node:w,el:w};
  let node,off;
  if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(e.clientX,e.clientY);if(!r)return null;node=r.startContainer;off=r.startOffset}
  else if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(e.clientX,e.clientY);if(!p)return null;node=p.offsetNode;off=p.offset}
  if(!node||node.nodeType!==3)return null;const t=node.textContent;let a=off,b=off;
  while(a>0&&isL(t[a-1]))a--;while(b<t.length&&isL(t[b]))b++;
  let word=t.slice(a,b).replace(/^['’-]+|['’-]+$/g,'');if(!/\p{L}{2,}/u.test(word))return null;
  /* make sure the finger is really on the word, not beside it */
  try{const rg=document.createRange();rg.setStart(node,a);rg.setEnd(node,b);const bx=rg.getBoundingClientRect();if(bx.width&&(e.clientX<bx.left-6||e.clientX>bx.right+6||e.clientY<bx.top-6||e.clientY>bx.bottom+6))return null}catch(er){}
  const lead=t.slice(a,b).search(/[^'’-]/);return {text:word,node,el:node.parentElement,a:a+Math.max(0,lead)}}
function sentenceOf(el,word){const blk=el&&el.closest?el.closest('p,li,div,.script'):null;const txt=String(blk?blk.textContent:'').replace(/\s+/g,' ').trim();if(!txt)return '';
  const re=new RegExp('(^|[^\\p{L}])'+word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=[^\\p{L}]|$)','iu');
  const ss=txt.match(/[^.!?]+[.!?]+["'”’)]*|[^.!?]+$/g)||[txt];const s=(ss.find(x=>re.test(x))||'').trim();return s.length>260?s.slice(0,257)+'…':s}

/* ---------- saved state ---------- */
function savedAs(w){const S=B.getS(),k=lc(w);if((S.words||[]).some(x=>x&&x.w&&lc(x.w)===k))return 'words';const VOC=B.VOC||[];if((S.learned||[]).some(i=>VOC[i]&&lc(VOC[i].w)===k))return 'learned';return ''}
function save(w,vi,en,x){const S=B.getS();S.words=S.words||[];if(savedAs(w))return false;S.words.push({w,m:vi||'',e:en||'',x:x||'',d:new Date().toISOString().slice(0,10),src:'tap'});B.save();try{B.renderHome&&B.renderHome()}catch(e){}
  try{window.BLOOM_HIST&&BLOOM_HIST.mark()}catch(e){}return true}

/* ---------- popup ---------- */
const box=document.createElement('div');box.className='tapPop';box.setAttribute('role','dialog');box.hidden=true;document.body.appendChild(box);
let cur=null;
function close(){box.hidden=true;cur=null;document.querySelectorAll('.tapOn').forEach(x=>x.classList.remove('tapOn'))}
function draw(){if(!cur)return;const c=cur,sv=savedAs(c.base);
  box.innerHTML=`<div class="tapHead"><b>${esc(c.base)}</b>${c.stem&&lc(c.form)!==lc(c.base)?`<span class="muted"> (${esc(c.form)})</span>`:''}<button class="tapX" data-t="x" aria-label="${L('Đóng','Close')}">×</button></div>
  ${c.vi?`<p class="tapVi">${esc(c.vi)}</p>`:''}${c.en?`<p class="tapEn muted">${esc(c.en)}</p>`:''}
  ${!c.vi&&!sv?`<input class="tapIn" data-t="vi" placeholder="${L('Ghi nghĩa tiếng Việt (không bắt buộc)','Your own meaning (optional)')}" value="${esc(c.my||'')}">`:''}
  <div class="row tapBtns"><button class="soft" data-t="say">🔊 ${L('Nghe','Listen')}</button>${sv?`<button disabled>✓ ${L('Đã có trong Ôn tập','Already in Review')}</button>`:`<button data-t="save">＋ ${L('Lưu vào Ôn tập','Save to Review')}</button>`}</div>
  <div class="tapFoot"><a href="https://translate.google.com/?sl=en&tl=vi&op=translate&text=${encodeURIComponent(c.base)}" target="_blank" rel="noopener">${L('Tra Google Dịch','Google Translate')}</a> · <a href="#" data-t="off">${L('Tắt chạm từ','Turn off word tap')}</a></div>`}
function place(r){box.hidden=false;const w=box.offsetWidth,h=box.offsetHeight;let x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(innerWidth-w-8,x));let y=r.bottom+10;if(y+h>innerHeight-8)y=Math.max(70,r.top-h-10);box.style.left=x+'px';box.style.top=y+'px'}
function open(hit){tipHide();y0=scrollY;document.querySelectorAll('.wtip.on').forEach(t=>t.classList.remove('on'));const info=lookup(hit.text,hit.el);cur=Object.assign(info,{ctx:sentenceOf(hit.el,hit.text)});
  /* a name in the middle of a sentence keeps its capital letter */
  if(!info.src&&/^\p{Lu}\p{Ll}/u.test(hit.text)&&cur.ctx&&!cur.ctx.replace(/^[^\p{L}]*(\p{L}+:\s*)?/u,'').startsWith(hit.text))cur.base=hit.text;draw();
  let r;if(hit.node.nodeType===3){const rg=document.createRange(),t=hit.node.textContent,i=t.indexOf(hit.text);try{rg.setStart(hit.node,Math.max(0,i));rg.setEnd(hit.node,Math.max(0,i)+hit.text.length);r=rg.getBoundingClientRect()}catch(e){}}
  else{hit.node.classList.add('tapOn');r=hit.node.getBoundingClientRect()}
  place(r||{left:innerWidth/2,width:0,top:innerHeight/2,bottom:innerHeight/2})}
const sayText=c=>{const ix=index().get(lc(c.base));return ix&&ix.src.startsWith('voc:')?ix.w:lc(c.base)};
box.addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(!t||!cur)return;const a=t.dataset.t;
  if(a==='x'){close();return}
  if(a==='say'){B.speak([{t:sayText(cur),v:'airy'}],.9);return}
  if(a==='off'){e.preventDefault();setOn(false);close();toast(L('Đã tắt chạm từ. Bật lại ở dòng gợi ý phía trên bài đọc.','Word tap is off. Turn it back on above the text.'));return}
  if(a==='save'){const inp=box.querySelector('.tapIn');const vi=cur.vi||(inp&&inp.value.trim())||'';if(save(cur.base,vi,cur.en,cur.ctx)){toast(L('Đã lưu "','Saved "')+cur.base+L('" vào Ôn tập, ôn lần đầu hôm nay','" to Review, first review today'));B.chime&&B.chime()}draw();return}});
box.addEventListener('input',e=>{if(e.target.dataset.t==='vi'&&cur)cur.my=e.target.value});
document.addEventListener('click',e=>{
  if(box.contains(e.target))return;
  const area=e.target.closest&&e.target.closest(SEL);
  if(!area||!on()){if(!box.hidden)close();return}
  if(e.target.closest('button:not(.w),a,input,textarea,select,label,summary,.exGapBox,.g'))return;
  if(area.closest('.exPassage,.exScript')&&window.EXAM_MOCK_ON&&EXAM_MOCK_ON())return;
  const sel=window.getSelection&&getSelection();if(sel&&!sel.isCollapsed&&String(sel).trim())return;
  const hit=wordAt(e);if(!hit){if(!box.hidden)close();return}
  e.stopPropagation();open(hit)},true);
let y0=0;addEventListener('scroll',()=>{if(!box.hidden&&cur&&Math.abs(scrollY-y0)>80)close()},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});

/* ---------- pointing at a word on a computer shows its meaning (mouse or trackpad only) ---------- */
const tip=document.createElement('div');tip.className='tapTip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.appendChild(tip);
const canHover=()=>{try{return matchMedia('(hover: hover) and (pointer: fine)').matches}catch(e){return false}};
const HL=(window.CSS&&CSS.highlights&&window.Highlight)?CSS.highlights:null;
let hv={key:'',t:0};
function tipHide(){tip.hidden=true;hv.key='';clearTimeout(hv.t);if(HL)HL.delete('tapHover')}
function rangeOf(hit){if(hit.node.nodeType!==3)return null;const t=hit.node.textContent;let i=hit.a!=null?hit.a:t.indexOf(hit.text);if(i<0)return null;try{const r=document.createRange();r.setStart(hit.node,i);r.setEnd(hit.node,i+hit.text.length);return r}catch(e){return null}}
function tipShow(hit){const info=lookup(hit.text,hit.el),r=hit.node.nodeType===3?rangeOf(hit):null;let bx=null;try{bx=(r||hit.node).getBoundingClientRect()}catch(e){}if(!bx||!bx.getBoundingClientRect&&bx.width==null)bx=hit.el.getBoundingClientRect();
  const ctx=sentenceOf(hit.el,hit.text);let name=info.name;if(name&&ctx&&ctx.replace(/^[^\p{L}]*(\p{L}+:\s*)?/u,'').startsWith(hit.text))name=false;
  tip.innerHTML=`<b>${esc(name?hit.text:info.base)}</b>${info.vi?' '+esc(info.vi):name?` <i>${L('tên riêng','a name')}</i>`:` <i>${L('chưa có nghĩa, bấm để tra và lưu','no meaning yet, click to look up and save')}</i>`}`;
  tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight;let x=bx.left+bx.width/2-w/2;x=Math.max(8,Math.min(innerWidth-w-8,x));let y=bx.top-h-8;if(y<64)y=bx.bottom+8;tip.style.left=x+'px';tip.style.top=y+'px';
  if(HL&&r){try{HL.set('tapHover',new Highlight(r))}catch(e){}}}
document.addEventListener('mousemove',e=>{
  if(!canHover()||!on()||!box.hidden&&cur)return;
  const area=e.target.closest&&e.target.closest(SEL);
  if(!area||e.target.closest('button,a,input,textarea,select,summary,.g')||(area.matches('#art')&&e.target.closest('.w'))||(area.closest('.exPassage,.exScript')&&window.EXAM_MOCK_ON&&EXAM_MOCK_ON())){if(hv.key)tipHide();return}
  const m=e.target.closest('mark.kv[title]');if(m){m.dataset.vi=m.title;m.removeAttribute('title')}
  const hit=wordAt(e);if(!hit){if(hv.key)tipHide();return}
  const key=hit.text+'|'+(hit.node.nodeType===3?hit.a:'el');if(key===hv.key&&hv.node===hit.node)return;
  if(!tip.hidden)tip.hidden=true;if(HL)HL.delete('tapHover');hv.key=key;hv.node=hit.node;clearTimeout(hv.t);hv.t=setTimeout(()=>tipShow(hit),280)},{passive:true});
document.addEventListener('mouseout',e=>{if(!e.relatedTarget||!(e.relatedTarget.closest&&e.relatedTarget.closest(SEL)))tipHide()});
addEventListener('scroll',()=>{if(hv.key)tipHide()},{passive:true});

/* ---------- a hint line above the texts, with the on/off switch ---------- */
function hints(){document.querySelectorAll('#art, .c1art').forEach(a=>{let h=a.previousElementSibling;if(!h||!h.classList||!h.classList.contains('tapHint')){h=document.createElement('p');h.className='tapHint muted';a.parentNode.insertBefore(h,a)}
  h.innerHTML=on()?`👆 ${L('Chạm vào một từ bất kỳ để nghe và lưu vào Ôn tập.','Tap any word to hear it and save it to Review.')} <a href="#" data-tap="off">${L('Tắt','Turn off')}</a>`:`${L('Chạm từ đang tắt.','Word tap is off.')} <a href="#" data-tap="on">${L('Bật lại','Turn on')}</a>`})}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-tap]');if(!a)return;e.preventDefault();setOn(a.dataset.tap==='on')});
new MutationObserver(()=>{if(document.querySelector('.c1art')&&!document.querySelector('.c1art').previousElementSibling?.classList.contains('tapHint'))hints()}).observe(document.body,{childList:true,subtree:true});
hints();
window.BLOOM_TAP={on,setOn,lookup,stems,savedAs,save,close};
})();
