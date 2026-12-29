/* Young Learners: independent, on-device practice. All prompts and pictures are original. */
(function(){
'use strict';
const root=document.getElementById('youngRoot'), D=window.BLOOM_YLE_DATA, B=window.BLOOM, ART=window.BLOOM_YLE_ART;
const SETS=window.BLOOM_YLE_SETS||(D&&Object.fromEntries(Object.entries(D).map(([k,v])=>[k,[{...v,id:1,title:'First adventure',titleVi:'Chuyến phiêu lưu đầu tiên'}]])));
if(!root||!D||!B)return;
const L=B.L, E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='bloom-young-learners-v1', papers=['listen','read','speak'];
const titles={listen:['🎧','Listening','Nghe'],read:['📖','Reading & Writing','Đọc & Viết'],speak:['🎤','Speaking','Nói']};
const col={red:'#dd4c54',blue:'#4394ef',green:'#3cb575',yellow:'#f6c941',pink:'#f18fbb',purple:'#9a71d7',orange:'#f2a253',brown:'#a9754c',black:'#383838'};
let store={level:'movers',history:[],mistakes:{},vocab:{},sets:{},audio:{accent:'en-GB',speed:'natural',voices:[]}},level='movers',setNo=1,tab='home',run=null,vi=0,flipped=false,token=0,playing=false,writeNotice='';
try{const old=JSON.parse(localStorage.getItem(key));if(old&&typeof old==='object')store={...store,...old}}catch(e){}
if(!Array.isArray(store.history))store.history=[];
if(!store.mistakes||typeof store.mistakes!=='object')store.mistakes={};
if(!store.vocab||typeof store.vocab!=='object')store.vocab={};
if(D[store.level])level=store.level;
if(!store.sets||typeof store.sets!=='object')store.sets={};
if(!store.audio||typeof store.audio!=='object')store.audio={accent:'en-GB',speed:'natural',voices:[]};
if(!Array.isArray(store.audio.voices))store.audio.voices=[];
const validSet=(l,n)=>Number.isInteger(+n)&&+n>=1&&+n<=SETS[l].length?+n:1;
setNo=validSet(level,store.sets[level]);
const setOf=x=>+x.set||1, scoped=x=>x.level===level&&setOf(x)===setNo, pad=n=>String(n).padStart(2,'0');
const setLabel=()=>L('Bộ đề ','Set ')+pad(setNo);
function save(){try{localStorage.setItem(key,JSON.stringify(store))}catch(e){writeNotice=L('Không lưu được tiến độ trên thiết bị này.','Progress could not be saved on this device.')}}
const data=()=>SETS[level][setNo-1], paperName=p=>titles[p][0]+' '+titles[p][1], current=()=>data()[run.paper][run.part];
const active=()=>/^#young(?:-(movers|flyers))?$/.test(location.hash);
const total=p=>data()[p].reduce((n,x)=>n+x.questions.length,0);
const id=(p,i)=>p+'-'+i;
const answerKey=(p,i,j)=>p+'-'+i+'-'+j;
function norm(x){return String(x??'').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.!?]$/,'')}
function correct(q,a) {
  if(q.kind==='colour'||q.kind==='write'){
    if(!a||typeof a!=='object'||a.target!==q.target)return false;
    return norm(a.value)===norm(q.answer);
  }
  if(q.kind==='open')return null;
  const n=norm(a),choices=[q.answer,...(q.accept||[])].map(norm);
  if(!n)return false;
  const drop=x=>x.replace(/^(a |an |the )/,'');
  return choices.includes(n)||choices.some(x=>drop(x)===drop(n));
}
function feedbackAnswer(q,p){
 if(q.kind==='colour'||q.kind==='write')return q.target+' — '+q.answer;
 if(q.kind==='person')return 'Person '+q.answer;
 if(q.kind==='match'){const card=p.images[q.answer.charCodeAt(0)-65];return q.answer+(card?' · '+card.label:'')}
 if(q.kind==='pictures'){const item=q.options.find(o=>o.value===q.answer);return q.answer+(item?' · '+item.label:'')}
 if(p.kind==='dialogue')return q.answer+' · '+p.choices[q.answer.charCodeAt(0)-65];
 return q.answer;
}
function valueText(q,a,p){
 if(!a)return L('Chưa trả lời','Not answered');
 if(typeof a==='object')return [a.target,a.value].filter(Boolean).join(' — ')||L('Chưa trả lời','Not answered');
 if(q.kind==='pictures'){const x=q.options.find(o=>o.value===a);return a+(x?' · '+x.label:'')}
 if(p.kind==='dialogue')return a+' · '+p.choices[a.charCodeAt(0)-65];
 return a;
}
function touched(q,a){return q.kind==='colour'||q.kind==='write'?!!(a&&a.target&&a.value):!!String(a??'').trim()}
function answered(){if(!run)return 0;return run.parts.reduce((n,i)=>n+data()[run.paper][i].questions.filter((q,j)=>touched(q,run.answers[answerKey(run.paper,i,j)])).length,0)}
function expected(){return run.parts.reduce((n,i)=>n+data()[run.paper][i].questions.length,0)}
function stop(){token++;playing=false;try{window.BLOOM_TTS?.stop()}catch(e){}}
function clock(){if(!run?.deadline||run.done)return '';const sec=Math.max(0,Math.ceil((run.deadline-Date.now())/1000));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function updateClock(){if(!run||!run.deadline||run.done)return;const el=root.querySelector('[data-clock]');if(el)el.textContent=clock();if(Date.now()>=run.deadline){finish(true)}}
setInterval(updateClock,500);
function setLevel(l){if(!D[l])return;if(run&&!run.done&&!confirm(L('Đổi cấp độ sẽ bỏ bài đang làm. Bạn có muốn tiếp tục?','Changing level discards this unfinished attempt. Continue?')))return;stop();run=null;level=store.level=l;setNo=validSet(l,store.sets[l]);tab='home';vi=0;flipped=false;save();render()}
function setSet(n){n=validSet(level,n);if(n===setNo)return;if(run&&!run.done&&!confirm(L('Đổi bộ đề sẽ bỏ bài đang làm. Tiếp tục?','Changing the set discards the unfinished paper. Continue?'))){render();return}stop();run=null;setNo=n;store.sets[level]=n;tab='home';vi=0;flipped=false;save();render(true)}
function start(p,i,mode){
 if(!papers.includes(p)||!data()[p][i])return;
 if(run&&!run.done&&!confirm(L('Bỏ bài đang làm để bắt đầu bài mới?','Discard this attempt and start a new one?')))return;
 stop();tab='run';run={paper:p,mode,parts:mode==='mock'?data()[p].map((_,j)=>j):[i],part:i,answers:{},marks:{},plays:{},chosen:0,done:false,deadline:mode==='mock'?Date.now()+data().times[p]*60000:null,uid:Date.now()+'-'+Math.random().toString(36).slice(2,8)};
 render(true);
}
function navigate(i){if(!run||!run.parts.includes(i))return;stop();run.part=i;run.chosen=0;render(true)}
const assessmentKey=()=>level+'-'+run.uid;
function compute(){
 const rows=[],stats={correct:0,wrong:0,pending:0,assessed:0,total:0};
 for(const i of run.parts){const p=data()[run.paper][i];p.questions.forEach((q,j)=>{
   const k=answerKey(run.paper,i,j),a=run.answers[k];let ok=correct(q,a);
   if(q.kind==='open')ok=run.marks[k]==='yes'?true:run.marks[k]==='no'?false:null;
   if(ok===true)stats.correct++;else if(ok===false)stats.wrong++;else stats.pending++;
   if(ok!==null)stats.assessed++;stats.total++;rows.push({i,j,k,p,q,a,ok});
 })}
 return {rows,stats};
}
function persist(){
 const {rows,stats}=compute();
 const hist={id:assessmentKey(),level,set:setNo,paper:run.paper,mode:run.mode,parts:[...run.parts],date:run.date,correct:stats.correct,assessed:stats.assessed,total:stats.total};
 const old=store.history.findIndex(h=>h.id===hist.id);if(old<0)store.history.unshift(hist);else store.history[old]=hist;
 store.history=store.history.slice(0,1200);
 for(const r of rows){
   const k=level+(setNo===1?'':'-s'+setNo)+'-'+r.k;
   if(r.ok===false)store.mistakes[k]={level,set:setNo,paper:run.paper,part:r.i,index:r.j,answer:typeof r.a==='object'?{...r.a}:String(r.a??''),date:run.date};
   else if(r.ok===true)delete store.mistakes[k];
 }
 save();return {rows,stats};
}
function finish(timeout=false){
 if(!run||run.done)return;
 if(!timeout&&run.mode==='mock'&&answered()<expected()&&!confirm(L('Một số câu chưa trả lời. Nộp bài ngay?','Some questions are unanswered. Submit now?')))return;
 stop();run.done=true;run.timeout=timeout;run.date=new Date().toISOString();run.deadline=null;persist();render(true);
}
function resultMark(k,mark){
 if(!run?.done)return;const row=compute().rows.find(r=>r.k===k);if(!row||row.q.kind!=='open')return;
 run.marks[k]=mark;persist();render();
}
function resultBadge(n,total){const b=total?Math.max(0,Math.min(5,Math.round(n/total*5))):0;return '🛡️'.repeat(b)+'<span class="yl-faint">'+'🛡️'.repeat(5-b)+'</span>'}
function home(){
 const d=data(),recent=store.history.filter(scoped),done=new Set(recent.flatMap(x=>x.parts.map(i=>id(x.paper,i))));
 return `<div class="yl-hero"><div><p class="yl-kicker">CAMBRIDGE YOUNG LEARNERS · ${d.level}</p><h2>${E(d.name)}</h2><p class="yl-theme-name">${E(L(d.titleVi,d.title))} · ${setLabel()}</p><p>${L('Học từng phần, làm đề thử và tự tin bước vào phòng thi.','Practise each part, take a mock paper and feel ready for your exam.')}</p><div class="yl-pills"><span>🎧 25 ${L('câu','questions')}</span><span>📖 ${total('read')} ${L('câu','questions')}</span><span>🎤 4 Parts</span></div></div><div class="yl-heroart" aria-hidden="true"><span>🌼</span><span>📚</span><span>🦋</span></div></div><div class="yl-section-title"><h3>${L('Luyện tập theo từng kỹ năng','Practise by skill')}</h3><span class="muted">${done.size}/${papers.reduce((n,p)=>n+d[p].length,0)} Parts</span></div><div class="yl-paper-grid">${papers.map(p=>{
 const count=d[p].length,t=p==='speak'?(level==='movers'?'5–7':'7–9'):d.times[p],countText=p==='speak'?'4 Parts':count+' Parts · '+total(p)+' '+L('câu','questions');
 return `<article class="yl-paper card"><div class="yl-paper-title"><span class="yl-skill-icon">${titles[p][0]}</span><div><h3>${E(titles[p][1])}</h3><div class="muted">${countText} · ${t} ${L('phút','min')}</div></div></div><div class="yl-parts">${d[p].map((part,i)=>`<button class="yl-part" data-action="start" data-paper="${p}" data-part="${i}" data-mode="practice"><span><b>Part ${i+1}</b> · ${E(L(part.vi,part.title))}</span><span class="yl-part-check">${done.has(id(p,i))?'✓':'›'}</span></button>`).join('')}</div><button class="yl-primary" data-action="start" data-paper="${p}" data-part="0" data-mode="mock">${p==='speak'?L('Thi nói thử','Speaking mock'):L('Thi thử cả bài','Full timed paper')}</button></article>`
 }).join('')}</div><div class="yl-note"><b>${L('20 bộ đề luyện tập','20 practice sets')}</b> · ${L('Mỗi cấp độ có 20 bộ đề tự soạn theo chủ đề, đủ các Part theo định dạng Cambridge thi trên giấy. Bộ 2–20 được tạo từ ngân hàng tình huống và từ vựng; không phải đề thi chính thức. Bài nghe dùng giọng tiếng Anh của thiết bị; các bài viết và nói mở cần phụ huynh đánh giá.','Twenty themed practice sets per level, based on the Cambridge paper-based format. Sets 2–20 are generated from original topic and vocabulary banks, not official tests. Listening uses the device’s English voices; open writing and speaking need parent review.')} <a href="${E(d.official)}" target="_blank" rel="noopener">${L('Định dạng chính thức','Official format')}</a></div>`;
}
function photo(icon,label='',theme='park',sequence=false){return ART?ART.photoHTML(icon,label,theme,sequence):`<span class="yl-photo" role="img" aria-label="${E(label||'picture')}">${E(icon)}</span>`}
function scenePark(which,spec){
 const b=which==='B';
 if(ART)return ART.pictureHTML(spec||{theme:'park',shirt:b?'blue':'red',shirtHex:b?'#3278d0':'#d74d62',count:b?1:2,animal:b?'cat':'dog',actionIcon:b?'🪁':'⚽'},which);
 return `<div class="yl-park" role="img" aria-label="${E(b?'Picture B: blue shirt, one apple, cat, kite':'Picture A: red shirt, two apples, dog, football')}"><div class="yl-sky">☀️ ☁️</div><div class="yl-park-field"><div class="yl-park-cell">🌳${b?'🐈':'🐕'}</div><div class="yl-park-cell"><span class="yl-shirt" style="background:${b?'#3278d0':'#d74d62'}">👧🏻</span>📖</div><div class="yl-park-cell">👦🏽${b?'🪁':'⚽'}</div><div class="yl-park-cell">🧺${b?'🍎':'🍎🍎'}</div><div class="yl-park-cell">👩🏻🚲</div><div class="yl-park-cell">🌼🌷🌼</div></div></div>`;
}
function pictureSequence(pics,theme='park'){return `<div class="yl-sequence">${pics.map(([img,caption],i)=>`<div><span class="yl-num">${i+1}</span>${photo(img,'Picture '+(i+1),theme,true)}${caption&&!/^\d+$/.test(caption)?`<small>${E(caption)}</small>`:''}</div>`).join('')}</div>`}
function wordCards(cards){return `<div class="yl-wordbank">${cards.map(c=>`<div>${c.icon?photo(c.icon,c.word):''}<b>${E(c.word)}</b></div>`).join('')}</div>`}
function partVisual(p){
 switch(p.kind){
 case 'people':if(ART)return ART.sceneHTML(p.sceneTheme||'park',p.people)+`<p class="muted">${L('Chọn tên trong danh sách, rồi chạm nhân vật trên tranh hoặc chọn chữ cái.','Select a name, then tap the person or choose a letter.')}</p>`;return `<div class="yl-scene yl-landscape"><div class="yl-sky">☁️ 🌤️ 🌳</div><div class="yl-scene-grid">${p.people.map(([letter,person,object,colour,place])=>`<button type="button" class="yl-person" data-action="person" data-value="${letter}" aria-label="Person ${letter}, ${E(place)}"><span class="yl-num">${letter}</span><span class="yl-shirt" style="background:${colour}">${person}</span><span class="yl-object">${object}</span><small>${E(place)}</small></button>`).join('')}</div></div><p class="muted">${L('Chọn tên trong danh sách, rồi chạm nhân vật trên tranh hoặc chọn chữ cái.','Select a name and tap the person, or choose a letter.')}</p>`;
 case 'match':return `<div class="yl-image-grid">${p.images.map((x,i)=>`<button class="yl-image" aria-label="Picture ${'ABCDEFGH'[i]}, ${E(x.label)}" data-action="person" data-value="${'ABCDEFGH'[i]}"><b>${'ABCDEFGH'[i]}</b>${photo(x.icon,x.label)}</button>`).join('')}</div><p class="muted">${L('Ví dụ: A đã dùng. Chọn tên rồi chạm tranh hoặc chọn chữ cái.','Example: A is used. Select a name and tap the picture or choose a letter.')}</p>`;
 case 'form':return `<div class="yl-paperhead">📝 ${E(p.heading)}</div>`;
 case 'colour':{
 const vals=p.questions.map((q,j)=>run.answers[answerKey(run.paper,run.part,j)]).filter(a=>a&&a.target);
 return `<div class="yl-scene yl-landscape yl-colour-scene">${ART?ART.colorBackdrop(p.sceneTheme||'park'):'<div class="yl-sky">🌤️ ☁️</div>'}<div class="yl-scene-grid yl-color-scene">${p.scene.map(([name,icon,place])=>{
 const a=vals.find(x=>x.target===name),value=a?.value||'',fill=col[value]|| (name==='sun'?'#f6c941':'#fff');
 return `<button class="yl-object-tile" data-action="target" data-value="${name}" aria-label="${E(name)} near ${E(place)}" style="background:${name==='boat'?'#d8edfc':'#f4f9ed'}"><canvas class="yl-drawing" width="160" height="100" data-draw="${name}" data-fill="${fill}" data-word="${E(col[value]?'':value)}"></canvas><small>${E(place)}</small></button>`}).join('')}</div></div><p class="muted">${L('Chọn câu, chạm vật trên tranh, sau đó tô màu hoặc ghi chữ.','Choose a question, tap an object, then colour it or write a word.')}</p>`;
 }
 case 'words':return wordCards(p.cards);
 case 'dialogue':return `<div class="yl-dialogue">${p.choices.map((t,i)=>`<div><b>${'ABCDEFGH'[i]}</b> · ${E(t)}</div>`).join('')}</div>`;
 case 'gapstory':return `<div class="yl-passage">${E(p.story)}</div>${wordCards(p.bank)}`;
 case 'grammar':return `<div class="yl-passage">${E(p.story)}</div>`;
 case 'story':return p.sections.map(([icon,title,t])=>`<article class="yl-story-section"><div class="yl-story-icon">${photo(icon,title)}</div><div><h4>${E(title)}</h4><p>${E(t)}</p></div></article>`).join('');
 case 'writingpicture':return scenePark('A',p.sceneSpec);
 case 'writingstory':return pictureSequence(p.pictures,p.sceneTheme);
 case 'speaking':
  return (p.visual==='difference'?`<div class="yl-difference"><div><b>Picture A</b>${scenePark('A',p.sceneSpecs?.[0])}</div><div><b>Picture B</b>${scenePark('B',p.sceneSpecs?.[1])}</div></div>`:p.pictures?pictureSequence(p.pictures,p.sceneTheme):p.groups?`<div class="yl-odd">${p.groups.map((g,i)=>`<div><b>Group ${i+1}</b><div>${g.map(x=>photo(x)).join('')}</div></div>`).join('')}</div>`:p.exchangeData?exchangeVisual(p):p.exchange?`<div class="yl-exchange"><div><b>Oliver's class</b><span>🏛️ Science museum</span><span>📅 Tuesday</span><span>🚌 Coach</span></div><div><b>Emma's class</b><span>📍 Where? ______</span><span>📅 When? ______</span><span>🚍 How? ______</span></div></div>`:'')+
  (p.intro?`<div class="yl-example"><b>Beginning:</b> ${E(p.intro)} <button class="soft" data-action="say" data-text="${E(p.intro)}">🔊</button></div>`:'');
 default:return '';
 }
}
function exchangeVisual(p){
 const [a,b]=p.exchangeData;return `<div class="yl-exchange"><div><b>${E(a.name)} — Your card</b><span>📍 ${E(a.place)}</span><span>📅 ${E(a.day)}</span><span>🚌 ${E(a.transport)}</span></div><div><b>${E(b.name)} — Examiner's card</b><span>📍 Where? ${run.answers[answerKey(run.paper,run.part,3)]?E(b.place):'______'}</span><span>📅 When? ${run.answers[answerKey(run.paper,run.part,4)]?E(b.day):'______'}</span><span>🚌 How? ${run.answers[answerKey(run.paper,run.part,5)]?E(b.transport):'______'}</span></div></div>`
}
function inputChoice(q,a,k){
 if(q.kind==='pictures')return `<div class="yl-image-grid yl-three">${q.options.map(o=>`<button class="yl-image ${a===o.value?'chosen':''}" data-action="pick" data-key="${k}" data-value="${o.value}" aria-pressed="${a===o.value}"><b>${o.value}</b>${photo(o.icon,o.label)}</button>`).join('')}</div>`;
 if(q.options)return `<div class="yl-options">${q.options.map((o,i)=>`<button class="yl-option ${a===o?'chosen':''}" data-action="pick" data-key="${k}" data-value="${E(o)}" aria-pressed="${a===o}">${q.options.length===3&&typeof o==='string'&&o.length>1?`<span class="yl-optletter">${'ABC'[i]}</span>`:''}${E(o)}</button>`).join('')}</div>`;
 return `<input class="yl-input" type="text" data-answer="${k}" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="${E(q.prompt)}" placeholder="${L('Gõ đáp án','Type your answer')}" value="${E(a||'')}">`;
}
function selectLetters(q,a,k,p){
 const letters=q.kind==='person'?'BCDEFG':'BCDEFGH';
 return `<div class="yl-letter-row">${[...letters].map(x=>`<button class="yl-letter ${a===x?'chosen':''}" data-action="pick" data-key="${k}" data-value="${x}" aria-pressed="${a===x}">${x}</button>`).join('')}</div>`;
}
function colorInputs(q,a,k,p){
 const curr=a||{};
 return `<div class="yl-color-controls"><select data-target="${k}" aria-label="${L('Chọn vật','Choose object')}"><option value="">${L('Chọn vật trên tranh','Choose object')}</option>${p.scene.filter(x=>x[0]!=='sun').map(([name,,place])=>`<option value="${name}" ${curr.target===name?'selected':''}>${E(name)} · ${E(place)}</option>`).join('')}</select>${q.kind==='colour'?`<div class="yl-colors">${Object.entries(col).map(([name,hex])=>`<button data-action="color" data-key="${k}" data-value="${name}" aria-label="${name}" aria-pressed="${curr.value===name}" class="${curr.value===name?'chosen':''}" style="--swatch:${hex}"><span></span><small>${name}</small></button>`).join('')}</div>`:`<input type="text" data-colorword="${k}" autocomplete="off" spellcheck="false" placeholder="${L('Viết một từ','Write one word')}" aria-label="Write one word" value="${E(curr.value||'')}">`}</div>`;
}
function question(p,q,j){
 const k=answerKey(run.paper,run.part,j),a=run.answers[k],selected=j===run.chosen&&['people','match','colour'].includes(p.kind);
 return `<div class="yl-question ${selected?'yl-selected':''}" data-question="${j}"><div class="yl-question-title"><button class="yl-num yl-number-btn" data-action="selectq" data-index="${j}" aria-label="Question ${j+1}">${j+1}</button><b>${q.icon?E(q.icon)+' ':''}${E(q.prompt)}</b>${touched(q,a)?'<span class="yl-done-dot" aria-label="Answered">✓</span>':''}</div>
 ${q.kind==='person'||q.kind==='match'?selectLetters(q,a,k,p):q.kind==='colour'||q.kind==='write'?colorInputs(q,a,k,p):q.kind==='open'?(run.paper==='speak'?`<div class="row"><button class="soft" data-action="say" data-text="${E(q.prompt)}">🔊 ${L('Nghe câu hỏi','Listen to question')}</button><button class="${a?'yl-option chosen':'yl-option'}" data-action="spoken" data-key="${k}" aria-pressed="${!!a}">${a?'✓ ':''}${L('Con đã nói xong','I have answered aloud')}</button>${q.examiner&&a?`<button class="soft" data-action="say" data-text="${E(q.examiner)}">🔊 ${L('Nghe câu trả lời','Hear examiner reply')}</button>`:''}</div>`:`<textarea data-answer="${k}" rows="${p.kind==='writingstory'?5:2}" spellcheck="false" aria-label="${E(q.prompt)}" placeholder="${L('Viết bằng tiếng Anh','Write in English')}">${E(a||'')}</textarea>${p.kind==='writingstory'?`<small data-wordcount="${k}">${String(a||'').trim().split(/\s+/).filter(Boolean).length} words · 20+</small>`:''}`):inputChoice(q,a,k)}
 </div>`;
}
function voiceList(){try{return window.BLOOM_TTS?.voices?.()||[]}catch(e){return []}}
function audioSettings(){
 const vs=voiceList(),a=store.audio,accent=a.accent||'en-GB',speed=a.speed||'natural';
 return `<details class="yl-audio-settings"><summary>🎙️ ${L('Giọng đọc & tốc độ','Voice & speed')}</summary><div class="yl-settings-grid"><label>${L('Giọng ưu tiên','Preferred accent')}<select data-audio="accent"><option value="en-GB" ${accent==='en-GB'?'selected':''}>${L('Anh-Anh','British English')}</option><option value="en-US" ${accent==='en-US'?'selected':''}>${L('Anh-Mỹ','American English')}</option><option value="auto" ${accent==='auto'?'selected':''}>${L('Tự động','Automatic')}</option></select></label><label>${L('Tốc độ luyện tập','Practice speed')}<select data-audio="speed"><option value="slow" ${speed==='slow'?'selected':''}>${L('Chậm','Slow')}</option><option value="natural" ${speed==='natural'?'selected':''}>${L('Tự nhiên','Natural')}</option></select></label>${[0,1].map(i=>`<label>${i===0?L('Giọng 1','Voice 1'):L('Giọng 2','Voice 2')}<select data-audio="voice${i}"><option value="">${L('Tự chọn giọng rõ, tự nhiên nhất','Automatically choose a natural voice')}</option>${vs.map(v=>`<option value="${E(v.name)}" ${a.voices?.[i]===v.name?'selected':''}>${E(v.name)} (${E(v.lang)})</option>`).join('')}</select></label>`).join('')}</div><p class="muted">${L('Ưu tiên giọng tiếng Anh tự nhiên có sẵn trên thiết bị, hai giọng khác nhau nếu có. Bài thi thử dùng tốc độ mặc định và giới hạn hai lượt nghe mỗi Part.','Uses natural English voices available on the device, with two distinct voices when available. Mock papers use the default rate and two plays per Part.')}</p><button class="soft" data-action="testvoice">🔊 ${L('Nghe thử hai giọng','Test both voices')}</button></details>`
}
function audioOpts(isMock=false){const flag=store.audio.speed==='slow'&&!isMock;return {rate:flag?.82:level==='movers'?.91: .96,accent:store.audio.accent||'en-GB',voiceNames:store.audio.voices||[],natural:true,preferDevice:true,gap:350}}
function audioToolbar(p){
 if(run.paper!=='listen')return '';
 const count=run.plays[run.part]||0,limit=run.mode==='mock'&&count>=2;
 return `<div class="yl-audio"><div><b>🎧 ${L('Nghe bài','Listen to the recording')}</b><small>${run.mode==='mock'?L('Đã nghe '+count+'/2 lần',count+'/2 plays used'):L('Luyện tập: có thể nghe lại không giới hạn','Practice: replay as often as you like')}</small></div><button class="yl-primary" data-action="audio" ${playing||limit?'disabled':''}>${playing?L('Đang phát…','Playing…'):'▶ '+L('Nghe','Play')}</button><button class="ghost" data-action="stop" ${playing?'':'disabled'}> ${L('Dừng','Stop')}</button></div>${audioSettings()}`;
}
function runPage(){
 if(run.done)return resultPage();
 const p=current(),n=run.parts.length,idx=run.parts.indexOf(run.part),timer=clock(),all=expected();
 return `<div class="yl-runhead"><button class="ghost" data-action="home">‹ ${L('Danh sách bài','All papers')}</button><div><b> ${E(data().name)} · ${setLabel()} · ${paperName(run.paper)}</b><div class="muted">${run.mode==='mock'?L('Thi thử','Mock paper'):L('Luyện từng Part','Part practice')}</div></div>${timer?`<span class="yl-clock" data-clock aria-label="${L('Thời gian còn lại','Time remaining')}">${timer}</span>`:''}</div><div class="yl-progressline"><div class="yl-progress"><i style="width:${Math.round(answered()/all*100)}%"></i></div><b data-answercount>${answered()}/${all}</b></div>
 ${n>1?`<div class="yl-parttabs" role="group" aria-label="Parts">${run.parts.map(i=>`<button data-action="part" data-index="${i}" aria-pressed="${i===run.part}" class="${i===run.part?'chosen':'ghost'}">Part ${i+1}</button>`).join('')}</div>`:''}
 <div class="yl-task card"><div class="yl-tasktop"><div><p class="yl-kicker">PART ${run.part+1}</p><h3>${E(p.title)}</h3><p class="muted">${E(L(p.vi,p.title))}</p></div><span class="yl-count">${p.questions.length} ${L('câu','tasks')}</span></div><p class="yl-instruction" lang="en">${E(p.instruction)}</p>${p.exampleText?`<div class="yl-example">${E(p.exampleText)}</div>`:''}
 ${audioToolbar(p)}${partVisual(p)}<div class="yl-questions">${p.questions.map((q,j)=>question(p,q,j)).join('')}</div></div>
 <div class="yl-bottom"><button class="ghost" data-action="part" data-index="${run.parts[idx-1]??''}" ${idx===0?'disabled':''}>‹ ${L('Part trước','Previous Part')}</button>
 ${idx<n-1?`<button class="yl-primary" data-action="part" data-index="${run.parts[idx+1]}">${L('Part tiếp','Next Part')} ›</button>`:''}<button class="${idx===n-1?'yl-primary':'soft'}" data-action="finish">${L('Nộp bài','Submit')}</button></div>`;
}
function resultPage(){
 const {rows,stats}=compute(),scored=stats.assessed,all=stats.total,approx=scored===all;
 return `<div class="yl-result card"><div class="yl-result-flower">🌸</div><h3>${run.timeout?L('Hết giờ! Bài đã được nộp','Time is up! Paper submitted'):L('Hoàn thành bài luyện!','Practice complete!')}</h3><p> ${E(data().name)} · ${setLabel()} · ${paperName(run.paper)}</p><div class="yl-score">${stats.correct}<span> / ${scored}</span></div><p>${L('câu đạt trong số câu đã chấm','correct out of assessed tasks')}${stats.pending?' · '+stats.pending+' '+L('câu cần phụ huynh chấm','need parent review'):''}</p>
 ${run.mode==='mock'&&approx?`<div class="yl-shields">${resultBadge(stats.correct,all)}</div><small>${L('Khiên minh hoạ theo tỉ lệ đúng, không phải quy đổi điểm Cambridge.','Illustrative shields based on task accuracy, not official Cambridge scoring.')}</small>`:''}
 <div class="row yl-center"><button class="yl-primary" data-action="home">${L('Về danh sách bài','Back to papers')}</button><button class="ghost" data-action="retry">${L('Làm lại','Try again')}</button>${run.mode==='mock'&&run.paper!=='speak'?`<button class="soft" data-action="nextpaper">${L('Thi kỹ năng kế tiếp','Next mock paper')}</button>`:''}</div></div>
 <h3 class="yl-reviewtitle">${L('Xem đáp án và tự đánh giá','Review answers and assess')}</h3>${rows.map(({i,j,k,p,q,a,ok})=>`<article class="yl-review-item card"><span class="yl-mark ${ok===true?'ok':ok===false?'bad':'pending'}">${ok===true?'✓':ok===false?'×':'?'}</span><div><small>Part ${i+1} · Question ${j+1}</small><b>${E(q.prompt)}</b><p>${L('Câu trả lời: ','Your answer: ')}${E(valueText(q,a,p))}</p><p class="yl-answer"><b>${q.kind==='open'?L('Gợi ý: ','Model: '):L('Đáp án: ','Answer: ')}</b>${E(feedbackAnswer(q,p))}</p>${q.kind==='open'?`<p class="muted">${E(q.check)}</p><div class="row"><button class="yl-option ${run.marks[k]==='yes'?'chosen':''}" data-action="mark" data-key="${k}" data-value="yes">${L('✓ Đạt','✓ Meets criteria')}</button><button class="yl-option ${run.marks[k]==='no'?'chosen':''}" data-action="mark" data-key="${k}" data-value="no">${L('Cần luyện thêm','Needs practice')}</button></div>`:''}</div></article>`).join('')}
 ${run.paper==='listen'?`<details class="yl-transcript card"><summary>${L('Xem lời thoại bài nghe','Listening transcripts')}</summary>${run.parts.map(i=>`<h4>Part ${i+1}</h4><p>${data().listen[i].audio.map(x=>E(x.t)).join('<br>')}</p>`).join('')}</details>`:''}`;
}
function vocab(){
 const w=data().vocab[vi],known=store.vocab[level]||[],is=known.includes(w[0]);
 return `<div class="yl-section-title"><h3>${L('Thẻ từ vựng','Vocabulary flashcards')}</h3><span class="muted">${data().vocab.filter(x=>known.includes(x[0])).length}/${data().vocab.length} ${L('đã nhớ','learned')}</span></div><div class="yl-flash card"><span class="yl-kicker">${vi+1} / ${data().vocab.length}</span><div class="yl-flashart">${E(w[1])}</div><h2>${E(flipped?w[2]:w[0])}</h2><p class="muted">${E(flipped?w[0]:L('Bấm lật thẻ để xem nghĩa','Flip the card to see the meaning'))}</p><div class="row yl-center"><button class="soft" data-action="say" data-text="${E(w[0])}">🔊 ${L('Nghe từ','Hear word')}</button><button class="yl-primary" data-action="flip">${L('Lật thẻ','Flip card')}</button><button class="ghost" data-action="known">${is?'✓ ':''}${is?L('Đã nhớ','Learned'):L('Con đã nhớ','I know it')}</button></div></div><div class="row yl-center"><button class="ghost" data-action="prevvoc">‹ ${L('Từ trước','Previous')}</button><button class="yl-primary" data-action="nextvoc">${L('Từ tiếp','Next')} ›</button></div><div class="yl-wordbank yl-vocgrid">${data().vocab.map((x,i)=>`<button class="ghost" data-action="voc" data-index="${i}" aria-pressed="${i===vi}">${E(x[1])} ${E(x[0])} ${known.includes(x[0])?'✓':''}</button>`).join('')}</div>`;
}
function mistakes(){
 const items=Object.values(store.mistakes).filter(scoped).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return `<h3>${L('Sổ lỗi sai của bé','My mistake notebook')}</h3><p class="muted">${L('Làm lại Part để sửa lỗi. Câu đúng sẽ tự được gỡ khỏi sổ.','Retry the Part to fix mistakes. Correct answers leave the notebook.')}</p>${items.length?items.map(x=>{
 const p=data()[x.paper]?.[x.part],q=p?.questions[x.index];if(!q)return '';
 return `<div class="yl-mist card"><div><small>${paperName(x.paper)} · Part ${x.part+1}</small><b>${E(q.prompt)}</b><p>${L('Đã trả lời: ','Answered: ')}${E(valueText(q,x.answer,p))}</p><p class="yl-answer">${L('Đáp án: ','Answer: ')}${E(feedbackAnswer(q,p))}</p></div><button class="soft" data-action="start" data-paper="${x.paper}" data-part="${x.part}" data-mode="practice">${L('Luyện lại','Retry')}</button></div>`;
 }).join(''):`<div class="card yl-empty">🌷 <b>${L('Chưa có lỗi sai','No mistakes yet')}</b><p>${L('Bắt đầu một bài luyện nhé!','Start a practice Part!')}</p></div>`}`;
}
function progress(){
 const all=store.history.filter(x=>x.level===level),h=all.filter(scoped),covered=new Set(all.filter(x=>x.mode==='mock').map(x=>setOf(x)+'-'+x.paper)),complete=SETS[level].filter(s=>papers.every(p=>covered.has(s.id+'-'+p))).length,mock=papers.map(p=>h.find(x=>x.paper===p&&x.mode==='mock'));
 return `<h3>${L('Tiến độ riêng của bé','My learning progress')}</h3><div class="yl-summary card"><div><strong>${complete}/${SETS[level].length}</strong><span>${L('Bộ đã thi đủ 3 kỹ năng','Sets with all 3 mock papers')}</span></div><div><strong>${all.length}</strong><span>${L('Lượt luyện toàn cấp độ','Attempts across the level')}</span></div></div><h4>${setLabel()} · ${E(L(data().titleVi,data().title))}</h4><div class="yl-stats">${papers.map((p,i)=>{const m=mock[i],pc=h.filter(x=>x.paper===p);return `<div class="card"><b>${paperName(p)}</b><strong>${m?m.correct+'/'+m.assessed:'—'}</strong><small>${m?L('Đề thi thử gần nhất','Latest mock paper'):L('Chưa thi thử','No mock yet')}</small>${m&&m.assessed===m.total?`<div>${resultBadge(m.correct,m.total)}</div>`:''}<p class="muted">${pc.length} ${L('lượt luyện','attempts')}</p></div>`}).join('')}</div><p class="muted">${L('Khiên chỉ là minh hoạ theo tỉ lệ câu đã đạt. Cambridge có cách chấm riêng. Tiến độ lưu riêng trên trình duyệt này, không cộng XP hoặc đồng bộ với tài khoản B2–C1.','Shields are illustrative, based on task accuracy. Cambridge uses its own marking. Progress is stored separately on this browser and does not change adult XP or sync.')}</p><h3>${L('Lịch sử','History')}</h3>${h.length?`<div class="yl-history">${h.map(x=>`<div><span>${paperName(x.paper)} · ${x.mode==='mock'?L('Thi thử','Mock'):x.parts.map(i=>'Part '+(i+1)).join(', ')}<small>${new Date(x.date).toLocaleDateString(B.lang()==='en'?'en-GB':'vi-VN')}</small></span><b>${x.correct}/${x.assessed}${x.assessed<x.total?' · '+L('chờ chấm','pending'):''}</b></div>`).join('')}</div>`:`<p class="muted">${L('Chưa có bài hoàn thành.','No completed practice yet.')}</p>`}`;
}
function setPicker(){
 const sets=SETS[level],locked=!!(run&&!run.done);
 return `<div class="yl-setbar"><div class="yl-setintro"><b>${L('Chọn bộ đề','Choose practice set')}</b><small>${sets.length} ${L('bộ đủ các Part','full-format sets')}</small></div><select data-set aria-label="${L('Bộ đề luyện thi','Practice set')}" ${locked?'disabled':''}>${sets.map(x=>`<option value="${x.id}" ${x.id===setNo?'selected':''}>${L('Bộ','Set')} ${pad(x.id)} · ${E(L(x.titleVi,x.title))}</option>`).join('')}</select><button class="ghost" aria-label="${L('Bộ trước','Previous set')}" data-action="setprev" ${locked||setNo===1?'disabled':''}>‹</button><button class="ghost" aria-label="${L('Bộ tiếp','Next set')}" data-action="setnext" ${locked||setNo===sets.length?'disabled':''}>›</button></div>`
}
function render(scroll=false){
 if(!root)return;
 const modeTabs=[['home','Luyện thi','Exam practice'],['vocab','Từ vựng','Vocabulary'],['mistakes','Sổ lỗi sai','Mistakes'],['progress','Tiến độ','Progress']];
 root.innerHTML=`<div class="yl-head"><a class="yl-back" href="#exam">‹ ${L('Luyện thi chung','All exams')}</a><div class="yl-levels" role="group" aria-label="Level">${Object.keys(D).map(k=>`<button data-action="level" data-value="${k}" aria-pressed="${level===k}" class="${level===k?'chosen':'ghost'}">${D[k].name}</button>`).join('')}</div></div>
 <div class="yl-nav" role="group" aria-label="Young Learners">${modeTabs.map(([k,v,e])=>`<button data-action="tab" data-value="${k}" aria-pressed="${tab===k||(k==='home'&&tab==='run')}" class="${tab===k||(k==='home'&&tab==='run')?'chosen':'soft'}">${L(v,e)}</button>`).join('')}</div>
 ${setPicker()}${tab==='run'&&run?runPage():tab==='vocab'?vocab():tab==='mistakes'?mistakes():tab==='progress'?progress():home()}${writeNotice?`<p class="muted">${E(writeNotice)}</p>`:''}`;
 root.querySelectorAll('canvas[data-draw]').forEach(drawObject);if(ART)ART.render(root);
 if(scroll&&active())root.scrollIntoView({block:'start',behavior:'auto'});
}
function setTab(t){
 if(!['home','vocab','mistakes','progress'].includes(t))return;
 if(t==='home'&&run&&!run.done){tab='run';render(true);return}
 if(run&&!run.done&&!confirm(L('Rời bài đang làm? Bài sẽ bị huỷ.','Leave this unfinished attempt? It will be discarded.')))return;
 stop();if(run&&!run.done)run=null;tab=t;render(true)
}
function put(k,val,rerender=true){
 if(!run||run.done)return;run.answers[k]=val;
 if(rerender)render();
 else{const c=root.querySelector('[data-answercount]');if(c)c.textContent=answered()+'/'+expected();const bar=root.querySelector('.yl-progress i');if(bar)bar.style.width=Math.round(answered()/expected()*100)+'%';const wc=[...root.querySelectorAll('[data-wordcount]')].find(el=>el.dataset.wordcount===k);if(wc)wc.textContent=String(val||'').trim().split(/\s+/).filter(Boolean).length+' words · 20+'}
}
function setColour(k,field,v,rerender=true){if(!run||run.done)return;const a=run.answers[k]||{};put(k,{...a,[field]:v},rerender)}
async function playAudio(){
 if(!run||run.done||run.paper!=='listen'||playing)return;
 const rr=run,i=run.part,count=run.plays[i]||0;
 if(run.mode==='mock'&&count>=2)return;
 if(!window.BLOOM_TTS){B.toast(L('Thiết bị chưa hỗ trợ phát giọng đọc.','Audio is not available on this device.'));return}
 playing=true;run.plays[i]=count+1;const t=++token;render();let res;
 try{res=await window.BLOOM_TTS.play(current().audio.map((x,j)=>({...x,pause:x.pause??(j%2?1850:350)})),audioOpts(run.mode==='mock'))}catch(e){res='fail'}
 if(t!==token||run!==rr||run.done)return;
 playing=false;if(res==='fail')run.plays[i]=count;
 if(res==='fail')B.toast(L('Không phát được bài nghe. Thử lại hoặc kiểm tra giọng tiếng Anh của thiết bị.','Could not play the audio. Try again or check the device voice.'));
 render()
}
function say(t){stop();if(window.BLOOM_TTS)window.BLOOM_TTS.play([{t,who:0}],audioOpts())}
root.addEventListener('input',e=>{
 const el=e.target;
 if(el.dataset.answer)put(el.dataset.answer,el.value,false);
 if(el.dataset.colorword){setColour(el.dataset.colorword,'value',el.value,false);const a=run?.answers[el.dataset.colorword];if(a?.target){const cv=[...root.querySelectorAll('canvas[data-draw]')].find(x=>x.dataset.draw===a.target);if(cv){cv.dataset.word=el.value;drawObject(cv)}}}
});
root.addEventListener('change',e=>{const a=e.target.dataset;if(a.target)setColour(a.target,'target',e.target.value);if('set'in a)setSet(+e.target.value);if(a.audio){const val=e.target.value;if(a.audio==='voice0'||a.audio==='voice1')store.audio.voices[+a.audio.slice(-1)]=val;else store.audio[a.audio]=val;save()}});
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 const {action,value,paper,part,mode,index,key:k,text}=b.dataset;
 if(action==='level'){setLevel(value);return}
 if(action==='setprev'||action==='setnext'){setSet(setNo+(action==='setnext'?1:-1));return}
 if(action==='testvoice'){stop();window.BLOOM_TTS?.play([{t:'Hello! Welcome to Bloom English.',who:0,pause:800},{t:'Are you ready? Let us listen and have fun!',who:1}],audioOpts());return}
 if(action==='tab'){setTab(value);return}
 if(action==='start'){start(paper,+part,mode);return}
 if(action==='say'){say(text);return}
 if(action==='flip'){flipped=!flipped;render();return}
 if(action==='voc'||action==='nextvoc'||action==='prevvoc'){vi=action==='voc'?+index:(vi+(action==='nextvoc'?1:-1)+data().vocab.length)%data().vocab.length;flipped=false;render();return}
 if(action==='known'){const w=data().vocab[vi][0],a=store.vocab[level]||[];store.vocab[level]=a.includes(w)?a.filter(x=>x!==w):a.concat(w);save();render();return}
 if(!run)return;
 if(action==='home'){if(!run.done&&!confirm(L('Bỏ bài đang làm?','Discard this unfinished attempt?')))return;stop();run=null;tab='home';render(true);return}
 if(action==='retry'){const {paper,part,mode,parts}=run;start(paper,mode==='mock'?parts[0]:part,mode);return}
 if(action==='nextpaper'){const next=papers[papers.indexOf(run.paper)+1];if(next)start(next,0,'mock');return}
 if(action==='mark'){resultMark(k,value);return}
 if(run.done)return;
 if(action==='finish'){finish();return}
 if(action==='part'){if(index!=='')navigate(+index);return}
 if(action==='audio'){playAudio();return}
 if(action==='stop'){stop();render();return}
 if(action==='selectq'){run.chosen=+index;render();return}
 if(action==='pick'){const j=+k.split('-').pop();run.chosen=j;put(k,value);return}
 if(action==='spoken'){put(k,run.answers[k]?'':L('Đã nói thành tiếng','Answered aloud'));return}
 if(action==='person'){const p=current(),q=p.questions[run.chosen];if(q&&(q.kind==='person'||q.kind==='match')&&value!=='A')put(answerKey(run.paper,run.part,run.chosen),value);return}
 if(action==='target'){const q=current().questions[run.chosen];if(q&&value!=='sun')setColour(answerKey(run.paper,run.part,run.chosen),'target',value);return}
 if(action==='color'){run.chosen=+k.split('-').pop();setColour(k,'value',value);return}
});
function drawObject(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const {draw,fill,word}=canvas.dataset;
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.lineWidth=3;ctx.strokeStyle='#283c53';ctx.fillStyle=fill||'#fff';ctx.lineCap='round';ctx.lineJoin='round';
 function shape(points){ctx.beginPath();for(let i=0;i<points.length;i++)i?ctx.lineTo(...points[i]):ctx.moveTo(...points[i]);ctx.closePath();ctx.fill();ctx.stroke()}
 function oval(x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke()}
 function line(x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
 function rect(x,y,w,h){ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h)}
 switch(draw){
 case 'balloon':oval(80,39,29,32);shape([[77,70],[83,70],[88,76],[72,76]]);ctx.beginPath();ctx.moveTo(80,76);ctx.quadraticCurveTo(105,90,72,99);ctx.stroke();break;
 case 'cup':ctx.beginPath();ctx.moveTo(40,25);ctx.lineTo(49,85);ctx.quadraticCurveTo(80,95,111,85);ctx.lineTo(120,25);ctx.closePath();ctx.fill();ctx.stroke();oval(80,25,40,9);ctx.beginPath();ctx.arc(119,52,18,-Math.PI/2,Math.PI/2);ctx.stroke();break;
 case 'book':shape([[25,20],[76,28],[135,20],[135,82],[80,89],[25,82]]);line(80,29,80,88);line(35,39,66,43);line(90,43,124,37);break;
 case 'flower':line(80,53,80,98);shape([[80,78],[43,66],[51,87],[80,92]]);for(let j=0;j<5;j++){let a=j*2*Math.PI/5;oval(80+Math.cos(a)*23,36+Math.sin(a)*23,17,17)}ctx.save();ctx.fillStyle='#f5cc52';oval(80,36,13,13);ctx.restore();break;
 case 'basket':ctx.beginPath();ctx.arc(80,43,34,Math.PI,0);ctx.stroke();shape([[31,43],[129,43],[117,91],[43,91]]);for(let i=0;i<4;i++)line(43,54+i*9,118,54+i*9);break;
 case 'bottle':rect(65,10,30,17);shape([[65,27],[55,40],[53,92],[107,92],[105,40],[95,27]]);line(56,62,104,62);line(56,76,104,76);break;
 case 'fish':oval(76,50,40,26);shape([[111,50],[143,24],[143,76]]);ctx.save();ctx.fillStyle='#283c53';oval(50,45,4,4);ctx.restore();line(45,59,60,60);break;
 case 'leaf':ctx.beginPath();ctx.moveTo(37,78);ctx.bezierCurveTo(17,22,97,12,135,20);ctx.bezierCurveTo(122,76,81,94,37,78);ctx.closePath();ctx.fill();ctx.stroke();line(28,90,120,29);break;
 case 'chair':rect(47,10,66,46);rect(37,56,86,13);line(48,70,48,96);line(111,70,111,96);break;
 case 'box':shape([[30,39],[80,20],[130,39],[80,58]]);shape([[30,39],[80,58],[80,93],[30,73]]);shape([[80,58],[130,39],[130,73],[80,93]]);break;
 case 'sun':oval(80,50,24,24);for(let i=0;i<8;i++){const a=i*Math.PI/4;line(80+Math.cos(a)*33,50+Math.sin(a)*33,80+Math.cos(a)*43,50+Math.sin(a)*43)}break;
 case 'kite':shape([[80,6],[117,36],[80,70],[43,36]]);line(80,6,80,70);line(43,36,117,36);ctx.beginPath();ctx.moveTo(80,70);ctx.bezierCurveTo(120,100,48,81,53,96);ctx.stroke();break;
 case 'ball':oval(80,50,37,37);ctx.beginPath();ctx.moveTo(44,50);ctx.bezierCurveTo(70,20,96,80,116,50);ctx.stroke();ctx.beginPath();ctx.moveTo(80,13);ctx.bezierCurveTo(55,35,55,65,80,87);ctx.stroke();break;
 case 'hat':oval(80,70,58,13);ctx.beginPath();ctx.moveTo(38,66);ctx.quadraticCurveTo(37,17,80,17);ctx.quadraticCurveTo(123,17,122,66);ctx.closePath();ctx.fill();ctx.stroke();line(40,57,120,57);break;
 case 'bag':ctx.beginPath();ctx.arc(80,27,13,Math.PI,0);ctx.stroke();rect(43,27,74,62);rect(54,58,52,20);line(53,38,107,38);break;
 case 'umbrella':ctx.beginPath();ctx.moveTo(22,49);ctx.bezierCurveTo(35,4,125,4,138,49);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(80,49);ctx.lineTo(80,81);ctx.quadraticCurveTo(80,96,66,88);ctx.stroke();break;
 case 'boat':shape([[25,68],[136,68],[119,87],[45,87]]);line(80,12,80,68);shape([[80,12],[80,58],[125,58]]);break;
 case 'scarf':shape([[32,27],[111,27],[111,48],[79,48],[79,87],[53,87],[53,48],[32,48]]);for(let i=0;i<4;i++)line(56+i*6,87,56+i*6,95);break;
 case 'flag':line(45,11,45,94);shape([[45,14],[129,14],[118,38],[129,61],[45,61]]);break;
 case 'sign':rect(29,19,102,56);line(80,75,80,96);break;
 }
 if(word){ctx.fillStyle='#283c53';ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillText(word.slice(0,13),draw==='flag'?87:80,draw==='flag'?42:52,draw==='flag'?72:93)}
}
function openRoute(){const m=/^#young-(movers|flyers)$/.exec(location.hash);if(m){try{history.replaceState(null,'','#young')}catch(e){}if(level!==m[1]){setLevel(m[1]);return}}render()}
let wasActive=active();document.addEventListener('bloom:view',e=>{if(e.detail==='young'){wasActive=true;openRoute()}else if(wasActive){wasActive=false;stop()}});
document.querySelector('.lang')?.addEventListener('click',()=>{if(active())setTimeout(render,0)});
const style=document.createElement('style');
style.id='yl-css';
style.textContent=`
#youngRoot{scroll-margin-top:85px;max-width:1120px;margin:auto}
.yl-setbar{display:grid;grid-template-columns:minmax(140px,1fr) minmax(200px,2.4fr) auto auto;gap:8px;align-items:center;padding:12px 14px;margin-bottom:15px;border:1px solid var(--line);border-radius:16px;background:var(--card)}.yl-setintro b,.yl-setintro small{display:block}.yl-setintro small{font-size:13px;color:var(--soft)}.yl-setbar select{min-height:45px}.yl-setbar button{font-size:24px!important;padding:5px 14px!important;min-width:44px}.yl-theme-name{font-weight:800;color:#254b85}.yl-summary{display:flex;gap:26px;margin:12px 0;padding:14px!important}.yl-summary div{flex:1}.yl-summary strong{display:block;font-size:30px;color:var(--rose)}.yl-summary span{font-size:15px}.yl-audio-settings{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:10px 14px;margin:8px 0 14px}.yl-audio-settings summary{font-weight:700;cursor:pointer}.yl-settings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}.yl-settings-grid label{font-weight:700;font-size:15px}.yl-settings-grid select{margin-top:4px}.yl-artscene{position:relative;margin:14px 0;border:2px solid #a6bcc5;border-radius:18px;overflow:hidden;background:#e0eedf}.yl-artscene canvas,.yl-fullpicture{display:block;width:100%;height:auto;border-radius:16px}.yl-fullpicture{border:2px solid #abc3c8;margin:9px 0}.yl-art-hit{position:absolute!important;transform:translate(-50%,-50%);width:12%;height:24%;padding:0!important;min-width:30px;border:1px solid transparent;background:transparent!important;color:transparent!important;border-radius:15px!important}.yl-art-hit:hover,.yl-art-hit:focus-visible{border:3px solid var(--rose);background:rgba(244,240,194,.30)!important;color:var(--ink)!important}.yl-pictocanvas{display:block;width:min(100%,164px);height:auto;border:1px solid #adbeca;border-radius:12px;object-fit:contain}.yl-storycanvas{width:100%;max-width:100%;border-radius:12px;margin:8px 0}.yl-colour-scene{position:relative;background:#e3f0db!important}.yl-colourback{position:absolute;width:100%;height:100%;object-fit:cover;inset:0;opacity:.8}.yl-colour-scene .yl-color-scene{position:relative;padding:14px;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.yl-colour-scene .yl-object-tile{background:rgba(255,255,255,.68)!important;border:1px solid rgba(83,103,110,.45);border-radius:16px}.yl-colour-scene .yl-object-tile:hover{border-color:#09318d}.yl-odd .yl-pictocanvas{width:78px}.yl-story-icon .yl-pictocanvas{width:100px}.yl-image-grid .yl-pictocanvas{max-width:145px}.yl-sequence .yl-num{position:absolute;top:4px;left:4px;z-index:1}
@media(max-width:650px){.yl-setbar{grid-template-columns:1fr auto auto}.yl-setintro{grid-column:1/-1}.yl-setbar select{grid-column:1/2;font-size:14px;padding:8px}.yl-settings-grid{grid-template-columns:1fr}.yl-colour-scene .yl-color-scene{grid-template-columns:repeat(3,minmax(0,1fr));padding:6px;gap:6px}.yl-art-hit{width:15%;height:28%}.yl-summary{gap:12px}.yl-summary span{font-size:13px}.yl-odd .yl-pictocanvas{width:56px}}
#youngRoot button{min-height:44px;font-size:16px;border-radius:14px;padding:8px 15px;line-height:1.35}
#youngRoot .yl-primary{background:var(--rose);color:var(--on);font-weight:700}
.yl-head,.yl-section-title,.yl-runhead,.yl-tasktop,.yl-progressline,.yl-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.yl-head{margin-bottom:12px}.yl-back{font-weight:700;text-decoration:none;font-size:16px}.yl-levels,.yl-nav,.yl-parttabs{display:flex;gap:7px;flex-wrap:wrap}
.yl-levels button.chosen,.yl-nav button.chosen,.yl-parttabs button.chosen{background:var(--rose);color:var(--on);border:2px solid transparent}
.yl-nav{margin:0 0 18px}.yl-nav button{flex:1 1 120px}
.yl-hero{background:linear-gradient(120deg,#e0edfc,#fce7f6);color:#10295e;border:1px solid #bfd3f3;border-radius:26px;padding:clamp(20px,4vw,36px);display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 22px}.yl-hero h2{font-size:clamp(38px,6vw,60px);margin:0 0 6px}
.yl-kicker{font-size:13px;font-weight:800;letter-spacing:.08em;color:var(--soft);margin:0 0 6px}.yl-hero .yl-kicker{color:#2b4f9e}
.yl-heroart{display:flex;align-items:center;font-size:clamp(30px,5vw,68px);gap:4px;flex-shrink:0}.yl-heroart span:nth-child(2){transform:rotate(-8deg)}.yl-pills{display:flex;gap:8px;flex-wrap:wrap}.yl-pills span{padding:5px 10px;background:#fff;border-radius:100px;font-size:14px;font-weight:700;color:#23467b}
.yl-section-title{margin:18px 0 12px}.yl-section-title h3{margin:0}.yl-paper-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.yl-paper{display:flex;flex-direction:column;gap:14px;padding:18px!important}.yl-paper-title{display:flex;gap:10px;align-items:center}.yl-paper-title h3{margin:0;font-size:22px;overflow-wrap:anywhere}.yl-skill-icon{font-size:31px;width:52px;height:52px;display:grid;place-items:center;background:var(--lav);border-radius:16px;flex:none}.yl-parts{display:grid;gap:7px;margin-bottom:auto}.yl-part{display:flex;align-items:center;justify-content:space-between;text-align:left;background:var(--lav);color:var(--ink);border:1px solid var(--line);gap:7px;font-weight:600}.yl-part:hover{border-color:var(--lav2)}.yl-part-check{color:var(--ok);font-size:20px}.yl-note{background:var(--lav);border-radius:18px;margin-top:18px;padding:15px;font-size:15px}
.yl-runhead{padding:14px 0}.yl-clock{font:800 23px/1.2 system-ui;color:var(--rose);background:var(--lav);padding:9px 16px;border-radius:14px;font-variant-numeric:tabular-nums}.yl-progressline{flex-wrap:nowrap;margin-bottom:12px;font-size:14px}.yl-progress{height:11px;flex:1;background:var(--lav);border-radius:99px;overflow:hidden}.yl-progress i{display:block;height:100%;background:var(--ok);border-radius:inherit;transition:width .15s}.yl-parttabs{margin-bottom:14px}.yl-task{padding:clamp(16px,3vw,28px)!important}.yl-tasktop h3{margin:0}.yl-tasktop p{margin:0}.yl-count{background:var(--lav);color:var(--ink);border-radius:999px;padding:5px 12px;font-size:14px;font-weight:700}.yl-instruction{font-weight:700;margin:12px 0}.yl-example{font-size:15px;background:var(--lav);border-left:4px solid var(--lav2);border-radius:10px;padding:9px 12px;margin:10px 0}.yl-audio{display:flex;align-items:center;flex-wrap:wrap;gap:8px;border:1px solid var(--line);padding:12px;border-radius:16px;margin:12px 0}.yl-audio div{flex:1}.yl-audio small{display:block;font-size:14px;color:var(--soft)}
.yl-paperhead{background:var(--lav);border-radius:12px;padding:12px;font-size:20px;font-weight:800}.yl-scene{border:2px solid #a9d4ae;border-radius:18px;overflow:hidden;margin:14px 0;background:#ddf2da;color:#123b30}.yl-sky{background:#cbe8fa;text-align:center;padding:5px;font-size:28px;letter-spacing:2em;line-height:1.2}.yl-scene-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:12px}.yl-person,.yl-object-tile{background:#f5fbf3!important;color:#143b37!important;border:1px solid #a2cda5;position:relative;padding:8px!important;min-height:104px!important;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px}.yl-person .yl-num{position:absolute;top:5px;left:5px}.yl-shirt{display:inline-flex;border-radius:12px;padding:4px;align-items:center;justify-content:center;font-size:35px;min-width:46px}.yl-object{font-size:33px}.yl-person small,.yl-object-tile small{font-size:12px;display:block;width:100%;font-weight:700}.yl-drawing{display:block;width:100%;max-width:140px;aspect-ratio:8/5}.yl-color-scene{grid-template-columns:repeat(3,minmax(0,1fr))}.yl-image-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}.yl-three{grid-template-columns:repeat(3,minmax(0,1fr));max-width:520px}.yl-image,.yl-wordbank>div{background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:16px;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:center;padding:8px!important;min-height:85px!important}.yl-photo{display:flex;align-items:center;justify-content:center;min-height:48px;font-size:clamp(32px,5.8vw,51px);letter-spacing:-.1em;line-height:1.3}.yl-image b{font-size:16px}.yl-wordbank{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}.yl-wordbank>div{min-height:50px!important;text-align:center;padding:6px!important;font-size:15px}.yl-dialogue{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;background:var(--lav);padding:12px;border-radius:16px;margin:12px 0;font-size:16px}.yl-passage{border:1px solid var(--line);background:var(--lav);padding:18px;border-radius:16px;line-height:1.8;font-size:18px;white-space:pre-line;margin:12px 0}
.yl-story-section{display:flex;gap:14px;align-items:center;background:var(--lav);padding:12px;border-radius:16px;margin:9px 0}.yl-story-section h4{margin:0 0 5px}.yl-story-section p{margin:0}.yl-story-icon{min-width:100px;background:var(--card);border-radius:12px;padding:9px}
.yl-question{padding:14px 0;border-top:1px solid var(--line);margin-top:5px;scroll-margin-top:90px}.yl-selected{border-radius:14px;border:2px solid var(--lav2);padding:12px;margin:10px 0}.yl-question-title{display:flex;align-items:center;gap:9px;margin-bottom:8px;font-size:17px}.yl-number-btn,.yl-num{display:grid;place-items:center;background:var(--lav)!important;color:var(--ink)!important;border:1px solid var(--line);border-radius:50%!important;font-size:14px!important;width:32px;height:32px;min-height:32px!important;padding:0!important;flex:none}.yl-done-dot{color:var(--ok);margin-left:auto;font-size:18px}
.yl-options,.yl-letter-row{display:flex;gap:7px;flex-wrap:wrap}.yl-option,.yl-letter{background:var(--card);color:var(--ink);border:2px solid var(--line);text-align:left}.yl-option{flex:0 1 auto}.yl-optletter{font-size:13px;background:var(--lav);border-radius:6px;padding:3px 6px;margin-right:6px}.yl-letter{min-width:42px;text-align:center}.yl-option.chosen,.yl-letter.chosen,.yl-image.chosen,.yl-colors button.chosen{border-color:var(--rose);background:var(--lav);box-shadow:0 0 0 1px var(--rose);color:var(--ink)}.yl-input{max-width:560px}.yl-color-controls{display:flex;flex-direction:column;gap:8px}.yl-color-controls select{max-width:285px}.yl-colors{display:flex;flex-wrap:wrap;gap:6px}.yl-colors button{min-height:46px!important;background:var(--card);border:2px solid var(--line);color:var(--ink);display:flex;flex-direction:column;align-items:center;padding:5px!important;min-width:48px;gap:4px}.yl-colors button span{width:28px;height:22px;border-radius:5px;background:var(--swatch);display:block;border:1px solid #888}.yl-colors small{font-size:11px}
.yl-park{border:1px solid #9dc7a3;border-radius:18px;background:#e4f4da;color:#183c34;overflow:hidden;margin:10px 0}.yl-park-field{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:14px}.yl-park-cell{display:flex;align-items:center;justify-content:center;font-size:clamp(24px,4vw,42px);min-height:76px;background:#d1eac7;border-radius:16px}.yl-difference{display:grid;grid-template-columns:1fr 1fr;gap:12px}.yl-sequence{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:10px;margin:12px 0}.yl-sequence>div{background:var(--lav);border:1px solid var(--line);border-radius:16px;padding:10px;text-align:center;position:relative}.yl-sequence .yl-photo{min-height:80px;font-size:37px}.yl-sequence small{display:block;font-size:13px}.yl-odd{display:grid;gap:7px;margin:12px 0}.yl-odd>div{background:var(--lav);border-radius:14px;display:flex;align-items:center;gap:12px;padding:8px;flex-wrap:wrap}.yl-odd>div>div{display:flex;flex-wrap:wrap;gap:8px}.yl-odd .yl-photo{background:var(--card);border-radius:12px;width:72px;padding:6px}.yl-exchange{display:grid;grid-template-columns:1fr 1fr;gap:12px}.yl-exchange>div{background:var(--lav);padding:12px;display:grid;gap:7px;border-radius:14px}
.yl-bottom{margin-top:14px;justify-content:flex-end}.yl-result{text-align:center;margin:12px 0}.yl-result-flower{font-size:48px}.yl-score{font-size:56px;line-height:1.2;font-weight:800;color:var(--rose)}.yl-score span{font-size:23px;color:var(--soft)}.yl-center{justify-content:center;margin-top:15px}.yl-shields{font-size:30px;letter-spacing:2px}.yl-faint{opacity:.18}.yl-reviewtitle{margin-top:22px}.yl-review-item{display:flex;gap:12px;padding:14px!important;margin:10px 0;box-shadow:0 0 0 1px var(--line)}.yl-review-item>div{flex:1}.yl-review-item b,.yl-mist b{display:block}.yl-answer b{display:inline}.yl-review-item small,.yl-mist small{display:block;color:var(--soft);font-size:13px}.yl-review-item p,.yl-mist p{margin:5px 0;font-size:16px;overflow-wrap:anywhere}.yl-mark{align-self:flex-start;display:grid;place-items:center;border-radius:50%;width:32px;height:32px;font-weight:800;background:var(--lav);flex:none}.yl-mark.ok,.yl-answer{color:var(--ok)}.yl-mark.bad{color:var(--bad)}.yl-transcript{margin:15px 0}.yl-transcript summary{cursor:pointer;font-weight:700}
.yl-flash{text-align:center;max-width:640px;margin:auto;padding:24px!important}.yl-flashart{font-size:94px;padding:10px;line-height:1.3}.yl-flash h2{margin:0}.yl-vocgrid{margin-top:20px}.yl-vocgrid button{font-size:14px!important;text-align:left}.yl-mist{display:flex;align-items:center;gap:12px;justify-content:space-between;margin:10px 0;padding:14px!important}.yl-empty{text-align:center;padding:25px!important}.yl-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0}.yl-stats .card{padding:15px!important}.yl-stats strong{display:block;font-size:32px;color:var(--rose)}.yl-stats small{font-size:13px;color:var(--soft)}.yl-history{border:1px solid var(--line);border-radius:15px;overflow:hidden}.yl-history>div{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px;border-bottom:1px solid var(--line);font-size:15px}.yl-history small{display:block;color:var(--soft);font-size:13px}
@media(max-width:960px){.yl-paper-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){#youngRoot{scroll-margin-top:65px}.yl-paper-grid,.yl-stats{grid-template-columns:1fr}.yl-heroart{display:none}.yl-head{align-items:flex-start}.yl-head .yl-levels{width:100%}.yl-levels button{flex:1}.yl-nav button{flex:1 1 calc(50% - 7px)}.yl-scene-grid{grid-template-columns:repeat(3,minmax(0,1fr));padding:7px;gap:6px}.yl-person{min-height:95px!important}.yl-shirt{font-size:27px;min-width:34px}.yl-object{font-size:27px}.yl-image-grid,.yl-wordbank{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.yl-three{grid-template-columns:repeat(3,minmax(0,1fr))}.yl-dialogue{grid-template-columns:1fr}.yl-story-section{display:block}.yl-story-icon{margin-bottom:7px}.yl-park-field{grid-template-columns:repeat(2,minmax(0,1fr));padding:6px;gap:5px}.yl-park-cell{min-height:52px;font-size:24px}.yl-difference{gap:6px}.yl-difference .yl-shirt{font-size:17px;min-width:24px;padding:2px}.yl-odd .yl-photo{width:57px;font-size:29px}.yl-exchange{font-size:14px;gap:6px}.yl-mist{align-items:flex-start;flex-direction:column}.yl-bottom button{flex:1}.yl-runhead b{font-size:16px}}
`;
document.head.append(style);
if(active())openRoute();
})();
