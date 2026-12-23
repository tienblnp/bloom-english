/* Bloom English · Arcade, four review games (2026-12-23)
   Loaded before arcade.js, which calls window.BLOOM_ARCADE_MORE(api) just before it wires up the game list.
   1) Whack-a-word (whack): words pop out of holes; whack the one with the meaning, or every phrase that goes with a verb.
   2) Defuse the bomb (bomb): spell a word from its meaning before the fuse burns down.
   3) Frog crossing (frog): jump onto the lily pad with the right grammar or collocation answer.
   4) Survival climb (climb): answer fast to keep the clock alive and climb through 5 zones.
   Words come from the learner's own study: words due in Review, saved words, the current 48-week path week and
   learned words (source picked on the start screen, kept in the arcade profile so it syncs).
   Best results live in the arcade profile (P.best), which cloud.js syncs with the other devices. */
window.BLOOM_ARCADE_MORE=function(A){
const B=window.BLOOM;
const {L,esc,shuffle,pick,speak,celebrate,shake,VOC,COL,GRAM,pack,qHTML,tr}=B;
const {arcReg,canvasBase,H,P,psave,SFX,WORDS,pill,emoji,FONT,BFONT,clamp,rand,fmtN,hb,RM,confetti,ACH,REG}=A;
const $=s=>document.querySelector(s);
const pad2=n=>String(n).padStart(2,'0');
const todayS=()=>{const d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
const mean=x=>L(x.vi,x.en);
const sayW=w=>{try{speak([{t:w}],.95)}catch(e){}};
const IDS=['whack','bomb','frog','climb'];

/* ================= word pools from the learner's own study ================= */
const clean=w=>String(w||'').replace(/\s*\([^)]*\)/g,'').replace(/\s+/g,' ').trim();
const fromVoc=(i,src)=>{const v=VOC[+i];return v&&v.w?{w:v.w,vi:v.vi||v.en,en:v.en||v.vi,ex:v.ex||'',pos:v.pos,src}:null};
function fromSaved(x,src){if(!x||!x.w)return null;const w=clean(x.w);if(!w||w.length>30)return null;const vi=String(x.m||'').trim(),en=x.e&&x.e!==x.m?String(x.e).trim():'';if(!vi&&!en)return null;return {w,vi:vi||en,en:en||vi,ex:x.x||'',src}}
const S=()=>B.getS();
const weekNo=()=>{const p=S().c1&&S().c1.pth;return Math.min(48,Math.max(1,+(p&&p.cur)||1))};
const weekOn=()=>{const p=S().c1&&S().c1.pth;return !!(p&&p.start)};
const LOADW={};
function loadWeek(w){if((window.C1_PATH_WEEKS||{})[w])return Promise.resolve(true);if(LOADW[w])return LOADW[w];
  LOADW[w]=new Promise(res=>{const s=document.createElement('script');s.src='path/w'+pad2(w)+'.js?v='+encodeURIComponent((window.BLOOM_VERSION||{}).v||'');s.onload=()=>res(!!(window.C1_PATH_WEEKS||{})[w]);s.onerror=()=>{delete LOADW[w];res(false)};document.head.appendChild(s)});return LOADW[w]}
function weekItems(){const d=(window.C1_PATH_WEEKS||{})[weekNo()];if(!d||!Array.isArray(d.core))return [];return d.core.map(([wd,vi,en])=>({w:clean(wd),vi,en:en||vi,ex:'',src:'week'})).filter(x=>x.w)}
function savedItems(){return (S().words||[]).map(x=>fromSaved(x,'saved')).filter(Boolean)}
function learnedItems(){return (S().learned||[]).map(i=>fromVoc(i,'learned')).filter(Boolean)}
function dueItems(){const s=S(),t=todayS(),srs=s.srs||{},learned=new Set((s.learned||[]).map(String)),words=s.words||[],out=[];
  for(const k in srs){const c=srs[k];if(!c||!c.due||c.due>t)continue;
    if(k.startsWith('w:')){const x=words.find(y=>y&&y.w&&String(y.w).trim().toLowerCase()===k.slice(2));const it=fromSaved(x,'due');if(it)out.push(it)}
    else if(learned.has(k)){const it=fromVoc(k,'due');if(it)out.push(it)}}
  /* saved words with no review card yet count as due, as in Review */
  const lw=new Set((s.learned||[]).map(i=>VOC[i]&&VOC[i].w.toLowerCase()));
  words.forEach(x=>{if(!x||!x.w)return;const k='w:'+String(x.w).trim().toLowerCase();if(srs[k]||lw.has(String(x.w).toLowerCase()))return;const it=fromSaved(x,'due');if(it)out.push(it)});
  return out}
const dedupe=list=>{const seen=new Set();return list.filter(x=>{const k=x.w.toLowerCase();if(seen.has(k))return false;seen.add(k);return true})};
const bankItems=n=>shuffle(WORDS.slice()).slice(0,n).map(v=>({w:v.w,vi:v.vi,en:v.en,ex:v.ex||'',pos:v.pos,src:'bank'}));
const SRC=[['mix','🌈','Trộn tất cả','Mix of all'],['due','⏰','Đến hạn ôn','Due for review'],['saved','📌','Từ đã lưu','Saved words'],['week','🗓️','Từ tuần','Week'],['learned','✅','Từ đã thuộc','Learned words']];
function listOf(src){if(src==='due')return dedupe(dueItems());if(src==='saved')return dedupe(savedItems());if(src==='week')return dedupe(weekItems());if(src==='learned')return dedupe(learnedItems());
  return dedupe([...shuffle(dueItems()),...shuffle(weekItems()),...shuffle(savedItems()),...shuffle(learnedItems())])}
/* own words first; topped up from the 5,000-word bank so a round never runs dry */
function pool(src,filter){let own=listOf(src||'mix');if(filter)own=own.filter(filter);if(own.length<1&&src!=='mix'){own=listOf('mix');if(filter)own=own.filter(filter)}
  const n=own.length;let all=own.slice();if(all.length<24){let extra=bankItems(80);if(filter)extra=extra.filter(filter);all=dedupe(all.concat(extra)).slice(0,Math.max(24,n))}return {items:all,own:n}}
/* deck: deals every item once (own words first, due words before the rest), then reshuffles */
function deck(items){let order=[],i=0;const own=items.filter(x=>x.src!=='bank'),bank=items.filter(x=>x.src==='bank');
  const fill=()=>{const due=shuffle(own.filter(x=>x.src==='due')),rest=shuffle(own.filter(x=>x.src!=='due'));order=[...due,...rest];if(order.length<8)order=order.concat(shuffle(bank));i=0};fill();
  return {next(){if(i>=order.length)fill();return order[i++]}}}
function distract(t,n,items,key){key=key||mean;const tk=key(t),out=[],used=new Set([tk,t.w.toLowerCase()]);
  const cands=shuffle(items.filter(x=>x!==t)).concat(shuffle(WORDS.slice(0,4000)).slice(0,200).map(v=>({w:v.w,vi:v.vi,en:v.en,pos:v.pos})));
  const same=t.pos?cands.filter(x=>x.pos===t.pos):[];
  for(const x of same.concat(cands)){if(out.length>=n)break;const k=key(x);if(!k||used.has(k)||used.has(x.w.toLowerCase()))continue;used.add(k);used.add(x.w.toLowerCase());out.push(x)}return out}
function counts(){const c={},wk=!!(window.C1_PATH_WEEKS||{})[weekNo()];if(!wk)loadWeek(weekNo()).then(ok=>{if(ok)refresh()});SRC.forEach(([k])=>c[k]=k==='mix'||(k==='week'&&!wk)?null:listOf(k).length);return c}
const srcName=k=>{const x=SRC.find(s=>s[0]===k)||SRC[0];return k==='week'?L('Từ tuần '+weekNo(),'Week '+weekNo()+' words'):L(x[2],x[3])};
function srcPick(){const cur=P.a2src||'mix',c=counts();
  return `<div class="a2-src" role="group" aria-label="${L('Chọn từ để ôn','Choose words to review')}"><span>${L('Ôn từ','Review')}:</span>${SRC.map(([k,ic])=>{const n=c[k],off=n!==null&&n<1;
    return `<button type="button" data-a2src="${k}" aria-pressed="${cur===k}" ${off?'disabled':''}>${ic} ${srcName(k)}${n!==null?` <small>${n}</small>`:''}</button>`}).join('')}</div>
    ${!weekOn()&&cur==='week'?`<p class="muted" style="margin:4px 0 0;font-size:14.5px">${L('Bạn chưa bắt đầu Lộ trình 48 tuần, nên trò chơi dùng từ của tuần 1.','You have not started the 48-week path yet, so the game uses week 1 words.')}</p>`:''}`}
function bestLine(id,txt){const b=P.best[id];return b?`<p class="muted" style="margin:10px 0 0;font-size:15px">🏆 ${txt(b)}</p>`:''}
function wordIntro(bestTxt){return {intro(){this.stop();this.hud('');
  this.area().innerHTML=`<div class="gintro"><span class="gbig" aria-hidden="true">${this.icon}</span><div style="flex:1;min-width:240px"><p>${L(...this.desc)}</p>${this.useSrc!==false?srcPick():''}<button data-start>${L('Bắt đầu','Start')}</button>${bestLine(this.id,bestTxt)}</div></div>`}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a2src]');if(!b||b.disabled)return;P.a2src=b.dataset.a2src;psave();if(P.a2src==='week')loadWeek(weekNo()).then(()=>refresh());refresh()});
function refresh(){IDS.forEach(k=>{const g=B.G[k];if(g&&!g.on)g.intro()})}
loadWeek(weekNo()).then(ok=>{if(ok)refresh()});
document.addEventListener('click',e=>{const b=e.target.closest('#gpick button');if(b&&IDS.includes(b.dataset.g)){const g=B.G[b.dataset.g];if(g&&!g.on)g.intro()}},true);
const missChips=list=>{const u=dedupe(list.filter(Boolean));return u.length?`<p class="muted" style="margin:10px 0 4px">${L('Từ cần ôn thêm','Words to review again')}:</p><div class="chips">${u.slice(-10).map(v=>`<span><b>${esc(v.w)}</b> · ${esc(mean(v))}</span>`).join('')}</div>`:''};
const flash=(el,html,cls)=>{if(!el)return;el.innerHTML=html;el.className='a2-fb'+(cls?' '+cls:'')};
function record(id,val){if(val>(P.best[id]||0)){P.best[id]=val;psave();return true}return false}
function endHtml(title,line,extra){return `<div class="arc-end"><h3>${title}</h3><p>${line}</p>${extra||''}</div>`}

/* ================= CSS ================= */
const css=document.createElement('style');css.textContent=`
.a2-src{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 12px;font-weight:700;font-size:15px}
.a2-src button{min-height:38px;padding:0 12px;font-size:14.5px;border-radius:999px;background:var(--card);color:var(--ink);border:2px solid var(--line)}
.a2-src button[aria-pressed=true]{background:var(--rose2);border-color:var(--rose)}
.a2-src button small{opacity:.7;font-weight:700}
.a2-src button:disabled{opacity:.4}
.a2-top{background:var(--lav);border-radius:18px;padding:10px 16px;margin-bottom:10px;font-size:20px;line-height:1.35;min-height:56px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}
.a2-top .arc-k{font-size:15px;font-weight:700;color:var(--soft)}
.a2-fb{min-height:26px;margin:8px 0 0;font-weight:700;font-size:16px}.a2-fb.ok{color:var(--ok)}.a2-fb.bad{color:var(--rose)}
.a2-dots{letter-spacing:2px}
/* whack */
.a2-whack{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:12px;border-radius:22px;background:linear-gradient(#bfeaa0,#86c97c);touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.a2-hole{position:relative;height:clamp(100px,24vw,136px);overflow:hidden;cursor:pointer;border-radius:18px;background:radial-gradient(ellipse 40% 15% at 50% 80%,#3b2414 0 96%,transparent 100%)}
.a2-hole:after{content:"";position:absolute;left:4%;right:4%;bottom:0;height:20%;border-radius:50% 50% 12px 12px/80% 80% 12px 12px;background:linear-gradient(#a87245,#7d5130);z-index:2;pointer-events:none}
.a2-mole{position:absolute;left:0;right:0;bottom:21%;display:flex;flex-direction:column;align-items:center;gap:1px;transform:translateY(140%);transition:transform .12s ease-out;z-index:1;pointer-events:none}
.a2-hole.up .a2-mole{transform:translateY(0)}
.a2-mole .w{background:#fff;color:#0b1f52;border-radius:12px;padding:2px 8px;font-weight:800;font-size:clamp(13px,3.5vw,17px);line-height:1.15;max-width:98%;text-align:center;overflow-wrap:anywhere;box-shadow:0 2px 0 #0003}
.a2-mole .m{font-size:clamp(36px,9vw,48px);line-height:1}
.a2-hole.gold .a2-mole .w{background:#ffd36b}
.a2-hole.hitok .a2-mole .w{background:#2fae86;color:#fff}.a2-hole.hitbad .a2-mole .w{background:#e0475f;color:#fff}
.a2-hole.hitok .a2-mole .m,.a2-hole.hitbad .a2-mole .m{animation:a2bonk .3s}
@keyframes a2bonk{50%{transform:scale(1.25,.7)}}
.a2-hole .kn{position:absolute;right:8px;top:4px;font-style:normal;font-size:12px;font-weight:800;color:#2a5a2399;z-index:3}
@media(pointer:coarse){.a2-hole .kn{display:none}}
.a2-time{height:8px;border-radius:8px;background:#ffffff88;overflow:hidden;margin:0 0 8px}.a2-time i{display:block;height:100%;background:linear-gradient(90deg,#f091cc,#ffb36b);transition:width .1s linear}
/* bomb */
.a2-bomb{background:linear-gradient(160deg,#fff4d6,#ffe0e8);text-align:center;min-height:0}
.a2-bq b{display:block;font-size:22px;line-height:1.3;margin-top:2px}.a2-bq small{display:block;color:#4d5f8c;font-size:15px;margin-top:2px}
.a2-bw{display:flex;align-items:center;justify-content:center;gap:10px;margin:12px auto 4px;max-width:520px}
.a2-bombi{font-size:58px;line-height:1;display:inline-block;transition:transform .2s}
.a2-bw.hot .a2-bombi{animation:a2shk .25s infinite}
@keyframes a2shk{25%{transform:rotate(-8deg) scale(1.06)}75%{transform:rotate(8deg) scale(1.06)}}
.a2-fuse{flex:1;height:12px;border-radius:12px;background:#e8d3c0;position:relative}
.a2-fuse i{position:absolute;left:0;top:0;bottom:0;border-radius:12px;background:repeating-linear-gradient(45deg,#8a5a35 0 6px,#a87245 6px 12px)}
.a2-fuse span{position:absolute;top:50%;transform:translate(-50%,-55%);font-size:24px;pointer-events:none}
.a2-slots{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:14px 0}
.a2-slots span{min-width:30px;height:42px;border-bottom:4px solid #09318d;font:800 26px/40px "Baloo 2",sans-serif;color:#0b1f52;text-transform:lowercase}
.a2-slots span.fix{border-color:transparent;min-width:14px}.a2-slots span.on{background:#ffffffaa;border-radius:8px 8px 0 0}
.a2-slots span.hint{color:#9b4fd6}.a2-slots span.miss{color:#e0475f}
.a2-tiles{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:6px 0 10px}
.a2-tiles button{min-width:48px;min-height:52px;padding:0 10px;font:800 24px "Baloo 2",sans-serif;border-radius:14px;background:#fff;color:#0b1f52;border:3px solid #d3def3;box-shadow:0 3px 0 #d3def3;touch-action:manipulation}
.a2-tiles button.used{visibility:hidden}
.a2-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.a2-btns button{min-height:42px;font-size:15.5px}
.a2-boom{font-size:72px;line-height:1;animation:a2pop .5s ease-out}
@keyframes a2pop{from{transform:scale(.3)}60%{transform:scale(1.3)}}
/* climb */
.a2-climb{display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;align-items:stretch}
@media(max-width:560px){.a2-climb{grid-template-columns:64px minmax(0,1fr);gap:10px}}
.a2-mtn{position:relative;border-radius:18px;overflow:hidden;min-height:330px;background:linear-gradient(to top,#9ed98a 0 16%,#5fae6b 16% 32%,#a99a8b 32% 52%,#e9f2fb 52% 76%,#cfe4ff 76%)}
.a2-mtn .zl{position:absolute;left:4px;font-size:16px;transform:translateY(-2px)}
.a2-mtn .cl{position:absolute;left:50%;transform:translate(-50%,50%);font-size:34px;transition:bottom .35s ease-out;filter:drop-shadow(0 2px 2px #0004)}
.a2-mtn .fl{position:absolute;left:50%;top:6px;transform:translateX(-50%);font-size:26px}
.a2-cz{font-weight:800;font-size:16px;color:var(--soft);margin:0 0 6px}
.a2-tbar{height:14px;border-radius:14px;background:var(--rose2);overflow:hidden;margin-bottom:10px}.a2-tbar i{display:block;height:100%;background:linear-gradient(90deg,#2fae86,#ffd36b);transition:width .1s linear}
.a2-tbar.low i{background:linear-gradient(90deg,#e0475f,#ff8a00)}
`;document.head.appendChild(css);

/* new games carry a "Mới" tag in the list */
function newTag(id){const b=REG.find(x=>x.dataset.g===id);if(!b)return;const el=b.querySelector('b');if(!el)return;['vi','en'].forEach(k=>{const v=el.dataset[k];if(v)el.dataset[k]=v.replace(/>Hot</,k==='vi'?'>Mới<':'>New<').replace(/class="newb hot"|class='newb hot'/,"class='newb'")});el.innerHTML=B.lang()==='en'?el.dataset.en:el.dataset.vi}

/* ================= 1. WHACK-A-WORD ================= */
const KN=[7,8,9,4,5,6,1,2,3];
const COLV=(()=>{const m={};(COL||[]).forEach(c=>{(m[c[0]]=m[c[0]]||[]).push(c)});return Object.keys(m).filter(v=>m[v].length>=4)})();
arcReg('whack','arcade','🔨',['Đập chuột chữ','Whack-a-word'],['Đập trúng chuột mang từ đúng nghĩa','Whack the mole with the right word'],
['Chuột chũi thò đầu lên mang theo các từ bạn đang học. Đập đúng chú chuột mang từ có nghĩa ở phía trên! Có lượt "cụm từ": đập mọi cụm đi với động từ được cho. Đập nhầm mất 2 giây, chuột vàng ⭐ cho thêm 3 giây. Bạn có 60 giây, càng lên cấp chuột càng nhanh.','Moles pop up carrying the words you are learning. Whack the one with the meaning shown at the top! In "phrase" rounds, whack every phrase that goes with the given verb. A wrong whack costs 2 seconds; a golden mole ⭐ adds 3 seconds. You have 60 seconds, and the moles speed up as you level up.'],
Object.assign(wordIntro(b=>L('Kỷ lục','Best')+': '+fmtN(b)+' '+L('điểm','points')),{
  start(){this.stop();this.on=true;const pl=pool(P.a2src);
    this.s={t:60,sc:0,lvl:1,hits:0,streak:0,round:0,dk:deck(pl.items),items:pl.items,holes:Array(9).fill(null),miss:[],seen:[],spawn:.4,last:-1,sec:60};
    this.area().innerHTML=`<div class="a2-top" id="whackT"></div><div class="a2-time"><i id="whackTm" style="width:100%"></i></div><div class="a2-whack" id="whackS">${KN.map((n,i)=>`<div class="a2-hole" data-h="${i}"><div class="a2-mole"><span class="w"></span><span class="m">🐹</span></div><i class="kn">${n}</i></div>`).join('')}</div><p class="a2-fb" id="whackF"></p><p class="muted arc-help">${L('Điện thoại: chạm vào chuột. Máy tính: bấm chuột, hoặc dùng phím số 1 đến 9 (bố cục như bàn phím số).','Phone: tap a mole. Computer: click, or use number keys 1 to 9 (laid out like a number pad).')}</p>`;
    $('#whackS').addEventListener('pointerdown',e=>{const h=e.target.closest('.a2-hole');if(!h||!this.on)return;e.preventDefault();this.whack(+h.dataset.h)});
    this.newRound();this.hudDraw();this.every(()=>this.tick(.1),100)},
  hudDraw(){const s=this.s;this.hud(hb('⏱',Math.ceil(s.t)+'s')+hb(L('Cấp','Lv'),s.lvl)+hb('⭐',fmtN(s.sc))+(s.streak>=4?hb('🔥',s.streak):''))},
  el(i){return document.querySelector(`#whackS .a2-hole[data-h="${i}"]`)},
  newRound(){const s=this.s;s.round++;this.clear();s.got=0;
    if(s.round%3===0&&COLV.length){const v=pick(COLV);s.kind='col';s.verb=v;s.right=shuffle(COL.filter(c=>c[0]===v));s.wrong=shuffle(COL.filter(c=>c[0]!==v&&!(c[4]||[]).includes(v)));s.need=3;s.done=new Set()}
    else{s.kind='voc';s.tg=s.dk.next();s.ds=distract(s.tg,5,s.items);s.need=1}
    this.topDraw();s.spawn=.25},
  topDraw(){const s=this.s,t=$('#whackT');if(!t)return;
    t.innerHTML=s.kind==='col'?`<span class="arc-k">🔨 ${L('Đập mọi cụm đi với','Whack every phrase that goes with')}</span><b>${esc(s.verb)} …</b><span class="a2-dots">${'🟢'.repeat(s.got)}${'⚪'.repeat(Math.max(0,s.need-s.got))}</span>`
      :`<span class="arc-k">🔨 ${L('Đập từ có nghĩa','Whack the word meaning')}</span><b>${esc(mean(s.tg))}</b>`},
  clear(){this.s.holes.forEach((m,i)=>{if(m)this.hide(i,true)})},
  hide(i,now){const s=this.s,el=this.el(i);s.holes[i]=null;if(!el)return;el.classList.remove('up');if(now)el.classList.remove('gold','hitok','hitbad')},
  spawnOne(){const s=this.s,free=[0,1,2,3,4,5,6,7,8].filter(i=>!s.holes[i]&&i!==s.last);if(!free.length)return;const i=pick(free);s.last=i;
    const up=s.holes.filter(Boolean),stay=clamp(1.75-s.lvl*.12,.85,1.75);let m;
    if(s.kind==='col'){const rightUp=up.some(x=>x.ok);const left=s.right.filter(c=>!s.done.has(c[1]));
      if(left.length&&(!rightUp&&Math.random()<.55||Math.random()<.25)){const c=pick(left);m={txt:c[1],ok:true,c}}else{const c=pick(s.wrong.length?s.wrong:COL);m={txt:c[1],ok:false,c}}}
    else{const tgUp=up.some(x=>x.ok);if(!tgUp&&Math.random()<.45)m={txt:s.tg.w,ok:true,it:s.tg};else{const d=pick(s.ds.length?s.ds:[s.tg]);m=d===s.tg?{txt:d.w,ok:true,it:d}:{txt:d.w,ok:false,it:d}}}
    m.gold=Math.random()<.08;m.until=stay*(m.gold?.8:1);s.holes[i]=m;const el=this.el(i);if(!el)return;
    el.classList.remove('hitok','hitbad');el.classList.toggle('gold',m.gold);el.querySelector('.w').textContent=(m.gold?'⭐ ':'')+m.txt;void el.offsetWidth;el.classList.add('up')},
  tick(dt){const s=this.s;if(!this.on)return;s.t-=dt;
    s.holes.forEach((m,i)=>{if(!m)return;m.until-=dt;if(m.until<=0){if(m.hit){this.hide(i,true)}else this.hide(i)}});
    s.spawn-=dt;if(s.spawn<=0){this.spawnOne();s.spawn=clamp(.95-s.lvl*.07,.42,.95)*rand(.8,1.2)}
    const tm=$('#whackTm');if(tm)tm.style.width=clamp(s.t/60*100,0,100)+'%';
    if(Math.ceil(s.t)!==s.sec){s.sec=Math.ceil(s.t);this.hudDraw()}
    if(s.t<=0)this.end()},
  whack(i){const s=this.s,m=s.holes[i],el=this.el(i);if(!m||m.hit||!el)return;m.hit=true;m.until=.28;const fb=$('#whackF');
    if(m.ok){s.streak++;s.hits++;const mult=1+Math.min(4,Math.floor(s.streak/4)),pts=(10+s.lvl*5)*mult*(m.gold?2:1);s.sc+=pts;el.classList.add('hitok');celebrate(el.querySelector('.w'));SFX.coin();
      if(m.gold){s.t+=3}
      if(s.kind==='col'){s.done.add(m.c[1]);s.got++;flash(fb,`✓ <b>${esc(m.c[0]+' '+m.c[1])}</b> = ${esc(m.c[2])}${m.gold?' · +3s':''}`,'ok');if(s.got>=s.need)this.later(()=>this.on&&this.newRound(),380);else this.topDraw()}
      else{flash(fb,`✓ <b>${esc(m.it.w)}</b> = ${esc(mean(m.it))}${m.gold?' · +3s':''} · +${pts}`,'ok');s.seen.push(m.it);sayW(m.it.w);this.later(()=>this.on&&this.newRound(),380)}
      if(s.hits%6===0&&s.lvl<9){s.lvl++;SFX.power();flash(fb,`⬆️ ${L('Lên cấp','Level up')} ${s.lvl}!`,'ok')}}
    else{s.streak=0;s.t-=2;el.classList.add('hitbad');shake(el);SFX.hit();
      if(s.kind==='col')flash(fb,`✗ ${L('Người ta nói','We say')} <b>${esc(m.c[0]+' '+m.c[1])}</b>, ${L('không phải','not')} ${esc(s.verb)} · −2s`,'bad');
      else{flash(fb,`✗ <b>${esc(m.it.w)}</b> = ${esc(mean(m.it))} · −2s`,'bad');s.miss.push(s.tg)}}
    this.hudDraw()},
  key(e){const n=+e.key;if(n>=1&&n<=9){this.whack(KN.indexOf(n));return true}},
  end(){const s=this.s;this.stop();const rec=record('whack',s.sc);if(rec&&s.sc>0)SFX.win();else SFX.lose();H.bad();
    this.finish(endHtml(rec&&s.sc>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Hết giờ! 🔨','Time is up! 🔨'),`${L('Điểm','Score')}: <b>${fmtN(s.sc)}</b> · ${L('đập trúng','hits')}: <b>${s.hits}</b> · ${L('cấp','level')}: <b>${s.lvl}</b> · ${L('kỷ lục','best')}: <b>${fmtN(P.best.whack||0)}</b>`,missChips(s.miss)),clamp(5+Math.round(s.hits/2),6,25))}}));

/* ================= 2. DEFUSE THE BOMB ================= */
const spellable=x=>/^[a-z][a-z' -]*[a-z]$/i.test(x.w)&&x.w.replace(/[^a-z]/gi,'').length>=3&&x.w.length<=16;
arcReg('bomb','arcade','💣',['Gỡ bom chính tả','Defuse the bomb'],['Ghép chữ thành từ trước khi ngòi cháy hết','Spell the word before the fuse burns out'],
['Mỗi quả bom chỉ gỡ được khi bạn ghép đúng từ có nghĩa cho sẵn. Chạm các chữ cái theo đúng thứ tự (hoặc gõ phím). Chọn nhầm chữ, ngòi cháy nhanh thêm 2 giây. Gợi ý mở một chữ nhưng tốn 3 giây. Bom nổ là mất một trái tim, bạn có 3 trái tim. Cứ 4 quả bom lên một cấp: ngòi ngắn hơn và có thêm chữ gây nhiễu.','Each bomb is defused only when you spell the word for the meaning shown. Tap the letters in order (or type them). A wrong letter burns 2 seconds off the fuse. A hint shows one letter but costs 3 seconds. A blast costs a heart, and you have 3. Every 4 bombs you level up: shorter fuses and extra decoy letters.'],
Object.assign(wordIntro(b=>L('Kỷ lục','Best')+': '+fmtN(b)+' '+L('điểm','points')+(P.best.bombN?' · '+P.best.bombN+' '+L('quả bom gỡ được','bombs defused'):'')),{
  start(){this.stop();this.on=true;const pl=pool(P.a2src,spellable);this.s={lives:3,sc:0,lvl:1,n:0,streak:0,dk:deck(pl.items),miss:[],seen:[],busy:false};
    this.area().innerHTML=`<div class="stage a2-bomb" id="bombS"></div><p class="muted arc-help">${L('Máy tính: gõ chữ cái trên bàn phím, phím Enter để nghe lại từ.','Computer: type the letters on your keyboard; Enter plays the word again.')}</p>`;
    this.newBomb();this.every(()=>this.tick(.1),100)},
  hudDraw(){const s=this.s;this.hud(hb('❤️',s.lives)+hb(L('Cấp','Lv'),s.lvl)+hb('⭐',fmtN(s.sc))+hb('✂️',s.n)+(s.streak>=3?hb('🔥',s.streak):''))},
  newBomb(){const s=this.s,t=s.dk.next();s.t=t;s.chars=[...t.w];s.pos=0;s.wrong=0;s.hints=0;s.busy=false;this.skip();
    const letters=s.chars.filter(c=>/[a-z]/i.test(c)).map(c=>c.toLowerCase()),nd=s.lvl>=4?3:s.lvl>=2?2:letters.length>9?0:1,pool='etaoinsrhldcumpgbfywkv';
    const dec=[];for(let k=0;k<nd;k++)dec.push(pick([...pool].filter(c=>!letters.includes(c)&&!dec.includes(c))));
    s.tiles=shuffle([...letters,...dec]).map(c=>({c,used:false}));s.max=s.fuse=clamp(5.5+letters.length*1.15-(s.lvl-1)*.55,5,22);this.draw();this.hudDraw()},
  skip(){const s=this.s;while(s.pos<s.chars.length&&!/[a-z]/i.test(s.chars[s.pos]))s.pos++},
  draw(){const s=this.s,t=s.t,el=$('#bombS');if(!el)return;const other=B.lang()==='en'?t.vi:t.en;
    el.innerHTML=`<div class="a2-bq"><span class="arc-k">💣 ${L('Ghép từ có nghĩa','Spell the word meaning')}</span><b>${esc(mean(t))}</b>${other&&other!==mean(t)?`<small>${esc(other)}</small>`:''}</div>
    <div class="a2-bw" id="bombW"><span class="a2-bombi" id="bombI">💣</span><div class="a2-fuse"><i id="bombFu"></i><span id="bombSp">🔥</span></div></div>
    <div class="a2-slots" id="bombSl">${s.chars.map((c,i)=>/[a-z]/i.test(c)?`<span data-sl="${i}" class="${i===s.pos?'on':''}"></span>`:`<span class="fix">${c===' '?'&nbsp;':esc(c)}</span>`).join('')}</div>
    <div class="a2-tiles" id="bombTl">${s.tiles.map((x,i)=>`<button type="button" data-tl="${i}">${x.c}</button>`).join('')}</div>
    <div class="a2-btns"><button type="button" class="soft" data-hint>💡 ${L('Gợi ý (−3 giây)','Hint (−3 seconds)')}</button><button type="button" class="soft" data-say>🔊 ${L('Nghe từ','Hear it')}</button></div><p class="a2-fb" id="bombF"></p>`;this.fuseDraw()},
  fuseDraw(){const s=this.s,p=clamp(s.fuse/s.max,0,1),fu=$('#bombFu'),sp=$('#bombSp'),w=$('#bombW');if(fu)fu.style.width=(p*100)+'%';if(sp)sp.style.left=(p*100)+'%';if(w)w.classList.toggle('hot',s.fuse<3&&!RM)},
  tick(dt){const s=this.s;if(!this.on||s.busy)return;s.fuse-=dt;this.fuseDraw();if(s.fuse<=0)this.boom()},
  put(ch,btn){const s=this.s;if(s.busy)return;const need=s.chars[s.pos];if(!need)return;
    if(ch===need.toLowerCase()){let k=btn?+btn.dataset.tl:s.tiles.findIndex(x=>!x.used&&x.c===ch);if(k<0)k=s.tiles.findIndex(x=>!x.used&&x.c===ch);if(k>=0){s.tiles[k].used=true;const b=document.querySelector(`#bombTl [data-tl="${k}"]`);if(b)b.classList.add('used')}
      this.fill(s.pos,need,'');s.pos++;this.skip();this.mark();tone();if(s.pos>=s.chars.length)this.defused()}
    else{s.wrong++;s.fuse=Math.max(.3,s.fuse-2);s.streak=0;const b=btn||[...document.querySelectorAll('#bombTl button')].find(x=>x.textContent===ch);shake(b||$('#bombSl'));SFX.hit();flash($('#bombF'),`✗ ${L('Không phải','Not')} “${esc(ch)}” · −2s`,'bad');this.fuseDraw();this.hudDraw()}},
  fill(i,c,cls){const sl=document.querySelector(`#bombSl [data-sl="${i}"]`);if(sl){sl.textContent=c;if(cls)sl.classList.add(cls)}},
  mark(){const s=this.s;document.querySelectorAll('#bombSl [data-sl]').forEach(x=>x.classList.toggle('on',+x.dataset.sl===s.pos))},
  hint(){const s=this.s;if(s.busy||s.pos>=s.chars.length)return;const need=s.chars[s.pos].toLowerCase(),k=s.tiles.findIndex(x=>!x.used&&x.c===need);if(k>=0){s.tiles[k].used=true;const b=document.querySelector(`#bombTl [data-tl="${k}"]`);if(b)b.classList.add('used')}
    s.hints++;s.fuse=Math.max(.3,s.fuse-3);this.fill(s.pos,s.chars[s.pos],'hint');s.pos++;this.skip();this.mark();this.fuseDraw();if(s.pos>=s.chars.length)this.defused()},
  defused(){const s=this.s,t=s.t;s.busy=true;s.n++;s.streak++;const pts=Math.round((40+t.w.length*8)*s.lvl*(s.hints?.5:1)+s.fuse*10)*(1+Math.min(3,Math.floor(s.streak/3)));s.sc+=pts;s.seen.push(t);if(s.wrong||s.hints)s.miss.push(t);
    const bi=$('#bombI');if(bi)bi.textContent='✂️';celebrate($('#bombSl'));SFX.coin();sayW(t.w);
    flash($('#bombF'),`✓ <b>${esc(t.w)}</b> · +${fmtN(pts)}${t.ex?`<br><span style="font-weight:600;color:var(--soft)">${esc(t.ex)}</span>`:''}`,'ok');
    if(s.n%4===0){s.lvl++;SFX.power();this.later(()=>{const f=$('#bombF');if(f&&this.on)f.innerHTML+=`<br>⬆️ ${L('Lên cấp','Level up')} ${s.lvl}!`},300)}
    this.hudDraw();this.later(()=>this.on&&this.newBomb(),t.ex?1900:1300)},
  boom(){const s=this.s,t=s.t;s.busy=true;s.lives--;s.streak=0;s.miss.push(t);SFX.boom();H.bad();
    const w=$('#bombW');if(w)w.innerHTML=`<span class="a2-boom">💥</span>`;s.chars.forEach((c,i)=>{if(i>=s.pos&&/[a-z]/i.test(c))this.fill(i,c,'miss')});
    flash($('#bombF'),`💥 ${L('Đáp án','Answer')}: <b>${esc(t.w)}</b>`,'bad');sayW(t.w);this.hudDraw();
    this.later(()=>{if(!this.on)return;if(s.lives<=0)this.end();else this.newBomb()},2000)},
  click(t){if(t.dataset.tl!==undefined){const x=this.s.tiles[+t.dataset.tl];if(x&&!x.used)this.put(x.c,t);return}if(t.dataset.hint!==undefined)return this.hint();if(t.dataset.say!==undefined)return sayW(this.s.t.w)},
  key(e){if(/^[a-z]$/i.test(e.key)){this.put(e.key.toLowerCase());return true}if(e.key==='Enter'){sayW(this.s.t.w);return true}},
  end(){const s=this.s;this.stop();const rec=record('bomb',s.sc);if((s.n)>(P.best.bombN||0)){P.best.bombN=s.n;psave()}if(rec&&s.sc>0)SFX.win();else SFX.lose();
    this.finish(endHtml(rec&&s.sc>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Đội gỡ bom về nghỉ 💣','The bomb squad heads home 💣'),`${L('Gỡ được','Defused')}: <b>${s.n}</b> ${L('quả','bombs')} · ${L('điểm','score')}: <b>${fmtN(s.sc)}</b> · ${L('cấp','level')}: <b>${s.lvl}</b> · ${L('kỷ lục','best')}: <b>${fmtN(P.best.bomb||0)}</b>`,missChips(s.miss)),clamp(5+s.n,6,25))}}));
function tone(){try{SFX.combo(6)}catch(e){}}

/* ================= 3. FROG CROSSING (grammar and collocations) ================= */
function frogQ(){if(Math.random()<.68&&GRAM&&GRAM.length){const g=pick(GRAM),opts=g[1].slice(0,4),o=shuffle(opts.map((t,i)=>[t,i]));
    return {kind:'gram',html:`<span class="arc-k">🐸 ${L('Nhảy lên lá có đáp án đúng','Jump onto the right answer')}</span><b>${esc(g[0]).replace('___','<u style="color:var(--rose)">_____</u>')}</b>${tr(g[4]||'')}`,opts:o.map(x=>x[0]),ans:o.findIndex(x=>x[1]===0),fb:L(g[2],g[3]),full:g[0].replace('___',opts[0]),src:g}}
  const c=pick(COL),q=B.colQ(c);return {kind:'col',html:`<span class="arc-k">🐸 ${L('Động từ nào đi với','Which verb goes with')}</span><b>___ ${esc(c[1])}</b> <span class="muted">(${esc(c[2])})</span>`,opts:q.opts,ans:q.ans,fb:`${c[0]} ${c[1]} = ${c[2]}`,full:c[0]+' '+c[1],src:c}}
arcReg('frog','arcade','🐸',['Ếch qua sông','Frog crossing'],['Nhảy lên lá súng có đáp án đúng','Hop onto the lily pad with the right answer'],
['Ếch cần qua sông! Mỗi lượt có một câu ngữ pháp hoặc một cụm từ còn trống, và bốn lá súng trôi trên sông mang bốn đáp án. Chạm lá đúng để ếch nhảy qua. Chọn nhầm hoặc để lá chìm (hết giờ) là ếch rơi xuống nước, mất một trái tim. Cứ 5 lần qua sông lên một cấp: lá trôi nhanh và chìm sớm hơn.','The frog needs to cross the river! Each turn has a grammar sentence or a phrase with a gap, and four lily pads float by carrying four answers. Tap the right pad to hop across. A wrong pad, or a pad that sinks when time runs out, drops the frog in the water and costs a heart. Every 5 crossings you level up: pads drift faster and sink sooner.'],
canvasBase(Object.assign(wordIntro(b=>L('Kỷ lục','Best')+': '+b+' '+L('lần qua sông','crossings')),{useSrc:false,
  start(){this.stop();this.on=true;this.mount(L('Điện thoại: chạm vào lá súng. Máy tính: bấm chuột, phím 1 đến 4, hoặc phím ← → rồi phím cách.','Phone: tap a lily pad. Computer: click, press keys 1 to 4, or ← → then Space.'));
    this.s={hearts:3,n:0,sc:0,lvl:1,streak:0,phase:'play',pt:0,sel:0,off:[0,0],fx:0,fy:0,miss:0,seen:[]};
    this.ripples=Array.from({length:26},()=>({x:Math.random(),y:Math.random(),l:rand(.03,.08),s:rand(.5,1.2)}));this.newQ();this.run()},
  onResize(fx,fy){const s=this.s;s.fx*=fx;s.fy*=fy},
  hudDraw(){const s=this.s;this.hud(hb('❤️',s.hearts)+hb(L('Cấp','Lv'),s.lvl)+hb('🐸',s.n)+hb('⭐',fmtN(s.sc))+(s.streak>=3?hb('🔥',s.streak):''))},
  lanes(){return [this.H*.37,this.H*.62]},
  newQ(){const s=this.s;s.q=frogQ();s.T=s.max=clamp(14-s.lvl*.9,6,14);s.phase='play';s.pt=0;s.pick=-1;s.sel=0;s.fx=this.W/2;s.fy=this.H-36;s.fs=1;
    const gap=Math.max(18,this.W*.06);s.fsz=15;for(;;){this.ctx.font=`700 ${s.fsz}px ${FONT}`;s.pw=s.q.opts.map(t=>this.ctx.measureText(t).width+26);if(s.fsz<=11||Math.max(s.pw[0]+s.pw[1],s.pw[2]+s.pw[3])+gap+24<=this.W-8)break;s.fsz--}s.off=[rand(0,200),rand(0,200)];
    this.top(s.q.html);this.hudDraw()},
  /* the two pads of a lane drift left and right together and never leave the screen, so every pad can be tapped */
  padPos(k){const s=this.s,lane=k<2?0:1,k0=lane*2,w0=s.pw[k0],w1=s.pw[k0+1],gap=Math.max(18,this.W*.06),span=w0+w1+gap+24,free=Math.max(0,this.W-24-span),
    c=this.W/2+free/2*Math.sin(s.off[lane]/70+lane*2.1)*(lane?-1:1),x=k===k0?c-span/2+12+w0/2:c+span/2-12-w1/2;return {x,y:this.lanes()[lane]+(k%2?5:-5),w:s.pw[k]}},
  update(dt){const s=this.s,sp=26+s.lvl*12;
    if(s.phase==='play'||s.phase==='jump'){s.off[0]+=sp*dt;s.off[1]+=sp*1.15*dt}
    if(s.phase==='play'){s.T-=dt;if(s.T<=0){s.pick=-1;this.fail(L('Lá chìm rồi!','The pads sank!'))}}
    else if(s.phase==='jump'){s.pt+=dt;const p=this.padPos(s.pick),k=clamp(s.pt/.32,0,1);s.fx=s.jx+(p.x-s.jx)*k;s.fy=s.jy+(p.y-s.jy)*k-Math.sin(k*Math.PI)*60;s.fs=1+Math.sin(k*Math.PI)*.35;
      if(k>=1)this.land()}
    else if(s.phase==='win'){s.pt+=dt;const k=clamp(s.pt/.36,0,1);s.fx=s.jx+(this.W/2-s.jx)*k;s.fy=s.jy+(28-s.jy)*k-Math.sin(k*Math.PI)*50;s.fs=1+Math.sin(k*Math.PI)*.35;if(s.pt>1.15)this.next()}
    else if(s.phase==='fail'){s.pt+=dt;if(s.pt>2.2)this.next()}
    this.ripples.forEach(r=>{r.x+=r.s*dt*.02;if(r.x>1.1)r.x=-.1})},
  choose(k){const s=this.s;if(s.phase!=='play'||k<0||k>3)return;s.pick=k;s.phase='jump';s.pt=0;s.jx=s.fx;s.jy=s.fy;SFX.flap()},
  land(){const s=this.s,q=s.q;if(s.pick===q.ans){s.phase='win';s.pt=0;s.jx=s.fx;s.jy=s.fy;s.n++;s.streak++;const pts=(100+(s.lvl-1)*30)*(1+Math.min(4,Math.floor(s.streak/3)))+Math.round(s.T*10);s.sc+=pts;
      const p=this.padPos(s.pick);this.burst(p.x,p.y,['#ffd36b','#f091cc','#fff','#6fd3a8'],28,260,80);this.float(p.x,p.y-30,'+'+pts,'#ffd36b',24);SFX.coin();H.ok(null,this.scr(p.x,p.y));
      this.top(q.html+`<div class="a2-fb ok" style="width:100%;margin:2px 0 0">✓ ${esc(q.full)} · <span style="font-weight:600">${esc(q.fb)}</span></div>`);
      if(s.n%5===0){s.lvl++;SFX.power();this.float(this.W/2,this.H*.5,L('Lên cấp ','Level ')+s.lvl+'!','#fff',30)}this.hudDraw()}
    else this.fail(L('Ếch rơi xuống nước!','Splash!'))},
  fail(msg){const s=this.s,q=s.q;s.phase='fail';s.pt=0;s.hearts--;s.streak=0;s.miss++;SFX.hit();H.bad();this.shk=.25;
    const p=s.pick>=0?this.padPos(s.pick):{x:s.fx,y:s.fy};this.burst(p.x,p.y,['#8fc3ff','#cfe8ff','#fff'],30,220,300);s.fx=p.x;s.fy=p.y;s.splash=true;
    this.top(q.html+`<div class="a2-fb bad" style="width:100%;margin:2px 0 0">✗ ${esc(msg)} ${L('Đáp án','Answer')}: <b>${esc(q.opts[q.ans])}</b> · <span style="font-weight:600">${esc(q.fb)}</span></div>`);
    if(q.kind==='gram'&&window.BLOOM_MIST)try{window.BLOOM_MIST.add({cat:'grammar',src:['Trò Ếch qua sông','Frog crossing game'],t:'mc',q:q.src[0],o:q.opts,a:q.ans,e:L(q.src[2],q.src[3]),y:s.pick>=0?q.opts[s.pick]:L('(hết giờ)','(time ran out)')})}catch(e){}
    this.hudDraw()},
  next(){const s=this.s;s.splash=false;if(s.hearts<=0)return this.over();this.newQ()},
  over(){const s=this.s;if(s.sc>(P.best.frogSc||0)){P.best.frogSc=s.sc;psave()}const best=Math.max(P.best.frog||0,s.n);
    this.endGame('frog',s.n,endHtml(s.n>=best&&s.n>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Ếch về tổ nghỉ 🐸','The frog goes home 🐸'),`${L('Qua sông','Crossings')}: <b>${s.n}</b> · ${L('điểm','score')}: <b>${fmtN(s.sc)}</b> · ${L('cấp','level')}: <b>${s.lvl}</b> · ${L('kỷ lục','best')}: <b>${best}</b>`,s.miss?`<p class="muted" style="margin:8px 0 0">${L('Các câu sai đã vào Sổ lỗi sai để ôn lại.','The questions you missed are in your mistake notebook for review.')}</p>`:''),clamp(5+s.n,6,25))},
  pdown(p){const s=this.s;if(s.phase!=='play')return;for(let k=0;k<4;k++){const q=this.padPos(k);if(Math.abs(p.x-q.x)<q.w/2+8&&Math.abs(p.y-q.y)<34)return this.choose(k)}},
  key(e){const s=this.s,n=+e.key;if(n>=1&&n<=4){this.choose(n-1);return true}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){s.sel=(s.sel+(e.key==='ArrowRight'?1:3))%4;return true}if(e.key===' '||e.key==='Enter'||e.key==='ArrowUp'){this.choose(s.sel);return true}},
  render(c){const s=this.s,W=this.W,H0=this.H,ln=this.lanes();
    const g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#7cc576');g.addColorStop(.12,'#7cc576');g.addColorStop(.12,'#5fb7e8');g.addColorStop(.82,'#3f97d1');g.addColorStop(.82,'#8fd17e');g.addColorStop(1,'#6fbf63');c.fillStyle=g;c.fillRect(0,0,W,H0);
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;this.ripples.forEach(r=>{const y=H0*.14+r.y*H0*.66;c.beginPath();c.moveTo(r.x*W,y);c.lineTo((r.x+r.l)*W,y);c.stroke()});
    ['🌸','🌷','🌼','🌸'].forEach((e,i)=>emoji(c,e,W*(.08+i*.28),H0*.06,20));['🌾','🌿','🌾'].forEach((e,i)=>emoji(c,e,W*(.06+i*.44),H0-22,22));
    /* timer */
    if(s.phase==='play'||s.phase==='jump'){const p=clamp(s.T/s.max,0,1);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(10,H0*.12+6,W-20,6);c.fillStyle=p<.3?'#e0475f':'#ffd36b';c.fillRect(10,H0*.12+6,(W-20)*p,6)}
    /* pads */
    const sink=s.phase==='play'?clamp(1-s.T/2.5,0,1):0;
    for(let k=0;k<4;k++){const p=this.padPos(k),show=s.phase==='fail'||s.phase==='win';let bg='rgba(255,255,255,.95)',fg='#0b1f52',st='#2f8a4b';
      if(show&&k===s.q.ans){bg='#2fae86';fg='#fff'}else if(show&&k===s.pick){bg='#e0475f';fg='#fff'}
      c.save();c.globalAlpha=1-sink*.55;c.fillStyle='#3e9b4f';c.beginPath();c.ellipse(p.x,p.y+4,p.w/2+12,26,0,0,Math.PI*2);c.fill();c.fillStyle='#57b85f';c.beginPath();c.ellipse(p.x,p.y+1,p.w/2+8,22,0,0,Math.PI*2);c.fill();
      pill(c,p.x,p.y,s.q.opts[k],{size:s.fsz||15,bg,fg,h:30,stroke:k===s.sel&&s.phase==='play'?'#ffd36b':st,lw:k===s.sel&&s.phase==='play'?4:2});
      c.font=`800 12px ${FONT}`;c.fillStyle='#fff';c.textAlign='center';c.fillText(String(k+1),p.x-p.w/2-2,p.y-16);c.restore()}
    /* frog */
    if(!(s.splash&&s.pt>.15)){emoji(c,'🐸',s.fx,s.fy,38*s.fs)}else if(s.pt<1.4){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3;const r=10+s.pt*40;c.beginPath();c.ellipse(s.fx,s.fy+8,r,r*.35,0,0,7);c.stroke()}
    if(s.phase==='win'&&s.pt>.4)emoji(c,'🎉',W/2+30,30,26)}
})));

/* ================= 4. SURVIVAL CLIMB ================= */
const ZONES=[[0,'🌿','Chân núi','Foothills'],[8,'🌲','Rừng thông','Pine forest'],[16,'🪨','Vách đá','Rock face'],[26,'🏔️','Tuyết trắng','Snowfield'],[38,'❄️','Gần đỉnh','Near the summit']];
const SUMMIT=50;
const zoneOf=n=>{let z=0;ZONES.forEach((x,i)=>{if(n>=x[0])z=i});return z};
arcReg('climb','arcade','🧗',['Leo núi sinh tồn','Survival climb'],['Trả lời nhanh để đồng hồ không về 0','Answer fast before the clock hits zero'],
['Đồng hồ chạy liên tục. Mỗi câu đúng leo lên một nấc và được thêm giây, trả lời nhanh trong 3 giây được thưởng thêm. Câu sai mất 5 giây. Lên cao, câu hỏi khó dần: từ nghĩa của từ, sang chọn từ theo nghĩa, cụm từ, rồi ngữ pháp. Leo được bao nhiêu mét trước khi hết giờ?','The clock never stops. Each right answer climbs one step and adds seconds, with a bonus for answering within 3 seconds. A wrong answer costs 5 seconds. Higher up, the questions get harder: word meanings, then words for meanings, then phrases, then grammar. How many metres can you climb before time runs out?'],
Object.assign(wordIntro(b=>L('Kỷ lục','Best')+': '+fmtN(b)+' m'),{
  start(){this.stop();this.on=true;const pl=pool(P.a2src);this.s={t:30,n:0,alt:0,streak:0,dk:deck(pl.items),items:pl.items,miss:[],seen:[],sec:30,z:0,best:P.best.climb||0};
    this.area().innerHTML=`<div class="a2-climb"><div class="a2-mtn" id="climbM"><span class="fl">🚩</span>${ZONES.map((z,i)=>`<span class="zl" style="bottom:${Math.min(92,z[0]/SUMMIT*100)}%">${z[1]}</span>`).join('')}<span class="cl" id="climbC" style="bottom:4%">🧗</span></div>
      <div><p class="a2-cz" id="climbZ"></p><div class="a2-tbar" id="climbB"><i style="width:66%"></i></div><div id="climbQ"></div><p class="a2-fb" id="climbF"></p></div></div><p class="muted arc-help">${L('Máy tính: phím 1 đến 4 để chọn đáp án.','Computer: keys 1 to 4 pick an answer.')}</p>`;
    this.ask();this.every(()=>this.tick(.1),100)},
  hudDraw(){const s=this.s;this.hud(hb('⏱',Math.ceil(s.t)+'s')+hb('🏔️',fmtN(s.alt)+' m')+(s.streak>=3?hb('🔥',s.streak):''))},
  ask(){const s=this.s,z=zoneOf(s.n),r=Math.random();s.z=z;let kind;
    if(z===0)kind='w2m';else if(z===1)kind=r<.5?'m2w':'w2m';else if(z===2)kind=r<.4?'col':r<.7?'m2w':'w2m';else if(z===3)kind=r<.35?'gram':r<.6?'col':r<.85?'m2w':'w2m';else kind=r<.35?'gram':r<.6?'col':'m2w';
    let q;if(kind==='col'){const c=pick(COL);q=B.colQ(c);q.fb=c[0]+' '+c[1]+' = '+c[2]}else if(kind==='gram'){const g=pick(GRAM);q=pack(esc(g[0]).replace('___','_____'),g[4]||'',g[1].slice(0,4).map(esc));q.fb=L(g[2],g[3])}
    else{const t=s.dk.next(),ds=distract(t,3,s.items);s.it=t;if(kind==='w2m')q=pack(`What does “${esc(t.w)}” mean?`,`“${esc(t.w)}” nghĩa là gì?`,[t,...ds].map(x=>esc(mean(x))));else q=pack(`Which word means “${esc(t.en)}”?`,`Từ nào có nghĩa “${esc(t.vi)}”?`,[t,...ds].map(x=>esc(x.w)))}
    q.kind=kind;this.q=q;this.lock=false;this.qAt=Date.now();const el=$('#climbQ');if(el)el.innerHTML=qHTML(q);
    const zz=ZONES[z],zl=$('#climbZ');if(zl)zl.textContent=`${zz[1]} ${L(zz[2],zz[3])} · ${L('nấc','step')} ${s.n+1}`;this.hudDraw()},
  answer(ok,sec){const s=this.s,q=this.q,fb=$('#climbF');
    if(ok){s.n++;s.streak++;const add=clamp(3.2-s.z*.3,1.8,3.2)+(sec<3?1:0);s.t=Math.min(45,s.t+add);s.alt+=(100+s.z*50)*(1+Math.min(3,Math.floor(s.streak/5)));if(s.it&&(q.kind==='w2m'||q.kind==='m2w'))s.seen.push(s.it);
      flash(fb,`✓ +${add.toFixed(1)}s${sec<3?' ⚡':''}${s.it&&q.kind!=='col'&&q.kind!=='gram'?` · <b>${esc(s.it.w)}</b> = ${esc(mean(s.it))}`:q.fb?' · '+esc(q.fb):''}`,'ok');
      if(s.it&&(q.kind==='w2m'||q.kind==='m2w'))sayW(s.it.w);
      const z=zoneOf(s.n);if(z>s.z){SFX.power();confetti(30);flash(fb,`${ZONES[z][1]} ${L('Đến','Reached')} ${L(ZONES[z][2],ZONES[z][3])}!`,'ok')}if(s.n===SUMMIT){SFX.win();confetti(80)}}
    else{s.streak=0;s.t-=5;if(s.it&&(q.kind==='w2m'||q.kind==='m2w'))s.miss.push(s.it);SFX.hit();flash(fb,`✗ −5s · ${L('Đáp án','Answer')}: <b>${q.opts[q.ans]}</b>${q.fb?' · '+esc(q.fb):''}`,'bad')}
    const c=$('#climbC');if(c)c.style.bottom=Math.min(94,4+s.n/SUMMIT*90)+'%';this.hudDraw();s.it=null;
    this.later(()=>{if(this.on&&s.t>0)this.ask()},ok?420:1100)},
  tick(dt){const s=this.s;if(!this.on)return;s.t-=dt;const b=$('#climbB');if(b){b.firstElementChild.style.width=clamp(s.t/45*100,0,100)+'%';b.classList.toggle('low',s.t<8)}if(Math.ceil(s.t)!==s.sec){s.sec=Math.ceil(s.t);this.hudDraw()}if(s.t<=0)this.end()},
  key(e){const n=+e.key;if(n>=1&&n<=4){const b=document.querySelector(`#climbQ [data-a="${n-1}"]`);if(b)b.click();return true}},
  end(){const s=this.s;this.stop();const rec=record('climb',s.alt);if(s.n>(P.best.climbN||0)){P.best.climbN=s.n;psave()}if(rec&&s.alt>0)SFX.win();else SFX.lose();H.bad();
    this.finish(endHtml(rec&&s.alt>0?L('Kỷ lục mới! 🏆','New record! 🏆'):s.n>=SUMMIT?L('Chinh phục đỉnh núi! 🚩','Summit conquered! 🚩'):L('Hết giờ, cắm trại nghỉ thôi ⛺','Time is up, set up camp ⛺'),`${L('Độ cao','Altitude')}: <b>${fmtN(s.alt)} m</b> · ${L('số nấc','steps')}: <b>${s.n}</b> · ${L('vùng','zone')}: ${ZONES[zoneOf(s.n)][1]} ${L(ZONES[zoneOf(s.n)][2],ZONES[zoneOf(s.n)][3])} · ${L('kỷ lục','best')}: <b>${fmtN(P.best.climb||0)} m</b>`,missChips(s.miss)),clamp(5+Math.round(s.n/2),6,25))}}));

/* keyboard 1-4 in qHTML buttons are handled by the key() above; the "Mới" tags and badges */
IDS.forEach(newTag);
/* three more games live in arcade3.js and reuse these helpers */
if(window.BLOOM_ARCADE_MORE3)try{window.BLOOM_ARCADE_MORE3(A,{IDS,newTag,pool,deck,distract,wordIntro,record,endHtml,missChips,flash,sayW,mean,clean,todayS,dedupe})}catch(e){console.error('arcade3',e)}
ACH.push(
 ['whack','🔨','Thợ săn chuột chũi','Mole hunter','Đạt 1.500 điểm trong Đập chuột chữ','Score 1,500 in Whack-a-word',()=>(P.best.whack||0)>=1500],
 ['bomb','✂️','Chuyên gia gỡ bom','Bomb expert','Gỡ 15 quả bom trong một ván','Defuse 15 bombs in one game',()=>(P.best.bombN||0)>=15],
 ['frog','🐸','Ếch vô địch','Champion frog','Qua sông 20 lần trong một ván','Cross the river 20 times in one game',()=>(P.best.frog||0)>=20],
 ['climb','🚩','Chinh phục đỉnh','Summit hunter','Leo tới đỉnh núi (50 nấc) trong Leo núi sinh tồn','Reach the summit (50 steps) in Survival climb',()=>(P.best.climbN||0)>=SUMMIT]);
};
