/* Bloom English: tab Luyện thi (IELTS, VSTEP, Cambridge C1 Advanced, C2 Proficiency). Dùng window.BLOOM và window.EXAM_DATA. */
(function(){
const B=window.BLOOM,D=window.EXAM_DATA||{},PL=window.EXAM_PLACE||[];
const root=document.getElementById('exRoot');
if(!B||!root)return;
const {L,esc,tr,celebrate,shake,toast,speak}=B;
const EXS=['ielts','vstep','cae','cpe'].filter(k=>D[k]);
const CAM=k=>k==='cae'||k==='cpe';
/* word range shown for a writing task: "240–280" when the task has a max, else the C1 range or "+" */
const wRng=w=>w&&w.max?'–'+w.max:CAM(P.ex)?'–260':'+';
const KEY='bloom-exam';
let P={ex:'ielts',tab:'ov',best:{},place:null,t:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)P=Object.assign(P,s)}catch(e){}
const saveP=()=>{try{localStorage.setItem(KEY,JSON.stringify({ex:P.ex,tab:P.tab,best:P.best,place:P.place,t:P.t,hist:P.hist,qt:P.qt,plan:P.plan,mocks:P.mocks}))}catch(e){}};
const st={idx:{read:0,listen:0,write:0,speak:0,uoe:0},ans:{},graded:{},text:{},plays:{},real:false,showPlace:false,placeAns:{},placeDone:false,mock:null,fb:{},dict:{},dictR:{},flag:{},hl:{},cbt:false,rate:1,ldict:false};
if(!D[P.ex])P.ex=EXS[0];
if(!P.t||typeof P.t!=='object')P.t={};
EXS.forEach(k=>{const m=D[k];if(!m.tests)m.tests=[{reading:m.reading,listening:m.listening,writing:m.writing,speaking:m.speaking,uoe:m.uoe}]});
const TARGET=50;
const AV=k=>{const l=(window.EXAM_AVAIL||{})[k];if(Array.isArray(l)&&l.length)return l.slice().sort((a,b)=>a-b);const n=Math.max((window.EXAM_COUNT||{})[k]||0,D[k].tests.filter(Boolean).length);return Array.from({length:n},(_,i)=>i+1)};
const CNT=k=>AV(k).length;
const TI=()=>{const l=AV(P.ex),i=P.t[P.ex]||0;return l.includes(i+1)?i:l[0]-1};
const cur=()=>D[P.ex].tests[TI()];
const ex=()=>Object.assign({},D[P.ex],cur()||{});
const PX=()=>P.ex+':'+TI();
const loading={};
window.EXAM_ADD=(k,n,t)=>{if(D[k]){D[k].tests[n-1]=t}};
function ensure(){if(cur())return true;const k=P.ex+TI();if(loading[k]===undefined){loading[k]=1;const sc=document.createElement('script');sc.src='tests/'+P.ex+'-'+String(TI()+1).padStart(2,'0')+'.js';sc.onload=()=>{loading[k]=cur()?2:-1;render();if(P.tab==='read'||P.tab==='write')tmSet(curMins())};sc.onerror=()=>{loading[k]=-1;render()};document.head.appendChild(sc)}return false}

/* ---------- helpers ---------- */
const deacc=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const contr=s=>s.replace(/can't|cannot/g,'can not').replace(/won't/g,'will not').replace(/n't/g,' not').replace(/'d\b/g,' had');
const nrm=s=>contr(deacc(String(s).toLowerCase().replace(/[’‘`]/g,"'")).replace(/[.,!?;:"()]/g,' ').replace(/\s+/g,' ').trim());
const okGap=(got,arr)=>{const g=nrm(got);return !!g&&arr.some(a=>nrm(a)===g)};
const para=t=>String(t).split('\n\n').map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
function perm(key,n){let h=2166136261;for(const c of String(key))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=(Math.imul(h,1103515245)+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const pct=(r,t)=>t?Math.round(r/t*100):0;
function ieltsBand(p){const raw=p*40;const T=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4]];for(const [r,b] of T)if(raw>=r-0.001)return b;return 3.5}
function vstepScore(p){return Math.round(p*20)/2}
function vstepLevel(s){return s>=8.5?L('Bậc 5 (C1)','Level 5 (C1)'):s>=6?L('Bậc 4 (B2)','Level 4 (B2)'):s>=4?L('Bậc 3 (B1)','Level 3 (B1)'):L('Chưa đạt bậc 3','Below Level 3')}
function caeScale(p){const x=p*100;return Math.round(x<=60?Math.max(140,160+(x-40)):Math.min(210,180+(x-60)*0.75))}
function cpeScale(p){const x=p*100;return Math.round(x<=45?Math.max(160,180+(x-45)):x<=60?180+(x-45)*20/15:Math.min(230,200+(x-60)))}
function cpeGrade(s){return s>=220?'Grade A (C2)':s>=213?'Grade B (C2)':s>=200?'Grade C (C2)':s>=180?L('Chứng chỉ C1','C1 certificate'):L('Dưới C1','Below C1')}
const camScale=p=>P.ex==='cpe'?cpeScale(p):caeScale(p),camGrade=s=>P.ex==='cpe'?cpeGrade(s):caeGrade(s);
function caeGrade(s){return s>=200?'Grade A (C2)':s>=193?'Grade B (C1)':s>=180?'Grade C (C1)':s>=160?L('Chứng chỉ B2','B2 certificate'):L('Dưới B2','Below B2')}
function estimate(p){
  if(P.ex==='ielts'){const b=ieltsBand(p);return `IELTS ≈ ${b.toFixed(1)} · ${b>=7?'C1':b>=5.5?'B2':'B1'}`}
  if(P.ex==='vstep'){const s=vstepScore(p);return `VSTEP ≈ ${s.toFixed(1)}/10 · ${vstepLevel(s)}`}
  const c=camScale(p);return `Cambridge Scale ≈ ${c} · ${camGrade(c)}`;
}
const estNote=()=>L('Ước lượng theo tỉ lệ câu đúng, chỉ để tham khảo; đề thật có độ dài và thang quy đổi riêng.','Estimated from your percentage only; real tests have their own length and conversion.');

/* ---------- timer ---------- */
let tmI=null,tmEnd=0,tmLeft=0,tmRun=false,tmTotal=0;
function tmFmt(s){s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function tmPaint(){const el=document.getElementById('exClock');if(el){el.textContent=tmFmt(tmRun?(tmEnd-Date.now())/1000:tmLeft);el.classList.toggle('late',(tmRun?(tmEnd-Date.now()):tmLeft*1000)<=0&&tmTotal>0)}const b=document.getElementById('exTmBtn');if(b)b.textContent=tmRun?L('Tạm dừng','Pause'):L('Bấm giờ','Start timer')}
function tmSet(mins){clearInterval(tmI);tmRun=false;tmTotal=mins*60;tmLeft=tmTotal;tmPaint()}
function tmToggle(){if(tmRun){tmLeft=(tmEnd-Date.now())/1000;tmRun=false;clearInterval(tmI)}else{tmEnd=Date.now()+tmLeft*1000;tmRun=true;clearInterval(tmI);tmI=setInterval(()=>{tmPaint();if(tmEnd-Date.now()<=0&&tmRun){tmRun=false;tmLeft=0;clearInterval(tmI);tmPaint();toast(L('Hết giờ! Bạn vẫn có thể làm tiếp để luyện tập.','Time is up! You can keep going for practice.'))}},500)}tmPaint()}
const tmBar=mins=>`<div class="exTm"><span class="badge">${L('Thời gian gợi ý','Suggested time')}: ${mins} ${L('phút','min')}</span><span id="exClock" class="exClock">${tmFmt(tmLeft)}</span><button class="soft" id="exTmBtn" data-act="tm"></button><button class="ghost" data-act="tmReset">${L('Đặt lại','Reset')}</button></div>`;

/* ---------- question groups ---------- */
function groupHTML(g,gi,pre,graded,n0){
  let n=n0,h=`<div class="exGroup"><p class="exIns"><b>${esc(g.ins[0])}</b>${tr(esc(g.ins[1]))}</p>`;
  if(g.map)h+=`<div class="exChart">${mapSVG(g.map)}</div>`;
  if(g.type==='match'&&g.opts)h+=`<div class="exOpts">${g.opts.map(o=>`<div><b>${esc(o[0])}</b> ${esc(o[1])}</div>`).join('')}</div>`;
  g.items.forEach((it,i)=>{n++;const k=pre+':'+gi+':'+i,v=st.ans[k];let body='',res=null;
    if(g.type==='mc'){res=graded?(v===it.a):null;const pm=perm(k,it.o.length);it._pm=pm;body=`<div class="opts">${pm.map((j,d)=>`<button data-k="${k}" data-v="${j}" class="${graded?(j===it.a?'right':(v===j?'wrong':'')):(v===j?'sel':'')}" ${graded?'disabled':''}>${String.fromCharCode(65+d)}. ${esc(it.o[j])}</button>`).join('')}</div>`}
    else if(g.type==='tfng'||g.type==='yn'){const ch=g.type==='yn'?[['Y','YES'],['N','NO'],['NG','NOT GIVEN']]:[['T','TRUE'],['F','FALSE'],['NG','NOT GIVEN']];res=graded?(v===it.a):null;
      body=`<div class="exTri">${ch.map(c=>`<button data-k="${k}" data-v="${c[0]}" class="${graded?(c[0]===it.a?'right':(v===c[0]?'wrong':'')):(v===c[0]?'sel':'')}" ${graded?'disabled':''}>${c[1]}</button>`).join('')}</div>`}
    else if(g.type==='match'){res=graded?(v===it.a):null;body=`<select data-k="${k}" ${graded?'disabled':''}><option value="">—</option>${g.opts.map(o=>`<option value="${esc(o[0])}" ${v===o[0]?'selected':''}>${esc(o[0])}</option>`).join('')}</select>`}
    else if(g.type==='gap'){res=graded?okGap(v||'',it.a):null;const parts=String(it.q).split('___');
      body=`<p class="exGapQ">${esc(parts[0])}<input class="ginp" data-k="${k}" value="${esc(v||'')}" ${graded?'disabled':''} autocomplete="off" spellcheck="false" aria-label="${L('Câu','Question')} ${n}">${esc(parts[1]||'')}</p>`}
    const qtxt=g.type==='gap'?'':`<p class="exQ">${esc(it.q)}</p>`;
    h+=`<div class="exItem ${res===true?'ok':res===false?'bad':''}" data-qn="${n}"><span class="exN">${n}${st.cbtOn&&!graded?`<button class="exFlag ${st.flag[k]?'on':''}" data-act="flag" data-fk="${k}" aria-label="${L('Đánh dấu xem lại','Flag for review')}" aria-pressed="${!!st.flag[k]}">🚩</button>`:''}</span><div>${qtxt}${body}${graded?`<p class="exEx">${res?'✓':'✗'} ${L('Đáp án','Answer')}: <b>${esc(ansText(g,it))}</b>. ${esc(it.ex||'')}</p>`:''}</div></div>`});
  return {h:h+'</div>',n};
}
function ansText(g,it){if(g.type==='mc')return (it._pm?String.fromCharCode(65+it._pm.indexOf(it.a))+'. ':'')+it.o[it.a];if(g.type==='gap')return it.a[0];if(g.type==='tfng')return {T:'TRUE',F:'FALSE',NG:'NOT GIVEN'}[it.a];if(g.type==='yn')return {Y:'YES',N:'NO',NG:'NOT GIVEN'}[it.a];return it.a}
function gradeGroups(groups,pre){let r=0,t=0;groups.forEach((g,gi)=>g.items.forEach((it,i)=>{const v=st.ans[pre+':'+gi+':'+i];t++;
  if(g.type==='gap'?okGap(v||'',it.a):v===it.a)r++}));return {r,t}}
function countQ(groups){return groups.reduce((s,g)=>s+g.items.length,0)}

/* ---------- reading ---------- */
function passageHTML(p){let lab=0;return `<div class="exPassage">${p.paras.map(t=>{const m=/^\[(\d)\]$/.exec(t);if(m)return `<div class="exGapBox">${m[1]}</div>`;
  const lines=String(t).split('\n');const head=lines.length>1?`<b>${esc(lines[0])}</b><br>`:'';const body=esc(lines.length>1?lines.slice(1).join(' '):t);
  return `<p>${p.labels?`<span class="exPL">${String.fromCharCode(65+lab++)}</span>`:''}${head}${body}</p>`}).join('')}</div>`}
function setHTML(kind,item,pre,mock){
  const graded=!!st.graded[pre];let n=0,qs='';
  item.groups.forEach((g,gi)=>{const o=groupHTML(g,gi,pre,graded,n);qs+=o.h;n=o.n});
  const res=graded?resultHTML(gradeGroups(item.groups,pre)):'';
  const btns=mock?'':`<div class="row exAct">${graded?`<button class="ghost" data-act="redo" data-pre="${pre}">${L('Làm lại','Try again')}</button>`:`<button data-act="grade" data-pre="${pre}" data-kind="${kind}">${L('Nộp bài & chấm','Submit & check')}</button>`}</div>`;
  let left='';
  if(kind==='read'){const cbt=st.cbt&&!graded;
    const tog=`<label class="exChk" style="margin:0 0 8px"><input type="checkbox" data-act="cbt" ${st.cbt?'checked':''}> ${L('Giao diện thi trên máy (chia đôi màn hình, tô sáng, đánh dấu câu)','Computer-based view (split screen, highlight, flag)')}</label>`;
    if(cbt){st.cbtOn=true;let n2=0,qs2='';item.groups.forEach((g,gi)=>{const o=groupHTML(g,gi,pre,graded,n2);qs2+=o.h;n2=o.n});st.cbtOn=false;
      return `${tog}${cbtNav(item,pre)}<div class="exCbt"><div class="exCbtL" data-hlpre="${pre}"><h3 class="exT">${esc(item.t)}</h3>${st.hl[pre]||passageHTML(item)}</div><div class="exCbtR">${qs2}${btns}</div></div>`}
    left=`${tog}<h3 class="exT">${esc(item.t)}</h3>${passageHTML(item)}`}
  else{const plays=st.plays[pre]||0,lim=CAM(P.ex)?2:1,real=mock||st.real,blocked=real&&plays>=lim&&!graded;
    left=`<h3 class="exT">${esc(item.t)}</h3><p class="muted">${esc(L(item.part[0],item.part[1]))}</p>
    <div class="row"><button data-act="play" data-pre="${pre}" ${blocked?'disabled':''}>▶ ${L('Nghe','Play')}${real&&!graded?` (${plays}/${lim})`:''}</button><button class="ghost" data-act="stop">■ ${L('Dừng','Stop')}</button><label class="exRate">${L('Tốc độ','Speed')} <select data-act="rate">${[0.85,1,1.25].map(r=>`<option value="${r}" ${st.rate===r?'selected':''}>${r}×</option>`).join('')}</select></label>${mock?'':`<label class="exChk"><input type="checkbox" data-act="real" ${st.real?'checked':''}> ${L('Mô phỏng thi thật (giới hạn lượt nghe, ẩn lời thoại)','Real-test mode (limited plays, hidden script)')}</label>`}</div>
    ${graded||(!real)?`<details class="exScript" ${graded?'open':''}><summary>${L('Lời thoại (transcript)','Transcript')}</summary>${item.lines.map(l=>`<p><b>${esc(l.s)}:</b> ${esc(l.t)}</p>`).join('')}</details>`:`<p class="muted">${L('Lời thoại sẽ hiện sau khi nộp bài.','The transcript appears after you submit.')}</p>`}
    ${!mock&&(graded||!real)?`<details class="exScript" ${st.ldict?'open':''} data-act="ldict"><summary>✍ ${L('Chép chính tả từng câu','Line-by-line dictation')}</summary>${dictHTML(item,pre)}</details>`:''}`}
  return `<div class="grid2 exSet"><div class="card">${left}</div><div class="card">${res}${qs}${btns}</div></div>`;
}
function resultHTML(s){const p=s.r/s.t;return `<div class="exRes"><b>${s.r}/${s.t}</b> ${L('câu đúng','correct')} (${pct(s.r,s.t)}%)<br><span>${esc(estimate(p))}</span><br><small class="muted">${estNote()}</small></div>`}

/* ---------- Use of English ---------- */
function uoeHTML(u,pre,mock){
  const graded=!!st.graded[pre];let h=`<div class="card"><h3 class="exT">${esc(u.t)}</h3><p class="exIns"><b>${esc(u.ins[0])}</b>${tr(esc(u.ins[1]))}</p>`;
  const mark=(k,ok,ans,ex)=>graded?`<span class="exMark ${ok?'ok':'bad'}" title="${esc(ex)}">${ok?'✓':'✗ '+esc(ans)}</span>`:'';
  if(u.type==='kwt'){h+=u.items.map((it,i)=>{const k=pre+':0:'+i,v=st.ans[k]||'',ok=okGap(v,it.a),pt=it.s2.split('___');
    return `<div class="exItem ${graded?(ok?'ok':'bad'):''}"><span class="exN">${i+1}</span><div><p class="exQ">${esc(it.s1)}</p><p><b class="exKey">${esc(it.key)}</b></p><p class="exGapQ">${esc(pt[0])}<input class="ginp wide" data-k="${k}" value="${esc(v)}" ${graded?'disabled':''} autocomplete="off" spellcheck="false">${esc(pt[1]||'')}</p>${graded?`<p class="exEx">${ok?'✓':'✗'} ${L('Đáp án','Answer')}: <b>${esc(it.a[0])}</b>. ${esc(it.ex)}</p>`:''}</div></div>`}).join('')}
  else{h+=`<h4 style="margin:6px 0 8px">${esc(u.title)}</h4><div class="exCloze">${para(u.text).replace(/\{(\d)\}/g,(m,d)=>{const i=+d-1,it=u.items[i],k=pre+':0:'+i,v=st.ans[k];
      if(u.type==='clozeMC'){const ok=v===it.a;return `<span class="exGapN">${d}</span><select data-k="${k}" ${graded?'disabled':''}><option value="">—</option>${perm(k,it.o.length).map((j,d)=>`<option value="${j}" ${v===j?'selected':''}>${String.fromCharCode(65+d)}. ${esc(it.o[j])}</option>`).join('')}</select>${mark(k,ok,it.o[it.a],it.ex)}`}
      const ok=okGap(v||'',it.a);return `<span class="exGapN">${d}</span><input class="ginp" data-k="${k}" value="${esc(v||'')}" placeholder="${u.type==='wf'?esc(it.root):''}" ${graded?'disabled':''} autocomplete="off" spellcheck="false">${mark(k,ok,it.a[0],it.ex)}`})}</div>`;
    if(u.type==='wf')h+=`<p class="muted" style="margin-top:10px">${L('Từ gốc','Stem words')}: ${u.items.map((it,i)=>`${i+1} <b>${esc(it.root)}</b>`).join(' · ')}</p>`;
    if(graded)h+=`<div class="exExList">${u.items.map((it,i)=>`<p class="exEx">${i+1}. <b>${esc(u.type==='clozeMC'?it.o[it.a]:it.a[0])}</b>. ${esc(it.ex)}</p>`).join('')}</div>`}
  const s=gradeUoe(u,pre);
  h+=graded?resultHTML(s):'';
  if(!mock)h+=`<div class="row exAct">${graded?`<button class="ghost" data-act="redo" data-pre="${pre}">${L('Làm lại','Try again')}</button>`:`<button data-act="grade" data-pre="${pre}" data-kind="uoe">${L('Nộp bài & chấm','Submit & check')}</button>`}</div>`;
  return h+'</div>';
}
function gradeUoe(u,pre){let r=0;u.items.forEach((it,i)=>{const v=st.ans[pre+':0:'+i];if(u.type==='clozeMC'?v===it.a:okGap(v||'',it.a))r++});return {r,t:u.items.length}}

/* ---------- chart ---------- */
function chartSVG(c){const W=640,H=320,pl=46,pb=56,pt=34,pr=12,max=Math.ceil(Math.max(...c.series.flatMap(s=>s.v))/5)*5,cw=(W-pl-pr)/c.cats.length,bw=Math.min(22,(cw-18)/c.series.length);
  const col=['#d93a66','#7a5bd0','#2f9e8f','#d9902b'];let g='';
  for(let y=0;y<=max;y+=5){const yy=H-pb-(y/max)*(H-pb-pt);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="currentColor" opacity=".12"/><text x="${pl-8}" y="${yy+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".75">${y}</text>`}
  c.cats.forEach((cat,i)=>{const x0=pl+i*cw+(cw-bw*c.series.length)/2;c.series.forEach((s,j)=>{const h=(s.v[i]/max)*(H-pb-pt);g+=`<rect x="${x0+j*bw}" y="${H-pb-h}" width="${bw-3}" height="${h}" rx="3" fill="${col[j]}"><title>${esc(s.n)}, ${esc(cat)}: ${s.v[i]} ${esc(c.unit)}</title></rect>`});
    g+=`<text x="${pl+i*cw+cw/2}" y="${H-pb+18}" text-anchor="middle" font-size="13" fill="currentColor">${esc(cat)}</text>`});
  const leg=c.series.map((s,j)=>`<span><i style="background:${col[j]}"></i>${esc(s.n)}</span>`).join('');
  return `<figure class="exChart"><figcaption>${esc(c.title)}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}">${g}<text x="12" y="${pt-12}" font-size="12" fill="currentColor" opacity=".75">${esc(c.unit)}</text></svg><div class="exLeg">${leg}</div></figure>`}

/* ---------- writing & speaking ---------- */
const wc=s=>(String(s).trim().match(/[A-Za-z0-9'’-]+/g)||[]).length;
function rubricHTML(r){return `<details class="exRub"><summary>${esc(L(r.name[0],r.name[1]))}</summary><div class="exRubL">${r.items.map(x=>`<div><b>${esc(x[0])}</b><p>${esc(L(x[1],x[2]))}</p></div>`).join('')}</div></details>`}
function writeHTML(w,k){const txt=st.text[k]||'',n=wc(txt),ai=B.getAi&&B.getAi();
  return `<div class="grid2 exSet"><div class="card"><h3 class="exT">${esc(L(w.t[0],w.t[1]))}</h3>${para(w.task)}${tr(esc(w.task_vi))}${w.chart?chartAny(w.chart):''}${rubricHTML(ex().rubric)}</div>
  <div class="card">${tmBar(w.mins)}<textarea class="exTa" data-t="${k}" rows="14" placeholder="${L('Viết bài của bạn ở đây…','Write your answer here…')}">${esc(txt)}</textarea>
  <p class="exWc ${n>=w.words?'ok':''}" id="exWc">${n} ${L('từ','words')} · ${L('yêu cầu','target')} ${w.words}${wRng(w)}</p>
  <div class="row">${ai?`<button data-act="ai" data-kind="write" data-k="${k}">${L('Chấm bằng AI theo tiêu chí ','AI marking: ')}${esc(ex().short)}</button>`:''}<button class="ghost" data-act="wdone" data-k="${k}">${L('Nộp bài (+20 XP)','Submit (+20 XP)')}</button></div>
  <div class="row exExport"><button class="ghost exAdd" data-act="wsave" data-k="${k}">⬇ ${L('Tải bài viết & nhận xét','Download essay & feedback')}</button><button class="ghost exAdd" data-act="wprint" data-k="${k}">🖨 ${L('In / lưu PDF','Print / save PDF')}</button></div>
  <div class="exFb" id="fb-${k}" ${st.fb[k]?'':'hidden'}>${BLOOM_CARD.html(st.fb[k]||'')}</div>
  ${w.model?`<details class="exModel"><summary>${L('Xem bài mẫu C1 và phân tích','See the C1 model answer and notes')}</summary>${para(w.model)}<p class="exWcM">${wc(w.model)} ${L('từ','words')}</p>${w.notes?`<h4>${L('Vì sao bài này đạt C1?','Why this works at C1')}</h4><ul>${w.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</details>`:''}</div></div>`}
function speakHTML(s,k){const txt=st.text[k]||'',ai=B.getAi&&B.getAi();
  return `<div class="grid2 exSet"><div class="card"><h3 class="exT">${esc(L(s.part[0],s.part[1]))}</h3><p class="muted">${esc(L(s.ins[0],s.ins[1]))}</p>
  ${s.pics?`<div class="exPics">${s.pics.map(k=>`<figure>${SCENES[k]||''}</figure>`).join('')}</div>`:''}<ul class="exQs">${s.qs.map(q=>`<li>${esc(q)} <button class="exSpk" data-act="say" data-say="${esc(q)}" aria-label="${L('Nghe câu hỏi','Hear the question')}">🔊</button></li>`).join('')}</ul>
  <div class="row">${s.prep?`<button class="soft" data-act="cd" data-s="${s.prep}">${L('Chuẩn bị','Prepare')} ${tmFmt(s.prep)}</button>`:''}<button class="soft" data-act="cd" data-s="${s.talk}">${L('Nói','Speak')} ${tmFmt(s.talk)}</button><span class="exClock" id="exCd">00:00</span></div>
  <h4>${L('Mẹo','Tips')}</h4><ul>${(s.tips||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${rubricHTML(ex().srubric)}</div>
  <div class="card"><p class="muted">${L('Ghi lại câu trả lời của bạn (gõ hoặc dùng micro ở tab Nói), rồi nhờ AI nhận xét theo tiêu chí kỳ thi.','Type or paste what you said, then get feedback against the exam criteria.')}</p>
  <textarea class="exTa" data-t="${k}" rows="9" placeholder="${L('Bài nói của bạn…','Your answer…')}">${esc(txt)}</textarea>
  <div class="row">${B.hasDict&&B.hasDict()?`<button class="soft" data-act="mic" data-k="${k}">🎙 ${L('Nói vào micro','Speak into mic')}</button>`:''}${ai?`<button data-act="ai" data-kind="speak" data-k="${k}">${L('Nhận xét bằng AI','AI feedback')}</button>`:''}<button class="soft" data-act="rec" data-k="${k}">⏺ ${L('Ghi âm để nghe lại','Record to play back')}</button><button class="ghost" data-act="sdone" data-k="${k}">${L('Hoàn thành (+15 XP)','Done (+15 XP)')}</button></div>
  ${recUrl[k]?`<div class="exRec"><p class="muted">${L('Bản ghi của bạn (chỉ lưu tạm trong trang này):','Your recording (kept only while this page is open):')}</p><audio controls src="${recUrl[k]}"></audio></div>`:''}
  <div id="flu-${k}">${fluencyHTML(k,s.model)}</div>
  <div class="exFb" id="fb-${k}" ${st.fb[k]?'':'hidden'}>${BLOOM_CARD.html(st.fb[k]||'')}</div>
  ${s.model?`<details class="exModel"><summary>${L('Câu trả lời mẫu C1','C1 model answer')}</summary>${para(s.model)}<button class="soft" data-act="saymodel" data-k="${k}">▶ ${L('Nghe bài mẫu','Listen to the model')}</button></details>`:''}</div></div>`}

/* ---------- placement ---------- */
function placeLevel(){const c={B1:0,B2:0,C1:0};PL.forEach((q,i)=>{if(st.placeAns[i]===q.a)c[q.lv]++});
  let lv=c.C1>=7&&c.B2>=8?'C1':c.C1>=5&&c.B2>=7?'B2+':c.B2>=6&&c.B1>=7?'B2':c.B1>=7?'B1+':'B1';return {lv,c,total:c.B1+c.B2+c.C1}}
const PMAP={C1:['IELTS ≈ 7.0+ · VSTEP bậc 5 · Cambridge ≈ 180+','IELTS ≈ 7.0+ · VSTEP Level 5 · Cambridge ≈ 180+','Bạn đã sẵn sàng luyện đề C1. Tập trung làm đề thi thử có bấm giờ và luyện Viết, Nói với bài mẫu.','You are ready for C1 practice tests. Focus on timed mocks and model-based Writing and Speaking.'],
 'B2+':['IELTS ≈ 6.5 · VSTEP bậc 4 (cao) · Cambridge ≈ 170–180','IELTS ≈ 6.5 · VSTEP Level 4 (high) · Cambridge ≈ 170–180','Bạn đang rất gần C1. Ôn các chủ điểm ngữ pháp C1 (đảo ngữ, câu chẻ, mệnh đề rút gọn) và làm Use of English mỗi ngày.','Close to C1. Review C1 grammar (inversion, clefts, reduced clauses) and do Use of English daily.'],
 B2:['IELTS ≈ 5.5–6.0 · VSTEP bậc 4 · Cambridge ≈ 160–170','IELTS ≈ 5.5–6.0 · VSTEP Level 4 · Cambridge ≈ 160–170','Nền B2 vững. Mỗi ngày học 10 từ C1, đọc thêm bài dài và luyện nghe bài giảng ở tab Luyện thi.','Solid B2. Learn 10 C1 words daily, read longer texts and practise lectures in this tab.'],
 'B1+':['IELTS ≈ 5.0 · VSTEP bậc 3 · Cambridge < 160','IELTS ≈ 5.0 · VSTEP Level 3 · Cambridge < 160','Nên củng cố ngữ pháp B2 ở tab Ngữ pháp trước khi luyện đề C1.','Strengthen B2 grammar in the Grammar tab before C1 tests.'],
 B1:['IELTS ≈ 4.5–5.0 · VSTEP bậc 3','IELTS ≈ 4.5–5.0 · VSTEP Level 3','Bắt đầu với tab Từ vựng và Ngữ pháp mức B2, sau đó quay lại làm bài này.','Start with B2 Vocabulary and Grammar, then retake this test.']};
function placeHTML(){
  const last=P.place;
  if(!st.showPlace)return `<div class="card exPlace"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">${L('Kiểm tra trình độ đầu vào','Placement test')}</h3><p class="muted" style="margin:4px 0 0">${L('30 câu ngữ pháp và từ vựng từ B1 đến C1, khoảng 15 phút. Cho biết bạn đang ở đâu và nên luyện gì.','30 grammar and vocabulary questions from B1 to C1, about 15 minutes.')}</p>${last?`<p style="margin:6px 0 0"><span class="badge">${L('Lần gần nhất','Last result')}: ${esc(last.lv)} · ${last.total}/30</span></p>`:''}</div><button data-act="placeOpen">${last?L('Làm lại','Retake'):L('Bắt đầu','Start')}</button></div></div>`;
  const done=st.placeDone;let h=`<div class="card exPlace"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${L('Kiểm tra trình độ đầu vào','Placement test')}</h3><button class="ghost" data-act="placeClose">${L('Đóng','Close')}</button></div>`;
  if(done){const r=placeLevel(),m=PMAP[r.lv];h+=`<div class="exRes big"><b>${L('Trình độ ước lượng','Estimated level')}: ${r.lv}</b> · ${r.total}/30<br>B1 ${r.c.B1}/10 · B2 ${r.c.B2}/10 · C1 ${r.c.C1}/10<br><span>${esc(L(m[0],m[1]))}</span><p style="margin:8px 0 0">${esc(L(m[2],m[3]))}</p><small class="muted">${L('Bài này chỉ đo ngữ pháp và từ vựng; kỹ năng Nghe, Nói, Đọc, Viết hãy kiểm tra bằng đề luyện thi bên dưới.','This measures grammar and vocabulary only; test the four skills with the practice papers below.')}</small></div>`}
  h+=PL.map((q,i)=>{const v=st.placeAns[i];return `<div class="exItem ${done?(v===q.a?'ok':'bad'):''}"><span class="exN">${i+1}</span><div><p class="exQ">${esc(q.q)} <span class="badge sm">${q.lv}</span></p><div class="opts two">${perm('place'+i,q.o.length).map(j=>`<button data-pk="${i}" data-v="${j}" class="${done?(j===q.a?'right':v===j?'wrong':''):(v===j?'sel':'')}" ${done?'disabled':''}>${esc(q.o[j])}</button>`).join('')}</div>${done?`<p class="exEx">${esc(q.ex)}</p>`:''}</div></div>`}).join('');
  h+=`<div class="row exAct">${done?`<button class="ghost" data-act="placeRedo">${L('Làm lại','Retake')}</button>`:`<button data-act="placeGrade">${L('Nộp bài','Submit')} (${Object.keys(st.placeAns).length}/30)</button>`}</div></div>`;return h}

/* ---------- mock test ---------- */
/* ---------- timed mock test, run like the real exam ----------
   Papers in the real order with the official time for each; a paper is submitted when its time runs out
   (unless switched off), and there is no going back to a submitted paper. Answers and the clock are saved,
   so a reload or a locked phone does not lose the attempt. Results: score per part, per paper and overall. */
const PAPERS={ielts:[['listen',30],['read',60],['write',60]],vstep:[['listen',40],['read',60],['write',60]],cae:[['ru',90],['write',90],['listen',40]]};PAPERS.cpe=PAPERS.cae;
const PNAME={listen:['Nghe','Listening'],read:['Đọc','Reading'],ru:['Đọc & Use of English','Reading & Use of English'],write:['Viết','Writing']};
const pName=k=>L(...PNAME[k]);
const pMins=k=>(PAPERS[P.ex].find(p=>p[0]===k)||[0,0])[1];
const MKEY='bloom-mock';
function pSteps(pk){const e=ex(),s=[];
  if(pk==='ru'){(e.uoe||[]).forEach((u,i)=>{if(!u.extra)s.push({kind:'uoe',i})});e.reading.forEach((r,i)=>s.push({kind:'read',i}))}
  else if(pk==='read')e.reading.forEach((r,i)=>s.push({kind:'read',i}));
  else if(pk==='listen')e.listening.forEach((r,i)=>s.push({kind:'listen',i}));
  else if(pk==='write'){s.push({kind:'write',i:0});if(CAM(P.ex)){if(wOpts().length)s.push({kind:'write',i:-1})}else{const t2=e.writing.findIndex((w,i)=>i>0&&/^Task 2/i.test(w.t[1]));if(t2>0)s.push({kind:'write',i:t2})}}
  return s}
const mpre=(pk,j)=>'mock:'+PX()+':'+pk+':'+j;
function wOpts(){return ex().writing.map((w,i)=>i).filter(i=>i>0&&/^Part 2/i.test(ex().writing[i].t[1]))}
function wIdx(s){if(s.i>=0)return s.i;const o=wOpts(),m=st.mock;return o.includes(m&&m.wsel)?m.wsel:o[0]}
function stepTitle(s){const e=ex();if(s.kind==='uoe')return e.uoe[s.i].t;if(s.kind==='write'){const w=e.writing[wIdx(s)];return L(w.t[0],w.t[1])}return (s.kind==='read'?e.reading:e.listening)[s.i].t}
function mockSteps(){return st.mock&&!st.mock.done?pSteps(st.mock.papers[st.mock.pi]):[]}
function mockCurItem(){const s=mockSteps()[st.mock.step];return s&&s.kind==='listen'?ex().listening[s.i]:null}
function mockMins(papers){return (papers||PAPERS[P.ex].map(p=>p[0])).reduce((t,k)=>t+pMins(k),0)}
window.EXAM_MOCK_ON=()=>!!(st.mock&&!st.mock.done&&P.tab==='mock');
/* saving and restoring an attempt */
function saveM(){try{if(!st.mock){localStorage.removeItem(MKEY);return}const pfx='mock:'+st.mock.px+':',pick=o=>{const r={};Object.keys(o).forEach(k=>{if(k.startsWith(pfx))r[k]=o[k]});return r};
  localStorage.setItem(MKEY,JSON.stringify({m:st.mock,ans:pick(st.ans),text:pick(st.text),plays:pick(st.plays),fb:pick(st.fb)}))}catch(e){}}
function loadM(){if(st.mock)return;try{const s=JSON.parse(localStorage.getItem(MKEY)||'null');if(!s||!s.m||s.m.px!==PX())return;st.mock=s.m;Object.assign(st.ans,s.ans||{});Object.assign(st.text,s.text||{});Object.assign(st.plays,s.plays||{});Object.assign(st.fb,s.fb||{});if(st.mock.done)st.mock.papers.forEach(k=>pSteps(k).forEach((x,j)=>{if(x.kind!=='write')st.graded[mpre(k,j)]=true}))}catch(e){}}
function mLeft(){const m=st.mock;if(!m||m.done)return 0;return m.paused!=null?m.paused:(m.end-Date.now())/1000}
let mkI=null,mSv=0,mInRender=false;
function mSaveSoon(){clearTimeout(mSv);mSv=setTimeout(saveM,400)}
function mkTick(){const m=st.mock;if(!m||m.done){clearInterval(mkI);mkI=null;return}const left=mLeft(),el=document.getElementById('mkClock');
  if(el){el.textContent=(left<0?'-':'')+tmFmt(Math.abs(left));el.classList.toggle('late',left<=0);el.classList.toggle('warn',left>0&&left<=300)}
  if(m.paused==null&&left<=0&&!m.over){m.over=true;saveM();if(m.auto){toast(L('Hết giờ phần ','Time is up for ')+pName(m.papers[m.pi])+L('. Bài đã được nộp.','. The paper has been submitted.'));mSubmitPaper(true)}else toast(L('Hết giờ. Bạn có thể làm tiếp, thời gian quá giờ được ghi lại.','Time is up. You may continue; the extra time is recorded.'))}}
function mkStart(){if(!mkI)mkI=setInterval(mkTick,500);mkTick()}
function mStartPaper(){const m=st.mock,k=m.papers[m.pi];m.step=0;m.over=false;m.paused=null;m.end=Date.now()+pMins(k)*60000;saveM()}
function mSubmitPaper(auto){const m=st.mock;B.stopSpeak&&B.stopSpeak();const k=m.papers[m.pi];m.used=m.used||{};m.used[k]=Math.round(pMins(k)*60-mLeft());
  m.pi++;if(m.pi>=m.papers.length){mFinish();return}mStartPaper();if(P.tab==='mock'&&!mInRender){render();window.scrollTo({top:root.offsetTop-80,behavior:'smooth'})}}
function paperScore(k,res){/* numeric score on the exam's own scale */const p=res.t?res.r/res.t:0;return P.ex==='ielts'?ieltsBand(p):P.ex==='vstep'?vstepScore(p):camScale(p)}
function wScoreOpts(){return P.ex==='ielts'?[4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9]:P.ex==='vstep'?[3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10]:[6,8,10,12,14,15,16,17,18,19,20]}
function writeScore(m,steps){/* paper score from the marks given per task */const sc=steps.map((s,j)=>(m.wsc||{})[j]);if(sc.some(x=>x==null))return null;
  if(CAM(P.ex))return camScale((sc[0]+(sc[1]||sc[0]))/40);return sc.length>1?(sc[0]+2*sc[1])/3:sc[0]}
const fmtSc=v=>CAM(P.ex)?String(Math.round(v)):(Math.round(v*2)/2).toFixed(1);
const scLabel=v=>P.ex==='ielts'?'IELTS '+fmtSc(v):P.ex==='vstep'?'VSTEP '+fmtSc(v)+'/10':'Cambridge Scale '+fmtSc(v);
function overall(list){if(!list.length)return null;const a=list.reduce((x,y)=>x+y,0)/list.length;if(P.ex==='ielts'){const f=a-Math.floor(a);return Math.floor(a)+(f>=.75?1:f>=.25?.5:0)}return P.ex==='vstep'?Math.round(a*2)/2:Math.round(a)}
function overallLabel(v){return P.ex==='ielts'?`IELTS ${fmtSc(v)} · ${v>=7?'C1':v>=5.5?'B2':'B1'}`:P.ex==='vstep'?`VSTEP ${fmtSc(v)}/10 · ${vstepLevel(v)}`:`Cambridge Scale ${fmtSc(v)} · ${camGrade(v)}`}
function mResults(){const m=st.mock,e=ex(),out=[];
  m.papers.forEach(k=>{const steps=pSteps(k);
    if(k==='write'){out.push({k,write:true,rows:steps.map((s,j)=>{const w=e.writing[wIdx(s)];return {t:stepTitle(s),words:wc(st.text[mpre(k,j)]||''),need:w.words,key:mpre(k,j),wi:wIdx(s),j}}),score:writeScore(m,steps),used:(m.used||{})[k]});return}
    const rows=steps.map((s,j)=>{const pre=mpre(k,j),sc=s.kind==='uoe'?gradeUoe(e.uoe[s.i],pre):gradeGroups((s.kind==='read'?e.reading:e.listening)[s.i].groups,pre);return {t:stepTitle(s),r:sc.r,n:sc.t}});
    const tot=rows.reduce((a,b)=>({r:a.r+b.r,t:a.t+b.n}),{r:0,t:0});out.push({k,rows,r:tot.r,n:tot.t,score:paperScore(k,tot),used:(m.used||{})[k]})});
  const all=out.map(p=>p.score).filter(x=>x!=null);return {papers:out,overall:overall(all),complete:all.length===out.length}}
function mFinish(){const m=st.mock,e=ex();clearInterval(mkI);mkI=null;let R=0,N=0;
  m.papers.forEach(k=>pSteps(k).forEach((s,j)=>{if(s.kind==='write')return;const pre=mpre(k,j);st.graded[pre]=true;const it=s.kind==='uoe'?e.uoe[s.i]:(s.kind==='read'?e.reading:e.listening)[s.i];
    const o=s.kind==='uoe'?logAttempt('uoe',it,pre,true,true,it.t):logAttempt(s.kind,it.groups,pre,false,true,it.t);R+=o.r;N+=o.t}));
  if(N)P.hist.push({d:Date.now(),ex:P.ex,t:TI(),k:'mock',r:R,n:N});
  m.done=true;m.fin=Date.now();m.review=false;mRecord();saveP();saveM();B.awardOnce('mock-'+PX(),40,'read');
  if(P.tab==='mock'&&!mInRender){render();celebrate(root.querySelector('.exTable'))}}
function mRecord(){/* keep a short summary of every finished mock for the progress chart */const m=st.mock,res=mResults();P.mocks=(P.mocks||[]).filter(x=>x.id!==m.id);
  P.mocks.push({id:m.id,d:m.fin||Date.now(),ex:P.ex,t:TI(),p:res.papers.map(p=>({k:p.k,r:p.r,n:p.n,s:p.score==null?null:Math.round(p.score*10)/10,u:p.used})),o:res.overall,c:res.complete});
  if(P.mocks.length>60)P.mocks=P.mocks.slice(-60);saveP()}
function mockHTML(){loadM();const e=ex(),m=st.mock,papers=PAPERS[P.ex];
  if(!m){const sel=st.mockSel||(st.mockSel=papers.map(p=>p[0]));
    return `<div class="card"><h3>${L('Thi thử như thi thật','Full mock exam')} · ${esc(e.short)} · ${L('Đề','Test')} ${TI()+1}</h3>
    <p>${L('Làm lần lượt từng phần thi theo đúng thứ tự và thời gian của kỳ thi thật. Mỗi phần có đồng hồ riêng; hết giờ là bài tự nộp và chuyển sang phần sau, không quay lại được. Phần Nghe chỉ được nghe','Each paper in the real order and time, with its own clock. When time runs out the paper is submitted and you move on; there is no going back. Listening plays')} ${CAM(P.ex)?L('2 lần','twice'):L('1 lần','once')}${L(', lời thoại ẩn đến cuối.',', with the transcript hidden until the end.')}</p>
    <div class="mkPapers">${papers.map(([k,mins])=>`<label class="exChk"><input type="checkbox" data-act="mkSel" value="${k}" ${sel.includes(k)?'checked':''}> <b>${pName(k)}</b> · ${mins} ${L('phút','min')} · ${pSteps(k).length} ${L('phần','parts')}</label>`).join('')}</div>
    <label class="exChk"><input type="checkbox" data-act="mkAuto" ${st.mockAuto===false?'':'checked'}> ${L('Hết giờ thì tự nộp bài (như thi thật)','Submit automatically when time runs out (like the real exam)')}</label>
    <p><span class="badge">≈ ${mockMins(sel)} ${L('phút','min')}</span> <span class="muted">${L('Bài làm và đồng hồ được lưu lại, nên bạn có thể khóa máy hoặc tải lại trang. Đồng hồ vẫn chạy khi bạn rời đi, trừ khi bấm Tạm dừng.','Your answers and clock are saved, so you can lock the phone or reload. The clock keeps running while you are away unless you press Pause.')}</span></p>
    <p class="muted">${L('Phần Nói không có trong bài thi thử; luyện ở mục Nói.','Speaking is not part of the mock; practise it in the Speaking tab.')}</p>
    <button data-act="mockStart" ${sel.length?'':'disabled'}>${L('Bắt đầu thi thử','Start the mock exam')}</button></div>`+mockHistHTML()}
  if(m.done)return mockResultHTML();
  mInRender=true;try{mkTick()}finally{mInRender=false}if(m.done)return mockResultHTML();setTimeout(mkStart,0);
  const k=m.papers[m.pi],steps=pSteps(k),s=steps[m.step],j=m.step,pre=mpre(k,j);
  let body;
  if(s.kind==='write'){const w=e.writing[wIdx(s)],txt=st.text[pre]||'',n=wc(txt);
    const pick=s.i<0?`<div class="tabs exPick">${wOpts().map(ii=>`<button data-act="mkWsel" data-i="${ii}" aria-pressed="${wIdx(s)===ii}">${esc(L(e.writing[ii].t[0],e.writing[ii].t[1]))}</button>`).join('')}</div><p class="muted">${L('Chọn một đề trong phần này.','Choose one task in this part.')}</p>`:'';
    body=`<div class="grid2 exSet"><div class="card">${pick}<h3 class="exT">${esc(L(w.t[0],w.t[1]))}</h3>${para(w.task)}${tr(esc(w.task_vi))}${w.chart?chartAny(w.chart):''}</div>
    <div class="card"><textarea class="exTa" data-t="${pre}" data-wc="${pre}" data-need="${w.words}" data-max="${w.max||''}" rows="16" placeholder="${L('Viết bài của bạn ở đây…','Write your answer here…')}">${esc(txt)}</textarea><p class="exWc ${n>=w.words?'ok':''}" id="wc-${pre}">${n} ${L('từ','words')} · ${L('yêu cầu','target')} ${w.words}${wRng(w)}</p></div></div>`}
  else body=stepHTML(s,pre);
  const tabs=steps.map((x,i)=>`<button data-act="mkGo" data-i="${i}" aria-pressed="${i===j}">${i+1}</button>`).join('');
  return `<div class="card exMockBar"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span><span class="badge">${pName(k)} · ${m.pi+1}/${m.papers.length}</span> <span class="muted">${L('phần','part')} ${j+1}/${steps.length}</span></span><span class="exClock" id="mkClock">${tmFmt(Math.abs(mLeft()))}</span><span><button class="soft" data-act="mkPause">${m.paused!=null?L('Làm tiếp','Resume'):L('Tạm dừng','Pause')}</button> <button class="ghost" data-act="mockQuit">${L('Bỏ bài thi','Abandon')}</button></span></div>
   ${steps.length>1?`<div class="tabs mkSteps">${tabs}</div>`:''}</div>
   ${m.paused!=null?`<div class="card"><p>${L('Đang tạm dừng. Bấm Làm tiếp để xem đề và chạy lại đồng hồ.','Paused. Press Resume to see the paper and restart the clock.')}</p></div>`:body}
   <div class="row exAct">${j>0?`<button class="ghost" data-act="mkGo" data-i="${j-1}">← ${L('Phần trước','Previous part')}</button>`:''}${j<steps.length-1?`<button class="ghost" data-act="mkGo" data-i="${j+1}">${L('Phần tiếp','Next part')} →</button>`:''}<button data-act="mkSubmit">${m.pi<m.papers.length-1?L('Nộp phần ','Submit ')+pName(k)+L(' và sang phần sau',' and go on'):L('Nộp bài và xem điểm','Submit and see results')}</button></div>`}
function stepHTML(s,pre){const e=ex();if(s.kind==='uoe')return uoeHTML(e.uoe[s.i],pre,true);return setHTML(s.kind,(s.kind==='read'?e.reading:e.listening)[s.i],pre,true)}
const mmss=s=>s==null?'–':Math.floor(Math.abs(s)/60)+L(' phút',' min');
function mockResultHTML(){const m=st.mock,e=ex(),res=mResults(),ai=B.getAi&&B.getAi();
  let h=`<div class="card"><h3>${L('Kết quả thi thử','Mock exam results')} · ${esc(e.short)} · ${L('Đề','Test')} ${TI()+1}</h3>
  ${res.overall!=null?`<p class="mkOverall"><b>${esc(overallLabel(res.overall))}</b>${res.complete?'':` <span class="muted">(${L('chưa tính phần Viết, hãy chấm điểm bên dưới','Writing not marked yet, mark it below')})</span>`}</p>`:''}
  <div class="exTableW"><table class="exTable"><tr><th>${L('Phần thi','Paper')}</th><th>${L('Đúng','Correct')}</th><th>${L('Điểm ước lượng','Estimated score')}</th><th>${L('Thời gian','Time used')}</th></tr>
  ${res.papers.map(p=>`<tr><td><b>${pName(p.k)}</b></td><td>${p.write?p.rows.map(r=>r.words+' '+L('từ','words')).join(' · '):p.r+'/'+p.n+' ('+pct(p.r,p.n)+'%)'}</td><td>${p.score==null?`<span class="muted">${L('chưa chấm','not marked')}</span>`:esc(scLabel(p.score))}</td><td>${mmss(p.used)}${p.used>pMins(p.k)*60?' ⚠':''}</td></tr>`).join('')}</table></div>
  <p class="muted">${estNote()}${P.ex==='ielts'?' '+L('Điểm tổng IELTS là trung bình các phần đã có, làm tròn như thi thật.','The IELTS overall is the average of the papers taken, rounded the official way.'):''}</p>
  <div class="row"><button data-act="mockReview">${m.review?L('Ẩn đáp án','Hide answers'):L('Xem lại đáp án','Review answers')}</button><button class="ghost" data-act="mockQuit">${L('Thi lại từ đầu','Start a new mock')}</button></div></div>`;
  res.papers.forEach(p=>{h+=`<div class="card"><h3 style="font-size:21px">${pName(p.k)}</h3>`;
    if(!p.write){h+=`<div class="exTableW"><table class="exTable"><tr><th>${L('Phần','Part')}</th><th>${L('Đúng','Correct')}</th><th>%</th></tr>${p.rows.map(r=>`<tr><td>${esc(r.t)}</td><td>${r.r}/${r.n}</td><td><div class="meter mkMeter"><i style="width:${pct(r.r,r.n)}%"></i></div>${pct(r.r,r.n)}%</td></tr>`).join('')}</table></div>`}
    else{const opts=wScoreOpts();h+=p.rows.map(r=>{const w=e.writing[r.wi],v=(m.wsc||{})[r.j];return `<div class="mkW"><h4>${esc(r.t)} · ${r.words} ${L('từ','words')}${r.words<r.need?` <span class="bad">(${L('thiếu so với yêu cầu','under the word count')} ${r.need})</span>`:''}</h4>
      <div class="mkWtxt">${para(st.text[r.key]||L('(Bỏ trống)','(Blank)'))}</div>
      <div class="row" style="gap:8px;margin-top:8px"><label>${L('Điểm cho bài này','Mark for this task')} <select data-act="mkWsc" data-j="${r.j}"><option value="">—</option>${opts.map(o=>`<option value="${o}" ${v===o?'selected':''}>${CAM(P.ex)?o+'/20':o}</option>`).join('')}</select></label>${ai?`<button class="soft" data-act="ai" data-kind="write" data-k="${r.key}" data-wi="${r.wi}">${L('Chấm bằng AI','AI marking')}</button>`:''}</div>
      <p class="muted" style="font-size:14px;margin:4px 0 0">${ai?L('Bấm Chấm bằng AI rồi chọn điểm AI đưa ra.','Press AI marking, then pick the score it gives.'):L('Chưa bật AI chấm bài. Hãy so với bài mẫu và tiêu chí để tự cho điểm.','AI marking is not switched on. Compare with the model answer and criteria to give yourself a mark.')}</p>
      <div class="exFb" id="fb-${r.key}" ${st.fb[r.key]?'':'hidden'}>${BLOOM_CARD.html(st.fb[r.key]||'')}</div>
      ${w.model?`<details class="exModel"><summary>${L('Xem bài mẫu','See the model answer')}</summary>${para(w.model)}</details>`:''}${rubricHTML(e.rubric)}</div>`}).join('')}
    if(m.review&&!p.write)h+=pSteps(p.k).map((s,j)=>stepHTML(s,mpre(p.k,j))).join('');
    h+='</div>'});
  return h+mockHistHTML()}
function mockHistHTML(){const l=(P.mocks||[]).filter(x=>x.ex===P.ex).slice(-8).reverse();if(!l.length)return '';
  return `<div class="card"><h3 style="font-size:21px">${L('Các lần thi thử','Past mock exams')}</h3><div class="exTableW"><table class="exTable"><tr><th>${L('Ngày','Date')}</th><th>${L('Đề','Test')}</th>${PAPERS[P.ex].map(p=>`<th>${pName(p[0])}</th>`).join('')}<th>${L('Tổng','Overall')}</th></tr>
  ${l.map(x=>`<tr><td>${new Date(x.d).toLocaleDateString(B.lang()==='en'?'en-GB':'vi-VN')}</td><td>${x.t+1}</td>${PAPERS[P.ex].map(p=>{const q=x.p.find(y=>y.k===p[0]);return `<td>${q?(q.s==null?'–':fmtSc(q.s)):''}</td>`}).join('')}<td><b>${x.o==null?'–':fmtSc(x.o)}</b></td></tr>`).join('')}</table></div></div>`}

/* ---------- charts: line, pie, table, process, map ---------- */
const PAL=['#d93a66','#7a5bd0','#2f9e8f','#d9902b','#4a86c8','#8a8a8a'];
function niceStep(max){const c=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000,10000];for(const s of c)if(max/s<=6)return s;return Math.ceil(max/6)}
function legend(names){return `<div class="exLeg">${names.map((n,j)=>`<span><i style="background:${PAL[j%PAL.length]}"></i>${esc(n)}</span>`).join('')}</div>`}
function lineSVG(c){const W=640,H=320,pl=52,pb=50,pt=30,pr=18,all=c.series.flatMap(s=>s.v).filter(v=>v!=null),max0=c.max||Math.max(...all,1),st=c.step||niceStep(max0),max=c.max||Math.ceil(max0/st)*st||1,n=c.cats.length,cw=(W-pl-pr)/Math.max(1,n-1);
  const X=i=>pl+(n>1?i*cw:(W-pl-pr)/2),Y=v=>H-pb-(v/max)*(H-pb-pt);let g='';
  for(let y=0;y<=max;y+=st)g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(y)}" y2="${Y(y)}" stroke="currentColor" opacity=".12"/><text x="${pl-8}" y="${Y(y)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".75">${y}</text>`;
  c.cats.forEach((cat,i)=>{g+=`<text x="${X(i)}" y="${H-pb+20}" text-anchor="middle" font-size="12.5" fill="currentColor">${esc(cat)}</text>`});
  c.series.forEach((s,j)=>{const pts=s.v.map((v,i)=>v==null?null:[X(i),Y(v)]);let d='',on=false;pts.forEach(p=>{if(!p){on=false;return}d+=(on?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)+' ';on=true});
    g+=`<path d="${d}" fill="none" stroke="${PAL[j%PAL.length]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`+pts.map((p,i)=>p?`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${PAL[j%PAL.length]}"><title>${esc(s.n)}, ${esc(c.cats[i])}: ${s.v[i]} ${esc(c.unit||'')}</title></circle>`:'').join('')});
  return `<figure class="exChart">${c.title?`<figcaption>${esc(c.title)}</figcaption>`:''}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title||'line chart')}">${g}<text x="12" y="${pt-12}" font-size="12" fill="currentColor" opacity=".75">${esc(c.unit||'')}</text></svg>${c.series.length>1||c.series[0].n?legend(c.series.map(s=>s.n)):''}</figure>`}
function pieSVG(c){const R=92,out=c.pies.map(p=>{const tot=p.parts.reduce((a,x)=>a+x[1],0);let a0=-Math.PI/2,g='';
  p.parts.forEach((x,j)=>{const a1=a0+x[1]/tot*Math.PI*2,lg=a1-a0>Math.PI?1:0,x0=110+R*Math.cos(a0),y0=110+R*Math.sin(a0),x1=110+R*Math.cos(a1),y1=110+R*Math.sin(a1),am=(a0+a1)/2;
    g+=`<path d="M110 110 L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${lg} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${PAL[j%PAL.length]}" stroke="var(--card)" stroke-width="2"><title>${esc(x[0])}: ${x[1]}%</title></path>`;
    if(x[1]>=6)g+=`<text x="${(110+R*.62*Math.cos(am)).toFixed(1)}" y="${(110+R*.62*Math.sin(am)+4).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${x[1]}%</text>`;a0=a1});
  return `<div class="exPie"><svg viewBox="0 0 220 220" role="img" aria-label="${esc(p.label)}">${g}</svg><b>${esc(p.label)}</b></div>`}).join('');
  return `<figure class="exChart">${c.title?`<figcaption>${esc(c.title)}</figcaption>`:''}<div class="exPies">${out}</div>${legend(c.pies[0].parts.map(x=>x[0]))}</figure>`}
function tableHTML(c){return `<figure class="exChart">${c.title?`<figcaption>${esc(c.title)}</figcaption>`:''}<div class="exTableW"><table class="exTable"><tr>${c.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${c.rows.map(r=>`<tr>${r.map((x,i)=>i?`<td>${esc(x)}</td>`:`<td><b>${esc(x)}</b></td>`).join('')}</tr>`).join('')}</table></div></figure>`}
function processHTML(c){return `<figure class="exChart">${c.title?`<figcaption>${esc(c.title)}</figcaption>`:''}<ol class="exProc">${c.steps.map((s,i)=>`<li><span>${i+1}</span>${esc(s)}</li>`).join('')}</ol></figure>`}
const MCOL={building:'#c9b2ff',green:'#9fd8a8',water:'#9ccbe8',road:'#ddd3c8',car:'#f2c38b',other:'#ffd3de'};
function mapSVG(m){const W=m.w||420,H=m.h||300;let g=`<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="var(--bg)" stroke="var(--line)"/>`;
  (m.items||[]).forEach(it=>{g+=`<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.kind==='road'?2:8}" fill="${MCOL[it.kind]||MCOL.other}"/>`;if(it.label)g+=`<text x="${it.x+it.w/2}" y="${it.y+it.h/2+4}" text-anchor="middle" font-size="${it.fs||12}" fill="#3a1430">${esc(it.label)}</text>`});
  (m.pins||[]).forEach(p=>{g+=`<circle cx="${p.x}" cy="${p.y}" r="13" fill="#d93a66"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${esc(p.k)}</text>`});
  if(m.north)g+=`<text x="${W-22}" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">N ↑</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.label||'map')}" class="exMapSvg">${g}</svg>`}
function mapsHTML(c){return `<figure class="exChart">${c.title?`<figcaption>${esc(c.title)}</figcaption>`:''}<div class="exMaps">${c.maps.map(m=>`<div>${m.label?`<b>${esc(m.label)}</b>`:''}${mapSVG(m)}</div>`).join('')}</div></figure>`}
function chartAny(c){const t=c.type||'bar';return t==='line'?lineSVG(c):t==='pie'?pieSVG(c):t==='table'?tableHTML(c):t==='process'?processHTML(c):t==='map'?mapsHTML(c):chartSVG(c)}

/* ---------- speaking pictures (simple original illustrations) ---------- */
const SCENES={
fire:`<svg viewBox="0 0 220 150" role="img" aria-label="Firefighters at a training exercise"><rect width="220" height="150" rx="12" fill="#ffe7d6"/><rect x="0" y="110" width="220" height="40" fill="#cfc3b8"/><rect x="120" y="40" width="80" height="70" fill="#b9a7a0"/><rect x="132" y="52" width="18" height="18" fill="#6b5b55"/><rect x="168" y="52" width="18" height="18" fill="#6b5b55"/><path d="M150 40 q10-30 22-8 q8-18 16 6z" fill="#ff8a3d"/><path d="M158 38 q6-16 12-4 q5-10 9 4z" fill="#ffd166"/><rect x="20" y="88" width="78" height="26" rx="5" fill="#d93a3a"/><circle cx="36" cy="116" r="8" fill="#3a1430"/><circle cx="82" cy="116" r="8" fill="#3a1430"/><path d="M98 96 Q130 70 150 62" stroke="#7a7a7a" stroke-width="4" fill="none"/><path d="M150 62 q8-4 14 2" stroke="#9ccbe8" stroke-width="5" fill="none"/>${[52,72,112].map(x=>`<g transform="translate(${x} 84)"><circle cx="0" cy="-6" r="6" fill="#f2c38b"/><rect x="-7" y="-15" width="14" height="5" rx="2" fill="#ffd166"/><rect x="-7" y="0" width="14" height="20" rx="3" fill="#3d4a5c"/></g>`).join('')}</svg>`,
kitchen:`<svg viewBox="0 0 220 150" role="img" aria-label="Chefs in a busy restaurant kitchen"><rect width="220" height="150" rx="12" fill="#eef4f7"/><rect x="0" y="96" width="220" height="54" fill="#b8c4cc"/><rect x="10" y="20" width="200" height="10" fill="#9aa8b1"/>${[30,90,150].map(x=>`<g><rect x="${x}" y="82" width="40" height="14" fill="#5d6b74"/><path d="M${x+6} 80 q6-14 12 0 q6-14 12 0" stroke="#bbb" stroke-width="2" fill="none"/></g>`).join('')}${[50,110,170].map((x,i)=>`<g transform="translate(${x} 58)"><circle cx="0" cy="-8" r="7" fill="#f2c38b"/><rect x="-8" y="-26" width="16" height="12" rx="5" fill="#fff" stroke="#ccc"/><rect x="-9" y="0" width="18" height="24" rx="3" fill="#fff" stroke="#ccc"/><path d="M9 6 l14 ${i%2?-6:6}" stroke="#f2c38b" stroke-width="4"/></g>`).join('')}<rect x="150" y="34" width="50" height="16" rx="3" fill="#fff" stroke="#ccc"/><text x="175" y="46" text-anchor="middle" font-size="9" fill="#d93a66">ORDERS ×12</text></svg>`,
market:`<svg viewBox="0 0 220 150" role="img" aria-label="People shopping at a busy outdoor market"><rect width="220" height="150" rx="12" fill="#fff4e0"/><rect x="0" y="112" width="220" height="38" fill="#d9cbb8"/>${[10,80,150].map((x,i)=>`<g><path d="M${x} 50 h60 l-6 14 h-48z" fill="${['#d93a66','#2f9e8f','#d9902b'][i]}"/><rect x="${x+4}" y="64" width="2" height="40" fill="#8a6b52"/><rect x="${x+54}" y="64" width="2" height="40" fill="#8a6b52"/><rect x="${x}" y="88" width="60" height="16" fill="#b98b5e"/>${[8,22,36,50].map(d=>`<circle cx="${x+d}" cy="85" r="6" fill="${['#e94b3c','#f2c94c','#6fbf73','#f28c28'][(d+i)%4]}"/>`).join('')}</g>`).join('')}${[30,60,105,135,185].map((x,i)=>`<g transform="translate(${x} 122)"><circle cx="0" cy="-16" r="6" fill="#f2c38b"/><rect x="-7" y="-9" width="14" height="18" rx="3" fill="${['#7a5bd0','#4a86c8','#d93a66','#2f9e8f','#8a8a8a'][i]}"/></g>`).join('')}</svg>`,
concert:`<svg viewBox="0 0 220 150" role="img" aria-label="Friends at an outdoor concert"><rect width="220" height="150" rx="12" fill="#1f1a3d"/><path d="M40 20 h140 l10 40 h-160z" fill="#3d3470"/><rect x="40" y="58" width="140" height="8" fill="#5b4f99"/>${[70,110,150].map(x=>`<g transform="translate(${x} 46)"><circle cx="0" cy="-6" r="5" fill="#f2c38b"/><rect x="-5" y="0" width="10" height="12" fill="#d93a66"/></g>`).join('')}<path d="M60 0 L90 60 M160 0 L130 60" stroke="#ffe8a3" stroke-width="10" opacity=".25"/>${[20,45,70,95,120,145,170,195].map((x,i)=>`<g transform="translate(${x} ${118+(i%2)*6})"><circle cx="0" cy="-12" r="7" fill="#f2c38b"/><rect x="-8" y="-5" width="16" height="22" rx="4" fill="${['#2f9e8f','#d9902b','#7a5bd0','#4a86c8'][i%4]}"/>${i%3===0?`<path d="M6 -4 l8 -16" stroke="#f2c38b" stroke-width="3"/>`:''}</g>`).join('')}</svg>`,
garden:`<svg viewBox="0 0 220 150" role="img" aria-label="Neighbours working in a community garden"><rect width="220" height="150" rx="12" fill="#e6f4ff"/><rect x="0" y="80" width="220" height="70" fill="#9fd8a8"/>${[15,85,155].map(x=>`<g><rect x="${x}" y="100" width="55" height="30" rx="4" fill="#8a6b52"/>${[8,20,32,44].map(d=>`<path d="M${x+d} 100 q-4 -14 0 -20 q4 6 0 20" fill="#3c9a4a"/>`).join('')}</g>`).join('')}${[40,110,180].map((x,i)=>`<g transform="translate(${x} 78)"><circle cx="0" cy="-10" r="7" fill="#f2c38b"/><rect x="-8" y="-3" width="16" height="20" rx="4" fill="${['#d93a66','#4a86c8','#d9902b'][i]}"/><path d="M8 4 l12 10" stroke="#8a8a8a" stroke-width="3"/></g>`).join('')}<circle cx="190" cy="24" r="12" fill="#ffd166"/></svg>`,
airport:`<svg viewBox="0 0 220 150" role="img" aria-label="Passengers waiting at an airport after a delay"><rect width="220" height="150" rx="12" fill="#eef1f6"/><rect x="0" y="0" width="220" height="60" fill="#cfe3ff"/><path d="M150 30 l40 -8 l4 4 l-28 10 l-6 12 l-6 0 l2 -10 l-12 4z" fill="#8a8a8a"/><rect x="14" y="14" width="96" height="34" rx="4" fill="#3a1430"/><text x="20" y="28" font-size="9" fill="#ffd166">FLIGHT 254</text><text x="20" y="42" font-size="9" fill="#ff8a8a">DELAYED</text><rect x="0" y="110" width="220" height="40" fill="#c9c2b8"/>${[20,55,90,125,160,195].map((x,i)=>`<g transform="translate(${x} 100)"><rect x="-12" y="6" width="24" height="6" fill="#5d6b74"/><circle cx="0" cy="-10" r="6" fill="#f2c38b"/><rect x="-7" y="-4" width="14" height="14" rx="3" fill="${['#7a5bd0','#2f9e8f','#d93a66','#d9902b','#4a86c8','#8a8a8a'][i]}"/>${i%2?`<rect x="8" y="4" width="10" height="12" rx="2" fill="#3d4a5c"/>`:''}</g>`).join('')}</svg>`,
interview:`<svg viewBox="0 0 220 150" role="img" aria-label="A candidate waiting for a job interview"><rect width="220" height="150" rx="12" fill="#f4efe8"/><rect x="130" y="20" width="60" height="100" rx="4" fill="#b98b5e"/><circle cx="180" cy="72" r="3" fill="#ffd166"/><rect x="138" y="30" width="44" height="14" rx="2" fill="#fff"/><text x="160" y="40" text-anchor="middle" font-size="7" fill="#3a1430">INTERVIEWS</text><rect x="0" y="120" width="220" height="30" fill="#d6cbbd"/><rect x="20" y="96" width="80" height="8" fill="#5d6b74"/><rect x="24" y="104" width="4" height="16" fill="#5d6b74"/><rect x="92" y="104" width="4" height="16" fill="#5d6b74"/><g transform="translate(60 74)"><circle cx="0" cy="-8" r="8" fill="#f2c38b"/><rect x="-10" y="0" width="20" height="22" rx="4" fill="#3d4a5c"/><rect x="-14" y="14" width="18" height="12" rx="2" fill="#fff" stroke="#ccc"/></g><text x="34" y="40" font-size="16" fill="#8a8a8a">?</text><text x="80" y="52" font-size="12" fill="#8a8a8a">?</text><circle cx="40" cy="22" r="10" fill="#fff" stroke="#ccc"/><path d="M40 16 v6 l4 3" stroke="#3a1430" stroke-width="1.5" fill="none"/></svg>`,
marathon:`<svg viewBox="0 0 220 150" role="img" aria-label="Runners at the start of a marathon"><rect width="220" height="150" rx="12" fill="#dff1ff"/><rect x="0" y="104" width="220" height="46" fill="#9aa8b1"/><rect x="20" y="20" width="6" height="84" fill="#d93a66"/><rect x="194" y="20" width="6" height="84" fill="#d93a66"/><rect x="20" y="20" width="180" height="18" fill="#d93a66"/><text x="110" y="33" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">START · 42 KM</text>${[40,62,84,106,128,150,172].map((x,i)=>`<g transform="translate(${x} ${88+(i%2)*6})"><circle cx="0" cy="-12" r="6" fill="#f2c38b"/><rect x="-7" y="-5" width="14" height="16" rx="3" fill="${['#2f9e8f','#d9902b','#7a5bd0','#4a86c8','#d93a66','#3c9a4a','#8a8a8a'][i]}"/><rect x="-4" y="-1" width="8" height="6" fill="#fff"/><rect x="-6" y="11" width="4" height="10" fill="#3d4a5c"/><rect x="2" y="11" width="4" height="10" fill="#3d4a5c"/></g>`).join('')}</svg>`,
violin:`<svg viewBox="0 0 220 150" role="img" aria-label="A musician practising the violin"><rect width="220" height="150" rx="12" fill="#f7efe6"/><rect x="0" y="118" width="220" height="32" fill="#c9b49a"/><rect x="150" y="60" width="4" height="58" fill="#5d4a3a"/><rect x="138" y="52" width="30" height="22" rx="2" fill="#fff" stroke="#ccc"/>${[58,62,66].map(y=>`<line x1="142" x2="164" y1="${y}" y2="${y}" stroke="#999"/>`).join('')}<g transform="translate(80 70)"><circle cx="0" cy="-22" r="10" fill="#f2c38b"/><rect x="-12" y="-10" width="24" height="40" rx="6" fill="#7a5bd0"/><rect x="-8" y="30" width="7" height="18" fill="#3d4a5c"/><rect x="2" y="30" width="7" height="18" fill="#3d4a5c"/><ellipse cx="14" cy="-12" rx="9" ry="14" transform="rotate(-50 14 -12)" fill="#a0522d"/><line x1="-10" y1="-30" x2="40" y2="4" stroke="#5d4a3a" stroke-width="2"/></g></svg>`,
chess:`<svg viewBox="0 0 220 150" role="img" aria-label="Two people playing chess in a park"><rect width="220" height="150" rx="12" fill="#e6f4ff"/><rect x="0" y="90" width="220" height="60" fill="#9fd8a8"/><circle cx="30" cy="40" r="22" fill="#3c9a4a"/><rect x="27" y="58" width="6" height="34" fill="#8a6b52"/><rect x="80" y="84" width="60" height="6" fill="#8a6b52"/><rect x="106" y="90" width="8" height="26" fill="#8a6b52"/>${[0,1,2,3].map(r=>[0,1,2,3].map(c=>`<rect x="${90+c*10}" y="${74+r*2.5}" width="10" height="2.5" fill="${(r+c)%2?'#3a1430':'#fff'}"/>`).join('')).join('')}<g transform="translate(62 70)"><circle cx="0" cy="-8" r="8" fill="#f2c38b"/><rect x="-9" y="0" width="18" height="24" rx="4" fill="#d93a66"/></g><g transform="translate(158 70)"><circle cx="0" cy="-8" r="8" fill="#e0b088"/><rect x="-9" y="0" width="18" height="24" rx="4" fill="#4a86c8"/><path d="M-9 4 l-12 6" stroke="#e0b088" stroke-width="4"/></g></svg>`,
pottery:`<svg viewBox="0 0 220 150" role="img" aria-label="Someone making a pot on a potter's wheel"><rect width="220" height="150" rx="12" fill="#f3ece4"/><rect x="0" y="116" width="220" height="34" fill="#c9b49a"/><ellipse cx="120" cy="96" rx="40" ry="8" fill="#5d6b74"/><rect x="112" y="98" width="16" height="20" fill="#5d6b74"/><path d="M106 92 q-4 -22 6 -30 h16 q10 8 6 30z" fill="#b8734a"/><g transform="translate(70 60)"><circle cx="0" cy="-10" r="9" fill="#f2c38b"/><rect x="-11" y="0" width="22" height="34" rx="6" fill="#2f9e8f"/><path d="M10 8 q22 4 32 16" stroke="#f2c38b" stroke-width="5" fill="none"/></g><rect x="20" y="40" width="40" height="30" rx="2" fill="#fff" stroke="#ddd"/>${[30,44].map(x=>`<path d="M${x} 66 q-4 -12 2 -16 h6 q6 4 2 16z" fill="#d9902b"/>`).join('')}</svg>`,
study:`<svg viewBox="0 0 220 150" role="img" aria-label="Students working the night before a deadline"><rect width="220" height="150" rx="12" fill="#2b2350"/><circle cx="190" cy="26" r="12" fill="#ffe8a3"/><rect x="0" y="100" width="220" height="50" fill="#5b4a3a"/><rect x="30" y="92" width="160" height="10" fill="#8a6b52"/>${[60,110,160].map((x,i)=>`<g transform="translate(${x} 70)"><circle cx="0" cy="-6" r="7" fill="#f2c38b"/><rect x="-9" y="2" width="18" height="20" rx="3" fill="${['#7a5bd0','#2f9e8f','#d93a66'][i]}"/></g>`).join('')}<rect x="44" y="80" width="26" height="14" rx="2" fill="#cfe3ff"/><rect x="120" y="80" width="26" height="14" rx="2" fill="#cfe3ff"/><rect x="88" y="86" width="16" height="6" fill="#fff"/><rect x="150" y="84" width="10" height="10" rx="2" fill="#e8d5c0"/><text x="110" y="128" text-anchor="middle" font-size="11" fill="#ffe8a3">DEADLINE 9:00</text><text x="30" y="30" font-size="12" fill="#ffe8a3">02:14</text></svg>`};

/* ---------- history & question-type stats ---------- */
const QT={mc:['Trắc nghiệm','Multiple choice'],tfng:['True/False/Not Given','True/False/Not Given'],yn:['Yes/No/Not Given','Yes/No/Not Given'],match:['Nối thông tin / tiêu đề / đoạn','Matching'],gap:['Điền từ / hoàn thành câu','Gap fill / completion'],clozeMC:['UoE: trắc nghiệm điền từ','UoE: MC cloze'],clozeOpen:['UoE: điền từ tự do','UoE: open cloze'],wf:['UoE: biến đổi từ','UoE: word formation'],kwt:['UoE: viết lại câu','UoE: key word transformation'],map:['Điền nhãn bản đồ','Map labelling']};
const QTIP={mc:['Gạch chân từ khóa trong câu hỏi, loại trừ đáp án sai trước. Đáp án đúng thường diễn đạt lại ý bài, không lặp nguyên từ.','Underline keywords, eliminate wrong options first; the answer is usually a paraphrase.'],
 tfng:['Phân biệt rõ: FALSE là bài nói ngược lại, NOT GIVEN là bài không nhắc tới. Đừng suy diễn bằng kiến thức riêng.','FALSE contradicts the text; NOT GIVEN is simply not there. Do not use outside knowledge.'],
 yn:['Câu hỏi về QUAN ĐIỂM tác giả: tìm từ đánh giá (understandably, in my view, arguably).','These test the writer\'s views: look for evaluative language.'],
 match:['Đọc câu đầu và câu cuối mỗi đoạn trước; với nối người–ý kiến, gạch chân tên trong bài để quét nhanh.','Read first and last sentences of paragraphs; highlight names for people-matching.'],
 gap:['Đoán loại từ cần điền trước khi nghe/đọc, kiểm tra giới hạn số từ và chính tả (số nhiều, đuôi -s).','Predict the word type, respect the word limit and check spelling and plurals.'],
 clozeMC:['Học theo cụm collocation (raise concerns, take effect), cụm động từ và giới từ đi kèm.','Learn collocations, phrasal verbs and dependent prepositions as chunks.'],
 clozeOpen:['Chỗ trống thường là từ chức năng: giới từ, mạo từ, đại từ quan hệ, từ nối, trợ động từ.','Gaps are usually grammar words: prepositions, articles, relatives, linkers, auxiliaries.'],
 wf:['Xác định loại từ cần (danh/tính/trạng/động từ), rồi xem nghĩa có cần phủ định hay số nhiều không.','Identify the part of speech, then check for negative prefixes or plurals.'],
 kwt:['Mỗi câu thường kiểm tra 2 điểm: một cấu trúc ngữ pháp và một cụm từ. Ôn đảo ngữ, bị động, câu điều kiện, wish.','Each item usually tests two things; revise inversion, passives, conditionals, wish.'],
 map:['Xác định điểm xuất phát và hướng trước khi nghe; chú ý từ chỉ vị trí: opposite, next to, at the end of.','Find the starting point and direction first; listen for opposite, next to, at the end of.']};
function logAttempt(kind,groupsOrU,pre,isU,noHist,title){const P2=P;if(title)curTitle=L('Đề ','Test ')+(TI()+1)+' · '+title;P2.hist=P2.hist||[];P2.qt=P2.qt||{};let r=0,t=0;
  const add=(ty,ok)=>{const q=P2.qt[ty]=P2.qt[ty]||{r:0,t:0};q.t++;if(ok)q.r++;t++;if(ok)r++};
  if(isU){const u=groupsOrU;u.items.forEach((it,i)=>{const v=st.ans[pre+':0:'+i];const ok=u.type==='clozeMC'?v===it.a:okGap(v||'',it.a);add(u.type,ok);if(!ok)mAdd(mSnap(u,it,i,true))})}
  else groupsOrU.forEach((g,gi)=>g.items.forEach((it,i)=>{const v=st.ans[pre+':'+gi+':'+i];const ok=g.type==='gap'?okGap(v||'',it.a):v===it.a;add(g.map?'map':g.type,ok);if(!ok)mAdd(mSnap(g,it,i,false))}));
  if(!noHist)P2.hist.push({d:Date.now(),ex:P.ex,t:TI(),k:kind,r,n:t});if(P2.hist.length>400)P2.hist=P2.hist.slice(-400);saveP();return {r,t}}

/* ---------- study plan ---------- */
const TGT={ielts:[['6.5','IELTS 6.5'],['7.0','IELTS 7.0 (C1)'],['7.5','IELTS 7.5'],['8.0','IELTS 8.0+']],vstep:[['B2','Bậc 4 (B2)'],['C1','Bậc 5 (C1)']],cae:[['180','180+ (Grade C, C1)'],['193','193+ (Grade B)'],['200','200+ (Grade A, C2)']],cpe:[['200','200+ (Grade C, C2)'],['213','213+ (Grade B)'],['220','220+ (Grade A)']]};
function planHTML(){const pl=(P.plan||{})[P.ex]||{},today=new Date();today.setHours(0,0,0,0);
  const tg=TGT[P.ex],lv=P.place?P.place.lv:null;
  let h=`<div class="card"><h3>${L('Lộ trình ôn thi cá nhân','Personal study plan')} · ${esc(D[P.ex].short)}</h3>
  <div class="exPlanF"><label>${L('Ngày thi','Exam date')}<input type="date" id="plDate" value="${esc(pl.date||'')}"></label>
  <label>${L('Mục tiêu','Target')}<select id="plTgt">${tg.map(x=>`<option value="${x[0]}" ${pl.tgt===x[0]?'selected':''}>${esc(x[1])}</option>`).join('')}</select></label>
  <label>${L('Số giờ học mỗi tuần','Hours per week')}<select id="plHrs">${[4,6,8,10,14].map(x=>`<option value="${x}" ${+pl.hrs===x?'selected':''}>${x} ${L('giờ','h')}</option>`).join('')}</select></label>
  <button data-act="plan">${L('Tạo lộ trình','Build plan')}</button></div>`;
  if(!pl.date){return h+`<p class="muted">${L('Nhập ngày thi và mục tiêu để nhận lịch học theo tuần.','Enter your exam date and target to get a weekly plan.')}${lv?'':' '+L('Nên làm bài kiểm tra đầu vào trước để lộ trình sát trình độ hơn.','Take the placement test first for a better plan.')}</p></div>`}
  const ed=new Date(pl.date+'T00:00:00'),days=Math.round((ed-today)/864e5);
  if(isNaN(days))return h+'</div>';
  if(days<0)return h+`<p>${L('Ngày thi đã qua. Hãy chọn ngày thi mới.','That date has passed. Choose a new exam date.')}</p></div>`;
  const weeks=Math.max(1,Math.ceil(days/7)),start=new Date(pl.made||Date.now());start.setHours(0,0,0,0);const curW=Math.min(weeks,Math.max(1,Math.floor((today-start)/864e5/7)+1));
  const sess=Math.max(2,Math.round(pl.hrs/1.5)),n=CNT(P.ex),weak=Object.entries(P.qt||{}).filter(([k,v])=>v.t>=4&&(!['clozeMC','clozeOpen','wf','kwt'].includes(k)||CAM(P.ex))).sort((a,b)=>a[1].r/a[1].t-b[1].r/b[1].t)[0];
  const fEnd=weeks>=6?Math.max(1,Math.round(weeks*.25)):0,mStart=weeks-Math.max(1,Math.round(weeks*.2))+1;
  const wl=P.ex==='ielts'?['Task 1','Task 2']:P.ex==='vstep'?[L('Bài 1 (thư)','Task 1 (letter)'),L('Bài 2 (luận)','Task 2 (essay)')]:['Part 1 essay','Part 2'];
  const weeksH=[];for(let w=1;w<=weeks;w++){const t=AV(P.ex)[(w-1)%n],ph=w<=fEnd?0:w>=mStart?2:1,items=[];
    if(ph===0)items.push(L('10 từ mới mỗi ngày (tab Từ vựng) và 15 từ ở mục Từ vựng thi','10 new words a day plus 15 exam words'),L('1–2 chủ điểm ngữ pháp C1 (đảo ngữ, câu chẻ, mệnh đề rút gọn)','1–2 C1 grammar points'),L('3 bài trong thư viện Đọc và 2 bài Nghe có chép chính tả','3 library texts and 2 dictations'),w===1&&!lv?L('Làm bài kiểm tra đầu vào','Take the placement test'):L(`Làm thử phần Đọc của Đề ${t} để chẩn đoán`,`Try Test ${t} Reading as a diagnostic`));
    else if(ph===1){items.push(L(`Đề ${t}: phần Đọc có bấm giờ`,`Test ${t}: timed Reading`),L(`Đề ${t}: phần Nghe ở chế độ thi thật`,`Test ${t}: Listening in real-test mode`),L(`Đề ${t}: Viết ${wl[w%2]} rồi nhờ AI chấm`,`Test ${t}: Writing ${wl[w%2]} with AI marking`),L(`Đề ${t}: luyện Nói đủ các phần, ghi âm và so với bài mẫu`,`Test ${t}: all Speaking parts, compare with models`));
      if(CAM(P.ex))items.push(L(`Đề ${t}: Use of English (8 phút mỗi phần)`,`Test ${t}: Use of English`));
      if(weak)items.push(L(`Ôn dạng hay sai nhất: ${QT[weak[0]][0]}`,`Fix your weakest type: ${QT[weak[0]][1]}`));}
    else items.push(L(`Thi thử trọn Đề ${t} có bấm giờ`,`Full timed mock: Test ${t}`),L('Xem lại mọi câu sai và ghi lý do vào sổ lỗi','Review every mistake and log why'),L(`Viết 1 bài ${wl[1]} trong đúng thời gian thi`,`Write one ${wl[1]} under exam timing`),L('Nói mô phỏng đủ các phần với bạn học hoặc tự ghi âm','Simulate the Speaking test'));
    weeksH.push(`<details class="exWeek ${w===curW?'cur':''}" ${w===curW?'open':''}><summary><b>${L('Tuần','Week')} ${w}</b> · ${[L('Nền tảng','Foundation'),L('Luyện kỹ năng theo đề','Skills by test'),L('Thi thử & sửa lỗi','Mocks & review')][ph]}${w===curW?` <span class="badge sm">${L('tuần này','this week')}</span>`:''}</summary><ul>${items.slice(0,Math.min(items.length,sess+1)).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`)}
  const gap=lv&&((P.ex==='ielts'&&+pl.tgt>=7&&!/C1/.test(lv))||(P.ex==='vstep'&&pl.tgt==='C1'&&!/C1/.test(lv))||(P.ex==='cae'&&!/C1/.test(lv))||(P.ex==='cpe'&&!/C2/.test(lv)));
  h+=`<div class="exCount"><b>${days}</b> ${L('ngày đến kỳ thi','days to go')} · ${weeks} ${L('tuần','weeks')} · ${pl.hrs} ${L('giờ/tuần','h/week')}${lv?` · ${L('trình độ hiện tại','current level')}: <b>${esc(lv)}</b>`:''}</div>`;
  if(gap)h+=`<p class="exWarn">${L('Khoảng cách giữa trình độ hiện tại và mục tiêu khá lớn. Nếu được, hãy tăng số giờ học hoặc lùi ngày thi.','The gap between your level and target is large; consider more hours or a later date.')}</p>`;
  if(n<weeks)h+=`<p class="muted">${L(`Hiện có ${n} đề; các tuần sau sẽ lặp lại đề cũ cho đến khi có đề mới.`,`${n} tests are available now; later weeks repeat them until new ones arrive.`)}</p>`;
  return h+`<div class="exWeeks">${weeksH.join('')}</div></div>`}

/* ---------- progress ---------- */
function progHTML(){const hs=(P.hist||[]).filter(x=>x.ex===P.ex),K={read:L('Đọc','Reading'),listen:L('Nghe','Listening'),uoe:'Use of English',mock:L('Thi thử','Mock')};
  let h=planHTML();
  h+=`<div class="card" style="margin-top:18px"><h3>${L('Điểm qua các lần làm','Scores over time')} · ${esc(D[P.ex].short)}</h3><p><a href="#prog">${L('Xem biểu đồ tiến bộ của mọi phần →','See all progress charts →')}</a></p>`;
  if(!hs.length)h+=`<p class="muted">${L('Chưa có lần làm nào. Hãy làm một phần Đọc, Nghe hoặc thi thử để bắt đầu theo dõi.','No attempts yet. Do a Reading, Listening or mock section to start tracking.')}</p>`;
  else{const kinds=Object.keys(K).filter(k=>hs.some(x=>x.k===k)),len=Math.max(...kinds.map(k=>hs.filter(x=>x.k===k).length));
    const cats=Array.from({length:Math.min(len,20)},(_,i)=>String(i+1));h+=lineSVG({title:L('Tỉ lệ đúng (%) theo lần làm','Percentage correct by attempt'),unit:'%',max:100,step:20,cats,series:kinds.map(k=>{const a=hs.filter(x=>x.k===k).slice(-20).map(x=>Math.round(x.r/x.n*100));return {n:K[k],v:cats.map((_,i)=>a[i]!=null?a[i]:null)}})});
    const last=hs.slice(-12).reverse();h+=`<div class="exTableW"><table class="exTable"><tr><th>${L('Ngày','Date')}</th><th>${L('Đề','Test')}</th><th>${L('Phần','Section')}</th><th>${L('Kết quả','Score')}</th><th>${L('Ước lượng','Estimate')}</th></tr>${last.map(x=>`<tr><td>${new Date(x.d).toLocaleDateString(B.lang()==='en'?'en-GB':'vi-VN')}</td><td>${x.t+1}</td><td>${esc(K[x.k]||x.k)}</td><td>${x.r}/${x.n} (${Math.round(x.r/x.n*100)}%)</td><td>${esc(estimate(x.r/x.n))}</td></tr>`).join('')}</table></div>`}
  h+=`</div><div class="card" style="margin-top:18px"><h3>${L('Độ chính xác theo dạng câu hỏi','Accuracy by question type')}</h3>`;
  const q=Object.entries(P.qt||{}).filter(([k,v])=>v.t>0).sort((a,b)=>a[1].r/a[1].t-b[1].r/b[1].t);
  if(!q.length)h+=`<p class="muted">${L('Dữ liệu sẽ xuất hiện sau khi bạn nộp bài.','Data appears after you submit answers.')}</p>`;
  else{h+=`<div class="exQT">${q.map(([k,v])=>{const p=Math.round(v.r/v.t*100);return `<div><span>${esc(L(QT[k][0],QT[k][1]))}</span><div class="prog"><i style="width:${p}%;background:${p<60?'var(--bad)':p<75?'#d9902b':'var(--ok)'}"></i></div><b>${p}%</b><small class="muted">${v.r}/${v.t}</small></div>`}).join('')}</div>`;
    const w=q.filter(([k,v])=>v.t>=3).slice(0,2);if(w.length)h+=`<h4>${L('Nên tập trung vào','Focus on')}</h4><ul>${w.map(([k])=>`<li><b>${esc(L(QT[k][0],QT[k][1]))}:</b> ${esc(L(QTIP[k][0],QTIP[k][1]))}</li>`).join('')}</ul>`}
  return h+`</div><div class="card" style="margin-top:18px"><h3>${L('Xuất báo cáo','Export a report')}</h3><p class="muted">${L('Báo cáo gồm lịch sử điểm của cả ba kỳ thi, độ chính xác theo dạng câu hỏi và sổ lỗi sai. Tệp tải về mở được trên mọi trình duyệt.','The report covers your score history for all three exams, accuracy by question type and your mistake notebook.')}</p><div class="row"><button data-act="rsave">⬇ ${L('Tải báo cáo (.html)','Download report (.html)')}</button><button class="ghost" data-act="rprint">🖨 ${L('In / lưu PDF','Print / save PDF')}</button></div><p class="muted exSync2">${syncState.on?L('☁ Tiến độ được lưu theo tài khoản và dùng được trên mọi thiết bị.','☁ Progress is saved to your account and available on every device.'):L('Tiến độ đang lưu trong trình duyệt này.','Progress is stored in this browser.')}</p></div>`}

/* ---------- exam vocabulary ---------- */
const EV=window.EXAM_VOCAB||{};let evG=Object.keys(EV)[0],evQ=null;
function vocabHTML(){if(!evG)return '<div class="card"><p>…</p></div>';const g=EV[evG];
  let h=`<div class="tabs exPick">${Object.keys(EV).map(k=>`<button data-act="evg" data-g="${k}" aria-pressed="${k===evG}">${esc(L(EV[k].name[0],EV[k].name[1]))} · ${EV[k].items.length}</button>`).join('')}</div>`;
  h+=`<div class="grid2 exSet"><div class="card"><p class="muted">${esc(L(g.desc[0],g.desc[1]))}</p><div class="exVList">${g.items.map((x,i)=>`<div class="exV"><div><b>${esc(x[0])}</b> <small class="muted">${esc(x[1])}</small><button class="exSpk" data-act="say" data-say="${esc(x[0])}" aria-label="${L('Nghe','Listen')}">🔊</button><br><span>${esc(x[2])}</span><br><i class="muted">${esc(x[3])}</i></div><button class="ghost exAdd" data-act="evadd" data-i="${i}">+ ${L('Sổ từ','Word book')}</button></div>`).join('')}</div></div>`;
  h+=`<div class="card"><h3>${L('Kiểm tra nhanh','Quick quiz')}</h3>${evQ&&evQ.g===evG?evQuizHTML():`<p>${L('10 câu chọn nghĩa đúng cho nhóm từ này.','10 meaning questions for this set.')}</p><button data-act="evquiz">${L('Bắt đầu','Start')}</button>`}</div></div>`;return h}
function evQuizHTML(){const q=evQ,g=EV[q.g];if(q.i>=q.items.length)return `<div class="exRes"><b>${q.ok}/${q.items.length}</b> ${L('câu đúng','correct')}</div><button data-act="evquiz">${L('Làm lại','Again')}</button>`;
  const it=q.items[q.i],x=g.items[it.k];return `<p class="muted">${q.i+1}/${q.items.length}</p><p class="exQ">${esc(x[0])} <small class="muted">${esc(x[1])}</small></p><div class="opts">${it.o.map(j=>`<button data-act="evans" data-j="${j}" class="${q.sel==null?'':j===it.k?'right':j===q.sel?'wrong':''}" ${q.sel==null?'':'disabled'}>${esc(g.items[j][2])}</button>`).join('')}</div>${q.sel!=null?`<p class="exEx">${esc(x[3])}</p><button data-act="evnext">${L('Câu tiếp','Next')}</button>`:''}`}
function evStart(){const g=EV[evG],n=g.items.length,idx=[...Array(n).keys()].sort(()=>Math.random()-.5).slice(0,Math.min(10,n));
  evQ={g:evG,i:0,ok:0,sel:null,items:idx.map(k=>{const o=new Set([k]);while(o.size<Math.min(4,n))o.add(Math.floor(Math.random()*n));return {k,o:[...o].sort(()=>Math.random()-.5)}})}}

/* ---------- main render ---------- */
const TABS=()=>[['ov',L('Tổng quan & mẹo','Overview & tips')],['read',L('Đọc','Reading')],['listen',L('Nghe','Listening')],['write',L('Viết','Writing')],['speak',L('Nói','Speaking')]].concat(ex().uoe||CAM(P.ex)?[['uoe','Use of English']]:[]).concat([['drill',L('Luyện viết nhanh','Writing drills')],['mock',L('Thi thử','Mock test')],['mist',L('Sổ lỗi sai','Mistakes')+(mDueN()?' ('+mDueN()+')':'')],['vocab',L('Từ vựng thi','Exam vocabulary')],['prog',L('Tiến độ & lộ trình','Progress & plan')]]);
function pickerHTML(list,kind){return `<div class="tabs exPick">${list.map((x,i)=>{const b=P.best[PX()+':'+kind+':'+i];return `<button data-act="pick" data-kind="${kind}" data-i="${i}" aria-pressed="${st.idx[kind]===i}">${esc(x)}${b!==undefined?` · ${b}%`:''}</button>`}).join('')}</div>`}
function testsHTML(){const n=CNT(P.ex),ti=TI();let b='';for(const num of AV(P.ex)){const i=num-1;const done=Object.keys(P.best).some(k=>k.startsWith(P.ex+':'+i+':'));b+=`<button data-act="test" data-i="${i}" aria-pressed="${i===ti}" class="${done?'done':''}">${i+1}${done?' ✓':''}</button>`}
  return `<div class="card exTests"><div class="row" style="justify-content:space-between"><b>${L('Chọn đề','Choose a test')} · ${esc(D[P.ex].short)}</b><span class="badge">${P.ex==='cpe'?n:n+'/'+TARGET} ${L('đề đầy đủ','full tests')}</span></div><div class="exTestBtns">${b}</div><p class="muted" style="margin:6px 0 0;font-size:15px">${L('Mỗi đề có đủ các phần như đề thật. Đề mới được bổ sung dần theo từng đợt.','Each test has every part of the real exam. New tests are added in batches.')}</p></div>`}
function render(){
  const e=ex();if(!e)return;const tabs=TABS();if(!tabs.some(t=>t[0]===P.tab))P.tab='ov';
  const ready=P.tab==='ov'||P.tab==='vocab'||P.tab==='prog'||P.tab==='mist'||P.tab==='drill'||ensure();
  let h=`<div class="tabs exExams">${EXS.map(k=>`<button data-act="exam" data-ex="${k}" aria-pressed="${P.ex===k}">${esc(L(D[k].name[0],D[k].name[1]))}</button>`).join('')}</div>${placeHTML()}
  ${testsHTML()}<div class="tabs exTabs">${tabs.map(t=>`<button data-act="tab" data-tab="${t[0]}" aria-pressed="${P.tab===t[0]}">${t[1]}</button>`).join('')}</div>`;
  const T=P.tab;
  if(!ready){h+=`<div class="card"><p>${loading[P.ex+TI()]===-1?L('Không tải được đề này. Hãy thử tải lại trang.','Could not load this test. Try reloading the page.'):L('Đang tải đề…','Loading test…')}</p></div>`;root.innerHTML=h;return}
  if(T==='ov'){const o=e.overview;h+=`<div class="card"><p>${esc(L(o.intro[0],o.intro[1]))}</p><div class="exTableW"><table class="exTable"><tr><th>${L('Kỹ năng','Paper')}</th><th>${L('Thời gian','Time')}</th><th>${L('Nội dung','Content')}</th></tr>${o.rows.map(r=>`<tr><td><b>${esc(L(r[0],r[1]))}</b></td><td>${esc(r[2])}</td><td>${esc(L(r[3],r[4]))}</td></tr>`).join('')}</table></div>
    <h4>${L('Cách tính điểm','Scoring')}</h4><p>${esc(L(o.score[0],o.score[1]))}</p><h4>${L('Chiến thuật để đạt C1','Strategies for C1')}</h4><ol class="exTips">${o.tips.map(t=>`<li>${esc(L(t[0],t[1]))}</li>`).join('')}</ol>
    <p class="muted">${L('Nội dung luyện tập trong tab này được soạn mới theo đúng dạng đề, không phải đề thi thật. Hãy xem thêm đề mẫu chính thức trên trang của đơn vị tổ chức thi.','All practice material here is original, written in the exam format; it is not taken from real papers. Also use the official sample tests.')}</p></div>`}
  else if(T==='read'){const i=Math.min(st.idx.read,e.reading.length-1),it=e.reading[i];h+=pickerHTML(e.reading.map(x=>x.t),'read')+`<div class="card exTmCard">${tmBar(it.mins)}</div>`+setHTML('read',it,PX()+':read:'+i)}
  else if(T==='listen'){const i=Math.min(st.idx.listen,e.listening.length-1),it=e.listening[i];h+=pickerHTML(e.listening.map(x=>x.t),'listen')+setHTML('listen',it,PX()+':listen:'+i)}
  else if(T==='write'){const i=Math.min(st.idx.write,e.writing.length-1);h+=pickerHTML(e.writing.map(x=>L(x.t[0],x.t[1])),'write')+writeHTML(e.writing[i],PX()+':write:'+i)}
  else if(T==='speak'){const i=Math.min(st.idx.speak,e.speaking.length-1);h+=pickerHTML(e.speaking.map(x=>L(x.part[0],x.part[1])),'speak')+speakHTML(e.speaking[i],PX()+':speak:'+i)}
  else if(T==='uoe'){const i=Math.min(st.idx.uoe,e.uoe.length-1);h+=pickerHTML(e.uoe.map(x=>x.t),'uoe')+uoeHTML(e.uoe[i],PX()+':uoe:'+i)}
  else if(T==='mock')h+=mockHTML();
  else if(T==='vocab')h+=vocabHTML();
  else if(T==='prog')h+=progHTML();
  else if(T==='mist')h+=mistHTML();
  else if(T==='drill')h+=drillHTML();
  root.innerHTML=h;tmPaint();try{renderToday()}catch(er){}
}
window.EXAM_RENDER=render;

function resetItem(mins){B.stopSpeak&&B.stopSpeak();tmSet(mins||0)}
function curMins(){const e=ex();if(!cur())return 0;/* test still loading */if(P.tab==='read')return e.reading[st.idx.read].mins;if(P.tab==='write')return e.writing[st.idx.write].mins;return 0}

/* ---------- dates ---------- */
const ymdL=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const todayL=()=>ymdL(new Date());
const addDL=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymdL(d)};

/* ---------- mistakes notebook (spaced review) ---------- */
const MINT=[0,1,3,7,14,30];
const shuffleA=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let curTitle='';
function clozeCtx(text,n){const s=String(text),pos=s.indexOf('{'+n+'}');if(pos<0)return '___';
  let a=Math.max(s.lastIndexOf('. ',pos),s.lastIndexOf('? ',pos),s.lastIndexOf('! ',pos));a=a<0?0:a+2;
  let z=s.slice(pos).search(/[.?!](\s|$)/);z=z<0?s.length:pos+z+1;
  return s.slice(a,z).replace('{'+n+'}','___').replace(/\{\d\}/g,'…')}
function mSnap(g,it,i,isU){const base={ex:P.ex,src:curTitle,exn:D[P.ex].short,e:it.ex||''};
  if(isU){const u=g;
    if(u.type==='clozeMC')return Object.assign(base,{t:'mc',q:clozeCtx(u.text,i+1),o:it.o,a:it.a});
    if(u.type==='kwt')return Object.assign(base,{t:'gap',q:it.s1+'\n'+it.key+': '+it.s2,a:it.a});
    return Object.assign(base,{t:'gap',q:clozeCtx(u.text,i+1)+(u.type==='wf'?' ('+it.root+')':''),a:it.a})}
  if(g.type==='mc')return Object.assign(base,{t:'mc',q:it.q,o:it.o,a:it.a});
  if(g.type==='tfng'||g.type==='yn')return Object.assign(base,{t:g.type,q:it.q,a:it.a});
  if(g.type==='match')return Object.assign(base,{t:'match',q:it.q,opts:g.opts,a:it.a,ins:g.ins[0]});
  return Object.assign(base,{t:'gap',q:it.q,a:it.a})}
/* Wrong answers now go to the site-wide notebook (mistakes.js, page #mist). */
function mAdd(sn){if(window.BLOOM_MIST)window.BLOOM_MIST.add(Object.assign(sn,{cat:'exam',src:(sn.exn?sn.exn+' · ':'')+(sn.src||'')}))}
const MS=()=>window.BLOOM_MIST?window.BLOOM_MIST.stats():{n:0,done:0,due:0};
const mDueN=()=>window.BLOOM_MIST?window.BLOOM_MIST.due():0;
window.EXAM_MIST_DUE=mDueN;

function mOk(m,v){if(m.t==='gap')return okGap(v||'',m.a);return v===m.a}
function mAnsText(m){if(m.t==='mc')return m.o[m.a];if(m.t==='gap')return m.a[0];if(m.t==='tfng')return {T:'TRUE',F:'FALSE',NG:'NOT GIVEN'}[m.a];if(m.t==='yn')return {Y:'YES',N:'NO',NG:'NOT GIVEN'}[m.a];return m.a}
function mistHTML(){const m=MS();
  return `<div class="card"><h3>${L('Sổ lỗi sai','Mistake notebook')}</h3><p class="muted">${L('Câu sai trong đề luyện, bài kiểm tra trình độ và mọi bài học khác giờ được gom vào một sổ chung.','Mistakes from practice tests, the placement test and every other lesson now live in one notebook.')}</p>
  <div class="exMStats"><div><b>${m.due}</b><span>${L('đến hạn hôm nay','due today')}</span></div><div><b>${m.n}</b><span>${L('đang theo dõi','in notebook')}</span></div><div><b>${m.done}</b><span>${L('đã nắm vững','mastered')}</span></div></div>
  <div class="row" style="margin-top:12px"><a href="#mist"><button>${L('Mở sổ lỗi sai','Open the notebook')} →</button></a></div></div>`}

/* ---------- today dashboard (home) ---------- */
function vocabDue(){try{const S=B.getS(),t=todayL();return (S.learned||[]).filter(i=>S.srs&&S.srs[i]&&S.srs[i].due<=t).length}catch(e){return 0}}
function planWeek(exk){const pl=(P.plan||{})[exk];if(!pl||!pl.date)return null;const t0=new Date();t0.setHours(0,0,0,0);const days=Math.round((new Date(pl.date+'T00:00:00')-t0)/864e5);if(isNaN(days)||days<0)return null;
  const weeks=Math.max(1,Math.ceil(days/7)),start=new Date(pl.made||Date.now());start.setHours(0,0,0,0);const w=Math.min(weeks,Math.max(1,Math.floor((t0-start)/864e5/7)+1));
  const fEnd=weeks>=6?Math.max(1,Math.round(weeks*.25)):0,mStart=weeks-Math.max(1,Math.round(weeks*.2))+1,ph=w<=fEnd?0:w>=mStart?2:1;return {days,w,weeks,ph}}
function nextTest(exk){const l=AV(exk);for(const num of l){const i=num-1;if(P.best[exk+':'+i+':read:0']===undefined)return {num,part:'read'};if(P.best[exk+':'+i+':listen:0']===undefined)return {num,part:'listen'}}return {num:l[l.length-1],part:'mock'}}
/* The home page has one study card, the 30-minute plan (daily-plan.js). Review and mistakes are already blocks there;
   this adds the exam countdown and two optional extras (next practice test, quick writing drill). */
function todayParts(){const exk=P.ex,pw=planWeek(exk),nt=nextTest(exk),PH=[L('Nền tảng','Foundation'),L('Luyện kỹ năng theo đề','Skills by test'),L('Thi thử & sửa lỗi','Mocks & review')];
  const head=pw?`<b>${pw.days}</b> ${L('ngày đến kỳ thi','days to your exam')} ${esc(D[exk].short)} · ${L('Tuần','Week')} ${pw.w}/${pw.weeks}: ${PH[pw.ph]}`:'';
  const tip=pw?'':L('Đặt ngày thi trong tab Luyện thi → Tiến độ & lộ trình để có lịch học theo tuần.','Set your exam date in Exam prep → Progress & plan for a weekly schedule.');
  const extra=[`<a href="#exam" data-goto="${nt.part}" data-test="${nt.num-1}" data-exam="${exk}">${esc(D[exk].short)} ${L('Đề','Test')} ${nt.num} · ${nt.part==='read'?L('phần Đọc','Reading'):nt.part==='listen'?L('phần Nghe','Listening'):L('thi thử','mock test')}</a>`,
    `<a href="#exam" data-goto="drill">${L('1 bài luyện viết nhanh (5 phút)','One quick writing drill (5 min)')}</a>`];
  return {head,tip,extra}}
window.EXAM_TODAY_PARTS=todayParts;
function renderToday(){const box=document.getElementById('todayBox');if(box&&box.innerHTML)box.innerHTML='';if(window.DAY_PLAN)window.DAY_PLAN();syncLine()}
window.EXAM_TODAY=renderToday;
document.addEventListener('click',ev=>{const a=ev.target.closest('#todayBox a[data-goto], #dayPlan a[data-goto]');if(!a)return;if(a.dataset.exam)P.ex=a.dataset.exam;if(a.dataset.test!==undefined)P.t[P.ex]=+a.dataset.test;P.tab=a.dataset.goto;if(P.tab==='read'||P.tab==='listen')st.idx[P.tab]=0;saveP();setTimeout(()=>{render();if(P.tab==='read')tmSet(curMins())},0)});

/* Opens one part of one test, e.g. EXAM_OPEN('cae',7,'read',2) (search.js). */
window.EXAM_OPEN=(k,n,part,i)=>{if(!D[k])return;P.ex=k;P.t[k]=n-1;P.tab=part||'ov';if(part&&st.idx[part]!==undefined)st.idx[part]=i||0;saveP();location.hash='#exam';setTimeout(()=>{render();if(part==='read')tmSet(curMins());scrollTo(0,0)},0)};
/* ---------- sync across devices (db, private per user) ---------- */
const SYNC_KEYS=[['main','bloom-b2c1-v1'],['exam','bloom-exam']];
let syncState={on:false,at:0,msg:''};
function progScore(v){try{const o=JSON.parse(v||'null')||{};return (o.xp||0)+(o.count||0)+((o.hist||[]).length*10)+Object.keys(o.best||{}).length*5+((o.learned||[]).length)}catch(e){return 0}}
function hashS(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(36)+':'+s.length}
function syncLine(){const el=document.getElementById('exSyncLine');if(!el)return;el.textContent=syncState.on?(L('☁ Tiến độ được lưu theo tài khoản, dùng được trên mọi thiết bị','☁ Progress is saved to your account and works on every device')+(syncState.at?' · '+L('đồng bộ lúc ','synced at ')+new Date(syncState.at).toLocaleTimeString(B.lang()==='en'?'en-GB':'vi-VN',{hour:'2-digit',minute:'2-digit'}):'')):(!window.claude&&window.BLOOM_CLOUD_LINE?window.BLOOM_CLOUD_LINE():syncState.msg||L('Tiến độ đang lưu trong trình duyệt này.','Progress is stored in this browser.'))}
window.EXAM_SYNCLINE=syncLine;
(async function initSync(){try{
  if(!window.claude||!window.claude.use)return;
  const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
  if(!db||!user){syncState.msg=L('Tiến độ đang lưu trong trình duyệt này (cần đăng nhập để đồng bộ).','Progress is stored in this browser (sign in to sync).');syncLine();return}
  const uid=await user.id();if(!uid)return;
  const meta=(()=>{try{return JSON.parse(localStorage.getItem('bloom-sync-meta')||'{}')}catch(e){return {}}})();
  const saveMeta=()=>{try{localStorage.setItem('bloom-sync-meta',JSON.stringify(meta))}catch(e){}};
  const docOf=k=>db.doc('data/users/'+uid+'/'+k);
  let reload=false,okRead=true;
  for(const [k,lk] of SYNC_KEYS){
    const local=localStorage.getItem(lk)||'';const lh=hashS(local);
    const fresh=!meta[k];if(fresh)meta[k]={t:local?Date.now()-1:0,h:lh};
    if(meta[k].h!==lh){meta[k].h=lh;meta[k].t=Date.now()}
    let snap;try{snap=await Promise.race([docOf(k).get(),new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),10000))])}catch(e){okRead=false;continue}
    const fromCache=snap.metadata&&snap.metadata.fromCache;
    if(snap.exists){const d=snap.data();if(d&&typeof d.v==='string'&&(d.t>meta[k].t||(fresh&&progScore(d.v)>=progScore(local)))&&hashS(d.v)!==lh){try{localStorage.setItem(lk,d.v);meta[k]={t:d.t,h:hashS(d.v)};reload=true}catch(e){}}
      else if(meta[k].t>(d.t||0)&&local){await docOf(k).set({v:local,t:meta[k].t})}}
    else if(!fromCache&&local){await docOf(k).set({v:local,t:meta[k].t})}
  }
  saveMeta();
  if(reload&&!sessionStorage.getItem('bloom-sync-reloaded')){sessionStorage.setItem('bloom-sync-reloaded','1');B.toast&&B.toast(L('Đã tải tiến độ từ thiết bị khác','Loaded your progress from another device'));setTimeout(()=>location.reload(),900);return}
  syncState.on=okRead;syncState.at=Date.now();syncLine();
  let busy=false;
  const push=async()=>{if(busy)return;busy=true;try{for(const [k,lk] of SYNC_KEYS){const local=localStorage.getItem(lk)||'';const h=hashS(local);if(local&&h!==meta[k].h){meta[k]={t:Date.now(),h};await docOf(k).set({v:local,t:meta[k].t});saveMeta();syncState.at=Date.now();syncLine()}}}catch(e){}busy=false};
  setInterval(push,20000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push()});
}catch(e){syncState.msg=L('Không đồng bộ được lúc này; tiến độ vẫn lưu trong trình duyệt.','Sync is unavailable right now; progress is still saved in this browser.');syncLine()}})();

/* ---------- exports (downloads + print) ---------- */
function reportDoc(title,body){return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:820px;margin:32px auto;padding:0 20px;color:#2a1a2e;line-height:1.55}h1{font-size:26px;margin:0 0 4px}h2{font-size:19px;margin:26px 0 8px;border-bottom:2px solid #f3c6d4;padding-bottom:4px}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid #e6d8e4;padding:6px 8px;text-align:left;vertical-align:top;font-size:14px}th{background:#f6eefb}.muted{color:#7a6b7e;font-size:13px}pre{white-space:pre-wrap;font-family:inherit;background:#faf6f1;padding:12px;border-radius:8px}@media print{body{margin:0}}</style></head><body><h1>${esc(title)}</h1><p class="muted">Bloom English · ${new Date().toLocaleString('vi-VN')}</p>${body}<p class="muted" style="margin-top:30px">${L('Mở tệp này trong trình duyệt và chọn In → Lưu dưới dạng PDF để có bản PDF.','Open this file in a browser and choose Print → Save as PDF for a PDF copy.')}</p></body></html>`}
function progressReport(){const K={read:'Đọc / Reading',listen:'Nghe / Listening',uoe:'Use of English',mock:'Thi thử / Mock'};let b='';
  EXS.forEach(k=>{const hs=(P.hist||[]).filter(x=>x.ex===k);if(!hs.length)return;b+=`<h2>${esc(D[k].name[0])}</h2><table><tr><th>Ngày</th><th>Đề</th><th>Phần</th><th>Kết quả</th><th>Ước lượng</th></tr>${hs.slice(-40).reverse().map(x=>{const pe=P.ex;P.ex=k;const es=estimate(x.r/x.n);P.ex=pe;return `<tr><td>${new Date(x.d).toLocaleDateString('vi-VN')}</td><td>${x.t+1}</td><td>${esc(K[x.k]||x.k)}</td><td>${x.r}/${x.n} (${Math.round(x.r/x.n*100)}%)</td><td>${esc(es)}</td></tr>`}).join('')}</table>`});
  const q=Object.entries(P.qt||{}).filter(([k,v])=>v.t);if(q.length)b+=`<h2>Độ chính xác theo dạng câu hỏi</h2><table><tr><th>Dạng câu</th><th>Đúng</th><th>%</th></tr>${q.map(([k,v])=>`<tr><td>${esc(QT[k]?QT[k][0]:k)}</td><td>${v.r}/${v.t}</td><td>${Math.round(v.r/v.t*100)}%</td></tr>`).join('')}</table>`;
  if(P.place)b+=`<h2>Kiểm tra trình độ</h2><p>${esc(P.place.lv)} · ${P.place.total}/30</p>`;
  {const m=MS();b+=`<h2>Sổ lỗi sai</h2><p>${m.n} câu đang theo dõi · ${m.done} câu đã nắm vững</p>`}
  return reportDoc('Báo cáo tiến độ luyện thi',b||'<p>Chưa có dữ liệu.</p>')}
function writingReport(k){const w=ex().writing[st.idx.write];return reportDoc((L('Bài viết','Writing')+' · '+D[P.ex].short+' · '+L(w.t[0],w.t[1])),`<h2>Đề bài</h2><pre>${esc(w.task)}</pre><h2>Bài làm (${wc(st.text[k]||'')} từ)</h2><pre>${esc(st.text[k]||'')}</pre>${st.fb[k]?`<h2>Nhận xét của AI</h2><pre>${esc(BLOOM_CARD.plain(st.fb[k]))}</pre>`:''}`)}
function browserSave(name,html){try{const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(L('Đã lưu tệp','File saved'))}catch(e){toast(L('Chưa lưu được tệp','Could not save the file'))}}
async function saveFile(name,html){if(!window.claude||!window.claude.use){browserSave(name,html);return}try{const dl=await window.claude.use('downloads');if(!dl){toast(L('Không tải tệp được ở chế độ xem này','Downloads are not available in this view'));return}await dl.save({filename:name,data:html});toast(L('Đã lưu tệp','File saved'))}catch(e){if(e&&e.code==='declined')return;toast(L('Chưa lưu được tệp','Could not save the file'))}}
function printHTML(html){let fr=document.getElementById('exPrintFrame');if(!fr){fr=document.createElement('iframe');fr.id='exPrintFrame';fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(fr)}
  try{fr.srcdoc=html;fr.onload=()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){toast(L('Trình duyệt chặn lệnh in; hãy dùng nút Tải báo cáo','Printing is blocked here; use Download instead'))}}}catch(e){}}

