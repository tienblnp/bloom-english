/* Bloom English: "Giao tiếp" page (#talk). Three parts:
   conv   everyday conversations with a picture: listen, play one of the two roles with the mic, answer questions
   film   short film scenes on YouTube with our own exercises
   song   songs on YouTube with our own exercises
   Content: talk-data.js, talk-media.js; pictures: talk-art.js. Results are kept in S.talk = {c:{id:best quiz}, r:{id:best role %}, m:{id:best quiz}, n:{id:words caught}}. */
(function(){
'use strict';
const B=window.BLOOM,root=document.getElementById('talkRoot'),TC=window.TALKS||[],FI=window.TALK_FILMS||[],SO=window.TALK_SONGS||[],AC=window.TALK_ACCENTS||[],CATS=window.TALK_CATS||[],ART=window.TALK_ART;
if(!B||!root||!TC.length)return;
const {L,esc,tr,toast,celebrate,shake,shuffle}=B,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
const st=()=>{const S=B.getS();if(!S.talk||typeof S.talk!=='object')S.talk={};['c','r','m','n','d','s','q','p'].forEach(k=>{if(!S.talk[k]||typeof S.talk[k]!=='object')S.talk[k]={}});return S.talk};
const U={tab:'conv',cat:'all',id:TC[0].id,film:FI[0]&&FI[0].id,song:SO[0]&&SO[0].id,acc:AC[0]&&AC[0].id,hideEn:false,hideVi:false,rate:1};
try{Object.assign(U,JSON.parse(localStorage.getItem('bl-talk')||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem('bl-talk',JSON.stringify(U))}catch(e){}};
const on=()=>location.hash==='#talk';
const T=()=>TC.find(x=>x.id===U.id)||TC[0];
const ML={film:FI,song:SO,acc:AC},M=()=>{const l=ML[U.tab]||FI;return l.find(x=>x.id===U[U.tab])||l[0]};
const TG=['talk','talkl'];/* microphone targets: one sentence, or long answers */
/* Two pairs of recorded voices take turns; within a pair, women use the first and men the second. */
const slot=(t,p)=>(TC.indexOf(t)%2)*2+(t.w[p][1]==='f'?0:1);

/* ---------- playing ---------- */
let run=0;/* rises whenever playback is stopped or replaced */
function halt(){run++;B.stopSpeak();mark(-1)}
function mark(i){$$('.tkL.now').forEach(x=>x.classList.remove('now'));$$('.tkP.say').forEach(x=>x.classList.remove('say'));if(i<0)return;const l=T().l[i],e=$(`[data-tl="${i}"]`);if(e)e.closest('.tkL').classList.add('now');const p=$(`.tkP[data-p="${l[0]}"]`);if(p)p.classList.add('say')}
async function sayLines(ix){const me=++run,t=T();if(!window.BLOOM_TTS)return 'fail';
  const r=await BLOOM_TTS.play(ix.map(i=>({t:t.l[i][1],who:slot(t,t.l[i][0])})),{rate:U.rate,onItem:k=>{if(me===run)mark(ix[k])}});
  if(me===run){mark(-1);return r}return 'stopped'}
/* Saved sentences: S.talk.s[English] = {vi, src, at, x (time removed), due, box}; active while at > x, so removing syncs between devices. */
const isSaved=en=>{const x=st().s[en];return !!(x&&(x.at||0)>(x.x||0))};
function save(en,vi,src){const s=st().s,x=s[en]=s[en]||{};if(isSaved(en)){x.x=Date.now();toast(L('Đã bỏ khỏi Ôn câu','Removed from Review'))}else{x.vi=vi;x.src=src||'';x.at=Math.max(Date.now(),(x.x||0)+1);x.due=day()+1;x.box=0;toast(L('Đã lưu. Câu này sẽ quay lại trong mục Ôn câu.','Saved. It will come back in Review.'))}B.save();$$('.tkSv').forEach(b=>{if(b.dataset.sv===en){const o=isSaved(en);b.textContent=o?'★':'☆';b.setAttribute('aria-pressed',o)}});const n=$('[data-tt=rev] i');if(n&&EXT.rev)n.textContent=EXT.rev.n()||''}
const star=(en,vi,src)=>`<button class="tkSv" data-sv="${esc(en)}" data-svv="${esc(vi)}" data-svs="${esc(src||'')}" aria-pressed="${isSaved(en)}" title="${L('Lưu để ôn','Save for review')}" aria-label="${L('Lưu để ôn','Save for review')}: ${esc(en)}">${isSaved(en)?'★':'☆'}</button>`;
const say=(t,who)=>{halt();if(window.BLOOM_TTS)BLOOM_TTS.play([{t,who:who||0}],{rate:U.rate})};

/* ---------- microphone: used by the role-play and by "say it" ---------- */
const MIC={on:false,heard:'',done:null};
function micStart(btn,done,long){halt();MIC.heard='';MIC.t0=0;MIC.done=done;B.toggleDict(long?'talkl':'talk',btn)}
const micOff=()=>{const t=B.dictTarget&&B.dictTarget();if(TG.includes(t)){MIC.done=null;B.toggleDict(t,null)}};
window.TALK_DICT=(text,final)=>{if(!MIC.t0)MIC.t0=Date.now();if(final)MIC.heard+=' '+text;const o=$('.tkHear');if(o)o.textContent=L('Đang nghe: ','Listening: ')+(MIC.heard+' '+(final?'':text)).trim()};
window.TALK_DICTSTATE=(isOn,target)=>{if(!TG.includes(target))return;MIC.on=isOn;$$('.tkMic').forEach(b=>{if(b.classList.contains('on')&&!isOn)b.classList.remove('on')});
  if(!isOn&&MIC.done){const f=MIC.done,h=MIC.heard.trim();MIC.done=null;f(h)}};
const col=n=>n>=85?'var(--ok)':n>=60?'var(--lav2)':'var(--bad)';
const noMic=()=>`<p class="muted" style="margin:8px 0 0">${L('Trình duyệt này chưa cho dùng micro để chấm. Bạn vẫn nghe và nói theo được; muốn có điểm thì mở trang bằng Chrome hoặc Safari.','This browser does not offer the mic for scoring. You can still listen and repeat; for a score, use Chrome or Safari.')}</p>`;

/* ---------- questions ---------- */
let qz=null;
function quiz(key,l){if(!qz||qz.key!==key)qz={key,ans:{},l:l.map(q=>{const o=shuffle(q.o);return {q:q.q,o,a:o.indexOf(q.o[q.a]),e:q.e}})};return qz}
function quizHTML(){const n=Object.keys(qz.ans).length;return qz.l.map((q,i)=>{const v=qz.ans[i],dn=v!==undefined;return `<div class="tkQ"><p><b>${i+1}.</b> ${esc(q.q)}</p><div class="opts">${q.o.map((o,j)=>`<button data-tq="${i}" data-v="${j}" class="${dn?(j===q.a?'right':v===j?'wrong':''):''}" ${dn?'disabled':''}>${esc(o)}</button>`).join('')}</div>${dn?`<p class="muted" style="margin:8px 0 0">${v===q.a?'✅':'❌'} ${esc(q.e)}</p>`:''}</div>`}).join('')+(n===qz.l.length?`<p style="font-size:20px;margin:12px 0"><b>${L('Kết quả','Result')}: ${qz.l.filter((q,i)=>qz.ans[i]===q.a).length}/${qz.l.length}</b></p><button class="soft" data-ta="qagain">${L('Làm lại','Try again')}</button>`:'')}
function answer(b){const i=+b.dataset.tq,v=+b.dataset.v,q=qz.l[i];qz.ans[i]=v;$('#tkQuiz').innerHTML=quizHTML();const n=$(`[data-tq="${i}"][data-v="${v}"]`);
  if(v===q.a)celebrate(n);else{shake(n);if(window.BLOOM_MIST)try{BLOOM_MIST.add({cat:'listen',src:['Giao tiếp','Real-life English'],t:'mc',q:q.q,o:q.o.map(x=>[x,x]),a:q.a,e:[q.e,q.e],y:v})}catch(e){}}
  if(Object.keys(qz.ans).length===qz.l.length){const s=st(),k=U.tab==='conv'?'c':'m',id=U.tab==='conv'?T().id:M().id,g=qz.l.filter((x,j)=>qz.ans[j]===x.a).length;s[k][id]=Math.max(s[k][id]||0,g);B.save();B.awardOnce('talk'+k+id,4+g*2,'listen');if(k==='c')plan(id);badges()}}

/* ---------- conversations ---------- */
/* A finished conversation comes back from memory after 2, 5, 12, 30 and 60 days: S.talk.d[id] = {due (day number), box}. */
const GAP=[2,5,12,30,60],day=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
function plan(id){const s=st();if(!s.d[id]){s.d[id]={due:day()+GAP[0],box:0};B.save()}}
function recalled(id,ok){const x=st().d[id]=st().d[id]||{due:0,box:0};x.box=ok?Math.min(GAP.length-1,(x.box||0)+1):0;x.due=day()+(ok?GAP[x.box]:1);B.save()}
const RP={who:-1,i:0,res:{},rc:false};
const list=()=>TC.filter(t=>U.cat==='all'||t.c===U.cat);
function doneMark(t){const s=st(),a=s.c[t.id],r=s.r[t.id];return (a!=null?` <span class="tkOk">✓ ${a}/3</span>`:'')+(r!=null?` <span class="tkOk">🎤 ${r}%</span>`:'')}
function pickHTML(){return `<div class="tkPick" role="group" aria-label="${L('Chọn tình huống','Choose a situation')}">${list().map(t=>`<button data-tc="${t.id}" aria-pressed="${t.id===T().id}"><span class="tkTh" aria-hidden="true">${ART.svg(t.id,t.w.map(x=>x[0]))}</span><b>${esc(L(...t.t))}</b><small>${doneMark(t)}</small></button>`).join('')}</div>`}
function linesHTML(){const t=T();return t.l.map((l,i)=>`<div class="tkL ${l[0]?'r':''}"><button data-tl="${i}" aria-label="${L('Nghe câu này','Hear this line')}"><b>${esc(t.w[l[0]][0])}</b><span class="tkE">${esc(l[1])}</span><span class="tkV">${esc(l[2])}</span></button>${star(l[1],l[2],'conv:'+t.id)}</div>`).join('')}
function roleHTML(){const t=T(),mic=B.hasDict();
  if(RP.who<0)return `<p class="muted">${L('Chọn một vai. Trang đọc lời người kia, tới lượt bạn thì nói to câu của mình.','Choose a role. The page reads the other person, and you say your own lines aloud.')}</p><div class="row">${t.w.map((w,i)=>`<button class="soft" data-tr="${i}">${L('Tôi đóng vai','I am')} ${esc(w[0])}</button>`).join('')}</div>${mic?'':noMic()}`;
  if(RP.i>=t.l.length){const v=Object.values(RP.res),avg=v.length?Math.round(v.reduce((a,x)=>a+x.score,0)/v.length):null;
    if(RP.rc)return `<p style="font-size:20px"><b>${L('Bạn nhớ được bao nhiêu?','How much did you remember?')}</b>${avg!=null?` <b style="color:${col(avg)}">${avg}%</b>`:''}</p><p class="muted">${L('Trả lời thật để trang hẹn đúng ngày ôn tiếp.','Answer honestly so the next review comes at the right time.')}</p><div class="row"><button data-ta="rcok">${L('Nhớ gần hết','Most of it')}</button><button class="soft" data-ta="rcno">${L('Quên nhiều','Not much')}</button></div>`;
    return `<p style="font-size:20px"><b>${L('Xong đoạn hội thoại!','You finished the conversation!')}</b>${avg!=null?` <b style="color:${col(avg)}">${avg}%</b>`:''}</p>${v.length?`<p class="muted">${L('Điểm dựa trên số từ máy nghe ra, nên chỉ là ước lượng.','The score counts the words the browser recognised, so it is an estimate.')}</p>`:''}<div class="row"><button data-tr="${RP.who}">${L('Đóng lại vai này','Same role again')}</button><button class="soft" data-tr="${RP.who?0:1}">${L('Đổi vai','Swap roles')}</button><button class="ghost" data-ta="rend">${L('Kết thúc','Close')}</button></div>`}
  const l=t.l[RP.i],mine=l[0]===RP.who,r=RP.res[RP.i],hide=(U.hideEn||RP.rc)&&!RP.show;
  return `<div class="row" style="justify-content:space-between"><span class="badge">${L('Lượt','Turn')} ${RP.i+1}/${t.l.length}</span><button class="ghost tkSm" data-ta="rend">${L('Thoát','Quit')}</button></div>
  <div class="tkTurn ${mine?'me':''}"><b>${mine?L('Đến lượt bạn','Your turn'):esc(t.w[l[0]][0])}</b><p>${mine&&hide&&!r?`<span class="muted">${esc(l[2])}</span>`:r?r.html:esc(l[1])}</p>${mine&&hide&&!r?'':`<span class="tr">${esc(l[2])}</span>`}
  ${r?`<p style="margin:8px 0 0"><b style="color:${col(r.score)}">${L('Khớp','Match')} ${r.score}%</b>${r.missed.length?` <span class="muted">${L('Luyện lại','Practise')}: ${r.missed.slice(0,6).map(esc).join(', ')}</span>`:''}</p>`:''}<p class="muted tkHear" aria-live="polite"></p></div>
  <div class="row">${mine?`${mic?`<button class="mic tkMic" data-ta="rmic">🎤 ${r?L('Nói lại','Say it again'):L('Nói câu này','Say this line')}</button>`:''}<button class="soft" data-ta="rhear">🔊 ${L('Nghe mẫu','Hear it')}</button>`:`<button class="soft" data-ta="rplay">🔊 ${L('Nghe lại','Again')}</button>`}<button class="${mine&&!r&&mic?'ghost':''}" data-ta="rnext">${L('Tiếp','Next')} →</button></div>
  ${RP.rc?(mine&&!r&&!RP.show?`<button class="ghost tkSm" style="margin-top:8px" data-ta="rshow">${L('Xem đáp án','Show the answer')}</button>`:''):`<label class="muted row tkCk"><input type="checkbox" data-tk="hideEn" ${U.hideEn?'checked':''}> ${L('Khó hơn: chỉ hiện nghĩa tiếng Việt ở lượt của tôi','Harder: show only the Vietnamese for my lines')}</label>`}${mic?'':noMic()}`}
const roleDraw=()=>{const e=$('#tkRole');if(e)e.innerHTML=roleHTML()};
async function roleGo(){const t=T();roleDraw();if(RP.i>=t.l.length){const v=Object.values(RP.res);if(v.length){const avg=Math.round(v.reduce((a,x)=>a+x.score,0)/v.length),s=st();s.r[t.id]=Math.max(s.r[t.id]||0,avg);B.save();badges();B.awardOnce('talkr'+t.id,15,'speak')}plan(t.id);return}
  const l=t.l[RP.i],at=RP.i;if(l[0]===RP.who){const p=$(`.tkP[data-p="${l[0]}"]`);$$('.tkP.say').forEach(x=>x.classList.remove('say'));if(p)p.classList.add('say');return}
  const r=await sayLines([at]);if(r==='end'&&RP.who>=0&&RP.i===at&&on()&&U.tab==='conv'){RP.show=false;RP.i++;roleGo()}}
function roleStart(w,rc){micOff();halt();RP.rc=!!rc;RP.show=false;const ln=$('#tkLines');if(ln&&rc)ln.classList.add('noTx','noVi');RP.who=w;RP.i=0;RP.res={};roleGo();const e=$('#tkRole');if(e)e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function roleEnd(){micOff();halt();if(RP.rc){const ln=$('#tkLines');if(ln){ln.classList.toggle('noTx',!!U.hideTx);ln.classList.toggle('noVi',!!U.hideVi)}}RP.who=-1;RP.i=0;RP.res={};RP.rc=RP.show=false;roleDraw()}
function convHTML(){const t=T();quiz('c:'+t.id,t.q);
  return `<div class="tabs tkCats" role="group" aria-label="${L('Chủ đề','Topic')}"><button data-tg="all" aria-pressed="${U.cat==='all'}">${L('Tất cả','All')} · ${TC.length}</button>${CATS.map(c=>`<button data-tg="${c[0]}" aria-pressed="${U.cat===c[0]}">${esc(L(c[1],c[2]))}</button>`).join('')}</div>
  ${pickHTML()}
  <div class="card tkMain" id="tkMain"><h3>${esc(L(...t.t))}</h3><p class="muted">${esc(L(...t.d))}</p>
    <div class="tkStage">${ART.svg(t.id,t.w.map(x=>x[0]),L('Tranh minh họa: ','Picture: ')+L(...t.t))}</div>
    <div class="row tkBar"><button data-ta="play">▶ ${L('Nghe cả bài','Play all')}</button><button class="ghost" data-ta="stop">${L('Dừng','Stop')}</button><button class="soft" data-ta="rate" aria-label="${L('Tốc độ','Speed')}">${U.rate===1?'1×':'0,8×'}</button>
    <label class="muted row tkCk"><input type="checkbox" data-tk="hideTx" ${U.hideTx?'checked':''}> ${L('Ẩn lời thoại','Hide text')}</label><label class="muted row tkCk"><input type="checkbox" data-tk="hideVi" ${U.hideVi?'checked':''}> ${L('Ẩn tiếng Việt','Hide Vietnamese')}</label></div>
    <p class="muted" style="margin:0 0 6px">${L('Chạm vào từng câu để nghe lại.','Tap a line to hear it again.')}</p>
    <div class="tkLines ${U.hideTx?'noTx':''} ${U.hideVi?'noVi':''}" id="tkLines">${linesHTML()}</div></div>
  <div class="grid2" style="margin-top:22px"><div class="card"><h3>🎭 ${L('Đóng vai','Role-play')}</h3><div id="tkRole">${roleHTML()}</div>
      <h4 class="tkH4">${L('Nói tự do với AI','Free conversation with AI')}</h4><p class="muted">${L('Cùng tình huống này, nhưng bạn tự nghĩ câu trả lời.','The same situation, but in your own words.')}</p><button class="soft" data-ta="ai">${L('Trò chuyện với AI','Talk with the AI')}</button></div>
    <div class="card"><h3>${L('Mẫu câu nên nhớ','Phrases to remember')}</h3>${t.k.map(k=>`<div class="tkK"><button class="tkS" data-ts="${esc(k[0])}" aria-label="${L('Nghe câu này','Hear this')}">🔊</button><div><b>${esc(k[0])}</b>${tr(esc(k[1]))}<small>${esc(k[2])}</small></div>${star(k[0],k[1],'conv:'+t.id)}</div>`).join('')}<button class="soft" data-ta="saveall" style="margin-top:10px">★ ${L('Lưu cả 4 mẫu câu để ôn','Save all 4 for review')}</button></div>
    <div class="card" style="grid-column:1/-1"><h3>${L('Bạn hiểu đến đâu?','How much did you understand?')}</h3><div id="tkQuiz">${quizHTML()}</div></div></div>`}

/* ---------- films and songs ---------- */
const YT={el:null,t:0,rate:1,a:null,b:null,ready:false,err:false,timer:0};
const cmd=(f,a)=>{try{YT.el&&YT.el.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:a||[]}),'https://www.youtube-nocookie.com')}catch(e){}};
addEventListener('message',e=>{if(!YT.el||e.source!==YT.el.contentWindow||!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin))return;let d;try{d=JSON.parse(e.data)}catch(er){return}
  if(d.event==='onReady'||d.event==='initialDelivery')YT.ready=true;
  if(d.event==='onError'){YT.err=true;const n=$('#tkVErr');if(n)n.hidden=false}
  const i=d.info;if(i&&typeof i==='object'&&typeof i.currentTime==='number'){YT.t=i.currentTime;if(YT.a!=null&&YT.b!=null&&YT.t>=YT.b)cmd('seekTo',[YT.a,true])}});
