/* Bloom English: "Nghe giọng thật" tab inside the Lên C1 view.
   A short list of free podcasts and news programmes at C1 level, each checked on its official site on 22 Dec 2026.
   The app only links to the official pages: it never embeds, copies or stores their audio or transcripts.
   Each source has a set of questions written for this site that work with any episode, and a listening log.
   Saved in S.c1.vl = {id: {d, s, t, min, notes, ph, x}} (an object, so cloud sync keeps entries from both devices;
   x=true hides a deleted entry and stays true after a merge).
   c1-plus.js calls window.C1_EXT.voice.render(box, ctx) and .leave(). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate}=B;
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const fmtDay=s=>{const [y,m,d]=s.split('-');return (+d)+'/'+(+m)};

/* kind: news, talk (conversation, interview), story (explainer, documentary), ted, learn */
const SRC=[
{id:'pbs',n:'PBS News Hour',by:'PBS',url:'https://www.pbs.org/newshour/video',kind:'news',acc:['Mỹ','US'],len:['Bản tin đầy đủ khoảng 1 giờ, có các phóng sự ngắn','Full programme about an hour, plus short segments'],tr:false,
 d:['Bản tin truyền hình buổi tối của Mỹ: tin chính trong ngày, phỏng vấn dài và phóng sự. Giọng phát thanh viên rõ, tốc độ vừa phải.','The main US evening news programme: the day\'s news, long interviews and reports. Clear newsreader English at a steady pace.'],
 tip:['Chọn một phóng sự 6 đến 10 phút thay vì cả bản tin.','Pick one 6 to 10 minute report rather than the whole programme.']},
{id:'pm',n:'Planet Money',by:'NPR',url:'https://www.npr.org/podcasts/510289',kind:'story',acc:['Mỹ','US'],len:['Tập ngắn, kể chuyện kinh tế','Short economics stories'],tr:true,
 d:['Kinh tế học kể bằng câu chuyện đời thường: giá cả, việc làm, thương mại. Nhiều từ vựng kinh tế và cách giải thích rất dễ theo.','Economics through everyday stories: prices, jobs, trade. Lots of economic vocabulary, explained clearly.'],
 tip:['Mỗi tập có liên kết Transcript trên trang NPR. Nghe trước, đọc sau. Các tập đánh dấu Planet Money+ là phần trả phí, bỏ qua.','Each episode has a Transcript link on the NPR page. Listen first, read after. Skip anything marked Planet Money+, which is paid.']},
{id:'frk',n:'Freakonomics Radio',by:'Freakonomics',url:'https://www.freakonomics.com/series-full/freakonomics-radio/',kind:'story',acc:['Mỹ','US'],len:['Thường 40 đến 60 phút','Usually 40 to 60 minutes'],tr:true,
 d:['Những câu hỏi bất ngờ về kinh tế, tâm lý và xã hội, nhiều phỏng vấn chuyên gia. Rất hợp để luyện nghe lập luận dài.','Surprising questions about economics, psychology and society, with many expert interviews. Great for following long arguments.'],
 tip:['Trang chính thức có transcript cho từng tập. Tập ghi PLUS cần trả phí, hãy chọn tập khác.','The official site has a transcript for each episode. Episodes marked PLUS are paid, so choose another.']},
{id:'hb',n:'Hidden Brain',by:'Hidden Brain Media',url:'https://www.hiddenbrain.org/stories/',kind:'story',acc:['Mỹ','US'],len:['Thường khoảng 50 phút','Usually around 50 minutes'],tr:false,
 d:['Tâm lý học và hành vi con người: vì sao ta quyết định, nhớ, quên, ghen tị. Người dẫn nói chậm, rõ, kể chuyện cuốn hút.','Psychology and human behaviour: why we decide, remember, forget, envy. The host speaks slowly and clearly and tells a good story.'],
 tip:['Nghe miễn phí trên trang hoặc ứng dụng podcast; phần Hidden Brain+ là thêm, không cần.','Free on the site or in any podcast app; Hidden Brain+ is optional extra content.']},
{id:'99pi',n:'99% Invisible',by:'Roman Mars',url:'https://99percentinvisible.org/about/the-show/',kind:'story',acc:['Mỹ','US'],len:['Thường 30 đến 45 phút','Usually 30 to 45 minutes'],tr:true,
 d:['Thiết kế và kiến trúc quanh ta: cây cầu, phông chữ, lá cờ, thành phố. Nhiều từ mô tả và kể chuyện giàu hình ảnh.','The design and architecture around us: bridges, fonts, flags, cities. Rich descriptive language and storytelling.'],
 tip:['Mỗi tập trên trang có liên kết Transcript và bài viết đi kèm.','Each episode page has a Transcript link and an article.']},
{id:'ted',n:'TED Talks',by:'TED',url:'https://www.ted.com/talks',kind:'ted',acc:['Nhiều giọng','Many accents'],len:['Phần lớn 5 đến 20 phút','Mostly 5 to 20 minutes'],tr:true,
 d:['Bài nói ngắn về khoa học, xã hội, công nghệ, nghệ thuật. Nhiều giọng khác nhau: Anh, Mỹ, Ấn, Phi, Úc. Hợp để luyện nói theo cấu trúc một bài thuyết trình.','Short talks on science, society, technology and art, in many accents: British, American, Indian, African, Australian. Good models for structured presentations.'],
 tip:['Bấm Read transcript dưới video để mở lời thoại; có phụ đề nhiều thứ tiếng. Lần đầu xem không phụ đề.','Press Read transcript under the video; subtitles exist in many languages. Watch the first time without them.']},
{id:'abcc',n:'Conversations',by:'ABC (Úc)',url:'https://www.abc.net.au/listen/programs/conversations',kind:'talk',acc:['Úc','Australian'],len:['Khoảng 45 đến 55 phút','About 45 to 55 minutes'],tr:false,
 d:['Phỏng vấn dài, kể lại cuộc đời những người có câu chuyện khác thường. Tiếng Anh tự nhiên, nhiều thành ngữ và giọng Úc.','Long interviews about people with unusual life stories. Natural English, plenty of idioms and Australian accents.'],
 tip:['Nghe 15 phút đầu là đủ cho một buổi 30 phút.','The first 15 minutes are enough for a 30-minute session.']},
{id:'aitm',n:'All in the Mind',by:'ABC (Úc)',url:'https://www.abc.net.au/listen/programs/allinthemind/',kind:'story',acc:['Úc','Australian'],len:['Khoảng 30 phút','About 30 minutes'],tr:false,
 d:['Tâm lý, não bộ và sức khỏe tinh thần, giải thích qua phỏng vấn nhà nghiên cứu. Độ dài vừa một buổi học.','Psychology, the brain and mental wellbeing, explained through interviews with researchers. Just the right length for one session.'],
 tip:['Ghi lại các từ chuyên ngành tâm lý, rất hay gặp trong bài đọc C1.','Note the psychology terms; they come up often in C1 reading.']},
{id:'bigi',n:'Big Ideas',by:'ABC (Úc)',url:'https://www.abc.net.au/listen/programs/bigideas/',kind:'talk',acc:['Úc và nhiều giọng','Australian and others'],len:['Khoảng 55 đến 60 phút','About 55 to 60 minutes'],tr:false,
 d:['Bài giảng, tọa đàm và tranh luận về triết học, chính trị, văn hóa. Văn phong học thuật, sát với phần nghe bài giảng ở trình độ C1.','Lectures, panels and debates on philosophy, politics and culture. Academic English, close to C1 lecture-style listening.'],
 tip:['Chọn một phần 15 phút; nghe hai lần.','Choose a 15-minute section and listen twice.']},
{id:'cbci',n:'Ideas',by:'CBC (Canada)',url:'https://www.cbc.ca/radio/podcasts/documentaries/the-best-of-ideas',kind:'story',acc:['Canada','Canadian'],len:['Khoảng 55 phút','About 55 minutes'],tr:false,
 d:['Phim tài liệu phát thanh về lịch sử, khoa học và xã hội, có tập mới các ngày trong tuần. Giọng Canada rõ, nhịp chậm rãi.','Radio documentaries on history, science and society, with new episodes on weekdays. Clear Canadian English at a calm pace.'],
 tip:['Mỗi tập dài, nên nghe theo từng phần 15 phút.','Episodes are long, so listen in 15-minute parts.']},
{id:'lep',n:'Luke\'s English Podcast',by:'Luke Thompson',url:'https://teacherluke.co.uk/archive-of-episodes-1-149/',kind:'learn',acc:['Anh','British'],len:['Khác nhau, nhiều tập dài','Varies; many long episodes'],tr:false,
 d:['Podcast của một giáo viên người Anh dành cho người học trình độ cao: trò chuyện tự nhiên, giải thích từ vựng, thành ngữ và văn hóa Anh.','A British teacher\'s podcast for advanced learners: natural conversation, plus explanations of vocabulary, idioms and British culture.'],
 tip:['Rất nhiều tập miễn phí; phần Premium là trả phí, không cần.','Lots of free episodes; Premium is paid and not needed.']}
];
const KINDS=[['all','Tất cả','All'],['news','Tin tức','News'],['talk','Phỏng vấn, tọa đàm','Interviews, talks'],['story','Giải thích, kể chuyện','Explainers, stories'],['ted','Bài nói TED','TED talks'],['learn','Cho người học','For learners']];