/* ---------- speaking fluency ---------- */
const FILLERS=['um','umm','uh','uhm','er','erm','ah','hmm','you know','i mean','sort of','kind of','like'];
let micT0=0,micSecs={};
function fluencyHTML(k,model){const t=st.text[k]||'',n=wc(t),secs=micSecs[k]||0,wpm=secs>=10?Math.round(n/(secs/60)):null;
  const low=' '+t.toLowerCase().replace(/[^a-z' ]+/g,' ')+' ';let fl=0;const fd={};FILLERS.forEach(f=>{const c=(low.match(new RegExp(' '+f+' ','g'))||[]).length;if(c){fl+=c;fd[f]=c}});
  const mwpm=model?Math.round(wc(model)/((wc(model)/140))):140;
  if(!n)return `<p class="muted exFlu">${L('Bấm "Nói vào micro" để đo tốc độ nói và đếm từ ngập ngừng.','Use the mic to measure your speaking rate and fillers.')}</p>`;
  return `<div class="exFlu"><div><b>${n}</b><span>${L('từ','words')}</span></div><div><b>${secs?Math.round(secs)+'s':'–'}</b><span>${L('thời gian nói','speaking time')}</span></div><div><b>${wpm||'–'}</b><span>${L('từ/phút','words/min')}</span></div><div><b>${fl}</b><span>${L('từ ngập ngừng','fillers')}</span></div></div>
  <p class="muted" style="font-size:15px">${wpm?(wpm<100?L('Tốc độ hơi chậm. Người nói lưu loát thường ở khoảng 120–150 từ/phút; hãy luyện nói liền mạch hơn.','A little slow: fluent speakers are around 120–150 wpm.'):wpm>170?L('Bạn nói khá nhanh. Hãy chậm lại một chút để phát âm rõ và có thời gian suy nghĩ.','Quite fast: slow down slightly for clarity.'):L('Tốc độ tốt, nằm trong khoảng tự nhiên 100–170 từ/phút.','Good pace, within a natural 100–170 wpm.')):L('Nói vào micro ít nhất 10 giây để đo tốc độ.','Speak into the mic for 10+ seconds to measure pace.')} ${fl>3?L('Thử thay "um, er" bằng cụm câu giữ nhịp như "Well, let me think…", "What I mean is…".','Replace "um, er" with fillers like "Well, let me think…".'):''}</p></div>`}
let rec=null,recChunks=[],recUrl={};
async function recToggle(k,btn){try{
  if(rec&&rec.state==='recording'){rec.stop();return}
  if(!navigator.mediaDevices||!window.MediaRecorder)throw new Error('no');
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});recChunks=[];rec=new MediaRecorder(stream);
  rec.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data)};
  rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const blob=new Blob(recChunks,{type:rec.mimeType||'audio/webm'});if(recUrl[k])URL.revokeObjectURL(recUrl[k]);recUrl[k]=URL.createObjectURL(blob);render()};
  rec.start();btn.textContent='■ '+L('Dừng ghi âm','Stop recording');btn.classList.add('on')
}catch(e){toast(L('Không bật được ghi âm ở chế độ xem này. Bạn vẫn có thể dùng micro để chuyển lời nói thành chữ.','Recording is not available here; you can still use dictation.'))}}

