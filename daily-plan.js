/* Bloom English: "Lộ trình 30 phút hôm nay" on the home page.
   Builds a 30-minute plan each day from what the learner most needs:
   - the two weakest skills in the latest monthly test (S.lvl), or, before any test, the skills practised least;
   - words due in Review and questions due in the Mistake notebook.
   Blocks link straight to the right lesson, task or drill. Most blocks tick themselves when the work is done;
   every block can also be ticked by hand.
   Saved in S.dp['YYYY-MM-DD'] = {p: plan as a JSON string, tick: {key: 1}, ok: 1 when finished}.
   Strings, objects and numbers only, so cloud sync merges it without duplicates. */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate}=B;
const box=document.getElementById('dayPlan');if(!box)return;
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const LS=window.C1_LESSONS||[],TS=window.C1_TASKS||[];
const EXT=()=>window.C1_EXT||{};
const SK={vocab:['Từ vựng','Vocabulary'],grammar:['Ngữ pháp','Grammar'],read:['Đọc','Reading'],listen:['Nghe','Listening'],write:['Viết','Writing'],speak:['Nói','Speaking']};
const ORDER=['listen','speak','write','read','grammar','vocab'];
const monthName=k=>{const [y,m]=k.split('-');return L('tháng '+(+m)+'/'+y,new Date(+y,+m-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'}))};

const S=()=>B.getS();
const c1=()=>{const s=S();return s.c1&&typeof s.c1==='object'?s.c1:{}};
const dpAll=()=>{const s=S();if(!s.dp||typeof s.dp!=='object'||Array.isArray(s.dp))s.dp={};return s.dp};
function lastTest(){const lv=S().lvl||{},ks=Object.keys(lv).sort();return ks.length?{k:ks[ks.length-1],r:lv[ks[ks.length-1]]}:null}

/* Which skills to work on, weakest first. */
function ranking(){const lt=lastTest();
  if(lt&&lt.r&&lt.r.sc){const arr=Object.keys(SK).map(k=>[k,lt.r.sc[k]]).filter(([k,v])=>typeof v==='number');
    if(arr.length>=2){arr.sort((a,b)=>a[1]-b[1]||ORDER.indexOf(a[0])-ORDER.indexOf(b[0]));
      const have=arr.map(a=>a[0]),skipped=Object.keys(SK).filter(k=>!have.includes(k)&&(k==='write'||k==='speak'));
      /* A skipped Writing or Speaking section was never measured: it becomes the second focus. */
      const order=skipped.length?[have[0],skipped[0],...have.slice(1)]:have;
      return {order,src:'test',k:lt.k,sc:lt.r.sc,skipped}}}
  const cnt=S().count||{};const arr=Object.keys(SK).map(k=>[k,+cnt[k]||0]).sort((a,b)=>a[1]-b[1]||ORDER.indexOf(a[0])-ORDER.indexOf(b[0]));
  return {order:arr.map(a=>a[0]),src:'count'}}

const doneL=id=>{const d=c1().done;return !!(d&&d[id])};
/* The 48-week path (c1-path.js) comes first once started: its current week's next unfinished part. */
function nextLesson(kind){const pn=window.C1_PATH_NEXT&&window.C1_PATH_NEXT(kind);if(pn)return pn;const list=LS.filter(x=>x.kind===kind&&!x.wk);if(!list.length)return null;const fresh=list.find(x=>!doneL(x.id));if(fresh)return fresh;
  return list.slice().sort((a,b)=>(c1().done[a.id].sc/c1().done[a.id].tot)-(c1().done[b.id].sc/c1().done[b.id].tot)||(c1().done[a.id].d||'').localeCompare(c1().done[b.id].d||''))[0]}
function nextTask(kind){const pn=window.C1_PATH_NEXT&&window.C1_PATH_NEXT(kind);if(pn)return pn;const ws=c1().ws||{};const list=TS.filter(x=>x.kind===kind&&!x.wk);if(!list.length)return null;
  const draft=list.find(x=>ws[x.id]&&ws[x.id].text&&typeof ws[x.id].sc!=='number');if(draft)return draft;return list.find(x=>!ws[x.id]||typeof ws[x.id].sc!=='number')||list.slice().sort((a,b)=>(ws[a.id].sc||0)-(ws[b.id].sc||0))[0]}
function lastListened(){const d=c1().done||{};return LS.filter(x=>x.kind==='listen'&&d[x.id]).sort((a,b)=>(d[b.id].d||'').localeCompare(d[a.id].d||''))[0]||null}
const targetMinutes=()=>{const n=Number(window.BLOOM_GOAL?.goal?.()||30);return [10,15,20,30,45,60].includes(n)?n:30};
const dayNum=()=>Math.floor(new Date(today()+'T12:00:00').getTime()/864e5);

/* One block for a skill, as the main focus (12 minutes) or the second focus (8 minutes). */
function block(skill,main,used){
  const add=o=>Object.assign({s:skill,m:main?12:8},o);
  if(skill==='read'){if(main){const l=nextLesson('read');if(l)return add({k:'c1read',id:l.id})}return add({k:'readv'})}
  if(skill==='listen'){const useVoice=main?dayNum()%2===1:true;if(useVoice&&EXT().voice&&!used.has('voice'))return add({k:'voice'});const l=nextLesson('listen');if(l)return add({k:'c1listen',id:l.id});return add({k:'listenv'})}
  if(skill==='write'){if(main){const t=nextTask('write');if(t)return add({k:'ws',id:t.id})}return EXT().col&&!used.has('formal')?add({k:'formal'}):add({k:'writev'})}
  if(skill==='speak'){if(main){const t=nextTask('speak');if(t)return add({k:'ws',id:t.id})}const l=lastListened();return l?add({k:'shadow',id:l.id}):add({k:'speakv'})}
  if(skill==='vocab'){if(main&&EXT().game)return add({k:'game'});return EXT().col&&!used.has('col')?add({k:'col'}):add({k:'game'})}
  if(skill==='grammar'){if(EXT().col&&!used.has('kwt'))return add({k:'kwt',n:main?2:1});return add({k:'gram'})}
  return add({k:'readv'})}
const usedKey=b=>b.k==='voice'?'voice':b.k==='formal'?'formal':b.k==='col'?'col':b.k==='kwt'?'kwt':b.k+(b.id||'');

function build(){const rk=ranking(),used=new Set(),items=[];
  const srs=B.srsDueN?B.srsDueN():0,mist=window.BLOOM_MIST?window.BLOOM_MIST.due():0;
  /* Once the 48-week path has started, its next part is the main block and the weakest skill is the second. */
  const pt=window.C1_PATH_TODAY&&window.C1_PATH_TODAY();
  const main=pt?{s:pt.kind,m:12,k:pt.kind==='read'?'c1read':pt.kind==='listen'?'c1listen':'ws',id:pt.id}:block(rk.order[0],true,used);used.add(usedKey(main));
  const side=block(pt?(rk.order[0]===pt.kind?rk.order[1]||rk.order[0]:rk.order[0]):rk.order[1]||rk.order[0],false,used);used.add(usedKey(side));
  const filler=()=>{for(const k of ['col','kwt','formal'])if(EXT().col&&!used.has(k)){used.add(k);return {k,s:k==='col'?'vocab':k==='kwt'?'grammar':'write',m:5,n:1}}return {k:'game',s:'vocab',m:5}};
  /* Something from "Giao tiếp" every day: it takes a warm-up place when reviews leave one free, otherwise the second focus. */
  let tk=null;try{tk=window.TALK_TODAY?window.TALK_TODAY():null}catch(e){}
  if(srs)items.push({k:'rev',s:'vocab',m:5,n:srs});
  if(mist)items.push({k:'mist',s:'mix',m:5,n:mist});
  const both=items.length===2;
  if(!tk)while(items.length<2)items.push(filler());else if(!both){if(!items.length)items.push(filler());items.push({k:'talk',id:tk,s:'speak',m:5})}
  items.push(main,tk&&both?{k:'talk',id:tk,s:'speak',m:8}:side);
  const target=targetMinutes();
  // Preserve review priority, then select a focused plan that fits the chosen time.
  let selected=items;
  if(target===10||target===15){
    const review=items.filter(x=>x.k==='rev'||x.k==='mist');
    selected=[...review,main];
    if(!review.length&&target===15)selected=[items[0],main];
    if(selected.length===1)selected=[items[0],main];
    selected=selected.filter((x,i,a)=>a.findIndex(y=>usedKey(y)===usedKey(x))===i);
    const warm=selected.length-1,short=warm===2?3:Math.min(5,target-5);
    selected=selected.map((x,i)=>({...x,m:i===selected.length-1?target-warm*short:short}));
  }else if(target===20){
    selected=items.map((x,i)=>({...x,m:[3,3,8,6][i]}));
  }else if(target>=45){
    selected=[...items,{k:'apply',s:'speak',m:10},{k:'reviewAll',s:'mix',m:5}];
    if(target===60)selected.push({k:'project',s:'write',m:15});
  }
  return {v:3,target,rk:rk.order.slice(0,2),src:rk.src,items:selected}}

function rec(){const all=dpAll(),d=today();let r=all[d];if(!r||typeof r!=='object'||!r.p){r=all[d]=Object.assign(r&&typeof r==='object'?r:{},{p:JSON.stringify(build())});if(!r.tick||typeof r.tick!=='object')r.tick={};prune();B.save()}if(!r.tick||typeof r.tick!=='object')r.tick={};return r}
function prune(){const all=dpAll(),keys=Object.keys(all).sort();keys.slice(0,Math.max(0,keys.length-40)).forEach(k=>delete all[k])}
function plan(){try{const p=JSON.parse(rec().p);if(p&&Array.isArray(p.items)&&p.v===3&&p.target===targetMinutes())return p}catch(e){}const r=rec();r.p=JSON.stringify(build());B.save();return JSON.parse(r.p)}
const keyOf=b=>b.k+(b.id?':'+b.id:'');

/* Has the work for this block been done today? */
function autoDone(b){const s=S(),t=today(),c=c1(),col=EXT().col&&EXT().col.todayLog?EXT().col.todayLog():{},paid=s.paid||{};
  switch(b.k){
    case 'reviewAll':return s.rvDay===t;
    case 'apply':case 'project':return !!window.BLOOM_ENHANCE?.doneToday?.(b.k);
    case 'rev':return s.rvDay===t||(B.srsDueN&&B.srsDueN()===0);
    case 'mist':return !!window.BLOOM_MIST&&window.BLOOM_MIST.due()===0;
    case 'c1read':case 'c1listen':return !!(c.done&&c.done[b.id]&&c.done[b.id].d===t);
    case 'ws':return !!(c.ws&&c.ws[b.id]&&c.ws[b.id].d===t);
    case 'voice':return !!EXT().voice&&EXT().voice.today()>=(b.m>=12?10:5);
    case 'col':return (col.col||0)>=1;
    case 'kwt':return (col.kwt||0)>=(b.n||1);
    case 'formal':return (col.formal||0)>=3;
    case 'talk':return !!window.TALK_DONE&&window.TALK_DONE(b.id,t);
    case 'game':return Object.keys(paid).some(k=>k.startsWith(t+'|c1gm'));
    default:return false}}
const isDone=(b,r)=>!!(r.tick[keyOf(b)])||autoDone(b);

function info(b){const l=b.id?LS.find(x=>x.id===b.id):null,tk=b.id?TS.find(x=>x.id===b.id):null;
  switch(b.k){
    case 'apply':return {t:L('Thử thách dùng từ C1','Active C1 vocabulary'),d:L('Dùng từ đã học trong câu của chính bạn.','Use the vocabulary in your own sentences.'),href:'#lab',jump:'enhance:words'};
    case 'project':return {t:L('Lập luận và phản biện','Reasoning and debate'),d:L('Nêu lập trường, ví dụ, phản biện rồi kết luận.','Give a claim, evidence, counterargument and conclusion.'),href:'#lab',jump:'enhance:debate'};
    case 'reviewAll':return {t:L('Ôn tập cuối buổi','End-of-session review'),d:L('Ôn từ và câu sai còn đến hạn.','Review any remaining due words and mistakes.'),href:'#review'};
    case 'rev':return {t:L('Ôn '+b.n+' từ đến hạn','Review '+b.n+' due words'),d:L('Ôn ngắt quãng giúp từ đã học không bị quên.','Spaced review keeps learned words from fading.'),href:'#review'};
    case 'mist':return {t:L('Làm lại '+b.n+' câu trong Sổ lỗi sai','Redo '+b.n+' questions from your Mistakes'),d:L('Sửa đúng lỗi cũ là cách lên điểm nhanh nhất.','Fixing old mistakes is the quickest way to gain points.'),href:'#review'};
    case 'c1read':return {t:(/^w\d\d/.test(b.id||'')?L('Lộ trình tuần '+(+b.id.slice(1,3))+', bài đọc: ','Path week '+(+b.id.slice(1,3))+', reading: '):L('Bài đọc dài C1: ','Long C1 reading: '))+(l?l.t:''),d:L('Đọc kỹ và trả lời các câu hỏi ý chính, suy luận, thái độ.','Read closely and answer the gist, inference and attitude questions.'),href:'#c1',jump:'c1read:'+b.id};
    case 'c1listen':return {t:(/^w\d\d/.test(b.id||'')?L('Lộ trình tuần '+(+b.id.slice(1,3))+', bài nghe: ','Path week '+(+b.id.slice(1,3))+', listening: '):L('Bài nghe dài C1: ','Long C1 listening: '))+(l?l.t:''),d:L('Đọc câu hỏi trước, nghe một lần, trả lời rồi mới mở lời thoại.','Read the questions, listen once, answer, then open the transcript.'),href:'#c1',jump:'c1listen:'+b.id};
    case 'shadow':return {t:L('Shadowing 10 câu: ','Shadow 10 sentences: ')+(l?l.t:''),d:L('Nghe từng câu rồi nói lại theo, micro chấm độ khớp.','Listen to each sentence and repeat it; the mic scores the match.'),href:'#c1',jump:'c1listen:'+b.id};
    case 'ws':return tk&&tk.kind==='speak'?{t:(/^w\d\d/.test(b.id||'')?L('Lộ trình tuần '+(+b.id.slice(1,3))+', đề nói: ','Path week '+(+b.id.slice(1,3))+', speaking: '):L('Đề nói C1: ','C1 speaking task: '))+L(...tk.t),d:L('Chuẩn bị 1 phút, nói 2 đến 3 phút, rồi chấm hoặc tự đánh giá.','Prepare for a minute, speak for 2 to 3, then mark it or check yourself.'),href:'#c1',jump:'c1ws:speak:'+b.id}
      :{t:(/^w\d\d/.test(b.id||'')?L('Lộ trình tuần '+(+b.id.slice(1,3))+', đề viết: ','Path week '+(+b.id.slice(1,3))+', writing: '):L('Đề viết C1: ','C1 writing task: '))+(tk?L(...tk.t):''),d:L('Viết dàn ý và ít nhất một nửa bài hôm nay; bài viết được lưu để làm tiếp.','Plan it and write at least half today; your draft is saved for next time.'),href:'#c1',jump:'c1ws:write:'+b.id};
    case 'voice':return {t:L('Nghe giọng thật '+b.m+' phút','Real voices, '+b.m+' minutes'),d:L('Chọn một podcast hoặc bản tin, trả lời câu hỏi và ghi vào nhật ký nghe.','Pick a podcast or news report, answer the questions and log it.'),href:'#c1',jump:'c1voice'};
    case 'col':return {t:L('Cụm từ C1: một vòng 10 câu','C1 collocations: one round of 10'),d:L('Cụm từ đi kèm tự nhiên là điểm giám khảo C1 chấm nhiều.','Natural collocations carry a lot of weight with C1 examiners.'),href:'#c1',jump:'c1col:col'};
    case 'kwt':return {t:L('Biến đổi câu: '+(b.n||1)+' vòng 6 câu','Key word transformation: '+(b.n||1)+' round'+((b.n||1)>1?'s':'')+' of 6'),d:L('Luyện ngữ pháp C1 qua dạng bài viết lại câu với từ khóa.','Practise C1 grammar by rewriting sentences with a key word.'),href:'#c1',jump:'c1col:kwt'};
    case 'formal':return {t:L('Viết lại trang trọng: 3 câu','Make it formal: 3 sentences'),d:L('Đổi câu thân mật sang văn viết học thuật, so với bản mẫu.','Turn casual sentences into formal writing and compare with models.'),href:'#c1',jump:'c1col:formal'};
    case 'game':return {t:L('Trò chơi từ C1: một ván','C1 word game: one round'),d:L('Ôn từ khóa trong các bài đọc và bài nghe C1.','Revise key words from the C1 lessons.'),href:'#c1',jump:'c1game'};
    case 'talk':{const x=window.TALK_INFO&&window.TALK_INFO(b.id)||{t:'',d:''};return {t:x.t,d:x.d,href:'#talk',jump:'talk:'+b.id}}
    case 'gram':return {t:L('Một bài ngữ pháp','One grammar lesson'),d:L('Chọn một chủ điểm ngữ pháp và làm bài tập.','Pick a grammar topic and do its exercises.'),href:'#grammar'};
    case 'readv':return {t:L('Một bài đọc trong mục Đọc','One text in Reading'),d:L('Đọc nhanh lấy ý chính, rồi đọc lại tìm chi tiết.','Skim for the gist, then read again for detail.'),href:'#read'};
    case 'listenv':return {t:L('Nghe và chép chính tả','Listening and dictation'),d:L('Nghe từng câu và chép lại chính xác.','Listen to each sentence and write it down exactly.'),href:'#listen'};
    case 'writev':return {t:L('Nhật ký viết 100 từ','A 100-word journal entry'),d:L('Viết về một chủ đề C1 và nâng cấp từ.','Write on a C1 topic and upgrade your words.'),href:'#write'};
    case 'speakv':return {t:L('Một đề nói 2 phút','One 2-minute speaking task'),d:L('Nói liên tục 2 phút về một đề.','Speak for 2 minutes on one topic.'),href:'#speak'};
    default:return {t:b.k,d:'',href:'#home'}}}

function why(p,rk){const lt=lastTest();
  if(p.src==='test'&&lt){const f=k=>{const v=lt.r.sc[k];return L(...SK[k])+(typeof v==='number'?' '+v+'%':L(' (chưa làm)',' (not taken)'))};
    return L('Tập trung vào ','Focus on ')+`<b>${L(...SK[p.rk[0]])}</b>`+(p.rk[1]&&p.rk[1]!==p.rk[0]?L(' và ',' and ')+`<b>${L(...SK[p.rk[1]])}</b>`:'')+L(', hai kỹ năng thấp nhất trong bài kiểm tra ',', your two weakest skills in the ')+monthName(lt.k)+L('',' test')+' ('+p.rk.map(f).join(', ')+').'}
  return L('Chưa có bài kiểm tra tháng, nên hôm nay tập trung vào ','No monthly test yet, so today focuses on ')+`<b>${L(...SK[p.rk[0]])}</b>`+(p.rk[1]?L(' và ',' and ')+`<b>${L(...SK[p.rk[1]])}</b>`:'')+L(', phần bạn luyện ít nhất. ',', the parts you have practised least. ')+`<a href="#c1" data-jump="c1test">${L('Làm bài kiểm tra tháng','Take the monthly test')}</a>${L(' để lộ trình sát hơn.',' for a sharper plan.')}`}

function weekHTML(){const all=dpAll(),d=new Date();const days=[];for(let i=6;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);days.push(ymd(x))}
  const n=days.filter(k=>all[k]&&all[k].ok).length;
  return `<div class="dpWeek" aria-label="${L('7 ngày qua','Last 7 days')}">${days.map(k=>{const ok=all[k]&&all[k].ok,isT=k===today();return `<span class="${ok?'ok':''}${isT?' t':''}" title="${k}">${ok?'✓':new Date(k+'T12:00:00').getDate()}</span>`}).join('')}<span class="muted">${n}/7 ${L('ngày hoàn thành lộ trình','full days')}</span></div>`}

function render(){const r=rec(),p=plan();const items=p.items;let doneMin=0;let ex=null;try{ex=window.EXAM_TODAY_PARTS?window.EXAM_TODAY_PARTS():null}catch(e){}
  const rows=items.map(b=>{const i=info(b),dn=isDone(b,r),auto=autoDone(b);if(dn)doneMin+=b.m;
    return `<li class="${dn?'done':''}"><label class="dpTick" title="${L('Đánh dấu xong','Mark as done')}"><input type="checkbox" data-dpk="${esc(keyOf(b))}" ${dn?'checked':''} ${auto?'disabled':''} aria-label="${L('Xong','Done')}: ${esc(i.t)}"></label><div class="dpTxt"><span class="dpMin">${b.m} ${L('phút','min')}</span><b>${esc(i.t)}</b><span class="muted">${esc(i.d)}</span></div><a class="dpGo" href="${i.href}"${i.jump?` data-jump="${esc(i.jump)}"`:''}>${dn?L('Mở lại','Open'):L('Bắt đầu','Start')}</a></li>`}).join('');
  const total=items.reduce((a,b)=>a+b.m,0),all=doneMin>=total;
  if(all&&!r.ok){r.ok=1;B.save();if(B.awardOnce('dp30',15,p.rk[0]||'read'))setTimeout(()=>celebrate(box.querySelector('.dpHead')),50)}
  box.innerHTML=`<div class="card dpCard"><div class="row dpHead" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Lộ trình '+total+' phút hôm nay','Today\'s '+total+'-minute plan')}</h3><span class="badge">${doneMin}/${total} ${L('phút','min')}</span></div>
  <p class="muted" style="margin:6px 0 0">${why(p)}</p><div class="prog" style="margin:10px 0 4px"><i style="width:${Math.round(doneMin/total*100)}%"></i></div>
  ${ex&&ex.head?`<p style="margin:8px 0 0">🎯 ${ex.head}</p>`:''}
  <ol class="dpList">${rows}</ol>
  ${ex&&ex.extra&&ex.extra.length?`<p class="dpExtra"><span class="muted">${L('Còn thời gian thì làm thêm:','Extra if you have time:')}</span> ${ex.extra.join(' · ')}</p>`:''}
  <div class="row" style="justify-content:space-between;gap:8px;margin-top:6px">${weekHTML()}<button class="ghost" id="dpNew" style="min-height:36px">${L('Lập lại lộ trình','Rebuild the plan')}</button></div>
  ${ex&&ex.tip?`<p class="muted" style="margin:8px 0 0;font-size:14.5px">${ex.tip}</p>`:''}<p class="muted exSync" id="exSyncLine" style="margin:6px 0 0;font-size:14.5px"></p>
  ${all?`<p style="margin:10px 0 0"><b style="color:var(--ok)">${L('Đã hoàn thành '+total+' phút hôm nay. Ngày mai lộ trình mới sẽ tự cập nhật theo tiến độ của bạn.','Completed '+total+' minutes today. Tomorrow\'s plan will update from your progress.')}</b></p>`:''}</div>`;
  try{window.EXAM_SYNCLINE&&window.EXAM_SYNCLINE()}catch(e){}}

box.addEventListener('change',e=>{const t=e.target;if(!t.dataset||t.dataset.dpk===undefined)return;const r=rec();if(t.checked)r.tick[t.dataset.dpk]=1;else delete r.tick[t.dataset.dpk];B.save();render()});
box.addEventListener('click',e=>{const t=e.target.closest('#dpNew');if(!t)return;const r=rec();r.p=JSON.stringify(build());B.save();render();toast(L('Đã lập lại lộ trình theo dữ liệu mới nhất','Plan rebuilt from your latest results'))});
window.DAY_PLAN=()=>{try{render()}catch(e){}};
addEventListener('hashchange',()=>{if(!location.hash||location.hash==='#home')window.DAY_PLAN()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!location.hash||location.hash==='#home'))window.DAY_PLAN()});
render();
})();