function vStop(){clearInterval(YT.timer);if(YT.el)YT.el.remove();Object.assign(YT,{el:null,t:0,rate:1,a:null,b:null,ready:false,err:false})}
function vLoad(){const m=M(),box=$('#tkV');if(!box)return;halt();vStop();
  const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+m.yt+'?autoplay=1&playsinline=1&rel=0&cc_load_policy=1&cc_lang_pref=en&hl='+(B.lang()==='en'?'en':'vi')+'&enablejsapi=1&origin='+encodeURIComponent(location.origin);
  f.title=m.t+' · '+m.by;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
  box.innerHTML='';box.appendChild(f);YT.el=f;
  /* Ask the player to report its position; it only answers after it has loaded, so ask a few times. */
  let n=0;const hi=()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'https://www.youtube-nocookie.com')}catch(e){}};
  f.addEventListener('load',hi);YT.timer=setInterval(()=>{hi();if(YT.ready||++n>20)clearInterval(YT.timer)},500);vBar()}
function vBar(){const e=$('#tkVB');if(!e)return;const dis=YT.el?'':'disabled';
  e.innerHTML=`<button class="soft" data-ta="vback" ${dis}>⏪ ${L('5 giây','5 s')}</button><button class="soft" data-ta="vrate" ${dis}>${YT.rate===1?L('Chậm lại 0,75×','Slow 0.75×'):L('Tốc độ thường','Normal speed')}</button><button class="${YT.a!=null?'':'soft'}" data-ta="vloop" ${dis}>🔁 ${YT.a==null?L('Lặp: đặt điểm đầu','Loop: set start'):YT.b==null?L('Đặt điểm cuối','Set end'):L('Tắt lặp','Stop loop')}</button>`}