/* Questions written for this site; they work with any episode of that kind. */
const COMMON={
 before:[['Đọc tên tập và mô tả ngắn. Bạn đoán tập này sẽ trả lời câu hỏi gì?','Read the title and short description. What question do you expect the episode to answer?'],['Viết ra 5 từ tiếng Anh bạn nghĩ sẽ nghe thấy.','Write down 5 English words you expect to hear.']],
 lang:[['Ghi 5 cụm từ đi kèm hay (ví dụ: động từ + danh từ) và câu chứa chúng.','Note 5 useful collocations (for example verb + noun) and the sentence each was in.'],['Một người nói đã diễn đạt ý chắc chắn hay chưa chắc chắn bằng cách nào (might, it seems, there is evidence that…)?','How did a speaker show certainty or doubt (might, it seems, there is evidence that…)?'],['Chọn 2 câu và nói lại theo (shadowing) đến khi khớp nhịp.','Pick 2 sentences and shadow them until your rhythm matches.']],
 after:[['Tóm tắt tập này trong 60 giây, nói thành tiếng, không nhìn ghi chú.','Summarise the episode aloud in 60 seconds without your notes.'],['Viết 80 đến 120 từ: bạn đồng ý hay không với ý chính, vì sao?','Write 80 to 120 words: do you agree with the main point, and why?']]};
