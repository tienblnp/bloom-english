/* Bloom English: "Tiếng Anh công việc" page (#work). Content in work-data.js.
   Quiz results are kept in S.work[id] = best score; writing is marked by AI and saved in the AI history. */
(function(){
'use strict';
const B=window.BLOOM,TS=window.WORK_TOPICS||[],root=document.getElementById('workRoot');if(!B||!root||!TS.length)return;
const {L,esc,tr,toast,celebrate,shake,shuffle}=B,C=window.BLOOM_CARD,A=window.BLOOM_AILOG;
const wc=t=>(String(t).trim().match(/\S+/g)||[]).length,$=s=>root.querySelector(s);
let id=TS[0].id,qz=null,busy=false,D={};
try{id=localStorage.getItem('bl-work')||id;D=JSON.parse(sessionStorage.getItem('work-draft')||'{}')}catch(e){}
const T=()=>TS.find(x=>x.id===id)||TS[0];
const best=k=>{const w=B.getS().work;return w&&typeof w[k]==='number'?w[k]:null};
const saveD=()=>{try{sessionStorage.setItem('work-draft',JSON.stringify(D))}catch(e){}};
function newQuiz(){qz={k:T().id,ans:{},l:shuffle(T().quiz).map(q=>{const o=shuffle(q.o);return {q:q.q,o,a:o.indexOf(q.o[q.a]),e:q.e}})}}
/* The model is read with one voice per speaker. */
const lines=p=>{const who=[];return p.split(/\n\s*\n/).map(x=>{const m=x.match(/^([A-Z][a-z]+):\s+([\s\S]*)$/);if(!m)return {t:x,who:0,n:''};if(!who.includes(m[1]))who.push(m[1]);return {t:m[2],who:who.indexOf(m[1]),n:m[1]}})};
function quizHTML(){return qz.l.map((q,i)=>{const v=qz.ans[i],dn=v!==undefined;return `<div class="wkQ"><p><b>${i+1}.</b> ${esc(q.q)}</p><div class="opts">${q.o.map((o,j)=>`<button data-wq="${i}" data-v="${j}" class="${dn?(j===q.a?'right':v===j?'wrong':''):''}" ${dn?'disabled':''}>${esc(o)}</button>`).join('')}</div>${dn?`<p class="muted" style="margin:8px 0 0">${v===q.a?'✅':'❌'} ${esc(q.e)}</p>`:''}</div>`}).join('')+(Object.keys(qz.ans).length===qz.l.length?`<p style="font-size:20px;margin-top:12px"><b>${L('Kết quả','Result')}: ${qz.l.filter((q,i)=>qz.ans[i]===q.a).length}/${qz.l.length}</b></p><button id="wkAgain">${L('Làm lại','Try again')}</button>`:'')}
function draw(){const t=T();if(!qz||qz.k!==t.id)newQuiz();const d=D[t.id]||{};
  root.innerHTML=`<h2>${L('Tiếng Anh công việc','English at work')}</h2><p class="muted">${L('Mỗi chủ đề có mẫu câu, bài mẫu, câu hỏi nhanh, rồi viết và nói thật với AI.','Each topic has phrases, a model, a quick quiz, then real writing and speaking with AI.')}</p>
  <div class="tabs" role="group" aria-label="${L('Chủ đề','Topic')}">${TS.map(x=>`<button data-wt="${x.id}" aria-pressed="${x.id===t.id}">${x.ic} ${esc(L(...x.t))}${best(x.id)!=null?` · ${best(x.id)}/6`:''}</button>`).join('')}</div>
  <p>${esc(L(...t.d))}</p>
  <div class="grid2"><div class="card"><h3>${L('Mẫu câu','Useful phrases')}</h3>${t.groups.map(g=>`<h4 style="margin:14px 0 4px">${esc(L(g[0],g[1]))}</h4>${g[2].map(p=>`<div class="wkP"><button class="wkS" data-ws="${esc(p[0])}" aria-label="${L('Nghe câu này','Hear this')}">🔊</button><div><b>${esc(p[0])}</b>${tr(esc(p[1]))}<small>${esc(p[2])}</small></div></div>`).join('')}`).join('')}</div>
  <div class="card"><h3>${L('Bài mẫu','Model')}: ${esc(t.model.t)}</h3><p class="muted">${esc(t.model.tv)}</p><div class="row"><button class="soft" id="wkPlay">${L('Nghe bài mẫu','Listen')}</button><button class="ghost" id="wkStop">${L('Dừng','Stop')}</button></div>
    <div class="wkM">${lines(t.model.p).map(x=>`<p>${x.n?`<b>${esc(x.n)}:</b> `:''}${esc(x.t).replace(/\n/g,'<br>')}</p>`).join('')}</div>
    <h4>${L('Để ý trong bài','What to notice')}</h4><ul>${t.model.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>
  <div class="card"><h3>${L('Câu hỏi nhanh','Quick quiz')}</h3><div id="wkQuiz">${quizHTML()}</div></div>
  <div class="card"><h3>${L('Viết','Writing')}: ${esc(L(...t.write.t))}</h3><div class="prompt" style="min-height:0">${esc(t.write.task)}${tr(esc(t.write.tv))}</div>
    <textarea id="wkTxt" rows="9" style="margin-top:12px" placeholder="${L('Viết bài của bạn ở đây…','Write your answer here…')}">${esc(d.t||'')}</textarea>
    <p class="muted" style="margin:6px 0"><span id="wkN">${wc(d.t||'')}</span> ${L('từ, nên viết ','words, aim for ')}${t.write.words}</p>
    <button id="wkAi">${L('Chấm bằng AI','Mark with AI')}</button><div class="fb" id="wkFb" ${d.fb?'':'hidden'}>${d.fb?C.html(d.fb)+A.after('work:'+t.id):''}</div>
    <h3 style="margin-top:26px">${L('Nói','Speaking')}: ${esc(L(...t.talk.t))}</h3><p class="muted">${L('AI đóng vai người đối diện và hỏi tiếp theo câu trả lời của bạn.','The AI plays the other person and follows up on what you say.')}</p><button class="soft" id="wkTalk">${L('Bắt đầu hội thoại','Start the conversation')}</button></div></div>`}
root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const t=T();
  if(b.dataset.wt){if(busy)return;B.stopSpeak();id=b.dataset.wt;try{localStorage.setItem('bl-work',id)}catch(er){}qz=null;return draw()}
  if(b.dataset.ws)return B.speak([{t:b.dataset.ws,v:'airy'}]);
  if(b.id==='wkPlay'){if(window.BLOOM_TTS)BLOOM_TTS.play(lines(t.model.p).map(x=>({t:x.t.replace(/\n/g,' '),who:x.who})),{rate:1});return}
  if(b.id==='wkStop')return B.stopSpeak();
  if(b.id==='wkAgain'){newQuiz();$('#wkQuiz').innerHTML=quizHTML();return}
  if(b.dataset.wq!==undefined){const i=+b.dataset.wq,q=qz.l[i],v=+b.dataset.v;qz.ans[i]=v;$('#wkQuiz').innerHTML=quizHTML();const n=$(`[data-wq="${i}"][data-v="${v}"]`);if(v===q.a)celebrate(n);else{shake(n);if(window.BLOOM_MIST)BLOOM_MIST.add({cat:'grammar',src:['Tiếng Anh công việc','English at work'],t:'mc',q:q.q,o:q.o.map(x=>[x,x]),a:q.a,e:[q.e,q.e],y:q.o[v]})}
    if(Object.keys(qz.ans).length===qz.l.length){const S=B.getS(),n2=qz.l.filter((x,j)=>qz.ans[j]===x.a).length;if(!S.work||typeof S.work!=='object')S.work={};S.work[t.id]=Math.max(S.work[t.id]||0,n2);B.save();B.awardOnce('work'+t.id,5+n2,'read')}return}
  if(b.id==='wkTalk'){if(window.AI_LAB){B.stopSpeak();location.hash='#ai';setTimeout(()=>AI_LAB.startOwn(t.talk.own),80)}return}
  if(b.id==='wkAi'){const ai=B.getAi&&B.getAi(),tx=$('#wkTxt').value.trim();if(wc(tx)<40)return toast(L('Hãy viết ít nhất 40 từ trước','Write at least 40 words first'));if(!ai)return toast(L('Chấm bằng AI chỉ chạy trên trang web đã đưa lên mạng','AI marking only works on the published website'));
    const out=$('#wkFb');busy=true;b.disabled=true;out.hidden=false;out.textContent=L('Đang chấm…','Marking…');
    try{const r=await ai(`You are an experienced business English trainer. Assess this piece of workplace writing by a ${B.lang()==='vi'?'Vietnamese ':''}learner aiming for C1. Pay special attention to tone, politeness and clear next steps.\nTask: ${t.write.task}\nSuggested length: ${t.write.words} words. The learner wrote ${wc(tx)} words.\nLearner's answer:\n"""${tx.slice(0,4000)}"""\n${C.format({vi:B.lang()==='vi',crit:['Task and purpose','Tone and register','Organisation','Language']})}`,{onText:({text})=>{out.innerHTML=C.html(text)},modelTier:'default'});
      if(C.parse(r.text).overall){D[t.id]={t:tx,fb:r.text};saveD();A.add({k:'write',key:'work:'+t.id,src:['Công việc · '+t.t[0],'At work · '+t.t[1]],task:t.write.task,text:tx,fb:r.text});B.awardOnce('workw'+t.id,20,'write')}
      out.innerHTML=C.html(r.text)+A.after('work:'+t.id)}
    catch(er){out.textContent=er&&er.userMsg?er.userMsg:L('Chưa chấm được lúc này, bạn thử lại sau nhé.','Marking is not available right now. Please try again later.')}
    busy=false;b.disabled=false}});
root.addEventListener('input',e=>{if(e.target.id!=='wkTxt')return;D[T().id]=Object.assign({},D[T().id],{t:e.target.value});saveD();$('#wkN').textContent=wc(e.target.value)});
addEventListener('hashchange',()=>{if(location.hash!=='#work')return;if(!busy)draw()});
document.querySelector('.lang')&&document.querySelector('.lang').addEventListener('click',()=>setTimeout(()=>{if(!busy)draw()},0));
const css=document.createElement('style');
css.textContent=`.wkP{display:flex;gap:8px;padding:8px 0;border-top:1px solid var(--line)}.wkP small{display:block;color:var(--soft);font-size:14.5px}.wkS{min-width:38px;min-height:38px;padding:0;background:transparent;color:var(--ink);font-size:16px;flex:none}.wkM{background:var(--bg);border-radius:16px;padding:14px 18px;margin:12px 0}.wkQ{border-top:1px solid var(--line);padding:14px 0}.wkQ p{margin:0 0 8px}`;
document.head.appendChild(css);
draw();
})();