const words=x=>(String(x||'').match(/[^\s,;]+/g)||[]).length;
function mediaHTML(){const m=M(),song=U.tab==='song',acc=U.tab==='acc',l=ML[U.tab],s=st();quiz('m:'+m.id,m.q);
  return `<div class="tkPick tkMed" role="group" aria-label="${song?L('Chọn bài hát','Choose a song'):acc?L('Chọn giọng','Choose an accent'):L('Chọn cảnh phim','Choose a scene')}">${l.map(x=>`<button data-tm="${x.id}" aria-pressed="${x.id===m.id}"><b>${song?'🎵 ':acc?'':'🎬 '}${esc(x.t)}</b><small>${esc(x.by)}${s.m[x.id]!=null?` <span class="tkOk">✓ ${s.m[x.id]}/${x.q.length}</span>`:''}</small></button>`).join('')}</div>
  <div class="card tkMain" id="tkMain"><h3>${esc(m.t)}</h3><p class="muted">${esc(m.by)}${m.yr?' · '+esc(m.yr):''} · ${L('trình độ','level')} ${m.lv}</p><p>${esc(L(...m.d))}</p>
    <h4 class="tkH4">1. ${L('Trước khi xem: vài từ cần biết','Before you watch: some useful words')}</h4><div class="tkVo">${m.v.map(v=>`<button data-ts="${esc(v[0].replace(/ \(.*/,'').replace(/ \/.*/,''))}">🔊 <b>${esc(v[0])}</b> <span>${esc(v[1])}</span></button>`).join('')}</div>
    <h4 class="tkH4">2. ${song||acc?L('Nghe và xem','Listen and watch'):L('Xem cảnh phim','Watch the scene')}</h4>
    <div class="tkV" id="tkV"><button data-ta="vload" class="tkVP"><span aria-hidden="true">▶</span>${L('Phát video từ YouTube','Play the video from YouTube')}<small>${L('Kênh','Channel')}: ${esc(m.ch)}</small></button></div>
    <div class="row tkBar" id="tkVB"></div>
    <p class="muted" id="tkVErr" hidden>⚠️ ${L('Video này không phát được ở đây. Bạn mở trên YouTube bằng liên kết bên dưới nhé.','This video cannot be played here. Please open it on YouTube with the link below.')}</p>
    <p class="muted">${L('Lần 1 tắt phụ đề và nghe ý chính. Lần 2 bật phụ đề (nút CC, nếu video có). Lần 3 tua lại chỗ khó, chậm 0,75×.','First time: no subtitles, get the main idea. Second time: subtitles on (CC button, if the video has them). Third time: replay the hard parts at 0.75×.')} <a href="https://www.youtube.com/watch?v=${m.yt}" target="_blank" rel="noopener">${L('Mở trên YouTube','Open on YouTube')} ↗</a></p></div>
  <div class="grid2" style="margin-top:22px"><div class="card"><h3>3. ${L('Nghe hiểu','Listening')}</h3><div id="tkQuiz">${quizHTML()}</div></div>
    <div class="card"><h3>4. ${L('Bắt từ','Catch the words')}</h3><p class="muted">${song?L('Nghe lại và gõ những từ, cụm từ bạn nghe được. Cố bắt ít nhất 8 từ, rồi so với phụ đề.','Listen again and type the words and phrases you catch. Aim for at least 8, then compare with the subtitles.'):L('Xem lại và gõ những từ, cụm từ bạn nghe được. Cố bắt ít nhất 8 từ, rồi so với phụ đề.','Watch again and type the words and phrases you catch. Aim for at least 8, then compare with the subtitles.')}</p><textarea id="tkNote" rows="4" maxlength="600" placeholder="${L('Gõ từ bạn nghe được…','Type what you hear…')}">${esc(s.n[m.id]||'')}</textarea><p class="muted" style="margin:6px 0"><span id="tkNN">${words(s.n[m.id])}</span> ${L('từ','words')}</p>
      <h4 class="tkH4">👂 ${L('Để ý khi nghe','What to listen for')}</h4><p style="margin:0">${esc(L(...m.tip))}</p></div>
    <div class="card"><h3>5. ${L('Nói theo','Say it')}</h3><p class="muted">${L('Ba câu cùng chủ đề do Bloom soạn. Nghe, rồi nói lại vào micro.','Three sentences on the same theme, written by Bloom. Listen, then say them into the mic.')}</p>${m.say.map((x,i)=>`<div class="tkSay" data-sy="${i}"><p><b>${esc(x[0])}</b>${tr(esc(x[1]))}</p><div class="row">${star(x[0],x[1],U.tab+':'+m.id)}<button class="soft" data-th="${i}">🔊 ${L('Nghe','Listen')}</button>${B.hasDict()?`<button class="mic tkMic" data-tn="${i}">🎤 ${L('Nói','Speak')}</button>`:''}</div><p class="muted tkO" aria-live="polite"></p></div>`).join('')}${B.hasDict()?'':noMic()}</div>
    <div class="card"><h3>6. ${L('Nói về nó','Talk about it')}</h3><div class="prompt" style="min-height:0">${esc(m.talk[0])}${tr(esc(m.talk[1]))}</div><p class="muted" style="margin-top:12px">${L('Nói trong 1 phút, hoặc luyện với AI.','Speak for a minute, or practise with the AI.')}</p><button class="soft" data-ta="ai">${m.own?L('Diễn lại tình huống với AI','Act out the situation with AI'):L('Trò chuyện với AI','Talk with the AI')}</button></div></div>
  <p class="muted" style="margin-top:18px;font-size:14.5px">${L('Video, lời thoại và lời bài hát thuộc về chủ sở hữu và phát trực tiếp từ YouTube. Bài tập do Bloom English soạn.','Videos, film dialogue and lyrics belong to their owners and play directly from YouTube. The exercises are by Bloom English.')}</p>`}

