/* Bloom English: "Luyện AI" page (#ai). Six tabs, all through B.getAi() (/api/grade):
   chat   role-play conversation, marked at the end
   fix    ten questions made from the learner's own mistakes (BLOOM_AILOG and the mistake notebook)
   word   write a sentence with five of the words being learned
   sum    listen to a long C1 recording, summarise it, get the main points checked
   test   short exam-style exercises written by the AI
   log    history of AI marking: scores over time, repeated mistakes, every marked answer
   The AI answers in tagged lines; anything malformed is dropped before it is shown. */
(function(){
'use strict';
const B=window.BLOOM,C=window.BLOOM_CARD,A=window.BLOOM_AILOG,root=document.getElementById('aiRoot');if(!B||!C||!A||!root)return;
const {L,esc,toast,celebrate,shake,shuffle}=B;
const wc=t=>(String(t).trim().match(/\S+/g)||[]).length;
const $=s=>root.querySelector(s);
const ss={get:(k,d)=>{try{return JSON.parse(sessionStorage.getItem('ailab-'+k)||'null')||d}catch(e){return d}},set:(k,v)=>{try{sessionStorage.setItem('ailab-'+k,JSON.stringify(v))}catch(e){}}};
const TABS=[['chat','Hội thoại','Conversation'],['fix','Sửa lỗi của tôi','My mistakes'],['word','Đặt câu với từ mới','Use new words'],['sum','Nghe rồi tóm tắt','Listen and summarise'],['test','Đề AI soạn','AI-made exercises'],['log','Lịch sử chấm','History']];
const U={tab:ss.get('tab','chat'),busy:false};
const on=()=>location.hash==='#ai';
const lang=()=>B.lang()==='vi'?'Vietnamese':'English';
let RAW='';
async function ask(prompt,mode,onText){const ai=B.getAi&&B.getAi();
  if(!ai)throw {userMsg:L('Phần AI chỉ chạy trên trang web đã đưa lên mạng.','AI features only work on the published website.')};
  return RAW=(await ai(prompt,{mode,onText:onText?({text})=>onText(text):undefined,modelTier:'default'})).text}
const errMsg=e=>e&&e.userMsg?e.userMsg:L('Chưa làm được lúc này, bạn thử lại sau nhé.','That did not work just now. Please try again later.');
const lines=(t,tag)=>String(t).split(/\r?\n/).map(x=>x.replace(/^[\s*\-•]+/,'').trim()).filter(x=>x.toUpperCase().startsWith(tag+'|')).map(x=>x.split('|').slice(1).map(y=>y.trim().replace(/^\*\*|\*\*$/g,'')));
const NOTE=()=>`<p class="muted" style="font-size:14.5px;margin:10px 0 0">${L('Nội dung do AI soạn nên đôi khi có thể sai. Thấy đáp án lạ thì hãy tra lại.','Written by AI, so it can sometimes be wrong. Double-check anything that looks odd.')}</p>`;
/* One request at a time; the button shows progress. */
async function run(btn,label,fn){if(U.busy)return;U.busy=true;const old=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent=label}
  let ok=false;
  try{for(let n=0;;n++){try{await fn();ok=true;break}
      /* {retry:true}: the AI answered but not in the asked format; try once more before giving up. */
      catch(e){if(e&&e.retry&&n<1)continue;throw e}}}
  catch(e){toast(errMsg(e));const m=$('#aiErr');if(m){m.hidden=false;m.textContent=errMsg(e)+(/[?&]aidebug/.test(location.search)?'\n'+RAW:'');m.style.whiteSpace='pre-wrap'}}
  finally{U.busy=false;if(btn&&btn.isConnected){btn.disabled=false;btn.textContent=old}}return ok}

/* ---------- multiple choice, gaps and true/false shared by "fix" and "test" ---------- */
/* item: {t:'mc',q,o:[…],a:index,e} | {t:'tf',q,a:'T'|'F'|'NG',e} | {t:'gap',q,a:[…],e} */
function mcFrom(p){/* question | A | B | C | D | number | explanation */
  const o=p.slice(1,5),n=+p[5];if(p.length<6||o.some(x=>!x)||new Set(o.map(x=>x.toLowerCase())).size!==4||!(n>=1&&n<=4)||!p[0])return null;
  const right=o[n-1],sh=shuffle(o);return {t:'mc',q:p[0],o:sh,a:sh.indexOf(right),e:p.slice(6).join(' | ')}}
function setHTML(X,pre){return X.items.map((x,i)=>{const v=X.ans[i],dn=X.done||(pre==='fx'&&v!==undefined);let b='';
  if(x.t==='mc')b=`<div class="opts">${x.o.map((o,j)=>`<button data-q="${i}" data-v="${j}" class="${dn?(j===x.a?'right':v===j?'wrong':''):v===j?'sel':''}" ${dn?'disabled':''}>${esc(o)}</button>`).join('')}</div>`;
  else if(x.t==='tf')b=`<div class="row" style="gap:8px">${[['T','TRUE'],['F','FALSE'],['NG','NOT GIVEN']].map(([k,l])=>`<button class="${v===k?'':'ghost'}" style="${dn&&k===x.a?'outline:3px solid var(--ok)':dn&&v===k?'outline:3px solid var(--bad)':''}" data-q="${i}" data-v="${k}" ${dn?'disabled':''}>${l}</button>`).join('')}</div>`;
  else b=`<input data-gap="${i}" value="${esc(v||'')}" ${dn?'disabled':''} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L('Câu trả lời','Answer')} ${i+1}" style="max-width:320px;${dn?`border-color:var(--${good(x,v)?'ok':'bad'})`:''}">`;
  const nm=x.q?`<p style="margin:0 0 8px"><b>${i+1}.</b> ${esc(x.q)}</p>`:`<p style="margin:0 0 8px"><b>${i+1}.</b></p>`;
  return `<div class="aiQ">${nm}${b}${dn?`<p class="aiEx">${good(x,v)?'✅':'❌'} ${good(x,v)?'':`${L('Đáp án','Answer')}: <b>${esc(show(x))}</b>. `}${esc(x.e||'')}</p>`:''}</div>`}).join('')}
const gapN=s=>String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' -]/g,'').replace(/\s+/g,' ').trim();
const good=(x,v)=>x.t==='gap'?!!gapN(v)&&x.a.some(a=>gapN(a)===gapN(v)):v===x.a;
const show=x=>x.t==='mc'?x.o[x.a]:x.t==='gap'?x.a.join(' / '):{T:'TRUE',F:'FALSE',NG:'NOT GIVEN'}[x.a];
function toMist(x,v,src){if(!window.BLOOM_MIST||!x.q||x.t==='gap')return;try{BLOOM_MIST.add({cat:'ai',src,t:x.t==='mc'?'mc':'tfng',q:x.q,o:x.t==='mc'?x.o.map(o=>[o,o]):undefined,a:x.a,e:[x.e||'',x.e||''],y:x.t==='mc'?x.o[v]:v})}catch(e){}}

/* ---------- 1. conversation ---------- */
const SC=[
 {id:'exam',ic:'🎓',t:['Giám khảo thi nói','Speaking examiner'],you:'a friendly but demanding speaking examiner for a C1 test, asking about abstract topics and following up on what the candidate says',me:'the candidate',aim:'give extended answers with reasons and examples',tv:'Trả lời câu hỏi thi nói C1, giám khảo sẽ hỏi sâu theo ý bạn nói.'},
 {id:'job',ic:'💼',t:['Phỏng vấn xin việc','Job interview'],you:'a hiring manager interviewing for a role the candidate chooses; ask about experience, a difficult situation and motivation',me:'the candidate',aim:'present your experience clearly and handle one difficult question',tv:'Người phỏng vấn hỏi về kinh nghiệm, tình huống khó và lý do ứng tuyển.'},
 {id:'meet',ic:'📊',t:['Họp với đồng nghiệp','Meeting with a colleague'],you:'a colleague who politely disagrees with the learner about delaying a project launch by two weeks',me:'a project member who thinks the launch should be delayed',aim:'defend your view, concede a point and agree on a next step',tv:'Bạn muốn lùi ngày ra mắt dự án, đồng nghiệp không đồng ý.'},
 {id:'nego',ic:'🤝',t:['Đàm phán giá','Negotiating a price'],you:'a supplier who wants to keep the price but can move on delivery time or volume',me:'a buyer who needs a lower price',aim:'negotiate a deal using conditional offers',tv:'Thương lượng với nhà cung cấp để có giá hoặc điều kiện tốt hơn.'},
 {id:'comp',ic:'🏨',t:['Khiếu nại khách sạn','Hotel complaint'],you:'a hotel receptionist who is polite but at first offers very little',me:'a guest whose room is noisy and was not cleaned',aim:'complain firmly and politely until you get a fair solution',tv:'Phòng ồn và chưa dọn, bạn cần được giải quyết hợp lý.'},
 {id:'deb',ic:'⚖️',t:['Tranh luận','Friendly debate'],you:'a thoughtful friend who takes the opposite side on whether remote work is good for young employees, using real arguments',me:'a friend with your own opinion',aim:'argue, give examples and respond to counter-arguments',tv:'Tranh luận về làm việc từ xa, bạn mình luôn giữ ý kiến ngược lại.'},
 {id:'small',ic:'☕',t:['Trò chuyện làm quen','Small talk'],you:'a talkative person the learner has just met at an international conference coffee break',me:'another guest at the conference',aim:'keep the conversation going and ask questions back',tv:'Làm quen với một người ở hội thảo quốc tế.'},
 {id:'news',ic:'🎙️',t:['Khách mời podcast','Podcast guest'],you:'a curious podcast host interviewing the learner about a hobby or a subject they know well',me:'the guest expert',aim:'explain something clearly to people who know nothing about it',tv:'Bạn là khách mời, nói về một sở thích hoặc lĩnh vực mình rành.'}];
/* Situations that develop: the partner brings in new problems one at a time. */
const DEV='Let the situation develop: bring in ONE new complication every two turns, in this order, and react naturally to how well the learner handles it: ';
const SC2=[
 {id:'flight',ic:'✈️',t:['Chuyến bay bị hủy','Cancelled flight'],you:'an airline agent at the airport desk. '+DEV+'the flight is cancelled; the next flight is full; only a flight tomorrow with a stop is free; the hotel voucher does not cover food',me:'a passenger who must arrive by tomorrow noon',aim:'negotiate a workable solution step by step',tv:'Chuyến bay hủy, hết chỗ, rồi thêm vấn đề mới. Bạn phải thương lượng.'},
 {id:'parent',ic:'👨‍👩‍👧',t:['Phụ huynh không hài lòng','An unhappy parent'],you:'a parent upset about a low grade. '+DEV+'you say the grade is unfair; you compare your child with a friend; you mention that your child cries at home; you calm down only if the teacher listens and offers a concrete plan',me:'the teacher',aim:'listen, explain the grade and agree on a plan',tv:'Lắng nghe, giải thích điểm số và cùng lập kế hoạch.'},
 {id:'classsim',ic:'🏫',t:['Lớp học nhiều tình huống','A lively classroom'],you:'students in one computing class, one student per turn, starting each turn with an invented first name and a colon. '+DEV+'a frozen computer; a student who has not done the homework; two students arguing over a mouse; a question that is off the lesson; a student who thinks their mark is unfair',me:'the teacher',aim:'give clear, calm instructions to each student',tv:'Máy bị đơ, quên bài tập, cãi nhau, hỏi ngoài bài. Mỗi lượt một học sinh.'},
 {id:'extend',ic:'📅',t:['Xin gia hạn công việc','Asking for more time'],you:'a manager who needs a report on Friday. '+DEV+'you ask why it is late; you say the client is waiting; you offer only one extra day; you ask what will be ready by Friday',me:'an employee who needs four more days',aim:'explain, offer options and agree on a new date',tv:'Giải thích lý do, đưa phương án và chốt ngày mới.'},
 {id:'salary',ic:'💰',t:['Thương lượng lương','Salary negotiation'],you:'a hiring manager making an offer. '+DEV+'the offer is lower than expected; the budget is fixed; you ask what makes the candidate worth more; you can offer training or flexible hours instead',me:'a candidate with another offer',aim:'negotiate politely with reasons',tv:'Lương thấp hơn mong đợi, ngân sách cố định. Bạn xoay xở thế nào?'},
 {id:'clash',ic:'🤝',t:['Mâu thuẫn với đồng nghiệp','Conflict with a colleague'],you:'a colleague who feels the learner took credit for shared work. '+DEV+'you are cold; you mention an earlier incident; you say others noticed too; you open up if the learner apologises sincerely',me:'the colleague who presented the work',aim:'clear up the misunderstanding and repair the relationship',tv:'Đồng nghiệp cho rằng bạn nhận hết công. Hãy gỡ hiểu lầm.'},
 {id:'team',ic:'👥',t:['Cuộc họp nhiều người','A meeting with several people'],you:'three people in one meeting: Anna (wants to move fast), Raj (worried about cost) and Tom (keeps interrupting). Start each line with the name and a colon; one or two of them speak each turn. '+DEV+'Tom interrupts; Raj doubts the budget; Anna wants a decision now',me:'the person leading the meeting',aim:'manage the discussion and reach a decision',tv:'Ba người ba ý, có người hay ngắt lời. Bạn điều hành cuộc họp.'},
 {id:'day',ic:'🌍',t:['Một ngày ở nước ngoài','A day living abroad'],you:'the people the learner meets during one ordinary day in an English-speaking city. Play a new person in each scene, two or three turns per scene, and open each scene with a short place label in square brackets. Scenes in order: a neighbour in the morning; a bus driver when the card does not work; a colleague at lunch; a pharmacist; a delivery problem by phone; a friend inviting you out in the evening',me:'someone who moved to the city last week',aim:'get through the whole day in English',tv:'Từ sáng đến tối: hàng xóm, tài xế xe buýt, đồng nghiệp, hiệu thuốc, bạn bè.'},
 {id:'rescue',ic:'🛟',t:['Quên từ giữa chừng','When you forget a word'],you:'a patient listener who helps the learner practise describing things they cannot name. Each turn, ask them to describe an everyday object, place or feeling without its name, guess it, and sometimes pretend not to understand or interrupt',me:'someone who keeps forgetting words',aim:'keep talking by describing, giving examples and asking for help',tv:'Tập diễn tả vòng khi không nhớ từ, không dừng cuộc nói chuyện.'},
 {id:'twenty',ic:'❓',t:['20 câu hỏi','Twenty questions'],you:"the host of a game of twenty questions. Secretly choose a common object, animal or job. Answer the learner's questions with yes, no or sometimes plus one short comment, say how many questions are left, and give a hint after ten",me:'the player who asks the questions',aim:'form clear yes/no questions and guess the answer',tv:'AI giấu một vật hoặc một nghề. Bạn đặt câu hỏi để đoán.'}];
SC.push(...SC2);

/* Games played as a conversation: the AI keeps the secret and the rules. */
const PLAY='Keep the game fair: decide the secret answer now and never change it, give a small fair hint when the player is stuck for two turns, say clearly when the game is won or lost, and keep it light with nothing violent or frightening. ';
const SC3=[
 {id:'g-detect',ic:'🕵️',t:['Thám tử','The detective'],you:'the game host of a gentle mystery. '+PLAY+'Something harmless is missing (for example a cake, a trophy or a painting). There are three suspects with first names; you answer as the suspect the player is questioning, starting with the name and a colon. One of them is hiding the truth, with two small contradictions the player can notice. The player has ten questions, then must accuse someone and explain why',me:'the detective',aim:'question the suspects, notice contradictions and explain your conclusion',tv:'Hỏi ba nghi phạm, tìm chỗ mâu thuẫn rồi kết luận.'},
 {id:'g-escape',ic:'🔐',t:['Thoát khỏi phòng','Escape room'],you:'the voice of a friendly puzzle room. '+PLAY+'Describe the room in two sentences, then let the player look at things and try ideas. There are three puzzles in a row based on English: a word puzzle, a riddle and a sentence to complete. The door opens when all three are solved',me:'the player inside the room',aim:'ask, describe and reason your way out',tv:'Ba câu đố tiếng Anh nối nhau. Giải hết thì cửa mở.'},
 {id:'g-court',ic:'⚖️',t:['Phiên tòa vui','The funny court'],you:'both the judge and the lawyer for the other side in a silly court case (for example a cat accused of stealing socks, or a robot that refuses to clean). Start each part with JUDGE: or LAWYER:. '+PLAY+'The lawyer raises one new argument each turn; after five turns the judge gives a verdict based only on how well the player argued',me:'the lawyer who defends the accused',aim:'defend your client with reasons and answer each argument',tv:'Bảo vệ thân chủ trong một vụ kiện hài hước.'},
 {id:'g-story',ic:'📖',t:['Viết tiếp câu chuyện','Story chain'],you:'a co-writer. You and the player tell a story in turns, two sentences each. '+PLAY+'Add one surprise every other turn, use what the player wrote, and after eight turns help bring the story to an end',me:'the other writer',aim:'continue the story with linking words and past tenses',tv:'Bạn hai câu, AI hai câu, cứ thế đến hết truyện.'},
 {id:'g-lie',ic:'🤥',t:['Hai thật, một dối','Two truths and a lie'],you:'the host of two truths and a lie. '+PLAY+'Give three short invented statements about yourself as a made-up character; the player asks up to five questions to find the lie, then guesses. Next, the player gives three statements and you ask questions to find theirs',me:'the player',aim:'ask sharp questions and explain your guess',tv:'Hỏi để tìm ra câu nói dối, rồi đến lượt bạn đánh lừa AI.'}];
SC.push(...SC3);
let chat=ss.get('chat',null),autoSay=true,fixNow=false,voiceMode=false,voiceTimer=0,voiceEpoch=0,voiceAccent='en-GB';try{fixNow=localStorage.getItem('bl-fixnow')==='1'}catch(e){}
/* Instant correction: a separate short request, so the partner stays in character. */
async function fixTurn(c,m){const t=m.t;try{const r=await ask(`A Vietnamese learner of English said this in a conversation (speech recognition; ignore punctuation and capital letters): """${t.slice(0,700)}"""\nReply with one line only, fields separated by |:\nC|<ok, if it is correct and natural; otherwise fix>|<the corrected version with minimal changes>|<in ${lang()}: the most important point, at most 15 words>`,'make'),l=lines(r,'C')[0];if(!l||l.length<3)return;m.c=l;saveChat();if(chat===c)drawChat();
  if(!/^ok/i.test(l[0])&&window.BLOOM_MIST&&wc(t)<=14&&wc(l[1])<=14)BLOOM_MIST.add({cat:'ai',src:['Hội thoại AI','AI conversation'],t:'gap',ins:['Viết lại cho đúng','Write this correctly'],q:t,a:[l[1]],e:[l[2],l[2]],y:t})}catch(e){}}
const scOf=c=>c.id==='own'?{id:'own',ic:'✏️',t:['Tình huống tự chọn','Your own situation'],you:'the other person in this situation described by the learner: "'+c.own+'"',me:'yourself in that situation',aim:'reach a natural end to the conversation',tv:c.own}:SC.find(x=>x.id===c.id)||SC[0];
const saveChat=()=>ss.set('chat',chat);
function chatPrompt(extra){const s=scOf(chat);const h=chat.m.slice(-18).map(m=>(m.r==='a'?'CHARACTER: ':'LEARNER: ')+m.t.slice(0,700)).join('\n');
  return `Role-play for a C1 learner of English.\nYou are ${s.you}.\nThe learner is ${s.me}. Their aim: ${s.aim}.\n${window.ADAPT_FOCUS&&!s.id.startsWith('g-')&&ADAPT_FOCUS().length?`The learner is practising: ${ADAPT_FOCUS().join('; ')}. When it fits, ask something that invites them to use it, without mentioning it.\n`:''}${h?'Conversation so far:\n'+h+'\n':''}${extra}`}
async function aiTurn(){const i=chat.m.length;chat.m.push({r:'a',t:'…'});drawChat();
  try{const t=await ask(chatPrompt(i?'Write your next turn. React to what the learner just said, then move the conversation on.':'Open the conversation with your first turn.'),'chat',x=>{const el=$('#aiLast');if(el)el.textContent=x});
    chat.m[i].t=t.replace(/^\s*(CHARACTER|You)\s*:\s*/i,'').trim();saveChat();if(on()&&voiceMode){const epoch=voiceEpoch;try{await window.BLOOM_TTS?.play([{t:chat.m[i].t,who:0}],{accent:voiceAccent,natural:true,preferDevice:true,rate:1})}catch(e){}if(epoch!==voiceEpoch)return}else if(autoSay&&on())B.speak([{t:chat.m[i].t,v:'airy'}])}
  catch(e){chat.m.pop();throw e}}
function chatHTML(){
  if(!chat)return `<div class="card"><h3>${L('Nói chuyện với AI','Talk with the AI')}</h3><p class="muted">${L('Chọn một tình huống. AI đóng vai và hỏi tiếp theo câu trả lời của bạn; cuối buổi bạn nhận bảng điểm. Nói bằng micro hoặc gõ đều được.','Pick a situation. The AI plays a part and follows up on what you say; at the end you get a score card. Use the mic or type.')}</p>
    <p class="muted">🎙️ ${L('Sau khi chọn tình huống, bật chế độ rảnh tay để tự gửi lời nói khi bạn dừng và nghe AI trả lời.','After choosing a scenario, turn on hands-free mode to send speech after a pause and hear the AI reply.')}</p><h4 style="margin:12px 0 8px">${L('Tình huống có diễn biến','Situations that develop')}</h4><div class="aiGrid" style="margin-bottom:16px">${SC2.map(s=>`<button class="aiSc" data-sc="${s.id}"><span aria-hidden="true">${s.ic}</span><b>${esc(L(...s.t))}</b><small>${esc(L(s.tv,'Aim: '+s.aim))}</small></button>`).join('')}</div><h4 style="margin:12px 0 8px">${L('Trò chơi với AI','Games with the AI')}</h4><div class="aiGrid" style="margin-bottom:16px">${SC3.map(s=>`<button class="aiSc" data-sc="${s.id}"><span aria-hidden="true">${s.ic}</span><b>${esc(L(...s.t))}</b><small>${esc(L(s.tv,'Aim: '+s.aim))}</small></button>`).join('')}</div><h4 style="margin:12px 0 8px">${L('Tình huống ngắn','Short situations')}</h4><div class="aiGrid">${SC.filter(s=>!SC2.includes(s)&&!SC3.includes(s)).map(s=>`<button class="aiSc" data-sc="${s.id}"><span aria-hidden="true">${s.ic}</span><b>${esc(L(...s.t))}</b><small>${esc(L(s.tv,'Aim: '+s.aim))}</small></button>`).join('')}</div>
    <h4 style="margin:18px 0 6px">${L('Hoặc tự đặt tình huống','Or describe your own')}</h4><div class="row" style="flex-wrap:nowrap"><input id="aiOwn" maxlength="200" placeholder="${L('Ví dụ: gọi điện đặt lịch khám răng ở Úc','For example: phoning a landlord about a flat')}"><button id="aiOwnGo">${L('Bắt đầu','Start')}</button></div></div>`;
  const s=scOf(chat),mine=chat.m.filter(m=>m.r==='u').length;
  return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${s.ic} ${esc(L(...s.t))}</h3><button class="ghost" id="aiQuit">${L('Đổi tình huống','Change situation')}</button></div>
    <p class="muted" style="margin:6px 0 12px">${L('Mục tiêu','Your aim')}: ${esc(L(s.tv,s.aim))}</p>
    <div class="aiMsgs" id="aiMsgs" aria-live="polite">${chat.m.map((m,i)=>`<div class="aiM ${m.r}"><span ${i===chat.m.length-1&&m.r==='a'?'id="aiLast"':''}>${esc(m.t)}</span>${m.r==='a'&&m.t!=='…'?`<button class="aiSp" data-say="${i}" aria-label="${L('Nghe câu này','Hear this')}">🔊</button>`:''}</div>${m.c?`<p class="aiC">${/^ok/i.test(m.c[0])?'✅ '+L('Câu này ổn.','That is fine.'):`✏️ <b>${esc(m.c[1])}</b> ${esc(m.c[2])}`}</p>`:''}`).join('')}</div>
    ${chat.fb?`<div class="fb">${C.html(chat.fb)}${A.after('chat:'+chat.id)}</div><div class="row" style="margin-top:12px"><button id="aiAgain">${L('Nói lại tình huống này','Do this one again')}</button></div>`:`
    ${chat.tip?`<div class="ailNext" style="margin:10px 0"><b>${L('Gợi ý','Ideas')}</b><p style="white-space:pre-line">${esc(chat.tip)}</p></div>`:''}
    <textarea id="aiIn" rows="3" placeholder="${L('Bấm micro và nói, hoặc gõ câu trả lời…','Press the mic and speak, or type your answer…')}">${esc(chat.d||'')}</textarea>
    <div class="row" style="margin-top:8px">${B.hasDict()?`<button class="mic" id="aiMic">${L('Bật micro','Start mic')}</button>`:''}<button id="aiSend">${L('Gửi','Send')}</button><button class="soft" id="aiTip">${L('Gợi ý trả lời','Give me ideas')}</button><button class="ghost" id="aiEnd" ${mine<3?'disabled':''}>${L('Kết thúc và chấm','Finish and mark')}</button></div>
    ${B.hasDict()?`<div class="row" style="margin:10px 0;gap:8px"><button id="aiHandsFree" class="${voiceMode?'':'soft'}">${voiceMode?L('■ Dừng rảnh tay','■ Stop hands-free'):L('🎙️ Bắt đầu rảnh tay','🎙️ Start hands-free')}</button><label>${L('Giọng AI ưu tiên','Preferred AI accent')} <select id="aiAccent"><option value="en-GB" ${voiceAccent==='en-GB'?'selected':''}>UK</option><option value="en-US" ${voiceAccent==='en-US'?'selected':''}>US</option><option value="en-AU" ${voiceAccent==='en-AU'?'selected':''}>AU</option></select></label></div><p class="muted" style="font-size:14px">${L('Tự gửi sau khoảng 2 giây ngừng nói, rồi mở micro lại sau khi AI trả lời. Giọng đọc và nhận dạng của thiết bị; AI chỉ chấm bản chữ, không chấm âm vị. Có thể dừng bất cứ lúc nào.','Auto-send after about 2 seconds of silence, then listen again after the AI speaks. Uses device voice and recognition; AI assesses the transcript, not phonemes. Stop anytime.')}</p>`:''}
    <label class="row muted" style="gap:8px;margin-top:8px"><input type="checkbox" id="aiAuto" style="width:auto" ${autoSay?'checked':''}> ${L('Tự đọc to câu của AI','Read the AI\'s turns aloud')}</label><label class="row muted" style="gap:8px;margin-top:4px"><input type="checkbox" id="aiFixNow" style="width:auto" ${fixNow?'checked':''}> ${L('Sửa lỗi ngay sau mỗi câu của tôi','Correct me after every turn')}</label>
    <p class="muted" style="margin:4px 0 0;font-size:14.5px">${mine<3?L('Nói ít nhất 3 lượt để được chấm.','Take at least 3 turns to be marked.'):L('Bạn đã nói ','You have taken ')+mine+L(' lượt.',' turns.')}</p>`}
    <p id="aiErr" class="muted" hidden></p></div>`}
function drawChat(){if(U.tab!=='chat')return;const t=$('#aiIn');if(t&&chat)chat.d=t.value;$('#aiBody').innerHTML=chatHTML();const m=$('#aiMsgs');if(m)m.scrollTop=m.scrollHeight;const b=$('#aiMic');if(b&&mOn){b.classList.add('on');b.textContent=L('Dừng','Stop')}}
async function startChat(id,own,btn){stopHandsFree();chat={id,own,m:[],d:''};saveChat();await run(btn,L('Đang mở…','Opening…'),aiTurn);if(!chat.m.length)chat=null;saveChat();drawChat()}
async function sendChat(btn){const t=($('#aiIn').value||'').trim();if(!t)return toast(L('Hãy nói hoặc gõ gì đó trước','Say or type something first'));if(U.busy)return;
  stopMic();if(chat.m.filter(m=>m.r==='u').length>=20){stopHandsFree();return toast(L('Cuộc nói chuyện đã đủ dài, bấm Kết thúc và chấm nhé','That is long enough. Press Finish and mark.'));}
  $('#aiIn').value='';chat.m.push({r:'u',t:t.slice(0,1200)});chat.d='';chat.tip='';saveChat();if(fixNow)fixTurn(chat,chat.m[chat.m.length-1]);
  await run(btn,'…',aiTurn);
  /* If the AI did not answer, give the learner their words back. */
  if(chat.m.length&&chat.m[chat.m.length-1].r==='u'){chat.d=chat.m.pop().t;const i=$('#aiIn');if(i)i.value=chat.d}
  saveChat();drawChat();const i=$('#aiIn');if(i&&!B.hasDict())i.focus();if(voiceMode&&chat.m.at(-1)?.r==='a')resumeHandsFree();else if(voiceMode)stopHandsFree()}
async function endChat(btn){const s=scOf(chat),mine=chat.m.filter(m=>m.r==='u').map(m=>m.t);stopHandsFree();stopMic();
  if(wc(mine.join(' '))<40)return toast(L('Nói thêm một chút, cần ít nhất 40 từ để chấm','Say a little more: at least 40 words are needed'));
  await run(btn,L('Đang chấm…','Marking…'),async()=>{const dlg=chat.m.map(m=>(m.r==='a'?'PARTNER: ':'LEARNER: ')+m.t).join('\n').slice(-6500);
    const fb=await ask(`You are an experienced CEFR speaking examiner. Assess only the LEARNER's turns in this role-play. The learner was ${s.me}; the aim was to ${s.aim}.\nConversation:\n"""${dlg}"""\n${C.format({vi:B.lang()==='vi',speak:true,crit:['Interaction','Fluency and development','Vocabulary','Grammar']})}`,'grade');
    if(!C.parse(fb).overall)throw {retry:true};
    chat.fb=fb;A.add({k:'speak',key:'chat:'+chat.id,src:['Hội thoại · '+s.t[0],'Conversation · '+s.t[1]],task:s.aim,text:mine.join('\n'),fb});B.awardOnce('aichat'+chat.id,20,'speak')});
  saveChat();drawChat()}
