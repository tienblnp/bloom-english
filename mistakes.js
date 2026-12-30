/* Bloom English: one mistake notebook for the whole site.
   Every question answered wrong in lessons (Lên C1, Listening, Reading, Grammar), the monthly test and the
   practice tests is saved here and comes back on a spaced schedule (1, 3, 7, 14, 30 days).
   Other modules call window.BLOOM_MIST.add({cat,src,t,q,o,a,e,y}). Stored in localStorage 'bloom-mist'. */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate,shake}=B;
const KEY='bloom-mist',MINT=[0,1,3,7,14,30];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const T=x=>Array.isArray(x)?L(x[0],x[1]||x[0]):String(x==null?'':x);
const CATS=[['ai','Chấm và bài tập AI','AI marking and drills'],['c1','Lên C1','C1 track'],['test','Kiểm tra tháng','Monthly test'],['exam','Luyện thi','Exam prep'],['grammar','Ngữ pháp','Grammar'],['read','Đọc','Reading'],['listen','Nghe','Listening'],['write','Viết','Writing']];
const catName=c=>{const x=CATS.find(k=>k[0]===c);return x?L(x[1],x[2]):c};

let M={items:{},done:0};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.items)M=Object.assign(M,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}};
/* The practice-test notebook used to live inside 'bloom-exam'; move it here once. */
try{const raw=localStorage.getItem('bloom-exam');if(raw){const P=JSON.parse(raw);if(P&&P.mist&&typeof P.mist==='object'){
  Object.entries(P.mist).forEach(([id,m])=>{if(!M.items['exam|'+id])M.items['exam|'+id]=Object.assign({cat:'exam'},m,{src:(m.exn?m.exn+' · ':'')+(m.src||'')})});
  M.done=(M.done||0)+(P.mistDone||0);delete P.mist;delete P.mistDone;save();localStorage.setItem('bloom-exam',JSON.stringify(P))}}}catch(e){}