/* ---------- page ---------- */
/* Further tabs from talk-more.js: EXT[id] = {html(), click(button, dataset), leave(), n() badge}. */
const EXT={};
function badges(){if(U.tab==='conv')$$('[data-tc]').forEach(b=>{const t=TC.find(x=>x.id===b.dataset.tc),e=b.querySelector('small');if(t&&e)e.innerHTML=doneMark(t)})}
function draw(){vStop();const X=EXT[U.tab],cv=U.tab==='conv';if(!X&&!cv&&!ML[U.tab]){U.tab='conv';return draw()}
  root.innerHTML=`<h2>${L('Giao tiếp thực tế','Real-life English')}</h2><p class="muted">${L('Hội thoại có tranh, cảnh phim, bài hát, giọng nhiều nước, phản xạ nhanh, kể chuyện theo tranh và ôn lại câu đã lưu.','Illustrated conversations, film scenes, songs, accents, quick reactions, picture stories and a review of your saved sentences.')}</p>
  <div class="tabs tkTabs" role="group" aria-label="${L('Phần luyện','Section')}">${[['conv','💬 '+L('Hội thoại','Conversations'),TC.length],['film','🎬 '+L('Cảnh phim','Film scenes'),FI.length],['song','🎵 '+L('Bài hát','Songs'),SO.length],['acc','🌏 '+L('Nhiều giọng','Accents'),AC.length]].map(x=>`<button data-tt="${x[0]}" aria-pressed="${U.tab===x[0]}">${x[1]} · ${x[2]}</button>`).join('')}${Object.keys(EXT).map(k=>`<button data-tt="${k}" aria-pressed="${U.tab===k}">${esc(L(...EXT[k].t))} <i class="tkBg">${EXT[k].n?EXT[k].n()||'':''}</i></button>`).join('')}</div>${X?X.html():cv?convHTML():mediaHTML()}`;
  if(!cv&&!X)vBar();if(X&&X.after)X.after();const p=$('.tkPick [aria-pressed=true]');if(p){const b=p.parentElement;b.scrollLeft=p.offsetLeft-b.offsetLeft-(b.clientWidth-p.clientWidth)/2}}