/* ---------- listening: per-line dictation ---------- */
function dictDiff(ref,got){const nw=s=>s.toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).filter(Boolean);
  const a=nw(ref),b=nw(got),m=a.length,n=b.length,T=Array.from({length:m+1},()=>Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)T[i][j]=a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const hit=Array(m).fill(false);let i=0,j=0;while(i<m&&j<n){if(a[i]===b[j]){hit[i]=true;i++;j++}else if(T[i+1][j]>=T[i][j+1])i++;else j++}
  const words=String(ref).split(/\s+/);return {score:m?Math.round(T[0][0]/m*100):0,html:words.map((w,k)=>`<span class="${hit[k]?'dy':'dn'}">${esc(w)}</span>`).join(' ')}}
function dictHTML(item,pre){return `<div class="exDict"><p class="muted">${L('Bấm 🔊 để nghe từng câu, gõ lại những gì bạn nghe được rồi bấm Kiểm tra. Từ đúng tô xanh, từ sai hoặc thiếu tô đỏ.','Play each line, type what you hear, then check. Green = correct, red = missed.')}</p>${item.lines.map((l,i)=>{const k=pre+':d'+i,v=st.dict[k],r=st.dictR[k];
  return `<div class="exDLine"><button class="soft exSpk" data-act="dsay" data-pre="${pre}" data-i="${i}" aria-label="${L('Nghe câu','Play line')} ${i+1}">🔊 ${i+1}</button><div><input class="ginp wide" data-dk="${k}" value="${esc(v||'')}" placeholder="${esc(l.s)}…" autocomplete="off" spellcheck="false"><button class="ghost" data-act="dcheck" data-pre="${pre}" data-i="${i}">${L('Kiểm tra','Check')}</button>${r?`<p class="exDRes"><b>${r.score}%</b> ${r.html}</p>`:''}</div></div>`}).join('')}</div>`}

