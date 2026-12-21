/* Bloom English: 20 extra game types. Uses window.BLOOM exposed by index.html. */
(function(){
const B=window.BLOOM;if(!B||!B.G)return;
const {G,gameBase,VOC,L,shuffle,pick,rnd,celebrate,shake,esc,tr,spk,speak,makeQ,qHTML,pack,hearts,nextBtn,endBox,fmt,POS,IDI,COL,PV,SYN,GRAM}=B;
const $=s=>document.querySelector(s);
const lc=s=>String(s).toLowerCase();
const alpha=w=>/^[a-z]+$/i.test(w);
const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const N=VOC.length,P={};
const pool=(k,f)=>P[k]||(P[k]=VOC.map((_,i)=>i).filter(i=>f(VOC[i])));
const ALL=pool('all',()=>true);
function sample(arr,n,ex){const out=[],seen=new Set(ex||[]);let g=0;while(out.length<n&&g++<n*80){const x=arr[Math.floor(Math.random()*arr.length)];if(!seen.has(x)){seen.add(x);out.push(x)}}return out}
const mean=v=>L(v.vi,v.en);
const posL=v=>L(...(POS[v.pos]||POS.noun));
const say=w=>speak([{t:w,v:'airy'}],.9);
function setQ(g,q,box){g.q=q;g.lock=false;g.qAt=Date.now();const el=typeof box==='string'?$(box):box;if(el)el.innerHTML=qHTML(q)}
function vocabQ(i){const v=VOC[i],d=sample(ALL,3,[i]);
  if(Math.random()<.5)return pack(`What does “${esc(v.w)}” mean?`,`“${esc(v.w)}” nghĩa là gì?`,[i,...d].map(k=>esc(mean(VOC[k]))));
  return pack(`Which word means “${esc(v.en)}”?`,`Từ nào có nghĩa “${esc(v.vi)}”?`,[i,...d].map(k=>esc(VOC[k].w)))}
function phraseQ(){const r=Math.random();
  if(r<.34){const k=rnd(0,IDI.length-1),i=IDI[k],o=IDI[(k+rnd(1,IDI.length-1))%IDI.length];return pack(`What does “${i[0]}” mean?`,`“${i[0]}” nghĩa là gì?`,[i[3][0][0],i[3][1][0],i[3][2][0],o[3][0][0]])}
  if(r<.67){const q=pick(PV);return pack(esc(q[0]).replace('___','<b>_____</b>'),q[5],[q[1],...q[2]])}
  const c=pick(COL),others=shuffle(COL.filter(x=>x!==c&&!(c[1]==='a conclusion'&&x[0]==='reach'))).slice(0,3).map(x=>x[0]);
  return pack(`Which verb completes “___ ${c[1]}”?`,`Động từ nào đi với “${c[1]}” (${c[2]})?`,[c[0],...others])}
function gramQ(){const q=pick(GRAM);return pack(esc(q[0]).replace('___','<b>_____</b>'),q[4],q[1])}
const wordCard=v=>`<span class="wrow" style="gap:10px"><span class="illu sm" aria-hidden="true">${v.pic}</span><span><b style="font-size:22px">${esc(v.w)}</b> ${spk(v.w,1)} <span class="muted">${esc(v.ipa)} · ${posL(v)}</span><span style="display:block">${esc(mean(v))}</span></span></span>`;
const badge=(a,b)=>`<span class="badge">${a} ${b}</span>`;

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
.g2{color:#3a1430}.g2 .tr,.g2 .muted{color:#7a4a68}.g2 .badge{background:#fff}
.g2-slot{display:inline-grid;place-items:center;width:36px;height:46px;border-bottom:3px solid #d93a66;font:800 26px "Baloo 2",sans-serif;margin:0 3px}
.g2-slot.miss{color:#c4314f}
.g2-keys{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:12px}
.g2-keys button{min-height:42px;height:42px;width:38px;padding:0;border-radius:11px;background:#fff;color:#3a1430;border:2px solid #e8c9d6;font-weight:800;font-size:17px}
.g2-keys button.wide{width:auto;padding:0 12px}
.g2-keys button.hit{background:#3fb58a;border-color:#3fb58a;color:#fff}.g2-keys button.near{background:#e9b23c;border-color:#e9b23c;color:#fff}.g2-keys button.no{background:#b9aab3;border-color:#b9aab3;color:#fff}
.g2-keys button:disabled{opacity:.55}
.g2-petals{font-size:34px;letter-spacing:2px;text-align:center}.g2-petals span.gone{opacity:.12;filter:grayscale(1)}
.stage.hang{background:linear-gradient(180deg,#fff0f5,#e9f7e6);min-height:0}
.stage.wdl{background:linear-gradient(180deg,#f6f0ff,#fff4f8);min-height:0}
.g2-wgrid{display:grid;grid-template-columns:repeat(5,52px);gap:6px;justify-content:center;margin:6px 0}
.g2-wgrid span{height:52px;border:2px solid #e3c9d6;border-radius:10px;display:grid;place-items:center;font:800 26px "Baloo 2",sans-serif;text-transform:uppercase;background:#fff;color:#3a1430}
.g2-wgrid .g{background:#3fb58a;border-color:#3fb58a;color:#fff}.g2-wgrid .y{background:#e9b23c;border-color:#e9b23c;color:#fff}.g2-wgrid .n{background:#b9aab3;border-color:#b9aab3;color:#fff}
.stage.rain{height:360px;padding:0;background:linear-gradient(180deg,#dcefff,#f8e9ff 70%,#ffe3ec)}
.g2-drop{position:absolute;transform:translateX(-50%);background:#fff;border-radius:14px;padding:4px 10px;font-weight:800;font-size:17px;box-shadow:0 3px 0 #c9b6e8;text-align:center;white-space:nowrap}
.g2-drop small{display:block;font-weight:600;color:#7a4a68;font-size:12px;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.g2-ground{position:absolute;left:0;right:0;bottom:0;height:22px;background:#9fd49a}
.stage.tf,.stage.sort{background:linear-gradient(150deg,#fff1e4,#ffe0ea);min-height:0;text-align:center}
.g2-big{font:800 clamp(32px,6vw,48px)/1.1 "Baloo 2",sans-serif;color:#d93a66}
.g2-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.g2-two button{min-height:64px;font-size:20px}
.g2-flash{min-height:26px;font-weight:700;margin-top:8px}
.stage.pair{background:linear-gradient(160deg,#eafbf3,#f3ecff);min-height:0}
.g2-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:10px}
.g2-cols button{height:auto;min-height:50px;text-align:left;background:#fff;color:#3a1430;border:2px solid #d9cdea;border-radius:16px;font-weight:700;padding:8px 12px}
.g2-cols button.sel{border-color:#7b5cd6;background:#ece2ff}.g2-cols button.ok{background:#d2f3df;border-color:#2f8a5b;opacity:.6}
.stage.odd,.stage.hear,.stage.clz,.stage.spl,.stage.rdl{background:linear-gradient(150deg,#f3ecff,#fff0f5);min-height:0}
.g2-fb{min-height:24px;margin:10px 0 0}
.stage.snk{background:linear-gradient(180deg,#eafbe7,#d3f0cf);min-height:0}
.g2-grid{display:grid;grid-template-columns:repeat(12,1fr);gap:2px;max-width:400px;margin:10px auto;background:#b7e2b1;padding:6px;border-radius:14px}
.g2-grid span{aspect-ratio:1;border-radius:5px;background:#e6f4e2;display:grid;place-items:center;font:800 clamp(11px,2.4vw,17px) "Baloo 2",sans-serif;color:#3a1430}
.g2-grid .b{background:#6cc08c}.g2-grid .hd{background:#2f8a5b}.g2-grid .lt{background:#fff;box-shadow:0 2px 0 #8bbf8f}
.g2-pad{display:grid;grid-template-columns:repeat(3,58px);gap:6px;justify-content:center}.g2-pad button{min-height:48px;padding:0;font-size:22px}
.stage.srch{background:linear-gradient(160deg,#fff8d6,#ffeec2);min-height:0}
.g2-ws{display:grid;grid-template-columns:repeat(9,1fr);gap:4px;max-width:430px;margin:0 auto}
.g2-ws button{aspect-ratio:1;height:auto;min-height:0;padding:0;border-radius:9px;background:#fff;color:#3a1430;font:800 clamp(14px,3vw,20px) "Baloo 2",sans-serif;text-transform:uppercase;box-shadow:0 2px 0 #e9c46a}
.g2-ws button.sel{background:#7b5cd6;color:#fff}.g2-ws button.fd{background:#3fb58a;color:#fff}
.g2-wl{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.g2-wl span{background:#fff;border-radius:12px;padding:4px 10px;font-weight:700}.g2-wl span.fd{text-decoration:line-through;opacity:.5}
.stage.twr{background:linear-gradient(180deg,#dff2ff,#fdf3e6);min-height:330px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.g2-tower{display:flex;flex-direction:column-reverse;align-items:center;gap:3px}
.g2-tower i{display:block;height:20px;border-radius:6px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.12)}
.g2-baseline{width:80%;height:12px;background:#9a6a44;border-radius:6px;margin-top:3px}
.stage.bngo{background:linear-gradient(150deg,#ffeef4,#eef3ff);min-height:0}
.g2-bingo{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.g2-bingo button{height:auto;min-height:62px;padding:6px 4px;border-radius:14px;background:#fff;color:#3a1430;font-weight:700;font-size:15px;box-shadow:0 3px 0 #e2c4d3;overflow-wrap:anywhere}
.g2-bingo button.mk{background:#3fb58a;color:#fff;box-shadow:none}
.g2-mini{display:inline-grid;grid-template-columns:repeat(4,14px);gap:3px;vertical-align:middle}.g2-mini span{width:14px;height:14px;border-radius:4px;background:#e8dbe2}.g2-mini span.mk{background:#d93a66}
.g2-call{background:#fff;border-radius:18px;padding:12px 16px;margin-bottom:12px;font-weight:700;font-size:19px}
.g2-baskets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:14px}
.g2-baskets button{min-height:58px;font-size:17px}
@media(max-width:520px){.g2-baskets{grid-template-columns:repeat(2,minmax(0,1fr))}}
.stage.brd{background:linear-gradient(160deg,#2f2a6b,#6a4fc9);color:#fff;min-height:0}
.stage.brd .tr,.stage.brd .muted{color:#e6dcff}
.g2-board{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.g2-board b{font-size:13px;text-align:center;line-height:1.2;align-self:end;padding-bottom:4px}
.g2-board button{min-height:54px;height:auto;padding:0;border-radius:12px;background:#ffd36b;color:#3a1430;font:800 20px "Baloo 2",sans-serif}
.g2-board button:disabled{background:#ffffff26;color:#ffffff60}
.stage.whl{background:linear-gradient(180deg,#fff4cc,#ffe0ea);min-height:0;text-align:center}
.g2-wheelwrap{position:relative;width:260px;height:260px;margin:18px auto 8px}
.g2-pointer{position:absolute;left:50%;top:-16px;transform:translateX(-50%);font-size:30px;z-index:2}
.g2-wheel{width:260px;height:260px;border-radius:50%;position:relative;border:6px solid #fff;box-shadow:0 6px 0 #e3b4c4;transition:transform 2.6s cubic-bezier(.15,.85,.2,1)}
.g2-wheel span{position:absolute;left:50%;top:50%;width:0;height:0;font:800 20px "Baloo 2",sans-serif;color:#fff}
.g2-wheel span b{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.3)}
.stage.chn{background:linear-gradient(160deg,#e9f7ff,#fff3e6);min-height:0}
.g2-chain{display:flex;flex-direction:column;gap:8px;max-height:280px;overflow:auto;padding:4px}
.g2-bub{max-width:88%;padding:8px 12px;border-radius:16px;background:#fff}.g2-bub.me{align-self:flex-end;background:#e3d9ff}.g2-bub b{font-size:18px}.g2-bub small{display:block;color:#7a4a68}
.g2-need{font:800 44px "Baloo 2",sans-serif;color:#d93a66;line-height:1;text-transform:uppercase}
.stage.tug{background:linear-gradient(180deg,#e3f3ff,#d6f0d2);min-height:0}
.g2-rope{position:relative;height:70px;margin:24px 8px}
.g2-rope:before{content:"";position:absolute;left:0;right:0;top:50%;height:8px;background:repeating-linear-gradient(90deg,#c69a62 0 10px,#a97c47 10px 20px);border-radius:6px;transform:translateY(-50%)}
.g2-rope .mark{position:absolute;top:50%;transform:translate(-50%,-50%);font-size:30px;transition:left .4s}
.g2-rope .line{position:absolute;top:0;bottom:0;width:4px;background:#d93a66;border-radius:2px}
.g2-teams{display:flex;justify-content:space-between;font-size:36px}
.stage.mil{background:linear-gradient(160deg,#1f1b4d,#3a2f8a);color:#fff;min-height:0}
.stage.mil .tr,.stage.mil .muted{color:#d8d0ff}
.g2-lad{display:grid;gap:2px;margin-top:10px;font-size:14px}
.g2-lad div{display:flex;justify-content:space-between;padding:2px 10px;border-radius:8px}
.g2-lad .cur{background:#ffd36b;color:#3a1430;font-weight:800}.g2-lad .safe{color:#ffd36b;font-weight:800}.g2-lad .cur.safe{color:#3a1430}
.g2-ll{display:flex;gap:6px;flex-wrap:wrap}.g2-ll button{min-height:40px;font-size:15px;padding:0 12px;background:#ffffff22;color:#fff;border:2px solid #ffffff55}
.g2-aud{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;align-items:end;height:90px;margin-top:10px}
.g2-aud div{background:#ffd36b;border-radius:6px 6px 0 0;text-align:center;font-size:12px;color:#3a1430;font-weight:800}
`;document.head.appendChild(css);

/* ---------- registration ---------- */
function reg(id,cat,icon,name,sub,desc,obj){
  const cur=(document.querySelector('#gcat button[aria-pressed="true"]')||{dataset:{}}).dataset.c||'all',en=B.lang()==='en';
  const b=document.createElement('button');b.dataset.g=id;b.dataset.cat=cat;b.setAttribute('aria-pressed','false');if(cur!=='all'&&cur!==cat)b.hidden=true;
  const nv=`${name[0]} <em class="newb">Mới</em>`,ne=`${name[1]} <em class='newb'>New</em>`;
  b.innerHTML=`<i aria-hidden="true">${icon}</i><b data-vi="${attr(nv)}" data-en="${attr(ne)}">${en?ne:nv}</b><span data-vi="${attr(sub[0])}" data-en="${attr(sub[1])}">${en?sub[1]:sub[0]}</span>`;
  $('#gpick').appendChild(b);
  const c=document.createElement('div');c.className='card gcard';c.id='g-'+id;c.dataset.game=id;c.hidden=true;
  c.innerHTML=`<div class="row ghead"><h3 style="margin:0" data-vi="${attr(name[0])}" data-en="${attr(name[1])}">${en?name[1]:name[0]}</h3><div class="row" id="${id}Hud" style="gap:6px"></div></div><div id="${id}A"></div>`;
  $('#v-games').appendChild(c);
  G[id]=gameBase(id,Object.assign({icon,desc},obj));G[id].intro();
}
const activeKey=()=>{for(const k in G){const g=G[k];if(g.on&&g.key){const c=document.getElementById('g-'+k);if(c&&!c.hidden)return g}}return null};
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=(document.activeElement||{}).tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(t))return;const g=activeKey();if(g&&g.key(e))e.preventDefault()});
const KEYS='qwertyuiopasdfghjklzxcvbnm';
function keyboard(state,extra){return `<div class="g2-keys">${[...KEYS].map(c=>`<button data-k="${c}" class="${state[c]||''}" ${state[c]&&state[c]!=='near'&&extra!=='wordle'?'disabled':''}>${c}</button>`).join('')}${extra==='wordle'?`<button class="wide" data-k="back">⌫</button><button class="wide" data-k="enter">Enter</button>`:''}</div>`}
const xpOf=n=>Math.max(6,Math.min(25,n));

/* generic question series with a Next button */
function series(cfg){return{
  start(){this.stop();this.on=true;this.s={i:0,sc:0,qs:cfg.build()};this.area().innerHTML=`<div class="stage ${this.id} g2" id="${this.id}S"></div><div id="${this.id}Q" style="margin-top:12px"></div><div id="${this.id}F" class="g2-fb"></div>`;this.ask()},
  hudDraw(){const s=this.s;this.hud(badge(L('Câu','Q'),`${Math.min(s.i+1,s.qs.length)}/${s.qs.length}`)+badge('⭐',s.sc))},
  stageDraw(){const s=this.s,el=$('#'+this.id+'S');if(el)el.innerHTML=cfg.stage(s.qs[s.i],s,this)},
  ask(){const it=this.s.qs[this.s.i];this.hudDraw();this.stageDraw();setQ(this,cfg.q(it),'#'+this.id+'Q');$('#'+this.id+'F').innerHTML='';if(cfg.onAsk)cfg.onAsk(it,this)},
  draw(){this.hudDraw();this.stageDraw()},
  answer(ok){const s=this.s,it=s.qs[s.i];if(ok)s.sc++;this.hudDraw();$('#'+this.id+'F').innerHTML=`<p style="margin:0 0 8px">${ok?`<b style="color:var(--ok)">${L('Chính xác!','Correct!')}</b>`:`<b style="color:var(--bad)">${L('Chưa đúng.','Not quite.')}</b>`} ${cfg.fb(it,ok)}</p>${nextBtn(s.i+1>=s.qs.length)}`},
  click(t){if(t.dataset.next!==undefined){this.s.i++;if(this.s.i>=this.s.qs.length)return this.end();return this.ask()}if(cfg.click)cfg.click(t,this)},
  end(){const s=this.s;this.finish(endBox(cfg.title(s),`${L('Bạn trả lời đúng','You got')} <b>${s.sc}/${s.qs.length}</b> ${L('câu.','right.')}`),xpOf(5+s.sc*2))}}}

/* 1. Hangman */
reg('hang','vocab','🌷',['Cứu bông hoa','Save the flower'],['Đoán chữ trước khi hoa rụng cánh','Guess letters before the petals fall'],
['Đoán từ tiếng Anh từng chữ cái một, dựa vào nghĩa và hình gợi ý. Mỗi lần đoán sai, bông hoa rụng một cánh; rụng hết 6 cánh là mất từ đó. Mỗi ván có 6 từ, gõ bàn phím hoặc chạm chữ cái.','Guess the English word letter by letter from its meaning and picture. Each wrong guess costs the flower a petal; lose all 6 and the word is gone. 6 words per round; type or tap the letters.'],{
  start(){this.stop();this.on=true;this.s={items:sample(pool('h',v=>alpha(v.w)&&v.w.length>=5&&v.w.length<=10),6),i:0,ok:0,pts:0};this.setup();this.draw()},
  setup(){Object.assign(this.s,{g:new Set(),miss:0,done:false,win:false})},
  draw(){const s=this.s,v=VOC[s.items[s.i]],w=lc(v.w),left=6-s.miss,st={};s.g.forEach(c=>st[c]=w.includes(c)?'hit':'no');
    this.hud(badge(L('Từ','Word'),`${s.i+1}/${s.items.length}`)+badge('🌼',s.ok));
    this.area().innerHTML=`<div class="stage hang g2"><div class="g2-petals">${[0,1,2,3,4,5].map(k=>`<span class="${k<left?'':'gone'}">🌸</span>`).join('')}<div style="font-size:52px;line-height:1">${s.done&&!s.win?'🥀':'🌷'}</div></div>
    <div class="row" style="gap:12px;justify-content:center;margin:10px 0"><span class="illu sm" aria-hidden="true">${v.pic}</span><span><b>${esc(mean(v))}</b><span class="muted" style="display:block">${posL(v)} · ${w.length} ${L('chữ cái','letters')}</span></span></div>
    <div style="text-align:center">${[...w].map(c=>`<span class="g2-slot ${s.done&&!s.g.has(c)?'miss':''}">${s.g.has(c)||s.done?c:''}</span>`).join('')}</div>
    ${s.done?`<div class="row" style="justify-content:center;margin-top:14px">${s.win?`<b style="color:var(--ok)">${L('Cứu được hoa rồi!','Flower saved!')}</b>`:`<b style="color:var(--bad)">${L('Hoa rụng hết cánh rồi.','All the petals fell.')}</b>`} ${spk(v.w,1)} <span class="muted">${esc(v.ipa)}</span> ${nextBtn(s.i+1>=s.items.length)}</div>`:keyboard(st)}</div>`},
  guess(c){const s=this.s;if(s.done||s.g.has(c))return;const w=lc(VOC[s.items[s.i]].w);s.g.add(c);
    if(!w.includes(c)){s.miss++;if(s.miss>=6)s.done=true;this.draw();shake(this.area().querySelector('.g2-petals'));return}
    if([...w].every(x=>s.g.has(x))){s.done=s.win=true;s.ok++;s.pts+=6-s.miss;this.draw();celebrate(this.area().querySelector('.g2-slot'));say(w);return}this.draw()},
  click(t){if(t.dataset.k)return this.guess(t.dataset.k);if(t.dataset.next!==undefined){this.s.i++;if(this.s.i>=this.s.items.length)return this.end();this.setup();this.draw()}},
  key(e){if(/^[a-z]$/i.test(e.key)&&!this.s.done){this.guess(lc(e.key));return true}if(e.key==='Enter'&&this.s.done){this.click({dataset:{next:''}});return true}},
  end(){const s=this.s;this.finish(endBox(s.ok>=4?L('Vườn hoa rực rỡ! 🌷','A blooming garden! 🌷'):L('Cố lên nhé!','Keep going!'),L('Bạn cứu được','You saved')+` <b>${s.ok}/${s.items.length}</b> `+L('bông hoa.','flowers.')),xpOf(5+s.pts))}});

/* 2. Wordle */
reg('wdl','vocab','🟩',['Đoán chữ 5 ô','Five-letter guess'],['6 lượt đoán một từ bí ẩn','6 tries to find a secret word'],
['Đoán một từ tiếng Anh 5 chữ cái trong 6 lượt. Ô xanh: đúng chữ, đúng chỗ. Ô vàng: có chữ đó nhưng sai chỗ. Ô xám: không có. Bí quá thì bấm "Gợi ý nghĩa".','Find a 5-letter English word in 6 tries. Green: right letter, right place. Yellow: in the word but elsewhere. Grey: not in the word. Stuck? Press "Meaning hint".'],{
  start(){this.stop();this.on=true;const i=pick(pool('w5',v=>alpha(v.w)&&v.w.length===5));this.s={i,ans:lc(VOC[i].w),rows:[],cur:'',done:false,win:false,hint:false,msg:''};this.draw()},
  score(gs,a){const r=Array(5).fill('n'),cnt={};for(let k=0;k<5;k++){if(gs[k]===a[k])r[k]='g';else cnt[a[k]]=(cnt[a[k]]||0)+1}for(let k=0;k<5;k++)if(r[k]!=='g'&&cnt[gs[k]]){r[k]='y';cnt[gs[k]]--}return r},
  draw(){const s=this.s,v=VOC[s.i],st={};s.rows.forEach(([w,r])=>[...w].forEach((c,k)=>{const m={g:'hit',y:'near',n:'no'}[r[k]];if(st[c]!=='hit'&&!(st[c]==='near'&&m==='no'))st[c]=m}));
    this.hud(badge(L('Lượt','Try'),`${Math.min(s.rows.length+1,6)}/6`));
    const rows=[];for(let k=0;k<6;k++){const r=s.rows[k];const w=r?r[0]:k===s.rows.length?s.cur:'';rows.push([0,1,2,3,4].map(j=>`<span class="${r?r[1][j]:''}">${w[j]||''}</span>`).join(''))}
    this.area().innerHTML=`<div class="stage wdl g2"><div class="g2-wgrid">${rows.join('')}</div>
    <p class="g2-flash" style="text-align:center">${s.msg}</p>
    ${s.hint||s.done?`<div class="row" style="justify-content:center;gap:10px"><span class="illu sm" aria-hidden="true">${v.pic}</span><b>${esc(mean(v))}</b>${s.done?`<b style="font-size:22px">${esc(v.w)}</b>${spk(v.w,1)}`:''}</div>`:`<div class="row" style="justify-content:center"><button class="soft" data-hint>${L('Gợi ý nghĩa','Meaning hint')}</button></div>`}
    ${s.done?'':keyboard(st,'wordle')}</div>`},
  type(k){const s=this.s;if(s.done)return;s.msg='';
    if(k==='back')s.cur=s.cur.slice(0,-1);
    else if(k==='enter'){if(s.cur.length<5){s.msg=L('Cần đủ 5 chữ cái.','Need 5 letters.');this.draw();return shake(this.area().querySelector('.g2-wgrid'))}
      const r=this.score(s.cur,s.ans);s.rows.push([s.cur,r]);s.cur='';
      if(r.every(x=>x==='g')){s.done=s.win=true;this.draw();celebrate(this.area().querySelector('.g2-wgrid'));say(s.ans);return this.later(()=>this.end(),2200)}
      if(s.rows.length>=6){s.done=true;this.draw();return this.later(()=>this.end(),2600)}}
    else if(s.cur.length<5)s.cur+=k;this.draw()},
  click(t){if(t.dataset.k)return this.type(t.dataset.k);if(t.dataset.hint!==undefined){this.s.hint=true;this.draw()}},
  key(e){if(e.key==='Enter'){this.type('enter');return true}if(e.key==='Backspace'){this.type('back');return true}if(/^[a-z]$/i.test(e.key)){this.type(lc(e.key));return true}},
  end(){const s=this.s,v=VOC[s.i];this.finish(endBox(s.win?L('Đoán trúng rồi! 🟩','You got it! 🟩'):L('Lần sau nhé!','Next time!'),`${L('Từ bí ẩn','The word was')}: <b>${esc(v.w)}</b> (${esc(v.vi)})${s.win?` · ${s.rows.length}/6 ${L('lượt','tries')}`:''}`),s.win?xpOf(27-s.rows.length*3-(s.hint?3:0)):6)}});

/* 3. Typing rain */
reg('rain','vocab','🌧️',['Mưa chữ','Word rain'],['Gõ nhanh trước khi chữ chạm đất','Type words before they land'],
['Các từ tiếng Anh rơi từ trên trời xuống, kèm nghĩa nhỏ bên dưới. Gõ đúng từ rồi bấm Enter để hứng nó. Để rơi xuống đất 3 lần là hết lượt. Mưa nhanh dần trong 75 giây.','English words fall from the sky with their meanings underneath. Type a word and press Enter to catch it. Let 3 hit the ground and it is over. The rain speeds up over 75 seconds.'],{
  start(){this.stop();this.on=true;this.s={drops:[],t:75,h:3,sc:0,id:0,next:0,el:0};
    this.area().innerHTML=`<div class="stage rain g2" id="rainS"></div><div class="row" style="margin-top:12px"><input id="rainIn" style="max-width:340px" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L('Gõ từ rồi Enter','Type a word, then Enter')}"><button data-go>${L('Hứng','Catch')}</button></div>`;
    const inp=$('#rainIn');inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();this.shoot()}};inp.focus();
    this.every(()=>this.tick(),100);this.every(()=>{this.s.t--;if(this.s.t<=0)this.end()},1000)},
  tick(){const s=this.s;s.el+=100;s.next-=100;
    if(s.next<=0&&s.drops.length<6){const i=pick(pool('r',v=>alpha(v.w)&&v.w.length<=9));s.drops.push({id:s.id++,i,x:rnd(12,82),y:0});s.next=Math.max(1100,2600-s.el/40)}
    const sp=.45+s.el/60000;s.drops.forEach(d=>d.y+=sp);
    const fell=s.drops.filter(d=>d.y>=88);if(fell.length){s.drops=s.drops.filter(d=>d.y<88);s.h-=fell.length;shake($('#rainS'));if(s.h<=0)return this.end()}this.draw()},
  draw(){const s=this.s,el=$('#rainS');this.hud(badge('⏱',s.t+'s')+badge('☂️',s.sc)+hearts(s.h));if(!el)return;
    el.innerHTML=s.drops.map(d=>{const v=VOC[d.i];return `<div class="g2-drop" style="left:${d.x}%;top:${d.y}%">${esc(v.w)}<small>${esc(v.vi)}</small></div>`}).join('')+'<div class="g2-ground"></div>'},
  shoot(){const s=this.s,inp=$('#rainIn');if(!inp)return;const v=lc(inp.value.trim());if(!v)return;const d=s.drops.find(d=>lc(VOC[d.i].w)===v);
    if(d){s.drops=s.drops.filter(x=>x!==d);s.sc++;inp.value='';celebrate(inp);this.draw()}else shake(inp)},
  click(t){if(t.dataset.go!==undefined)this.shoot()},
  end(){const s=this.s;this.finish(endBox(L('Tạnh mưa rồi! 🌈','The rain has stopped! 🌈'),L('Bạn hứng được','You caught')+` <b>${s.sc}</b> `+L('từ.','words.')),xpOf(5+s.sc))}});

/* 4. True / false sprint */
reg('tf','vocab','✅',['Đúng hay sai 60 giây','60-second true or false'],['Chọn thật nhanh: nghĩa này đúng không?','Is this meaning right? Decide fast'],
['Mỗi thẻ ghép một từ với một nghĩa. Nghĩa đúng thì bấm "Đúng", sai thì bấm "Sai" (hoặc phím → và ←). Trả lời đúng liên tiếp được cộng điểm chuỗi. Bạn có 60 giây.','Each card pairs a word with a meaning. Press "True" if it matches, "False" if not (or the → and ← keys). Streaks earn bonus points. You have 60 seconds.'],{
  start(){this.stop();this.on=true;this.s={t:60,sc:0,st:0,best:0,flash:''};this.newCard();this.every(()=>{this.s.t--;if(this.s.t<=0)return this.end();this.hudDraw()},1000)},
  newCard(){const s=this.s,i=pick(ALL),truth=Math.random()<.5;s.cur={i,truth,shown:truth?i:sample(ALL,1,[i])[0]};this.draw()},
  hudDraw(){const s=this.s;this.hud(badge('⏱',s.t+'s')+badge('⭐',s.sc)+(s.st>1?badge('🔥',s.st):''))},
  draw(){const s=this.s,v=VOC[s.cur.i],m=VOC[s.cur.shown];this.hudDraw();
    this.area().innerHTML=`<div class="stage tf g2"><div class="g2-big">${esc(v.w)}</div><div style="margin:4px 0">${spk(v.w,1)} <span class="muted">${posL(v)}</span></div><p style="font-size:22px;font-weight:700;margin:10px 0 0">= ${esc(mean(m))}</p>
    <div class="g2-two"><button data-tf="0" style="background:var(--bad)">✗ ${L('Sai','False')}</button><button data-tf="1" style="background:var(--ok)">✓ ${L('Đúng','True')}</button></div><p class="g2-flash">${s.flash}</p></div>`},
  click(t){if(t.dataset.tf===undefined)return;const s=this.s,ok=(t.dataset.tf==='1')===s.cur.truth,v=VOC[s.cur.i];
    if(ok){s.st++;s.sc+=1+Math.min(4,Math.floor(s.st/3));s.flash=`<span style="color:var(--ok)">${L('Chuẩn!','Right!')}</span>`;celebrate(t)}else{s.st=0;s.flash=`<span style="color:var(--bad)">${esc(v.w)} = ${esc(mean(v))}</span>`;shake(t)}this.newCard()},
  key(e){if(e.key==='ArrowRight'){this.click({dataset:{tf:'1'}});return true}if(e.key==='ArrowLeft'){this.click({dataset:{tf:'0'}});return true}},
  end(){this.finish(endBox(L('Hết giờ!','Time!'),L('Điểm của bạn','Your score')+`: <b>${this.s.sc}</b>`),xpOf(5+Math.floor(this.s.sc/2)))}});

/* 5. Butterfly pairs */
reg('pair','vocab','🦋',['Ghép đôi bươm bướm','Butterfly pairs'],['Nối từ với nghĩa trước khi hết giờ','Match words to meanings against the clock'],
['Mỗi lượt có 5 từ và 5 nghĩa. Chạm một từ rồi chạm nghĩa của nó để thả một chú bướm. Xong một lượt được cộng 5 giây. Ghép được càng nhiều cặp trong 60 giây càng tốt.','Each round has 5 words and 5 meanings. Tap a word, then its meaning, to set a butterfly free. Finishing a round adds 5 seconds. Match as many pairs as you can in 60 seconds.'],{
  start(){this.stop();this.on=true;this.s={t:60,sc:0,miss:0,round:0};this.newRound();this.every(()=>{this.s.t--;if(this.s.t<=0)return this.end();this.hudDraw()},1000)},
  newRound(){const s=this.s,ids=sample(ALL,5);s.Lc=shuffle(ids);s.Rc=shuffle(ids);s.done=[];s.sel=null;s.round++;this.draw()},
  hudDraw(){const s=this.s;this.hud(badge('⏱',s.t+'s')+badge('🦋',s.sc)+badge(L('Nhầm','Misses'),s.miss))},
  draw(){const s=this.s;this.hudDraw();
    this.area().innerHTML=`<div class="stage pair g2"><p style="margin:0 0 10px;font-weight:700">${'🦋'.repeat(s.done.length)}${'🐛'.repeat(5-s.done.length)}</p><div class="g2-cols"><div style="display:grid;gap:8px">${s.Lc.map(i=>`<button data-l="${i}" class="${s.done.includes(i)?'ok':s.sel===i?'sel':''}" ${s.done.includes(i)?'disabled':''}>${esc(VOC[i].w)}</button>`).join('')}</div><div style="display:grid;gap:8px">${s.Rc.map(i=>`<button data-r="${i}" class="${s.done.includes(i)?'ok':''}" ${s.done.includes(i)?'disabled':''}>${esc(mean(VOC[i]))}</button>`).join('')}</div></div></div>`},
  click(t){const s=this.s;if(t.dataset.l!==undefined){s.sel=+t.dataset.l;return this.draw()}
    if(t.dataset.r!==undefined){const r=+t.dataset.r;if(s.sel===null)return shake(t);
      if(r===s.sel){s.done.push(r);s.sc++;s.sel=null;this.draw();celebrate(this.area().querySelector(`[data-r="${r}"]`));if(s.done.length===5){s.t+=5;this.later(()=>this.newRound(),600)}}
      else{s.miss++;this.hudDraw();shake(t)}}},
  end(){this.finish(endBox(L('Đàn bướm bay rồi! 🦋','The butterflies are free! 🦋'),L('Bạn ghép đúng','You matched')+` <b>${this.s.sc}</b> `+L('cặp.','pairs.')),xpOf(5+this.s.sc))}});

/* 6. Odd one out */
const posNames=['noun','verb','adj','adv'];
reg('odd','vocab','🔎',['Tìm từ lạc loài','Odd one out'],['Từ nào không cùng nhóm?','Which word does not belong?'],
['Mỗi câu có 4 từ, trong đó 3 từ cùng một nhóm: cùng nghĩa với một từ cho sẵn, hoặc cùng từ loại. Hãy tìm từ lạc loài. 10 câu mỗi ván.','Each question shows 4 words; 3 belong together, either sharing a meaning or a part of speech. Spot the odd one out. 10 questions per round.'],series({
  build(){return Array.from({length:10},(_,k)=>{if(k%2===0){const q=pick(SYN),a=pick(q[3]);return{t:'syn',q,odd:a,three:q[2]}}
    const p=pick(['noun','verb','adj']),other=pick(posNames.filter(x=>x!==p)),three=sample(pool('p'+p,v=>v.pos===p&&alpha(v.w)),3),odd=sample(pool('p'+other,v=>v.pos===other&&alpha(v.w)),1)[0];return{t:'pos',p,three,odd}})},
  stage(it){return it.t==='syn'?`<p style="margin:0">${L('Ba từ đồng nghĩa với','Three of these mean')} <b style="font-size:24px;color:#d93a66">${esc(it.q[0])}</b> ${tr(it.q[1])}</p>`:`<p style="margin:0">${L('Ba từ là','Three of these are')} <b style="font-size:22px;color:#d93a66">${L(...POS[it.p])}</b></p>`},
  q(it){return it.t==='syn'?pack('Which is the odd one out?','Từ nào lạc loài?',[it.odd[0],...it.three.map(x=>x[0])]):pack('Which is the odd one out?','Từ nào lạc loài?',[VOC[it.odd].w,...it.three.map(i=>VOC[i].w)].map(esc))},
  fb(it){return it.t==='syn'?`<b>${esc(it.odd[0])}</b> = ${esc(it.odd[1])}; ${it.three.map(x=>`${esc(x[0])} (${esc(x[1])})`).join(', ')}`:`<b>${esc(VOC[it.odd].w)}</b> ${L('là','is a')} ${posL(VOC[it.odd])}: ${esc(VOC[it.odd].vi)}`},
  title(s){return s.sc>=7?L('Mắt tinh quá! 🔎','Sharp eyes! 🔎'):L('Xong rồi!','Done!')}}));

/* 7. Snake */
reg('snk','vocab','🐍',['Rắn săn chữ','Letter snake'],['Ăn chữ cái theo đúng thứ tự','Eat the letters in the right order'],
['Điều khiển rắn bằng phím mũi tên (hoặc các nút bên dưới) để ăn các chữ cái theo đúng thứ tự của từ. Ăn nhầm chữ, đâm vào tường hay vào thân mình đều mất một trái tim. Hoàn thành 5 từ để thắng.','Steer the snake with the arrow keys (or the buttons below) and eat the letters in the order that spells the word. Wrong letters, walls and your own tail each cost a heart. Spell 5 words to win.'],{
  S:12,
  start(){this.stop();this.on=true;this.s={h:3,done:0,goal:5};this.newWord();
    this.area().innerHTML=`<div class="stage snk g2"><div id="snkT" style="text-align:center"></div><div class="g2-grid" id="snkG"></div><div class="g2-pad"><span></span><button data-dir="u" aria-label="up">⬆️</button><span></span><button data-dir="l" aria-label="left">⬅️</button><button data-dir="d" aria-label="down">⬇️</button><button data-dir="r" aria-label="right">➡️</button></div></div>`;
    this.draw();this.every(()=>this.step(),300)},
  reset(){const s=this.s;s.snake=[{x:4,y:6},{x:3,y:6},{x:2,y:6}];s.dir={x:1,y:0};s.nd=s.dir},
  free(){const s=this.s,S=this.S;let c,g=0;do{c={x:rnd(0,S-1),y:rnd(0,S-1)}}while(g++<500&&(s.snake.some(p=>p.x===c.x&&p.y===c.y)||s.items.some(p=>p.x===c.x&&p.y===c.y)||(c.y===6&&c.x<8)));return c},
  newWord(){const s=this.s,i=pick(pool('s',v=>alpha(v.w)&&v.w.length>=3&&v.w.length<=6));s.i=i;s.w=lc(VOC[i].w);s.k=0;s.items=[];this.reset();
    [...s.w].forEach(c=>s.items.push(Object.assign(this.free(),{c})));const abc='abcdefghijklmnoprstuwy';for(let n=0;n<3;n++){let c;do c=abc[rnd(0,abc.length-1)];while(s.w.includes(c));s.items.push(Object.assign(this.free(),{c}))}},
  hurt(){const s=this.s;s.h--;shake($('#snkG'));if(s.h<=0){this.end();return true}return false},
  step(){const s=this.s,S=this.S;s.dir=s.nd;const h={x:s.snake[0].x+s.dir.x,y:s.snake[0].y+s.dir.y};
    if(h.x<0||h.y<0||h.x>=S||h.y>=S||s.snake.some(p=>p.x===h.x&&p.y===h.y)){if(this.hurt())return;this.reset();return this.draw()}
    s.snake.unshift(h);const it=s.items.findIndex(p=>p.x===h.x&&p.y===h.y);let grow=false;
    if(it>=0){const c=s.items[it].c;s.items.splice(it,1);if(c===s.w[s.k]){s.k++;grow=true;if(s.k>=s.w.length){s.done++;celebrate($('#snkT'));say(s.w);if(s.done>=s.goal)return this.end(true);this.newWord();return this.draw()}}else{if(this.hurt())return}}
    if(!grow)s.snake.pop();this.draw()},
  draw(){const s=this.s,S=this.S,v=VOC[s.i];this.hud(badge(L('Từ','Word'),`${s.done+1}/${s.goal}`)+hearts(s.h));const T=$('#snkT'),Gd=$('#snkG');if(!T||!Gd)return;
    T.innerHTML=`<span style="font:800 26px 'Baloo 2',sans-serif;letter-spacing:3px">${[...s.w].map((c,k)=>`<span style="color:${k<s.k?'#2f8a5b':'#c9a9b8'}">${c}</span>`).join('')}</span> ${spk(v.w,1)}<div>${v.pic} ${esc(mean(v))}</div>`;
    const cells=[];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const si=s.snake.findIndex(p=>p.x===x&&p.y===y),it=s.items.find(p=>p.x===x&&p.y===y);cells.push(si===0?'<span class="hd">👀</span>':si>0?'<span class="b"></span>':it?`<span class="lt">${it.c}</span>`:'<span></span>')}
    Gd.innerHTML=cells.join('')},
  turn(d){const s=this.s,m={u:{x:0,y:-1},d:{x:0,y:1},l:{x:-1,y:0},r:{x:1,y:0}}[d];if(!m||(m.x===-s.dir.x&&m.y===-s.dir.y))return;s.nd=m},
  click(t){if(t.dataset.dir)this.turn(t.dataset.dir)},
  key(e){const d={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r'}[e.key];if(d){this.turn(d);return true}},
  end(win){const s=this.s;this.finish(endBox(win?L('Rắn no căng bụng! 🐍','A very full snake! 🐍'):L('Rắn mệt rồi','The snake is tired'),L('Bạn đánh vần được','You spelled')+` <b>${s.done}</b> `+L('từ.','words.')),xpOf(5+s.done*4))}});

/* 8. Word search */
reg('srch','vocab','🔤',['Tìm chữ ẩn','Word search'],['Tìm 5 từ giấu trong bảng chữ','Find 5 words hidden in the grid'],
['Năm từ được giấu trong bảng chữ cái: ngang, dọc hoặc chéo. Chạm chữ cái đầu rồi chạm chữ cái cuối của từ để khoanh nó. Tìm càng nhanh càng được nhiều XP.','Five words hide in the grid: across, down or diagonally. Tap the first letter, then the last letter, to circle a word. The faster you finish, the more XP you earn.'],{
  Z:9,
  start(){this.stop();this.on=true;const Z=this.Z,grid=Array.from({length:Z},()=>Array(Z).fill('')),words=[];
    const cand=shuffle(pool('ws',v=>alpha(v.w)&&v.w.length>=4&&v.w.length<=7)).slice(0,60);
    for(const i of cand){if(words.length>=5)break;const w=lc(VOC[i].w);for(let t=0;t<60;t++){const d=pick([[0,1],[1,0],[1,1]]),r=rnd(0,Z-1-d[0]*(w.length-1)),c=rnd(0,Z-1-d[1]*(w.length-1));
        if([...w].every((ch,k)=>{const g=grid[r+d[0]*k][c+d[1]*k];return !g||g===ch})){const cells=[...w].map((ch,k)=>{grid[r+d[0]*k][c+d[1]*k]=ch;return(r+d[0]*k)*Z+c+d[1]*k});words.push({i,w,cells});break}}}
    const abc='aabcdeeefghiijklmnnooprssttuy';for(let r=0;r<Z;r++)for(let c=0;c<Z;c++)if(!grid[r][c])grid[r][c]=abc[rnd(0,abc.length-1)];
    this.s={grid,words,found:new Set(),fc:new Set(),sel:null,t:0};this.draw();this.every(()=>{this.s.t++;this.hudDraw()},1000)},
  hudDraw(){const s=this.s;this.hud(badge('⏱',s.t+'s')+badge('🔤',`${s.found.size}/${s.words.length}`))},
  draw(){const s=this.s,Z=this.Z;this.hudDraw();
    this.area().innerHTML=`<div class="stage srch g2"><div class="g2-ws">${s.grid.flat().map((ch,k)=>`<button data-c="${k}" class="${s.fc.has(k)?'fd':s.sel===k?'sel':''}">${ch}</button>`).join('')}</div>
    <div class="g2-wl">${s.words.map((o,k)=>`<span class="${s.found.has(k)?'fd':''}">${esc(VOC[o.i].w)} <small class="muted">${esc(VOC[o.i].vi)}</small></span>`).join('')}</div></div>`},
  click(t){if(t.dataset.c===undefined)return;const s=this.s,Z=this.Z,k=+t.dataset.c;if(s.sel===null){s.sel=k;return this.draw()}
    const a=s.sel;s.sel=null;const r1=Math.floor(a/Z),c1=a%Z,r2=Math.floor(k/Z),c2=k%Z,dr=Math.sign(r2-r1),dc=Math.sign(c2-c1),len=Math.max(Math.abs(r2-r1),Math.abs(c2-c1))+1;
    if(a===k||!((r1===r2)||(c1===c2)||Math.abs(r2-r1)===Math.abs(c2-c1))){this.draw();return shake(this.area().querySelector('.g2-ws'))}
    const cells=Array.from({length:len},(_,n)=>(r1+dr*n)*Z+c1+dc*n),str=cells.map(x=>s.grid[Math.floor(x/Z)][x%Z]).join('');
    const hit=s.words.findIndex((o,n)=>!s.found.has(n)&&(o.w===str||o.w===[...str].reverse().join('')));
    if(hit>=0){s.found.add(hit);cells.forEach(x=>s.fc.add(x));this.draw();celebrate(this.area().querySelector(`[data-c="${k}"]`));say(s.words[hit].w);if(s.found.size===s.words.length)this.later(()=>this.end(),900)}
    else{this.draw();shake(this.area().querySelector('.g2-ws'))}},
  end(){const s=this.s;this.finish(endBox(L('Tìm đủ cả 5 từ! 🔤','All 5 found! 🔤'),L('Thời gian','Time')+`: <b>${s.t}s</b>`),xpOf(26-Math.floor(s.t/15)))}});

/* 9. Listening */
reg('hear','vocab','👂',['Tai thính','Sharp ears'],['Nghe từ, chọn nghĩa đúng','Hear a word, pick its meaning'],
['Máy đọc một từ tiếng Anh, bạn chọn hình và nghĩa đúng trong 4 lựa chọn. Có thể nghe lại hoặc nghe chậm. 10 câu mỗi ván.','You hear an English word and pick the right picture and meaning from 4 options. Replay it or play it slowly as often as you like. 10 questions per round.'],series({
  build(){return sample(ALL,10)},
  stage(){return `<div class="row" style="justify-content:center;gap:12px"><button class="bigplay" data-rep aria-label="${L('Nghe lại','Play again')}" style="font-size:34px">🔊</button><button class="soft" data-slow>${L('Nghe chậm','Slowly')}</button></div>`},
  onAsk(i){say(VOC[i].w)},
  click(t){const g=G.hear,i=g.s.qs[g.s.i];if(t.dataset.rep!==undefined)say(VOC[i].w);if(t.dataset.slow!==undefined)speak([{t:VOC[i].w,v:'airy'}],.6)},
  q(i){const d=sample(ALL,3,[i]);return pack('Which meaning matches the word you hear?','Nghe và chọn nghĩa đúng',[i,...d].map(k=>`${VOC[k].pic} ${esc(mean(VOC[k]))}`))},
  fb(i){return wordCard(VOC[i])},
  title(s){return s.sc>=8?L('Tai thính thật! 👂','Great ears! 👂'):L('Xong rồi!','Done!')}}));

/* 10. Cloze */
const blank=v=>{const stem=v.w.slice(0,Math.max(4,v.w.length-2)),m=v.ex.match(new RegExp('\\b'+stem.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[a-z]*','i'));return m?esc(v.ex).replace(esc(m[0]),'<b style="color:#d93a66">_____</b>'):null};
reg('clz','vocab','🧩',['Câu thiếu chữ','Missing word'],['Chọn từ hợp với câu ví dụ','Pick the word that fits the sentence'],
['Mỗi câu ví dụ bị khuyết một từ. Chọn từ đúng (ở dạng gốc) trong 4 từ cùng từ loại. Sau khi trả lời sẽ thấy câu đầy đủ và bản dịch. 10 câu mỗi ván.','Each example sentence is missing a word. Choose the right word (in its base form) from 4 words of the same part of speech. You will see the full sentence and translation afterwards. 10 questions per round.'],series({
  build(){return sample(pool('clz',v=>alpha(v.w)&&!!blank(v)),10)},
  stage(i){return `<p style="font-size:21px;font-weight:700;margin:0">${blank(VOC[i])}</p>`},
  q(i){const v=VOC[i],d=sample(pool('p'+v.pos,x=>x.pos===v.pos&&alpha(x.w)),3,[i]);return pack('Which word completes the sentence?','Từ nào điền vào chỗ trống?',[i,...d].map(k=>esc(VOC[k].w)))},
  fb(i){const v=VOC[i];return `${esc(v.ex)} ${spk(v.ex,1)}${tr(esc(v.exVi))}`},
  title(s){return s.sc>=8?L('Đọc hiểu rất tốt! 🧩','Great reading! 🧩'):L('Xong rồi!','Done!')}}));

/* 11. Tower */
const TCOL=['#ff7c9e','#b79bff','#ffb36b','#6cc08c','#8fc3ff','#f6a6ff'];
reg('twr','mix','🏗️',['Xây tháp','Tower builder'],['Mỗi câu đúng thêm một tầng','Every right answer adds a floor'],
['Trả lời đúng để xây thêm một tầng, trả lời sai thì tầng trên cùng rơi xuống. Xây đủ 12 tầng trong 75 giây để thắng.','Answer correctly to add a floor; a wrong answer knocks the top floor off. Build 12 floors within 75 seconds to win.'],{
  start(){this.stop();this.on=true;this.s={h:0,t:75,best:0};this.layout();this.newQ();this.draw();this.every(()=>{this.s.t--;if(this.s.t<=0)return this.end(false);this.hudDraw()},1000)},
  hudDraw(){const s=this.s;this.hud(badge('⏱',s.t+'s')+badge('🏢',`${s.h}/12`))},
  draw(){const s=this.s,el=$('#twrS');this.hudDraw();if(!el)return;el.classList.add('g2');
    el.innerHTML=`<div style="font-size:30px">${s.h>=12?'🎉':'🏗️'}</div><div class="g2-tower">${Array.from({length:s.h},(_,k)=>`<i style="width:${150-k*5}px;background:${TCOL[k%6]}"></i>`).join('')}</div><div class="g2-baseline"></div>`},
  answer(ok){const s=this.s;if(ok){s.h++;s.best=Math.max(s.best,s.h);this.draw();if(s.h>=12)return this.later(()=>this.end(true),500)}else{s.h=Math.max(0,s.h-1);this.draw();shake($('#twrS'))}this.later(()=>this.newQ(),ok?450:1100)},
  end(win){this.finish(endBox(win?L('Tháp chọc trời! 🏙️','A skyscraper! 🏙️'):L('Hết giờ rồi','Time is up'),L('Tháp cao nhất','Tallest tower')+`: <b>${this.s.best}</b> ${L('tầng','floors')}`),win?22:xpOf(5+this.s.best))}});

/* 12. Bingo vs bot */
reg('bngo','vocab','🎱',['Bingo từ vựng','Vocabulary bingo'],['Đua với thỏ Mochi để có một hàng','Race Mochi to complete a line'],
['Người gọi đọc nghĩa của một từ. Nếu từ đó có trên thẻ của bạn, chạm vào ô; nếu không có, bấm "Không có trên thẻ". Thỏ Mochi cũng chơi bằng thẻ riêng. Ai có đủ một hàng ngang, dọc hoặc chéo trước sẽ thắng. Chọn nhầm 3 lần là thua.','The caller reads a meaning. If that word is on your card, tap it; if not, press "Not on my card". Mochi the bunny plays with her own card. First to complete a row, column or diagonal wins. Three mistakes and you lose.'],{
  start(){this.stop();this.on=true;const ws=sample(pool('bg',v=>v.w.length<=11),24),mine=ws.slice(0,16),bot=shuffle([...ws.slice(0,8),...ws.slice(16,24)]),calls=shuffle([...new Set([...mine,...bot])]);
    this.s={mine,bot,calls,k:0,mm:new Set(),bm:new Set(),h:3,msg:''};this.draw()},
  line(set){const L4=[];for(let r=0;r<4;r++)L4.push([0,1,2,3].map(c=>r*4+c));for(let c=0;c<4;c++)L4.push([0,1,2,3].map(r=>r*4+c));L4.push([0,5,10,15],[3,6,9,12]);return L4.some(l=>l.every(x=>set.has(x)))},
  draw(){const s=this.s,cur=s.calls[s.k];this.hud(badge(L('Lượt gọi','Call'),s.k+1)+hearts(s.h));
    this.area().innerHTML=`<div class="stage bngo g2"><div class="g2-call">📣 ${esc(mean(VOC[cur]))} <span class="muted" style="font-size:14px">(${posL(VOC[cur])})</span></div>
    <div class="g2-bingo">${s.mine.map((i,k)=>`<button data-cell="${k}" class="${s.mm.has(k)?'mk':''}" ${s.mm.has(k)?'disabled':''}>${esc(VOC[i].w)}</button>`).join('')}</div>
    <div class="row" style="justify-content:space-between;margin-top:12px"><button class="soft" data-none>${L('Không có trên thẻ','Not on my card')}</button><span>🐰 Mochi <span class="g2-mini">${s.bot.map((_,k)=>`<span class="${s.bm.has(k)?'mk':''}"></span>`).join('')}</span></span></div><p class="g2-flash">${s.msg}</p></div>`},
  act(k){const s=this.s,cur=s.calls[s.k],at=s.mine.indexOf(cur);let ok;
    if(k===null)ok=at<0;else ok=s.mine[k]===cur;
    if(ok){if(at>=0)s.mm.add(at);s.msg=`<span style="color:var(--ok)">${L('Đúng!','Right!')} ${esc(VOC[cur].w)}</span>`}
    else{s.h--;s.msg=`<span style="color:var(--bad)">${L('Nhầm rồi:','Oops:')} ${esc(VOC[cur].w)} ${at>=0?L('có trên thẻ của bạn','is on your card'):L('không có trên thẻ','is not on your card')}</span>`}
    const bi=s.bot.indexOf(cur);if(bi>=0&&Math.random()<.85)s.bm.add(bi);
    const meW=this.line(s.mm),botW=this.line(s.bm);s.k++;
    if(meW)return this.end(true);if(botW||s.h<=0||s.k>=s.calls.length)return this.end(false);this.draw();if(!ok)shake(this.area().querySelector('.g2-call'))},
  click(t){if(t.dataset.cell!==undefined)return this.act(+t.dataset.cell);if(t.dataset.none!==undefined)this.act(null)},
  end(win){this.finish(endBox(win?L('BINGO! 🎉','BINGO! 🎉'):L('Mochi thắng ván này 🐰','Mochi wins this one 🐰'),L('Số lượt gọi','Calls')+`: <b>${this.s.k}</b>`),win?20:8)}});

/* 13. Part of speech sorting */
reg('sort','grammar','🗂️',['Phân loại từ loại','Sort by part of speech'],['Danh từ, động từ, tính từ hay trạng từ?','Noun, verb, adjective or adverb?'],
['Mỗi từ xuất hiện trong một câu ví dụ. Đọc câu và xếp từ vào đúng giỏ: danh từ, động từ, tính từ hay trạng từ. Bạn có 60 giây.','Each word appears in an example sentence. Read it and drop the word into the right basket: noun, verb, adjective or adverb. You have 60 seconds.'],{
  start(){this.stop();this.on=true;this.s={t:60,sc:0,st:0,msg:''};this.next();this.every(()=>{this.s.t--;if(this.s.t<=0)return this.end();this.hudDraw()},1000)},
  next(){const s=this.s,p=pick(['noun','verb','adj','adv','noun','verb','adj']);s.i=pick(pool('sp'+p,v=>v.pos===p&&!!blank(v)));this.draw()},
  hudDraw(){const s=this.s;this.hud(badge('⏱',s.t+'s')+badge('⭐',s.sc)+(s.st>1?badge('🔥',s.st):''))},
  draw(){const s=this.s,v=VOC[s.i];this.hudDraw();const ex=blank(v).replace('<b style="color:#d93a66">_____</b>',`<b style="color:#d93a66">${esc(v.ex.match(new RegExp('\\b'+v.w.slice(0,Math.max(4,v.w.length-2)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[a-z]*','i'))[0])}</b>`);
    this.area().innerHTML=`<div class="stage sort g2"><div class="g2-big">${esc(v.w)}</div><p style="font-size:19px;margin:10px 0 0">${ex}</p>
    <div class="g2-baskets">${posNames.map(p=>`<button data-p="${p}">🧺 ${L(...POS[p])}</button>`).join('')}</div><p class="g2-flash">${s.msg}</p></div>`},
  click(t){if(!t.dataset.p)return;const s=this.s,v=VOC[s.i],ok=t.dataset.p===v.pos;
    if(ok){s.st++;s.sc+=1+(s.st>=5?1:0);s.msg=`<span style="color:var(--ok)">${L('Chuẩn!','Right!')} ${esc(v.w)} = ${esc(v.vi)}</span>`;celebrate(t)}else{s.st=0;s.msg=`<span style="color:var(--bad)">${esc(v.w)}: ${posL(v)}</span>`;shake(t)}this.next()},
  end(){this.finish(endBox(L('Hết giờ!','Time!'),L('Điểm của bạn','Your score')+`: <b>${this.s.sc}</b>`),xpOf(5+this.s.sc))}});

/* 14. Spelling detective */
function misspell(w){const out=new Set,V='aeiou';let g=0;while(out.size<3&&g++<200){let a=w;const r=rnd(0,4),i=rnd(1,w.length-2);
  if(r===0&&w[i]!==w[i+1])a=w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2);
  else if(r===1&&!V.includes(w[i])&&w[i]!==w[i+1]&&w[i]!==w[i-1])a=w.slice(0,i)+w[i]+w.slice(i);
  else if(r===2){const m=w.match(/(.)\1/);if(m)a=w.replace(m[0],m[1])}
  else if(r===3&&V.includes(w[i]))a=w.slice(0,i)+pick([...V].filter(x=>x!==w[i]))+w.slice(i+1);
  else if(r===4&&w.length>6)a=w.slice(0,i)+w.slice(i+1);
  if(a!==w)out.add(a)}return[...out]}
reg('spl','vocab','🕵️',['Thám tử chính tả','Spelling detective'],['Tìm cách viết đúng trong 4 phương án','Find the correct spelling among 4'],
['Bốn cách viết trông rất giống nhau nhưng chỉ một cách đúng. Đọc nghĩa gợi ý và tìm ra cách viết chuẩn. 10 câu mỗi ván.','Four spellings look almost the same, but only one is right. Read the meaning and spot the correct spelling. 10 questions per round.'],series({
  build(){return sample(pool('spl',v=>alpha(v.w)&&v.w.length>=6&&v.w===lc(v.w)),10)},
  stage(i){const v=VOC[i];return `<div class="row" style="gap:12px"><span class="illu sm" aria-hidden="true">${v.pic}</span><span><b style="font-size:20px">${esc(mean(v))}</b><span class="muted" style="display:block">${posL(v)}</span></span></div>`},
  q(i){const w=VOC[i].w,m=misspell(w);while(m.length<3)m.push(w+'e'.repeat(m.length+1));return pack('Which spelling is correct?','Cách viết nào đúng?',[w,...m.slice(0,3)])},
  fb(i){return wordCard(VOC[i])},
  title(s){return s.sc>=8?L('Thám tử lừng danh! 🕵️','Ace detective! 🕵️'):L('Xong rồi!','Done!')}}));

/* 15. Definition riddle */
reg('rdl','vocab','🧠',['Đoán từ qua định nghĩa','Definition riddle'],['Ít gợi ý hơn, nhiều điểm hơn','Fewer hints, more points'],
['Đọc định nghĩa tiếng Anh và gõ từ đúng. Chữ cái đầu đã hiện sẵn. Mỗi gợi ý (thêm một chữ cái, hoặc xem nghĩa tiếng Việt) làm giảm điểm. 8 câu đố mỗi ván.','Read the English definition and type the word. The first letter is shown. Each hint (one more letter, or the Vietnamese meaning) lowers your points. 8 riddles per round.'],{
  start(){this.stop();this.on=true;this.s={items:sample(pool('rd',v=>alpha(v.w)&&v.w.length>=4&&v.w.length<=10),8),i:0,pts:0,ok:0};this.setup();this.draw()},
  setup(){Object.assign(this.s,{rev:new Set([0]),vi:false,hints:0,res:null})},
  draw(){const s=this.s,v=VOC[s.items[s.i]],w=lc(v.w),old=$('#rdlIn')?$('#rdlIn').value:'';
    this.hud(badge(L('Câu đố','Riddle'),`${s.i+1}/${s.items.length}`)+badge('⭐',s.pts));
    this.area().innerHTML=`<div class="stage rdl g2"><p style="font-size:22px;font-weight:700;margin:0">“${esc(v.en)}”</p><p class="muted" style="margin:4px 0 10px">${posL(v)} · ${w.length} ${L('chữ cái','letters')}${s.vi?` · ${esc(v.vi)}`:''}</p>
    <div>${[...w].map((c,k)=>`<span class="g2-slot">${s.rev.has(k)||s.res?c:''}</span>`).join('')}</div>
    ${s.res?`<div class="row" style="margin-top:14px">${s.res==='ok'?`<b style="color:var(--ok)">${L('Chính xác!','Correct!')}</b>`:`<b style="color:var(--bad)">${L('Đáp án','Answer')}:</b>`} ${wordCard(v)} ${nextBtn(s.i+1>=s.items.length)}</div>`:
    `<div class="row" style="margin-top:14px"><input id="rdlIn" style="max-width:260px" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L('Gõ đáp án','Type your answer')}"><button data-chk>${L('Kiểm tra','Check')}</button></div>
    <div class="row" style="margin-top:10px"><button class="soft" data-hl>${L('Thêm 1 chữ (−1)','Add a letter (−1)')}</button><button class="soft" data-hv ${s.vi?'disabled':''}>${L('Xem nghĩa Việt (−2)','Vietnamese meaning (−2)')}</button><button class="ghost" data-skip>${L('Bỏ qua','Skip')}</button></div>`}</div>`;
    const inp=$('#rdlIn');if(inp){inp.value=old;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();this.check()}}}},
  check(){const s=this.s,v=VOC[s.items[s.i]],inp=$('#rdlIn');if(!inp||!inp.value.trim())return;
    if(lc(inp.value.trim())===lc(v.w)){s.res='ok';s.ok++;s.pts+=Math.max(1,5-s.hints);this.draw();celebrate(this.area().querySelector('.g2-slot'));say(v.w)}else shake(inp)},
  click(t){const s=this.s,w=lc(VOC[s.items[s.i]].w);
    if(t.dataset.chk!==undefined)return this.check();
    if(t.dataset.hl!==undefined){const hid=[...w].map((_,k)=>k).filter(k=>!s.rev.has(k));if(hid.length>1){s.rev.add(pick(hid));s.hints++}return this.draw()}
    if(t.dataset.hv!==undefined){s.vi=true;s.hints+=2;return this.draw()}
    if(t.dataset.skip!==undefined){s.res='skip';return this.draw()}
    if(t.dataset.next!==undefined){s.i++;if(s.i>=s.items.length)return this.end();this.setup();this.draw()}},
  end(){const s=this.s;this.finish(endBox(s.ok>=6?L('Bậc thầy câu đố! 🧠','Riddle master! 🧠'):L('Xong rồi!','Done!'),L('Bạn giải được','You solved')+` <b>${s.ok}/${s.items.length}</b> · ${s.pts} ${L('điểm','points')}`),xpOf(5+s.pts))}});

/* 16. Quiz board */
const BCATS=[['Nghĩa từ','Meanings'],['Idiom','Idioms'],['Phrasal verb','Phrasal verbs'],['Collocation','Collocations'],['Ngữ pháp','Grammar']];
reg('brd','mix','🎯',['Bảng điểm bí ẩn','Mystery board'],['Chọn ô 100, 200 hay 300 điểm','Pick a 100, 200 or 300-point tile'],
['Bảng có 5 chủ đề, mỗi chủ đề 3 ô 100, 200 và 300 điểm. Chọn ô bất kỳ để mở câu hỏi. Đúng thì cộng điểm của ô, sai thì trừ một nửa. Mở hết 15 ô hoặc dừng bất cứ lúc nào.','The board has 5 topics, each with 100, 200 and 300-point tiles. Open any tile to get a question. A right answer adds its points; a wrong one takes away half. Open all 15 tiles or stop whenever you like.'],{
  start(){this.stop();this.on=true;this.s={pts:0,used:new Set(),phase:'board',cell:null,fb:''};this.draw()},
  qFor(c,r){if(c===0){const L3=[v=>v.w.length<=6,v=>v.w.length>=7&&v.w.length<=9,v=>v.w.length>=10][r];return vocabQ(pick(pool('bl'+r,v=>alpha(v.w)&&L3(v))))}
    if(c===1){const k=rnd(0,IDI.length-1),i=IDI[k],o=IDI[(k+rnd(1,IDI.length-1))%IDI.length];return pack(`What does “${i[0]}” mean?`,`“${i[0]}” nghĩa là gì?`,[i[3][0][0],i[3][1][0],i[3][2][0],o[3][0][0]])}
    if(c===2){const q=pick(PV);return pack(esc(q[0]).replace('___','<b>_____</b>'),q[5],[q[1],...q[2]])}
    if(c===3){const x=pick(COL),others=shuffle(COL.filter(y=>y!==x&&!(x[1]==='a conclusion'&&y[0]==='reach'))).slice(0,3).map(y=>y[0]);return pack(`Which verb completes “___ ${x[1]}”?`,`Động từ nào đi với “${x[1]}” (${x[2]})?`,[x[0],...others])}
    return gramQ()},
  draw(){const s=this.s;this.hud(badge('⭐',fmt(s.pts))+badge(L('Còn','Left'),15-s.used.size));
    if(s.phase==='board'){this.area().innerHTML=`<div class="stage brd g2"><div class="g2-board">${BCATS.map(c=>`<b>${L(...c)}</b>`).join('')}${[0,1,2].map(r=>BCATS.map((_,c)=>`<button data-cell="${c},${r}" ${s.used.has(c+','+r)?'disabled':''}>${(r+1)*100}</button>`).join('')).join('')}</div>
      <p class="g2-flash">${s.fb}</p><div class="row"><button class="ghost" data-quit style="color:#fff;border-color:#fff8">${L('Dừng và tính điểm','Stop and score')}</button></div></div>`;return}
    const [c,r]=s.cell;this.area().innerHTML=`<div class="stage brd g2"><b>${L(...BCATS[c])} · ${(r+1)*100}</b></div><div id="brdQ" style="margin-top:12px"></div><div id="brdF" class="g2-fb"></div>`;setQ(this,this.qFor(c,r),'#brdQ')},
  answer(ok){const s=this.s,[c,r]=s.cell,v=(r+1)*100;s.pts+=ok?v:-v/2;s.fb=ok?`<span style="color:#9ff0c1">+${v} ${L('điểm!','points!')}</span>`:`<span style="color:#ffb3c1">−${v/2} ${L('điểm','points')}</span>`;
    this.hud(badge('⭐',fmt(s.pts))+badge(L('Còn','Left'),15-s.used.size));$('#brdF').innerHTML=`<button data-back>${s.used.size>=15?L('Xem kết quả','See results'):L('Về bảng','Back to board')}</button>`},
  click(t){const s=this.s;if(t.dataset.cell){s.cell=t.dataset.cell.split(',').map(Number);s.used.add(t.dataset.cell);s.phase='q';return this.draw()}
    if(t.dataset.back!==undefined){if(s.used.size>=15)return this.end();s.phase='board';return this.draw()}
    if(t.dataset.quit!==undefined)this.end()},
  end(){const s=this.s;this.finish(endBox(s.pts>=1500?L('Bảng vàng! 🎯','Top of the board! 🎯'):L('Kết thúc!','Finished!'),L('Tổng điểm','Total')+`: <b>${fmt(s.pts)}</b>`),xpOf(5+Math.floor(Math.max(0,s.pts)/150)))}});

/* 17. Wheel of fortune (phrases) */
const SEG=[['×2','x2','#ff7c9e'],['+100',100,'#b79bff'],['+300',300,'#ffb36b'],['💥',0,'#7a4a68'],['+200',200,'#6cc08c'],['×3','x3','#8fc3ff'],['+500',500,'#e8932a'],['⏭',-1,'#c9a9b8']];
reg('whl','phrase','🎡',['Vòng quay may mắn','Lucky wheel'],['Quay bánh xe rồi trả lời câu cụm từ','Spin, then answer a phrase question'],
['Quay bánh xe để nhận phần thưởng, rồi trả lời một câu về idiom, phrasal verb hoặc collocation. Đúng thì nhận thưởng (cộng điểm hoặc nhân đôi, nhân ba), sai thì mất. Ô 💥 làm mất nửa số điểm, ô ⏭ mất lượt. Có 8 lượt quay.','Spin the wheel for a prize, then answer a question about an idiom, phrasal verb or collocation. Answer right to collect (points, ×2 or ×3); answer wrong and it is gone. 💥 halves your points and ⏭ skips your turn. 8 spins.'],{
  start(){this.stop();this.on=true;this.s={pts:0,n:0,rot:0,phase:'spin',seg:null,msg:''};
    this.area().innerHTML=`<div class="stage whl g2"><div class="g2-wheelwrap"><span class="g2-pointer">🔻</span><div class="g2-wheel" id="whlW" style="background:conic-gradient(${SEG.map((g,k)=>`${g[2]} ${k*45}deg ${(k+1)*45}deg`).join(',')})">${SEG.map((g,k)=>{const a=(k*45+22.5)*Math.PI/180;return `<span><b style="left:${Math.sin(a)*90}px;top:${-Math.cos(a)*90}px">${g[0]}</b></span>`}).join('')}</div></div><div id="whlM"></div></div><div id="whlQ" style="margin-top:12px"></div>`;this.draw()},
  draw(){const s=this.s,M=$('#whlM');this.hud(badge(L('Lượt','Spin'),`${Math.min(s.n+1,8)}/8`)+badge('⭐',fmt(s.pts)));if(!M)return;
    M.innerHTML=`<p class="g2-flash">${s.msg}</p>${s.phase==='spin'?`<button data-spin>${L('Quay!','Spin!')}</button>`:''}`},
  spin(){const s=this.s;if(s.phase!=='spin')return;const k=rnd(0,7),center=k*45+22.5;s.rot+=1440+((360-center-(s.rot%360))%360+360)%360;s.phase='spinning';s.msg='';$('#whlQ').innerHTML='';this.draw();$('#whlW').style.transform=`rotate(${s.rot}deg)`;
    this.later(()=>{const g=SEG[k];s.seg=g;
      if(g[1]===0){s.pts=Math.floor(s.pts/2);s.msg=L('💥 Ôi! Mất nửa số điểm.','💥 Oh no! Half your points are gone.');return this.nextSpin()}
      if(g[1]===-1){s.msg=L('⏭ Mất lượt này.','⏭ You lose this turn.');return this.nextSpin()}
      s.phase='q';s.msg=L('Bạn quay được','You landed on')+` <b>${g[0]}</b>. ${L('Trả lời đúng để nhận thưởng!','Answer correctly to collect it!')}`;this.draw();setQ(this,phraseQ(),'#whlQ')},2700)},
  nextSpin(){const s=this.s;s.n++;if(s.n>=8){this.draw();return this.later(()=>this.end(),1500)}s.phase='spin';this.draw()},
  answer(ok){const s=this.s,g=s.seg;if(ok){if(g[1]==='x2')s.pts=Math.max(s.pts*2,200);else if(g[1]==='x3')s.pts=Math.max(s.pts*3,300);else s.pts+=g[1];s.msg=`<span style="color:var(--ok)">${L('Chính xác! Nhận thưởng','Correct! You collect')} ${g[0]}</span>`}else s.msg=`<span style="color:var(--bad)">${L('Tiếc quá, không nhận được thưởng.','So close, no prize this time.')}</span>`;
    this.later(()=>{$('#whlQ').innerHTML='';this.nextSpin()},1400);this.draw()},
  click(t){if(t.dataset.spin!==undefined)this.spin()},
  end(){this.finish(endBox(L('Vòng quay dừng lại! 🎡','The wheel stops! 🎡'),L('Tổng điểm','Total')+`: <b>${fmt(this.s.pts)}</b>`),xpOf(5+Math.floor(this.s.pts/200)))}});

/* 18. Word chain */
const BANK=new Map();VOC.forEach((v,i)=>{const w=lc(v.w);if(alpha(w)&&w.length>=3&&!BANK.has(w))BANK.set(w,i)});
const BY={};BANK.forEach((i,w)=>{(BY[w[0]]=BY[w[0]]||[]).push(w)});
const rich=c=>(BY[c]||[]).length>=25;
reg('chn','vocab','🔗',['Nối chữ cuối','Word chain'],['Từ sau bắt đầu bằng chữ cuối của từ trước','Each word starts with the last letter of the one before'],
['Thỏ Mochi nói một từ, bạn nói một từ tiếng Anh bắt đầu bằng chữ cái cuối của từ đó, rồi đến lượt Mochi. Từ phải có trong kho từ của trang và chưa dùng. Mỗi lượt 20 giây, sai hoặc hết giờ mất một trái tim. Nối được 10 từ là thắng.','Mochi the bunny says a word; you reply with an English word starting with its last letter, then it is Mochi\'s turn. Your word must be in the site\'s word bank and not used yet. 20 seconds per turn; a wrong word or running out of time costs a heart. Chain 10 words to win.'],{
  start(){this.stop();this.on=true;this.s={chain:[],used:new Set(),h:3,sc:0,t:20,msg:'',hint:''};this.botSay(null);
    this.area().innerHTML=`<div class="stage chn g2"><div class="g2-chain" id="chnC"></div><div class="row" style="justify-content:space-between;margin-top:10px"><span id="chnN"></span><span class="badge" id="chnT"></span></div><p class="g2-flash" id="chnM"></p></div>
    <div class="row" style="margin-top:12px"><input id="chnIn" style="max-width:280px" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L('Gõ từ của bạn','Type your word')}"><button data-send>${L('Gửi','Send')}</button><button class="soft" data-hint>${L('Gợi ý','Hint')}</button></div>`;
    const inp=$('#chnIn');inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();this.send()}};inp.focus();this.draw();
    this.every(()=>{const s=this.s;s.t--;if(s.t<=0){s.h--;s.msg=L('Hết giờ! Mochi đổi từ mới.','Time is up! Mochi picks a new word.');if(s.h<=0)return this.end(false);this.botSay(null)}this.draw()},1000)},
  need(){const s=this.s,w=s.chain[s.chain.length-1].w;return w[w.length-1]},
  botSay(c){const s=this.s,cand=(c?BY[c]||[]:Object.values(BY).flat()).filter(w=>!s.used.has(w)&&rich(w[w.length-1]));if(!cand.length)return false;const w=pick(cand);s.used.add(w);s.chain.push({w,who:'bot'});s.t=20;s.hint='';return true},
  draw(){const s=this.s,C=$('#chnC');this.hud(badge('🔗',`${s.sc}/10`)+hearts(s.h));if(!C)return;
    C.innerHTML=s.chain.slice(-8).map(x=>{const v=VOC[BANK.get(x.w)];return `<div class="g2-bub ${x.who==='me'?'me':''}">${x.who==='me'?'🙋‍♀️':'🐰'} <b>${esc(v.w)}</b> ${spk(v.w,1)}<small>${esc(mean(v))}</small></div>`}).join('');C.scrollTop=C.scrollHeight;
    $('#chnN').innerHTML=`${L('Từ tiếp theo bắt đầu bằng','Next word starts with')} <span class="g2-need">${this.need()}</span>`;$('#chnT').textContent='⏱ '+s.t+'s';$('#chnM').innerHTML=s.msg+(s.hint?` ${s.hint}`:'')},
  send(){const s=this.s,inp=$('#chnIn');if(!inp)return;const w=lc(inp.value.trim());if(!w)return;const n=this.need();let bad='';
    if(w[0]!==n)bad=L('Từ phải bắt đầu bằng','It must start with')+` “${n}”.`;else if(!BANK.has(w))bad=L('Từ này chưa có trong kho từ của trang.','That word is not in the word bank.');else if(s.used.has(w))bad=L('Từ này đã dùng rồi.','Already used.');
    if(bad){s.h--;s.msg=`<span style="color:var(--bad)">${bad}</span>`;shake(inp);if(s.h<=0)return this.end(false);return this.draw()}
    inp.value='';s.used.add(w);s.chain.push({w,who:'me'});s.sc++;s.msg=`<span style="color:var(--ok)">${L('Hay lắm!','Nice!')}</span>`;celebrate(inp);
    if(s.sc>=10)return this.end(true);if(!this.botSay(w[w.length-1])){s.msg=L('Mochi bí từ rồi, bạn thắng!','Mochi is stuck, you win!');return this.end(true)}this.draw()},
  click(t){const s=this.s;if(t.dataset.send!==undefined)return this.send();if(t.dataset.hint!==undefined){const c=(BY[this.need()]||[]).filter(w=>!s.used.has(w));if(c.length){const w=pick(c),v=VOC[BANK.get(w)];s.hint=`💡 ${w.slice(0,2)}… = ${esc(mean(v))}`;this.draw()}}},
  end(win){this.finish(endBox(win?L('Chuỗi từ tuyệt đẹp! 🔗','A beautiful chain! 🔗'):L('Hết trái tim rồi','Out of hearts'),L('Bạn nối được','You chained')+` <b>${this.s.sc}</b> `+L('từ.','words.')),win?22:xpOf(5+this.s.sc*2))}});

/* 19. Tug of war */
reg('tug','mix','🪢',['Kéo co','Tug of war'],['Trả lời nhanh để kéo dây về phía bạn','Answer fast to pull the rope your way'],
['Đội thỏ của bạn kéo co với đội cáo. Mỗi câu đúng kéo dây về phía bạn (trả lời dưới 4 giây được kéo mạnh gấp đôi). Đội cáo kéo đều đặn và ngày càng nhanh. Kéo vạch đỏ qua mốc của mình là thắng.','Your bunny team plays tug of war against the foxes. Each right answer pulls the rope your way (answers under 4 seconds pull twice as hard). The foxes pull steadily and keep speeding up. Drag the red mark past your line to win.'],{
  start(){this.stop();this.on=true;this.s={pos:0,t:90,bt:0,every:4200};this.layout();this.newQ();this.draw();
    this.every(()=>{const s=this.s;s.bt+=100;if(s.bt>=s.every){s.bt=0;s.pos--;s.every=Math.max(2400,s.every-120);this.draw();if(s.pos<=-6)return this.end(false)}},100);
    this.every(()=>{this.s.t--;if(this.s.t<=0)return this.end(this.s.pos>0);this.hudDraw()},1000)},
  hudDraw(){this.hud(badge('⏱',this.s.t+'s'))},
  draw(){const s=this.s,el=$('#tugS');this.hudDraw();if(!el)return;el.classList.add('g2');
    el.innerHTML=`<div class="g2-teams"><span>🐰🐰🐰</span><span>🦊🦊🦊</span></div><div class="g2-rope"><span class="line" style="left:8%"></span><span class="line" style="left:92%"></span><span class="mark" style="left:${50-s.pos*7}%">🎀</span></div><p style="text-align:center;margin:0;font-weight:700">${s.pos>0?L('Đội thỏ đang dẫn!','Bunnies are ahead!'):s.pos<0?L('Đội cáo đang dẫn!','Foxes are ahead!'):L('Ngang ngửa!','Neck and neck!')}</p>`},
  answer(ok,sec){const s=this.s;s.pos+=ok?(sec<4?2:1):-1;this.draw();if(s.pos>=6)return this.end(true);if(s.pos<=-6)return this.end(false);this.later(()=>this.newQ(),ok?400:1000)},
  end(win){this.finish(endBox(win?L('Đội thỏ thắng! 🐰','The bunnies win! 🐰'):L('Đội cáo thắng ván này 🦊','The foxes win this one 🦊'),win?L('Bạn kéo dây về đích.','You pulled the rope home.'):L('Trả lời nhanh hơn để kéo mạnh gấp đôi nhé.','Answer faster for double pulls.')),win?22:8)}});

/* 20. Millionaire */
const PRZ=[200,500,1000,2000,5000,10000,20000,50000,100000,200000,500000,1000000],SAFE=[3,7];
reg('mil','mix','💰',['Ai là triệu phú','Who wants to be a millionaire'],['12 câu, 3 quyền trợ giúp','12 questions, 3 lifelines'],
['Trả lời 12 câu khó dần để chạm mốc 1.000.000 điểm. Bạn có 3 quyền trợ giúp: 50:50, hỏi khán giả và đổi câu hỏi. Mốc 2.000 và 50.000 là mốc an toàn. Có thể dừng cuộc chơi bất cứ lúc nào để giữ điểm.','Answer 12 increasingly hard questions to reach 1,000,000 points. You have 3 lifelines: 50:50, ask the audience and switch the question. 2,000 and 50,000 are safe havens. Walk away at any time to keep your points.'],{
  start(){this.stop();this.on=true;this.s={lv:0,ll:{f:1,a:1,s:1},aud:''};this.layout();this.ask()},
  gen(lv){if(lv<4)return vocabQ(pick(pool('m0',v=>alpha(v.w)&&v.w.length<=7)));if(lv<8)return Math.random()<.5?vocabQ(pick(pool('m1',v=>v.w.length>=9))):phraseQ();return Math.random()<.5?gramQ():phraseQ()},
  ask(){this.s.aud='';this.draw();setQ(this,this.gen(this.s.lv),'#milQ')},
  draw(){const s=this.s,el=$('#milS');this.hud(badge(L('Câu','Q'),`${s.lv+1}/12`)+badge('💰',fmt(s.lv?PRZ[s.lv-1]:0)));if(!el)return;el.classList.add('g2');
    el.innerHTML=`<div class="g2-ll"><button data-ll="f" ${s.ll.f?'':'disabled'}>50:50</button><button data-ll="a" ${s.ll.a?'':'disabled'}>👥 ${L('Khán giả','Audience')}</button><button data-ll="s" ${s.ll.s?'':'disabled'}>🔄 ${L('Đổi câu','Switch')}</button></div>${s.aud}
    <div class="g2-lad">${PRZ.map((p,k)=>({p,k})).reverse().map(o=>`<div class="${o.k===s.lv?'cur':''} ${SAFE.includes(o.k)?'safe':''}"><span>${o.k+1}</span><span>${fmt(o.p)}</span></div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="ghost" data-walk style="color:#fff;border-color:#fff8">${L('Dừng cuộc chơi','Walk away')}</button></div>`},
  click(t){const s=this.s;
    if(t.dataset.walk!==undefined)return this.end('walk');
    const l=t.dataset.ll;if(!l||!s.ll[l]||this.lock)return;s.ll[l]=0;
    if(l==='f'){const btns=[...document.querySelectorAll('#milQ .kgrid button')];shuffle(btns.filter(b=>+b.dataset.a!==this.q.ans)).slice(0,2).forEach(b=>{b.style.visibility='hidden';b.disabled=true})}
    if(l==='a'){const c=this.q.ans,n=this.q.opts.length,hi=Math.max(30,75-s.lv*4)+rnd(0,15),w=Array.from({length:n},(_,k)=>k===c?0:Math.random()+.2),tot=w.reduce((a,b)=>a+b,0),p=w.map((x,k)=>k===c?hi:Math.round(x/tot*(100-hi)));
      s.aud=`<div class="g2-aud">${p.map((x,k)=>`<div style="height:${Math.max(6,x)}%">${'ABCD'[k]} ${x}%</div>`).join('')}</div>`;this.draw();return}
    if(l==='s'){this.draw();setQ(this,this.gen(s.lv),'#milQ');return}
    this.draw()},
  answer(ok){const s=this.s;if(!ok)return this.later(()=>this.end('lose'),1500);s.lv++;if(s.lv>=12)return this.later(()=>this.end('win'),1000);this.later(()=>this.ask(),1100)},
  end(how){const s=this.s,safe=SAFE.filter(k=>k<s.lv).pop(),won=how==='win'?PRZ[11]:how==='walk'?(s.lv?PRZ[s.lv-1]:0):(safe!==undefined?PRZ[safe]:0);
    this.finish(endBox(how==='win'?L('TRIỆU PHÚ! 💰','MILLIONAIRE! 💰'):how==='walk'?L('Dừng đúng lúc!','Wise choice!'):L('Rất tiếc!','So close!'),L('Bạn mang về','You take home')+` <b>${fmt(won)}</b> ${L('điểm','points')} · ${L('trả lời đúng','correct answers')}: ${s.lv}`),xpOf(5+s.lv*2))}});

})();