const leave=()=>Object.values(EXT).forEach(x=>x.leave&&x.leave());
function change(){leave();micOff();halt();RP.who=-1;RP.i=0;RP.res={};RP.rc=RP.show=false;qz=null;keep();draw()}
function toMain(){const e=$('#tkMain');if(e&&e.getBoundingClientRect().top>innerHeight*.6)e.scrollIntoView({block:'start'})}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,t=T();
  if(d.sv!==undefined)return save(d.sv,d.svv,d.svs);
  if(d.tt){U.tab=d.tt;return change()}
  if(EXT[U.tab])return void EXT[U.tab].click(b,d);
  if(d.tg){U.cat=d.tg;const l=list();if(!l.includes(t))U.id=l[0].id;return change()}
  if(d.tc){U.id=d.tc;change();return toMain()}
  if(d.tm){U[U.tab]=d.tm;change();return toMain()}
  if(d.tl!==undefined){if(RP.who>=0)roleEnd();return void sayLines([+d.tl])}
  if(d.ts)return say(d.ts);
  if(d.tr!==undefined)return roleStart(+d.tr);
  if(d.tq!==undefined)return answer(b);
  if(d.th!==undefined){const m=M(),i=+d.th,x=[...FI,...SO,...AC].indexOf(m);cmd('pauseVideo');return say(m.say[i][0],(x+i)%2)}
  if(d.tn!==undefined){const m=M(),i=+d.tn,o=$(`[data-sy="${i}"] .tkO`);$$('.tkO').forEach(x=>x.classList.toggle('tkHear',x===o));cmd('pauseVideo');
    if(MIC.on)return void B.toggleDict('talk',b);
    return micStart(b,h=>{if(!o)return;if(!h){o.textContent=L('Máy chưa nghe thấy gì, thử lại nhé.','Nothing was heard, please try again.');return}const r=B.lcsMark(m.say[i][0],h);o.innerHTML=`<span class="tkMk">${r.html}</span><br><b style="color:${col(r.score)}">${L('Khớp','Match')} ${r.score}%</b>`;if(r.score>=85){celebrate(b);B.awardOnce('talks'+m.id+i,5,'speak')}})}
  switch(d.ta){
    case 'play':if(RP.who>=0)roleEnd();return void sayLines(t.l.map((_,i)=>i));
    case 'stop':if(RP.who>=0)roleEnd();return halt();
    case 'rate':U.rate=U.rate===1?.8:1;keep();b.textContent=U.rate===1?'1×':'0,8×';return;
    case 'qagain':qz=null;quiz(U.tab==='conv'?'c:'+t.id:'m:'+M().id,U.tab==='conv'?t.q:M().q);$('#tkQuiz').innerHTML=quizHTML();return;
    case 'ai':if(window.AI_LAB){const m=M(),own=U.tab==='conv'?t.own:m.own||('Let\'s talk about this question: '+m.talk[0]+' Ask me follow-up questions, one at a time.');micOff();halt();location.hash='#ai';setTimeout(()=>AI_LAB.startOwn(own),80)}return;
    case 'saveall':t.k.forEach(k=>{if(!isSaved(k[0]))save(k[0],k[1],'conv:'+t.id)});return;
    case 'rend':return roleEnd();
    case 'rplay':return void roleGo();
    case 'rhear':return void sayLines([RP.i]);
    case 'rshow':RP.show=true;return roleDraw();
    case 'rcok':case 'rcno':recalled(t.id,d.ta==='rcok');B.awardOnce('talkd'+t.id,10,'speak');toast(d.ta==='rcok'?L('Tốt lắm! Hẹn ôn lại sau '+GAP[st().d[t.id].box]+' ngày.','Well done! Next review in '+GAP[st().d[t.id].box]+' days.'):L('Không sao, ngày mai mình ôn lại.','No problem, it comes back tomorrow.'));RP.rc=false;if(EXT.rev){U.tab='rev';return change()}return roleEnd();
    case 'rnext':micOff();halt();RP.show=false;RP.i++;return void roleGo();
    case 'rmic':{if(MIC.on)return void B.toggleDict('talk',b);const i=RP.i;return micStart(b,h=>{if(RP.who<0||RP.i!==i)return;if(!h){const o=$('.tkHear');if(o)o.textContent=L('Máy chưa nghe thấy gì, thử lại nhé.','Nothing was heard, please try again.');return}RP.res[i]=B.lcsMark(t.l[i][1],h);roleDraw();if(RP.res[i].score>=85)celebrate($('#tkRole [data-ta=rnext]'))})}
    case 'vload':return vLoad();
    case 'vback':return cmd('seekTo',[Math.max(0,YT.t-5),true]);
    case 'vrate':YT.rate=YT.rate===1?.75:1;cmd('setPlaybackRate',[YT.rate]);return vBar();
    case 'vloop':if(YT.a==null)YT.a=YT.t;else if(YT.b==null){if(YT.t<=YT.a+1)return toast(L('Để video chạy thêm một chút rồi đặt điểm cuối','Let the video play on a little, then set the end'));YT.b=YT.t;cmd('seekTo',[YT.a,true])}else YT.a=YT.b=null;return vBar();
  }});