const QS={
 news:{gist:[['Tin chính là gì: chuyện gì xảy ra, ở đâu, ai bị ảnh hưởng?','What is the main story: what happened, where, and who is affected?'],['Bản tin có giọng trung lập không, hay có chỗ nghiêng về một phía?','Is the report neutral, or does it lean one way anywhere?']],detail:[['Ghi 3 con số, ngày tháng hoặc tên riêng được nhắc đến.','Note 3 numbers, dates or names that are mentioned.'],['Điều nào là sự thật đã xác nhận, điều nào chỉ là lời ai đó nói?','Which points are confirmed facts and which are only someone\'s claims?'],['Ai được phỏng vấn, và họ ủng hộ hay phản đối điều gì?','Who is interviewed, and what do they support or oppose?']]},
 talk:{gist:[['Khách mời là ai, và vì sao câu chuyện hay quan điểm của họ đáng nghe?','Who is the guest, and why is their story or view worth hearing?'],['Bước ngoặt hoặc lập luận quan trọng nhất trong cuộc trò chuyện là gì?','What is the key turning point or argument in the conversation?']],detail:[['Người dẫn hỏi một câu khó ở đâu, và khách trả lời thế nào?','Where does the host ask a difficult question, and how does the guest answer?'],['Ghi 2 ví dụ hoặc giai thoại khách dùng để minh họa.','Note 2 examples or anecdotes the guest uses.'],['Có chỗ nào hai người không đồng ý hoặc khách tự sửa lại ý mình không?','Is there a point where they disagree, or the guest qualifies what they said?']]},
 story:{gist:[['Tập này mở đầu bằng câu đố hay vấn đề gì? Cuối tập nó được giải đáp ra sao?','What puzzle or problem opens the episode, and how is it answered by the end?'],['Thái độ của người dẫn với chủ đề: tò mò, hoài nghi, lo lắng hay hào hứng?','What is the host\'s attitude to the topic: curious, sceptical, worried or excited?']],detail:[['Ghi 3 bằng chứng (nghiên cứu, số liệu, nhân chứng) được dùng.','Note 3 pieces of evidence (studies, figures, witnesses) that are used.'],['Một chuyên gia đưa ra cách giải thích nào? Có ý kiến trái chiều không?','What explanation does an expert give? Is there an opposing view?'],['Kết luận cuối cùng chắc chắn đến đâu?','How certain is the final conclusion?']]},
 ted:{gist:[['Ý lớn duy nhất của diễn giả là gì? Viết trong một câu.','What is the speaker\'s one big idea? Write it in one sentence.'],['Diễn giả mở đầu thế nào để thu hút người nghe?','How does the speaker open to grab attention?']],detail:[['Ghi các phần chính của bài nói theo thứ tự.','List the main parts of the talk in order.'],['Bằng chứng hoặc câu chuyện nào thuyết phục bạn nhất?','Which evidence or story convinces you most?'],['Diễn giả kêu gọi người nghe làm gì ở cuối?','What does the speaker ask the audience to do at the end?']]},
 learn:{gist:[['Tập này dạy hoặc bàn về điều gì?','What does the episode teach or discuss?'],['Bạn hiểu được khoảng bao nhiêu phần trăm ở lần nghe đầu?','Roughly what percentage did you understand the first time?']],detail:[['Ghi 5 từ hoặc thành ngữ được giải thích và ví dụ đi kèm.','Note 5 words or idioms that are explained, with their examples.'],['Có điểm văn hóa Anh nào mới với bạn không?','Was there a point about British culture that was new to you?'],['Dùng 2 thành ngữ vừa học để đặt câu về cuộc sống của bạn.','Use 2 of the new idioms in sentences about your own life.']]}};