/* answer checking */
const deacc=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const contr=s=>s.replace(/can't|cannot/g,'can not').replace(/won't/g,'will not').replace(/n't/g,' not').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will').replace(/'m\b/g,' am');
const nrm=s=>contr(deacc(String(s).toLowerCase().replace(/[’‘`]/g,"'")).replace(/[.,!?;:"()“”]/g,' ').replace(/\s+/g,' ').trim());
const okGap=(got,arr)=>{const g=nrm(got);return !!g&&(Array.isArray(arr)?arr:[arr]).some(a=>nrm(a)===g)};
const isOk=(m,v)=>m.t==='gap'?okGap(v||'',m.a):v===m.a;
const ansText=m=>m.t==='mc'?T(m.o[m.a]):m.t==='gap'?T((Array.isArray(m.a)?m.a:[m.a])[0]):m.t==='tfng'?{T:'TRUE',F:'FALSE',NG:'NOT GIVEN'}[m.a]:m.t==='yn'?{Y:'YES',N:'NO',NG:'NOT GIVEN'}[m.a]:String(m.a);

function add(sn){if(!sn||sn.q==null||sn.a==null)return;const cat=sn.cat||'other';const id=(cat+'|'+(Array.isArray(sn.src)?sn.src[0]:sn.src||'')+'|'+(Array.isArray(sn.q)?sn.q[0]:sn.q)).slice(0,300);const m=M.items[id];
  if(m){m.box=1;m.due=addDays(1);m.n=(m.n||1)+1;if(sn.y!=null)m.y=sn.y;m.at=Date.now()}else M.items[id]=Object.assign({},sn,{cat,box:1,due:addDays(1),n:1,at:Date.now()});save();if(VIEW_ON())render()}
const list=c=>Object.entries(M.items).filter(([k,m])=>!c||c==='all'||m.cat===c);
const due=c=>list(c).filter(([k,m])=>m.due<=today());

/* Grammar mistakes link back to the matching lesson of the grammar course. */
function lesson(m){if(!m||m.cat!=='grammar')return null;if(m.g&&window.GR_TITLE&&window.GR_TITLE(m.g))return {id:m.g,sure:1};
  try{return window.GR_GUESS?window.GR_GUESS(m.src,T(m.q)+' '+ansText(m)):null}catch(e){return null}}
const lessonBtn=(m,small)=>{const g=lesson(m);if(!g)return '';return `<button class="${small?'ghost mLes':'soft'}" data-mles="${esc(g.id)}">📖 ${g.sure?L('Học lại bài','Revisit the lesson'):L('Bài có thể liên quan','Related lesson')}: ${esc(window.GR_TITLE(g.id))}</button>`};
/* Source line without repeating the part name ("Đọc · Đọc · …"), and list text cut at a word with "…". */
const srcLine=m=>{const c=catName(m.cat),s=T(m.src).trim();return !s?c:s.toLowerCase().startsWith(c.toLowerCase())?s:c+' · '+s};
const short=t=>{t=String(t);if(t.length<=170)return t;const c=t.slice(0,160),i=c.lastIndexOf(' ');return (i>110?c.slice(0,i):c).replace(/[\s,.;:]+$/,'')+' …'};
/* ---------- UI ---------- */
const root=document.getElementById('mistRoot');
const VIEW_ON=()=>!!root&&location.hash==='#mist';
const U={f:'all',rv:null};
function chips(){const all=list();const cs=CATS.filter(([c])=>all.some(([k,m])=>m.cat===c));if(!cs.length)return '';
  return `<div class="tabs" role="group" aria-label="${L('Lọc theo phần','Filter by part')}"><button data-mf="all" aria-pressed="${U.f==='all'}">${L('Tất cả','All')} (${all.length})</button>${cs.map(([c,v,e])=>`<button data-mf="${c}" aria-pressed="${U.f===c}">${L(v,e)} (${list(c).length})</button>`).join('')}</div>`}
function qHTML(){const rv=U.rv,id=rv.ids[rv.i],m=M.items[id];if(!m)return '';const v=rv.v,an=rv.done;
  let h=`<div class="mQ card"><p class="muted">${rv.i+1}/${rv.ids.length} · ${esc(srcLine(m))} · ${L('hộp','box')} ${m.box}/5</p>`;
  if(m.ins)h+=`<p><b>${esc(T(m.ins))}</b></p>`;
  h+=`<p class="mQt">${esc(T(m.q))}</p>`;
  if(m.t==='mc')h+=`<div class="opts">${m.o.map((o,j)=>`<button data-mv="${j}" class="${an?(j===m.a?'right':(v===j?'wrong':'')):''}" ${an?'disabled':''}>${esc(T(o))}</button>`).join('')}</div>`;
  else if(m.t==='tfng'||m.t==='yn'){const ch=m.t==='yn'?[['Y','YES'],['N','NO'],['NG','NOT GIVEN']]:[['T','TRUE'],['F','FALSE'],['NG','NOT GIVEN']];h+=`<div class="opts mTri">${ch.map(c=>`<button data-mv="${c[0]}" class="${an?(c[0]===m.a?'right':(v===c[0]?'wrong':'')):''}" ${an?'disabled':''}>${c[1]}</button>`).join('')}</div>`}
  else if(m.t==='match')h+=`<div>${m.opts.map(o=>`<div><b>${esc(o[0])}</b> ${esc(o[1])}</div>`).join('')}</div><div class="opts mTri">${m.opts.map(o=>`<button data-mv="${esc(o[0])}" class="${an?(o[0]===m.a?'right':(v===o[0]?'wrong':'')):''}" ${an?'disabled':''}>${esc(o[0])}</button>`).join('')}</div>`;
  else h+=`<div class="row" style="flex-wrap:nowrap"><input id="mGapIn" value="${esc(v||'')}" ${an?'disabled':''} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L('Gõ đáp án','Type your answer')}"><button data-mcheck ${an?'hidden':''}>${L('Kiểm tra','Check')}</button></div>`;
  if(an)h+=`<p class="mFb ${rv.ok?'ok':'no'}"><b>${rv.ok?L('Đúng rồi!','Correct!'):L('Chưa đúng.','Not quite.')}</b> ${L('Đáp án','Answer')}: <b>${esc(ansText(m))}</b>${m.e?(/[.!?]$/.test(ansText(m))?' ':'. ')+esc(T(m.e)):''}${!rv.ok&&m.y!=null&&m.y!==''?`<br><span class="muted">${L('Lần trước bạn trả lời','Last time you answered')}: ${esc(T(m.y))}</span>`:''}</p>${!rv.ok?`<div class="row" style="margin-bottom:8px">${lessonBtn(m)}</div>`:''}<div class="row"><button data-mnext>${rv.i<rv.ids.length-1?L('Câu tiếp','Next'):L('Xong','Finish')} →</button><button class="ghost" data-mstop>${L('Dừng ôn','Stop')}</button></div>`;
  return h+'</div>'}
function render(){if(!root)return;const all=list(U.f),d=due(U.f);
  let h=`<div class="exMStats mStats"><div><b>${due().length}</b><span>${L('đến hạn hôm nay','due today')}</span></div><div><b>${list().length}</b><span>${L('đang theo dõi','in notebook')}</span></div><div><b>${M.done||0}</b><span>${L('đã nắm vững','mastered')}</span></div></div>`;
  h+=chips();
  if(U.rv&&U.rv.ids.length){root.innerHTML=h+qHTML();const inp=root.querySelector('#mGapIn');if(inp&&!U.rv.done){inp.focus();inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();answer(inp.value)}}}return}
  if(U.rv&&U.rv.fin)h+=`<div class="card mFin"><b>${U.rv.fin.ok}/${U.rv.fin.n}</b> ${L('câu đúng trong lượt ôn này','correct this round')}</div>`;
  h+=`<div class="row" style="margin:6px 0 18px">${d.length?`<button data-mstart="due">${L('Ôn câu đến hạn','Review due questions')} (${Math.min(20,d.length)})</button>`:`<span class="badge">${L('Không có câu nào đến hạn hôm nay','Nothing due today')}</span>`}${all.length?`<button class="ghost" data-mstart="all">${L('Ôn ngẫu nhiên','Random review')} (${Math.min(20,all.length)})</button>`:''}</div>`;
  if(all.length){h+=`<div class="card"><h3 style="font-size:21px">${L('Danh sách câu sai','Saved questions')}</h3><div class="mList">${all.sort((a,b)=>a[1].due<b[1].due?-1:a[1].due>b[1].due?1:b[1].at-a[1].at).slice(0,300).map(([k,m])=>`<div class="mRow"><div><span class="muted mSrc">${esc(srcLine(m))}</span><span class="mTxt">${esc(short(T(m.q)))}</span>${lessonBtn(m,1)}<span class="muted mMeta">${L('Sai','Wrong')} ${m.n||1} ${L('lần','time'+((m.n||1)>1?'s':''))} · ${m.due<=today()?L('ôn hôm nay','due today'):L('ôn ngày ','due ')+m.due.split('-').reverse().slice(0,2).join('/')}</span></div><button class="ghost" data-mdel="${esc(k)}" aria-label="${L('Xóa câu này','Remove')}">✕</button></div>`).join('')}</div></div>`}
  else h+=`<div class="card"><p class="muted" style="margin:0">${L('Chưa có câu sai nào ở đây. Làm bài ở Lên C1, Nghe, Đọc, Ngữ pháp, Luyện thi hoặc Kiểm tra tháng; câu nào sai sẽ tự vào sổ.','No mistakes saved here yet. Do lessons in C1 track, Listening, Reading, Grammar, Exam prep or the monthly test; anything you get wrong lands here.')}</p></div>`;
  root.innerHTML=h}
function answer(v){const rv=U.rv;if(!rv||rv.done)return;const id=rv.ids[rv.i],m=M.items[id];if(!m)return;rv.v=v;rv.done=true;rv.ok=isOk(m,v);if(rv.ok)rv.cnt++;
  if(rv.ok){if(m.box>=5){delete M.items[id];M.done=(M.done||0)+1}else{m.box++;m.due=addDays(MINT[m.box])}}else{m.box=1;m.due=addDays(1);m.n=(m.n||1)+1;if(m.t==='gap')m.y=v}
  save();render();const fb=root.querySelector('.mFb');rv.ok?celebrate(fb):shake(fb)}
function next(){const rv=U.rv;rv.i++;rv.done=false;rv.v=undefined;while(rv.i<rv.ids.length&&!M.items[rv.ids[rv.i]])rv.i++;
  if(rv.i>=rv.ids.length){const f={ok:rv.cnt,n:rv.ids.length};U.rv={ids:[],fin:f};if(f.n&&f.ok>=Math.ceil(f.n*.7))B.award&&B.award(Math.min(20,f.ok*2),'read')}render();scrollTo({top:root.offsetTop-90})}
if(root){
root.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.mf){U.f=t.dataset.mf;if(U.rv&&!U.rv.ids.length)U.rv=null;render();return}
  if(t.dataset.mstart){const pool=(t.dataset.mstart==='due'?due(U.f):list(U.f)).map(x=>x[0]);const s=B.shuffle(pool).slice(0,20);U.rv={ids:s,i:0,done:false,cnt:0};render();return}
  if(t.dataset.mv!==undefined){const m=M.items[U.rv.ids[U.rv.i]];answer(m.t==='mc'?+t.dataset.mv:t.dataset.mv);return}
  if(t.dataset.mcheck!==undefined){const inp=root.querySelector('#mGapIn');if(inp&&inp.value.trim())answer(inp.value);return}
  if(t.dataset.mles){if(window.GR_OPEN)window.GR_OPEN(t.dataset.mles);return}
  if(t.dataset.mnext!==undefined)return next();
  if(t.dataset.mstop!==undefined){U.rv=null;render();return}
  if(t.dataset.mdel){delete M.items[t.dataset.mdel];save();render();toast(L('Đã xóa câu khỏi sổ','Removed from the notebook'));return}
});
addEventListener('hashchange',()=>{if(VIEW_ON())render()});
}
/* One answer from the shared review page (review.js): same schedule as in the notebook. */
function grade(id,v){const m=M.items[id];if(!m)return null;const ok=isOk(m,v),r={ok,ans:ansText(m),e:m.e?T(m.e):'',y:m.y!=null?T(m.y):''};
  if(ok){if(m.box>=5){delete M.items[id];M.done=(M.done||0)+1}else{m.box++;m.due=addDays(MINT[m.box])}}else{m.box=1;m.due=addDays(1);m.n=(m.n||1)+1;if(m.t==='gap')m.y=v}
  save();return r}