let mBase='',mOn=false;
function stopHandsFree(){voiceMode=false;voiceEpoch++;clearTimeout(voiceTimer);voiceTimer=0;try{B.stopSpeak();stopMic()}catch(e){}}
function resumeHandsFree(){if(!voiceMode||!on()||U.busy||!chat||chat.fb||chat.m.filter(m=>m.r==='u').length>=20){stopHandsFree();drawChat();return}const epoch=voiceEpoch;setTimeout(()=>{if(epoch!==voiceEpoch||!voiceMode||!on()||U.busy||mOn)return;const b=$('#aiMic');if(b&&B.hasDict())B.toggleDict('ai',b)},350)}
function handsFree(){if(voiceMode){stopHandsFree();return drawChat()}if(U.busy||!chat||chat.fb||!B.hasDict())return;voiceMode=true;voiceEpoch++;B.stopSpeak();drawChat();if(!mOn)resumeHandsFree()}
function armVoiceSend(){if(!voiceMode)return;clearTimeout(voiceTimer);const epoch=voiceEpoch;voiceTimer=setTimeout(async()=>{if(epoch!==voiceEpoch||!voiceMode||!on()||U.busy||!mOn)return;const b=$('#aiIn');if(!b||!b.value.trim())return;try{await B.toggleDict('ai',$('#aiMic'))}catch(e){}if(epoch===voiceEpoch&&voiceMode&&on()&&!U.busy&&$('#aiIn')?.value.trim())sendChat($('#aiSend'))},2000)}

