/* Bloom English: "Lộ trình 48 tuần" (48-week path to C1), a tab inside "Lên C1".
   Each week has one theme: 2 readings, 2 listenings, 1 writing task, 1 speaking task, 10 core words and a study tip.
   Week content lives in path/wNN.js and loads when needed; its lessons join window.C1_LESSONS (ids wNNr1, wNNr2,
   wNNl1, wNNl2, field wk) and its tasks join window.C1_TASKS (wNNw, wNNs), so c1-plus.js and c1-ws.js show them
   with the usual player, questions, mic and marking. Progress: S.c1.done / S.c1.ws as for other C1 lessons;
   the path itself in S.c1.pth = {cur: current week, start: 'YYYY-MM-DD', core: {week: 1 when its words were added}}. */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate,spk}=B;
const W=[["Việc làm đầu tiên", "First jobs"], ["Cà phê", "Coffee"], ["Làm tình nguyện", "Volunteering"], ["Thư viện thời nay", "Libraries today"], ["Nhà ở", "Homes and housing"], ["Thú cưng", "Pets and people"], ["Xe đạp", "Cycling"], ["Nhựa và bao bì", "Plastic and packaging"], ["Nghề thủ công", "Handmade crafts"], ["Mua sắm trực tuyến", "Online shopping"], ["Thời tiết và dự báo", "Weather and forecasting"], ["Âm nhạc", "Music in our lives"], ["Sông và đồng bằng", "Rivers and deltas"], ["Người hâm mộ thể thao", "Sports fans"], ["Trẻ em và màn hình", "Children and screens"], ["Thời trang", "Clothes and fashion"], ["Cách học hiệu quả", "How we learn best"], ["Lúa gạo", "Rice and food security"], ["Xe điện", "Electric vehicles"], ["Sự hài hước", "Humour"], ["Rạn san hô", "Coral reefs"], ["Nói trước đám đông", "Public speaking"], ["Trò chơi điện tử", "Video games"], ["Doanh nghiệp gia đình", "Family businesses"], ["Quảng cáo", "Advertising"], ["Kháng sinh", "Antibiotics"], ["Nước sạch", "Water"], ["Ra quyết định tập thể", "Group decisions"], ["Con đường thương mại xưa", "Trade routes in history"], ["Côn trùng", "Insects"], ["Tiếng ồn và sự yên tĩnh", "Noise and quiet"], ["Năng lượng sạch", "Clean energy"], ["Tuổi thơ và vui chơi ngoài trời", "Childhood and outdoor play"], ["Lòng hào phóng", "Generosity"], ["Robot và chăm sóc", "Robots and care"], ["Cháy rừng", "Wildfires"], ["Khoa học tự kiểm chứng", "How science checks itself"], ["Nhà thông minh và dữ liệu", "Smart homes and data"], ["Đo lường hạnh phúc", "Measuring happiness"], ["Di cư lên thành phố", "Moving to the city"], ["Gen và xét nghiệm ADN", "Genes and DNA tests"], ["Sáng tạo", "Creativity"], ["Tái hoang dã", "Rewilding"], ["May mắn và thành công", "Luck and success"], ["Thuật toán ra quyết định", "Algorithms that decide"], ["Phố cổ và di sản", "Old towns and heritage"], ["Tương lai của thịt", "The future of meat"], ["Giọng nói và bản sắc", "Accents and identity"]];
const N=W.length;
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const lv=w=>w<=12?'B2+':w<=24?L('B2+ lên C1','B2+ to C1'):'C1';
const qOf=w=>Math.ceil(w/12);
const ids=w=>{const n='w'+pad(w);return [['read',n+'r1'],['read',n+'r2'],['listen',n+'l1'],['listen',n+'l2'],['write',n+'w'],['speak',n+'s']]};
const LS=()=>window.C1_LESSONS||[],TS=()=>window.C1_TASKS||[];
const wkData=w=>(window.C1_PATH_WEEKS||{})[w];
const st=()=>{const S=B.getS();if(!S.c1||typeof S.c1!=='object')S.c1={done:{},ans:{}};if(!S.c1.done)S.c1.done={};if(!S.c1.pth||typeof S.c1.pth!=='object')S.c1.pth={};const p=S.c1.pth;if(!p.core||typeof p.core!=='object')p.core={};return S};
const pth=()=>st().c1.pth;
const started=()=>!!pth().start;
const cur=()=>Math.min(N,Math.max(1,+pth().cur||1));
function isDone(kind,id){const c=st().c1;if(kind==='read'||kind==='listen')return !!(c.done&&c.done[id]);const o=c.ws&&c.ws[id];return !!(o&&typeof o.sc==='number')}
function score(kind,id){const c=st().c1;if(kind==='read'||kind==='listen'){const d=c.done&&c.done[id];return d?d.sc+'/'+d.tot:''}const o=c.ws&&c.ws[id];return o&&typeof o.sc==='number'?o.sc+'%':''}
const doneN=w=>ids(w).filter(([k,id])=>isDone(k,id)).length;