root.addEventListener('change',e=>{const k=e.target.dataset.tk;if(!k)return;U[k]=e.target.checked;keep();const l=$('#tkLines');if(l){l.classList.toggle('noTx',!!U.hideTx);l.classList.toggle('noVi',!!U.hideVi)}if(k==='hideEn')roleDraw()});
let nt=0;root.addEventListener('input',e=>{if(e.target.id!=='tkNote')return;const v=e.target.value,id=M().id;$('#tkNN').textContent=words(v);st().n[id]=v;clearTimeout(nt);nt=setTimeout(()=>{B.save();if(words(v)>=8)B.awardOnce('talkn'+id,5,'listen')},800)});
addEventListener('hashchange',()=>{if(on())draw();else{leave();micOff();if(RP.who>=0||run)halt();RP.who=-1;vStop()}});
document.querySelector('.lang')&&document.querySelector('.lang').addEventListener('click',()=>setTimeout(()=>{leave();micOff();halt();RP.who=-1;RP.rc=false;draw()},0));
/* Opens one item from elsewhere on the site, e.g. 'conv:cafe', 'film:prada', 'quick', 'rev'. */
function open(key){const [k,id]=String(key).split(':');if(!EXT[k]&&!ML[k]&&k!=='conv')return;U.tab=k;if(id){if(k==='conv'){U.cat='all';U.id=id}else U[k]=id}change();if(EXT[k]&&id&&EXT[k].open)EXT[k].open(id);toMain()}
function recall(id){U.tab='conv';U.cat='all';U.id=id;change();roleStart((st().d[id]&&st().d[id].box||0)%2,true)}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-jump^="talk:"]');if(a)setTimeout(()=>open(a.dataset.jump.slice(5)),60)});
window.TALK_APP={save,EXT,U,ML,TC,st,day,GAP,MIC,micStart,micOff,halt,say,col,noMic,star,isSaved,recall,open,draw,change,$,$$,root,on,badge:()=>{const n=$('[data-tt=rev] i');if(n&&EXT.rev)n.textContent=EXT.rev.n()||''}};
/* The home page plan links here. */
window.TALK_PLAN=()=>{const n=Object.keys(st().c).length;return `<a href="#talk"><span class="tick">💬</span><b>${L('Giao tiếp','Real-life English')}</b><span class="muted">${L('Hội thoại, cảnh phim, bài hát','Conversations, film scenes, songs')} · ${n}/${TC.length}</span></a>`};

