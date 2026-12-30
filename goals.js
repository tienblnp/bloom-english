/* Bloom English: daily goal in minutes and a study streak.
   Study time counts while the page is open and in use (a tap, key or scroll in the last minute, or sound playing).
   Stored in localStorage 'bloom-study' = {d:{date:{deviceId:seconds}}, g:{timestamp:minutes}, from:'date'}.
   Per-device seconds and timestamped goals are plain objects, so cloud sync merges two devices without losing either.
   A day keeps the streak when its minutes reach the goal; days before tracking started count if anything was studied
   (the site's older activity streak), so an existing streak carries on. */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast}=B;
const KEY='bloom-study',GOALS=[10,15,20,30,45,60],TICK=5000;
const pad=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const dayBefore=s=>{const [y,m,d]=s.split('-').map(Number),x=new Date(y,m-1,d);x.setDate(x.getDate()-1);return ymd(x)};
let DEV='';try{DEV=localStorage.getItem('bdev-id')||'';if(!DEV){DEV=Math.random().toString(36).slice(2,10);localStorage.setItem('bdev-id',DEV)}}catch(e){DEV='x'}
function read(){let o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}if(!o.d||typeof o.d!=='object')o.d={};if(!o.g||typeof o.g!=='object')o.g={};if(!o.from)o.from=today();return o}
function write(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
{const o=read();if(!localStorage.getItem(KEY))write(o)}
const goalNow=o=>{const ks=Object.keys(o.g).map(Number).sort((a,b)=>a-b);return ks.length?+o.g[ks[ks.length-1]]:20};
const goalOn=(o,date)=>{const end=new Date(date+'T23:59:59').getTime();const ks=Object.keys(o.g).map(Number).filter(t=>t<=end).sort((a,b)=>a-b);return ks.length?+o.g[ks[ks.length-1]]:(Object.keys(o.g).length?+o.g[Math.min(...Object.keys(o.g).map(Number))]:20)};
const secsOn=(o,date)=>{const x=o.d[date];if(!x||typeof x!=='object')return 0;return Object.values(x).reduce((a,v)=>a+(+v||0),0)};
const minsOn=(o,date)=>Math.floor(secsOn(o,date)/60);
const oldDay=date=>{const s=B.getS();return !!(s.days&&s.days[date]&&Object.keys(s.days[date]).length)};
/* a day saved by a streak shield (daily.js) keeps the streak but adds nothing to it */
const shield=date=>{const m=B.getS().mo;return !!(m&&m.sh&&m.sh[date])};
const reached=(o,date)=>date<o.from?oldDay(date):minsOn(o,date)>=goalOn(o,date),met=(o,date)=>shield(date)||reached(o,date);
function streak(o){o=o||read();let d=today(),n=0;if(!met(o,d))d=dayBefore(d);for(let i=0;i<3650&&met(o,d);i++){if(!shield(d))n++;d=dayBefore(d)}return n}
function best(o){const ds=new Set(Object.keys(o.d));const s=B.getS();Object.keys(s.days||{}).forEach(d=>{if(d<o.from)ds.add(d)});let b=0,run=0,prev='';[...ds].sort().forEach(d=>{if(!met(o,d)){run=0;prev=d;return}run=prev&&dayBefore(d)===prev&&run?run+1:1;prev=d;b=Math.max(b,run)});return Math.max(b,streak(o))}

/* ---------- counting active time ---------- */
let lastAct=Date.now(),pend=0,lastFlush=Date.now();
['pointerdown','keydown','scroll','touchstart','input'].forEach(t=>addEventListener(t,()=>{lastAct=Date.now()},{passive:true,capture:true}));
/* Lesson audio plays from Audio objects that are not in the page, so watch play() itself. */
const LIVE=new Set();try{const op=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!this._glw){this._glw=1;this.addEventListener('playing',()=>LIVE.add(this));['pause','ended','error','emptied'].forEach(t=>this.addEventListener(t,()=>LIVE.delete(this)))}return op.apply(this,arguments)}}catch(e){}
const sounding=()=>{try{if(window.speechSynthesis&&speechSynthesis.speaking)return true}catch(e){}for(const a of LIVE)if(!a.paused&&!a.ended)return true;return false};
function flush(){if(pend<1)return;const o=read(),d=today(),before=minsOn(o,d),g=goalOn(o,d);o.d[d]=o.d[d]&&typeof o.d[d]==='object'?o.d[d]:{};o.d[d][DEV]=(+o.d[d][DEV]||0)+Math.round(pend);pend=0;lastFlush=Date.now();
  /* keep about 400 days */
  const ks=Object.keys(o.d).sort();if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete o.d[k]);
  write(o);const after=minsOn(o,d);if(before<g&&after>=g){toast(L('🎉 Đạt mục tiêu '+g+' phút hôm nay! Chuỗi ','🎉 Daily goal of '+g+' minutes reached! Streak ')+streak(o)+L(' ngày',' days'));try{B.renderHome()}catch(e){}}
  else if(location.hash===''||location.hash==='#home')draw()}