const stopMic=()=>{if(mOn)try{B.toggleDict('ai',$('#aiMic')||$('#aiMic2'))}catch(e){}};
const box=()=>$('#aiIn')||$('#aiSum');
window.AI_DICT=(t,fin)=>{const v=(mBase?mBase+' ':'')+t;if(fin)mBase=v;const b=box();if(b){b.value=v;keep();if(U.tab==='chat'&&mOn)armVoiceSend()}};
window.AI_DICTSTATE=(o,target)=>{mOn=o&&target==='ai';if(mOn){const b=box();mBase=b?b.value.trim():''}const b=$('#aiMic')||$('#aiMic2');if(b){b.textContent=mOn?L('Dừng','Stop'):L('Bật micro','Start mic');b.classList.toggle('on',mOn)}};
function keep(){const a=$('#aiIn'),b=$('#aiSum');if(a&&chat){chat.d=a.value;saveChat()}if(b){sum.text=b.value;ss.set('sum',sum);const w=$('#aiSumW');if(w)w.textContent=wc(b.value)+' '+L('từ','words')}
  root.querySelectorAll('[data-ws]').forEach(t=>{if(word)word.s[+t.dataset.ws]=t.value});if(word)ss.set('word',word);
  root.querySelectorAll('[data-gap]').forEach(t=>{if(test&&!test.done)test.ans[+t.dataset.gap]=t.value});if(test)ss.set('test',test)}