const STEPS=[['Trước khi nghe','Before listening','before'],['Lần nghe 1: ý chính, không đọc lời thoại','First listen: the gist, no transcript','gist'],['Lần nghe 2: chi tiết','Second listen: details','detail'],['Ngôn ngữ','Language','lang'],['Sau khi nghe: nói và viết','After listening: speak and write','after']];
const qsFor=kind=>{const k=QS[kind]||QS.story;return {before:COMMON.before,gist:k.gist,detail:k.detail,lang:COMMON.lang,after:COMMON.after}};

const st=()=>{const S=B.getS();if(!S.c1||typeof S.c1!=='object')S.c1={done:{},ans:{}};if(!S.c1.vl||typeof S.c1.vl!=='object'||Array.isArray(S.c1.vl))S.c1.vl={};return S};
const logs=()=>Object.entries(st().c1.vl).filter(([k,v])=>v&&typeof v==='object'&&!v.x).sort((a,b)=>(b[1].d||'').localeCompare(a[1].d||'')||(b[1].at||0)-(a[1].at||0));
const minOn=d=>logs().filter(([k,v])=>v.d===d).reduce((a,[k,v])=>a+(+v.min||0),0);
function weekMin(){const d=new Date();let n=0;for(let i=0;i<7;i++){n+=minOn(ymd(d));d.setDate(d.getDate()-1)}return n}

