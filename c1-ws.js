/* Bloom English: "Viết, Nói C1" tab inside the Lên C1 view.
   C1 writing tasks (essay, formal letter, report, proposal, review) and long speaking turns from window.C1_TASKS.
   Marking: AI through B.getAi() (/api/grade) when the site reports it is configured, otherwise a self-check.
   Saved in S.c1.ws[id] = {text, self:{i:true}, ai:{text,score}|null, sc (best score), d (last day)}.
   c1-plus.js calls window.C1_EXT.ws.render(box, ctx), .dict(text, final), .dictState(on, target) and .leave(). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate,shake}=B;
const TS=window.C1_TASKS||[];
const wc=t=>(String(t).trim().match(/\S+/g)||[]).length;
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const band=p=>p>=78?'C1':p>=60?'B2+':p>=40?'B2':L('Dưới B2','Below B2');
const bandCol=p=>p>=78?'var(--ok)':p>=60?'var(--lav2)':p>=40?'var(--rose)':'var(--bad)';
const TYPE={essay:['Bài luận','Essay'],letter:['Thư trang trọng','Formal letter'],report:['Báo cáo','Report'],proposal:['Đề xuất','Proposal'],review:['Bài review','Review'],long:['Nói dài','Long turn']};
const TYPE_RUB={essay:['Quan điểm rõ ràng, nhất quán; có so sánh hai ý trước khi kết luận','A clear, consistent position that weighs the two points before concluding'],
  letter:['Giọng trang trọng, mở và kết thư đúng chuẩn, lịch sự kể cả khi phàn nàn','Formal register, correct opening and closing, polite even when complaining'],
  report:['Có tiêu đề và tiêu đề nhỏ, giọng khách quan, đề xuất cụ thể','Title and headings, an objective tone, specific recommendations'],
  proposal:['Có tiêu đề nhỏ, lập luận thuyết phục, lợi ích cụ thể','Headings, a persuasive case and specific benefits'],
  review:['Mở đầu thu hút, nhận xét cân bằng, lời khuyên rõ cho người đọc','An engaging opening, balanced judgement and a clear recommendation']};
const WR=[['Trả lời đúng và đủ mọi yêu cầu của đề','Answers every part of the task'],['Bố cục rõ: mở bài, các đoạn thân, kết bài; mỗi đoạn một ý chính','Clear structure: introduction, body paragraphs, conclusion; one main idea per paragraph'],['Từ nối đa dạng và tự nhiên','A range of natural linking words'],['Ít nhất 5 từ hoặc cụm C1 dùng đúng ngữ cảnh','At least 5 C1 words or phrases used correctly'],['Câu phức đa dạng, lỗi ngữ pháp và chính tả hiếm','Varied complex sentences; mistakes are rare']];
const SR=[['Nói liên tục đủ thời gian, ít ngập ngừng dài','Speaks for the full time without long pauses'],['Nói đủ các ý gợi ý, có ví dụ cụ thể','Covers every point with specific examples'],['Ý được nối mạch lạc (first of all, what struck me most…)','Ideas are clearly linked (first of all, what struck me most…)'],['Dùng tự nhiên vài từ hoặc cụm C1','Uses some C1 words or phrases naturally'],['Câu đa dạng, ít lỗi ngữ pháp cơ bản','Varied sentences with few basic grammar mistakes'],['Phát âm rõ, người nghe không phải cố gắng','Pronunciation is clear and easy to follow']];
const rub=t=>t.kind==='speak'?SR:WR.concat([TYPE_RUB[t.type]||TYPE_RUB.essay]);
const minWords=t=>t.kind==='write'?120:60;
const W={kind:'write',id:{write:null,speak:null},vi:false,tm:{ph:'idle',end:0,iv:0},ai:null};
try{const v=JSON.parse(localStorage.getItem('bloom-c1ws-ui')||'{}');if(v.kind)W.kind=v.kind;if(v.id)Object.assign(W.id,v.id)}catch(e){}
const saveW=()=>{try{localStorage.setItem('bloom-c1ws-ui',JSON.stringify({kind:W.kind,id:W.id}))}catch(e){}};
const task=id=>TS.find(x=>x.id===id);
function store(id){const S=B.getS();if(!S.c1||typeof S.c1!=='object')S.c1={done:{},ans:{}};if(!S.c1.ws||typeof S.c1.ws!=='object')S.c1.ws={};const o=S.c1.ws[id]=S.c1.ws[id]||{};if(typeof o.text!=='string')o.text='';if(!o.self||typeof o.self!=='object'||Array.isArray(o.self))o.self={};return o}
const peek=id=>{const S=B.getS();return S.c1&&S.c1.ws&&S.c1.ws[id]||null};
let box=null,CTX=null;
const q=s=>box&&box.querySelector(s);

function listHTML(){const list=TS.filter(x=>x.kind===W.kind&&!x.wk);const done=list.filter(x=>{const o=peek(x.id);return o&&typeof o.sc==='number'}).length;
  return `<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Đề viết và nói C1','C1 writing and speaking tasks')}</h3><span class="badge">${done}/${list.length} ${L('đề đã chấm','marked')}</span></div>
  <div class="tabs" style="margin-top:10px">${[['write','Viết','Writing'],['speak','Nói','Speaking']].map(([k,v,e])=>`<button data-wskind="${k}" aria-pressed="${W.kind===k}">${L(v,e)} (${TS.filter(x=>x.kind===k&&!x.wk).length})</button>`).join('')}</div>
  <p class="muted" style="margin-top:6px">${W.kind==='write'?L('Đề theo dạng bài thi C1: bài luận, thư trang trọng, báo cáo, đề xuất và review, mỗi bài 220 đến 260 từ. Có dàn ý gợi ý và cụm từ hay. Viết xong, bấm chấm bằng AI hoặc tự chấm theo 6 tiêu chí.','C1 exam-style tasks: essays, formal letters, reports, a proposal and a review, 220 to 260 words each, with an outline and useful phrases. When you finish, mark it with AI or check it against 6 criteria.'):L('Mỗi đề có 1 phút chuẩn bị và 2 đến 2,5 phút nói, các ý cần nói và câu hỏi thảo luận thêm. Bật micro để máy ghi lại lời bạn nói, rồi chấm bằng AI hoặc tự chấm.','Each task has 1 minute to prepare and 2 to 2.5 minutes to speak, points to cover and follow-up questions. Turn on the mic to transcribe what you say, then mark it with AI or check it yourself.')}</p>
  <div class="rgrid">${list.map(x=>{const o=peek(x.id),sc=o&&typeof o.sc==='number'?o.sc:null,draft=o&&o.text&&sc==null;return `<button data-wsopen="${x.id}" class="${W.id[W.kind]===x.id?'cur':''}"><span class="rtop"><span>${L(...TYPE[x.type])}</span><span>${x.kind==='write'?x.words.join('–')+L(' từ',' words'):Math.round(x.talk/60*10)/10+L(' phút',' min')}</span></span><b>${esc(L(...x.t))}</b>${sc!=null?`<span class="rdone">✓ ${band(sc)} · ${sc}%</span>`:draft?`<small>${L('Đang viết dở','Draft saved')}</small>`:''}</button>`}).join('')}</div></div>`}

function timerText(){const t=W.tm;if(t.ph==='idle')return '';const left=Math.max(0,Math.ceil((t.end-Date.now())/1000));return (t.ph==='prep'?L('Chuẩn bị: ','Preparing: '):L('Đang nói: ','Speaking: '))+Math.floor(left/60)+':'+pad(left%60)}
function stopTimer(){clearInterval(W.tm.iv);W.tm={ph:'idle',end:0,iv:0}}
function startTimer(ph,sec){stopTimer();W.tm={ph,end:Date.now()+sec*1000,iv:setInterval(()=>{const el=q('#wsTimer');if(!el){stopTimer();return}const left=W.tm.end-Date.now();el.textContent=timerText();
  if(left<=0){const was=W.tm.ph;stopTimer();el.textContent='';if(B.chime)try{B.chime()}catch(e){}
    if(was==='prep')toast(L('Hết giờ chuẩn bị. Bấm “Bắt đầu nói”.','Preparation time is over. Press “Start speaking”.'));
    else{if(B.dictTarget&&B.dictTarget()==='c1')B.toggleDict('c1',q('#wsMic'));toast(L('Hết giờ. Đọc lại bản ghi rồi chấm bài.','Time is up. Check the transcript, then mark it.'))}
    drawTimerBtns()}},250)};const el=q('#wsTimer');if(el)el.textContent=timerText();drawTimerBtns()}
function drawTimerBtns(){const p=q('#wsPrep'),s=q('#wsTalk');if(p)p.textContent=W.tm.ph==='prep'?L('Dừng đếm giờ','Stop timer'):L('Chuẩn bị 1 phút','Prepare (1 min)');if(s){const t=task(W.id.speak);s.textContent=W.tm.ph==='talk'?L('Dừng','Stop'):L('Bắt đầu nói','Start speaking')+(t?' ('+(t.talk/60)+L(' phút',' min')+')':'')}}

function taskHTML(t){const o=store(t.id),n=wc(o.text);
  const head=`<div class="row" style="justify-content:space-between;gap:8px"><span class="badge">${L(...TYPE[t.type])}</span><span class="muted">${t.kind==='write'?L('Nên viết ','Aim for ')+t.words.join('–')+L(' từ',' words'):L('Chuẩn bị ','Prepare ')+t.prep/60+L(' phút · nói ',' min · speak ')+t.talk/60+L(' phút',' min')}</span></div><h3 style="margin-top:10px">${esc(L(...t.t))}</h3>`;
  const prompt=`<div class="prompt" style="min-height:0"><b>${L('Đề bài','Task')}:</b> ${esc(t.task).replace(/\n/g,'<br>')}${t.points?`<ul style="margin:8px 0 0;padding-left:22px">${t.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}</div>
    <p class="muted" style="margin-top:8px">${W.vi?'🇻🇳 '+esc(t.tv):''}<button class="ghost" data-wsvi="1" style="height:auto;padding:2px 10px;font-size:14px;margin-left:${W.vi?'8px':'0'}">${W.vi?L('Ẩn tóm tắt tiếng Việt','Hide Vietnamese summary'):L('Xem tóm tắt tiếng Việt','Show Vietnamese summary')}</button></p>`;
  const plan=t.plan?`<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">${L('Dàn ý gợi ý','Suggested outline')}</summary><ol style="margin:8px 0 0;padding-left:22px">${t.plan.map(p=>`<li>${esc(L(...p))}</li>`).join('')}</ol></details>`:'';
  const follow=t.follow?`<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">${L('Câu hỏi thảo luận thêm (nói tiếp sau phần chính)','Follow-up questions (after the long turn)')}</summary><ol style="margin:8px 0 0;padding-left:22px">${t.follow.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></details>`:'';
  const phr=`<div style="margin-top:12px"><b>${L('Cụm từ nên dùng','Useful phrases')}</b> <span class="muted" style="font-size:14px">${L('(chạm để chèn vào bài)','(tap to insert)')}</span><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${t.phr.map((p,i)=>`<button class="ghost" data-wsphr="${i}" style="height:auto;padding:4px 12px;font-size:15px;font-weight:600">${esc(p)}</button>`).join('')}</div></div>`;
  const timer=t.kind==='speak'?`<div class="c1play" style="margin-top:12px"><div class="row" style="gap:8px"><button class="soft" id="wsPrep"></button><button id="wsTalk"></button><b id="wsTimer" aria-live="polite">${timerText()}</b></div><p class="muted" style="margin:8px 0 0;font-size:15px">${L('“Bắt đầu nói” cũng bật micro nếu trình duyệt cho phép.','“Start speaking” also turns on the mic if your browser allows it.')}</p></div>`:'';
  const left=`<div class="card">${head}${prompt}${timer}${plan}${follow}${phr}</div>`;
  const mic=t.kind==='speak'&&B.hasDict();
  const right=`<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="font-size:21px;margin:0">${t.kind==='write'?L('Bài viết của bạn','Your answer'):L('Bản ghi lời nói','Your transcript')}</h3>${mic?`<button class="mic" id="wsMic">${L('Bật micro','Start mic')}</button>`:''}</div>
    <textarea id="wsTxt" rows="${t.kind==='write'?14:8}" style="margin-top:10px" placeholder="${t.kind==='write'?L('Viết bài của bạn ở đây. Bài được lưu tự động.','Write your answer here. It is saved automatically.'):L('Bấm micro và nói, hoặc gõ lại những gì bạn đã nói…','Press the mic and speak, or type what you said…')}">${esc(o.text)}</textarea>
    <p class="muted" id="wsWc" style="margin:6px 0 0">${wcText(t,n)}</p>
    ${t.kind==='speak'&&!mic?`<p class="muted" style="margin:6px 0 0;font-size:15px">${L('Trình duyệt này chưa cho dùng micro. Bạn vẫn nói theo đồng hồ rồi gõ tóm tắt lại để chấm.','This browser does not offer the mic. Speak with the timer, then type what you said to mark it.')}</p>`:''}
    <div id="wsAi" style="margin-top:12px"></div>
    <h3 style="font-size:20px;margin-top:16px">${L('Tự chấm theo tiêu chí C1','Self-check against C1 criteria')}</h3><p class="muted" style="margin-top:-4px">${L('Tích những điều bài của bạn đã làm được, rồi bấm Lưu điểm tự chấm.','Tick what your answer does, then press Save self-check.')}</p>
    <div class="check">${rub(t).map((r,i)=>`<label><input type="checkbox" data-wsself="${i}" ${o.self[i]?'checked':''}> <span>${L(...r)}</span></label>`).join('')}</div>
    <div class="row" style="margin-top:10px;gap:8px"><button class="soft" id="wsSelf">${L('Lưu điểm tự chấm','Save self-check')}</button><button class="ghost" id="wsClear">${L('Viết lại từ đầu','Start again')}</button><button class="ghost" id="wsNext">${L('Đề tiếp theo','Next task')}</button></div>
    <p id="wsRes" style="margin:10px 0 0">${resText(o)}</p></div>`;
  return `<div class="grid2" style="margin-top:22px" id="wsTask">${left}${right}</div>`}
function wcText(t,n){if(t.kind==='write'){const [a,b]=t.words;return n+' '+L('từ','words')+' · '+(n<a?L('còn thiếu khoảng '+(a-n)+' từ','about '+(a-n)+' more to go'):n>b+40?L('hơi dài, nên gọn lại','a little long, try to tighten it'):L('độ dài vừa đủ','good length'))}
  return n+' '+L('từ','words')+' · '+L('2 phút nói thường khoảng 220 đến 300 từ','2 minutes of speech is usually about 220 to 300 words')}
function resText(o){if(typeof o.sc!=='number')return '';const how=o.ai&&typeof o.ai.score==='number'?L('AI ước lượng','AI estimate'):L('Tự chấm','Self-check');return `<b style="color:${bandCol(o.sc)}">${L('Điểm tốt nhất','Best result')}: ${band(o.sc)} · ${o.sc}%</b> <span class="muted">(${how}${o.d?', '+o.d.split('-').reverse().slice(0,2).join('/'):''})</span>`}

async function drawAi(){const t=task(W.id[W.kind]);const el=q('#wsAi');if(!t||!el)return;const o=store(t.id);const ok=await (CTX&&CTX.aiStatus?CTX.aiStatus():Promise.resolve(false));const el2=q('#wsAi');if(!el2||task(W.id[W.kind])!==t)return;
  if(o.ai&&o.ai.text){el2.innerHTML=`<div class="fb">${esc(o.ai.text)}</div>${typeof o.ai.score==='number'?`<p style="margin:8px 0 0"><b>${L('AI ước lượng','AI estimate')}: ${band(o.ai.score)} · ${o.ai.score}%</b></p>`:''}${ok?`<button class="ghost" id="wsAiBtn" style="margin-top:8px">${L('Chấm lại bằng AI','Mark again with AI')}</button>`:''}`;return}
  el2.innerHTML=ok?`<button class="soft" id="wsAiBtn">${L('Chấm bằng AI','Mark with AI')}</button> <span class="muted">${L('Cần ít nhất ','Needs at least ')+minWords(t)+L(' từ.',' words.')}</span>`:`<p class="muted" style="margin:0">${L('Chấm bằng AI chưa bật trên trang này, nên bạn dùng phần tự chấm bên dưới. Khi AI được bật, nút chấm sẽ hiện ở đây.','AI marking is not switched on for this site yet, so use the self-check below. When AI is on, the button appears here.')}</p>`}
function promptFor(t,text){const vi=B.lang()==='vi',typ=TYPE[t.type][1].toLowerCase();
  const crit=t.kind==='write'?`Use the Cambridge C1 Advanced writing criteria: Content (are all parts of the task covered?), Communicative Achievement (register and format right for a ${typ}, holding the reader's attention), Organisation (paragraphing, linking, logical flow) and Language (range and accuracy of vocabulary and grammar).`
    :'Judge it as a C1 long turn: fluency and how fully the points are developed (as far as the transcript shows), organisation and linking, range and accuracy of vocabulary and grammar. The transcript comes from speech recognition, so ignore punctuation and small transcription errors.';
  return `You are an experienced Cambridge C1 Advanced examiner. Assess this ${t.kind==='write'?typ:'spoken long turn'} by a ${vi?'Vietnamese ':''}learner aiming for C1. ${crit}
Task: ${t.task}${t.points?'\nPoints to cover: '+t.points.join('; '):''}${t.words?'\nRequired length: '+t.words.join('-')+' words.':''}
Learner's answer (${wc(text)} words):
"""${text.slice(0,6000)}"""
Reply in ${vi?'Vietnamese, keeping every English example in English':'English'}, plain text, no markdown, at most 220 words: one line with the estimated CEFR level and the main reason; two strengths; the three most important fixes, each with a corrected version of the learner's own sentence; one C1 phrase they could have used.
The very last line must be exactly in this form, in English: LEVEL=<B1|B2|B2+|C1|C2> SCORE=<0-100>, where SCORE follows this scale: below B2 0-39, B2 40-59, B2+ 60-77, C1 78-92, C2 93-100.`}
async function runAi(btn){const t=task(W.id[W.kind]);if(!t)return;const o=store(t.id);const ai=B.getAi&&B.getAi();if(!ai)return;if(wc(o.text)<minWords(t))return toast(L('Cần ít nhất '+minWords(t)+' từ trước khi chấm','Write at least '+minWords(t)+' words first'));
  btn.disabled=true;const el=q('#wsAi');el.innerHTML=`<div class="fb" id="wsAiOut">${L('Đang chấm…','Marking…')}</div>`;
  try{const r=await ai(promptFor(t,o.text),{onText:({text})=>{const x=q('#wsAiOut');if(x)x.textContent=text.replace(/LEVEL=.*$/s,'')},modelTier:'default'});
    const m=r.text.match(/LEVEL\s*=\s*(B1|B2\+?|C1|C2)\s*SCORE\s*=\s*(\d{1,3})/i);const LV={B1:25,B2:50,'B2+':68,C1:85,C2:96};
    const score=m?Math.max(0,Math.min(100,+m[2]||LV[m[1].toUpperCase()]||0)):null;
    o.ai={text:r.text.replace(/\n?\s*LEVEL\s*=.*$/is,'').trim(),score};if(score!=null)record(t,o,score);B.save()}
  catch(er){const msg=er&&er.userMsg?er.userMsg:L('Chưa chấm được lúc này. Bạn có thể dùng phần tự chấm.','Marking is not available right now. You can use the self-check.');const el2=q('#wsAi');if(el2)el2.innerHTML=`<p class="muted">${esc(msg)}</p><button class="soft" id="wsAiBtn">${L('Thử lại','Try again')}</button>`;return}
  drawAi();const r=q('#wsRes');if(r)r.innerHTML=resText(o)}
function record(t,o,score){const first=typeof o.sc!=='number';if(t.wk&&window.C1_EXT&&C1_EXT.path)setTimeout(()=>{try{C1_EXT.path.sync()}catch(e){}},2600);o.sc=Math.max(typeof o.sc==='number'?o.sc:0,score);o.d=today();
  B.awardOnce('c1ws'+t.id,15,t.kind==='write'?'write':'speak');const r=q('#wsRes');if(r){r.innerHTML=resText(o);if(score>=78)celebrate(r);else if(first&&score<40)shake(r)}}

function render(b,ctx){box=b;CTX=ctx;const list=TS.filter(x=>x.kind===W.kind&&!x.wk);if(!task(W.id[W.kind])||task(W.id[W.kind]).kind!==W.kind)W.id[W.kind]=list[0]&&list[0].id;const t=task(W.id[W.kind]);
  b.innerHTML=`<div id="c1Ws">${t&&t.wk&&window.C1_EXT&&C1_EXT.path?C1_EXT.path.head(t.id):listHTML()}${t?taskHTML(t):''}</div>`;if(t){drawAi();if(t.kind==='speak')drawTimerBtns()}}
const rerender=()=>{if(box&&box.isConnected)render(box,CTX)};
function leave(){stopTimer();try{if(B.dictTarget&&B.dictTarget()==='c1')B.toggleDict('c1',null)}catch(e){}}
function insertPhrase(p){const ta=q('#wsTxt');if(!ta)return;const s=ta.selectionStart==null?ta.value.length:ta.selectionStart,e=ta.selectionEnd==null?s:ta.selectionEnd;const before=ta.value.slice(0,s),after=ta.value.slice(e);const ins=(before&&!/\s$/.test(before)?' ':'')+p.replace(/\.\.\./g,'…')+' ';ta.value=before+ins+after;const pos=(before+ins).length;ta.focus();try{ta.setSelectionRange(pos,pos)}catch(er){}ta.dispatchEvent(new Event('input',{bubbles:true}))}

document.addEventListener('click',e=>{if(!box||!box.contains(e.target))return;const b=e.target.closest('button');if(!b||!b.closest('#c1Ws'))return;
  if(b.dataset.wskind){leave();W.kind=b.dataset.wskind;saveW();return rerender()}
  if(b.dataset.wsopen){leave();W.id[W.kind]=b.dataset.wsopen;saveW();rerender();const x=q('#wsTask');if(x)x.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(b.dataset.wsvi){W.vi=!W.vi;return rerender()}
  const t=task(W.id[W.kind]);if(!t)return;const o=store(t.id);
  if(b.dataset.wsphr!==undefined)return insertPhrase(t.phr[+b.dataset.wsphr]);
  if(b.id==='wsAiBtn')return runAi(b);
  if(b.id==='wsMic'){B.toggleDict('c1',b);return}
  if(b.id==='wsPrep'){if(W.tm.ph==='prep'){stopTimer();drawTimerBtns();const el=q('#wsTimer');if(el)el.textContent='';return}startTimer('prep',t.prep||60);return}
  if(b.id==='wsTalk'){if(W.tm.ph==='talk'){stopTimer();drawTimerBtns();const el=q('#wsTimer');if(el)el.textContent='';if(B.dictTarget&&B.dictTarget()==='c1')B.toggleDict('c1',q('#wsMic'));return}startTimer('talk',t.talk||120);const m=q('#wsMic');if(m&&!(B.dictTarget&&B.dictTarget()==='c1'))B.toggleDict('c1',m);return}
  if(b.id==='wsSelf'){if(wc(o.text)<Math.round(minWords(t)/2))return toast(L('Hãy viết hoặc nói thêm trước khi chấm','Write or say a bit more first'));const n=rub(t).filter((_,i)=>o.self[i]).length;record(t,o,Math.round(n/rub(t).length*100));B.save();return}
  if(b.id==='wsClear'){if(o.text&&!b.dataset.sure){b.dataset.sure='1';b.textContent=L('Bấm lần nữa để xoá bài','Press again to clear');return}leave();o.text='';o.self={};o.ai=null;B.save();return rerender()}
  if(b.id==='wsNext'){leave();if(t.wk&&window.C1_EXT&&C1_EXT.path){C1_EXT.path.next(t.id);return}const list=TS.filter(x=>x.kind===W.kind&&!x.wk),i=list.findIndex(x=>x.id===t.id);const nx=list.slice(i+1).concat(list.slice(0,i)).find(x=>{const p=peek(x.id);return !(p&&typeof p.sc==='number')})||list[(i+1)%list.length];W.id[W.kind]=nx.id;saveW();rerender();const x=q('#wsTask');if(x)x.scrollIntoView({behavior:'smooth',block:'start'});return}
});
document.addEventListener('input',e=>{if(!box||e.target.id!=='wsTxt'||!box.contains(e.target))return;const t=task(W.id[W.kind]);if(!t)return;const o=store(t.id);o.text=e.target.value;const w=q('#wsWc');if(w)w.textContent=wcText(t,wc(o.text));B.save()});
document.addEventListener('change',e=>{if(!box||!box.contains(e.target)||e.target.dataset.wsself===undefined)return;const t=task(W.id[W.kind]);if(!t)return;const o=store(t.id);if(e.target.checked)o.self[e.target.dataset.wsself]=true;else delete o.self[e.target.dataset.wsself];B.save()});

let micBase='';
function dict(text,final){const t=task(W.id[W.kind]);if(!t||t.kind!=='speak')return;const o=store(t.id);const v=(micBase?micBase+' ':'')+text;if(final)micBase=v;o.text=v;const ta=q('#wsTxt');if(ta)ta.value=v;const w=q('#wsWc');if(w)w.textContent=wcText(t,wc(v))}
function dictState(on,target){const b=q('#wsMic');if(on&&target==='c1'){const t=task(W.id[W.kind]);micBase=t?store(t.id).text:''}if(b){b.textContent=on&&target==='c1'?L('Dừng','Stop'):L('Bật micro','Start mic');b.classList.toggle('on',on&&target==='c1')}if(!on)B.save()}
addEventListener('hashchange',()=>{if(location.hash!=='#c1')leave()});

window.C1_EXT=window.C1_EXT||{};
function pick(kind,id){if(kind!=='write'&&kind!=='speak')return;W.kind=kind;if(task(id)&&task(id).kind===kind)W.id[kind]=id;saveW()}
window.C1_EXT.ws={render,dict,dictState,leave,pick};
})();
