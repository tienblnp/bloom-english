/* Bloom English · Arcade, three more review games (2026-12-23)
   Loaded before arcade2.js; arcade2.js calls window.BLOOM_ARCADE_MORE3(api, helpers) after its own four games.
   1) Sorting belt (belt): cards slide down a conveyor; send each one to the left or right bin
      (make or do, up or out, noun or adjective) before it falls off the end.
   2) Mini crossword (xw): a small crossword built from the learner's own words, clued by their meanings.
   3) Hoops (hoop): flick the ball into the hoop with the right phrasal-verb particle or idiom meaning. */
window.BLOOM_ARCADE_MORE3=function(A,X){
const B=window.BLOOM;
const {L,esc,shuffle,pick,celebrate,shake,VOC,COL,PV,IDI,POS}=B;
const {arcReg,canvasBase,H,P,psave,SFX,WORDS,pill,emoji,FONT,BFONT,clamp,rand,fmtN,hb,RM,confetti,ACH}=A;
const {IDS,newTag,pool,deck,wordIntro,record,endHtml,missChips,flash,sayW,mean}=X;
const $=s=>document.querySelector(s);
const NEW=['belt','xw','hoop'];

const css=document.createElement('style');css.textContent=`
/* belt */
.a3-belt{position:relative;height:clamp(330px,62vw,420px);border-radius:22px;overflow:hidden;background:linear-gradient(#efe6ff,#ffe3ec);touch-action:none;user-select:none;-webkit-user-select:none}
.a3-track{position:absolute;left:50%;top:0;bottom:84px;width:min(62%,300px);transform:translateX(-50%);background:repeating-linear-gradient(0deg,#cfc6dd 0 14px,#bfb4d1 14px 28px);background-size:100% 28px;border-left:6px solid #9d90b6;border-right:6px solid #9d90b6}
.a3-belt.run .a3-track{animation:a3belt .6s linear infinite}
@keyframes a3belt{to{background-position:0 28px}}
.a3-card{position:absolute;left:50%;top:0;width:min(56%,270px);transform:translate(-50%,-110%);background:#fff;color:#3a1430;border-radius:16px;padding:10px 12px;text-align:center;box-shadow:0 4px 0 #0002;font-weight:800;font-size:clamp(17px,4.4vw,21px);line-height:1.25;z-index:2}
.a3-card small{display:block;font-weight:600;font-size:14px;color:#7a4a68;margin-top:2px}
.a3-card.go{transition:transform .28s ease-in,opacity .28s;opacity:.2}
.a3-bins{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px}
.a3-bins button{min-height:68px;border-radius:16px;font:800 clamp(17px,4.5vw,22px) "Baloo 2",sans-serif;color:#fff;border:0;box-shadow:0 4px 0 #0003;touch-action:manipulation}
.a3-bins button:first-child{background:#7b5cd6}.a3-bins button:last-child{background:#d93a66}
.a3-bins button small{display:block;font:600 12.5px "Quicksand",sans-serif;opacity:.85}
.a3-bins button.flash{filter:brightness(1.25)}
.a3-rl{margin:0 0 8px;font-weight:800;font-size:15.5px;color:var(--soft)}
/* crossword */
.a3-xw{display:grid;grid-template-columns:minmax(0,auto) minmax(220px,1fr);gap:16px;align-items:start}
@media(max-width:700px){.a3-xw{grid-template-columns:1fr}}
.a3-grid{display:grid;gap:3px;justify-content:center;touch-action:manipulation;user-select:none;-webkit-user-select:none;margin:0 auto}
.a3-grid div{width:var(--cs);height:var(--cs);position:relative}
.a3-grid .c{background:#fff;border:2px solid #d9c7e6;border-radius:6px;display:grid;place-items:center;font:800 calc(var(--cs)*.55) "Baloo 2",sans-serif;color:#3a1430;cursor:pointer;text-transform:lowercase}
.a3-grid .c i{position:absolute;left:2px;top:0;font:700 calc(var(--cs)*.26) "Quicksand",sans-serif;color:#9b7a90;font-style:normal}
.a3-grid .c.word{background:#ffe9f0}.a3-grid .c.cur{background:#ffd36b;border-color:#e0a100}
.a3-grid .c.ok{background:#d5f3e4;border-color:#2fae86;color:#1d6b4f}.a3-grid .c.hint{color:#9b4fd6}
.a3-clue{background:var(--lav);border-radius:14px;padding:8px 12px;font-weight:700;font-size:17px;margin:10px 0;min-height:44px}
.a3-clues{font-size:15px;line-height:1.4}.a3-clues h4{margin:6px 0 2px;font-family:"Baloo 2",sans-serif;font-size:17px}
.a3-clues p{margin:2px 0;padding:3px 8px;border-radius:8px;cursor:pointer}.a3-clues p.on{background:var(--rose2)}.a3-clues p.ok{text-decoration:line-through;opacity:.55}
.a3-keys{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:10px}
.a3-keys button{min-width:30px;min-height:42px;padding:0 6px;font:800 18px "Baloo 2",sans-serif;border-radius:9px;background:var(--card);color:var(--ink);border:2px solid var(--line);flex:0 0 calc(10% - 4px);touch-action:manipulation}
.a3-keys button.wide{flex-basis:calc(20% - 4px)}
@media(pointer:fine){.a3-keys{display:none}}
`;document.head.appendChild(css);

/* ================= 1. SORTING BELT ================= */
const posOf=w=>{const v=VOC.find(x=>x.w.toLowerCase()===String(w).toLowerCase());return v&&v.pos};
function beltRound(items,kind){
  if(kind==='col'){const by={};COL.forEach(c=>{(by[c[0]]=by[c[0]]||[]).push(c)});const vs=shuffle(Object.keys(by).filter(v=>by[v].length>=4));if(vs.length<2)return null;
    const a=vs[0],b=vs.find(v=>v!==a&&!by[a].some(c=>(c[4]||[]).includes(v))&&!by[v].some(c=>(c[4]||[]).includes(a)))||vs[1];
    const ca=shuffle(by[a].filter(c=>!(c[4]||[]).includes(b))).slice(0,4),cb=shuffle(by[b].filter(c=>!(c[4]||[]).includes(a))).slice(0,4);
    return {bins:[[a,''],[b,'']],tip:L('Cụm này đi với động từ nào?','Which verb goes with this phrase?'),cards:shuffle([...ca.map(c=>({t:'… '+c[1],s:c[2],side:0,fb:c[0]+' '+c[1]})),...cb.map(c=>({t:'… '+c[1],s:c[2],side:1,fb:c[0]+' '+c[1]}))])}}
  if(kind==='pv'){const pt=p=>p[1];const by={};PV.forEach(p=>{(by[pt(p)]=by[pt(p)]||[]).push(p)});const ks=shuffle(Object.keys(by).filter(k=>by[k].length>=3));if(ks.length<2)return null;const a=ks[0],b=ks[1];
    const mk=(p,side)=>{const re=new RegExp('\\b'+p[1]+'\\b');return {t:p[3].replace(re,'___'),s:p[4],side,fb:p[3]+' = '+p[4]}};
    return {bins:[[a,''],[b,'']],tip:L('Tiểu từ nào hoàn thành cụm động từ?','Which particle completes the phrasal verb?'),cards:shuffle([...shuffle(by[a]).slice(0,4).map(p=>mk(p,0)),...shuffle(by[b]).slice(0,4).map(p=>mk(p,1))])}}
  /* part of speech, from the learner's own words */
  const tagged=items.map(x=>Object.assign({},x,{pos:x.pos||posOf(x.w)})).filter(x=>POS[x.pos]&&/^[a-z-]+$/i.test(x.w));
  const cnt={};tagged.forEach(x=>cnt[x.pos]=(cnt[x.pos]||0)+1);const ps=Object.keys(cnt).sort((p,q)=>cnt[q]-cnt[p]);
  let a=ps[0]||'noun',b=ps[1]||(a==='noun'?'adj':'noun');
  let la=shuffle(tagged.filter(x=>x.pos===a)),lb=shuffle(tagged.filter(x=>x.pos===b));
  const top=(list,p)=>list.length>=4?list:list.concat(shuffle(WORDS.filter(v=>v.pos===p)).slice(0,4-list.length).map(v=>({w:v.w,vi:v.vi,en:v.en,pos:p,src:'bank'})));
  la=top(la,a).slice(0,4);lb=top(lb,b).slice(0,4);
  return {bins:[[L(...POS[a]),a],[L(...POS[b]),b]],tip:L('Từ này là loại từ gì?','What part of speech is this word?'),pos:true,cards:shuffle([...la.map(x=>({t:x.w,s:mean(x),side:0,it:x,fb:x.w+' = '+L(...POS[a])})),...lb.map(x=>({t:x.w,s:mean(x),side:1,it:x,fb:x.w+' = '+L(...POS[b])}))])}}
arcReg('belt','arcade','🏭',['Băng chuyền phân loại','Sorting belt'],['Đẩy thẻ vào đúng thùng trước khi rơi','Sort each card into the right bin before it drops'],
['Thẻ chạy xuống theo băng chuyền. Đẩy mỗi thẻ vào thùng bên trái hoặc bên phải trước khi nó rơi khỏi băng: cụm này đi với "make" hay "do", tiểu từ là "up" hay "out", từ của bạn là danh từ hay tính từ. Chạm thùng, vuốt thẻ sang hai bên, hoặc dùng phím ← →. Phân loại sai hoặc để thẻ rơi là mất một trái tim. Mỗi lượt 8 thẻ, băng chạy nhanh dần.','Cards ride down a conveyor belt. Send each card to the left or right bin before it drops off: does the phrase go with "make" or "do", is the particle "up" or "out", is your word a noun or an adjective? Tap a bin, swipe the card left or right, or use the ← → keys. A wrong bin or a dropped card costs a heart. Each round has 8 cards, and the belt speeds up.'],
Object.assign(wordIntro(b=>L('Kỷ lục','Best')+': '+fmtN(b)+' '+L('điểm','points')),{
  start(){this.stop();this.on=true;const pl=pool(P.a2src);this.s={lives:3,sc:0,n:0,lvl:1,streak:0,round:0,items:pl.items,miss:[],busy:false,kinds:shuffle(['pos','col','pv'])};
    this.area().innerHTML=`<p class="a3-rl" id="beltR"></p><div class="a3-belt run" id="beltS"><div class="a3-track"></div><div class="a3-card" id="beltC"></div><div class="a3-bins"><button type="button" data-bin="0"></button><button type="button" data-bin="1"></button></div></div><p class="a2-fb" id="beltF"></p><p class="muted arc-help">${L('Máy tính: phím ← và → (hoặc A và D). Điện thoại: chạm thùng hoặc vuốt thẻ.','Computer: ← and → keys (or A and D). Phone: tap a bin or swipe the card.')}</p>`;
    const S=$('#beltS');let sx=null;S.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;sx=e.clientX});S.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>40)this.send(dx<0?0:1)});
    this.newRound();this.every(()=>this.tick(.05),50)},
  hudDraw(){const s=this.s;this.hud(hb('❤️',s.lives)+hb(L('Cấp','Lv'),s.lvl)+hb('⭐',fmtN(s.sc))+(s.streak>=3?hb('🔥',s.streak):''))},
  newRound(){const s=this.s;s.round++;let r=null;for(let k=0;k<3&&!r;k++){r=beltRound(s.items,s.kinds[(s.round+k-1)%3])}s.r=r;s.i=0;
    const bs=document.querySelectorAll('#beltS [data-bin]');r.bins.forEach((b,k)=>{bs[k].innerHTML=`${k?'':'⬅ '}${esc(b[0])}${k?' ➡':''}`});
    const rl=$('#beltR');if(rl)rl.textContent=`${L('Lượt','Round')} ${s.round} · ${r.tip}`;this.newCard();this.hudDraw()},
  newCard(){const s=this.s,c=s.r.cards[s.i],el=$('#beltC');if(!el)return;s.cur=c;s.y=0;s.T=clamp(7.6-s.lvl*.55,2.8,7.6);s.busy=false;
    el.className='a3-card';el.style.transition='none';el.innerHTML=`${esc(c.t)}${c.s?`<small>${esc(c.s)}</small>`:''}`;this.pos()},
  pos(){const el=$('#beltC'),S=$('#beltS');if(!el||!S)return;const h=S.clientHeight-84-el.offsetHeight;el.style.transform=`translate(-50%,${Math.max(0,this.s.y*h)}px)`},
  tick(dt){const s=this.s;if(!this.on||s.busy)return;s.y+=dt/s.T;this.pos();if(s.y>=1)this.drop()},
  send(side){const s=this.s;if(!this.on||s.busy||!s.cur)return;s.busy=true;const c=s.cur,el=$('#beltC'),bin=document.querySelectorAll('#beltS [data-bin]')[side];
    if(el){el.style.transition='';el.classList.add('go');el.style.transform=`translate(${side?'40%':'-140%'},${(($('#beltS').clientHeight||300)-90)}px) scale(.5)`}
    if(bin){bin.classList.add('flash');this.later(()=>bin.classList.remove('flash'),250)}
    if(side===c.side){s.streak++;s.n++;const pts=Math.round((10+s.lvl*4)*(1+Math.min(3,Math.floor(s.streak/4)))*(1+(1-s.y)));s.sc+=pts;celebrate(bin);SFX.coin();flash($('#beltF'),`✓ ${esc(c.fb)} · +${pts}`,'ok');if(c.it)sayW(c.it.w);if(s.n%8===0){s.lvl++;SFX.power()}}
    else{this.lose(c,bin);flash($('#beltF'),`✗ ${L('Đúng là','It is')} <b>${esc(s.r.bins[c.side][0])}</b> · ${esc(c.fb)}`,'bad')}
    this.hudDraw();this.later(()=>this.next(),side===c.side?320:900)},
  drop(){const s=this.s;s.busy=true;const c=s.cur;this.lose(c,$('#beltC'));flash($('#beltF'),`💨 ${L('Thẻ rơi mất!','The card fell off!')} ${L('Đúng là','It is')} <b>${esc(s.r.bins[c.side][0])}</b> · ${esc(c.fb)}`,'bad');this.hudDraw();this.later(()=>this.next(),900)},
  lose(c,el){const s=this.s;s.lives--;s.streak=0;if(c.it)s.miss.push(c.it);shake(el);SFX.hit()},
  next(){const s=this.s;if(!this.on)return;if(s.lives<=0)return this.end();s.i++;if(s.i>=s.r.cards.length)return this.newRound();this.newCard()},
  click(t){if(t.dataset.bin!==undefined)this.send(+t.dataset.bin)},
  key(e){const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a'){this.send(0);return true}if(k==='arrowright'||k==='d'){this.send(1);return true}},
  end(){const s=this.s;this.stop();const rec=record('belt',s.sc);if(rec&&s.sc>0)SFX.win();else SFX.lose();H.bad();
    this.finish(endHtml(rec&&s.sc>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Băng chuyền dừng rồi 🏭','The belt has stopped 🏭'),`${L('Phân loại đúng','Sorted right')}: <b>${s.n}</b> · ${L('điểm','score')}: <b>${fmtN(s.sc)}</b> · ${L('lượt','rounds')}: <b>${s.round}</b> · ${L('kỷ lục','best')}: <b>${fmtN(P.best.belt||0)}</b>`,missChips(s.miss)),clamp(5+Math.round(s.n/2),6,25))}}));

/* ================= 2. MINI CROSSWORD ================= */
function buildXW(words,target){const cells={},placed=[],key=(r,c)=>r+','+c;
  const fits=(w,r,c,d)=>{const dr=d?1:0,dc=d?0:1;let cross=0;if(cells[key(r-dr,c-dc)]||cells[key(r+dr*w.length,c+dc*w.length)])return -1;
    for(let k=0;k<w.length;k++){const rr=r+dr*k,cc=c+dc*k,ex=cells[key(rr,cc)];if(ex){if(ex!==w[k])return -1;cross++;continue}
      if(cells[key(rr+dc,cc+dr)]||cells[key(rr-dc,cc-dr)])return -1}return cross};
  const put=(it,w,r,c,d)=>{const dr=d?1:0,dc=d?0:1;for(let k=0;k<w.length;k++)cells[key(r+dr*k,c+dc*k)]=w[k];placed.push({it,w,r,c,d})};
  const list=words.slice();const first=list.shift();put(first,first.x,0,0,0);
  for(const it of list){if(placed.length>=target)break;const w=it.x;if(placed.some(p=>p.w===w))continue;const opts=[];
    for(const p of placed)for(let j=0;j<p.w.length;j++)for(let i=0;i<w.length;i++){if(p.w[j]!==w[i])continue;const d=p.d?0:1,r=p.d?p.r+j:p.r-i,c=p.d?p.c-i:p.c+j;const f=fits(w,r,c,d);if(f>0)opts.push([r,c,d])}
    if(!opts.length)continue;const o=pick(opts);const tmp=placed.map(p=>[p.r,p.c,p.r+(p.d?p.w.length-1:0),p.c+(p.d?0:p.w.length-1)]);
    const r0=Math.min(o[0],...tmp.map(x=>x[0])),c0=Math.min(o[1],...tmp.map(x=>x[1])),r1=Math.max(o[0]+(o[2]?w.length-1:0),...tmp.map(x=>x[2])),c1=Math.max(o[1]+(o[2]?0:w.length-1),...tmp.map(x=>x[3]));
    if(r1-r0>=11||c1-c0>=11)continue;put(it,w,o[0],o[1],o[2])}
  const rs=placed.flatMap(p=>[p.r,p.r+(p.d?p.w.length-1:0)]),cs=placed.flatMap(p=>[p.c,p.c+(p.d?0:p.w.length-1)]),R0=Math.min(...rs),C0=Math.min(...cs);
  placed.forEach(p=>{p.r-=R0;p.c-=C0});const rows=Math.max(...rs)-R0+1,cols=Math.max(...cs)-C0+1;
  const starts=[...new Set(placed.map(p=>p.r*100+p.c))].sort((a,b)=>a-b);placed.forEach(p=>p.n=starts.indexOf(p.r*100+p.c)+1);
  return {placed,rows,cols}}
const xwOk=x=>/^[a-z]{3,9}$/i.test(x.w);
arcReg('xw','arcade','🧩',['Ô chữ mini','Mini crossword'],['Ô chữ dựng từ chính các từ bạn đang học','A crossword made of the words you are learning'],
['Mỗi ô chữ được dựng từ 5 đến 7 từ bạn đang học, gợi ý là nghĩa của từ. Chạm một ô (chạm lần nữa để đổi ngang hay dọc) rồi gõ chữ. Giải càng nhanh, càng ít gợi ý thì càng nhiều sao. Mỗi ô chữ mới lại có thêm từ.','Each crossword is built from 5 to 7 of the words you are learning, with their meanings as clues. Tap a square (tap again to switch across or down), then type. Solve fast with few hints for more stars. Each new puzzle has more words.'],
Object.assign(wordIntro(b=>L('Kỷ lục','Best')+': '+fmtN(b)+' '+L('điểm','points')+(P.best.xwN?' · '+P.best.xwN+' '+L('ô chữ đã giải','puzzles solved'):'')),{
  start(){this.stop();this.on=true;const pl=pool(P.a2src,xwOk);this.s={sc:0,solved:0,items:pl.items,dk:deck(pl.items),miss:[],seen:[]};this.puzzle();this.every(()=>this.hudDraw(),1000)},
  puzzle(){const s=this.s,want=Math.min(7,5+s.solved);let best=null;
    for(let tries=0;tries<30;tries++){const ws=[];const used=new Set(),um=new Set();for(let k=0;k<24;k++){const it=s.dk.next();const x=it.w.toLowerCase(),m=mean(it).toLowerCase();if(!xwOk(it)||used.has(x)||um.has(m))continue;used.add(x);um.add(m);ws.push(Object.assign({},it,{x}))}
      if(ws.length<3)continue;ws.sort((a,b)=>b.x.length-a.x.length);const g=buildXW([ws[0],...shuffle(ws.slice(1))],want);if(!best||g.placed.length>best.placed.length)best=g;if(g.placed.length>=want)break}
    const g=best;s.g=g;s.fill={};s.hintN=0;s.t0=Date.now();s.done=new Set();s.sel=null;s.dir=0;
    const aw=this.area().clientWidth||340,avail=(aw>700?aw-260:aw)-6;const cs=Math.floor(clamp(Math.min((avail-3*(g.cols-1))/g.cols,46),20,46));s.cs=cs;
    const at={};g.placed.forEach((p,pi)=>{for(let k=0;k<p.w.length;k++){const r=p.r+(p.d?k:0),c=p.c+(p.d?0:k);(at[r+','+c]=at[r+','+c]||[]).push(pi)}});s.at=at;
    let grid='';for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){const k=r+','+c;if(at[k]){const n=g.placed.find(p=>p.r===r&&p.c===c);grid+=`<div class="c" data-rc="${k}">${n?`<i>${n.n}</i>`:''}<span></span></div>`}else grid+='<div></div>'}
    const clue=d=>g.placed.map((p,pi)=>[p,pi]).filter(([p])=>p.d===d).sort((a,b)=>a[0].n-b[0].n).map(([p,pi])=>`<p data-w="${pi}">${p.n}. ${esc(mean(p.it))} <span class="muted">(${p.w.length})</span></p>`).join('');
    const kb=['qwertyuiop','asdfghjkl','zxcvbnm'].map(row=>[...row].map(ch=>`<button type="button" data-k="${ch}">${ch}</button>`).join('')).join('')+`<button type="button" class="wide" data-k="back">⌫</button>`;
    this.area().innerHTML=`<div class="a3-xw"><div><div class="a3-grid" id="xwG" style="--cs:${cs}px;grid-template-columns:repeat(${g.cols},${cs}px)">${grid}</div></div><div><div class="a3-clue" id="xwQ"></div><div class="a2-btns" style="justify-content:flex-start"><button type="button" class="soft" data-hint>💡 ${L('Mở một chữ','Reveal a letter')}</button><button type="button" class="soft" data-say>🔊 ${L('Nghe từ','Hear it')}</button><button type="button" class="soft" data-skip>⏭️ ${L('Ô chữ khác','New puzzle')}</button></div><div class="a3-clues"><h4>➡️ ${L('Hàng ngang','Across')}</h4>${clue(0)||'<p class="muted">–</p>'}<h4>⬇️ ${L('Hàng dọc','Down')}</h4>${clue(1)||'<p class="muted">–</p>'}</div></div></div><div class="a3-keys" id="xwK">${kb}</div><p class="a2-fb" id="xwF"></p>`;
    $('#xwG').addEventListener('pointerdown',e=>{const c=e.target.closest('[data-rc]');if(!c)return;e.preventDefault();this.tap(c.dataset.rc)});
    $('#xwG').parentElement.parentElement.querySelector('.a3-clues').addEventListener('click',e=>{const p=e.target.closest('[data-w]');if(!p)return;const w=g.placed[+p.dataset.w];this.selWord(+p.dataset.w,w.r+','+w.c)});
    this.selWord(0,g.placed[0].r+','+g.placed[0].c);this.hudDraw()},
  hudDraw(){const s=this.s;if(!s.g)return;const sec=Math.round((Date.now()-s.t0)/1000);this.hud(hb('🧩',`${s.done.size}/${s.g.placed.length}`)+hb('⏱',sec+'s')+hb('⭐',fmtN(s.sc))+hb('✅',s.solved))},
  cell(k){return document.querySelector(`#xwG [data-rc="${k}"]`)},
  wordCells(pi){const p=this.s.g.placed[pi],out=[];for(let k=0;k<p.w.length;k++)out.push((p.r+(p.d?k:0))+','+(p.c+(p.d?0:k)));return out},
  tap(k){const s=this.s,ws=s.at[k];if(!ws)return;let pi=ws[0];if(ws.length>1){const other=ws.find(x=>x!==s.word),same=ws.find(x=>s.g.placed[x].d===s.dir);pi=s.sel===k&&other!==undefined?other:(same!==undefined?same:ws[0])}s.word=pi;s.dir=s.g.placed[pi].d;s.sel=k;this.paint()},
  locked(k){const s=this.s;return [...s.done].some(pi=>this.wordCells(pi).includes(k))},
  selWord(pi,k){const s=this.s;s.word=pi;s.dir=s.g.placed[pi].d;const cells=this.wordCells(pi);if(!cells.includes(k))k=cells[0];
    if(!k||s.done.has(pi)){const free=cells.find(x=>!s.fill[x]);if(free)k=free}s.sel=k;this.paint()},
  paint(){const s=this.s,wc=new Set(this.wordCells(s.word));document.querySelectorAll('#xwG [data-rc]').forEach(c=>{const k=c.dataset.rc;c.classList.toggle('word',wc.has(k));c.classList.toggle('cur',k===s.sel);c.querySelector('span').textContent=s.fill[k]||''});
    document.querySelectorAll('.a3-clues [data-w]').forEach(p=>{p.classList.toggle('on',+p.dataset.w===s.word);p.classList.toggle('ok',s.done.has(+p.dataset.w))});
    const p=s.g.placed[s.word],q=$('#xwQ');if(q)q.innerHTML=`${p.n} ${p.d?'⬇️':'➡️'} ${esc(mean(p.it))} <span class="muted">(${p.w.length} ${L('chữ','letters')})</span>`},
  type(ch){const s=this.s;if(!s.sel||s.done.size===s.g.placed.length)return;const cells=this.wordCells(s.word);let i=cells.indexOf(s.sel);if(i>=0&&this.locked(cells[i])&&s.fill[cells[i]]===ch){s.sel=cells[i+1]||cells[i];this.paint();return}while(i>=0&&i<cells.length&&this.locked(cells[i]))i++;if(i<0||i>=cells.length)return;const k=cells[i];s.fill[k]=ch;s.sel=cells[i+1]||k;this.check();this.paint()},
  back(){const s=this.s;const cells=this.wordCells(s.word),i=cells.indexOf(s.sel);const lock=k=>this.locked(k);
    if(s.fill[s.sel]&&!lock(s.sel)){delete s.fill[s.sel]}else if(i>0){s.sel=cells[i-1];if(!lock(s.sel))delete s.fill[s.sel]}this.paint()},
  check(){const s=this.s;s.g.placed.forEach((p,pi)=>{if(s.done.has(pi))return;const cells=this.wordCells(pi);if(cells.every((k,j)=>s.fill[k]===p.w[j])){s.done.add(pi);cells.forEach(k=>{const c=this.cell(k);if(c)c.classList.add('ok')});celebrate(this.cell(cells[cells.length-1]));sayW(p.it.w);s.seen.push(p.it);flash($('#xwF'),`✓ <b>${esc(p.it.w)}</b> = ${esc(mean(p.it))}`,'ok');
        const nxt=s.g.placed.findIndex((q,qi)=>!s.done.has(qi));if(nxt>=0)this.later(()=>{if(this.on&&s.word===pi)this.selWord(nxt,s.g.placed[nxt].r+','+s.g.placed[nxt].c)},350)}});
    if(s.done.size===s.g.placed.length)this.solve();this.hudDraw()},
  hint(){const s=this.s;if(s.done.has(s.word)){const nx=s.g.placed.findIndex((q,qi)=>!s.done.has(qi));if(nx<0)return;this.selWord(nx,s.g.placed[nx].r+','+s.g.placed[nx].c)}const p=s.g.placed[s.word],cells=this.wordCells(s.word);const j=cells.findIndex((k,jj)=>s.fill[k]!==p.w[jj]);if(j<0)return;s.fill[cells[j]]=p.w[j];s.hintN++;const c=this.cell(cells[j]);if(c)c.classList.add('hint');if(!s.miss.includes(p.it))s.miss.push(p.it);s.sel=cells[j];this.check();this.paint()},
  solve(){const s=this.s,sec=(Date.now()-s.t0)/1000,nw=s.g.placed.length,par=nw*14,stars=sec<=par&&s.hintN===0?3:sec<=par*1.8&&s.hintN<=2?2:1,pts=nw*50*stars;s.sc+=pts;s.solved++;
    SFX.win();confetti(60);P.best.xwN=(P.best.xwN||0)+1;psave();record('xw',s.sc);
    flash($('#xwF'),`🎉 ${L('Giải xong ô chữ!','Puzzle solved!')} ${'⭐'.repeat(stars)} · ${Math.round(sec)}s · +${fmtN(pts)} <button type="button" data-nextxw style="margin-left:8px;min-height:40px">${L('Ô chữ tiếp theo','Next puzzle')} ➡️</button> <button type="button" class="soft" data-stopxw style="min-height:40px">${L('Kết thúc','Finish')}</button>`,'ok')},
  click(t){const s=this.s;if(t.dataset.k){if(t.dataset.k==='back')this.back();else this.type(t.dataset.k);return}if(t.dataset.hint!==undefined)return this.hint();if(t.dataset.say!==undefined)return sayW(s.g.placed[s.word].it.w);
    if(t.dataset.skip!==undefined){s.g.placed.forEach((p,pi)=>{if(!s.done.has(pi)&&!s.miss.includes(p.it))s.miss.push(p.it)});return this.puzzle()}if(t.dataset.nextxw!==undefined)return this.puzzle();if(t.dataset.stopxw!==undefined)return this.end()},
  key(e){if(/^[a-z]$/i.test(e.key)){this.type(e.key.toLowerCase());return true}if(e.key==='Backspace'){this.back();return true}
    if(e.key==='Enter'){const b=document.querySelector('#xwF [data-nextxw]');if(b){this.puzzle();return true}}
    if(/^Arrow/.test(e.key)){const s=this.s,ps=s.g.placed;const order=ps.map((p,i)=>i).sort((a,b)=>ps[a].n-ps[b].n||ps[a].d-ps[b].d);const i=order.indexOf(s.word);const j=(i+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:order.length-1))%order.length;this.selWord(order[j],ps[order[j]].r+','+ps[order[j]].c);return true}},
  end(){const s=this.s;this.stop();const rec=record('xw',s.sc);if(s.sc>0)SFX.win();
    this.finish(endHtml(rec&&s.sc>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Nghỉ tay một chút 🧩','Time for a break 🧩'),`${L('Ô chữ đã giải','Puzzles solved')}: <b>${s.solved}</b> · ${L('điểm','score')}: <b>${fmtN(s.sc)}</b> · ${L('kỷ lục','best')}: <b>${fmtN(P.best.xw||0)}</b>`,missChips(s.miss)),clamp(5+s.solved*4,6,25))}}));

/* ================= 3. HOOPS ================= */
function hoopQ(){if(Math.random()<.6&&PV&&PV.length){const p=pick(PV),re=new RegExp('\\b'+p[1]+'\\b');const opts=shuffle([p[1],...shuffle(p[2]).slice(0,2)]);
    return {kind:'pv',html:`<span class="arc-k">🏀 ${L('Ném vào rổ có tiểu từ đúng','Shoot for the right particle')}</span><b>${esc(p[0]).replace('___','<u style="color:var(--rose)">___</u>')}</b>${B.tr(p[5]||'')}`,opts,ans:opts.indexOf(p[1]),fb:`${p[3]} = ${p[4]}`}}
  const k=Math.floor(Math.random()*IDI.length),i=IDI[k],m=i[3].slice(0,3).map(x=>L(x[1],x[0])),opts=shuffle(m.map((t,j)=>[t,j]));
  return {kind:'idi',html:`<span class="arc-k">🏀 ${L('Ném vào rổ có nghĩa đúng của thành ngữ','Shoot for the meaning of the idiom')}</span><b>“${esc(i[0])}”</b><span class="muted" style="font-size:15px">${esc(i[1])}</span>`,opts:opts.map(x=>x[0]),ans:opts.findIndex(x=>x[1]===0),fb:`${i[0]} = ${L(i[3][0][1],i[3][0][0])}`}}
function wrap(c,t,maxW){const ws=String(t).split(' '),lines=[];let cur='';ws.forEach(w=>{const tt=cur?cur+' '+w:w;if(c.measureText(tt).width>maxW&&cur){lines.push(cur);cur=w}else cur=tt});if(cur)lines.push(cur);return lines}
arcReg('hoop','arcade','🏀',['Ném bóng rổ','Hoops'],['Vuốt bóng vào rổ có đáp án đúng','Flick the ball into the hoop with the right answer'],
['Ba cái rổ mang ba đáp án cho một cụm động từ hoặc một thành ngữ. Vuốt quả bóng về phía rổ đúng (hoặc chạm thẳng vào rổ) để ném. Ném trúng liên tiếp 3 lần, bóng bốc lửa 🔥 và được nhân đôi điểm. Ném nhầm rổ hoặc hết giờ là mất một quả bóng, bạn có 3 quả. Từ cấp 2, rổ bắt đầu di chuyển.','Three hoops carry three answers for a phrasal verb or an idiom. Flick the ball towards the right hoop (or tap the hoop) to shoot. Three baskets in a row and the ball catches fire 🔥 for double points. A wrong hoop or running out of time costs a ball, and you have 3. From level 2 the hoops start to move.'],
canvasBase(Object.assign(wordIntro(b=>L('Kỷ lục','Best')+': '+fmtN(b)+' '+L('điểm','points')),{useSrc:false,
  start(){this.stop();this.on=true;this.mount(L('Điện thoại: vuốt bóng về phía rổ, hoặc chạm vào rổ. Máy tính: kéo chuột, bấm vào rổ, hoặc phím 1, 2, 3.','Phone: flick the ball towards a hoop, or tap a hoop. Computer: drag with the mouse, click a hoop, or press 1, 2, 3.'));
    this.s={balls:3,sc:0,n:0,lvl:1,streak:0,phase:'aim',pt:0,miss:[],drag:null,crowd:0};this.newQ();this.run()},
  onResize(){},
  hudDraw(){const s=this.s;this.hud(hb('🏀',s.balls)+hb(L('Cấp','Lv'),s.lvl)+hb('⭐',fmtN(s.sc))+(s.streak>=3?hb('🔥',s.streak):''))},
  newQ(){const s=this.s;s.q=hoopQ();s.T=s.max=clamp(12-s.lvl*.7,6,12);s.phase='aim';s.pt=0;s.pick=-1;s.bx=this.W/2;s.by=this.H-46;s.ox=rand(0,6);this.top(s.q.html);this.hudDraw()},
  hoopPos(k){const s=this.s,W=this.W,base=W*(k+.5)/3,amp=s.lvl>=2?Math.min(W/12,12+s.lvl*5):0;return {x:base+Math.sin(this.time*(.8+s.lvl*.15)+k*2.1+s.ox)*amp,y:this.H*.3}},
  shoot(k){const s=this.s;if(s.phase!=='aim'||k<0||k>2)return;s.pick=k;s.phase='fly';s.pt=0;s.sx=s.bx;s.sy=s.by;SFX.flap()},
  pdown(p){const s=this.s;if(s.phase!=='aim')return;for(let k=0;k<3;k++){const h=this.hoopPos(k);if(Math.abs(p.x-h.x)<this.W/6-6&&p.y<this.H*.55){return this.shoot(k)}}s.drag={x:p.x,y:p.y}},
  pmove(p,d){const s=this.s;if(s.drag&&d){s.drag.cx=p.x;s.drag.cy=p.y}},
  pup(){const s=this.s,dr=s.drag;s.drag=null;if(!dr||dr.cx===undefined||s.phase!=='aim')return;const dx=dr.cx-dr.x,dy=dr.cy-dr.y;if(dy>-25)return;
    const ang=Math.atan2(dx,-dy);let best=0,bd=1e9;for(let k=0;k<3;k++){const h=this.hoopPos(k),a=Math.atan2(h.x-s.bx,s.by-h.y),d=Math.abs(a-ang);if(d<bd){bd=d;best=k}}this.shoot(best)},
  key(e){const n=+e.key;if(n>=1&&n<=3){this.shoot(n-1);return true}},
  update(dt){const s=this.s;s.crowd=Math.max(0,s.crowd-dt);
    if(s.phase==='aim'){s.T-=dt;if(s.T<=0){s.pick=-1;this.miss(L('Hết giờ!','Shot clock!'))}}
    else if(s.phase==='fly'){s.pt+=dt;const h=this.hoopPos(s.pick),k=clamp(s.pt/.62,0,1);s.bx=s.sx+(h.x-s.sx)*k;s.by=s.sy+(h.y-10-s.sy)*k-Math.sin(k*Math.PI)*this.H*.28;if(k>=1)this.land()}
    else if(s.phase==='in'){s.pt+=dt;const h=this.hoopPos(s.pick);s.bx=h.x;s.by=h.y-10+s.pt*120;if(s.pt>1.1)this.next()}
    else if(s.phase==='out'){s.pt+=dt;s.bx+=s.vx*dt;s.by+=s.vy*dt;s.vy+=900*dt;if(s.pt>1.6)this.next()}},
  land(){const s=this.s,q=s.q,h=this.hoopPos(s.pick);if(s.pick===q.ans){s.phase='in';s.pt=0;s.streak++;s.n++;const fire=s.streak>=3,pts=(100+(s.lvl-1)*25)*(fire?2:1)+Math.round(s.T*8);s.sc+=pts;s.crowd=1.2;
      this.burst(h.x,h.y,fire?['#ff8a00','#ffd36b','#e52e71']:['#ffd36b','#fff','#ff7c9e'],30,260,200);this.float(h.x,h.y-40,(fire?'🔥 ':'')+'+'+pts,'#ffd36b',24);SFX.coin();if(fire)SFX.crit();H.ok(null,this.scr(h.x,h.y));
      this.top(q.html+`<div class="a2-fb ok" style="width:100%;margin:2px 0 0">✓ ${esc(q.fb)}</div>`);if(s.n%5===0){s.lvl++;SFX.power();this.float(this.W/2,this.H*.55,L('Lên cấp ','Level ')+s.lvl+'!','#fff',30)}this.hudDraw()}
    else{s.vx=(Math.random()<.5?-1:1)*rand(120,220);s.vy=-260;this.miss(L('Trượt rồi!','Clank!'));SFX.hit()}},
  miss(msg){const s=this.s,q=s.q;s.phase='out';s.pt=0;if(s.vx===undefined||s.pick<0){s.vx=0;s.vy=0}s.balls--;s.streak=0;s.miss.push(q);H.bad();this.shk=.2;
    this.top(q.html+`<div class="a2-fb bad" style="width:100%;margin:2px 0 0">✗ ${esc(msg)} ${L('Đáp án','Answer')}: <b>${esc(q.opts[q.ans])}</b> · ${esc(q.fb)}</div>`);this.hudDraw()},
  next(){const s=this.s;s.vx=undefined;if(s.balls<=0)return this.over();this.newQ()},
  over(){const s=this.s;this.endGame('hoop',s.sc,endHtml(s.sc>=(P.best.hoop||0)&&s.sc>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Hết bóng rồi 🏀','Out of balls 🏀'),`${L('Ném trúng','Baskets')}: <b>${s.n}</b> · ${L('điểm','score')}: <b>${fmtN(s.sc)}</b> · ${L('cấp','level')}: <b>${s.lvl}</b> · ${L('kỷ lục','best')}: <b>${fmtN(Math.max(P.best.hoop||0,s.sc))}</b>`,
      s.miss.length?`<p class="muted" style="margin:10px 0 4px">${L('Cần ôn thêm','To review')}:</p><div class="chips">${s.miss.slice(-8).map(q=>`<span>${esc(q.fb)}</span>`).join('')}</div>`:''),clamp(5+s.n,6,25));if(s.n>(P.best.hoopN||0)){P.best.hoopN=s.n;psave()}},
  render(c){const s=this.s,W=this.W,H0=this.H;
    const g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#2b1f4d');g.addColorStop(.62,'#4a3480');g.addColorStop(.62,'#d99a5b');g.addColorStop(1,'#b97a3f');c.fillStyle=g;c.fillRect(0,0,W,H0);
    c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=2;for(let i=1;i<8;i++){c.beginPath();c.moveTo(0,H0*.62+i*14);c.lineTo(W,H0*.62+i*14);c.stroke()}
    for(let i=0;i<14;i++){emoji(c,['🙂','😀','😄','🤩'][i%4],W*(i+.5)/14,H0*.56+(s.crowd>0?-Math.abs(Math.sin(this.time*14+i))*8:0),16)}
    /* shot clock */
    if(s.phase==='aim'){const p=clamp(s.T/s.max,0,1);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(10,8,W-20,6);c.fillStyle=p<.3?'#e0475f':'#6fd3a8';c.fillRect(10,8,(W-20)*p,6)}
    for(let k=0;k<3;k++){const h=this.hoopPos(k),bw=Math.min(W/3-12,170),show=s.phase==='in'||s.phase==='out';
      c.fillStyle='#fff';c.strokeStyle=show&&k===s.q.ans?'#2fae86':show&&k===s.pick?'#e0475f':'#ff7c9e';c.lineWidth=4;c.beginPath();c.roundRect?c.roundRect(h.x-bw/2,h.y-92,bw,62,10):c.rect(h.x-bw/2,h.y-92,bw,62);c.fill();c.stroke();
      const fs=s.q.kind==='pv'?20:clamp(Math.floor(bw/10),11,14);c.font=`700 ${fs}px ${FONT}`;c.fillStyle='#3a1430';c.textAlign='center';c.textBaseline='middle';const ls=wrap(c,s.q.opts[k],bw-12).slice(0,3);ls.forEach((l,i)=>c.fillText(l,h.x,h.y-61+(i-(ls.length-1)/2)*(fs+2)));
      c.font=`800 12px ${FONT}`;c.fillStyle='#ff7c9e';c.fillText(String(k+1),h.x-bw/2+10,h.y-84);
      c.strokeStyle='#ff6b2c';c.lineWidth=5;c.beginPath();c.ellipse(h.x,h.y-8,26,7,0,0,Math.PI*2);c.stroke();
      c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.5;for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(h.x+j*11,h.y-6);c.lineTo(h.x+j*6,h.y+22);c.stroke()}}
    if(s.drag&&s.drag.cx!==undefined){c.strokeStyle='rgba(255,255,255,.5)';c.setLineDash&&c.setLineDash([6,6]);c.lineWidth=3;c.beginPath();c.moveTo(s.bx,s.by);c.lineTo(s.bx+(s.drag.cx-s.drag.x)*1.6,s.by+(s.drag.cy-s.drag.y)*1.6);c.stroke();c.setLineDash&&c.setLineDash([])}
    const fire=s.streak>=3;if(fire&&!RM){emoji(c,'🔥',s.bx,s.by+14,30)}emoji(c,'🏀',s.bx,s.by,36)}
})));

/* tags, badges, shared refresh */
NEW.forEach(id=>{IDS.push(id);newTag(id)});
ACH.push(
 ['belt','🏭','Thợ phân loại','Sorting pro','Đạt 1.200 điểm trong Băng chuyền phân loại','Score 1,200 on the Sorting belt',()=>(P.best.belt||0)>=1200],
 ['xw','🧩','Bậc thầy ô chữ','Crossword master','Giải 10 ô chữ mini','Solve 10 mini crosswords',()=>(P.best.xwN||0)>=10],
 ['hoop','🏀','Tay ném cừ khôi','Sharpshooter','Ném trúng 15 rổ trong một ván','Make 15 baskets in one game',()=>(P.best.hoopN||0)>=15]);
};