/* ---------- Loading week files ---------- */
const LOAD={};
function load(w){w=+w;if(!(w>=1&&w<=N))return Promise.resolve(false);if(wkData(w))return Promise.resolve(true);if(LOAD[w])return LOAD[w];
  LOAD[w]=new Promise(res=>{const s=document.createElement('script');s.src='path/w'+pad(w)+'.js?v='+encodeURIComponent((window.BLOOM_VERSION||{}).v||'');s.onload=()=>res(!!wkData(w));s.onerror=()=>{delete LOAD[w];res(false)};document.head.appendChild(s)});return LOAD[w]}
const wkOfId=id=>{const m=/^w(\d\d)/.exec(id||'');return m?+m[1]:0};

/* ---------- Core words into Review ---------- */
function exampleFor(w,word){const re=new RegExp('(^|[^A-Za-z])'+word.split(' ').map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+'),'i');
  for(const l of LS().filter(x=>x.wk===w)){const ss=l.p.replace(/^[A-Z][A-Za-z .']{0,20}:\s+/gm,'').replace(/\([^)]*\)\s*/g,'').match(/[^.!?]+[.!?]+/g)||[];const s=ss.find(x=>re.test(x));if(s)return s.trim()}return ''}
function addCore(w,quiet){const d=wkData(w);if(!d)return 0;const S=st();S.words=S.words||[];let n=0;
  d.core.forEach(([word,vi,en])=>{const k=word.replace(/\s*\([^)]*\)/g,'').trim();if(!k)return;if(S.words.some(x=>x&&x.w&&x.w.toLowerCase()===k.toLowerCase()))return;if(B.VOC&&B.VOC.some((v,i)=>v.w.toLowerCase()===k.toLowerCase()&&S.learned.includes(i)))return;S.words.push({w:k,m:vi,e:en,x:exampleFor(w,k)});n++});
  S.c1.pth.core[w]=1;B.save();if(!quiet||n)toast(n?L('Đã thêm '+n+' từ trọng tâm của tuần '+w+' vào Ôn tập.',n+' core words of week '+w+' added to Review.'):L('Các từ này đã có trong Ôn tập','These words are already in Review'));return n}
/* The week's core words go into Review once the learner finishes the first piece of that week. */
function syncCore(){const p=pth();for(let w=1;w<=N;w++){if(p.core[w]||!doneN(w))continue;if(wkData(w))addCore(w,true);else load(w).then(ok=>{if(ok&&!pth().core[w]&&doneN(w))addCore(w,true)})}}

/* ---------- Views ---------- */
const V={w:0};let box=null;
const ICON={read:'📖',listen:'🎧',write:'✍️',speak:'🗣️'};
const KN={read:['Bài đọc','Reading'],listen:['Bài nghe','Listening'],write:['Bài viết','Writing'],speak:['Bài nói','Speaking']};
const DAYS=[['Thứ 2','Mon'],['Thứ 3','Tue'],['Thứ 4','Wed'],['Thứ 5','Thu'],['Thứ 6','Fri'],['Thứ 7','Sat']];
function itemOf(kind,id){return kind==='read'||kind==='listen'?LS().find(x=>x.id===id):TS().find(x=>x.id===id)}
const jumpOf=(kind,id)=>kind==='read'||kind==='listen'?'c1'+kind+':'+id:'c1ws:'+kind+':'+id;
function itemTitle(kind,id){const x=itemOf(kind,id);if(!x)return '';return kind==='read'||kind==='listen'?x.t:L(...x.t)}
function css(){if(document.getElementById('pthCss'))return;const s=document.createElement('style');s.id='pthCss';s.textContent=`
.pthQ{margin-top:16px}.pthQ h4{margin:0 0 8px;font-family:"Baloo 2",sans-serif;font-size:19px}
.pthGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:8px}
.pthGrid>button{height:auto;min-height:0;text-align:left;border-radius:16px;padding:9px 12px;background:var(--bg);color:var(--ink);border:2px solid var(--line);display:grid;gap:2px}
.pthGrid>button.cur{border-color:var(--rose);background:var(--rose2)}.pthGrid>button.sel{outline:3px solid var(--lav2)}
.pthGrid small{color:var(--soft);font-weight:600;font-size:14px;line-height:1.3}.pthGrid .pbar{height:6px;border-radius:9px;background:var(--line);overflow:hidden}.pthGrid .pbar i{display:block;height:100%;background:var(--ok)}
.pthItems{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:10px;margin-top:12px}
.pthItems>button{height:auto;min-height:0;text-align:left;border-radius:18px;padding:12px 14px;background:var(--bg);color:var(--ink);border:2px solid var(--line);display:grid;gap:4px}
.pthItems>button.ok{border-color:color-mix(in srgb,var(--ok) 60%,var(--line))}.pthItems .rtop{display:flex;justify-content:space-between;color:var(--soft);font-size:14px;gap:6px}
.pthItems b{font-family:"Baloo 2",sans-serif;font-size:18px;line-height:1.2}
.pthHead{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.pthHead>button{height:auto;min-height:0;padding:5px 12px;border-radius:999px;font-size:14.5px;background:var(--bg);color:var(--ink);border:2px solid var(--line)}
.pthHead>button.ok{border-color:var(--ok)}.pthHead>button.on{background:var(--rose2);border-color:var(--rose)}
.pthCore{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:4px 14px}`;document.head.appendChild(s)}

function mapHTML(){const c=cur();let h='';for(let q=1;q<=4;q++){const a=(q-1)*12+1;
  h+=`<div class="pthQ"><h4>${L('Quý '+q,'Quarter '+q)} · ${L('tuần '+a+' đến '+(a+11),'weeks '+a+' to '+(a+11))} · ${lv(a)}</h4><div class="pthGrid">${Array.from({length:12},(_,i)=>{const w=a+i,n=doneN(w);return `<button data-pw="${w}" class="${w===c&&started()?'cur':''}${w===V.w?' sel':''}"><span class="muted" style="font-size:13.5px">${L('Tuần','Week')} ${w}${n===6?' ✓':''}</span><b style="font-size:16px;line-height:1.2">${esc(L(...W[w-1]))}</b><div class="pbar"><i style="width:${Math.round(n/6*100)}%"></i></div><small>${n}/6</small></button>`}).join('')}</div></div>`}
  return h}

function weekHTML(w){const d=wkData(w),c=cur(),n=doneN(w);
  if(!d)return `<div class="card" style="margin-top:18px"><p class="muted">${L('Đang tải tuần '+w+'…','Loading week '+w+'…')}</p></div>`;
  const items=ids(w).map(([k,id],i)=>{const ok=isDone(k,id),x=itemOf(k,id);const sub=k==='listen'&&x&&x.fmt?L(...x.fmt):k==='write'&&x?({essay:L('Bài luận','Essay'),letter:L('Thư','Letter'),report:L('Báo cáo','Report'),proposal:L('Đề xuất','Proposal'),review:'Review'}[x.type]||''):k==='speak'?L('Nói dài','Long turn'):'';
    return `<button data-pgo="${jumpOf(k,id)}" class="${ok?'ok':''}"><span class="rtop"><span>${ICON[k]} ${L(...KN[k])}${sub?' · '+esc(sub):''}</span><span>${L(...DAYS[i])}</span></span><b>${esc(itemTitle(k,id))}</b>${x&&x.tv&&(k==='read'||k==='listen')?`<small class="muted">${esc(x.tv)}</small>`:''}${ok?`<span class="rdone" style="justify-self:start">✓ ${score(k,id)}</span>`:''}</button>`}).join('');
  const test=w%4===0?`<p style="margin:12px 0 0">📝 ${L('Cuối tuần này là lúc làm <a href="#c1" data-pgo="c1test">bài kiểm tra tháng</a>, để xem bạn đã lên được đến đâu.','At the end of this week, take the <a href="#c1" data-pgo="c1test">monthly test</a> to see how far you have come.')}</p>`:'';
  const nav=`<div class="row" style="gap:8px;margin-top:14px">${w>1?`<button class="ghost" data-pw="${w-1}">⏮ ${L('Tuần trước','Previous week')}</button>`:''}${w<N?`<button class="ghost" data-pw="${w+1}">${L('Tuần sau','Next week')} ⏭</button>`:''}${started()&&w===c&&w<N?`<button id="pthNextWk" class="${n>=5?'':'soft'}">${L('Xong tuần này, sang tuần '+(w+1),'Done, move to week '+(w+1))}</button>`:''}${started()&&w!==c?`<button class="soft" id="pthSetWk" data-w="${w}">${L('Học tuần này','Study this week')}</button>`:''}</div>`;
  return `<div class="card" style="margin-top:18px" id="pthWeek"><div class="row" style="justify-content:space-between;gap:8px"><span class="badge">${L('Tuần','Week')} ${w}/${N} · ${lv(w)}</span><span class="muted">${n}/6 ${L('phần đã xong','parts done')}</span></div>
  <h3 style="margin-top:10px">${esc(L(...W[w-1]))}</h3>
  <p class="muted" style="margin-top:-4px">${L('Cả 6 phần cùng một chủ đề và dùng lại các từ trọng tâm bên dưới. Lịch gợi ý: mỗi ngày một phần, Chủ nhật ôn lại từ.','All six parts share one theme and reuse the core words below. Suggested plan: one part a day, review words on Sunday.')}</p>
  <div class="pthItems">${items}</div>${test}
  <div class="prompt" style="min-height:0;margin-top:14px"><b>💡 ${L('Mẹo tuần này','This week\'s tip')}:</b> ${esc(L(...d.tip))}</div>
  <h3 style="font-size:20px;margin-top:16px">${L('10 từ trọng tâm của tuần','10 core words of the week')}</h3>
  <div class="pthCore">${d.core.map(([wd,vi,en])=>`<div class="wrow" style="gap:10px;padding:6px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap">${spk(wd.replace(/\s*\([^)]*\)/g,''),1)}<span style="flex:1"><b>${esc(wd)}</b> · ${esc(vi)}<span class="muted" style="display:block;font-size:14.5px">${esc(en)}</span></span></div>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="soft" id="pthCoreAdd">${L('Thêm 10 từ này vào Ôn tập','Add these 10 words to Review')}</button></div>${nav}</div>`}

function introHTML(){const c=cur(),p=pth();
  if(!started())return `<div class="card"><h3>${L('Lộ trình 48 tuần lên C1','48-week path to C1')}</h3><p class="muted">${L('48 tuần, mỗi tuần một chủ đề với 2 bài đọc, 2 bài nghe có giọng đọc thu sẵn, 1 đề viết và 1 đề nói, cùng 10 từ trọng tâm. Quý 1 ở mức B2 cao, quý 4 sát C1, bài dài và khó dần. Mỗi 4 tuần có lời nhắc làm bài kiểm tra tháng để so sánh.','48 weeks, one theme a week with 2 readings, 2 recorded listenings, 1 writing task and 1 speaking task, plus 10 core words. Quarter 1 is high B2 and quarter 4 is C1; texts grow longer and harder. Every 4 weeks there is a reminder to take the monthly test.')}</p><div class="row"><button id="pthStart">${L('Bắt đầu từ tuần 1','Start at week 1')}</button></div><p class="muted" style="margin:10px 0 0;font-size:15px">${L('Bạn cũng có thể xem trước bất kỳ tuần nào ở bản đồ bên dưới.','You can also look at any week in the map below.')}</p></div>`;
  const by=p.start?Math.min(N,Math.floor((new Date(today()+'T12:00:00')-new Date(p.start+'T12:00:00'))/(7*864e5))+1):c;
  const n=doneN(c);
  return `<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Lộ trình 48 tuần lên C1','48-week path to C1')}</h3><span class="badge">${L('Đang học tuần ','Now on week ')+c}/${N}</span></div>
  <p class="muted" style="margin-top:8px">${L('Tuần '+c+': '+W[c-1][0]+'. Đã xong '+n+'/6 phần.','Week '+c+': '+W[c-1][1]+'. '+n+'/6 parts done.')} ${by>c?L(' Theo lịch từ ngày bắt đầu, bạn sẽ ở tuần '+by+'; cứ đi theo nhịp của mình, không cần vội.',' By the calendar from your start date you would be on week '+by+'; go at your own pace.'):''}</p>
  <div class="row"><button data-pw="${c}">${L('Mở tuần '+c,'Open week '+c)}</button></div></div>`}

function render(b){box=b;css();if(!V.w)V.w=cur();syncCore();
  b.innerHTML=`<div id="pthRoot">${introHTML()}<div id="pthWk">${weekHTML(V.w)}</div><div class="card" style="margin-top:18px"><h3 style="font-size:21px">${L('Bản đồ 48 tuần','Map of the 48 weeks')}</h3>${mapHTML()}</div></div>`;
  if(!wkData(V.w))load(V.w).then(()=>{if(box&&box.isConnected&&box.querySelector('#pthRoot'))render(box)})}
function leave(){}

/* A compact bar above a path lesson or task: back to the week, and the week's six parts. */
function head(id){const w=wkOfId(id);if(!w)return '';css();
  return `<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><button class="ghost" data-pgo="c1path:${w}">⏮ ${L('Về tuần '+w,'Back to week '+w)}</button><span class="badge">${L('Lộ trình','Path')} · ${L('Tuần','Week')} ${w} · ${esc(L(...W[w-1]))}</span></div>
  <div class="pthHead">${ids(w).map(([k,i2])=>`<button data-pgo="${jumpOf(k,i2)}" class="${isDone(k,i2)?'ok':''}${i2===id?' on':''}">${ICON[k]} ${L(...KN[k])}${/[12]$/.test(i2)?' '+i2.slice(-1):''}${isDone(k,i2)?' ✓':''}</button>`).join('')}</div></div>`}
/* Next part of the same week after finishing one (used by the "next" buttons). */
function next(id){const w=wkOfId(id);if(!w)return false;const list=ids(w),i=list.findIndex(x=>x[1]===id);const nx=list.slice(i+1).concat(list.slice(0,i)).find(([k,x])=>!isDone(k,x));if(!nx){go('c1path:'+w);return true}go(jumpOf(nx[0],nx[1]));return true}

/* ---------- Jumps ---------- */
function go(target){const m=/^c1path(?::(\d+))?$/.exec(target);if(m){if(m[1])V.w=+m[1];return window.C1_JUMP('c1path')}
  const w=wkOfId((/:(w\d\d\w+)$/.exec(target)||[])[1]);
  if(w&&!wkData(w)){load(w).then(ok=>{if(ok)window.C1_JUMP(target);else toast(L('Chưa tải được bài, kiểm tra mạng rồi thử lại','Could not load the lesson, check your connection and try again'))});return true}
  return window.C1_JUMP(target)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-pgo],[data-pw],#pthStart,#pthNextWk,#pthSetWk,#pthCoreAdd');if(!t)return;
  if(t.dataset.pgo){e.preventDefault();go(t.dataset.pgo);return}
  if(t.dataset.pw){V.w=+t.dataset.pw;if(box)render(box);const el=document.getElementById('pthWk');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
  const p=pth();
  if(t.id==='pthStart'){p.start=today();p.cur=1;V.w=1;B.save();render(box);toast(L('Bắt đầu tuần 1. Chúc bạn học vui!','Week 1 begins. Enjoy!'));return}
  if(t.id==='pthNextWk'){p.cur=Math.min(N,cur()+1);V.w=p.cur;B.save();render(box);celebrate(box.querySelector('#pthWeek')||box);load(p.cur+1);return}
  if(t.id==='pthSetWk'){p.cur=+t.dataset.w;if(!p.start)p.start=today();B.save();render(box);return}
  if(t.id==='pthCoreAdd'){addCore(V.w);return}});

/* ---------- Home page and the 30-minute plan ---------- */
window.PATH_PLAN=()=>{if(!started())return `<a href="#c1" data-jump="c1path"><span class="tick"></span><b>${L('Lộ trình 48 tuần','48-week path')}</b><span class="muted">${L('Bắt đầu tuần 1 lên C1','Start week 1 towards C1')}</span></a>`;
  const c=cur(),n=doneN(c);return `<a href="#c1" data-jump="c1path" class="${n===6?'done':''}"><span class="tick">${n===6?'✓':''}</span><b>${L('Tuần '+c+'/'+N,'Week '+c+'/'+N)}</b><span class="muted">${esc(L(...W[c-1]))} · ${n}/6</span></a>`};
/* Next unfinished part of the current week for a skill, for daily-plan.js. Only once the path has started. */
window.C1_PATH_NEXT=kind=>{if(!started())return null;const c=cur();const it=ids(c).find(([k,id])=>k===kind&&!isDone(k,id));return it?{id:it[1],wk:c}:null};
/* Today's part of the path for the home plan: the first unfinished part of the current week, in week order. */
window.C1_PATH_TODAY=()=>{if(!started())return null;const it=ids(cur()).find(([k,id])=>!isDone(k,id));return it?{kind:it[0],id:it[1]}:null};
window.C1_PATH_GO=go;
window.C1_EXT=window.C1_EXT||{};
window.C1_EXT.path={render,leave,head,next,load,sync:syncCore,week:()=>cur(),started};
/* Load the current week (and the one being viewed) early, so lesson titles and links are ready. */
const first=started()?cur():1;load(first).then(()=>{syncCore();try{B.renderHome&&B.renderHome()}catch(e){}});
})();