const V={kind:'all',open:null,form:{t:'',min:'',notes:'',ph:''},showLog:false};
try{const v=localStorage.getItem('bloom-c1voice-kind');if(KINDS.some(k=>k[0]===v))V.kind=v}catch(e){}
let box=null;
const q=s=>box&&box.querySelector(s);
const src=id=>SRC.find(s=>s.id===id);

function introHTML(){const w=weekMin(),t=minOn(today());
  return `<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Nghe giọng thật','Real voices')}</h3><span class="badge">${L('Tuần này','This week')}: ${w} ${L('phút','min')}${t?' · '+L('hôm nay','today')+' '+t:''}</span></div>
  <p class="muted" style="margin-top:6px">${L('Ở trình độ C1 bạn cần quen với tốc độ, giọng và cách nói tự nhiên của người bản xứ. Đây là các podcast và chương trình miễn phí, mức C1, đã được kiểm tra trên trang chính thức ngày 22/12/2026. Bấm để mở trang gốc trong tab mới; ứng dụng không sao chép âm thanh hay lời thoại của họ.','At C1 you need to cope with natural speed, accents and real speech. These are free C1-level podcasts and programmes, each checked on its official site on 22 Dec 2026. Links open the official page in a new tab; the app never copies their audio or transcripts.')}</p>
  <details style="margin-top:6px"><summary style="cursor:pointer;font-weight:700">${L('Cách luyện 30 phút với một tập bất kỳ','How to use any episode in 30 minutes')}</summary><ol style="margin:8px 0 0;padding-left:1.3em;line-height:1.6">
  <li>${L('Chọn một tập hoặc một đoạn 10 đến 15 phút.','Choose an episode or a 10 to 15 minute section.')}</li>
  <li>${L('Đọc câu hỏi "Trước khi nghe", rồi nghe lần 1 để nắm ý chính, không bật phụ đề.','Read the "Before listening" questions, then listen once for the gist with no subtitles.')}</li>
  <li>${L('Nghe lần 2, dừng lại để trả lời câu hỏi chi tiết và ghi cụm từ hay.','Listen again, pausing to answer the detail questions and note useful phrases.')}</li>
  <li>${L('Nếu có lời thoại, đọc lại những chỗ chưa nghe ra.','If there is a transcript, read the parts you missed.')}</li>
  <li>${L('Tóm tắt thành tiếng trong 60 giây, rồi ghi lại vào nhật ký bên dưới.','Summarise aloud for 60 seconds, then save it in the log below.')}</li></ol></details></div>`}

function listHTML(){const list=SRC.filter(s=>V.kind==='all'||s.kind===V.kind);
  return `<div class="tabs" style="margin-top:18px" role="group" aria-label="${L('Loại chương trình','Type')}">${KINDS.map(([k,v,e])=>`<button data-vkind="${k}" aria-pressed="${V.kind===k}">${L(v,e)}</button>`).join('')}</div>
  <div class="vcgrid">${list.map(s=>{const n=logs().filter(([k,v])=>v.s===s.id).length;return `<div class="card vsrc${V.open===s.id?' cur':''}"><div class="rtop"><span class="badge">${L(...s.acc)}</span><span class="muted">${esc(s.by)}</span></div>
    <h3 style="font-size:22px;margin:8px 0 2px">${esc(s.n)}</h3><p class="muted" style="margin:0 0 6px;font-size:15px">${L(...s.len)}${s.tr?' · '+L('có lời thoại','transcripts'):''}${n?' · '+L('đã ghi ','logged ')+n:''}</p>
    <p style="margin:0 0 6px">${L(...s.d)}</p><p class="muted" style="margin:0 0 10px;font-size:15px">${L(...s.tip)}</p>
    <div class="row" style="gap:8px"><a class="vlink" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${L('Mở trang chính thức','Open official site')} ↗</a><button class="soft" data-vopen="${s.id}">${V.open===s.id?L('Đang mở câu hỏi','Questions open'):L('Câu hỏi và ghi lại','Questions and log')}</button></div></div>`}).join('')}</div>`}