/* ---------- 2. questions from my mistakes ---------- */
let fix=ss.get('fix',null);
function pool(){const p=[];A.list().slice(0,40).forEach(e=>(e.fx||[]).forEach(f=>p.push({a:f[0],b:f[1],ty:f[2]})));
  try{const M=JSON.parse(localStorage.getItem('bloom-mist')||'{}').items||{};Object.values(M).filter(m=>m.cat==='grammar'||m.cat==='test').sort((x,y)=>y.at-x.at).slice(0,12).forEach(m=>{const q=Array.isArray(m.q)?m.q[0]:m.q,a=m.t==='mc'&&m.o&&m.o[m.a]!=null?[].concat(m.o[m.a])[0]:[].concat(m.a)[0];if(m.t==='mc'||m.t==='gap')p.push({a:String(q).slice(0,140),b:String(a).slice(0,80),ty:'q'})})}catch(e){}
  const seen=new Set();return p.filter(x=>{const k=x.a+'|'+x.b;if(seen.has(k))return false;seen.add(k);return true})}
function typesHTML(days,click){const T=A.types(days);if(!T.length)return '';const mx=T[0][1].length;
  return `<div class="aiTy">${T.slice(0,8).map(([t,l])=>`<div><${click?`button data-ty="${t}" class="ghost" aria-pressed="${fixTy===t}"`:'span'}>${esc(L(...(C.TYPES[t]||C.TYPES.other)))}</${click?'button':'span'}><i style="width:${Math.round(l.length/mx*100)}%"></i><b>${l.length}</b></div>`).join('')}</div>`}