const css=document.createElement('style');
css.textContent=`.tkArt{display:block;width:100%;height:auto}.tkB{display:none}.tkP{transform-box:fill-box;transform-origin:50% 100%}.tkP.say{animation:tkBob .9s ease-in-out infinite}.tkP.say .tkB{display:block}.tkP.say .tkM{transform-box:fill-box;transform-origin:50% 0;animation:tkTalk .28s ease-in-out infinite alternate}@keyframes tkBob{50%{transform:translateY(-4px)}}@keyframes tkTalk{to{transform:scaleY(1.6)}}
.tkStage{border-radius:20px;overflow:hidden;max-width:760px;margin:12px auto 16px;box-shadow:0 0 0 1px var(--line)}
.tkPick{display:flex;gap:12px;overflow-x:auto;padding:4px 4px 14px;margin:0 -4px 14px;scroll-snap-type:x proximity}.tkPick button{flex:0 0 190px;height:auto;min-height:0;padding:0 0 10px;border-radius:18px;background:var(--card);color:var(--ink);border:2px solid var(--line);text-align:left;overflow:hidden;scroll-snap-align:start;line-height:1.25}.tkPick button[aria-pressed=true]{border-color:var(--rose);box-shadow:0 0 0 2px var(--rose)}.tkPick b{display:block;padding:10px 12px 0;font-size:16px}.tkPick small{display:block;padding:2px 12px 0;color:var(--soft);font-size:14px;font-weight:600}.tkTh{display:block;pointer-events:none}.tkMed button{flex-basis:230px;padding-bottom:12px}.tkOk{color:var(--ok);font-weight:700;white-space:nowrap}
.tkBar{gap:10px 12px;margin-bottom:12px}.tkSv{flex:none;min-width:40px;min-height:40px;padding:0;background:transparent;color:var(--rose);font-size:22px;line-height:1}.tkL{align-items:center;gap:2px}.tkL.r .tkSv{order:-1}.tkK .tkSv{margin-left:auto;align-self:center}.tkBg{font-style:normal;background:var(--pink);color:var(--navy);border-radius:99px;padding:1px 8px;font-size:14px;margin-left:4px}.tkBg:empty{display:none}.tkCk{gap:6px;margin:0}.tkCk input{width:auto}.tkH4{margin:20px 0 8px;font-size:18px}.tkSm{min-height:36px;padding:0 14px;font-size:15px}
.tkL{display:flex;margin:8px 0}.tkL.r{justify-content:flex-end}.tkL button{max-width:min(86%,620px);height:auto;text-align:left;background:var(--bg);color:var(--ink);border:2px solid transparent;border-radius:18px 18px 18px 4px;padding:9px 16px;font-weight:600;line-height:1.45}.tkL.r button{background:var(--rose2);border-radius:18px 18px 4px 18px}.tkL.now button{border-color:var(--rose)}.tkL b{display:block;font-size:14px;color:var(--soft)}.tkL span{display:block}.tkV{font-size:15.5px}.tkL .tkV{color:var(--soft);font-style:italic}.noVi .tkL .tkV{display:none}.noTx .tkL:not(.now) .tkE,.noTx .tkL .tkV{filter:blur(6px)}
.tkQ{border-top:1px solid var(--line);padding:14px 0}.tkQ:first-child{border-top:0;padding-top:0}.tkQ p{margin:0 0 8px}
.tkK{display:flex;gap:8px;padding:9px 0;border-top:1px solid var(--line)}.tkK small{display:block;color:var(--soft);font-size:14.5px}.tkS{min-width:42px;min-height:42px;padding:0;background:transparent;color:var(--ink);font-size:16px;flex:none}
.tkTurn{background:var(--bg);border-radius:18px;padding:14px 18px;margin:12px 0}.tkTurn.me{background:var(--rose2)}.tkTurn p{margin:4px 0 0;font-size:19px}.tkTurn .muted{font-size:15.5px}.tkTurn .y,.tkMk .y{color:var(--ok);font-weight:700}.tkTurn .n,.tkMk .n{color:var(--bad);text-decoration:underline}
.tkVo{display:flex;flex-wrap:wrap;gap:8px}.tkVo button{height:auto;min-height:40px;padding:6px 14px;background:var(--lav);color:var(--ink);font-size:15.5px;font-weight:600;text-align:left}.tkVo span{color:var(--soft)}
div.tkV{position:relative;aspect-ratio:16/9;max-width:820px;margin:0 auto 12px;border-radius:20px;overflow:hidden;background:linear-gradient(135deg,#09318d,#7a2f8f 60%,#f091cc)}div.tkV iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.tkVP{position:absolute;inset:0;width:100%;height:100%;border-radius:0;background:transparent;color:#fff;font-size:19px;display:grid;place-content:center;justify-items:center;gap:8px}.tkVP span{width:76px;height:76px;border-radius:50%;background:#fff;color:#09318d;display:grid;place-items:center;font-size:30px;padding-left:6px}.tkVP small{font-weight:600;opacity:.9}
.tkSay{border-top:1px solid var(--line);padding:12px 0}.tkSay p{margin:0 0 8px}.tkSay .tkO{margin:8px 0 0}
@media(max-width:700px){.tkPick button{flex-basis:158px}.tkMed button{flex-basis:200px}.tkTabs button{padding:0 14px;font-size:16px}.tkL button{max-width:94%}}`;
document.head.appendChild(css);
draw();
if(document.getElementById('plan')&&B.renderHome)try{B.renderHome()}catch(e){}
})();