/* Questions missed in the last n days, for the weekly report (coach.js). */
const recent=n=>{const t=Date.now()-n*864e5;return list().map(([k,m])=>m).filter(m=>m.at>=t).sort((a,b)=>(b.n||1)-(a.n||1)||b.at-a.at).map(m=>({cat:m.cat,src:T(m.src),q:T(m.q),a:ansText(m),y:m.y!=null?T(m.y):'',n:m.n||1,les:(lesson(m)||{}).id||''}))};
window.BLOOM_MIST={ids:()=>due().sort((a,b)=>a[1].due<b[1].due?-1:1).map(x=>x[0]),get:id=>M.items[id],cat:catName,text:T,grade,recent,lessonBtn,add,due:c=>due(c).length,count:c=>list(c).length,stats:()=>({n:list().length,done:M.done||0,due:due().length}),render};
window.MIST_PLAN=()=>{const n=list().length,d=due().length;
  return `<a href="#mist" class="${n&&!d?'done':''}"><span class="tick">${n&&!d?'✓':d?'!':''}</span><b>${L('Sổ lỗi sai','Mistakes')}</b><span class="muted">${d?L(d+' câu đến hạn ôn',d+' questions due'):n?L('Đã ôn xong hôm nay','All caught up today'):L('Câu làm sai sẽ vào đây','Questions you get wrong land here')}</span></a>`};
render();
if(B.renderHome)try{B.renderHome()}catch(e){}
})();