let fixTy='';
function fixHTML(){const p=pool();
  if(fix)return `<div class="card"><h3>${L('Luyện đúng lỗi của bạn','Practice on your own mistakes')}</h3>${fix.focus.length?`<div class="ailNext" style="margin:0 0 12px"><b>${L('Trọng tâm hôm nay','Today\'s focus')}</b><ul>${fix.focus.map(f=>`<li><b>${esc(f[0])}</b>${f[1]?': '+esc(f[1]):''}</li>`).join('')}</ul></div>`:''}${setHTML(fix,'fx')}
    ${Object.keys(fix.ans).length>=fix.items.length?`<p><b>${L('Kết quả','Result')}: ${fix.items.filter((x,i)=>good(x,fix.ans[i])).length}/${fix.items.length}</b></p>`:''}<div class="row" style="margin-top:12px"><button id="aiFixNew">${L('Bộ câu mới','New set')}</button></div>${NOTE()}</div>`;
  return `<div class="card"><h3>${L('Luyện đúng lỗi của bạn','Practice on your own mistakes')}</h3>
    ${p.length<3?`<p class="muted">${L('Cần ít nhất 3 lỗi để soạn bài. Hãy nhờ AI chấm một bài viết, bài nói hoặc một buổi hội thoại trước.','At least 3 mistakes are needed. Have the AI mark a piece of writing, a talk or a conversation first.')}</p><div class="row"><a href="#write"><button>${L('Viết một bài','Write something')}</button></a><button class="soft" data-aitab="chat">${L('Vào hội thoại','Start a conversation')}</button></div>`:
    `<p class="muted">${L('AI xem các lỗi gần đây của bạn rồi soạn 10 câu luyện cùng kiểu lỗi, với câu mới. Câu sai sẽ vào Sổ lỗi sai.','The AI looks at your recent mistakes and writes 10 new questions on the same points. Anything you get wrong goes to your mistake notebook.')}</p>
    ${typesHTML(0,true)?`<h4 style="margin:12px 0 4px">${L('Lỗi hay lặp lại (chạm để chỉ luyện một loại)','Repeated mistakes (tap to practise one kind only)')}</h4>`+typesHTML(0,true):''}
    <div class="row" style="margin-top:14px"><button id="aiFixGo">${fixTy?L('Soạn 10 câu về: ','Make 10 questions on: ')+esc(L(...C.TYPES[fixTy])):L('Soạn 10 câu cho tôi','Make 10 questions for me')}</button></div>`}<p id="aiErr" class="muted" hidden></p></div>`}
async function makeFix(btn){if(await run(btn,L('Đang soạn, khoảng 20 giây…','Writing, about 20 seconds…'),async()=>{let p=pool();if(fixTy)p=p.filter(x=>x.ty===fixTy);p=p.slice(0,18);
  const t=await ask(`A Vietnamese learner (B2 aiming for C1) made these mistakes in English:\n${p.map(x=>x.ty==='q'?`- missed the answer "${x.b}" in: ${x.a}`:`- wrote "${x.a}", should be "${x.b}"`).join('\n')}\nFind the 1 to 3 underlying patterns${fixTy?` (concentrate on: ${C.TYPES[fixTy][1]})`:''}, then write 10 new multiple-choice questions that practise those patterns in fresh sentences on varied everyday, work and study topics at B2-C1 level. Do not reuse the learner's sentences. Each question is one sentence with a single gap written ___ and four different options, only one of which is correct in standard English. Avoid options that are also acceptable.\nReply only with these lines, fields separated by |:\nFOCUS|<pattern name in ${lang()}>|<the rule in one short sentence, in ${lang()}>   (1 to 3 lines)\nQ|<sentence with ___>|<option 1>|<option 2>|<option 3>|<option 4>|<number of the correct option, 1-4>|<short explanation in ${lang()}>   (10 lines)`,'make');
  const items=lines(t,'Q').map(mcFrom).filter(x=>x&&x.q.includes('___')).slice(0,10);if(items.length<4)throw {retry:true};
  fix={focus:lines(t,'FOCUS').slice(0,3),items,ans:{}};ss.set('fix',fix)}))draw()}

/* ---------- 3. sentences with new words ---------- */
let word=ss.get('word',null);
function pickWords(){const S=B.getS(),V=B.VOC,ids=[],add=i=>{if(V[i]&&!ids.includes(+i)&&ids.length<5)ids.push(+i)};
  const lately=Object.entries(S.srs||{}).filter(([k,c])=>!k.startsWith('w:')&&V[k]&&c).sort((a,b)=>(b[1].last||'').localeCompare(a[1].last||'')).slice(0,40).map(x=>x[0]);
  shuffle(lately).slice(0,3).forEach(add);shuffle((S.vset&&S.vset.ids)||[]).forEach(add);while(ids.length<5)add(Math.floor(Math.random()*V.length));
  return ids}
function wordHTML(){if(!word){word={ids:pickWords(),s:{},r:null};ss.set('word',word)}const V=B.VOC;
  return `<div class="card"><h3>${L('Đặt câu với 5 từ','Write sentences with 5 words')}</h3><p class="muted">${L('Từ lấy từ bộ hôm nay và những từ bạn vừa học. Viết mỗi từ một câu của riêng bạn, AI xem dùng có đúng và tự nhiên không.','Words from today\'s set and ones you learned recently. Write your own sentence for each; the AI checks that it is correct and natural.')}</p>
  ${word.ids.map((id,i)=>{const v=V[id];if(!v)return '';const r=word.r&&word.r[i];return `<div class="aiQ"><p style="margin:0 0 6px"><b style="font-size:20px">${esc(v.w)}</b> <button class="aiSp" data-sayw="${esc(v.w)}" aria-label="${L('Nghe từ','Hear the word')}">🔊</button> <span class="muted">${esc(v.pos)} · ${esc(v.vi)} · ${esc(v.en)}</span></p>
    <textarea rows="2" data-ws="${i}" aria-label="${esc(v.w)}" ${word.r?'disabled':''}>${esc(word.s[i]||'')}</textarea>
    ${r?`<div class="aiEx">${r.ok?'✅ '+L('Dùng đúng.','Correct.'):`✏️ <b style="color:var(--ok)">${esc(r.fix)}</b>`} ${esc(r.why)}${r.up?`<br><span class="muted">${L('Tự nhiên hơn ở mức C1','More natural at C1')}: </span><i>${esc(r.up)}</i>`:''}</div>`:word.r&&word.s[i]?`<p class="aiEx muted">${L('AI chưa nhận xét câu này.','No comment on this one.')}</p>`:''}</div>`}).join('')}
  <div class="row" style="margin-top:12px">${word.r?'':`<button id="aiWGo">${L('Kiểm tra câu của tôi','Check my sentences')}</button>`}<button class="${word.r?'':'ghost'}" id="aiWNew">${L('5 từ khác','5 other words')}</button></div><p id="aiErr" class="muted" hidden></p></div>`}
async function checkWords(btn){keep();const V=B.VOC,l=word.ids.map((id,i)=>[i,V[id],(word.s[i]||'').trim()]).filter(x=>x[2]);if(l.length<3)return toast(L('Viết ít nhất 3 câu trước nhé','Write at least 3 sentences first'));
  if(await run(btn,L('Đang xem…','Checking…'),async()=>{const t=await ask(`A Vietnamese learner of English wrote one sentence for each target word. Check that the word is used with the right meaning, grammar and collocation, and that the whole sentence is correct English.\n${l.map(([i,v,s])=>`${i+1}. word: ${v.w} (${v.pos}, "${v.en}") sentence: """${s.slice(0,300)}"""`).join('\n')}\nReply only with one line per sentence, fields separated by |:\nS|<number>|<ok or fix>|<the sentence corrected with minimal changes, or the same sentence if ok>|<one short comment in ${lang()}: what was wrong, or what is good>|<a richer, natural C1 version that keeps the word and the idea>`,'make');
    const r={};lines(t,'S').forEach(p=>{const i=+p[0]-1;if(l.some(x=>x[0]===i)&&p[2])r[i]={ok:/^ok/i.test(p[1]),fix:p[2],why:p[3]||'',up:p[4]||''}});if(!Object.keys(r).length)throw {retry:true};
    word.r=r;ss.set('word',word);if(B.awardOnce('aiword'+word.ids[0],10,'vocab'))celebrate($('#aiBody h3'))}))draw()}

