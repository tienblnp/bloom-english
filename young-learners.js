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
let recordedPlayer=null,recordedResolve=null,recordedTimer=null,recordingIndex={},examinerIndex={},examinerPending=false,examinerLoaded=false,recordingLoaded=false,recordingLoading=false,mediaStatus='',recordedFailure='',usingDevice=false;
const recordingKey=(l,n,i)=>l+'-'+pad(n)+'-'+(i+1);
function availableRecording(l=level,n=setNo,i=run?.part||0){const k=recordingKey(l,n,i);return recordingIndex[k]?.file||''}
function stopRecorded(){if(recordedTimer){clearTimeout(recordedTimer);recordedTimer=null}if(recordedPlayer){recordedPlayer.pause();recordedPlayer.onended=recordedPlayer.onerror=recordedPlayer.ontimeupdate=recordedPlayer.onplaying=recordedPlayer.onwaiting=recordedPlayer.onstalled=null;recordedPlayer=null}if(recordedResolve){const r=recordedResolve;recordedResolve=null;r('stopped')}mediaStatus=''}
function stop(){token++;playing=false;usingDevice=false;stopRecorded();try{window.BLOOM_TTS?.stop()}catch(e){}}
async function loadExaminer(){if(examinerLoaded||examinerPending||typeof fetch!=='function')return;examinerPending=true;try{const r=await fetch('/audio/young/examiner/index.json',{cache:'no-cache'});if(!r.ok)return;const j=await r.json();for(const [text,x] of Object.entries(j.files||{}))if(x?.language==='en-GB'&&/^\/audio\/young\/examiner\/[a-f0-9]{20}\.mp3$/.test(x.file))examinerIndex[text]=x.file;examinerLoaded=true;if(active()&&!playing&&!(run&&!run.done))render()}catch(e){}finally{examinerPending=false}}
async function loadRecordings(){loadExaminer();if(recordingLoading||recordingLoaded||typeof fetch!=='function')return;recordingLoading=true;try{const r=await fetch('/audio/young/index.json',{cache:'no-cache'});if(!r.ok)throw Error('missing index');const j=await r.json();const files={};for(const [k,x] of Object.entries(j.files||{})){if(/^(movers|flyers)-[0-9]{2}-[1-5]$/.test(k)&&x&&typeof x.file==='string'&&/^\/audio\/young\/[a-z0-9-]+\.mp3$/.test(x.file))files[k]=x}recordingIndex=files;recordingLoaded=Object.keys(files).length===200;if(active()&&!playing&&!(run&&!run.done)){labItem=null;render()}}catch(e){}finally{recordingLoading=false}}
// Refresh an incomplete inventory without interrupting a child's active paper.
setInterval(()=>{if(active()&&!(run&&!run.done)&&(!recordingLoaded||!examinerLoaded))loadRecordings()},60000);
function playRecorded(url,rate,startAt=0,reuse=null,stopAt=null){return new Promise(resolve=>{try{
 const a=reuse||new Audio();recordedPlayer=a;let done=false,lastTime=-1;
 const clearWatch=()=>{if(recordedTimer){clearTimeout(recordedTimer);recordedTimer=null}};
 const finish=r=>{if(done)return;done=true;clearWatch();a.onended=a.onerror=a.ontimeupdate=a.onplaying=a.onwaiting=a.onstalled=null;if(recordedPlayer===a){recordedPlayer=null;recordedResolve=null}resolve(r)};
 const arm=()=>{if(done||recordedPlayer!==a)return;clearWatch();recordedTimer=setTimeout(()=>{a.pause();finish('fail')},20000)};
 recordedResolve=finish;a.preload='auto';if(a._bloomSource!==url){a.src=url;a._bloomSource=url}a.playbackRate=rate;if(startAt>0){try{a.currentTime=startAt}catch(e){a.addEventListener('loadedmetadata',()=>{a.currentTime=startAt},{once:true})}}
 a.onplaying=()=>{clearWatch();mediaStatus=''};a.onwaiting=arm;a.onstalled=arm;
 a.onended=()=>finish('end');a.onerror=()=>finish('fail');
 a.ontimeupdate=()=>{if(stopAt!==null&&a.currentTime>=stopAt){a.pause();finish('end');return}if(a.currentTime>lastTime){lastTime=a.currentTime;clearWatch()}const el=root.querySelector('[data-audioprogress]');if(el&&Number.isFinite(a.duration))el.textContent=Math.floor(a.currentTime/60)+':'+pad(Math.floor(a.currentTime%60))+' / '+Math.floor(a.duration/60)+':'+pad(Math.floor(a.duration%60))};
 arm();const p=a.play();if(p&&p.catch)p.catch(()=>finish('fail'))
 }catch(e){if(recordedResolve)recordedResolve('fail');else{recordedPlayer=null;resolve('fail')}}})}