setInterval(()=>{if(document.visibilityState!=='visible')return;if(Date.now()-lastAct<60000||sounding()){pend+=TICK/1000}if(Date.now()-lastFlush>60000)flush()},TICK);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();else draw()});
addEventListener('pagehide',flush);

/* ---------- home card ---------- */
const css=document.createElement('style');css.textContent=`
#goalCard{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px 22px;align-items:center}
@media(max-width:640px){#goalCard{grid-template-columns:1fr;justify-items:start}}
.gl-ring{position:relative;width:132px;height:132px}.gl-ring svg{width:132px;height:132px;transform:rotate(-90deg)}
.gl-ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center;line-height:1.1}.gl-ring b{font-family:"Baloo 2",sans-serif;font-size:32px}
.gl-stat{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:4px 0 10px}.gl-fire{font-family:"Baloo 2",sans-serif;font-size:26px;font-weight:800;color:var(--rose)}
.gl-goals{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.gl-goals button{min-height:36px;padding:0 12px;font-size:15px}
.gl-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:84px;margin-top:12px;max-width:420px}
.gl-week div{display:grid;gap:3px;justify-items:center;font-size:12.5px;color:var(--soft)}.gl-week i{display:block;width:100%;max-width:34px;border-radius:8px 8px 3px 3px;background:var(--rose2);min-height:4px}
.gl-week i.ok{background:var(--ok)}.gl-week div.td{color:var(--ink);font-weight:800}
`;document.head.appendChild(css);
const root=document.getElementById('goalCard');
const DOW=()=>L('CN T2 T3 T4 T5 T6 T7','Su Mo Tu We Th Fr Sa').split(' ');
function draw(){if(!root)return;const o=read(),d=today(),g=goalNow(o),m=minsOn(o,d),st=streak(o),bs=best(o),pc=Math.min(1,m/g),C=2*Math.PI*56;
  const days=[];let x=d;for(let i=0;i<7;i++){days.unshift(x);x=dayBefore(x)}
  const mx=Math.max(g,...days.map(k=>minsOn(o,k)));
  root.innerHTML=`<div class="gl-ring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="56" fill="none" stroke="var(--rose2)" stroke-width="14"/><circle cx="66" cy="66" r="56" fill="none" stroke="${pc>=1?'var(--ok)':'var(--rose)'}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C*pc).toFixed(1)} ${C.toFixed(1)}"/></svg><div><b>${m}</b><span class="muted">/ ${g} ${L('phút','min')}</span></div></div>
  <div><h3 style="margin:0">${pc>=1?L('Đã đạt mục tiêu hôm nay 🎉','Today\'s goal reached 🎉'):L('Mục tiêu hôm nay: ','Today\'s goal: ')+g+L(' phút',' minutes')+(m?L(', còn ',', ')+(g-m)+L(' phút',' to go'):'')}</h3>
  <div class="gl-stat"><span class="gl-fire">🔥 ${st}</span><span>${L('ngày liên tiếp đạt mục tiêu','days in a row')}</span><span class="badge">${L('Kỷ lục','Best')} ${bs}</span></div>
  <div class="gl-goals"><span class="muted">${L('Mỗi ngày','Per day')}:</span>${GOALS.map(v=>`<button class="${v===g?'':'ghost'}" data-glgoal="${v}">${v}′</button>`).join('')}</div>
  <div class="gl-week">${days.map(k=>{const mm=minsOn(o,k),ok=met(o,k);return `<div class="${k===d?'td':''}" title="${mm} ${L('phút','min')}"><span>${mm||''}</span><i class="${ok?'ok':''}" style="height:${Math.round(Math.max(4,mm/mx*56))}px"></i><span>${DOW()[new Date(k+'T12:00:00').getDay()]}</span></div>`}).join('')}</div>
  <p class="muted" style="margin:10px 0 0;font-size:14.5px">${L('Tính thời gian bạn đang học trên trang (có chạm, gõ, cuộn hoặc đang nghe trong 1 phút gần nhất). ','Counts time you are actively studying here (a tap, key, scroll or audio in the last minute). ')}<a href="#home" data-jump="remCard">⏰ ${L('Đặt giờ nhắc học trên điện thoại','Set a daily reminder on your phone')}</a></p></div>`}
root&&root.addEventListener('click',e=>{const b=e.target.closest('[data-glgoal]');if(!b)return;const o=read(),v=+b.dataset.glgoal;o.g[Date.now()]=v;write(o);draw();try{B.renderHome();window.DAY_PLAN?.()}catch(er){}toast(L('Mục tiêu mới: '+v+' phút mỗi ngày','New goal: '+v+' minutes a day'))});
window.GOAL_STREAK=()=>streak();
window.GOAL_DRAW=draw;
window.BLOOM_GOAL={read,streak,best:()=>best(read()),met:d=>reached(read(),d),minsOn:d=>minsOn(read(),d||today()),goal:()=>goalNow(read()),flush};
addEventListener('storage',e=>{if(e.key===KEY)draw()});
document.querySelector('.lang')&&document.querySelector('.lang').addEventListener('click',()=>setTimeout(draw,0));
draw();try{B.renderHome()}catch(e){}
})();