/* ---------- 4. listen and summarise ---------- */
const LS=()=>(window.C1_LESSONS||[]).filter(l=>l.kind==='listen'&&l.p);
let sum=ss.get('sum',{id:'',text:'',fb:''}),playing=false,playTok=0;
const parts=p=>{const who=[];return p.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^([A-Z][A-Za-z .']{0,20}):\s+([\s\S]*)$/);if(!m)return {t:x,who:0};if(!who.includes(m[1]))who.push(m[1]);return {t:m[2],who:who.indexOf(m[1])}})};
function sumHTML(){const l=LS();if(!l.length)return '';let x=l.find(k=>k.id===sum.id);if(!x){x=l[0];sum={id:x.id,text:'',fb:''}}
  return `<div class="card"><h3>${L('Nghe rồi tóm tắt','Listen, then summarise')}</h3><p class="muted">${L('Nghe một bài C1 dài, ghi chú ra giấy, rồi tóm tắt lại bằng lời của mình (60 đến 150 từ, viết hoặc nói). AI đối chiếu với bài gốc xem bạn nắm đủ ý chưa.','Listen to a long C1 recording and take notes, then summarise it in your own words (60 to 150 words, written or spoken). The AI checks it against the original.')}</p>
  <label>${L('Bài nghe','Recording')}<select id="aiSumSel">${l.map(k=>`<option value="${k.id}" ${k.id===x.id?'selected':''}>${esc(k.t)} · ${esc(L(...k.fmt))}</option>`).join('')}</select></label>
  <div class="row" style="margin-top:12px"><button id="aiPlay">${playing?L('Dừng','Stop'):L('Nghe bài','Play')}</button><span class="muted">${Math.max(1,Math.round(wc(x.p)/150))} ${L('phút','min')}</span></div>
  <textarea id="aiSum" rows="7" style="margin-top:12px" placeholder="${L('Tóm tắt các ý chính bằng tiếng Anh, bằng lời của bạn…','Summarise the main points in English, in your own words…')}">${esc(sum.text)}</textarea>
  <div class="row" style="margin-top:8px">${B.hasDict()?`<button class="mic" id="aiMic2">${L('Bật micro','Start mic')}</button>`:''}<button id="aiSumGo">${L('Chấm bản tóm tắt','Mark my summary')}</button><span class="muted" id="aiSumW">${wc(sum.text)} ${L('từ','words')}</span></div>
  <p id="aiErr" class="muted" hidden></p>${sum.fb?`<div class="fb">${C.html(sum.fb)}${A.after('sum:'+x.id)}</div><details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">${L('Xem lời bài nghe','Show the script')}</summary><div style="white-space:pre-line;margin-top:8px">${esc(x.p)}</div></details>`:''}</div>`}
function stopPlay(){if(!playing)return;playTok++;playing=false;B.stopSpeak();const b=$('#aiPlay');if(b)b.textContent=L('Nghe bài','Play')}
async function play(){if(playing)return stopPlay();const x=LS().find(k=>k.id===sum.id);if(!x||!window.BLOOM_TTS)return;playing=true;const k=++playTok;$('#aiPlay').textContent=L('Dừng','Stop');
  try{await BLOOM_TTS.play(parts(x.p),{rate:1})}catch(e){}if(k===playTok){playing=false;const b=$('#aiPlay');if(b)b.textContent=L('Nghe bài','Play')}}
async function markSum(btn){keep();stopMic();stopPlay();const x=LS().find(k=>k.id===sum.id);if(wc(sum.text)<40)return toast(L('Tóm tắt ít nhất 40 từ nhé','Write at least 40 words'));
  if(await run(btn,L('Đang chấm…','Marking…'),async()=>{const fb=await ask(`You are an experienced C1 examiner. The learner listened to a recording and summarised it. Judge how completely and accurately the summary reports the main points, whether it uses the learner's own words, and the quality of the English.\nScript of the recording:\n"""${x.p.slice(0,6000)}"""\nLearner's summary:\n"""${sum.text.slice(0,2000)}"""\n${C.format({vi:B.lang()==='vi',points:true,crit:['Main points covered','Accuracy of content','Own words and organisation','Language']})}`,'grade');
    if(!C.parse(fb).overall)throw {retry:true};sum.fb=fb;A.add({k:'write',key:'sum:'+x.id,src:['Tóm tắt bài nghe · '+x.t,'Listening summary · '+x.t],task:'Summary of "'+x.t+'"',text:sum.text,fb});ss.set('sum',sum);B.awardOnce('aisum'+x.id,20,'listen')}))draw()}

/* ---------- 5. exam-style exercises ---------- */
const KIND=[
 ['tf','Đọc: True, False, Not Given','Reading: True, False, Not Given','IELTS'],
 ['mc','Đọc: trắc nghiệm','Reading: multiple choice','VSTEP, IELTS, CAE'],
 ['cl','Điền từ trắc nghiệm','Multiple-choice cloze','CAE Part 1'],
 ['oc','Điền từ mở','Open cloze','CAE Part 2'],
 ['wf','Cấu tạo từ','Word formation','CAE Part 3']];
const TOP=['nature and the environment','work and careers','technology in daily life','psychology','history of everyday objects','cities and transport','food and culture','education','art and design','sport and health habits','travel','science discoveries explained simply'];
const TVI=['Thiên nhiên và môi trường','Công việc và sự nghiệp','Công nghệ trong đời sống','Tâm lý học','Lịch sử đồ vật quen thuộc','Đô thị và giao thông','Ẩm thực và văn hóa','Giáo dục','Nghệ thuật và thiết kế','Thể thao và thói quen khỏe mạnh','Du lịch','Khám phá khoa học'];
let test=ss.get('test',null),tk='tf',tp=-1;
function testHTML(){
  if(test){const n=test.items.filter((x,i)=>good(x,test.ans[i])).length;return `<div class="card"><span class="badge">${esc(test.name)}</span><h3 style="margin-top:10px">${esc(test.title)}</h3><div class="aiTxt">${test.text.map(p=>`<p>${esc(p)}</p>`).join('')}</div>${setHTML(test,'ts')}
    ${test.done?`<p style="font-size:20px"><b>${L('Kết quả','Result')}: ${n}/${test.items.length}</b></p>`:''}<div class="row" style="margin-top:12px">${test.done?'':`<button id="aiTChk">${L('Nộp bài','Check answers')}</button>`}<button class="${test.done?'':'ghost'}" id="aiTNew">${L('Đề khác','Another exercise')}</button></div>${NOTE()}</div>`}
  return `<div class="card"><h3>${L('Đề ngắn do AI soạn','Short exercises written by AI')}</h3><p class="muted">${L('Mỗi lần là một bài mới theo dạng đề thi, nên bạn không hết đề để luyện. Để thi thử đủ thời gian, hãy dùng các đề soạn sẵn ở Luyện thi.','A new exam-style exercise every time, so you never run out. For full timed mock tests, use the ready-made ones in Exam prep.')}</p>
    <div class="opts">${KIND.map(k=>`<button data-tk="${k[0]}" class="${tk===k[0]?'sel':''}" aria-pressed="${tk===k[0]}">${esc(L(k[1],k[2]))} <span class="badge">${k[3]}</span></button>`).join('')}</div>
    <label style="display:block;margin-top:12px">${L('Chủ đề','Topic')}<select id="aiTop"><option value="-1">${L('Ngẫu nhiên','Surprise me')}</option>${TOP.map((t,i)=>`<option value="${i}" ${tp===i?'selected':''}>${esc(L(TVI[i],t[0].toUpperCase()+t.slice(1)))}</option>`).join('')}</select></label>
    <div class="row" style="margin-top:14px"><button id="aiTGo">${L('Soạn đề','Make the exercise')}</button></div><p id="aiErr" class="muted" hidden></p></div>`}
/* Paragraphs: everything from TEXT| to the next tag, because the AI often starts a new paragraph without repeating TEXT|. */
function textOf(t){const out=[];let on=false;for(const l of String(t).split(/\r?\n/)){const x=l.trim(),m=/^[\s*#-]*([A-Z]{1,6})\|(.*)$/.exec(x);if(m){on=m[1]==='TEXT';if(on&&m[2].trim())out.push(m[2].trim())}else if(on&&x)out.push(x)}return out}
async function makeTest(btn){const K=KIND.find(k=>k[0]===tk),top=TOP[tp>=0?tp:Math.floor(Math.random()*TOP.length)],ex=`<short explanation in ${lang()}>`;
  const gaps=tk==='cl'||tk==='oc'||tk==='wf';
  const what={tf:`a 330-400 word informative passage in 4 paragraphs at C1 level, and 6 statements to judge TRUE, FALSE or NOT GIVEN (2 of each, in mixed order). FALSE means the passage says the opposite; NOT GIVEN means the passage does not say.`,
    mc:`a 330-400 word passage in 4 paragraphs at C1 level, and 6 multiple-choice questions testing gist, detail, inference, attitude and vocabulary in context.`,
    cl:`a complete, natural 180-220 word text at C1 level in which exactly 8 single words (collocations, phrasal verbs, linkers, precise word choice), spread evenly, are replaced by curly brackets holding the correct word first and then three wrong words of the same word class, separated by =, for example: She {took=made=did=gave} part in the race. The wrong words must be tempting for a B2 learner (near-synonyms, confusable words or words from the same field, never random ones), but definitely wrong in that sentence because of collocation, meaning, or the preposition or structure that follows. Before answering, read the sentence with each wrong word: if a careful native speaker could accept it, replace that word.`,
    oc:`a complete, natural 180-220 word text at C1 level in which exactly 8 single grammatical words (prepositions, auxiliaries, relative pronouns, articles, linkers), spread evenly, are put in curly brackets. If another single word would fit equally well, add it after a slash, for example: It depends {on/upon} the weather. With the brackets removed the text must read as perfect English.`,
    wf:`a complete, natural 180-220 word text at C1 level in which exactly 8 words formed with prefixes or suffixes (include some negatives), spread evenly, are put in curly brackets with their root word in capitals after =, for example: The results were {unreliable=RELY}. With the brackets and roots removed the text must read as perfect English.`}[tk];
  const form={tf:`T|<statement>|<T, F or NG>|<short explanation in ${lang()} quoting the passage>   (6 lines)`,mc:`Q|<question>|<option 1>|<option 2>|<option 3>|<option 4>|<number of the correct option, 1-4>|${ex}   (6 lines)`,
    cl:`E|<gap number>|${ex}   (8 lines, in order)`,oc:`E|<gap number>|${ex}   (8 lines, in order)`,wf:`E|<gap number>|${ex}   (8 lines, in order)`}[tk];
  if(await run(btn,L('Đang soạn, có thể gần 1 phút…','Writing, up to a minute…'),async()=>{const t=await ask(`Write an original exam-style exercise on the topic "${top}": ${what} Do not copy any published text, and avoid invented statistics or quotes from real people.\nReply only with these lines, fields separated by |:\nTITLE|<title>\nTEXT|<one paragraph>   (one line per paragraph)\n${form}`,'make');
    let text=textOf(t),items=[];
    if(gaps){/* The AI writes the whole text with the answers in {…}; the page cuts the gaps, so numbers and answers always match. */
      const why={};lines(t,'E').forEach(p=>{why[+p[0]]=p.slice(1).join(' | ')});let bad=false;
      text=text.map(p=>p.replace(/\{([^{}]+)\}/g,(m,x)=>{const n=items.length+1,o=x.split('=').map(y=>y.trim()).filter(Boolean),e=why[n]||'';let it=null;
        if(tk==='cl')it=mcFrom(['Gap '+n,...o.slice(0,4),'1',e]);
        else if(tk==='wf')it=o.length===2&&o[0].toLowerCase()!==o[1].toLowerCase()?{t:'gap',q:o[1].toUpperCase(),a:[o[0]],e}:null;
        else{const a=o.join('/').split('/').map(y=>y.trim()).filter(Boolean);it=a.length&&a.every(y=>!/\s/.test(y))?{t:'gap',q:'',a,e}:null}
        if(!it){bad=true;return m}items.push(it);return '('+n+')___'}));
      if(bad||items.length<6)throw {retry:true,userMsg:L('AI soạn đề chưa đủ câu, bạn bấm lại một lần nữa nhé.','The exercise came back incomplete. Please press the button again.')}}
    else{items=(tk==='tf'?lines(t,'T').map(p=>{const a=(p[1]||'').toUpperCase().replace(/[^A-Z]/g,''),k=a==='T'||a==='TRUE'?'T':a==='F'||a==='FALSE'?'F':a==='NG'||a==='NOTGIVEN'?'NG':'';return p[0]&&k?{t:'tf',q:p[0],a:k,e:p.slice(2).join(' | ')}:null}):lines(t,'Q').map(mcFrom)).filter(Boolean);if(items.length<4)throw {retry:true}}
    if(!text.length)throw {retry:true};
    test={kind:tk,name:L(K[1],K[2]),title:(lines(t,'TITLE')[0]||[top]).join(' '),text,items,ans:{},done:false};ss.set('test',test)}))draw()}
function checkTest(){keep();const miss=test.items.filter((x,i)=>test.ans[i]===undefined||test.ans[i]==='').length;if(miss&&!test.warn){test.warn=1;return toast(L('Còn '+miss+' câu chưa làm. Bấm Nộp bài lần nữa để nộp luôn.',miss+' not answered yet. Press again to hand it in anyway.'))}
  test.done=true;ss.set('test',test);const n=test.items.filter((x,i)=>good(x,test.ans[i])).length;test.items.forEach((x,i)=>{if((test.kind==='tf'||test.kind==='mc')&&test.ans[i]!==undefined&&!good(x,test.ans[i]))toMist(test.kind==='tf'||test.kind==='mc'?Object.assign({},x,{q:test.title+': '+x.q}):x,test.ans[i],['Đề AI soạn','AI-made exercise'])});
  B.awardOnce('aitest'+test.title.slice(0,20),5+n,'read');draw();if(n>=test.items.length-1)celebrate($('h3'))}

/* ---------- 6. history ---------- */
let logF='all',openId='';
function logHTML(){const all=A.list();if(!all.length)return `<div class="card"><h3>${L('Lịch sử chấm AI','AI marking history')}</h3><p class="muted">${L('Chưa có bài nào. Mỗi bài viết, bài nói hay hội thoại được AI chấm từ giờ sẽ lưu ở đây, kèm biểu đồ điểm và các lỗi hay lặp lại.','Nothing here yet. From now on every piece of writing, talk or conversation the AI marks is saved here, with a score chart and your repeated mistakes.')}</p><div class="row"><a href="#write"><button>${L('Viết một bài','Write something')}</button></a><a href="#speak"><button class="soft">${L('Nói một bài','Speak')}</button></a></div></div>`;
  const wk=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x.getTime()},ks=[...new Set(all.map(e=>wk(e.at)))].sort((a,b)=>a-b).slice(-16);
  const avg=(k,w)=>{const l=all.filter(e=>e.k===k&&e.pct!=null&&wk(e.at)===w);return l.length?Math.round(l.reduce((a,e)=>a+e.pct,0)/l.length):null};
  const SE=[{name:L('Viết','Writing'),c:'var(--rose)',v:ks.map(w=>avg('write',w))},{name:L('Nói','Speaking'),c:'#2f9e8f',v:ks.map(w=>avg('speak',w))}].filter(s=>s.v.some(v=>v!=null));
  const dm=t=>{const d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)};const l=all.filter(e=>logF==='all'||e.k===logF);
  return `<div class="grid2"><div class="card"><h3>${L('Điểm trung bình theo tuần','Average score by week')}</h3>${window.BLOOM_LINE&&SE.length?BLOOM_LINE(ks.map(dm),SE,{max:100,label:L('Điểm AI theo tuần','AI scores by week')})+`<div class="pgLeg">${SE.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.name)}</span>`).join('')}</div>`:''}<p class="muted pgNote">${L('Thang điểm: B2 từ 40, B2+ từ 60, C1 từ 78. Đây là ước lượng của AI.','Scale: B2 from 40, B2+ from 60, C1 from 78. These are AI estimates.')}</p></div>
  <div class="card"><h3>${L('Lỗi hay lặp lại','Repeated mistakes')}</h3>${typesHTML(0,false)||`<p class="muted">${L('Chưa ghi nhận lỗi nào.','No mistakes recorded yet.')}</p>`}<div class="row" style="margin-top:12px"><button class="soft" data-aitab="fix">${L('Luyện các lỗi này','Practise these')}</button></div></div></div>
  <div class="card" style="margin-top:22px"><h3>${L('Các bài đã chấm','Marked answers')} (${all.length})</h3><div class="tabs">${[['all','Tất cả','All'],['write','Viết','Writing'],['speak','Nói','Speaking']].map(x=>`<button data-lf="${x[0]}" aria-pressed="${logF===x[0]}">${L(x[1],x[2])}</button>`).join('')}</div>
  ${l.slice(0,60).map(e=>`<div class="aiLog"><button class="aiLogB" data-lo="${e.id}" aria-expanded="${openId===e.id}"><span>${new Date(e.at).toLocaleDateString(B.lang()==='en'?'en-GB':'vi-VN')} · ${esc(L(...e.src))}</span><b>${esc(e.lab||'')}${e.pct!=null?' · '+e.pct:''}</b></button>
    ${openId===e.id?`<div class="fb" style="margin:0 0 12px">${e.fb?`<p style="white-space:normal"><b>${L('Đề','Task')}:</b> ${esc(e.task||'')}</p><details><summary style="cursor:pointer;font-weight:700">${L('Bài làm của bạn','Your answer')}</summary>${esc(e.text||'')}</details>${C.html(e.fb)}`:`${L('Bài cũ chỉ còn giữ điểm và lỗi.','Only the score and mistakes are kept for older answers.')}\n${(e.fx||[]).map(f=>esc(f[0])+' → '+esc(f[1])).join('\n')}`}
      <div class="row" style="margin-top:12px">${e.text&&/^[ws]:/.test(e.key)?`<button data-redo="${e.id}">${L('Sửa tiếp bài này','Edit this answer')}</button>`:''}<button class="ghost" data-ldel="${e.id}">${L('Xóa khỏi lịch sử','Delete')}</button></div></div>`:''}</div>`).join('')}</div>`}
function redo(id){const e=A.list().find(x=>x.id===id);if(!e)return;const sp=e.key[0]==='s',sel=document.getElementById(sp?'sSel':'wSel'),tx=document.getElementById(sp?'sTxt':'wTxt'),task=e.key.slice(2);
  /* Find the task again by its text, which the page shows after a change. */
  const see=()=>sp?((document.querySelector('#sPrompt h3')||{}).textContent||''):(document.getElementById('wTask').firstChild||{}).textContent||'';
  for(let i=0;i<sel.options.length;i++){sel.value=sel.options[i].value;sel.dispatchEvent(new Event('change'));if(see().trim()===task.trim())break}
  tx.value=e.text;tx.dispatchEvent(new Event('input',{bubbles:true}));location.hash=sp?'#speak':'#write';setTimeout(()=>tx.scrollIntoView({block:'center'}),150)}

/* ---------- page ---------- */
const BODY={chat:chatHTML,fix:fixHTML,word:wordHTML,sum:sumHTML,test:testHTML,log:logHTML};
function draw(){if(!BODY[U.tab])U.tab='chat';root.innerHTML=`<h2>${L('Luyện AI','AI practice')}</h2><p class="muted">${L('Nói chuyện, luyện đúng lỗi của bạn và xem mình tiến bộ ra sao.','Talk, practise your own mistakes and see how you are improving.')}</p>
  <div class="tabs" role="group" aria-label="${L('Phần','Section')}">${TABS.map(t=>`<button data-aitab="${t[0]}" aria-pressed="${U.tab===t[0]}">${L(t[1],t[2])}</button>`).join('')}</div><div id="aiBody">${BODY[U.tab]()}</div>`;const m=$('#aiMsgs');if(m)m.scrollTop=m.scrollHeight}
function go(tab){stopHandsFree();stopMic();stopPlay();U.tab=tab;ss.set('tab',tab);draw()}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.aitab)return U.busy?toast(L('Đợi AI trả lời xong đã nhé','Wait for the AI to finish')):go(d.aitab);
  if(d.sc)return startChat(d.sc,'',b);
  if(b.id==='aiOwnGo'){const v=$('#aiOwn').value.trim().replace(/"/g,"'");if(wc(v)<3)return toast(L('Mô tả tình huống rõ hơn một chút nhé','Describe the situation a little more'));return startChat('own',v,b)}
  if(b.id==='aiQuit'){if(U.busy)return;stopHandsFree();stopMic();B.stopSpeak();chat=null;saveChat();return draw()}
  if(b.id==='aiAgain')return startChat(chat.id,chat.own,b);
  if(d.say!==undefined)return B.speak([{t:chat.m[+d.say].t,v:'airy'}]);
  if(d.sayw)return B.speak([{t:d.sayw,v:'airy'}]);
  if(b.id==='aiHandsFree')return handsFree();
  if(b.id==='aiMic'||b.id==='aiMic2'){if(voiceMode){stopHandsFree();drawChat();return}B.stopSpeak();stopPlay();return B.toggleDict('ai',b)}
  if(b.id==='aiSend')return sendChat(b);
  if(b.id==='aiEnd')return endChat(b);
  if(b.id==='aiTip')return run(b,'…',async()=>{keep();chat.tip=(await ask(chatPrompt('Step out of the role for this reply only. Give the learner two different ideas for their next turn, each as one line: the idea in '+lang()+' followed by a useful English phrase to start with. No full answer.'),'chat')).trim();saveChat()}).then(drawChat);
  if(d.ty!==undefined){fixTy=fixTy===d.ty?'':d.ty;return draw()}
  if(b.id==='aiFixGo')return makeFix(b);
  if(b.id==='aiFixNew'){fix=null;ss.set('fix',null);return draw()}
  if(b.id==='aiWGo')return checkWords(b);
  if(b.id==='aiWNew'){word=null;ss.set('word',null);return draw()}
  if(b.id==='aiPlay')return play();
  if(b.id==='aiSumGo')return markSum(b);
  if(d.tk){tk=d.tk;return draw()}
  if(b.id==='aiTGo')return makeTest(b);
  if(b.id==='aiTNew'){test=null;ss.set('test',null);return draw()}
  if(b.id==='aiTChk')return checkTest();
  if(d.lf){logF=d.lf;return draw()}
  if(d.lo){openId=openId===d.lo?'':d.lo;return draw()}
  if(d.redo)return redo(d.redo);
  if(d.ldel){if(!d.sure){d.sure='1';b.textContent=L('Bấm lần nữa để xóa','Press again to delete');return}A.del(d.ldel);return draw()}
  if(d.q!==undefined){const i=+d.q,X=U.tab==='fix'?fix:test,x=X.items[i];keep();X.ans[i]=x.t==='mc'?+d.v:d.v;ss.set(U.tab==='fix'?'fix':'test',X);
    if(U.tab==='fix'){const ok=good(x,X.ans[i]);if(!ok)toMist(x,X.ans[i],['Luyện lỗi của tôi','My mistakes drill']);draw();const n=root.querySelector(`[data-q="${i}"][data-v="${d.v}"]`);ok?celebrate(n):shake(n);if(Object.keys(X.ans).length===X.items.length)B.awardOnce('aifix',15,'read')}
    else{const y=scrollY;draw();scrollTo(0,y)}}});
root.addEventListener('input',e=>{if(e.target.matches('textarea,[data-gap]'))keep()});
root.addEventListener('change',e=>{const t=e.target;if(t.id==='aiFixNow'){fixNow=t.checked;try{localStorage.setItem('bl-fixnow',fixNow?'1':'0')}catch(e){}}if(t.id==='aiAccent')voiceAccent=t.value;if(t.id==='aiAuto'){autoSay=t.checked;if(!autoSay)B.stopSpeak()}if(t.id==='aiTop')tp=+t.value;if(t.id==='aiSumSel'){stopPlay();stopMic();sum={id:t.value,text:'',fb:''};ss.set('sum',sum);draw()}});
root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='aiOwn'){e.preventDefault();$('#aiOwnGo').click()}if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&e.target.id==='aiIn'){e.preventDefault();$('#aiSend').click()}});
addEventListener('hashchange',()=>{if(on()){if(!U.busy)draw()}else{stopHandsFree();stopMic();stopPlay()}});
document.querySelector('.lang')&&document.querySelector('.lang').addEventListener('click',()=>setTimeout(()=>{if(!U.busy)draw()},0));
const css=document.createElement('style');
css.textContent=`.aiGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px}.aiSc{display:grid;gap:2px;align-content:start;text-align:left;background:var(--bg);color:var(--ink);border:2px solid var(--line);border-radius:18px;padding:14px 16px;height:auto}.aiSc:hover{border-color:var(--rose)}.aiSc span{font-size:26px}.aiSc small{color:var(--soft);font-weight:500;font-size:14.5px;line-height:1.4}
.aiC{justify-self:end;max-width:86%;margin:-4px 0 4px;font-size:15.5px;background:var(--rose2);border-radius:14px;padding:6px 12px}.aiMsgs{display:grid;gap:10px;max-height:min(56vh,520px);overflow:auto;padding:4px;margin-bottom:12px}.aiM{display:flex;gap:6px;align-items:flex-start;max-width:86%}.aiM>span{border-radius:18px;padding:10px 16px;white-space:pre-wrap;overflow-wrap:anywhere}.aiM.a>span{background:var(--lav);border-bottom-left-radius:4px}.aiM.u{justify-self:end}.aiM.u>span{background:var(--rose);color:var(--on);border-bottom-right-radius:4px}
.aiSp{min-height:36px;min-width:36px;padding:0;background:transparent;color:var(--ink);font-size:16px}.aiQ{border-top:1px solid var(--line);padding:14px 0}.aiEx{margin:8px 0 0;font-size:16px}.aiTxt{background:var(--bg);border-radius:16px;padding:14px 18px;margin-bottom:12px}
.aiTy{display:grid;gap:8px}.aiTy>div{display:grid;grid-template-columns:minmax(0,15em) minmax(0,1fr) 2em;gap:10px;align-items:center}.aiTy i{height:10px;border-radius:9px;background:var(--rose)}.aiTy button{min-height:36px;padding:4px 14px;font-size:15px;height:auto;text-align:left}.aiTy button[aria-pressed=true]{background:var(--rose);color:var(--on)}
.aiLog{border-top:1px solid var(--line)}.aiLogB{width:100%;display:flex;justify-content:space-between;gap:12px;text-align:left;background:none;color:var(--ink);border-radius:0;padding:12px 0;height:auto;font-weight:500}`;
document.head.appendChild(css);
draw();
window.AI_LAB={go,startOwn:(t,btn)=>{go('chat');return startChat('own',t,btn)}};
})();