/* ---------- computer-based (CBT) reading view ---------- */
function cbtNav(item,pre){let n=0,h='';item.groups.forEach((g,gi)=>g.items.forEach((it,i)=>{n++;const k=pre+':'+gi+':'+i,v=st.ans[k],ans=v!==undefined&&v!=='',fl=st.flag[k];h+=`<button class="exNavB ${ans?'ans':''} ${fl?'fl':''}" data-act="cbtgo" data-n="${n}" title="${L('Câu','Question')} ${n}">${n}</button>`}));return `<div class="exCbtNav">${h}<span class="muted" style="margin-left:auto;font-size:13px">${L('Bôi đen chữ trong bài để tô sáng · 🚩 đánh dấu câu cần xem lại','Select text to highlight · 🚩 flag to review')}</span><button class="ghost exAdd" data-act="hlclear" data-pre="${pre}">${L('Xóa tô sáng','Clear highlights')}</button></div>`}

/* ---------- quick writing drills ---------- */
const WD=window.WRITING_DRILLS||{};
const DCATSF=()=>[['overview',L('Câu tổng quan (Task 1)','Task 1 overview')],['intro',L('Mở bài diễn đạt lại','Paraphrase the prompt')],['combine',L('Nối câu','Combine sentences')],['fix',L('Sửa lỗi','Fix the error')]];
let dv={c:'overview',i:0,txt:'',done:false};
const normS=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9%' ]+/g,' ').replace(/\s+/g,' ').trim();
function drillHTML(){const list=WD[dv.c]||[];if(!list.length)return `<div class="card"><p>${L('Chưa có bài luyện.','No drills yet.')}</p></div>`;
  const it=list[dv.i%list.length],ai=B.getAi&&B.getAi(),k='drill:'+dv.c+':'+dv.i;
  let h=`<div class="card"><h3>${L('Luyện viết nhanh','Quick writing drills')}</h3><p class="muted">${L('Mỗi bài chỉ 3–5 phút, tập đúng một kỹ năng nhỏ mà giám khảo chấm kỹ. Làm xong so với câu mẫu C1.','Each drill takes 3–5 minutes and trains one micro-skill examiners look for. Compare with the C1 model afterwards.')}</p>
  <div class="tabs exPick">${DCATSF().map(c=>`<button data-act="dcat" data-c="${c[0]}" aria-pressed="${dv.c===c[0]}">${c[1]}</button>`).join('')}</div>
  <p class="muted">${L('Bài','Drill')} ${dv.i%list.length+1}/${list.length}</p>`;
  if(dv.c==='overview')h+=`${chartAny(it.chart)}<p><b>${L('Viết một câu tổng quan (overview) cho biểu đồ trên.','Write one overview sentence for the chart.')}</b> <span class="muted">${esc(L(it.tip[0],it.tip[1]))}</span></p>`;
  else if(dv.c==='intro')h+=`<p class="exQ">${esc(it.q)}</p><p><b>${L('Viết lại câu đề bài bằng từ ngữ của bạn (không chép nguyên cụm).','Rewrite the prompt in your own words (do not copy phrases).')}</b></p>`;
  else if(dv.c==='combine')h+=`<ol>${it.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p><b>${L('Nối thành một câu hoàn chỉnh.','Join them into one sentence.')}</b> <span class="muted">${esc(L(it.hint[0],it.hint[1]))}</span></p>`;
  else h+=`<p class="exQ">${esc(it.s)}</p><p><b>${L('Câu trên có một lỗi. Viết lại câu đúng.','The sentence has one error. Write it correctly.')}</b></p>`;
  h+=`<textarea class="exTa" id="dTa" rows="${dv.c==='fix'||dv.c==='combine'?3:4}" ${dv.done?'disabled':''} placeholder="${L('Câu của bạn…','Your sentence…')}">${esc(dv.txt)}</textarea>
  <div class="row">${dv.done?`<button data-act="dnext">${L('Bài tiếp','Next drill')} →</button>`:`<button data-act="dcheckw">${L('Kiểm tra','Check')}</button>`}${dv.done&&ai&&(dv.c==='overview'||dv.c==='intro')?`<button class="soft" data-act="dai" data-k="${k}">${L('Nhờ AI nhận xét câu này','AI feedback on this sentence')}</button>`:''}</div>`;
  if(dv.done){if(dv.c==='overview'||dv.c==='intro'){const low=normS(dv.txt),hit=it.keys.filter(x=>low.includes(normS(x).split(' ')[0].slice(0,5)));
      let copy='';if(dv.c==='intro'){const pw=normS(it.q).split(' '),aw=normS(dv.txt).split(' ');let run=0,mx=0,best='';for(let s=0;s<aw.length;s++)for(let n=4;s+n<=aw.length;n++){const ph=aw.slice(s,s+n).join(' ');if((' '+pw.join(' ')+' ').includes(' '+ph+' ')){if(n>mx){mx=n;best=ph}}else break}if(mx>=4)copy=`<p class="exEx">⚠ ${L('Bạn chép nguyên cụm','You copied the phrase')} "<b>${esc(best)}</b>" ${L('từ đề bài. Hãy diễn đạt lại.','from the prompt. Paraphrase it.')}</p>`}
      h+=`<div class="exRes"><p>${L('Ý chính có trong câu của bạn','Key ideas in your sentence')}: <b>${hit.length}/${it.keys.length}</b> (${it.keys.map(x=>hit.includes(x)?'✓ '+esc(x):'○ '+esc(x)).join(' · ')})</p>${copy}<p>${L('Câu mẫu C1','C1 model')}: <i>${esc(it.model)}</i></p></div>`}
    else{const acc=dv.c==='fix'?it.a:[it.model].concat(it.alt||[]);const ok=acc.some(x=>normS(x)===normS(dv.txt));
      h+=`<div class="exRes"><p><b>${ok?'✓ '+L('Chính xác!','Correct!'):(dv.c==='combine'?L('So sánh với các cách viết mẫu:','Compare with the model answers:'):'✗ '+L('Chưa đúng.','Not quite.'))}</b></p>${(ok&&dv.c==='fix')?'':`<ul>${acc.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}${dv.c==='fix'?`<p class="muted">${esc(L(it.ex[0],it.ex[1]))}</p>`:''}</div>`}}
  h+=`<div class="exFb" id="fb-${k}" ${st.fb[k]?'':'hidden'}>${BLOOM_CARD.html(st.fb[k]||'')}</div></div>`;return h}
async function drillAi(k,btn){const ai=B.getAi&&B.getAi();if(!ai)return;const it=(WD[dv.c]||[])[dv.i%(WD[dv.c]||[1]).length],vi=B.lang()==='vi';
  const prompt=`You are an IELTS/Cambridge writing teacher. A learner aiming for C1 wrote one sentence for this drill: ${dv.c==='overview'?'an overview sentence for an IELTS Task 1 chart titled "'+it.chart.title+'"':'a paraphrase of this prompt: "'+it.q+'"'}.
Model answer: "${it.model}"
Learner's sentence: """${dv.txt.slice(0,800)}"""
Reply in ${vi?'Vietnamese (keep English examples in English)':'English'}, plain text, no markdown, max 90 words: is it accurate and complete, one grammar or vocabulary fix, and one improved C1 version.`;
  const out=document.getElementById('fb-'+k);if(out){out.hidden=false;out.textContent=L('Đang nhận xét…','Thinking…')}btn.disabled=true;
  try{const r=await ai(prompt,{onText:({text})=>{const o=document.getElementById('fb-'+k);if(o)o.textContent=text},modelTier:'default'});st.fb[k]=r.text}catch(e){const o=document.getElementById('fb-'+k);if(o)o.textContent=e&&e.userMsg?e.userMsg:L('Chưa nhận xét được lúc này.','Feedback is not available right now.')}btn.disabled=false}

/* ---------- events ---------- */
root.addEventListener('click',async ev=>{
  const pk=ev.target.closest('[data-pk]');if(pk&&!st.placeDone){st.placeAns[+pk.dataset.pk]=+pk.dataset.v;render();return}
  const ch=ev.target.closest('button[data-k][data-v]');
  if(ch&&!ch.disabled){const k=ch.dataset.k,v=ch.dataset.v;st.ans[k]=/^\d+$/.test(v)?+v:v;if(st.mock&&k.startsWith('mock:'))mSaveSoon();ch.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b===ch));return}
  const b=ev.target.closest('[data-act]');if(!b||b.tagName==='INPUT')return;const a=b.dataset.act,e=ex();
  if(a==='exam'){P.ex=b.dataset.ex;st.idx={read:0,listen:0,write:0,speak:0,uoe:0};st.mock=null;saveP();resetItem(0);render();if(P.tab==='read'||P.tab==='write')tmSet(curMins());return}
  if(a==='test'){P.t[P.ex]=+b.dataset.i;st.idx={read:0,listen:0,write:0,speak:0,uoe:0};st.mock=null;saveP();resetItem(0);render();if((P.tab==='read'||P.tab==='write')&&cur())tmSet(curMins());return}
  if(a==='tab'){P.tab=b.dataset.tab;saveP();resetItem(0);if(P.tab==='read'||P.tab==='write')tmSet(curMins());render();return}
  if(a==='pick'){st.idx[b.dataset.kind]=+b.dataset.i;resetItem(0);if(P.tab==='read'||P.tab==='write')tmSet(curMins());render();return}
  if(a==='tm'){tmToggle();return}
  if(a==='tmReset'){tmSet(curMins());return}
  if(a==='grade'){const pre=b.dataset.pre,kind=b.dataset.kind;st.graded[pre]=true;let s;
    if(kind==='uoe')s=gradeUoe(e.uoe[st.idx.uoe],pre);else s=gradeGroups((kind==='read'?e.reading:e.listening)[st.idx[kind]].groups,pre);
    logAttempt(kind,kind==='uoe'?e.uoe[st.idx.uoe]:(kind==='read'?e.reading:e.listening)[st.idx[kind]].groups,pre,kind==='uoe',false,(kind==='uoe'?e.uoe[st.idx.uoe]:(kind==='read'?e.reading:e.listening)[st.idx[kind]]).t);
    const p=pct(s.r,s.t),bk=PX()+':'+kind+':'+st.idx[kind];P.best[bk]=Math.max(P.best[bk]||0,p);saveP();
    render();const r=root.querySelector('.exRes');if(r){r.scrollIntoView({behavior:'smooth',block:'center'});p>=60?celebrate(r):shake(r)}
    if(p>=50)B.awardOnce('exam-'+bk,10+Math.round(p/10),kind==='listen'?'listen':'read');return}
  if(a==='redo'){const pre=b.dataset.pre;delete st.graded[pre];Object.keys(st.ans).forEach(k=>{if(k.startsWith(pre+':'))delete st.ans[k]});st.plays[pre]=0;render();return}
  if(a==='play'){const pre=b.dataset.pre;const it=(st.mock&&!st.mock.done&&P.tab==='mock'&&mockCurItem())||e.listening[st.idx.listen];st.plays[pre]=(st.plays[pre]||0)+1;if(st.mock)saveM();
    const lbl=root.querySelector('[data-act="play"]');if(lbl)lbl.disabled=true;try{await speak(it.lines.map(l=>({t:l.t,v:l.v})),st.rate||1)}catch(er){}render();return}
  if(a==='stop'){B.stopSpeak&&B.stopSpeak();return}
  if(a==='dcat'){dv={c:b.dataset.c,i:0,txt:'',done:false};render();return}
  if(a==='dcheckw'){const ta=document.getElementById('dTa');dv.txt=ta?ta.value:'';if(wc(dv.txt)<3)return toast(L('Hãy viết câu của bạn trước','Write your sentence first'));dv.done=true;render();B.awardOnce('drill-'+dv.c+'-'+dv.i,5,'write');return}
  if(a==='dnext'){dv={c:dv.c,i:(dv.i+1)%((WD[dv.c]||[1]).length),txt:'',done:false};render();return}
  if(a==='dai'){await drillAi(b.dataset.k,b);return}
  if(a==='dsay'){const it=e.listening[st.idx.listen],l=it.lines[+b.dataset.i];speak([{t:l.t,v:l.v}],st.rate||1);return}
  if(a==='dcheck'){const it=e.listening[st.idx.listen],i=+b.dataset.i,k=b.dataset.pre+':d'+i,inp=root.querySelector(`input[data-dk="${k}"]`);st.dict[k]=inp?inp.value:'';st.dictR[k]=dictDiff(it.lines[i].t,st.dict[k]);st.ldict=true;render();return}
  if(a==='flag'){const k=b.dataset.fk;st.flag[k]=!st.flag[k];render();return}
  if(a==='cbtgo'){const el=root.querySelector(`.exCbtR [data-qn="${b.dataset.n}"]`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('exPing');setTimeout(()=>el.classList.remove('exPing'),900)}return}
  if(a==='hlclear'){delete st.hl[b.dataset.pre];render();return}
  if(a==='rec'){recToggle(b.dataset.k,b);return}
  if(a==='wsave'){const k=b.dataset.k;if(wc(st.text[k]||'')<5)return toast(L('Hãy viết bài trước','Write your essay first'));saveFile('bloom-writing-'+P.ex+'-de'+(TI()+1)+'.html',writingReport(k));return}
  if(a==='wprint'){const k=b.dataset.k;if(wc(st.text[k]||'')<5)return toast(L('Hãy viết bài trước','Write your essay first'));printHTML(writingReport(k));return}
  if(a==='rsave'){saveFile('bloom-bao-cao-tien-do.html',progressReport());return}
  if(a==='rprint'){printHTML(progressReport());return}
  if(a==='say'){speak([{t:b.dataset.say,v:'glassy'}],1);return}
  if(a==='saymodel'){const s=e.speaking[st.idx.speak];speak(s.model.replace(/^Q:.*$/m,'').replace(/^A:\s*/m,'').split('\n').filter(x=>x.trim()&&x.trim()!=='…').map(t=>({t:t.replace(/^[AB]:\s*/,''),v:/^B:/.test(t)?'rounded':'airy'})),1);return}
  if(a==='cd'){let s=+b.dataset.s;const el=document.getElementById('exCd');clearInterval(window.__exCd);const end=Date.now()+s*1000;const tick=()=>{const left=(end-Date.now())/1000;if(el)el.textContent=tmFmt(left);if(left<=0){clearInterval(window.__exCd);B.chime&&B.chime();toast(L('Hết giờ','Time'))}};tick();window.__exCd=setInterval(tick,250);return}
  if(a==='ai'){if(b.dataset.wi!=null)st.idx.write=+b.dataset.wi;await aiFeedback(b.dataset.kind,b.dataset.k,b);if(st.mock)saveM();return}
  if(a==='wdone'){const t=st.text[b.dataset.k]||'';if(wc(t)<40)return toast(L('Hãy viết ít nhất 40 từ trước khi nộp','Write at least 40 words first'));B.awardOnce('exw-'+b.dataset.k,20,'write');celebrate(b);return}
  if(a==='sdone'){B.awardOnce('exs-'+b.dataset.k,15,'speak');celebrate(b);return}
  if(a==='plan'){const d=document.getElementById('plDate').value;if(!d)return toast(L('Hãy chọn ngày thi','Choose your exam date'));P.plan=P.plan||{};P.plan[P.ex]={date:d,tgt:document.getElementById('plTgt').value,hrs:+document.getElementById('plHrs').value,made:Date.now()};saveP();render();celebrate(root.querySelector('.exCount'));return}
  if(a==='evg'){evG=b.dataset.g;render();return}
  if(a==='evquiz'){evStart();render();return}
  if(a==='evans'){if(evQ.sel!=null)return;evQ.sel=+b.dataset.j;const ok=evQ.sel===evQ.items[evQ.i].k;if(ok)evQ.ok++;render();const el=root.querySelector('.opts button.right');ok?celebrate(el):shake(root.querySelector('.opts button.wrong'));if(evQ.i===evQ.items.length-1&&evQ.ok>=6)B.awardOnce('ev-'+evQ.g,10,'read');return}
  if(a==='evnext'){evQ.i++;evQ.sel=null;render();return}
  if(a==='evadd'){const x=EV[evG].items[+b.dataset.i],S=B.getS();S.words=S.words||[];if(!S.words.some(w=>w.w===x[0])){S.words.push({w:x[0],m:x[2],e:x[3]});B.save();toast(L('Đã thêm vào sổ từ','Added to your word book'))}else toast(L('Từ này đã có trong sổ','Already in your word book'));return}
  if(a==='mic'){const k=b.dataset.k;if(micT0&&exDictK){micSecs[exDictK]=(micSecs[exDictK]||0)+(Date.now()-micT0)/1000;micT0=0;const f=document.getElementById('flu-'+exDictK);if(f)f.innerHTML=fluencyHTML(exDictK)}else micT0=Date.now();exDictK=k;exBase=st.text[exDictK]||'';B.toggleDict('ex',b);return}
  if(a==='placeOpen'){st.showPlace=true;st.placeDone=false;st.placeAns={};render();return}
  if(a==='placeClose'){st.showPlace=false;render();return}
  if(a==='placeRedo'){st.placeDone=false;st.placeAns={};render();return}
  if(a==='placeGrade'){if(Object.keys(st.placeAns).length<PL.length&&!confirmLike())return;st.placeDone=true;PL.forEach((q,i)=>{if(st.placeAns[i]!==q.a)mAdd({ex:P.ex,src:L('Kiểm tra trình độ','Placement test'),exn:'Placement',e:q.ex||'',t:'mc',q:q.q,o:q.o,a:q.a})});const r=placeLevel();P.place={lv:r.lv,total:r.total,at:Date.now()};saveP();render();const el=root.querySelector('.exPlace .exRes');if(el){el.scrollIntoView({behavior:'smooth',block:'center'});celebrate(el)}B.awardOnce('placement',15,'read');return}
  if(a==='mockStart'){const sel=PAPERS[P.ex].map(p=>p[0]).filter(k=>(st.mockSel||PAPERS[P.ex].map(p=>p[0])).includes(k));if(!sel.length)return;const px=PX();
    Object.keys(st.ans).forEach(k=>{if(k.startsWith('mock:'+px+':'))delete st.ans[k]});Object.keys(st.text).forEach(k=>{if(k.startsWith('mock:'+px+':'))delete st.text[k]});Object.keys(st.plays).forEach(k=>{if(k.startsWith('mock:'+px+':'))delete st.plays[k]});Object.keys(st.graded).forEach(k=>{if(k.startsWith('mock:'+px+':'))delete st.graded[k]});Object.keys(st.fb).forEach(k=>{if(k.startsWith('mock:'+px+':'))delete st.fb[k]});
    st.mock={id:String(Date.now()),px,papers:sel,pi:0,step:0,auto:st.mockAuto!==false,used:{},wsel:1,wsc:{},done:false};mStartPaper();render();mkStart();window.scrollTo({top:root.offsetTop-80,behavior:'smooth'});return}
  if(a==='mkGo'){if(!st.mock||st.mock.done)return;B.stopSpeak&&B.stopSpeak();st.mock.step=+b.dataset.i;saveM();render();window.scrollTo({top:root.offsetTop-80,behavior:'smooth'});return}
  if(a==='mkWsel'){st.mock.wsel=+b.dataset.i;saveM();render();return}
  if(a==='mkPause'){const m=st.mock;if(!m||m.done)return;if(m.paused!=null){m.end=Date.now()+m.paused*1000;m.paused=null}else{B.stopSpeak&&B.stopSpeak();m.paused=Math.max(0,(m.end-Date.now())/1000)}saveM();render();return}
  if(a==='mkSubmit'){const m=st.mock;if(!m||m.done)return;const k=m.papers[m.pi],steps=pSteps(k);let blank=0;steps.forEach((s2,j)=>{const pre=mpre(k,j);if(s2.kind==='write'){if(wc(st.text[pre]||'')<10)blank++;return}const it=s2.kind==='uoe'?{groups:[{items:e.uoe[s2.i].items}]}:(s2.kind==='read'?e.reading:e.listening)[s2.i];it.groups.forEach((g,gi)=>g.items.forEach((x,i)=>{const v=st.ans[pre+':'+gi+':'+i];if(v===undefined||v==='')blank++}))});
    if(blank&&m.confirm!==m.pi){m.confirm=m.pi;toast((k==='write'?L('Còn bài viết chưa làm. ','A task is still empty. '):L('Còn '+blank+' câu chưa trả lời. ',blank+' questions are unanswered. '))+L('Bấm Nộp lần nữa để nộp luôn.','Press Submit again to submit anyway.'));return}
    mSubmitPaper(false);return}
  if(a==='mockReview'){st.mock.review=!st.mock.review;render();return}
  if(a==='mockQuit'){const m=st.mock;if(m&&!m.done&&m.quit!==1){m.quit=1;toast(L('Bấm Bỏ bài thi lần nữa để bỏ, bài làm sẽ không được lưu.','Press Abandon again to drop this attempt; it will not be saved.'));return}B.stopSpeak&&B.stopSpeak();st.mock=null;clearInterval(mkI);mkI=null;try{localStorage.removeItem(MKEY)}catch(er){}render();return}
});
let warned=false;function confirmLike(){if(warned)return true;warned=true;toast(L('Bạn chưa làm hết 30 câu. Bấm Nộp bài lần nữa để nộp luôn.','Not all 30 answered. Tap Submit again to finish anyway.'));return false}
root.addEventListener('change',ev=>{const t=ev.target;
  if(t.matches('select[data-k]')){const v=t.value;st.ans[t.dataset.k]=v===''?undefined:(/^\d+$/.test(v)&&t.closest('.exCloze')?+v:v);if(st.mock&&t.dataset.k.startsWith('mock:'))mSaveSoon();return}
  if(t.matches('input[data-act="real"]')){st.real=t.checked;render()}
  if(t.matches('input[data-act="cbt"]')){st.cbt=t.checked;render()}
  if(t.matches('select[data-act="rate"]')){st.rate=+t.value}
  if(t.matches('input[data-act="mkSel"]')){const all=PAPERS[P.ex].map(p=>p[0]);let sel=st.mockSel||all.slice();sel=t.checked?all.filter(k=>sel.includes(k)||k===t.value):sel.filter(k=>k!==t.value);st.mockSel=sel;render();return}
  if(t.matches('input[data-act="mkAuto"]')){st.mockAuto=t.checked;return}
  if(t.matches('select[data-act="mkWsc"]')&&st.mock){st.mock.wsc=st.mock.wsc||{};const v=t.value;if(v==='')delete st.mock.wsc[t.dataset.j];else st.mock.wsc[t.dataset.j]=+v;mRecord();saveM();render();return}});
root.addEventListener('toggle',ev=>{if(ev.target.matches&&ev.target.matches('details[data-act="ldict"]'))st.ldict=ev.target.open},true);
root.addEventListener('mouseup',()=>{const box=root.querySelector('.exCbtL');if(!box)return;const sel=window.getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return;const r=sel.getRangeAt(0);if(!box.contains(r.commonAncestorContainer)||String(sel).trim().length<2)return;
  try{const m=document.createElement('mark');m.className='exHl';r.surroundContents(m)}catch(er){try{const m=document.createElement('mark');m.className='exHl';m.appendChild(r.extractContents());r.insertNode(m)}catch(e2){return}}sel.removeAllRanges();const t=box.querySelector('.exT');st.hl[box.dataset.hlpre]=box.innerHTML.replace(t?t.outerHTML:'','')});
root.addEventListener('input',ev=>{const t=ev.target;
  if(t.matches('input.ginp[data-k]')){st.ans[t.dataset.k]=t.value;if(st.mock&&t.dataset.k.startsWith('mock:'))mSaveSoon();return}
  if(t.matches('textarea[data-wc]')){st.text[t.dataset.t]=t.value;const n=wc(t.value),need=+t.dataset.need,w=document.getElementById('wc-'+t.dataset.wc);if(w){w.textContent=`${n} ${L('từ','words')} · ${L('yêu cầu','target')} ${need}${wRng({max:+t.dataset.max})}`;w.classList.toggle('ok',n>=need)}mSaveSoon();return}
  if(t.matches('textarea[data-t]')){st.text[t.dataset.t]=t.value;const w=document.getElementById('exWc');if(w&&P.tab==='write'){const it=ex().writing[st.idx.write],n=wc(t.value);w.textContent=`${n} ${L('từ','words')} · ${L('yêu cầu','target')} ${it.words}${wRng(it)}`;w.classList.toggle('ok',n>=it.words)}}});

let exDictK=null,exBase='';
window.EXAM_DICT=(text,final)=>{if(!exDictK)return;const v=(exBase?exBase+' ':'')+text;if(final)exBase=v;st.text[exDictK]=v;const ta=root.querySelector(`textarea[data-t="${exDictK}"]`);if(ta)ta.value=v;if(final){const f=document.getElementById('flu-'+exDictK);if(f){const live=micT0?(micSecs[exDictK]||0)+(Date.now()-micT0)/1000:0;const keep=micSecs[exDictK];if(live)micSecs[exDictK]=live;f.innerHTML=fluencyHTML(exDictK);micSecs[exDictK]=keep}}};
/* ---------- AI feedback ---------- */
async function aiFeedback(kind,k,btn){
  const ai=B.getAi&&B.getAi(),text=st.text[k]||'';if(!ai)return;if(wc(text)<20)return toast(L('Hãy viết hoặc nói ít nhất 20 từ trước','Write or say at least 20 words first'));
  const e=ex(),vi=B.lang()==='vi';const item=kind==='write'?e.writing[st.idx.write]:e.speaking[st.idx.speak];
  const task=kind==='write'?item.task:item.qs.join(' / ');const rub=(kind==='write'?e.rubric:e.srubric).items.map(x=>x[0]).join(', ');
  const prompt=`You are an experienced ${e.short} examiner helping a ${vi?'Vietnamese ':''}learner reach ${P.ex==='cpe'?'C2':'C1'}. Assess this ${kind==='write'?'written answer':'spoken answer (transcribed)'} strictly but kindly, using the official criteria: ${rub}.
Task: ${task}
${kind==='write'?`Required length: ${item.words}${wRng(item)} words. Learner wrote ${wc(text)} words.`:''}
Learner's answer:
"""${text.slice(0,5000)}"""
${BLOOM_CARD.format({vi,speak:kind==='speak',crit:(kind==='write'?e.rubric:e.srubric).items.map(x=>x[0]),label:P.ex==='ielts'?'Band <overall 0-9, half bands>':P.ex==='vstep'?'<overall>/10, Bậc <3, 4 or 5>':'<sum of the marks>/'+(kind==='write'?e.rubric:e.srubric).items.length*5,score:P.ex==='ielts'?'<band 0-9>':P.ex==='vstep'?'<score>/10':'<marks>/5'})}`;
  const out=document.getElementById('fb-'+k);if(out){out.hidden=false;out.textContent=L('Đang chấm…','Marking…')}btn.disabled=true;
  try{const r=await ai(prompt,{onText:({text})=>{const o=document.getElementById('fb-'+k);if(o)o.innerHTML=BLOOM_CARD.html(text)},modelTier:'default'});st.fb[k]=r.text;BLOOM_AILOG.add({k:kind,key:'ex:'+k+':'+task.slice(0,60),src:[e.short,e.short],task,text,fb:r.text});const o=document.getElementById('fb-'+k);if(o)o.innerHTML=BLOOM_CARD.html(r.text)+BLOOM_AILOG.after('ex:'+k+':'+task.slice(0,60))}
  catch(er){const o=document.getElementById('fb-'+k);if(o)o.textContent=er&&er.userMsg?er.userMsg:er&&er.code==='rate_limited'?L('Đang quá tải, thử lại sau ít phút nhé.','Busy right now, please try again in a few minutes.'):L('Chưa nhận xét được lúc này.','Feedback is not available right now.')}
  btn.disabled=false;
}

if(P.tab==='read'||P.tab==='write')tmSet(curMins());
render();
})();