function clock(){if(!run?.deadline||run.done)return '';const sec=Math.max(0,Math.ceil((run.deadline-Date.now())/1000));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function updateClock(){if(!run||!run.deadline||run.done)return;const el=root.querySelector('[data-clock]');if(el)el.textContent=clock();if(Date.now()>=run.deadline){finish(true)}}
setInterval(updateClock,500);
function setLevel(l){if(!D[l])return;if(run&&!run.done&&!confirm(L('Đổi cấp độ? Bài đang làm được lưu để tiếp tục sau.','Change level? Unfinished work will be saved.')))return;draftSave();clearMedia();stop();run=null;labItem=wordItem=null;offlineStatus='';offlineCached=0;level=store.level=l;setNo=validSet(l,store.sets[l]);tab='home';vi=0;flipped=false;grammarAnswers={};grammarResult=false;save();render()}
function setSet(n){n=validSet(level,n);if(n===setNo)return;if(run&&!run.done&&!confirm(L('Đổi bộ đề? Bài đang làm được lưu để tiếp tục sau.','Change set? Unfinished work will be saved.'))){render();return}draftSave();clearMedia();stop();run=null;offlineStatus='';offlineCached=0;setNo=n;store.sets[level]=n;tab=tab==='run'?'home':tab;vi=0;flipped=false;save();render(true)}
function start(p,i,mode){
 if(!papers.includes(p)||!data()[p][i])return;
 if(run&&!run.done&&!confirm(L('Bắt đầu bài mới? Bài hiện tại được lưu; nếu luyện lại đúng bài, bản nháp sẽ được thay thế.','Start a new paper? Current work is saved; a new attempt at the same task replaces its draft.')))return;
 draftSave();clearMedia();stop();tab='run';run={paper:p,mode,parts:mode==='mock'?data()[p].map((_,j)=>j):[i],part:i,answers:{},marks:{},plays:{},chosen:0,done:false,deadline:mode==='mock'?Date.now()+data().times[p]*60000:null,uid:Date.now()+'-'+Math.random().toString(36).slice(2,8)};
 draftSave();render(true);
}
function navigate(i){if(!run||!run.parts.includes(i))return;mediaStop();stop();run.part=i;run.chosen=0;draftSave();render(true)}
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
 mediaStop();stop();draftRemove();run.done=true;run.timeout=timeout;run.date=new Date().toISOString();run.deadline=null;persist();render(true);
}
function resultMark(k,mark){
 if(!run?.done)return;const row=compute().rows.find(r=>r.k===k);if(!row||row.q.kind!=='open')return;
 run.marks[k]=mark;persist();render();
}
function resultBadge(n,total){const b=total?Math.max(0,Math.min(5,Math.round(n/total*5))):0;return '🛡️'.repeat(b)+'<span class="yl-faint">'+'🛡️'.repeat(5-b)+'</span>'}
function home(){
 const d=data(),recent=store.history.filter(scoped),done=new Set(recent.flatMap(x=>x.parts.map(i=>id(x.paper,i))));
 return draftsView()+dailyView()+offlineView()+`<div class="card yl-audio-coverage" style="margin-bottom:12px"><b>🎧 ${L('Audio AI Anh-Anh','British English AI audio')}</b><p class="muted" style="margin:6px 0">${Object.keys(recordingIndex).filter(k=>k.startsWith(level+'-')).length}/100 ${L('Part có MP3 ghi sẵn cho cấp độ này.','Parts with recorded MP3 for this level.')} ${L('Các Part chưa có MP3 vẫn luyện được với giọng thiết bị.','Parts not yet recorded remain playable with device voices.')}</p><p class="muted">${Object.keys(examinerIndex).length?L('Có '+Object.keys(examinerIndex).length+' câu giám khảo MP3 dùng chung hai cấp.','Includes '+Object.keys(examinerIndex).length+' shared recorded examiner prompts.'):''}</p><div class="yl-progress"><i style="width:${Object.keys(recordingIndex).filter(k=>k.startsWith(level+'-')).length}%"></i></div></div><div class="yl-hero"><div><p class="yl-kicker">CAMBRIDGE YOUNG LEARNERS · ${d.level}</p><h2>${E(d.name)}</h2><p class="yl-theme-name">${E(L(d.titleVi,d.title))} · ${setLabel()}</p><p>${L('Học từng phần, làm đề thử và tự tin bước vào phòng thi.','Practise each part, take a mock paper and feel ready for your exam.')}</p><div class="yl-pills"><span>🎧 25 ${L('câu','questions')}</span><span>${data().listen.filter((_,i)=>availableRecording(level,setNo,i)).length}/5 MP3</span><span>📖 ${total('read')} ${L('câu','questions')}</span><span>🎤 4 Parts</span></div></div><div class="yl-heroart" aria-hidden="true"><span>🌼</span><span>📚</span><span>🦋</span></div></div><div class="yl-section-title"><h3>${L('Luyện tập theo từng kỹ năng','Practise by skill')}</h3><span class="muted">${done.size}/${papers.reduce((n,p)=>n+d[p].length,0)} Parts</span></div><div class="yl-paper-grid">${papers.map(p=>{
 const count=d[p].length,t=p==='speak'?(level==='movers'?'5–7':'7–9'):d.times[p],countText=p==='speak'?'4 Parts':count+' Parts · '+total(p)+' '+L('câu','questions');
 return `<article class="yl-paper card"><div class="yl-paper-title"><span class="yl-skill-icon">${titles[p][0]}</span><div><h3>${E(titles[p][1])}</h3><div class="muted">${countText} · ${t} ${L('phút','min')}</div></div></div><div class="yl-parts">${d[p].map((part,i)=>`<button class="yl-part" data-action="start" data-paper="${p}" data-part="${i}" data-mode="practice"><span><b>Part ${i+1}</b> · ${E(L(part.vi,part.title))}${p==='listen'&&availableRecording(level,setNo,i)?' <small class="yl-rec-label">MP3</small>':''}</span><span class="yl-part-check">${done.has(id(p,i))?'✓':'›'}</span></button>`).join('')}</div><button class="yl-primary" data-action="start" data-paper="${p}" data-part="0" data-mode="mock">${p==='speak'?L('Thi nói thử','Speaking mock'):p==='listen'?L('Thi nghe thử · 2 lượt/Part','Listening mock · 2 plays/Part'):L('Thi thử cả bài','Full timed paper')}</button></article>`
 }).join('')}</div><div class="yl-note"><b>${L('20 bộ đề luyện tập','20 practice sets')}</b> · ${L('Mỗi cấp độ có 20 bộ đề tự soạn theo chủ đề, đủ các Part theo định dạng Cambridge thi trên giấy. Bộ 2–20 được tạo từ ngân hàng tình huống và từ vựng; không phải đề thi chính thức. Part có nhãn MP3 dùng audio AI ghi sẵn; các Part còn lại dùng giọng đọc thiết bị. Các bài viết và nói mở cần phụ huynh đánh giá.','Twenty themed practice sets per level, based on the Cambridge paper-based format. Sets 2–20 are generated from original topic and vocabulary banks, not official tests. Parts marked MP3 use pre-rendered AI speech; other Parts use device voices. Open writing and speaking need parent review.')} <a href="${E(d.official)}" target="_blank" rel="noopener">${L('Định dạng chính thức','Official format')}</a></div>`;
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
 ${q.kind==='person'||q.kind==='match'?selectLetters(q,a,k,p):q.kind==='colour'||q.kind==='write'?colorInputs(q,a,k,p):q.kind==='open'?(run.paper==='speak'?`<div class="row"><button class="soft" data-action="say" data-text="${E(q.prompt)}">🔊 ${L('Nghe câu hỏi','Listen to question')}${examinerIndex[q.prompt]?' · MP3':''}</button><button class="${a?'yl-option chosen':'yl-option'}" data-action="spoken" data-key="${k}" aria-pressed="${!!a}">${a?'✓ ':''}${L('Con đã nói xong','I have answered aloud')}</button>${q.examiner&&a?`<button class="soft" data-action="say" data-text="${E(q.examiner)}">🔊 ${L('Nghe câu trả lời','Hear examiner reply')}</button>`:''}</div>`:`<textarea data-answer="${k}" rows="${p.kind==='writingstory'?5:2}" spellcheck="false" aria-label="${E(q.prompt)}" placeholder="${L('Viết bằng tiếng Anh','Write in English')}">${E(a||'')}</textarea>${p.kind==='writingstory'?`<small data-wordcount="${k}">${String(a||'').trim().split(/\s+/).filter(Boolean).length} words · 20+</small>`:''}`):inputChoice(q,a,k)}
 ${q.kind==='open'&&run.paper==='speak'?audioControls(k):q.kind==='open'&&run.paper==='read'&&run.mode==='practice'?writingControl(k,p,q,a):''}</div>`;
}
function voiceList(){try{return window.BLOOM_TTS?.voices?.()||[]}catch(e){return []}}
function audioSettings(rec=false){
 if(rec)return run?.mode==='mock'?'':`<details class="yl-audio-settings"><summary>🎙️ ${L('Tốc độ luyện nghe','Practice playback speed')}</summary><label>${L('Tốc độ','Speed')} <select data-audio="speed"><option value="natural" ${store.audio.speed!=='slow'?'selected':''}>${L('Tự nhiên','Natural')}</option><option value="slow" ${store.audio.speed==='slow'?'selected':''}>${L('Chậm','Slow')}</option></select></label><p class="muted">${L('Audio AI ghi sẵn, không phụ thuộc giọng đọc trên thiết bị.','Recorded AI speech, independent of device voices.')}</p></details>`;
 const vs=voiceList(),a=store.audio,accent=a.accent||'en-GB',speed=a.speed||'natural';
 return `<details class="yl-audio-settings"><summary>🎙️ ${L('Giọng đọc & tốc độ','Voice & speed')}</summary><div class="yl-settings-grid"><label>${L('Giọng ưu tiên','Preferred accent')}<select data-audio="accent"><option value="en-GB" ${accent==='en-GB'?'selected':''}>${L('Anh-Anh','British English')}</option><option value="en-US" ${accent==='en-US'?'selected':''}>${L('Anh-Mỹ','American English')}</option><option value="auto" ${accent==='auto'?'selected':''}>${L('Tự động','Automatic')}</option></select></label><label>${L('Tốc độ luyện tập','Practice speed')}<select data-audio="speed"><option value="slow" ${speed==='slow'?'selected':''}>${L('Chậm','Slow')}</option><option value="natural" ${speed==='natural'?'selected':''}>${L('Tự nhiên','Natural')}</option></select></label>${[0,1].map(i=>`<label>${i===0?L('Giọng 1','Voice 1'):L('Giọng 2','Voice 2')}<select data-audio="voice${i}"><option value="">${L('Tự chọn giọng rõ, tự nhiên nhất','Automatically choose a natural voice')}</option>${vs.map(v=>`<option value="${E(v.name)}" ${a.voices?.[i]===v.name?'selected':''}>${E(v.name)} (${E(v.lang)})</option>`).join('')}</select></label>`).join('')}</div><p class="muted">${L('Audio MP3 (nếu có) dùng giọng đã ghi sẵn. Các tùy chọn giọng chỉ dùng khi chưa có MP3. Bài thi thử dùng tốc độ mặc định và tự động phát hai lượt mỗi Part.','Recorded MP3 (where available) uses fixed voices. Voice preferences apply only to device-voice fallback. Mock papers use the default rate and automatically play twice per Part.')}</p><button class="soft" data-action="testvoice">🔊 ${L('Nghe thử hai giọng','Test both voices')}</button></details>`
}
function audioOpts(isMock=false){const flag=store.audio.speed==='slow'&&!isMock;return {rate:flag?.82:level==='movers'?.91: .96,accent:store.audio.accent||'en-GB',voiceNames:store.audio.voices||[],natural:true,preferDevice:true,gap:350}}
function audioToolbar(p){
 if(run.paper!=='listen')return '';
 const count=run.plays[run.part]||0,limit=run.mode==='mock'&&count>=2,rec=availableRecording(),failed=recordedFailure===recordingKey(level,setNo,run.part);
 return `<div class="yl-audio"><div><b>🎧 ${L('Nghe bài','Listen to the recording')}</b><small>${usingDevice?L('Giọng thiết bị dự phòng (không phải MP3)','Backup device voice (not MP3)'):rec?recordingIndex[recordingKey(level,setNo,run.part)]?.status==='pilot'?L('🎙️ Audio AI Anh-Anh ghi sẵn (MP3 · bản thử)','🎙️ Recorded British English AI audio (MP3 · pilot)'):L('🎙️ Audio AI Anh-Anh ghi sẵn (MP3)','🎙️ Recorded British English AI audio (MP3)'):L('Giọng đọc thiết bị (chưa có MP3 cho Part này)','Device voice (MP3 not available for this Part yet)')}</small><small data-audioprogress>${mediaStatus}</small><small>${run.mode==='mock'?L('Đã nghe '+count+'/2 lần · tự động phát hai lượt',count+'/2 plays used · automatic second play'):L('Luyện tập: có thể nghe lại không giới hạn','Practice: replay as often as you like')}</small></div><button class="yl-primary" data-action="audio" ${playing||limit?'disabled':''}>${playing?L('Đang phát…','Playing…'):'▶ '+(run.mode==='mock'?L(count?'Nghe lượt còn lại':'Bắt đầu 2 lượt nghe',count?'Play remaining pass':'Start both passes'):L('Nghe','Play'))}</button><button class="ghost" data-action="stop" ${playing?'':'disabled'}> ${L('Dừng','Stop')}</button></div>${failed&&!playing&&!limit&&rec&&window.BLOOM_TTS?`<div class="yl-note" role="status">${L('MP3 chưa tải được. Bấm Nghe để thử lại, hoặc dùng giọng đọc dự phòng nếu mạng yếu.','The MP3 could not load. Press Play to retry, or use the backup device voice if the connection is weak.')} <button class="soft" data-action="audio-fallback">🔊 ${L('Nghe bằng giọng thiết bị','Play backup device voice')}</button></div>`:''}${audioSettings(!!rec)}`;
}
function runPage(){
 if(run.done)return resultPage();
 const p=current(),n=run.parts.length,idx=run.parts.indexOf(run.part),timer=clock(),all=expected();
 return `<div class="yl-runhead"><button class="ghost" data-action="home">‹ ${L('Danh sách bài','All papers')}</button><div><b> ${E(data().name)} · ${setLabel()} · ${paperName(run.paper)}</b><div class="muted">${run.mode==='mock'?L('Thi thử','Mock paper'):L('Luyện từng Part','Part practice')}</div></div>${timer?`<span class="yl-clock" data-clock aria-label="${L('Thời gian còn lại','Time remaining')}">${timer}</span>`:''}</div><div class="yl-progressline"><div class="yl-progress"><i style="width:${Math.round(answered()/all*100)}%"></i></div><b data-answercount>${answered()}/${all}</b></div>
 ${n>1?`<div class="yl-parttabs" role="group" aria-label="Parts">${run.parts.map(i=>`<button data-action="part" data-index="${i}" aria-pressed="${i===run.part}" class="${i===run.part?'chosen':'ghost'}">Part ${i+1}</button>`).join('')}</div>`:''}
 <div class="yl-task card"><div class="yl-tasktop"><div><p class="yl-kicker">PART ${run.part+1}</p><h3>${E(p.title)}</h3><p class="muted">${E(L(p.vi,p.title))}</p></div><span class="yl-count">${p.questions.length} ${L('câu','tasks')}</span></div><p class="yl-instruction" lang="en">${E(p.instruction)}</p>${p.exampleText?`<div class="yl-example">${E(p.exampleText)}${run.paper==='listen'&&run.part===3?'<div class="row yl-example-pictures" lang="en"><span>🐕 A. dog</span><strong>🐈 B. cat ✓</strong><span>🐇 C. rabbit</span></div>':''}</div>`:''}
 ${run.mode==='mock'?mockNotice():''}${audioToolbar(p)}${run.paper==='listen'&&run.mode==='practice'?`<details class="yl-transcript"><summary>${L('Xem lời thoại để luyện lại','Show practice transcript')}</summary><p class="muted" lang="en">${p.audio.map(r=>E(r.t)).join('<br>')}</p></details>`:''}${partVisual(p)}<div class="yl-questions">${p.questions.map((q,j)=>question(p,q,j)).join('')}</div></div>
 <div class="yl-bottom"><button class="ghost" data-action="part" data-index="${run.parts[idx-1]??''}" ${idx===0?'disabled':''}>‹ ${L('Part trước','Previous Part')}</button>
 ${idx<n-1?`<button class="yl-primary" data-action="part" data-index="${run.parts[idx+1]}">${L('Part tiếp','Next Part')} ›</button>`:''}<button class="${idx===n-1?'yl-primary':'soft'}" data-action="finish">${L('Nộp bài','Submit')}</button></div>`;
}
function resultPage(){
 const {rows,stats}=compute(),scored=stats.assessed,all=stats.total,approx=scored===all;
 return `<div class="yl-result card"><div class="yl-result-flower">🌸</div><h3>${run.timeout?L('Hết giờ! Bài đã được nộp','Time is up! Paper submitted'):L('Hoàn thành bài luyện!','Practice complete!')}</h3><p> ${E(data().name)} · ${setLabel()} · ${paperName(run.paper)}</p><div class="yl-score">${stats.correct}<span> / ${scored}</span></div><p>${L('câu đạt trong số câu đã chấm','correct out of assessed tasks')}${stats.pending?' · '+stats.pending+' '+L('câu cần phụ huynh chấm','need parent review'):''}</p>
 ${run.mode==='mock'&&approx?`<div class="yl-shields">${resultBadge(stats.correct,all)}</div><small>${L('Khiên minh hoạ theo tỉ lệ đúng, không phải quy đổi điểm Cambridge.','Illustrative shields based on task accuracy, not official Cambridge scoring.')}</small>`:''}
 <div class="row yl-center"><button class="yl-primary" data-action="home">${L('Về danh sách bài','Back to papers')}</button><button class="ghost" data-action="retry">${L('Làm lại','Try again')}</button>${run.mode==='mock'&&run.paper!=='speak'?`<button class="soft" data-action="nextpaper">${L('Thi kỹ năng kế tiếp','Next mock paper')}</button>`:''}</div></div>
 <h3 class="yl-reviewtitle">${L('Xem đáp án và tự đánh giá','Review answers and assess')}</h3>${rows.map(({i,j,k,p,q,a,ok})=>`<article class="yl-review-item card"><span class="yl-mark ${ok===true?'ok':ok===false?'bad':'pending'}">${ok===true?'✓':ok===false?'×':'?'}</span><div><small>Part ${i+1} · Question ${j+1}</small><b>${E(q.prompt)}</b><p>${L('Câu trả lời: ','Your answer: ')}${E(valueText(q,a,p))}</p><p class="yl-answer"><b>${q.kind==='open'?L('Gợi ý: ','Model: '):L('Đáp án: ','Answer: ')}</b>${E(feedbackAnswer(q,p))}</p>${explanation(q,p,j)}${run.paper==='listen'?reviewClip(level,setNo,i,j):''}${run.paper==='speak'&&q.kind==='open'?audioControls(k,true):run.paper==='read'&&q.kind==='open'?writingFeedback(k,p,q,a):''}${q.kind==='open'?`<p class="muted">${E(q.check)}</p><div class="row"><button class="yl-option ${run.marks[k]==='yes'?'chosen':''}" data-action="mark" data-key="${k}" data-value="yes">${L('✓ Đạt','✓ Meets criteria')}</button><button class="yl-option ${run.marks[k]==='no'?'chosen':''}" data-action="mark" data-key="${k}" data-value="no">${L('Cần luyện thêm','Needs practice')}</button></div>`:''}</div></article>`).join('')}
 ${run.paper==='listen'?`<details class="yl-transcript card"><summary>${L('Xem lời thoại bài nghe','Listening transcripts')}</summary>${run.parts.map(i=>`<h4>Part ${i+1}</h4><p>${data().listen[i].audio.map(x=>E(x.t)).join('<br>')}</p>`).join('')}</details>`:''}`;
}
function vocab(){
 const w=data().vocab[vi],known=store.vocab[level]||[],is=known.includes(w[0]);
 return `<div class="yl-section-title"><h3>${L('Thẻ từ vựng','Vocabulary flashcards')}</h3><span class="muted">${data().vocab.filter(x=>known.includes(x[0])).length}/${data().vocab.length} ${L('đã nhớ','learned')}</span></div><div class="yl-flash card"><span class="yl-kicker">${vi+1} / ${data().vocab.length}</span><div class="yl-flashart">${E(w[1])}</div><h2>${E(flipped?w[2]:w[0])}</h2><p class="muted">${E(flipped?w[0]:L('Bấm lật thẻ để xem nghĩa','Flip the card to see the meaning'))}</p><div class="row yl-center"><button class="soft" data-action="say" data-text="${E(w[0])}">🔊 ${L('Nghe từ','Hear word')}</button><button class="yl-primary" data-action="flip">${L('Lật thẻ','Flip card')}</button><button class="ghost" data-action="known">${is?'✓ ':''}${is?L('Đã nhớ','Learned'):L('Con đã nhớ','I know it')}</button></div></div><div class="row yl-center"><button class="ghost" data-action="prevvoc">‹ ${L('Từ trước','Previous')}</button><button class="yl-primary" data-action="nextvoc">${L('Từ tiếp','Next')} ›</button></div><div class="yl-wordbank yl-vocgrid">${data().vocab.map((x,i)=>`<button class="ghost" data-action="voc" data-index="${i}" aria-pressed="${i===vi}">${E(x[1])} ${E(x[0])} ${known.includes(x[0])?'✓':''}</button>`).join('')}</div>`;
}
function progressNav(){return `<div class="yl-subnav"><button class="${tab==='parent'?'chosen':'ghost'}" data-action="tab" data-value="parent">👪 ${L('Phụ huynh','Parent')}</button><button class="${tab==='progress'?'chosen':'ghost'}" data-action="tab" data-value="progress">📈 ${L('Tiến độ','Progress')}</button><button class="${tab==='mistakes'?'chosen':'ghost'}" data-action="tab" data-value="mistakes">📕 ${L('Sổ lỗi sai','Mistake notebook')}</button></div>`}
function mistakes(){
 const items=Object.values(store.mistakes).filter(x=>x.level===level&&(mistakeScope==='all'||scoped(x))).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return `<h3>${L('Sổ lỗi sai của bé','My mistake notebook')} · ${items.length}</h3><div class="yl-subnav"><button data-action="mistake-scope" data-value="all" class="${mistakeScope==='all'?'chosen':'ghost'}">${L('Tất cả bộ đề','All sets')}</button><button data-action="mistake-scope" data-value="this" class="${mistakeScope==='this'?'chosen':'ghost'}">${setLabel()}</button></div><p class="muted">${L('Làm lại Part để sửa lỗi. Câu đúng sẽ tự được gỡ khỏi sổ.','Retry the Part to fix mistakes. Correct answers leave the notebook.')}</p>${items.length?items.map(x=>{
 const p=SETS[level][setOf(x)-1]?.[x.paper]?.[x.part],q=p?.questions[x.index];if(!q)return '';
 return `<div class="yl-mist card"><div><small>${L('Bộ','Set')} ${pad(setOf(x))} · ${paperName(x.paper)} · Part ${x.part+1}</small><b>${E(q.prompt)}</b><p>${L('Đã trả lời: ','Answered: ')}${E(valueText(q,x.answer,p))}</p><p class="yl-answer">${L('Đáp án: ','Answer: ')}${E(feedbackAnswer(q,p))}</p>${explanation(q,p,x.index)}${x.paper==='listen'?reviewClip(level,setOf(x),x.part,x.index):''}</div>${practiceButton(x.paper,x.part,setOf(x),L('Luyện lại','Retry'))}</div>`;
 }).join(''):`<div class="card yl-empty">🌷 <b>${L('Chưa có lỗi sai','No mistakes yet')}</b><p>${L('Bắt đầu một bài luyện nhé!','Start a practice Part!')}</p></div>`}`;
}
function progress(){
 const all=store.history.filter(x=>x.level===level),h=all.filter(scoped),covered=new Set(all.filter(x=>x.mode==='mock').map(x=>setOf(x)+'-'+x.paper)),complete=SETS[level].filter(s=>papers.every(p=>covered.has(s.id+'-'+p))).length,mock=papers.map(p=>h.find(x=>x.paper===p&&x.mode==='mock'));
 return `${dailyView()}<h3>${L('Tiến độ riêng của bé','My learning progress')}</h3><div class="yl-stats">${papers.map(p=>{const a=all.filter(x=>x.paper===p),n=a.reduce((sum,x)=>sum+x.assessed,0),c=a.reduce((sum,x)=>sum+x.correct,0),pct=n?Math.round(c/n*100):null;return `<div class="card"><b>${paperName(p)}</b><strong>${pct===null?'—':pct+'%'}</strong><small>${a.length} ${L('lượt luyện toàn cấp độ','attempts across the level')}</small><p class="muted">${allMistakes().filter(x=>x.paper===p).length} ${L('câu còn sai','unresolved mistakes')}</p></div>`}).join('')}</div><p class="muted">${L('Tỉ lệ trên toàn bộ các lượt đã chấm; không phải điểm thi chính thức.','Accuracy over all assessed attempts, not official exam scores.')}</p><div class="yl-summary card"><div><strong>${complete}/${SETS[level].length}</strong><span>${L('Bộ đã thi đủ 3 kỹ năng','Sets with all 3 mock papers')}</span></div><div><strong>${all.length}</strong><span>${L('Lượt luyện toàn cấp độ','Attempts across the level')}</span></div></div><h4>${setLabel()} · ${E(L(data().titleVi,data().title))}</h4><div class="yl-stats">${papers.map((p,i)=>{const m=mock[i],pc=h.filter(x=>x.paper===p);return `<div class="card"><b>${paperName(p)}</b><strong>${m?m.correct+'/'+m.assessed:'—'}</strong><small>${m?L('Đề thi thử gần nhất','Latest mock paper'):L('Chưa thi thử','No mock yet')}</small>${m&&m.assessed===m.total?`<div>${resultBadge(m.correct,m.total)}</div>`:''}<p class="muted">${pc.length} ${L('lượt luyện','attempts')}</p></div>`}).join('')}</div><p class="muted">${L('Khiên chỉ là minh hoạ theo tỉ lệ câu đã đạt. Cambridge có cách chấm riêng. Tiến độ lưu riêng trên trình duyệt này, không cộng XP hoặc đồng bộ với tài khoản B2–C1.','Shields are illustrative, based on task accuracy. Cambridge uses its own marking. Progress is stored separately on this browser and does not change adult XP or sync.')}</p><h3>${L('Lịch sử','History')}</h3>${h.length?`<div class="yl-history">${h.map(x=>`<div><span>${paperName(x.paper)} · ${x.mode==='mock'?L('Thi thử','Mock'):x.parts.map(i=>'Part '+(i+1)).join(', ')}<small>${new Date(x.date).toLocaleDateString(B.lang()==='en'?'en-GB':'vi-VN')}</small></span><b>${x.correct}/${x.assessed}${x.assessed<x.total?' · '+L('chờ chấm','pending'):''}</b></div>`).join('')}</div>`:`<p class="muted">${L('Chưa có bài hoàn thành.','No completed practice yet.')}</p>`}`;
}
/* Compact extra practice for Young Learners, independent of adult courses. */
const topicLessons=[
 {name:'Present simple & continuous',vi:'Hiện tại đơn và hiện tại tiếp diễn',hint:'Dùng hiện tại đơn cho thói quen (every day); dùng am/is/are + V-ing cho việc đang diễn ra (now).',hintEn:'Use the present simple for habits and be + -ing for actions happening now.',m:[
 ['Tom ___ to school every day.','goes',['go','goes','is going'],'Tom là ngôi thứ ba số ít; every day chỉ thói quen.'],
 ['Look! Lucy ___ a picture.','is drawing',['draws','drawing','is drawing'],'Look! chỉ hành động đang diễn ra; Lucy + is + drawing.'],
 ['My friends ___ football on Sundays.','play',['play','plays','playing'],'My friends là số nhiều; dùng động từ nguyên mẫu.'],
 ['I ___ my homework right now.','am doing',['do','am doing','does'],'right now: đang làm; I + am + doing.']],
 f:[
 ['Dad usually cooks, but today Mum ___ dinner.','is cooking',['cooks','is cooking','cook'],'today đối chiếu với usually: việc tạm thời đang diễn ra.'],
 ['Why ___ your coat? It is warm today.','are you wearing',['do you wear','are you wearing','you wearing'],'Câu hỏi về hiện tại: are + you + wearing.'],
 ['The museum ___ at ten every morning.','opens',['open','is opening','opens'],'every morning nói về giờ mở cửa thường lệ.'],
 ['I cannot talk now. I ___ for my exam.','am studying',['study','am studying','studies'],'now chỉ hoạt động đang diễn ra.']]},
 {name:'Past simple & past continuous',vi:'Quá khứ và kể chuyện',hint:'Yesterday, last week, ago thường đi với quá khứ đơn. Khi kể chuyện, was/were + V-ing mô tả việc đang xảy ra.',hintEn:'Use the past simple for finished events, and was/were + -ing for an action in progress.',m:[
 ['Yesterday we ___ to the zoo.','went',['go','went','going'],'Quá khứ của go là went.'],
 ['Last night I ___ a film.','watched',['watch','watches','watched'],'Last night là quá khứ; watch thêm -ed.'],
 ['Did you ___ a cake?','make',['made','make','making'],'Sau did dùng nguyên mẫu.'],
 ['The children ___ happy yesterday.','were',['was','were','are'],'Children là số nhiều; quá khứ của are là were.']],
 f:[
 ['I ___ my bike when it began to rain.','was riding',['rode','was riding','ride'],'Hành động đang diễn ra bị ngắt bởi began: was riding.'],
 ['While we ___ lunch, the phone rang.','were having',['have','had','were having'],'While giới thiệu hành động đang tiếp diễn.'],
 ['She ___ her ticket at home yesterday.','left',['leave','left','leaving'],'Yesterday: leave → left.'],
 ['They were walking home when they ___ a kitten.','saw',['see','saw','were seeing'],'Sự kiện xen vào dùng quá khứ đơn: saw.']]},
 {name:'Prepositions & places',vi:'Giới từ chỉ nơi chốn và thời gian',hint:'In: bên trong; on: trên bề mặt; under: bên dưới; next to: bên cạnh. At dùng giờ, on dùng ngày, in dùng tháng/mùa.',hintEn:'In: inside; on: on a surface; under: below. At for times, on for days, in for months.',m:[
 ['We meet ___ seven o’clock.','at',['in','on','at'],'Dùng at trước giờ cụ thể.'],
 ['The cat is sleeping ___ the table. It is below it.','under',['on','under','between'],'Below nghĩa là ở dưới.'],
 ['My birthday is ___ Monday.','on',['at','in','on'],'Dùng on trước ngày trong tuần.'],
 ['The book is ___ my bag.','in',['in','at','between'],'Vật bên trong túi dùng in.']],
 f:[
 ['The station is ___ the library and the shop.','between',['between','behind','above'],'Between A and B: ở giữa hai nơi.'],
 ['Walk ___ the bridge to the park.','across',['across','under','against'],'Across: đi ngang qua cầu.'],
 ['We arrived ___ the airport at noon.','at',['on','at','to'],'Arrive at dùng cho địa điểm cụ thể.'],
 ['The holiday starts ___ August.','in',['on','in','at'],'In trước tên tháng.']]},
 {name:'Comparisons',vi:'So sánh hơn và so sánh nhất',hint:'Tính từ ngắn thường thêm -er/-est; tính từ dài dùng more/most. Sau so sánh hơn là than.',hintEn:'Short adjectives take -er/-est; longer adjectives take more/most. Use than in comparisons.',m:[
 ['An elephant is ___ than a dog.','bigger',['big','bigger','biggest'],'Than cần so sánh hơn; big → bigger.'],
 ['Ben is the ___ boy in his class.','tallest',['tall','taller','tallest'],'The ... in his class: so sánh nhất.'],
 ['This book is ___ than that one.','shorter',['short','shorter','shortest'],'Than đi với shorter.'],
 ['My new bag is ___ than my old bag.','better',['good','better','best'],'Good có dạng so sánh hơn bất quy tắc: better.']],
 f:[
 ['The museum is ___ interesting than the shop.','more',['most','more','many'],'Interesting dài: more interesting than.'],
 ['This was the ___ exciting day of our trip.','most',['more','most','much'],'The most + tính từ dài: so sánh nhất.'],
 ['The blue bike is as fast ___ the red one.','as',['as','than','like'],'Cấu trúc as + adjective + as.'],
 ['My journey was ___ than yours.','worse',['bad','worst','worse'],'Bad → worse → worst.']]},
 {name:'Questions & pronouns',vi:'Từ để hỏi và đại từ',hint:'Who hỏi người, where hỏi nơi chốn, when hỏi thời gian, how many hỏi số lượng đếm được.',hintEn:'Who asks about people, where about places, when about time, how many about countable things.',m:[
 ['___ is your teacher? — Mrs Brown.','Who',['What','Who','Where'],'Mrs Brown là người.'],
 ['___ apples are there? — Five.','How many',['How old','How much','How many'],'Apples đếm được, hỏi số lượng.'],
 ['This book is mine. That book is ___.','hers',['she','her','hers'],'Đại từ sở hữu đứng một mình: hers.'],
 ['___ do you live? — In Hanoi.','Where',['When','Why','Where'],'Hanoi là địa điểm.']],
 f:[
 ['___ bag is this? — It is Jack’s.','Whose',['Who','Whose','Which'],'Whose hỏi sở hữu.'],
 ['The boy ___ won the race is my friend.','who',['which','where','who'],'Who nối mệnh đề chỉ người (the boy).'],
 ['Please give the books to ___.','them',['they','their','them'],'Sau to dùng tân ngữ: them.'],
 ['___ did you get there? — By train.','How',['How','When','Whose'],'By train chỉ cách di chuyển.']]},
 {name:'Can, must & should',vi:'Động từ khuyết thiếu',hint:'Can: có thể; must: phải; should: nên. Sau can/must/should dùng động từ nguyên mẫu.',hintEn:'Can: ability; must: obligation; should: advice. Use the base verb after these modals.',m:[
 ['Birds can ___.','fly',['fly','flies','flying'],'Sau can dùng fly.'],
 ['You ___ stop when the light is red.','must',['can','must','may'],'Đây là quy định bắt buộc: must.'],
 ['Can I ___ your pencil?','use',['uses','using','use'],'Sau can là nguyên mẫu use.'],
 ['It is cold. You should ___ a coat.','wear',['wear','wears','wearing'],'Should + wear.']],
 f:[
 ['You ___ touch the paintings in the museum. It is not allowed.','must not',['must not','should','can'],'Not allowed: không được phép, must not.'],
 ['You look tired. You ___ get some rest.','should',['should','might not','must not'],'Lời khuyên: should.'],
 ['She could ___ when she was five.','swim',['swam','swimming','swim'],'Sau could dùng nguyên mẫu.'],
 ['We ___ be late; the doors close at six.','must not',['must not','may','can'],'Không được đến muộn: must not.']]},
 {name:'Future, plans & present perfect',vi:'Dự định và trải nghiệm',hint:'Going to + động từ chỉ dự định. Will + động từ chỉ tương lai; have/has + quá khứ phân từ nói về trải nghiệm.',hintEn:'Going to + base verb for plans; will for future; have/has + past participle for experiences.',m:[
 ['We are going to ___ Grandma tomorrow.','visit',['visit','visits','visited'],'Going to + nguyên mẫu.'],
 ['I will ___ you later.','call',['calls','calling','call'],'Will + nguyên mẫu.'],
 ['Look at the clouds! It is going to ___.','rain',['rained','rain','raining'],'Going to + rain.'],
 ['What are you going to ___ on Saturday?','do',['does','did','do'],'Going to + do.']],
 f:[
 ['Have you ever ___ to London?','been',['be','went','been'],'Have + past participle: be → been.'],
 ['Mia has already ___ her homework.','finished',['finish','finished','finishing'],'Has + quá khứ phân từ: finished.'],
 ['I have ___ seen a whale.','never',['never','yesterday','ago'],'Never nói về trải nghiệm chưa từng có.'],
 ['We are going to ___ a picnic next Sunday.','have',['had','has','have'],'Going to + nguyên mẫu.']]},
 {name:'Countable & uncountable nouns',vi:'Danh từ đếm được và không đếm được',hint:'Many/how many cho danh từ đếm được số nhiều; much/how much cho không đếm được. Some và any dùng tùy loại câu.',hintEn:'Use many with countable plurals; much with uncountable nouns. Some and any depend on the sentence.',m:[
 ['There are ___ bananas in the basket.','some',['some','a','an'],'Bananas số nhiều, some phù hợp.'],
 ['Do you have ___ milk?','any',['an','any','many'],'Câu hỏi với milk không đếm được: any.'],
 ['How ___ water do you want?','much',['many','much','old'],'Water không đếm được, how much.'],
 ['I have ___ orange.','an',['a','an','some'],'Orange bắt đầu bằng âm nguyên âm: an.']],
 f:[
 ['We have very ___ eggs left.','few',['little','few','much'],'Eggs đếm được số nhiều: few.'],
 ['There is a ___ of juice on the table.','glass',['glass','many','few'],'A glass of juice là đơn vị chứa chất lỏng.'],
 ['How ___ students are in the room?','many',['much','many','little'],'Students là danh từ đếm được.'],
 ['We need a little ___ for the soup.','salt',['carrots','salt','potatoes'],'A little dùng với danh từ không đếm được.']]}
];
let grammarTopic=0,grammarAnswers={},grammarResult=false,studyFilter='listen',studyPane='vocab',mistakeScope='all';
if(!store.grammar||typeof store.grammar!=='object')store.grammar={};
function studySwitch(p){studyPane=p;render(true)}
function grammarView(){
 const t=topicLessons[grammarTopic],items=t[level==='movers'?'m':'f'],record=store.grammar[level+'-'+grammarTopic],correctN=items.filter((x,i)=>grammarAnswers[i]===x[1]).length;
 return `<div class="yl-section-title"><h3>${L('Ngữ pháp trọng tâm','Key grammar')}</h3><span class="muted">${topicLessons.filter((_,i)=>store.grammar[level+'-'+i]?.correct===4).length}/${topicLessons.length} ${L('chủ đề thành thạo','topics mastered')}</span></div><div class="yl-topicgrid">${topicLessons.map((x,i)=>`<button class="${i===grammarTopic?'chosen':'ghost'}" data-action="grammar-topic" data-index="${i}">${E(L(x.vi,x.name))}${store.grammar[level+'-'+i]?.correct===4?' ✓':''}</button>`).join('')}</div><div class="yl-study-card card"><h3>${E(L(t.vi,t.name))}</h3><p class="yl-example">${E(L(t.hint,t.hintEn))}</p>${items.map(([pr,ans,opts,why],i)=>`<div class="yl-question"><div class="yl-question-title"><span class="yl-num">${i+1}</span><b>${E(pr)}</b></div><div class="yl-options">${opts.map(o=>`<button data-action="grammar-pick" data-index="${i}" data-value="${E(o)}" class="yl-option ${grammarAnswers[i]===o?'chosen':''}" ${grammarResult?'disabled':''}>${E(o)}</button>`).join('')}</div>${grammarResult?`<div class="yl-explanation"><b>${grammarAnswers[i]===ans?'✓':'✗'} ${E(ans)}</b><p>${E(L(why,t.hintEn))}</p></div>`:''}</div>`).join('')}${grammarResult?`<b>${correctN}/${items.length} ${L('câu đúng','correct')}</b> <button class="yl-primary" data-action="grammar-reset">${L('Làm lại','Retry')}</button>`:`<button class="yl-primary" data-action="grammar-finish" ${Object.keys(grammarAnswers).length<items.length?'disabled':''}>${L('Kiểm tra đáp án','Check answers')}</button>`}</div>`
}
function studyView(){return `<div class="yl-subnav"><button class="${studyPane==='vocab'?'chosen':'ghost'}" data-action="study-pane" data-value="vocab">📚 ${L('Từ vựng','Vocabulary')}</button><button class="${studyPane==='grammar'?'chosen':'ghost'}" data-action="study-pane" data-value="grammar">✏️ ${L('Ngữ pháp','Grammar')}</button></div>${studyPane==='grammar'?grammarView():vocab()}`}
function practiceButton(p,i,set,label){return `<button class="soft" data-action="target-practice" data-paper="${p}" data-part="${i}" data-setnum="${set}">${E(label||L('Luyện ngay','Practise'))} ›</button>`}
function allMistakes(){return Object.values(store.mistakes).filter(x=>x.level===level)}
function recommended(){
 const all=allMistakes(),actual=store.history.filter(x=>x.level===level);const map=new Map();
 for(const x of all){const k=setOf(x)+'|'+x.paper+'|'+x.part;map.set(k,(map.get(k)||0)+1)}
 const ranked=[...map.entries()].sort((a,b)=>b[1]-a[1]),done=new Set(actual.flatMap(x=>x.parts.map(i=>setOf(x)+'|'+x.paper+'|'+i)));
 const results=[];for(const [k,n] of ranked){const [s,p,i]=k.split('|');if(SETS[level][Number(s)-1]?.[p]?.[+i])results.push({s:+s,p,i:+i,n});if(results.length===3)break}
 for(const p of ['listen','read','speak']){if(results.length>=3)break;const match=SETS[level].flatMap(s=>s[p].map((_,i)=>({s:s.id,p,i,n:0}))).find(x=>!done.has(x.s+'|'+p+'|'+x.i)&&!results.some(y=>y.s===x.s&&y.p===p&&y.i===x.i));if(match)results.push(match)}
 if(!results.length)results.push({s:setNo,p:'listen',i:1,n:0},{s:setNo,p:'read',i:2,n:0});return results.slice(0,2)
}
function dailyView(){const plan=recommended();return `<section class="yl-daily card"><div><h3>🌱 ${L('Ôn hôm nay · 10–15 phút','Today’s review · 10–15 min')}</h3><p class="muted">${L('Ưu tiên nhóm câu còn sai hoặc Part chưa luyện. Có thể ôn một bài ngắn trước.','Prioritises mistakes and unpractised parts. Start with a short task.')}</p></div><div class="yl-daily-list">${plan.map(x=>`<div><div><b>${E(paperName(x.p))} · Part ${x.i+1}</b><small>${L('Bộ','Set')} ${pad(x.s)} · ${E(L(SETS[level][x.s-1][x.p][x.i].vi,SETS[level][x.s-1][x.p][x.i].title))}${x.n?' · '+x.n+' '+L('câu sai','mistakes'):''}</small></div>${practiceButton(x.p,x.i,x.s)}</div>`).join('')}</div></section>`}
function drillView(){
 const d=data(),focus=studyFilter,entries=focus==='listen'?d.listen:focus==='read'?d.read:d.speak;
 return `<div class="yl-section-title"><h3>${L('Luyện theo dạng bài','Practice by task type')}</h3><span class="muted">${L('20 bộ cho mỗi dạng','20 sets per task type')}</span></div><div class="yl-subnav">${papers.map(p=>`<button class="${p===focus?'chosen':'ghost'}" data-action="drill-filter" data-value="${p}">${paperName(p)}</button>`).join('')}</div><div class="yl-drill-grid">${entries.map((p,i)=>{const bad=allMistakes().filter(x=>x.paper===focus&&x.part===i).length,done=store.history.filter(x=>x.level===level&&x.paper===focus&&x.parts.includes(i)).length;return `<article class="card yl-study-card"><small>PART ${i+1}</small><h3>${E(L(p.vi,p.title))}</h3><p>${E(p.instruction)}</p><div class="yl-drillmeta">${done} ${L('lượt luyện','attempts')}${bad?' · '+bad+' '+L('câu cần ôn','mistakes'):''}</div><div class="yl-drillactions"><select data-drillset="${focus}:${i}" aria-label="Part ${i+1} — ${L('Chọn bộ đề','Choose set')}">${SETS[level].map(s=>`<option value="${s.id}" ${s.id===setNo?'selected':''}>${L('Bộ','Set')} ${pad(s.id)} · ${E(L(s.titleVi,s.title))}</option>`).join('')}</select><button class="yl-primary" data-action="drill-start" data-paper="${focus}" data-part="${i}">${L('Luyện Part này','Practise this Part')}</button></div></article>`}).join('')}</div>`
}
function outputView(){const d=data(),picks=[...d.speak.map((p,i)=>({p:'speak',i,q:p})),...d.read.map((p,i)=>({p:'read',i,q:p})).filter(x=>['writingpicture','writingstory'].includes(x.q.kind))];return `<div class="yl-section-title"><h3>${L('Nói & Viết theo tranh','Speaking & Writing')}</h3><span class="muted">${setLabel()}</span></div><p class="muted">${L('Luyện từng dạng, nói thành tiếng hoặc viết câu; xem bài mẫu và tiêu chí để phụ huynh cùng đánh giá.','Practise aloud or write a response, then review the model and checklist with a parent.')}</p><div class="yl-drill-grid">${picks.map(({p,i,q})=>`<article class="card yl-study-card"><small>${paperName(p)} · PART ${i+1}</small><h3>${E(L(q.vi,q.title))}</h3><p>${E(q.instruction)}</p>${practiceButton(p,i,setNo)}</article>`).join('')}</div>`}
function targetedStart(p,i,n){if(!papers.includes(p)||!SETS[level][n-1]?.[p]?.[i])return;if(run&&!run.done&&!confirm(L('Lưu bài đang làm và chuyển bài?','Save and switch to another part?')))return;draftSave();clearMedia();stop();run=null;setNo=validSet(level,n);store.sets[level]=setNo;save();start(p,i,'practice')}
function snippetFor(q,p){
 const normText=x=>norm(x).replace(/[’']/g,''),words=String(q.answer??'').toLowerCase().split(/\s+/),isLetter=/^[A-H]$/.test(q.answer);
 let needle=q.answer;if(q.kind==='pictures'||q.kind==='match')needle=(q.kind==='pictures'?q.options?.find(o=>o.value===q.answer)?.label:p.images?.[q.answer.charCodeAt(0)-65]?.label)||q.answer;
 if(q.kind==='person')needle=q.prompt;
 if(q.kind==='colour'||q.kind==='write')needle=q.target;
 const candidates=p.audio?.map(x=>x.t)||p.sections?.flatMap(x=>String(x[2]).match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[])||[];
 if(!candidates.length||!needle)return '';
 const n=normText(needle);let idx=candidates.findIndex(x=>n.length>1&&normText(x).includes(n));
 if(idx<0)return '';
 return candidates.slice(idx,p.audio&&q.kind==='person'?idx+2:idx+1).join(' ').trim()
}
function explanation(q,p,j){
 if(q.kind==='open')return '';
 let viText='',enText='',proof=snippetFor(q,p);
 if(q.kind==='person'){const person=p.people?.find(x=>x[0]===q.answer);viText='Nghe tên rồi đối chiếu hành động, đồ vật, vị trí và màu áo của nhân vật. '+(person?'Nhân vật '+q.answer+' ở khu vực “'+person[4]+'”.':'');enText='Match the name with the activity, object, location and clothes.';}
 else if(q.kind==='match'||q.kind==='pictures'){viText='Chú ý đáp án cuối cùng sau các từ như but, no hoặc instead; đừng chọn ngay vật được nhắc đến đầu tiên.';enText='Listen for the final choice after distractors such as but, no or instead.';}
 else if(q.kind==='colour'||q.kind==='write'){viText='Cần chọn đúng vật “'+q.target+'” và '+(q.kind==='colour'?'màu được yêu cầu.':'viết đúng chính tả từ được đánh vần.');enText='Identify the correct object and '+(q.kind==='colour'?'the requested colour.':'the exact spelling.');}
 else if(p.kind==='form'){viText='Xác định thông tin cần điền (tên, số, ngày hoặc giờ). Nghe đúng chi tiết và ghi theo yêu cầu một từ hoặc số.';enText='Identify the required information and write the exact word or number.';}
 else if(p.kind==='words'){viText='Đọc từ khoá trong định nghĩa và tìm từ chỉ đúng vật, người hoặc hành động. Chép từ trong khung đúng chính tả.';enText='Match the key words in the definition to the exact word in the bank.';}
 else if(p.kind==='dialogue'||p.title?.includes('conversation')){viText='Đọc câu hỏi để nhận biết đang hỏi người, nơi chốn, thời gian hay hành động. Chọn câu trả lời phù hợp nghĩa và ngữ pháp.';enText='Match the question type and meaning to a natural reply.';}
 else if(p.kind==='grammar'){const a=norm(q.answer);const patterns=[[/^(is|are|am|was|were|has|have|had)$/, 'Chú ý chủ ngữ số ít/số nhiều và thời điểm xảy ra để chọn dạng động từ đúng.'],[/^(at|in|on|to|from|for|by|with|of|than|as)$/, 'Xét từ đứng trước và sau chỗ trống để chọn giới từ hoặc cấu trúc cố định phù hợp.'],[/^(who|where|which|when|whose|what)$/, 'Từ nối hoặc từ để hỏi phải phù hợp với người, nơi chốn, vật hoặc thời gian.'],[/^(can|must|should|may|could|will)$/, 'Chọn động từ khuyết thiếu phù hợp ý nghĩa. Sau nó là động từ nguyên mẫu.']];viText=patterns.find(([re])=>re.test(a))?.[1]||'Đọc cả câu trước và sau chỗ trống; kiểm tra loại từ, ngữ pháp và mạch nghĩa.';enText='Check the surrounding words, sentence grammar and meaning.';}
 else if(p.kind==='gapstory'){viText='Đọc cả đoạn để đoán loại từ cần điền và chọn từ phù hợp mạch truyện. Với tiêu đề, chọn ý bao quát toàn bài.';enText='Use the surrounding context and the overall story to choose the word or title.';}
 else if(p.kind==='story'){viText='Tìm câu trong đoạn truyện chứa thông tin được hỏi, rồi chép đúng từ theo giới hạn đề bài.';enText='Locate the relevant detail in the story and copy the permitted number of words.';}
 else if(p.kind==='writingpicture'){viText='Quan sát chi tiết trong tranh, trả lời đúng màu sắc, số lượng, vị trí hoặc hành động.';enText='Look closely for the exact colour, number, location or action.';}
 else {viText='Đọc kĩ yêu cầu và đối chiếu chi tiết trước khi chọn đáp án.';enText='Check the detail in the question before answering.'}
 return `<details class="yl-explanation"><summary>${L('Vì sao đáp án này đúng?','Why is this correct?')}</summary><p>${E(L(viText,enText))}</p>${proof?`<p class="yl-proof"><b>${L('Trích đoạn để đối chiếu:','Excerpt to review:')}</b> ${E(proof)}</p>`:''}</details>`
}

function setPicker(){
 const sets=SETS[level],locked=!!(run&&!run.done);
 return `<div class="yl-setbar"><div class="yl-setintro"><b>${L('Chọn bộ đề','Choose practice set')}</b><small>${sets.length} ${L('bộ đủ các Part','full-format sets')}</small></div><select data-set aria-label="${L('Bộ đề luyện thi','Practice set')}" ${locked?'disabled':''}>${sets.map(x=>`<option value="${x.id}" ${x.id===setNo?'selected':''}>${L('Bộ','Set')} ${pad(x.id)} · ${E(L(x.titleVi,x.title))}</option>`).join('')}</select><button class="ghost" aria-label="${L('Bộ trước','Previous set')}" data-action="setprev" ${locked||setNo===1?'disabled':''}>‹</button><button class="ghost" aria-label="${L('Bộ tiếp','Next set')}" data-action="setnext" ${locked||setNo===sets.length?'disabled':''}>›</button></div>`
}
/* Optional practice tools. All child data remains separate from adult courses. */
let cueIndex={},letterIndex={},cueLoading=false,cueLoaded=false,labMode='names',labPair='A E I',labItem=null,labResult=null,labTyped='',wordMode='meaning',wordScope='all',wordItem=null,wordResult=null,parentPeriod=7;
let rec=null,recRequest=0,recTimer=null,recognizer=null,recognitionKey='',recordings=new Map(),speakingNotes=new Map(),writingNotes=new Set(),offlineStatus='',offlineBusy=false,offlineCached=0;
const draftKey=(l=level,n=setNo,p=run?.paper,m=run?.mode,i=run?.parts?.[0])=>[l,n,p,m,m==='mock'?0:i].join(':');
function initExtras(){for(const k of ['drafts','wordReview','labStats'])if(!store[k]||typeof store[k]!=='object'||Array.isArray(store[k]))store[k]={}}
initExtras();
function draftSave(){if(!run||run.done)return;store.drafts[draftKey()]={level,set:setNo,run:JSON.parse(JSON.stringify(run)),saved:Date.now()};save()}
function draftRemove(){if(run){delete store.drafts[draftKey()];save()}}
function validDraft(d){if(!d||!D[d.level]||!Number.isInteger(d.set)||d.set<1||d.set>SETS[d.level].length)return false;const r=d.run,p=SETS[d.level][d.set-1][r?.paper];return !!(p&&papers.includes(r.paper)&&['mock','practice'].includes(r.mode)&&!r.done&&typeof r.uid==='string'&&Array.isArray(r.parts)&&r.parts.length>0&&r.parts.every(i=>Number.isInteger(i)&&p[i])&&r.parts.includes(r.part)&&r.answers&&typeof r.answers==='object'&&r.plays&&typeof r.plays==='object'&&r.marks&&typeof r.marks==='object'&&(r.mode!=='mock'||Number.isFinite(r.deadline)))}
function draftsView(){const entries=Object.entries(store.drafts).filter(([,d])=>validDraft(d)&&d.level===level).sort((a,b)=>b[1].saved-a[1].saved);return entries.length?'<section class="card yl-study-card"><h3>'+L('Tiếp tục bài đang làm','Resume unfinished work')+'</h3>'+entries.map(([k,d])=>'<div class="yl-extra-row"><div><b>'+E(paperName(d.run.paper))+' · '+L('Bộ','Set')+' '+pad(d.set)+'</b><small>'+E(d.run.mode==='mock'?L('Thi thử','Mock'):('Part '+(d.run.part+1)))+' · '+new Date(d.saved).toLocaleDateString()+'</small></div><div class="row"><button class="soft" data-action="extra-resume" data-value="'+E(k)+'">'+L('Tiếp tục','Resume')+'</button><button class="ghost" data-action="extra-discard" data-value="'+E(k)+'">'+L('Bỏ bản nháp','Discard draft')+'</button></div></div>').join('')+'</section>':''}
function resumeDraft(k){const d=store.drafts[k];if(!validDraft(d))return;draftSave();clearMedia();stop();level=store.level=d.level;setNo=d.set;store.sets[level]=setNo;run=JSON.parse(JSON.stringify(d.run));tab='run';if(run.deadline&&run.deadline<=Date.now()){finish(true);return}render(true)}
async function loadCues(){if(cueLoaded||cueLoading||typeof fetch!=='function')return;cueLoading=true;try{const r=await fetch('/audio/young/cues.json',{cache:'no-cache'});if(!r.ok)return;const j=await r.json();cueIndex=j.files||{};letterIndex=j.letters||{};cueLoaded=Object.keys(cueIndex).length===200;if(active()&&!playing&&!(run&&!run.done)){if(['numbers','letters'].includes(labMode))labItem=null;render()}}catch(e){}finally{cueLoading=false}}
function questionClip(l,s,i,j){const id=recordingKey(l,s,i),m=recordingIndex[id],c=cueIndex[id],q=c?.questions?.[String(j)];if(!m||!c||c.hash!==m.scriptSha256||Math.abs(c.duration-m.duration)>.03||!Array.isArray(q)||!(q[0]>=0&&q[1]>q[0]&&q[1]<=m.duration))return null;return {file:m.file,start:q[0],end:q[1],text:q[2]}}
async function clipPlay(clip){if(!clip)return;stop();playing=true;const t=token;const r=await playRecorded(clip.file,store.audio.speed==='slow'?.85:1,clip.start,null,clip.end);if(t===token)playing=false;if(t===token&&r==='fail')B.toast(L('Chưa phát được đoạn MP3. Thử lại khi có mạng.','Could not play this MP3 clip. Try again online.'))}
function reviewClip(l,s,i,j){const c=questionClip(l,s,i,j);return c?'<details class="yl-explanation"><summary>🎧 '+L('Nghe lại đúng câu này','Replay this question')+'</summary><button class="soft" data-action="extra-question" data-level="'+l+'" data-setnum="'+s+'" data-part="'+i+'" data-index="'+j+'">▶ '+L('Nghe đoạn MP3','Play MP3 excerpt')+'</button> <button class="ghost" data-action="extra-stop">'+L('Dừng','Stop')+'</button><p lang="en">'+E(c.text)+'</p></details>':''}
function labPool(){const items=[],pairs=new Set(labPair.split(' '));if(labMode==='letters'){for(const l of pairs){const a=letterIndex[l];if(a&&/^\/audio\/young\/letters\/[a-z]\.mp3$/.test(a.file))items.push({id:'letter:'+l,answer:l,clip:{file:a.file,start:0,end:a.duration}})}if(items.length)return items}for(const [id,m] of Object.entries(recordingIndex)){if(!id.startsWith(level+'-'))continue;for(const [idx,seq] of (m.spellingSequences||[]).entries()){const a=seq.timings||[];if(!a.length)continue;if(labMode==='letters'){for(const [j,t] of a.entries())if(pairs.has(t.letter))items.push({id:id+':'+idx+':'+j,answer:t.letter,clip:{file:m.file,start:Math.max(0,t.start-.08),end:Math.min(m.duration,t.end+.10)}})}else if(labMode==='names'&&id.endsWith('-2')||labMode==='words'&&id.endsWith('-5'))items.push({id:id+':'+idx,answer:seq.letters,clip:{file:m.file,start:Math.max(0,a[0].start-.08),end:Math.min(m.duration,a.at(-1).end+.15)}})}
 if(labMode==='numbers'&&id.endsWith('-2')){const s=+id.split('-')[1],p=SETS[level][s-1]?.listen[1];(p?.questions||[]).forEach((q,j)=>{if(!/^(?:\d|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)/i.test(String(q.answer))&&!/day|date|time|age|number|price|cost|how many/i.test(q.prompt))return;const clip=questionClip(level,s,1,j);if(clip)items.push({id:id+':q'+j,answer:String(q.answer),accept:q.accept||[],label:q.prompt,clip})})}}
 return items}
function chooseLab(){const pool=labPool();if(!pool.length){labItem=null;return}const rank=x=>{const t=store.labStats[level+'|'+x.id];return t?(t.right?2:0)+Math.min(t.tries||0,10)*.05:1};const sorted=pool.filter(x=>x.id!==labItem?.id).sort((a,b)=>rank(a)-rank(b));const candidates=sorted.length?sorted:pool;labItem=candidates[Math.floor(Math.random()*Math.min(8,candidates.length))];labTyped='';labResult=null}
function labView(){if(!labItem)chooseLab();const a=labItem,modes=[['names','Tên riêng','Names'],['letters','Chữ dễ nhầm','Letter contrasts'],['words','Từ đánh vần','Spelt words'],['numbers','Số / ngày / giờ','Numbers / days / times']];return '<h3>🎧 Listening & Spelling Lab</h3><p class="muted">'+L('Nghe đoạn cắt từ MP3 Anh–Anh đã kiểm tra; không hiện đáp án trước khi chấm.','Listen to clips from the verified British-English MP3s; answers remain hidden until checking.')+'</p><div class="yl-subnav">'+modes.map(([k,v,e])=>'<button class="'+(labMode===k?'chosen':'ghost')+'" data-action="extra-lab-mode" data-value="'+k+'">'+L(v,e)+'</button>').join('')+'</div>'+(labMode==='letters'?'<label>'+L('Nhóm chữ','Letter group')+' <select data-extra="pair">'+['A E I','B D P T','M N','G J','V W','C S Z','F H L R','K O Q U X Y'].map(x=>'<option '+(x===labPair?'selected':'')+'>'+x+'</option>').join('')+'</select></label>':'')+(a?'<section class="card yl-study-card"><h3>'+E(a.label||L('Con nghe được gì?','What can you hear?'))+'</h3><div class="row"><button class="yl-primary" data-action="extra-lab-play">🔊 '+L('Nghe','Listen')+'</button><button class="ghost" data-action="extra-stop">'+L('Dừng','Stop')+'</button></div><input class="yl-input" data-extra="lab-answer" aria-label="'+L('Đáp án nghe','Listening answer')+'" autocomplete="off" spellcheck="false" value="'+E(labTyped)+'" '+(labResult!==null?'disabled':'')+'><div class="row"><button class="yl-primary" data-action="extra-lab-check" '+(labResult!==null?'disabled':'')+'>'+L('Kiểm tra','Check')+'</button><button class="ghost" data-action="extra-lab-next">'+L('Câu khác','Next')+'</button></div>'+(labResult===null?'':'<div class="yl-explanation" role="status"><b>'+(labResult?'✓ '+L('Chính xác!','Correct!'):'↻ '+L('Thử nghe lại nhé','Listen again'))+'</b><p>'+L('Đáp án: ','Answer: ')+E(a.answer)+'</p></div>')+'</section>':'<p class="muted">'+L('Đang tải thư viện đoạn nghe; thử tải lại khi có mạng.','Loading clip library; retry online.')+'</p>')}
function allWords(){const map=new Map();for(const s of SETS[level])for(const w of s.vocab){if(!map.has(w[0]))map.set(w[0],{word:w[0],icon:w[1],meaning:w[2],topics:[s.id]});else map.get(w[0]).topics.push(s.id);}return [...map.values()]}
const wordKey=w=>level+'|'+w.word;
function wordRecord(w){return store.wordReview[wordKey(w)]||{stage:0,due:0,tries:0}}
function chooseWord(){const all=allWords(),pool=all.filter(w=>wordScope==='all'||(wordScope==='due'?wordRecord(w).due<=Date.now():w.topics.includes(+wordScope)));if(!pool.length){wordItem=null;return}const rank=w=>{const r=wordRecord(w);return r.tries&&r.right===false?0:r.due<=Date.now()?1:2};const ranked=pool.filter(w=>w.word!==wordItem?.word).sort((a,b)=>rank(a)-rank(b)||wordRecord(a).due-wordRecord(b).due);const xs=ranked.length?ranked:pool,w=xs[Math.floor(Math.random()*Math.min(8,xs.length))];const options=[w,...all.filter(x=>x.word!==w.word&&x.meaning!==w.meaning).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);wordItem={...w,options};wordResult=null}
function recordWord(ok){const w=wordItem,old=wordRecord(w),stage=ok?Math.min(5,(old.stage||0)+1):0;store.wordReview[wordKey(w)]={stage,due:Date.now()+([0,1,3,7,14,30][stage])*86400000,tries:(old.tries||0)+1,last:Date.now(),right:ok};save()}
function wordView(){if(!wordItem)chooseWord();const w=wordItem,all=allWords(),due=all.filter(x=>wordRecord(x).due<=Date.now()).length;return '<h3>🌼 Vocabulary Challenge</h3><p class="muted">'+due+' / '+all.length+' '+L('từ cần ôn. Từ đúng được hẹn lại sau 1, 3, 7, 14, 30 ngày; từ sai ôn sớm hơn.','words due. Correct words return after 1, 3, 7, 14, 30 days; missed words return sooner.')+'</p><div class="row"><label>'+L('Chủ đề','Topic')+' <select data-extra="word-scope"><option value="all">'+L('Tất cả','All')+'</option><option value="due" '+(wordScope==='due'?'selected':'')+'>'+L('Cần ôn','Due')+'</option>'+SETS[level].map(s=>'<option value="'+s.id+'" '+(wordScope===String(s.id)?'selected':'')+'>'+E(L(s.titleVi,s.title))+'</option>').join('')+'</select></label><label>'+L('Dạng','Mode')+' <select data-extra="word-mode"><option value="meaning">'+L('Chọn nghĩa','Choose meaning')+'</option><option value="listen" '+(wordMode==='listen'?'selected':'')+'>'+L('Nghe chọn hình','Listen & choose picture')+'</option><option value="type" '+(wordMode==='type'?'selected':'')+'>'+L('Ghép / gõ từ','Type word')+'</option></select></label></div>'+(w?'<section class="card yl-study-card">'+(wordMode==='listen'?'<button class="yl-primary" data-action="extra-word-play">🔊 '+L('Nghe từ','Listen')+'</button>':wordMode==='type'?'<h2>'+E(w.icon)+' '+E(w.meaning)+'</h2>':'<h2>'+E(w.word)+'</h2><button class="soft" data-action="extra-word-play">🔊 '+L('Nghe','Listen')+'</button>')+(wordMode==='type'?'<input class="yl-input" data-extra="word-answer" aria-label="'+L('Nhập từ','Type word')+'" spellcheck="false" '+(wordResult!==null?'disabled':'')+'><button class="yl-primary" data-action="extra-word-check" '+(wordResult!==null?'disabled':'')+'>'+L('Kiểm tra','Check')+'</button>':'<div class="yl-options">'+w.options.map(x=>'<button class="yl-option" data-action="extra-word-pick" data-value="'+E(x.word)+'" '+(wordResult!==null?'disabled':'')+'>'+E(wordMode==='listen'?x.icon+' '+x.meaning:x.meaning)+'</button>').join('')+'</div>')+(wordResult===null?'':'<p role="status"><b>'+(wordResult?'✓':'↻')+' '+E(w.word)+' · '+E(w.meaning)+'</b></p>')+'<button class="ghost" data-action="extra-word-next">'+L('Từ tiếp','Next word')+'</button></section>':'<p>'+L('Đã ôn hết nhóm này.','All words in this group reviewed.')+'</p>')}
function audioControls(k,review=false){const a=recordings.get(k),n=speakingNotes.get(k);return '<div class="yl-explanation"><div class="row">'+(!review?'<button class="soft" data-action="extra-record" data-key="'+E(k)+'">'+(rec?.key===k?L('■ Dừng ghi âm','■ Stop recording'):L('🎙 Ghi âm câu trả lời','🎙 Record answer'))+'</button>':'')+(a?'<audio controls preload="metadata" src="'+E(a)+'"></audio>':'')+(!review&&run?.mode!=='mock'?'<button class="ghost" data-action="extra-recognize" data-key="'+E(k)+'">'+(recognitionKey===k?L('■ Dừng nhận dạng','■ Stop recognition'):L('Nhận dạng lời nói','Recognise speech'))+'</button>':'')+'</div><small>'+L('Ghi âm chỉ ở phiên này, không tải lên. Nhận dạng là tùy chọn và có thể dùng dịch vụ của trình duyệt; không phải điểm phát âm chính thức.','Recording stays in this session, not uploaded. Optional speech recognition may use your browser service; not official pronunciation grading.')+'</small>'+(n?'<p role="status">'+E(n)+'</p>':'')+'</div>'}
function recordStop(){if(rec){if(run&&!run.done){run.answers[rec.key]=L('Đã nói thành tiếng','Answered aloud');draftSave()}try{rec.recorder.stop()}catch(e){}rec.stream.getTracks().forEach(t=>t.stop());rec=null}if(recTimer){clearTimeout(recTimer);recTimer=null}}
function mediaStop(){recRequest++;recordStop();if(recognizer){try{recognizer.abort()}catch(e){}recognizer=null;recognitionKey=''}}
async function toggleRecord(k){if(rec?.key===k){recordStop();render();return}mediaStop();stop();if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){B.toast(L('Trình duyệt chưa hỗ trợ ghi âm.','Recording is not supported on this browser.'));return}const req=++recRequest,uid=run?.uid;try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(req!==recRequest||!run||run.uid!==uid||run.done||!active()){stream.getTracks().forEach(t=>t.stop());return}const recorder=new MediaRecorder(stream),chunks=[];rec={recorder,stream,key:k};recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(!chunks.length||run?.uid!==uid)return;const old=recordings.get(k);if(old)URL.revokeObjectURL(old);recordings.set(k,URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||'audio/webm'})));if(!run.done){run.answers[k]=L('Đã nói thành tiếng','Answered aloud');draftSave()}render()};recorder.start();recTimer=setTimeout(()=>{recordStop();if(active())render()},120000);render()}catch(e){B.toast(L('Không mở được micro. Kiểm tra quyền truy cập.','Could not access the microphone. Check permissions.'))}}
function recognizeSpeech(k){if(recognitionKey===k){mediaStop();render();return}if(!confirm(L('Nhận dạng giọng nói có thể gửi âm thanh đến dịch vụ của trình duyệt. Bật cho lần này?','Speech recognition may send audio to the browser service. Enable for this attempt?')))return;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){B.toast(L('Thiết bị chưa hỗ trợ nhận dạng; vẫn nghe lại bản ghi được.','Speech recognition unavailable; recording playback is still available.'));return}mediaStop();stop();const uid=run?.uid;let r;try{r=new SR()}catch(e){return}recognizer=r;recognitionKey=k;r.lang='en-GB';r.interimResults=false;r.continuous=false;r.onresult=e=>{if(run?.uid!==uid||recognizer!==r)return;const t=e.results[0][0].transcript;const w=t.trim().split(/\s+/).length;const q=current().questions[+k.split('-').pop()],tip=(w<4?L(' Hãy thử trả lời bằng một câu đầy đủ.',' Try a full sentence.'):L(' Hãy nghe lại xem các từ rõ ràng chưa.',' Listen back to check that your words are clear.'))+(q?.check?' '+q.check:''); speakingNotes.set(k,L('Máy nghe: ','Recognised: ')+t+' · '+w+' '+L('từ. Đối chiếu câu mẫu và nói lại rõ từng từ; hệ thống không chấm giọng theo Cambridge.','words. Compare with the model, then repeat clearly; this is not Cambridge marking.')+tip);if(!run.done){run.answers[k]=L('Đã nói thành tiếng','Answered aloud');draftSave()}};r.onerror=()=>{if(recognizer===r)speakingNotes.set(k,L('Chưa nhận dạng được. Nói gần micro hoặc tự nghe bản ghi.','Could not recognise speech. Speak closer to the mic or review your recording.'))};r.onend=()=>{if(recognizer===r){recognizer=null;recognitionKey='';if(active())render()}};try{r.start();render()}catch(e){recognizer=null;recognitionKey='';B.toast(L('Không khởi động được nhận dạng.','Could not start recognition.'))}}
function clearMedia(){mediaStop();for(const url of recordings.values())URL.revokeObjectURL(url);recordings.clear();speakingNotes.clear();writingNotes.clear()}
function writingFeedback(k,p,q,a){const text=String(a||'').trim(),words=text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)||[],notes=[];if(!text)return '<p>'+L('Hãy viết câu trả lời trước.','Write an answer first.')+'</p>';if(p.kind==='writingstory'&&words.length<20)notes.push(L('Bài kể chuyện cần thêm chi tiết để đạt ít nhất 20 từ.','Add details to reach at least 20 words.'));if(!/^[A-Z]/.test(text)&&/^[a-z]/.test(text))notes.push(L('Kiểm tra chữ hoa đầu câu.','Check the initial capital.'));if(words.length>=3&&!/[.!?]$/.test(text))notes.push(L('Thêm dấu kết câu nếu đây là một câu hoàn chỉnh.','Add end punctuation if this is a complete sentence.'));if(/\bi\b/.test(text))notes.push(L('Đại từ I cần viết hoa.','Capitalise the pronoun I.'));if(/\b(he|she|it) (are|am)\b|\b(they|we|you) (is|am)\b/i.test(text))notes.push(L('Kiểm tra sự phù hợp giữa chủ ngữ và động từ be.','Check subject–verb agreement with be.'));const fixes={becaus:'because',becouse:'because',freind:'friend',freinds:'friends',wensday:'Wednesday',tomorow:'tomorrow',yestarday:'yesterday',libary:'library',beatiful:'beautiful',writting:'writing',studing:'studying',happend:'happened',wich:'which',whent:'went',thier:'their',firts:'first',recieve:'receive',diferent:'different',diffrent:'different',swiming:'swimming'};for(const w of new Set(words.map(x=>x.toLowerCase())))if(fixes[w])notes.push(L('Kiểm tra chính tả: ','Check spelling: ')+w+' → '+fixes[w]);return '<div class="yl-explanation" role="status"><b>'+words.length+' '+L('từ · Gợi ý tự kiểm tra','words · Self-check tips')+'</b><ul>'+(notes.length?notes:[L('Chưa thấy lỗi cơ bản theo các quy tắc đơn giản. Đọc lại nội dung và ý nghĩa.','No basic rule-based flags. Review meaning and content.')]).map(n=>'<li>'+E(n)+'</li>').join('')+'</ul><p>'+E(q.check||'')+'</p><small>'+L('Gợi ý theo quy tắc, không phải chấm AI hoặc điểm Cambridge. Bài mẫu ở phần kết quả.','Rule-based tips, not AI grading or Cambridge scores. See the model after submitting.')+'</small></div>'}
function writingControl(k,p,q,a){return '<div><button class="soft" data-action="extra-writing" data-key="'+E(k)+'">'+L('Gợi ý kiểm tra bài viết','Check my writing')+'</button>'+(writingNotes.has(k)?writingFeedback(k,p,q,a):'')+'</div>'}
function summaryRows(){const now=Date.now(),h=store.history.filter(x=>x.level===level),span=parentPeriod*86400000;const recent=h.filter(x=>now-Date.parse(x.date)<=span&&Date.parse(x.date)<=now),prev=h.filter(x=>now-Date.parse(x.date)>span&&now-Date.parse(x.date)<=2*span);const score=hs=>{const n=hs.reduce((a,x)=>a+(+x.assessed||0),0),c=hs.reduce((a,x)=>a+(+x.correct||0),0);return n?Math.round(c/n*100):null};return {recent,prev,score,by:papers.map(p=>({p,pct:score(recent.filter(x=>x.paper===p)),count:recent.filter(x=>x.paper===p).length,previous:score(prev.filter(x=>x.paper===p))}))}}
function parentView(){const {recent,prev,score,by}=summaryRows(),weak=by.filter(x=>x.pct!==null).sort((a,b)=>a.pct-b.pct),delta=score(recent)!==null&&score(prev)!==null?score(recent)-score(prev):null,group=new Map();for(const x of allMistakes()){const key=x.paper+'|'+x.part;group.set(key,(group.get(key)||0)+1)}const top=[...group].sort((a,b)=>b[1]-a[1]).slice(0,5);return '<h3>📊 '+L('Bảng theo dõi phụ huynh','Parent dashboard')+'</h3><div class="yl-subnav">'+[7,30].map(n=>'<button class="'+(parentPeriod===n?'chosen':'ghost')+'" data-action="extra-period" data-index="'+n+'">'+n+' '+L('ngày','days')+'</button>').join('')+'</div><div class="yl-stats">'+by.map(x=>'<div class="card"><b>'+paperName(x.p)+'</b><strong>'+(x.pct===null?'—':x.pct+'%')+'</strong><small>'+x.count+' '+L('lượt học','attempts')+'</small><div class="yl-progress"><i style="width:'+(x.pct||0)+'%"></i></div><small>'+L('Kỳ trước: ','Previous: ')+(x.previous===null?'—':x.previous+'%')+'</small></div>').join('')+'</div><div class="card yl-study-card"><b>'+L('Tiến bộ so với kỳ trước','Change from previous period')+': '+(delta===null?L('Chưa đủ dữ liệu','Not enough data'):(delta>=0?'+':'')+delta+' '+L('điểm %','pp'))+'</b><p>'+L('Kỹ năng cần ưu tiên: ','Priority skill: ')+(weak.length?paperName(weak[0].p):L('Luyện thử một Part mỗi kỹ năng','Try one Part in each skill'))+'</p><p>'+L('Dạng bài còn sai:','Unresolved task types:')+'</p>'+(top.length?top.map(([k,n])=>{const [p,i]=k.split('|');return '<div>'+paperName(p)+' · Part '+(+i+1)+' — '+n+'</div>'}).join(''):'<small>'+L('Chưa có lỗi được lưu.','No saved mistakes.')+'</small>')+'<small>'+L('Chỉ tính câu đã chấm; câu nói/viết chờ phụ huynh không tính điểm.','Only assessed answers are counted; pending open tasks do not affect accuracy.')+'</small></div>'+dailyView()+backupView()}
function backupView(){return '<section class="card yl-study-card"><h3>'+L('Sao lưu dữ liệu của bé','Child progress backup')+'</h3><p class="muted">'+L('Tải một bản JSON về máy. Khi nhập lại, trộn dữ liệu mà không xóa kết quả hiện có; tách khỏi phần B2–C1.','Download a JSON backup. Restore merges records without clearing current results; separate from adult courses.')+'</p><div class="row"><button class="soft" data-action="extra-export">'+L('Tải bản sao lưu','Export backup')+'</button><label class="soft">'+L('Nhập bản sao lưu','Import backup')+' <input type="file" data-extra="import" accept=".json,application/json"></label></div></section>'}
function exportBackup(){const blob=new Blob([JSON.stringify({format:'bloom-young-backup',version:1,created:new Date().toISOString(),data:store},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='bloom-young-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
const safeObj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
function mergeBackup(obj){if(obj?.format!=='bloom-young-backup'||obj.version!==1||!obj.data||typeof obj.data!=='object')throw Error('invalid backup');const x=obj.data,by=new Map(store.history.map(h=>[h.id,h]));for(const h of Array.isArray(x.history)?x.history:[]){if(!h||typeof h.id!=='string'||!D[h.level]||!papers.includes(h.paper)||!Array.isArray(h.parts)||!Number.isFinite(Date.parse(h.date))||!Number.isFinite(h.correct)||!Number.isFinite(h.assessed)||h.correct<0||h.assessed<h.correct)continue;if(!by.has(h.id))by.set(h.id,h)}store.history=[...by.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,1200);for(const l of Object.keys(D))store.vocab[l]=[...new Set([...(store.vocab[l]||[]),...(Array.isArray(x.vocab?.[l])?x.vocab[l].filter(v=>typeof v==='string'):[])])];for(const name of ['grammar','mistakes','wordReview','labStats','detailHistory','drafts']){store[name]=safeObj(store[name]);for(const [k,v] of Object.entries(safeObj(x[name]))){if(['__proto__','constructor','prototype'].includes(k)||!v||typeof v!=='object'||(name==='drafts'&&!validDraft(v)))continue;if(!Object.prototype.hasOwnProperty.call(store[name],k))store[name][k]=v;}}save()}
async function importBackup(file){try{if(!file||file.size>5000000)throw Error('size');const x=JSON.parse(await file.text());if(!confirm(L('Nhập và trộn bản sao lưu với dữ liệu hiện có?','Merge this backup into existing child progress?')))return;mergeBackup(x);B.toast(L('Đã nhập dữ liệu của bé.','Child progress restored.'));render()}catch(e){B.toast(L('Bản sao lưu không hợp lệ hoặc quá lớn.','Invalid or too large backup.'))}}
function offlineMessage(kind){const l=level,n=setNo;return new Promise((resolve,reject)=>{const sw=navigator.serviceWorker?.controller;if(!sw||typeof MessageChannel==='undefined')return reject(Error('unavailable'));const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();reject(Error('timeout'))},150000);ch.port1.onmessage=e=>{const d=e.data||{};if(d.progress!==undefined){if(l!==level||n!==setNo)return;offlineStatus=d.progress+'/5';const el=root.querySelector('[data-offline-status]');if(el)el.textContent=offlineStatus;return}clearTimeout(timer);ch.port1.close();d.ok?resolve(d):reject(Error(d.error||'failed'))};sw.postMessage({type:kind,level:l,set:n},[ch.port2])})}
async function offlineRefresh(){if(typeof navigator==='undefined'||!navigator.serviceWorker?.controller)return;const l=level,n=setNo;try{const d=await offlineMessage('yl-offline-status');if(l===level&&n===setNo){offlineCached=d.count;offlineStatus=d.count+'/5';const el=root.querySelector('[data-offline-status]');if(el)el.textContent=d.count+'/5'}}catch(e){}}
async function offlineDownload(){if(offlineBusy)return;const l=level,n=setNo;offlineBusy=true;offlineStatus='0/5';render();try{const d=await offlineMessage('yl-offline-save');if(level===l&&setNo===n){offlineCached=d.count;offlineStatus=d.count+'/5'}B.toast(L('Đã tải audio để luyện offline.','Audio saved for offline use.'))}catch(e){if(level===l&&setNo===n)offlineStatus=L('Chưa tải đủ','Download incomplete');B.toast(L('Chưa tải đủ. Hãy online và thử lại; trình duyệt phải hỗ trợ lưu offline.','Download incomplete. Try online in a browser with offline storage.'))}finally{offlineBusy=false;if(level!==l||setNo!==n)offlineStatus='';render()}}
function offlineView(){return '<section class="card yl-study-card"><div class="yl-extra-row"><div><b>⬇ '+L('Audio offline · bộ này','Offline audio · this set')+'</b><small>'+L('Tải 5 MP3 và dữ liệu câu nghe; dùng được khi mất mạng trên thiết bị này. Có thể cần tải lại sau bản cập nhật.','Save five MP3s and question data on this device. Downloads may need refreshing after an update.')+'</small></div><div><button class="soft" data-action="extra-offline" '+(offlineBusy?'disabled':'')+'>'+L('Tải audio','Download audio')+'</button> <b data-offline-status>'+E(offlineStatus||offlineCached+'/5')+'</b></div></div></section>'}
function mockNotice(){return '<p class="yl-note">'+L('Thi thử: hai lượt nghe mỗi Part, thời gian tiếp tục chạy nếu rời hoặc tải lại trang. Không xem lời thoại/gợi ý trước khi nộp. Điểm chỉ để luyện tập.','Mock: two listening passes per Part. The clock keeps running if you leave or reload. No transcript or hints before submission. Practice scores only.')+'</p>'}
function extraAction(action,b){const {value,index,key:k,part}=b.dataset;if(!action||!action.startsWith('extra-'))return false;
 switch(action){
 case 'extra-resume':resumeDraft(value);break;
 case 'extra-discard':if(confirm(L('Xóa bản nháp này?','Remove this draft?'))){delete store.drafts[value];save();render()}break;
 case 'extra-question':if(run&&!run.done&&run.mode==='mock')break;clipPlay(questionClip(b.dataset.level,+b.dataset.setnum,+part,+index));break;
 case 'extra-stop':stop();break;
 case 'extra-lab-mode':labMode=value;labItem=null;labResult=null;stop();render();break;
 case 'extra-lab-play':clipPlay(labItem?.clip);break;
 case 'extra-lab-check':if(labItem&&labResult===null&&labTyped.trim()){const compact=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');labResult=[labItem.answer,...(labItem.accept||[])].some(x=>compact(x)===compact(labTyped));const k=level+'|'+labItem.id,old=store.labStats[k]||{};store.labStats[k]={tries:(old.tries||0)+1,right:labResult,last:Date.now()};save();render()}break;
 case 'extra-lab-next':stop();chooseLab();render();break;
 case 'extra-word-play':if(wordItem)say(wordItem.word);break;
 case 'extra-word-check':{const el=root.querySelector('[data-extra="word-answer"]');if(wordItem&&wordResult===null&&el?.value.trim()){wordResult=norm(el.value)===norm(wordItem.word);recordWord(wordResult);render()}break}
 case 'extra-word-pick':if(wordItem&&wordResult===null){wordResult=value===wordItem.word;recordWord(wordResult);render()}break;
 case 'extra-word-next':stop();chooseWord();render();break;
 case 'extra-record':if(run&&!run.done&&run.paper==='speak')toggleRecord(k);break;
 case 'extra-recognize':if(run&&!run.done&&run.paper==='speak'&&run.mode!=='mock')recognizeSpeech(k);break;
 case 'extra-writing':if(run&&!run.done&&run.mode!=='mock'){writingNotes.add(k);render()}break;
 case 'extra-period':parentPeriod=+index===30?30:7;render();break;
 case 'extra-export':exportBackup();break;
 case 'extra-offline':offlineDownload();break;
 }
 return true
}
function extraChange(el){const d=el.dataset.extra;if(d==='pair'){labPair=el.value;labItem=null;stop();render()}if(d==='word-scope'){wordScope=el.value;wordItem=null;stop();render()}if(d==='word-mode'){wordMode=el.value;wordItem=null;stop();render()}if(d==='import')importBackup(el.files?.[0])}

function render(scroll=false){
 if(!root)return;
 const modeTabs=[['home','Luyện đề','Mock papers'],['drill','Luyện theo dạng','By task type'],['lab','Luyện chuyên sâu','Practice lab'],['vocab','Từ vựng & Ngữ pháp','Vocabulary & Grammar'],['output','Nói & Viết','Speak & Write'],['progress','Tiến độ & Lỗi sai','Progress & Mistakes']];
 root.innerHTML=`<div class="yl-head"><a class="yl-back" href="#exam">‹ ${L('Luyện thi chung','All exams')}</a><div class="yl-levels" role="group" aria-label="Level">${Object.keys(D).map(k=>`<button data-action="level" data-value="${k}" aria-pressed="${level===k}" class="${level===k?'chosen':'ghost'}">${D[k].name}</button>`).join('')}</div></div>
 <div class="yl-nav" role="group" aria-label="Young Learners">${modeTabs.map(([k,v,e])=>`<button data-action="tab" data-value="${k}" aria-pressed="${tab===k||(k==='home'&&tab==='run')||(k==='lab'&&tab==='words')||(k==='progress'&&['mistakes','parent'].includes(tab))}" class="${tab===k||(k==='home'&&tab==='run')||(k==='lab'&&tab==='words')||(k==='progress'&&['mistakes','parent'].includes(tab))?'chosen':'soft'}">${L(v,e)}</button>`).join('')}</div>
 ${setPicker()}${tab==='run'&&run?runPage():tab==='vocab'?studyView():tab==='drill'?drillView():tab==='output'?outputView():tab==='mistakes'?progressNav()+mistakes():tab==='progress'?progressNav()+progress():tab==='parent'?progressNav()+parentView():['lab','words'].includes(tab)?`<div class="yl-subnav"><button class="${tab==='lab'?'chosen':'ghost'}" data-action="tab" data-value="lab">🎧 Listening & Spelling Lab</button><button class="${tab==='words'?'chosen':'ghost'}" data-action="tab" data-value="words">🌼 Vocabulary Challenge</button></div>${tab==='lab'?labView():wordView()}`:home()}${writeNotice?`<p class="muted">${E(writeNotice)}</p>`:''}`;
 root.querySelectorAll('canvas[data-draw]').forEach(drawObject);if(ART)ART.render(root);
 if(tab==='home'&&!offlineBusy)offlineRefresh();
 if(scroll&&active())root.scrollIntoView({block:'start',behavior:'auto'});
}
function setTab(t){
 if(!['home','drill','vocab','output','mistakes','progress','parent','lab','words'].includes(t))return;
 if(t==='home'&&run&&!run.done){tab='run';render(true);return}
 if(run&&!run.done&&!confirm(L('Rời bài đang làm? Tiến độ sẽ được lưu.','Leave this unfinished attempt? Progress will be saved.')))return;
 draftSave();mediaStop();stop();if(run&&!run.done)run=null;tab=t;render(true)
}
function put(k,val,rerender=true){
 if(!run||run.done)return;run.answers[k]=val;draftSave();
 if(rerender)render();
 else{const c=root.querySelector('[data-answercount]');if(c)c.textContent=answered()+'/'+expected();const bar=root.querySelector('.yl-progress i');if(bar)bar.style.width=Math.round(answered()/expected()*100)+'%';const wc=[...root.querySelectorAll('[data-wordcount]')].find(el=>el.dataset.wordcount===k);if(wc)wc.textContent=String(val||'').trim().split(/\s+/).filter(Boolean).length+' words · 20+'}
}
function setColour(k,field,v,rerender=true){if(!run||run.done)return;const a=run.answers[k]||{};put(k,{...a,[field]:v},rerender)}
async function playAudio(fallback=false){
 if(!run||run.done||run.paper!=='listen'||playing)return;
 const rr=run,i=run.part,mock=run.mode==='mock',key=recordingKey(level,setNo,i);
 let count=run.plays[i]||0;
 if(mock&&count>=2)return;
 const rec=availableRecording(),chosen=fallback?'':rec;
 if(!chosen&&!window.BLOOM_TTS){B.toast(L('Thiết bị chưa hỗ trợ phát giọng đọc.','Audio is not available on this device.'));return}
 usingDevice=!chosen;recordedFailure='';playing=true;const t=++token,limit=mock?2:count+1;
 let player=null,res='end';
 // Keep the same media element for the automatically repeated questions (particularly on iOS).
 if(chosen)try{player=new Audio()}catch(e){res='fail'}
 while(count<limit&&res==='end'){
  run.plays[i]=count+1;draftSave();render();
  const repeat=mock&&count===1,offset=repeat?Number(recordingIndex[key]?.repeatFrom)||0:0;
  const rows=current().audio,from=repeat?Math.max(0,rows.findIndex(r=>r.repeatStart)):0;
  try{
   res=chosen?await playRecorded(chosen,!mock&&store.audio.speed==='slow'?.85:1,offset,player):
    await window.BLOOM_TTS.play(rows.slice(from).map((x,j)=>({...x,pause:x.pause??(j%2?1850:350)})),audioOpts(mock))
  }catch(e){res='fail'}
  if(t!==token||run!==rr||run.done)return;
  if(res==='fail'){run.plays[i]=count;draftSave();if(rec)recordedFailure=key;break}
  if(res!=='end')break;
  count++;
 }
 if(t!==token||run!==rr||run.done)return;
 playing=false;usingDevice=false;
 if(res==='fail'){
  if(rec)recordedFailure=key;
  B.toast(chosen?L('Không tải được MP3. Kiểm tra kết nối rồi thử lại.','Could not load MP3. Check the connection and try again.'):L('Không phát được bài nghe. Thử lại hoặc kiểm tra giọng tiếng Anh của thiết bị.','Could not play the audio. Try again or check the device voice.'));
 }
 render()
}
async function say(t){mediaStop();stop();const tok=token;const file=examinerIndex[t];if(file){const r=await playRecorded(file,store.audio.speed==='slow'?.85:1);if(r==='end'||r==='stopped'||tok!==token)return}if(window.BLOOM_TTS)window.BLOOM_TTS.play([{t,who:0}],audioOpts())}
root.addEventListener('input',e=>{
 const el=e.target;if(el.dataset.extra==='lab-answer')labTyped=el.value;
 if(el.dataset.answer)put(el.dataset.answer,el.value,false);
 if(el.dataset.colorword){setColour(el.dataset.colorword,'value',el.value,false);const a=run?.answers[el.dataset.colorword];if(a?.target){const cv=[...root.querySelectorAll('canvas[data-draw]')].find(x=>x.dataset.draw===a.target);if(cv){cv.dataset.word=el.value;drawObject(cv)}}}
});
root.addEventListener('change',e=>{const a=e.target.dataset;if(a.extra)extraChange(e.target);if(a.target)setColour(a.target,'target',e.target.value);if('set'in a)setSet(+e.target.value);if(a.audio){const val=e.target.value;if(a.audio==='voice0'||a.audio==='voice1')store.audio.voices[+a.audio.slice(-1)]=val;else store.audio[a.audio]=val;save()}});
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 const {action,value,paper,part,mode,index,key:k,text}=b.dataset;if(extraAction(action,b))return;
 if(action==='level'){setLevel(value);return}
 if(action==='target-practice'){targetedStart(paper,+part,+b.dataset.setnum);return}
 if(action==='drill-filter'){studyFilter=value;render(true);return}
 if(action==='drill-start'){const sel=root.querySelector('[data-drillset="'+paper+':'+part+'"]');targetedStart(paper,+part,+(sel?.value||setNo));return}
 if(action==='study-pane'){studySwitch(value);return}
 if(action==='mistake-scope'){mistakeScope=value;render();return}
 if(action==='grammar-topic'){grammarTopic=+index;grammarAnswers={};grammarResult=false;render();return}
 if(action==='grammar-pick'&&!grammarResult){grammarAnswers[+index]=value;render();return}
 if(action==='grammar-reset'){grammarAnswers={};grammarResult=false;render();return}
 if(action==='grammar-finish'){const items=topicLessons[grammarTopic][level==='movers'?'m':'f'];if(Object.keys(grammarAnswers).length!==items.length)return;grammarResult=true;const score=items.filter((x,i)=>grammarAnswers[i]===x[1]).length;store.grammar[level+'-'+grammarTopic]={correct:score,total:items.length,date:new Date().toISOString()};save();render();return}
 if(action==='setprev'||action==='setnext'){setSet(setNo+(action==='setnext'?1:-1));return}
 if(action==='testvoice'){stop();window.BLOOM_TTS?.play([{t:'Hello! Welcome to Bloom English.',who:0,pause:800},{t:'Are you ready? Let us listen and have fun!',who:1}],audioOpts());return}
 if(action==='tab'){setTab(value);return}
 if(action==='start'){start(paper,+part,mode);return}
 if(action==='say'){say(text);return}
 if(action==='flip'){flipped=!flipped;render();return}
 if(action==='voc'||action==='nextvoc'||action==='prevvoc'){vi=action==='voc'?+index:(vi+(action==='nextvoc'?1:-1)+data().vocab.length)%data().vocab.length;flipped=false;render();return}
 if(action==='known'){const w=data().vocab[vi][0],a=store.vocab[level]||[];store.vocab[level]=a.includes(w)?a.filter(x=>x!==w):a.concat(w);save();render();return}
 if(!run)return;
 if(action==='home'){if(!run.done&&!confirm(L('Lưu bài để làm tiếp sau?','Save unfinished work to resume later?')))return;draftSave();clearMedia();stop();run=null;tab='home';render(true);return}
 if(action==='retry'){const {paper,part,mode,parts}=run;start(paper,mode==='mock'?parts[0]:part,mode);return}
 if(action==='nextpaper'){const next=papers[papers.indexOf(run.paper)+1];if(next)start(next,0,'mock');return}
 if(action==='mark'){resultMark(k,value);return}
 if(run.done)return;
 if(action==='finish'){finish();return}
 if(action==='part'){if(index!=='')navigate(+index);return}
 if(action==='audio'){playAudio();return}
 if(action==='audio-fallback'){playAudio(true);return}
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
function openRoute(){loadRecordings();loadCues();const m=/^#young-(movers|flyers)$/.exec(location.hash);if(m){try{history.replaceState(null,'','#young')}catch(e){}if(level!==m[1]){setLevel(m[1]);return}}render()}
let wasActive=active();document.addEventListener('bloom:view',e=>{if(e.detail==='young'){wasActive=true;openRoute()}else if(wasActive){wasActive=false;draftSave();mediaStop();stop()}});
document.querySelector('.lang')?.addEventListener('click',()=>{if(active())setTimeout(render,0)});
const style=document.createElement('style');
style.id='yl-css';
style.textContent=`
.yl-extra-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.yl-extra-row small{display:block;color:var(--soft);font-size:13px}.yl-study-card audio,.yl-explanation audio{max-width:100%;height:42px}.yl-study-card label{max-width:100%;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.yl-study-card input[type=file]{max-width:100%;font-size:12px}.yl-study-card input,.yl-study-card select{max-width:100%}.yl-note{overflow-wrap:anywhere}.yl-explanation ul{padding-left:22px}.yl-study-card h2{overflow-wrap:anywhere}

.yl-rec-label{border-radius:7px;background:var(--card);color:var(--ok);font-size:11px;padding:2px 5px;white-space:nowrap}.yl-subnav{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.yl-daily{margin:12px 0 18px;padding:18px!important}.yl-daily h3{margin:0}.yl-daily p{margin:5px 0}.yl-daily-list{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.yl-daily-list>div{display:flex;justify-content:space-between;align-items:center;gap:9px;background:var(--lav);padding:10px;border-radius:12px}.yl-daily-list small{display:block;font-size:13px;color:var(--soft)}.yl-drill-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.yl-study-card{padding:16px!important;display:flex;flex-direction:column;gap:9px}.yl-study-card h3,.yl-study-card p{margin:0}.yl-study-card small,.yl-drillmeta{color:var(--soft);font-size:13px}.yl-drillactions{display:grid;gap:8px;margin-top:auto}.yl-topicgrid{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.yl-explanation{background:var(--lav);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14px}.yl-explanation summary{cursor:pointer;font-weight:700}.yl-proof{border-left:3px solid var(--lav2);padding-left:8px}.yl-explanation p{font-size:14px;margin:6px 0}.yl-study-card .yl-question{margin:0}.yl-study-card select{width:100%}@media(max-width:650px){.yl-daily-list,.yl-drill-grid{grid-template-columns:1fr}.yl-daily-list>div{flex-wrap:wrap}}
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
