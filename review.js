/* Bloom English: "Ôn hôm nay" (#review). One session with everything that is due today:
   words (BLOOM.srs), questions from the mistake notebook (BLOOM_MIST) and sentences saved in Giao tiếp (TALK_REV).
   Every answer goes to the owner of the item, so the schedules are the same as on the separate pages. */
(function(){
'use strict';
const B=window.BLOOM,root=document.getElementById('reviewRoot');if(!B||!B.srs||!root)return;
const {L,esc,tr,spk,celebrate,shake}=B,M=()=>window.BLOOM_MIST,T=()=>window.TALK_REV;
const on=()=>location.hash==='#review';
const KIND={w:['🌸','Từ vựng','Words'],m:['📓','Sổ lỗi sai','Mistakes'],s:['💬','Câu giao tiếp','Saved sentences']};
const U={size:20,q:null,i:0,show:false,res:null,ok:0,off:{},again:new Set()};
const say=t=>window.BLOOM_TTS?BLOOM_TTS.play([{t,who:T()?T().slot(t):0}],{rate:1}):B.speak([{t,v:'airy'}]);
const due=()=>({w:B.srs.due(),m:M()&&M().ids?M().ids():[],s:T()?T().due().map(x=>x.en):[]});
/* Take turns between the kinds, so a session is never twenty of the same thing. */
function pick(){const d=due(),ks=Object.keys(d).filter(k=>!U.off[k]),out=[];for(let i=0;out.length<U.size;i++){const l=ks.filter(k=>d[k][i]!==undefined);if(!l.length)break;l.forEach(k=>out.length<U.size&&out.push([k,d[k][i]]))}return out}

function startHTML(){const d=due(),n=d.w.length+d.m.length+d.s.length,sel=Object.keys(d).filter(k=>!U.off[k]).reduce((a,k)=>a+d[k].length,0),di=T()?T().dial():[];
  return `<h2>${L('Ôn hôm nay','Today\'s review')}</h2><p class="muted">${L('Từ vựng, câu từng làm sai và câu giao tiếp đã lưu, gộp vào một lượt ôn.','Words, questions you missed and saved sentences, in one session.')}</p>
  <div class="card rvw"><div class="rvN">${Object.entries(KIND).map(([k,x])=>`<label class="${d[k].length?'':'zero'}"><input type="checkbox" data-k="${k}" ${U.off[k]||!d[k].length?'':'checked'} ${d[k].length?'':'disabled'}><span aria-hidden="true">${x[0]}</span><b>${d[k].length}</b><span>${L(x[1],x[2])}</span></label>`).join('')}</div>
  ${n?`<div class="row" style="margin-top:18px"><button data-r="go" ${sel?'':'disabled'}>${L('Bắt đầu ôn','Start')} (${Math.min(U.size,sel)})</button><label class="row muted" style="gap:8px">${L('Mỗi lượt','Per session')}<select data-size style="width:auto">${[10,20,40].map(x=>`<option ${x===U.size?'selected':''}>${x}</option>`).join('')}</select></label></div>
  <p class="muted" style="margin:12px 0 0">${L('Khoảng '+Math.max(1,Math.round(Math.min(U.size,sel)*.35))+' phút.','About '+Math.max(1,Math.round(Math.min(U.size,sel)*.35))+' minutes.')}</p>`:`<p style="margin:16px 0 0"><b>${L('Hôm nay bạn đã ôn hết rồi 🎉','Nothing left for today 🎉')}</b> ${L('Học từ mới, làm bài hoặc lưu câu bằng dấu ☆ để có thêm nội dung ôn.','Learn new words, do exercises or save sentences with ☆ to have more to review.')}</p>`}</div>
  ${di.length?`<div class="card" style="margin-top:22px"><h3>🧠 ${L('Hội thoại cần nhớ lại','Conversations to recall')}</h3><p class="muted">${L('Đóng lại một vai mà chỉ nhìn tranh và nghĩa tiếng Việt.','Play a role again, seeing only the picture and the Vietnamese.')}</p><div class="row">${di.slice(0,4).map(t=>`<button class="soft" data-dial="${t.id}">${esc(L(...t.t))}</button>`).join('')}</div></div>`:''}
  <p class="row muted" style="margin-top:18px">${L('Xem riêng:','Open separately:')} <a href="#vocab" data-jump="rvCard">${L('Lịch ôn từ','Word schedule')}</a> <a href="#mist">${L('Sổ lỗi sai','Mistakes')}</a> <a href="#talk" data-jump="talk:rev">${L('Câu đã lưu','Saved sentences')}</a></p>`}

function wordHTML(k){const v=B.srs.item(k);if(!v)return null;
  return `<p class="muted">${L('Từ này nghĩa là gì?','What does this word mean?')}</p><div class="row rvWd"><span class="illu sm" aria-hidden="true">${v.pic}</span><b>${esc(v.w)}</b>${spk(v.w,1)}${v.ipa?`<span class="muted">${esc(v.ipa)}</span>`:''}</div>`+
  (U.show?`<p class="rvA"><b>${esc(v.vi)}</b>${v.en?' · '+esc(v.en):''}</p>${v.ex?`<p class="muted">${esc(v.ex)}</p>`:''}<div class="row rvG">${B.srs.names.map((g,i)=>`<button data-g="${i}" class="${g[2]==='bad'?'ghost':g[2]}"><span>${L(g[0],g[1])}</span><small>${i?B.srs.next(k,i):L('ôn lại ngay','again now')}</small></button>`).join('')}</div>`:`<button data-r="show">${L('Hiện đáp án','Show answer')}</button>`)}
function sentHTML(en){const x=(B.getS().talk&&B.getS().talk.s||{})[en];if(!x)return null;const mic=B.hasDict();
  return `<p class="muted">${L('Nói câu này bằng tiếng Anh:','Say this in English:')}</p><p class="rvQ">${esc(x.vi)}</p><p class="muted" id="rvHear" aria-live="polite"></p>`+
  (U.show?`<p class="rvA">${U.res?U.res.html:`<b>${esc(en)}</b>`}</p>${U.res?`<p>${L('Khớp','Match')} <b>${U.res.score}%</b></p>`:''}<div class="row"><button class="soft" data-r="say">🔊 ${L('Nghe','Listen')}</button><button data-s="1">${L('Tôi nhớ','I knew it')}</button><button class="ghost" data-s="0">${L('Chưa nhớ','Not yet')}</button></div>`:`<div class="row">${mic?`<button class="mic" data-r="mic">🎤 ${L('Nói','Say it')}</button>`:''}<button class="${mic?'ghost':''}" data-r="show">${L('Hiện đáp án','Show answer')}</button></div>`)}
function mistHTML(id){const X=M(),m=X.get(id);if(!m&&!U.res)return null;const t=X.text,r=U.res,mm=m||U.m,dn=!!r,cl=v=>dn?(v===mm.a?'right':v===r.v?'wrong':''):'',b=(v,x)=>`<button data-v="${esc(v)}" class="${cl(typeof mm.a==='number'?+v:v)}" ${dn?'disabled':''}>${esc(x)}</button>`;U.m=mm;
  let h=`<p class="muted">${esc(X.cat(mm.cat))} · ${esc(t(mm.src))}</p>${mm.ins?`<p><b>${esc(t(mm.ins))}</b></p>`:''}<p class="rvQ">${esc(t(mm.q))}</p>`;
  if(mm.t==='mc')h+=`<div class="opts">${mm.o.map((o,j)=>b(j,t(o))).join('')}</div>`;
  else if(mm.t==='tfng'||mm.t==='yn')h+=`<div class="row">${(mm.t==='yn'?[['Y','YES'],['N','NO'],['NG','NOT GIVEN']]:[['T','TRUE'],['F','FALSE'],['NG','NOT GIVEN']]).map(c=>b(c[0],c[1])).join('')}</div>`;
  else if(mm.t==='match')h+=`<div>${mm.opts.map(o=>`<div><b>${esc(o[0])}</b> ${esc(o[1])}</div>`).join('')}</div><div class="row">${mm.opts.map(o=>b(o[0],o[0])).join('')}</div>`;
  else h+=`<div class="row" style="flex-wrap:nowrap"><input id="rvGap" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L('Gõ đáp án','Type your answer')}" value="${esc(dn?r.v:'')}" ${dn?'disabled':''}>${dn?'':`<button data-r="gap">${L('Kiểm tra','Check')}</button>`}</div>`;
  if(dn)h+=`<p class="rvA"><b style="color:var(--${r.ok?'ok':'bad'})">${r.ok?L('Đúng rồi!','Correct!'):L('Chưa đúng.','Not quite.')}</b> ${L('Đáp án','Answer')}: <b>${esc(r.ans)}</b></p>${r.e?`<p class="muted">${esc(r.e)}</p>`:''}<div class="row"><button data-r="next">${L('Tiếp','Next')} →</button></div>`;
  return h}
function endHTML(){const n=U.q.length,left=Object.values(due()).reduce((a,x)=>a+x.length,0);
  return `<div class="card rvw rvE"><span aria-hidden="true">🌷</span><h3>${L('Xong lượt ôn!','Session finished!')}</h3><p style="font-size:20px"><b>${U.ok}/${n}</b> ${L('nhớ đúng','remembered')}</p><div class="row" style="justify-content:center">${left?`<button data-r="go">${L('Ôn tiếp','Keep going')} (${Math.min(U.size,left)})</button>`:''}<button class="${left?'ghost':''}" data-r="stop">${L('Xong','Done')}</button></div></div>`}
function draw(){if(!on())return;
  if(!U.q){root.innerHTML=startHTML();return}
  for(;U.i<U.q.length;U.i++){const [k,id]=U.q[U.i],h=k==='w'?wordHTML(id):k==='m'?mistHTML(id):sentHTML(id);
    if(h){root.innerHTML=`<div class="row rvTop"><div class="prog"><i style="width:${U.i/U.q.length*100}%"></i></div><span class="muted">${U.i+1}/${U.q.length}</span><button class="ghost" data-r="stop">${L('Dừng','Stop')}</button></div><div class="card rvw"><span class="badge">${KIND[k][0]} ${L(KIND[k][1],KIND[k][2])}</span>${h}</div>`;const g=root.querySelector('#rvGap');if(g&&!g.disabled)g.focus({preventScroll:true});return}
    U.q.splice(U.i,1);U.i--}
  if(!U.q.length){U.q=null;return draw()}
  if(!U.paid){U.paid=1;if(U.ok)B.awardOnce('rvall',Math.min(30,5+U.ok),'vocab');else B.renderHome()}
  root.innerHTML=endHTML()}
const next=()=>{U.i++;U.show=false;U.res=null;U.m=null;draw()};
function micOff(){if(B.dictTarget()==='rev')B.toggleDict('rev',null)}
function reveal(){U.show=true;draw()}
let heard='';
(window.DICT_EXT=window.DICT_EXT||{}).rev={short:1,text(t,f){if(f)heard+=' '+t;const e=root.querySelector('#rvHear');if(e)e.textContent=L('Đang nghe: ','Listening: ')+(heard+' '+(f?'':t)).trim()},
  state(o){if(o||!U.q||!heard.trim())return;const c=U.q[U.i];if(!c||c[0]!=='s'||U.show)return;U.res=B.lcsMark(c[1],heard.trim());heard='';reveal();if(U.res.score>=85)celebrate(root.querySelector('.rvw'))}};
function mist(v,btn){const c=U.q[U.i];if(U.res)return;const r=M().grade(c[1],v);if(!r)return next();r.v=v;U.res=r;if(r.ok)U.ok++;draw();const a=root.querySelector('.rvA');r.ok?celebrate(a):shake(a);const n=root.querySelector('[data-r=next]');if(n)n.focus({preventScroll:true})}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('spk'))return;const d=b.dataset,c=U.q&&U.q[U.i];
  if(d.dial){location.hash='#talk';return void setTimeout(()=>TALK_APP.recall(d.dial),60)}
  if(d.v!==undefined)return mist(typeof U.m.a==='number'?+d.v:d.v);
  if(d.g!==undefined){const g=+d.g;B.srs.grade(c[1],g);if(g===0&&!U.again.has(c[1])){U.again.add(c[1]);U.q.push(c)}else if(g)U.ok++;return next()}
  if(d.s!==undefined){T().grade(c[1],d.s==='1');if(d.s==='1')U.ok++;return next()}
  switch(d.r){
    case 'go':U.q=pick();U.i=0;U.ok=0;U.paid=0;U.show=false;U.res=null;U.again=new Set();draw();return scrollTo(0,0);
    case 'stop':micOff();B.stopSpeak();U.q=null;B.renderHome();return draw();
    case 'show':micOff();if(c[0]==='s')say(c[1]);return reveal();
    case 'say':return void say(c[1]);
    case 'mic':heard='';return void B.toggleDict('rev',b);
    case 'gap':return mist(root.querySelector('#rvGap').value);
    case 'next':return next()}});
