/* Bloom English: one search box for the whole site (the button in the header, or Ctrl/⌘ K).
   Looks in pages, words, conversations, films, songs, stories, readings, listenings, grammar, C1 lessons, work English and practice tests.
   Vietnamese can be typed with or without accents. The list is built the first time the box opens. */
(function(){
'use strict';
const B=window.BLOOM,btn=document.getElementById('srchBtn');if(!B||!btn)return;
const {L,esc}=B;
const n=s=>String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[’‘`]/g,"'").replace(/<[^>]+>|\[([^|\]]+)\|[^\]]*\]/g,'$1').replace(/\s+/g,' ');
const go=h=>{location.hash='#'+h},later=(h,f)=>{go(h);setTimeout(f,80)};
const GR=[['page','Trang','Pages','🧭'],['word','Từ vựng','Words','🌸'],['talk','Giao tiếp','Real life','💬'],['read','Bài đọc','Readings','📖'],['listen','Bài nghe','Listenings','🎧'],['gram','Ngữ pháp','Grammar','🧩'],['more','Đề nói, viết và công việc','Speaking, writing and work','✏️'],['exam','Đề thi','Practice tests','🎯']];
let IX=null;
function build(){IX=[];const add=(g,t,s,body,f,x,alt)=>IX.push({g,t,s:s||'',k:n(t),k2:n(s+' '+(alt||'')),body:body||'',f,x});
  const P=(h,vi,en,w)=>add('page',L(vi,en),'',n(vi+' '+en+' '+(w||'')),()=>go(h));
  P('home','Hôm nay','Today','trang chu ke hoach plan home');P('c2','Lên C2','C2 track','c2 proficiency cpe tu vung kho');P('review','Ôn hôm nay','Today\'s review','on tap spaced');P('mist','Sổ lỗi sai','Mistakes','loi');P('vocab','Từ vựng','Vocabulary','the lat flashcard');P('listen','Nghe','Listening','chinh ta dictation');P('speak','Nói','Speaking','phat am pronunciation shadowing');P('read','Đọc','Reading');P('write','Viết','Writing','nhat ky journal');add('page',L('Tự sửa lỗi bài viết','Proofreading practice'),L('Viết','Writing'),n('tu sua loi bai viet proofreading tim loi sai soat bai'),()=>later('write',()=>{const r=document.getElementById('pfRoot');if(r)r.scrollIntoView({block:'start'})}),'✍️');P('grammar','Ngữ pháp','Grammar');P('c1','Lên C1','C1 track','lo trinh 48 tuan kiem tra thang monthly test');P('exam','Luyện thi','Exam prep','ielts vstep cae de thi thi thu mock');P('talk','Giao tiếp','Real life','phim bai hat phan xa ke chuyen film song accent');P('ai','Luyện AI','AI practice','cham lich su history');P('work','Tiếng Anh công việc','English at work','email hop thuyet trinh');P('games','Trò chơi','Games');P('prog','Tiến độ','Progress','bieu do chart nhan xet tuan');P('week','Bài theo chủ đề','Topic of the week','tin news');P('real','Nghe ngoài đời','Real-life listening','san bay thong bao tin nhan thoai gonna wanna so dien thoai');P('adapt','Học thích ứng','Adaptive practice','bai hoc tu loi do kho');P('map','Bản đồ từ','Word map','ho tu word family');P('cam','Học qua ảnh','Learn from a photo','camera chup hinh menu');P('tools','Tiện ích','Tools','ghi chu pomodoro anki excel nhap xuat');P('lab','Phòng luyện','Practice room','loi nguoi viet hay mac noi tu nhien nghi bang tieng anh thuyet trinh presentation taboo');P('voice','Nghe lại giọng mình','Hear yourself','ghi am record');P('mock','Thi nói với AI','AI speaking test','ielts speaking part 2');
  const T=(k,l,ic,sub,body)=>(l||[]).forEach(x=>add('talk',Array.isArray(x.t)?L(...x.t):x.t,sub(x),n((Array.isArray(x.t)?x.t.join(' '):'')+' '+body(x)),()=>later('talk',()=>TALK_APP.open(k+':'+x.id)),ic,Array.isArray(x.t)?x.t.join(' '):''));
  T('conv',window.TALKS,'💬',()=>L('Hội thoại','Conversation'),x=>x.l.map(y=>y[1]+' '+y[2]).join(' ')+' '+x.k.map(y=>y[0]+' '+y[1]).join(' '));
  const md=x=>x.t+' '+(x.by||'')+' '+JSON.stringify(x.v||'')+' '+JSON.stringify(x.d||'');
  T('film',window.TALK_FILMS,'🎬',x=>L('Cảnh phim','Film scene')+' · '+x.by,md);T('song',window.TALK_SONGS,'🎵',x=>L('Bài hát','Song')+' · '+x.by,md);T('acc',window.TALK_ACCENTS,'🌏',x=>L('Nhiều giọng','Accents')+' · '+x.by,md);T('story',window.TALK_STORIES,'🖼️',()=>L('Kể theo tranh','Picture story'),x=>x.m.join(' '));
  const D=window.BLOOM_DATA||{};
  (D.RLIB||[]).forEach((r,i)=>add('read',r.t,r.tv+' · '+r.l,n(r.en.join(' ')),()=>later('read',()=>B.openRead(i))));
  (D.LIS||[]).forEach((r,i)=>add('listen',r.title[1],r.title[0]+' · '+r.l,n(r.lines.map(x=>x.t).join(' ')),()=>later('listen',()=>{B.openListen(i);const e=document.getElementById('lMeta');if(e)e.scrollIntoView({block:'center'})})));
  (window.REAL_ITEMS||[]).forEach((x,i)=>add('listen',x.t[1],x.t[0]+' · '+L('Nghe ngoài đời','Real life'),n(x.l.map(y=>y[1]).join(' ')),()=>REAL_OPEN(i),'📢'));
  (window.C1_LESSONS||[]).forEach(l=>add(l.kind==='read'?'read':'listen',l.t,l.tv+' · C1',n(L(...(l.topic||['','']))+' '+l.p),()=>later('c1',()=>C1_JUMP((l.kind==='read'?'c1read:':'c1listen:')+l.id))));
  (window.C2_LESSONS||[]).forEach(l=>add(l.kind==='read'?'read':'listen',l.t,(l.tv||'')+' · C2',n(L(...(l.topic||['','']))+' '+l.p),()=>later('c2',()=>window.C2_JUMP&&C2_JUMP((l.kind==='read'?'c2read:':'c2listen:')+l.id))));
  (window.GR_DATA||[]).forEach(g=>add('gram',L(...g.t),L(...g.d)+' · '+g.lv,n(g.t.join(' ')+' '+g.d.join(' ')+' '+g.form.map(f=>f[0]).join(' ')),()=>GR_OPEN(g.id),'',g.t.join(' ')+' '+g.d.join(' ')));
  (window.C1_TASKS||[]).forEach(t=>add('more',L(...t.t),(t.kind==='write'?L('Bài viết C1','C1 writing'):L('Bài nói C1','C1 speaking')),n(t.t.join(' ')+' '+t.task),()=>later('c1',()=>C1_JUMP('c1ws:'+t.id)),t.kind==='write'?'✏️':'🎤',t.t.join(' ')));
  (window.WORK_TOPICS||[]).forEach(t=>add('more',L(...t.t),L('Tiếng Anh công việc','English at work')+' · '+L(...t.d),n(t.t.join(' ')+' '+t.d.join(' ')+' '+JSON.stringify(t.groups)),()=>go('work'),t.ic,t.t.join(' ')+' '+t.d.join(' ')));
  const PN=[['read','Đọc','Reading'],['listen','Nghe','Listening'],['uoe','Use of English','Use of English']],EX={ielts:'IELTS',vstep:'VSTEP',cae:'CAE',cpe:'CPE'};
  (window.EXAM_INDEX||[]).forEach(([k,no,p,i,t])=>add('exam',t,EX[k]+' · '+L('Đề','Test')+' '+no+' · '+L(PN[p][1],PN[p][2]),'',()=>EXAM_OPEN(k,no,PN[p][0],i)))}
function find(q){const s=n(q).trim(),out={};if(s.length<2)return out;const ws=s.split(' ');
  const has=(h,w)=>h.includes(w),re=new RegExp('(^|[^a-z0-9])'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  const sc=x=>x.k===s?100:x.k.startsWith(s)?80:re.test(x.k)?70:re.test(x.k2)?55:ws.every(w=>has(x.k+' '+x.k2,w))?45:s.length>2&&re.test(x.body)?25:s.length>2&&ws.length>1&&ws.every(w=>w.length>2&&has(x.body,w))?12:0;
  IX.forEach(x=>{const v=sc(x);if(v)(out[x.g]=out[x.g]||[]).push([v,x])});
  /* words: 2,000+ entries, matched on the fly */
  const W=[];for(let i=0;i<B.VOC.length;i++){const v=B.VOC[i],w=n(v.w),vi=n(v.vi);const r=w===s?100:w.startsWith(s)?80:re.test(vi)?50:s.length>2&&w.includes(s)?30:0;if(r)W.push([r-w.length/50,{t:v.w,s:v.vi,x:v.pic,f:()=>later('vocab',()=>{const e=document.getElementById('vSearch'),d=e.closest('details');if(d)d.open=true;e.value=v.w;e.dispatchEvent(new Event('input'));e.scrollIntoView({block:'center'})})}])}
  if(W.length)out.word=W;
  Object.values(out).forEach(l=>l.sort((a,b)=>b[0]-a[0]));return out}

let box=null,back=null,hits=[],all=null;
function close(){if(!box)return;box.remove();box=null;document.body.style.overflow='';if(back&&back.isConnected)back.focus({preventScroll:true})}
function draw(q){const r=box.querySelector('.srR');hits=[];
  if(document.body.classList.contains('loading')){r.innerHTML=`<p class="muted">${L('Đang tải nội dung, bạn chờ vài giây…','Loading, just a few seconds…')}</p>`;return}
  if(!IX)build();
  if(n(q).trim().length<2){r.innerHTML=`<p class="muted">${L('Thử gõ:','Try:')}</p><div class="row">${[L('phỏng vấn','interview'),'climate',L('câu điều kiện','conditional'),L('sân bay','airport'),'email'].map(x=>`<button class="soft" data-try="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;return}
  const o=find(q),gs=GR.filter(g=>o[g[0]]).sort((a,b)=>(o[b[0]][0][0]>=45)-(o[a[0]][0][0]>=45));
  r.innerHTML=gs.length?gs.map(g=>{const l=o[g[0]],m=all===g[0]?40:5;return `<section><h4>${L(g[1],g[2])} <span class="muted">${l.length}</span></h4>${l.slice(0,m).map(([v,x])=>{hits.push(x);return `<button data-h="${hits.length-1}"><span aria-hidden="true">${x.x||g[3]}</span><span><b>${esc(x.t)}</b><small>${esc(x.s)}${v<=25?(x.s?' · ':'')+L('có trong bài','found in the text'):''}</small></span></button>`}).join('')}${l.length>m?`<button class="srM" data-all="${g[0]}">${L('Xem thêm','Show more')}</button>`:''}</section>`}).join(''):`<p>${L('Không tìm thấy gì cho','Nothing found for')} "<b>${esc(q)}</b>".</p><p class="muted">${L('Thử một từ ngắn hơn, tiếng Anh hoặc tiếng Việt đều được.','Try a shorter word, in English or Vietnamese.')}</p>`}
function open(){if(box)return;back=document.activeElement;all=null;box=document.createElement('div');box.className='srO';
  box.innerHTML=`<div class="srB" role="dialog" aria-modal="true" aria-label="${L('Tìm kiếm','Search')}"><div class="srT"><input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L('Tìm từ, bài, chủ đề…','Search words, lessons, topics…')}" aria-label="${L('Tìm kiếm','Search')}"><button class="ghost" data-x>${L('Đóng','Close')}</button></div><div class="srR" aria-live="polite"></div></div>`;
  document.body.appendChild(box);document.body.style.overflow='hidden';const i=box.querySelector('input');i.focus();draw('');let tm;
  i.addEventListener('input',()=>{clearTimeout(tm);all=null;tm=setTimeout(()=>box&&draw(i.value),120)});
  document.addEventListener('bloom:ready',()=>box&&draw(i.value),{once:true});
  box.addEventListener('keydown',e=>{const l=[i,...box.querySelectorAll('[data-h]')],k=l.indexOf(document.activeElement);
    if(e.key==='Escape'){e.stopPropagation();close()}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const t=l[Math.max(0,Math.min(l.length-1,k+(e.key==='ArrowDown'?1:-1)))];if(t)t.focus()}
    else if(e.key==='Enter'&&document.activeElement===i&&hits[0]){e.preventDefault();clearTimeout(tm);draw(i.value);if(hits[0])pick(0)}
    else if(e.key==='Tab'){const f=[...box.querySelectorAll('input,button')],a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
  box.addEventListener('click',e=>{if(e.target===box)return close();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.x!==undefined)return close();if(d.try){i.value=d.try;draw(i.value);return i.focus()}if(d.all){all=d.all;return draw(i.value)}if(d.h!==undefined)pick(+d.h)})}
function pick(k){const h=hits[k];back=null;close();try{h.f()}catch(e){B.toast(L('Chưa mở được mục này','Could not open this item'))}}
btn.addEventListener('click',open);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
document.querySelector('.lang').addEventListener('click',()=>{IX=null});
const css=document.createElement('style');
css.textContent=`.srO{position:fixed;inset:0;z-index:90;background:rgba(6,18,48,.55);display:flex;justify-content:center;align-items:flex-start;padding:min(9vh,80px) 14px 14px}.srB{background:var(--card);color:var(--ink);border-radius:24px;width:min(720px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35)}
.srT{display:flex;gap:10px;padding:14px;border-bottom:1px solid var(--line)}.srT input{font-size:19px;border-radius:999px;padding-inline:20px}.srT button{flex:none}.srR{overflow:auto;padding:14px 14px 20px;overscroll-behavior:contain}
.srR section{margin-bottom:12px}.srR h4{margin:6px 10px;font-size:15px}.srR section>button{display:flex;gap:12px;align-items:center;width:100%;text-align:left;height:auto;min-height:48px;background:transparent;color:var(--ink);border-radius:14px;padding:7px 10px;line-height:1.3}.srR section>button:hover,.srR section>button:focus-visible{background:var(--lav)}.srR section>button>span:first-child{font-size:22px;width:30px;text-align:center;flex:none;white-space:nowrap;overflow:hidden}.srR small{display:block;color:var(--soft);font-weight:500;font-size:14.5px}.srR .srM{color:var(--rose)!important;padding-left:52px!important;font-size:15px}
@media(max-width:600px){.srO{padding:0}.srB{border-radius:0;height:100%}}`;
document.head.appendChild(css);
})();