function formHTML(){const s=src(V.open);if(!s)return '';const qs=qsFor(s.kind),f=V.form;
  return `<div class="card" id="vForm" style="margin-top:18px"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${esc(s.n)}: ${L('câu hỏi cho tập bạn chọn','questions for your episode')}</h3><button class="ghost" id="vClose">${L('Đóng','Close')}</button></div>
  <p class="muted" style="margin-top:6px">${L('Các câu hỏi này dùng được với mọi tập. Trả lời vào phần ghi chú, bằng tiếng Anh nếu được.','These questions work with any episode. Answer in the notes, in English if you can.')}</p>
  ${STEPS.map(([v,e,k])=>`<p style="margin:12px 0 4px"><b>${L(v,e)}</b></p><ol style="margin:0;padding-left:1.3em;line-height:1.55">${qs[k].map(x=>`<li>${L(x[0],x[1])}<span class="muted" style="display:block;font-size:14.5px">${LANG2()?esc(x[1]):''}</span></li>`).join('')}</ol>`).join('')}
  <div class="grid2" style="margin-top:16px;gap:12px"><label>${L('Tên tập (tùy chọn)','Episode title (optional)')}<input id="vT" value="${esc(f.t)}" maxlength="140"></label><label>${L('Số phút đã nghe','Minutes listened')}<input id="vMin" type="number" min="1" max="240" inputmode="numeric" value="${esc(f.min)}"></label></div>
  <label style="display:block;margin-top:10px">${L('Câu trả lời và ghi chú','Answers and notes')}<textarea id="vNotes" rows="6" style="width:100%">${esc(f.notes)}</textarea></label>
  <label style="display:block;margin-top:10px">${L('Cụm từ mới, mỗi dòng một cụm, dạng: cụm từ = nghĩa','New phrases, one per line, as: phrase = meaning')}<textarea id="vPh" rows="3" style="width:100%" placeholder="tip the balance = làm cán cân nghiêng về một phía">${esc(f.ph)}</textarea></label>
  <div class="row" style="margin-top:12px;gap:8px"><button id="vSave">${L('Lưu vào nhật ký nghe','Save to listening log')}</button><button class="soft" id="vAddPh">${L('Thêm cụm từ vào Ôn tập','Add phrases to Review')}</button></div></div>`}
const LANG2=()=>B.lang&&B.lang()!=='en';

function logHTML(){const ls=logs();if(!ls.length)return `<div class="card" style="margin-top:18px"><h3 style="margin:0 0 6px">${L('Nhật ký nghe','Listening log')}</h3><p class="muted" style="margin:0">${L('Chưa có tập nào. Sau khi nghe, mở "Câu hỏi và ghi lại" ở một chương trình để lưu.','Nothing yet. After listening, open "Questions and log" on a programme to save it.')}</p></div>`;
  const shown=V.showLog?ls:ls.slice(0,6);
  return `<div class="card" style="margin-top:18px"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Nhật ký nghe','Listening log')}</h3><span class="badge">${ls.length} ${L('tập','episodes')} · ${ls.reduce((a,[k,v])=>a+(+v.min||0),0)} ${L('phút','min')}</span></div>
  <div class="vlog">${shown.map(([k,v])=>{const s=src(v.s);return `<details class="vlrow"><summary><b>${fmtDay(v.d)}</b> · ${esc(s?s.n:v.s)}${v.t?': '+esc(v.t):''} <span class="muted">· ${+v.min||0} ${L('phút','min')}</span></summary>${v.notes?`<p style="white-space:pre-line;margin:6px 0">${esc(v.notes)}</p>`:''}${v.ph?`<p class="muted" style="white-space:pre-line;margin:6px 0">${esc(v.ph)}</p>`:''}<button class="ghost" data-vdel="${esc(k)}" style="min-height:34px">${L('Xóa mục này','Delete entry')}</button></details>`}).join('')}</div>
  ${ls.length>6?`<button class="ghost" id="vMore" style="margin-top:8px">${V.showLog?L('Thu gọn','Show less'):L('Xem tất cả','Show all')}</button>`:''}</div>`}

