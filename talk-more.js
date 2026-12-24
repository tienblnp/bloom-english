/* Bloom English: three more tabs for "Giao tiếp" (#talk), registered in TALK_APP.EXT:
   quick  hear a sentence and answer within five seconds
   story  look at four pictures and tell the story; the AI marks it
   rev    review: saved sentences and conversations that are due, from memory
   Also gives the home page its daily item: TALK_TODAY, TALK_INFO, TALK_DONE. */
(function(){
'use strict';
const B=window.BLOOM,A=window.TALK_APP,C=window.BLOOM_CARD,LOG=window.BLOOM_AILOG;if(!B||!A)return;
const {L,esc,tr,toast,celebrate,shuffle}=B,{EXT,U,TC,ML,st,day,GAP,MIC,$,$$,col,star}=A;
const QK=window.TALK_QUICK||[],SY=window.TALK_STORIES||[];
const wc=t=>(String(t||'').trim().match(/\S+/g)||[]).length;
const box=()=>$('#tkMore');
/* A saved sentence is recorded in the voice of its speaker: use the slot that has a recording. */
const slotOf=t=>{const k=window.BLOOM_AUDIO_KEYS||'';if(window.BLOOM_TTS&&BLOOM_TTS.audioKey)for(let i=0;i<4;i++)if(k.includes(BLOOM_TTS.audioKey(i,t)))return i;return 0};
const play=(t,who)=>{A.halt();return window.BLOOM_TTS?BLOOM_TTS.play([{t,who}],{rate:U.rate}):Promise.resolve('fail')};

/* ---------- quick reactions ---------- */
const N=8,SEC=5;
const Q={l:null,i:0,ph:'idle',left:SEC,heard:'',ms:0,ok:0,tm:0,run:0,mic:true};
const qStop=()=>{Q.run++;clearInterval(Q.tm)};
/* Least practised first: S.talk.q[index] = times answered in time. */
function qPick(){const s=st().q;return shuffle(QK.map((_,i)=>i)).sort((a,b)=>(s[a]||0)-(s[b]||0)).slice(0,N)}
function quickHTML(){const mic=B.hasDict();
  if(Q.ph==='idle')return `<h3>⚡ ${L('Phản xạ 5 giây','Five-second reactions')}</h3><p>${L('Bạn nghe một câu, rồi có '+SEC+' giây để bắt đầu trả lời thật to. Đừng dịch trong đầu, cứ nói câu đầu tiên bạn nghĩ ra.','You hear a sentence and have '+SEC+' seconds to start answering aloud. Do not translate; say the first thing that comes to mind.')}</p><p class="muted">${N} ${L('câu mỗi lượt','sentences a round')} · ${Object.keys(st().q).length}/${QK.length} ${L('câu đã trả lời kịp','answered in time')}</p>${mic?`<label class="muted row tkCk" style="margin-bottom:12px"><input type="checkbox" data-qm ${Q.mic?'checked':''}> ${L('Bật micro để đo tốc độ trả lời','Use the mic to time my answers')}</label>`:A.noMic()}<button data-x="qgo">${L('Bắt đầu','Start')}</button>`;
  if(Q.i>=Q.l.length)return `<h3>⚡ ${L('Xong một lượt!','Round finished!')}</h3><p style="font-size:22px"><b>${Q.ok}/${Q.l.length}</b> ${L('câu trả lời kịp','answered in time')}</p><p class="muted">${L('Lượt sau trang sẽ ưu tiên những câu bạn chưa kịp.','Next round starts with the ones you missed.')}</p><div class="row"><button data-x="qgo">${L('Thêm một lượt','Another round')}</button><button class="ghost" data-x="qend">${L('Nghỉ','Stop')}</button></div>`;
  const q=QK[Q.l[Q.i]],top=`<div class="row" style="justify-content:space-between"><span class="badge">${Q.i+1}/${Q.l.length}</span><button class="ghost tkSm" data-x="qend">${L('Thoát','Quit')}</button></div>`;
  if(Q.ph==='hear')return top+`<div class="tkBig"><span aria-hidden="true">🔊</span><p>${L('Nghe…','Listen…')}</p></div>`;
  if(Q.ph==='go')return top+`<div class="tkBig go"><b id="qLeft">${Q.left}</b><p>${L('Trả lời ngay!','Answer now!')}</p><p class="muted tkHear" aria-live="polite"></p></div><div class="row" style="justify-content:center"><button data-x="qdone">${L('Tôi trả lời xong','I have answered')}</button></div>`;
  return top+`<div class="tkTurn"><p><b>${esc(q[0])}</b></p>${tr(esc(q[1]))}</div>${Q.heard?`<p>${L('Máy nghe được','Heard')}: <b>${esc(Q.heard)}</b>${Q.ms?` · ${L('bắt đầu sau','started after')} <b style="color:${Q.ms<=SEC*1000?'var(--ok)':'var(--bad)'}">${(Q.ms/1000).toFixed(1).replace('.',B.lang()==='en'?'.':',')}s</b>`:''}</p>`:''}
  <h4 class="tkH4">${L('Có thể trả lời như sau','Possible answers')}</h4>${q[2].map((a,j)=>`<div class="tkK"><button class="tkS" data-qa="${j}" aria-label="${L('Nghe','Listen')}">🔊</button><div style="align-self:center"><b>${esc(a)}</b></div>${star(a,L('Trả lời cho: ','Answer to: ')+q[0],'quick')}</div>`).join('')}
  <p style="margin:14px 0 8px">${L('Bạn trả lời kịp không?','Did you answer in time?')}</p><div class="row"><button data-x="qyes">${L('Kịp','Yes')}</button><button class="soft" data-x="qno">${L('Chưa kịp','Not yet')}</button><button class="ghost" data-x="qre">🔊 ${L('Nghe lại câu hỏi','Hear it again')}</button></div>`}
const qDraw=()=>{const e=box();if(e&&U.tab==='quick')e.innerHTML=quickHTML()};
async function qNext(){qStop();A.micOff();const me=Q.run;Q.heard='';Q.ms=0;if(Q.i>=Q.l.length){A.halt();qDraw();B.awardOnce('talkq',8+Q.ok,'speak');if(Q.ok>=N-1)celebrate(box());return}
  Q.ph='hear';qDraw();const k=Q.l[Q.i],r=await play(QK[k][0],k%4);if(me!==Q.run||U.tab!=='quick'||!A.on())return;if(r==='stopped')return;
  Q.ph='go';Q.left=SEC;qDraw();const t0=Date.now();
  if(Q.mic&&B.hasDict())A.micStart(null,h=>{if(me!==Q.run)return;Q.heard=h;Q.ms=MIC.t0?MIC.t0-t0:0;if(h)qShow()});
  /* After the countdown, wait a little longer while the learner is still speaking. */
  Q.tm=setInterval(()=>{const s=(Date.now()-t0)/1000;Q.left=Math.max(0,Math.ceil(SEC-s));const e=$('#qLeft');if(e)e.textContent=Q.left;if(s>=SEC&&!(MIC.on&&MIC.t0&&s<SEC+7))qShow()},200)}
function qShow(){if(Q.ph!=='go')return;clearInterval(Q.tm);if(!Q.heard&&MIC.heard)Q.heard=MIC.heard.trim();Q.run++;A.micOff();Q.ph='ans';qDraw()}
EXT.quick={t:['⚡ Phản xạ','⚡ Reactions'],html:()=>`<div class="card tkMain" id="tkMore">${quickHTML()}</div>`,leave(){qStop();Q.ph='idle'},
  click(b,d){switch(d.x){
    case 'qgo':Q.l=qPick();Q.i=0;Q.ok=0;return void qNext();
    case 'qend':qStop();A.micOff();A.halt();Q.ph='idle';return qDraw();
    case 'qdone':return qShow();
    case 'qyes':{const k=Q.l[Q.i],s=st().q;s[k]=(s[k]||0)+1;Q.ok++;Q.i++;B.save();return void qNext()}
    case 'qno':Q.i++;return void qNext();
    case 'qre':return void play(QK[Q.l[Q.i]][0],Q.l[Q.i]%4)}
    if(d.qa!==undefined)return void play(QK[Q.l[Q.i]][2][+d.qa],(Q.l[Q.i]+1)%4)}};

/* ---------- picture stories ---------- */
const ST={id:null,show:false,busy:false,txt:{},fb:{}};
try{const o=JSON.parse(sessionStorage.getItem('talk-story')||'{}');ST.txt=o.txt||{};ST.fb=o.fb||{}}catch(e){}
const sKeep=()=>{try{sessionStorage.setItem('talk-story',JSON.stringify({txt:ST.txt,fb:ST.fb}))}catch(e){}};
/* Keeps what was said so far when the mic is closed by something other than its own button. */
function sFlush(){const R=ST.rec;if(!R)return;ST.rec=null;const h=MIC.heard.trim();if(h){ST.txt[R.id]=(R.base?R.base+' ':'')+h;sKeep();const t=$('#syTxt');if(t&&cur().id===R.id)t.value=ST.txt[R.id]}A.micOff()}
const cur=()=>SY.find(x=>x.id===U.story)||SY[0];
function storyHTML(){const y=cur(),pic=TALK_ART.story(y.id,y.g.map(g=>L(...g))),mic=B.hasDict(),p=st().p;
  return `<div class="tkPick" role="group" aria-label="${L('Chọn truyện','Choose a story')}">${SY.map(x=>`<button data-sy2="${x.id}" aria-pressed="${x.id===y.id}"><span class="tkTh" aria-hidden="true">${TALK_ART.story(x.id)[0]}</span><b>${esc(L(...x.t))}</b><small>${p[x.id]?`<span class="tkOk">✓${p[x.id]>1?' '+p[x.id]+'%':''}</span>`:''}</small></button>`).join('')}</div>
  <div class="card tkMain" id="tkMain"><h3>${esc(L(...y.t))}</h3><p class="muted">${L('Nhìn 4 tranh và kể lại câu chuyện bằng tiếng Anh, khoảng 1–2 phút. Dùng thì quá khứ.','Look at the four pictures and tell the story in English, for one or two minutes. Use past tenses.')}</p>
  <div class="tkStory">${pic.map((s,i)=>`<figure><div>${s}</div><figcaption><b>${i+1}</b> ${esc(L(...y.g[i]))}</figcaption></figure>`).join('')}</div>
  <h4 class="tkH4">${L('Từ gợi ý','Useful words')}</h4><div class="tkVo">${y.h.map(h=>`<span class="tkHint"><b>${esc(h[0])}</b> <span>${esc(h[1])}</span></span>`).join('')}</div>
  <h4 class="tkH4">${L('Câu chuyện của bạn','Your story')}</h4><textarea id="syTxt" rows="7" maxlength="3000" placeholder="${mic?L('Bấm micro rồi kể, hoặc gõ vào đây…','Use the mic and tell the story, or type here…'):L('Gõ câu chuyện của bạn…','Type your story…')}">${esc(ST.txt[y.id]||'')}</textarea><p class="muted" style="margin:6px 0"><span id="syN">${wc(ST.txt[y.id])}</span> ${L('từ, nên có 80–150 từ','words, aim for 80–150')} <span class="tkHear"></span></p>
  <div class="row">${mic?`<button class="mic tkMic" data-x="smic">🎤 ${L('Kể bằng micro','Tell it aloud')}</button>`:''}<button class="soft" data-x="sai" ${ST.busy?'disabled':''}>${L('AI nhận xét','Get AI feedback')}</button><button class="ghost" data-x="sshow">${ST.show?L('Ẩn bài mẫu','Hide the model'):L('Xem bài mẫu','Show a model')}</button></div>
  <div class="fb" id="syFb" ${ST.fb[y.id]?'':'hidden'}>${ST.fb[y.id]?C.html(ST.fb[y.id])+(LOG?LOG.after('story:'+y.id):''):''}</div>
  ${ST.show?`<div class="tkModel"><h4 class="tkH4">${L('Bài mẫu','Model')} <button class="soft tkSm" data-x="splay">🔊 ${L('Nghe','Listen')}</button></h4>${y.m.map((m,i)=>`<p><b>${i+1}.</b> ${esc(m)}</p>`).join('')}</div>`:''}</div>`}
EXT.story={t:['🖼️ Kể theo tranh','🖼️ Picture stories'],html:storyHTML,leave(){sFlush();ST.show=false},open(id){U.story=id},
  click(b,d){const y=cur();
    if(d.sy2){U.story=d.sy2;A.change();const m=$('#tkMain');if(m&&m.getBoundingClientRect().top>innerHeight*.6)m.scrollIntoView({block:'start'});return}
    if(d.x==='sshow'){sFlush();ST.show=!ST.show;A.halt();A.draw();if(ST.show&&!st().p[y.id]&&wc(ST.txt[y.id])>=40){st().p[y.id]=1;B.save();B.awardOnce('talkp'+y.id,15,'speak')}return}
    if(d.x==='splay'){A.halt();const w=SY.indexOf(y)%4;return void(window.BLOOM_TTS&&BLOOM_TTS.play(y.m.map(t=>({t,who:w})),{rate:U.rate}))}
    if(d.x==='smic'){if(MIC.on)return void B.toggleDict('talkl',b);const id=y.id,base=ST.txt[id]||'';ST.rec={id,base};b.textContent='⏹ '+L('Dừng','Stop');
      return A.micStart(b,h=>{ST.rec=null;ST.txt[id]=(base?base+' ':'')+h;sKeep();const t=$('#syTxt');if(t&&cur().id===id){t.value=ST.txt[id];$('#syN').textContent=wc(t.value);b.textContent='🎤 '+L('Kể tiếp','Continue');const e=$('.tkHear');if(e)e.textContent=''}},true)}
    if(d.x==='sai')return void mark(b,y)}};
async function mark(b,y){sFlush();const ai=B.getAi&&B.getAi(),tx=(ST.txt[y.id]||'').trim(),out=$('#syFb');if(ST.busy)return;
  if(wc(tx)<40)return toast(L('Kể ít nhất 40 từ trước đã nhé','Tell at least 40 words first'));if(!ai)return toast(L('AI chỉ chạy trên trang web đã đưa lên mạng','AI only works on the published website'));
  A.micOff();ST.busy=true;b.disabled=true;out.hidden=false;out.textContent=L('Đang nhận xét…','Marking…');
  try{const r=await ai(`You are a friendly English teacher. A ${B.lang()==='vi'?'Vietnamese ':''}learner (B2, aiming for C1) looked at four pictures and told the story aloud. Judge how clearly the story is told, linking and past tenses, vocabulary and grammar.\nWhat the four pictures show:\n${y.m.map((m,i)=>(i+1)+'. '+m).join('\n')}\nThe learner may add other details; do not mark that down.\nLearner's story:\n"""${tx.slice(0,3000)}"""\n${C.format({vi:B.lang()==='vi',speak:true,crit:['Story and detail','Linking and past tenses','Vocabulary','Grammar']})}`,{onText:({text})=>{if(out.isConnected)out.innerHTML=C.html(text)},modelTier:'default'});
    const o=C.parse(r.text);if(o.overall){ST.fb[y.id]=r.text;sKeep();st().p[y.id]=Math.max(st().p[y.id]||0,o.overall.pct||1);B.save();if(LOG)LOG.add({k:'speak',key:'story:'+y.id,src:['Kể theo tranh · '+y.t[0],'Picture story · '+y.t[1]],task:'Tell the story in the four pictures: '+y.t[1],text:tx,fb:r.text});B.awardOnce('talkp'+y.id,20,'speak')}
    if(out.isConnected)out.innerHTML=C.html(r.text)+(LOG?LOG.after('story:'+y.id):'')}
  catch(e){out.textContent=e&&e.userMsg?e.userMsg:L('Chưa nhận xét được lúc này, bạn thử lại sau nhé.','Feedback is not available right now. Please try again later.')}
  ST.busy=false;b.disabled=false}
A.root.addEventListener('input',e=>{if(e.target.id!=='syTxt')return;ST.txt[cur().id]=e.target.value;sKeep();$('#syN').textContent=wc(e.target.value)});
A.root.addEventListener('change',e=>{if(e.target.dataset.qm!==undefined)Q.mic=e.target.checked});

/* ---------- review ---------- */
const active=()=>Object.entries(st().s).filter(([k])=>A.isSaved(k)).map(([en,x])=>Object.assign({en},x));
const dueS=()=>active().filter(x=>(x.due||0)<=day()).sort((a,b)=>a.due-b.due);
const dueD=()=>Object.entries(st().d).filter(([id,x])=>x.due<=day()&&TC.some(t=>t.id===id)).map(([id])=>TC.find(t=>t.id===id));
const RV={l:null,i:0,ph:'ask',res:null,ok:0,all:false,f:'',add:false};
/* My library: every saved sentence can go in one folder, S.talk.s[en].f */
const FD=[['daily','🏡','Hằng ngày','Everyday'],['class','🏫','Lớp học','Classroom'],['office','💼','Công việc','Work'],['email','✉️','Email','Emails'],['meet','👥','Cuộc họp','Meetings'],['travel','✈️','Du lịch','Travel'],['kids','👨‍👩‍👧','Nói với con','With my children'],['fav','💖','Yêu thích','Favourites'],['hard','🧗','Hay nói sai','Hard for me'],['sos','🆘','Khẩn cấp','Emergency']];
const fdOpt=v=>`<option value="">${L('Chưa xếp','No folder')}</option>`+FD.map(f=>`<option value="${f[0]}" ${v===f[0]?'selected':''}>${f[1]} ${L(f[2],f[3])}</option>`).join('');
function libHTML(a){const n=k=>a.filter(x=>x.f===k).length;if(RV.f&&!n(RV.f))RV.f='';return `<div class="card" style="margin-top:22px" id="tkLib"><div class="row" style="justify-content:space-between"><h3 style="margin:0">📚 ${L('Kho câu của tôi','My library')}</h3><button class="soft" data-x="ladd">${RV.add?L('Đóng','Close'):'+ '+L('Thêm câu của tôi','Add my own')}</button></div>
  ${RV.add?`<div class="tkAdd"><input id="lbEn" maxlength="220" placeholder="${L('Câu tiếng Anh','English sentence')}" aria-label="${L('Câu tiếng Anh','English sentence')}"><input id="lbVi" maxlength="220" placeholder="${L('Nghĩa tiếng Việt','Vietnamese meaning')}" aria-label="${L('Nghĩa tiếng Việt','Vietnamese meaning')}"><div class="row"><select id="lbFd" style="width:auto" aria-label="${L('Thư mục','Folder')}">${fdOpt(RV.f)}</select><button data-x="lsave">${L('Lưu câu','Save')}</button></div></div>`:''}
  ${a.length?`<div class="tabs" style="margin-top:12px"><button data-lf="" aria-pressed="${!RV.f}">${L('Tất cả','All')} · ${a.length}</button>${FD.filter(f=>n(f[0])).map(f=>`<button data-lf="${f[0]}" aria-pressed="${RV.f===f[0]}">${f[1]} ${L(f[2],f[3])} · ${n(f[0])}</button>`).join('')}</div>
  ${a.filter(x=>!RV.f||x.f===RV.f).map(x=>`<div class="tkK tkLb"><button class="tkS" data-lsay="${esc(x.en)}" aria-label="${L('Nghe','Listen')}">🔊</button><div><b>${esc(x.en)}</b>${tr(esc(x.vi))}</div><select data-lfd="${esc(x.en)}" aria-label="${L('Thư mục','Folder')}">${fdOpt(x.f)}</select>${star(x.en,x.vi,x.src)}</div>`).join('')}`:`<p class="muted" style="margin:12px 0 0">${L('Lưu những câu bạn thật sự cần: khi đứng lớp, họp, viết email, đi chơi. Bấm ☆ ở bất kỳ câu nào, hoặc tự thêm.','Keep the sentences you really need: in class, in meetings, in emails, on trips. Tap ☆ next to any sentence, or add your own.')}</p>`}</div>`}
const BOX=[1,3,7,14,30,60];
function cardHTML(){const x=RV.l[RV.i];if(!x)return `<h3>✅ ${L('Xong phần ôn câu!','Review finished!')}</h3><p style="font-size:20px"><b>${RV.ok}/${RV.l.length}</b> ${L('câu nhớ được','remembered')}</p><button data-x="rclose">${L('Quay lại','Back')}</button>`;
  const mic=B.hasDict();
  return `<div class="row" style="justify-content:space-between"><span class="badge">${RV.i+1}/${RV.l.length}</span><button class="ghost tkSm" data-x="rclose">${L('Thoát','Quit')}</button></div><p class="muted" style="margin:12px 0 0">${L('Nói câu này bằng tiếng Anh:','Say this in English:')}</p><div class="tkTurn me"><p>${esc(x.vi)}</p>${RV.ph==='ans'?`<p style="margin-top:12px">${RV.res?RV.res.html:`<b>${esc(x.en)}</b>`}</p>`:''}<p class="muted tkHear" aria-live="polite"></p></div>
  ${RV.res?`<p><b style="color:${col(RV.res.score)}">${L('Khớp','Match')} ${RV.res.score}%</b></p>`:''}
  ${RV.ph==='ask'?`<div class="row">${mic?`<button class="mic tkMic" data-x="rmic">🎤 ${L('Nói','Say it')}</button>`:''}<button class="${mic?'ghost':''}" data-x="rshow">${L('Xem đáp án','Show the answer')}</button></div>`:`<div class="row"><button class="soft" data-ts2>🔊 ${L('Nghe','Listen')}</button><button data-x="ryes">${L('Tôi nhớ','I knew it')}</button><button class="ghost" data-x="rno">${L('Chưa nhớ','Not yet')}</button></div>`}`}
function revHTML(){if(RV.l)return `<div class="card tkMain" id="tkMore">${cardHTML()}</div>`;
  const a=active().sort((x,y)=>(y.at||0)-(x.at||0)),d=dueS(),dd=dueD(),later=Object.entries(st().d).filter(([id,x])=>x.due>day()&&TC.some(t=>t.id===id)).length;
  return `<div class="grid2"><div class="card" id="tkMore"><h3>⭐ ${L('Ôn câu đã lưu','Saved sentences')}</h3>${a.length?`<p>${d.length?`<b>${d.length}</b> ${L('câu đến hạn hôm nay','due today')}`:L('Hôm nay không có câu nào đến hạn.','Nothing is due today.')} · ${a.length} ${L('câu đã lưu','saved')}</p><div class="row">${d.length?`<button data-x="rgo">${L('Ôn ngay','Review now')}</button>`:''}<button class="${d.length?'ghost':'soft'}" data-x="rall">${L('Ôn thử 10 câu bất kỳ','Practise any 10')}</button></div>`:`<p>${L('Bạn chưa lưu câu nào. Bấm dấu ☆ cạnh một câu trong hội thoại, cảnh phim, bài hát hoặc phần phản xạ. Câu đó sẽ quay lại đây sau 1, 3, 7, 14 và 30 ngày.','You have not saved anything yet. Tap ☆ next to a sentence in a conversation, scene, song or reaction. It comes back here after 1, 3, 7, 14 and 30 days.')}</p>`}</div>
  <div class="card"><h3>🧠 ${L('Kể lại hội thoại bằng trí nhớ','Conversations from memory')}</h3><p class="muted">${L('Vài ngày sau khi học, bạn đóng lại một vai. Trang chỉ hiện tranh và nghĩa tiếng Việt.','A few days after a conversation you play a role again, with only the picture and the Vietnamese.')}</p>${dd.length?`<div class="tkRec">${dd.map(t=>`<button data-rc="${t.id}"><span class="tkTh" aria-hidden="true">${TALK_ART.svg(t.id,t.w.map(x=>x[0]))}</span><b>${esc(L(...t.t))}</b></button>`).join('')}</div>`:`<p>${later?L('Hôm nay chưa có hội thoại nào đến hạn. ','No conversation is due today. ')+later+L(' hội thoại đang chờ ngày ôn.',' are waiting for their day.'):L('Làm xong câu hỏi hoặc đóng vai một hội thoại, 2 ngày sau nó sẽ xuất hiện ở đây.','Finish the questions or the role-play of a conversation and it appears here two days later.')}</p>`}</div></div>${libHTML(a)}`}
const rDraw=()=>{const e=box();if(e&&RV.l)e.innerHTML=cardHTML()};
function rStart(l){RV.l=l;RV.i=0;RV.ok=0;RV.ph='ask';RV.res=null;A.draw()}
EXT.rev={t:['🔁 Ôn câu, kho câu','🔁 Review, library'],n:()=>dueS().length+dueD().length,html:revHTML,leave(){RV.l=null},
  click(b,d){const x=RV.l&&RV.l[RV.i];
    if(d.lf!==undefined){RV.f=d.lf;return A.draw()}if(d.lsay)return A.say(d.lsay,slotOf(d.lsay));
    if(d.x==='ladd'){RV.add=!RV.add;return A.draw()}
    if(d.x==='lsave'){const e=$('#lbEn').value.replace(/\s+/g,' ').trim(),v=$('#lbVi').value.trim(),f=$('#lbFd').value;if(!e||!v)return toast(L('Điền cả câu tiếng Anh và nghĩa nhé','Fill in both the sentence and its meaning'));if(!A.isSaved(e))A.save(e,v,'own');const o=st().s[e];if(o){o.vi=v;o.f=f}B.save();RV.add=false;return A.draw()}
    if(d.rc)return A.recall(d.rc);
    if(d.ts2!==undefined)return x&&A.say(x.en,slotOf(x.en));
    switch(d.x){
      case 'rgo':RV.all=false;return rStart(dueS().slice(0,20));
      case 'rall':RV.all=true;return rStart(shuffle(active()).slice(0,10));
      case 'rclose':A.micOff();A.halt();RV.l=null;return A.draw();
      case 'rmic':if(MIC.on)return void B.toggleDict('talk',b);return A.micStart(b,h=>{if(!RV.l||RV.l[RV.i]!==x)return;if(!h){const o=$('.tkHear');if(o)o.textContent=L('Máy chưa nghe thấy gì, thử lại nhé.','Nothing was heard, please try again.');return}RV.res=B.lcsMark(x.en,h);RV.ph='ans';rDraw();if(RV.res.score>=85)celebrate(box().querySelector('.tkTurn'))});
      case 'rshow':A.micOff();RV.ph='ans';RV.res=null;rDraw();return A.say(x.en,slotOf(x.en));
      case 'ryes':case 'rno':{const s=st().s[x.en],ok=d.x==='ryes';if(s&&(!RV.all||(s.due||0)<=day()||!ok)){s.box=ok?Math.min(BOX.length-1,(s.box||0)+1):0;s.due=day()+BOX[s.box];B.save()}
        if(ok)RV.ok++;RV.i++;RV.ph='ask';RV.res=null;A.halt();rDraw();A.badge();if(RV.i===RV.l.length){B.awardOnce('talkv',5+Math.min(15,RV.ok),'speak');st().rvd=day();B.save()}}}}};

/* for the shared review page (review.js) */
A.root.addEventListener('change',e=>{const k=e.target.dataset.lfd;if(!k)return;const o=st().s[k];if(o){o.f=e.target.value;B.save();A.draw()}});
window.TALK_REV={due:dueS,dial:dueD,slot:slotOf,grade(en,ok){const s=st().s[en];if(!s)return;s.box=ok?Math.min(BOX.length-1,(s.box||0)+1):0;s.due=day()+BOX[s.box];B.save();A.badge()}};
/* ---------- one item a day for the plan on the home page ---------- */
const doneToday=k=>{const p=B.getS().paid||{},d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return !!p[t+'|'+k]};
const nextOf=(l,seen)=>{const f=l.filter(x=>!seen(x.id));return (f.length?f:l)[f.length?0:day()%l.length]};
window.TALK_TODAY=()=>{const s=st();if(EXT.rev.n()>0)return 'rev';
  const conv=()=>'conv:'+nextOf(TC,id=>s.c[id]!=null).id,med=k=>k+':'+nextOf(ML[k],id=>s.m[id]!=null).id,k=day()%7;
  return [conv,()=>'quick',()=>med('film'),conv,()=>'story:'+nextOf(SY,id=>s.p[id]).id,()=>med('song'),()=>med('acc')][k]()};
window.TALK_INFO=key=>{const [k,id]=String(key||'').split(':');
  if(k==='rev')return {t:L('Giao tiếp: ôn câu và hội thoại đến hạn','Real life: sentences and conversations due'),d:L('Nói lại từ trí nhớ, chỉ nhìn nghĩa tiếng Việt.','Say them from memory, seeing only the meaning.')};
  if(k==='quick')return {t:L('Giao tiếp: phản xạ 5 giây, một lượt '+N+' câu','Real life: five-second reactions, one round of '+N),d:L('Nghe và trả lời ngay, không dịch trong đầu.','Listen and answer at once, without translating.')};
  if(k==='story'){const y=SY.find(x=>x.id===id);return {t:L('Giao tiếp: kể theo tranh, ','Real life: picture story, ')+(y?L(...y.t):''),d:L('Nhìn 4 tranh và kể lại trong 1–2 phút.','Tell the story in four pictures in a minute or two.')}}
  if(k==='conv'){const t=TC.find(x=>x.id===id);return {t:L('Giao tiếp: ','Real life: ')+(t?L(...t.t):''),d:L('Nghe, trả lời 3 câu hỏi rồi đóng một vai.','Listen, answer 3 questions, then play a role.')}}
  const m=(ML[k]||[]).find(x=>x.id===id);return {t:L(...({film:['Cảnh phim: ','Film scene: '],song:['Bài hát: ','Song: '],acc:['Nghe nhiều giọng: ','Accents: ']}[k]||['','']))+(m?m.t:''),d:L('Xem, trả lời câu hỏi và nói theo 3 câu.','Watch, answer the questions and say 3 sentences.')}};
window.TALK_DONE=(key,t)=>{const [k,id]=String(key||'').split(':'),p=B.getS().paid||{},has=x=>!!p[t+'|'+x];
  if(k==='rev')return EXT.rev.n()===0;if(k==='quick')return has('talkq');if(k==='story')return has('talkp'+id);if(k==='conv')return has('talkc'+id)||has('talkr'+id);return has('talkm'+id)};

const css=document.createElement('style');
css.textContent=`.tkAdd{display:grid;gap:8px;background:var(--bg);border-radius:18px;padding:14px;margin-top:12px}.tkLb select{width:auto;max-width:150px;font-size:14.5px;padding:6px 8px;border-radius:10px}.tkLb{align-items:center}.tkLb>div{flex:1}@media(max-width:600px){.tkLb{flex-wrap:wrap}.tkLb>div{flex-basis:calc(100% - 60px)}.tkLb select{margin-left:50px}}
.tkBig{display:grid;justify-items:center;gap:6px;text-align:center;padding:34px 12px;margin:14px 0;border-radius:20px;background:var(--bg);font-size:20px}.tkBig>span{font-size:54px}.tkBig b{font-family:"Baloo 2",sans-serif;font-size:92px;line-height:1;color:var(--rose)}.tkBig p{margin:0}.tkBig.go{background:var(--rose2)}
.tkStory{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:12px 0}.tkStory figure{margin:0}.tkStory figure>div{border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px var(--line)}.tkStory figcaption{padding:6px 4px 0;font-size:15.5px;color:var(--soft)}.tkStory figcaption b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--rose);color:var(--on);font-size:14px}
.tkHint{background:var(--lav);border-radius:99px;padding:6px 14px;font-size:15.5px}.tkVo .tkHint b{color:var(--ink)}.tkModel{background:var(--bg);border-radius:18px;padding:4px 18px 10px;margin-top:16px}.tkList summary{cursor:pointer;font-weight:700;padding:12px 0 6px}
.tkRec{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.tkRec button{height:auto;padding:0 0 10px;border-radius:16px;overflow:hidden;background:var(--card);color:var(--ink);border:2px solid var(--line);text-align:left;font-size:15.5px;line-height:1.25}.tkRec b{display:block;padding:8px 10px 0}
@media(max-width:560px){.tkStory{gap:10px}.tkStory figcaption{font-size:14px}}`;
document.head.appendChild(css);
A.draw();if(B.renderHome)try{B.renderHome()}catch(e){}
})();