root.addEventListener('keydown',e=>{if(e.target.id==='rvGap'&&e.key==='Enter'){e.preventDefault();mist(e.target.value)}});
root.addEventListener('change',e=>{const d=e.target.dataset;if(d.k)U.off[d.k]=!e.target.checked;else if(d.size!==undefined)U.size=+e.target.value;else return;draw()});
document.addEventListener('bloom:view',e=>{if(e.detail==='review')draw();else if(U.q&&B.dictTarget()==='rev')micOff()});
document.querySelector('.lang').addEventListener('click',()=>setTimeout(draw,0));
/* red number on the menu */
window.REVIEW_N=()=>Object.values(due()).reduce((a,x)=>a+x.length,0);
const css=document.createElement('style');
css.textContent=`.rvw{max-width:760px;margin-inline:auto}.rvTop{max-width:760px;margin:0 auto 14px;flex-wrap:nowrap}.rvTop .prog{flex:1;margin:0}
.rvN{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.rvN label{display:grid;justify-items:center;text-align:center;gap:2px;background:var(--bg);border-radius:18px;padding:14px 8px;font-weight:600;line-height:1.25;cursor:pointer;position:relative}.rvN input{position:absolute;left:12px;top:12px;width:20px;height:20px;accent-color:var(--rose)}.rvN b{font:800 40px/1 "Baloo 2",sans-serif;color:var(--rose)}.rvN>label>span:first-of-type{font-size:26px}.rvN .zero{opacity:.55;cursor:default}
.rvWd{gap:14px;margin:12px 0}.rvWd b{font:700 34px/1.1 "Baloo 2",sans-serif}.rvQ{font-size:21px;font-weight:700;line-height:1.4;margin:10px 0 14px}.rvA{font-size:20px;margin:14px 0 8px}.rvw>.badge{margin-bottom:12px}
@media(max-width:600px){.rvN input{position:static}.rvN label{padding:10px 4px}}
.rvG button{display:grid;gap:0;line-height:1.15;padding:8px 16px;height:auto}.rvG small{font-weight:600;opacity:.8}.rvE{text-align:center}.rvE>span{font-size:60px;line-height:1}`;
document.head.appendChild(css);
draw();
})();