function draw(){if(!box)return;const y=scrollY;box.innerHTML=introHTML()+listHTML()+formHTML()+logHTML();scrollTo(0,y)}
function readForm(){const g=id=>{const e=q('#'+id);return e?e.value:''};V.form={t:g('vT'),min:g('vMin'),notes:g('vNotes'),ph:g('vPh')}}
function parsePh(text){return String(text).split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.+?)\s*(?:=|:|–|—|\s-\s)\s*(.+)$/);return m?{w:m[1].trim(),m:m[2].trim()}:{w:x,m:''}}).filter(x=>x.w&&x.w.length<=60)}
function addPh(text){const S=st();S.words=S.words||[];let n=0;parsePh(text).forEach(p=>{if(S.words.some(v=>v&&v.w&&v.w.toLowerCase()===p.w.toLowerCase()))return;S.words.push({w:p.w,m:p.m||L('(từ nhật ký nghe)','(from listening log)'),e:'',x:''});n++});B.save();return n}

function onClick(e){const t=e.target.closest('button');if(!t||!box||!box.contains(t))return;
  if(t.dataset.vkind){V.kind=t.dataset.vkind;try{localStorage.setItem('bloom-c1voice-kind',V.kind)}catch(er){}draw();return}
  if(t.dataset.vopen){if(V.open!==t.dataset.vopen)V.form={t:'',min:'',notes:'',ph:''};V.open=t.dataset.vopen;draw();const f=q('#vForm');if(f)f.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(t.id==='vClose'){readForm();V.open=null;draw();return}
  if(t.id==='vAddPh'){readForm();if(!V.form.ph.trim())return toast(L('Hãy viết cụm từ trước, mỗi dòng một cụm','Write the phrases first, one per line'));const n=addPh(V.form.ph);toast(n?L('Đã thêm '+n+' cụm vào Ôn tập','Added '+n+' phrases to Review'):L('Các cụm này đã có trong Ôn tập','These are already in Review'));return}
  if(t.id==='vSave'){readForm();const min=Math.max(0,Math.min(240,Math.round(+V.form.min||0)));if(!min)return toast(L('Hãy điền số phút đã nghe','Enter how many minutes you listened'));
    const S=st(),id='v'+Date.now().toString(36);S.c1.vl[id]={d:today(),s:V.open,t:V.form.t.trim().slice(0,140),min,notes:V.form.notes.trim().slice(0,4000),ph:V.form.ph.trim().slice(0,1500),at:Date.now()};B.save();
    if(min>=10)B.awardOnce('c1voice',Math.min(25,8+Math.round(min/3)),'listen');else toast(L('Đã lưu vào nhật ký nghe','Saved to your listening log'));
    V.form={t:'',min:'',notes:'',ph:''};V.open=null;draw();celebrate(q('.vlog')||box);return}
  if(t.dataset.vdel){const o=st().c1.vl[t.dataset.vdel];if(o){o.x=true;B.save();draw();toast(L('Đã xóa mục này','Entry deleted'))}return}
  if(t.id==='vMore'){V.showLog=!V.showLog;draw();return}
}
function onInput(e){const t=e.target;if(t&&['vT','vMin','vNotes','vPh'].includes(t.id))readForm()}
let bound=null;
function render(b){if(bound&&bound!==b){bound.removeEventListener('click',onClick);bound.removeEventListener('input',onInput)}box=b;if(bound!==b){b.addEventListener('click',onClick);b.addEventListener('input',onInput);bound=b}draw()}
function leave(){if(box)readForm();box=null}
window.C1_EXT=window.C1_EXT||{};
window.C1_EXT.voice={render,leave,minOn,today:()=>minOn(today()),sources:()=>SRC.map(s=>({id:s.id,n:s.n,url:s.url}))};
})();
