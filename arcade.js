/* Bloom English · Arcade
   1) Game hub shared by every game: combo meter, petals (🌸), ranks, badges, pet eggs, daily challenge.
   2) Four real-time arcade games: Word blaster, Bee gates, Word ninja, Boss battle. */
(function(){
const B=window.BLOOM;if(!B||!B.G)return;
const {G,gameBase,VOC,L,shuffle,pick,esc,tr,speak,pack,qHTML,makeQ,GRAM,SYN}=B;
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const fmtN=n=>Math.round(n).toLocaleString(B.lang()==='en'?'en-GB':'vi-VN');
const hb=(a,b)=>`<span class="badge">${a} ${b}</span>`;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

/* ================= SOUND ================= */
let ac=null;
const sndOn=()=>{try{return localStorage.getItem('bloom-snd')!=='0'}catch(e){return true}};
function ctx(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();return ac}
function tone(f,d,type,vol,slide,delay){if(!sndOn())return;try{const a=ctx(),t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(vol||.06,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
function noise(d,vol,freq){if(!sndOn())return;try{const a=ctx(),n=Math.floor(a.sampleRate*d),buf=a.createBuffer(1,n,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=freq||1200;g.gain.value=vol||.12;s.connect(f).connect(g).connect(a.destination);s.start()}catch(e){}}
const SFX={
  laser:()=>tone(1100,.11,'square',.03,.3),
  boom:()=>{noise(.4,.16,900);tone(140,.3,'sawtooth',.05,.35)},
  coin:()=>{tone(988,.07,'square',.035);tone(1319,.16,'square',.035,1,.06)},
  hit:()=>{tone(220,.28,'sawtooth',.07,.45);noise(.15,.08,600)},
  flap:()=>tone(480,.09,'triangle',.05,1.7),
  slash:()=>noise(.13,.1,4000),
  power:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.13,'triangle',.06,1,i*.06)),
  win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',.07,1,i*.09)),
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.3,'triangle',.07,1,i*.17)),
  combo:n=>tone(440*Math.pow(2,Math.min(n,24)/12),.14,'triangle',.05),
  egg:()=>[0,1,2].forEach(i=>noise(.06,.1,2500+i*400)),
  crit:()=>{tone(1568,.1,'square',.05);tone(2093,.2,'square',.05,1,.08);noise(.25,.12,2000)}
};

/* ================= PROFILE ================= */
const PK='bloom-arcade-v1';
const P0=()=>({petals:0,earned:0,ok:0,maxCombo:0,plays:{},best:{},ach:{},pets:{},pet:'',daily:{date:'',done:false},dailyCount:0});
let P=P0();try{const r=localStorage.getItem(PK);if(r)P=Object.assign(P0(),JSON.parse(r))}catch(e){}
const psave=()=>{try{localStorage.setItem(PK,JSON.stringify(P))}catch(e){}};

const PETS=[
 ['🐣','Gà con','Chick',0],['🐰','Thỏ con','Bunny',0],['🐱','Mèo mướp','Kitten',0],['🐶','Cún con','Puppy',0],['🐹','Chuột hamster','Hamster',0],['🐸','Ếch xanh','Froggy',0],['🐢','Rùa con','Turtle',0],['🐞','Bọ rùa','Ladybird',0],
 ['🦊','Cáo lửa','Fox',1],['🐼','Gấu trúc','Panda',1],['🐨','Gấu koala','Koala',1],['🦉','Cú thông thái','Owl',1],['🐧','Chim cánh cụt','Penguin',1],['🦋','Bướm hồng','Butterfly',1],['🦔','Nhím con','Hedgehog',1],['🐙','Bạch tuộc','Octopus',1],
 ['🦄','Kỳ lân','Unicorn',2],['🐉','Rồng xanh','Dragon',2],['🦚','Chim công','Peacock',2],['🦩','Hồng hạc','Flamingo',2],['🐳','Cá voi','Whale',2],['🦜','Vẹt sặc sỡ','Parrot',2],
 ['🌟','Sao may mắn','Lucky star',3],['🧚','Tiên hoa','Flower fairy',3]];
const RAR=[['Thường','Common','#8a9aa8'],['Hiếm','Rare','#3d8be0'],['Sử thi','Epic','#9b4fd6'],['Huyền thoại','Legendary','#e0a100']];
const EGG=60;
const RANKS=[[0,'🌰','Hạt giống','Seed'],[25,'🌱','Mầm non','Sprout'],[80,'🌿','Chồi xanh','Shoot'],[200,'🌷','Nụ hoa','Bud'],[450,'🌸','Hoa nở','Bloom'],[900,'💐','Bó hoa','Bouquet'],[1600,'👑','Huyền thoại','Legend']];
const rankOf=n=>{let k=0;RANKS.forEach((r,i)=>{if(n>=r[0])k=i});return k};
const nPlays=()=>Object.values(P.plays).reduce((a,b)=>a+b,0);
const ACH=[
 ['first','🎮','Ván đầu tiên','First game','Hoàn thành một ván bất kỳ','Finish any game',()=>nPlays()>=1],
 ['c5','🔥','Khởi động','Warming up','Đạt combo 5','Reach a 5 combo',()=>P.maxCombo>=5],
 ['c10','☄️','Bốc lửa','On fire','Đạt combo 10','Reach a 10 combo',()=>P.maxCombo>=10],
 ['c25','🌋','Không thể cản','Unstoppable','Đạt combo 25','Reach a 25 combo',()=>P.maxCombo>=25],
 ['p100','🌸','Túi cánh hoa','Petal pocket','Kiếm tổng cộng 100 cánh hoa','Earn 100 petals in total',()=>P.earned>=100],
 ['p1000','💐','Đại phú hoa','Petal tycoon','Kiếm tổng cộng 1.000 cánh hoa','Earn 1,000 petals in total',()=>P.earned>=1000],
 ['x5','🧭','Nhà thám hiểm','Explorer','Chơi 5 trò khác nhau','Play 5 different games',()=>Object.keys(P.plays).length>=5],
 ['x15','🗺️','Dân chơi thứ thiệt','Globetrotter','Chơi 15 trò khác nhau','Play 15 different games',()=>Object.keys(P.plays).length>=15],
 ['daily','📅','Chăm chỉ mỗi ngày','Daily player','Hoàn thành thử thách hôm nay','Complete a daily challenge',()=>P.dailyCount>=1],
 ['pet1','🥚','Người nuôi thú','Pet keeper','Ấp quả trứng đầu tiên','Hatch your first egg',()=>Object.keys(P.pets).length>=1],
 ['pet10','🏡','Sở thú mini','Mini zoo','Sưu tầm 10 thú cưng khác nhau','Collect 10 different pets',()=>Object.keys(P.pets).length>=10],
 ['blast','🚀','Phi công át chủ bài','Ace pilot','Đạt 3.000 điểm trong Bắn thiên thạch','Score 3,000 in Word blaster',()=>(P.best.blast||0)>=3000],
 ['flap','🐝','Ong chăm chỉ','Busy bee','Bay qua 15 cổng đúng trong một ván','Fly through 15 right gates in one game',()=>(P.best.flap||0)>=15],
 ['ninja','🥷','Ninja chữ','Word ninja','Chém đúng 30 từ trong một ván','Slice 30 right words in one game',()=>(P.best.ninja||0)>=30],
 ['boss','🐲','Diệt rồng','Dragon slayer','Hạ gục Rồng C1','Defeat the C1 Dragon',()=>(P.best.boss||0)>=5],
 ['legend','👑','Vận may huyền thoại','Legendary luck','Ấp được thú cưng Huyền thoại','Hatch a Legendary pet',()=>PETS.some(x=>x[3]===3&&P.pets[x[0]])]];

/* ================= HUB: combo, petals, badges ================= */
const css=document.createElement('style');css.textContent=`
.arc-hub{margin:6px 0 18px;background:linear-gradient(135deg,var(--rose2),var(--lav));padding:18px}
.hub-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.hub-stat{background:var(--card);border-radius:18px;padding:10px 14px;display:flex;gap:10px;align-items:center}
.hub-stat i{font-style:normal;font-size:30px;line-height:1}
.hub-stat b{display:block;font-family:"Baloo 2",sans-serif;font-size:24px;line-height:1.1}
.hub-stat small{display:block;color:var(--soft);font-size:13.5px;font-weight:600;line-height:1.25}
.hub-stat .mini{height:6px;border-radius:6px;background:var(--rose2);overflow:hidden;margin-top:4px}.hub-stat .mini i{display:block;height:100%;background:var(--rose)}
.hub-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:12px;margin-top:12px}
@media(max-width:760px){.hub-row{grid-template-columns:1fr}}
.hub-box{background:var(--card);border-radius:18px;padding:12px 14px}
.hub-box h4{margin:0 0 6px;font-family:"Baloo 2",sans-serif;font-size:19px}
.hub-daily{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.hub-daily .big{font-size:44px;line-height:1}
.hub-daily.done{outline:3px solid var(--ok)}
.pets{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:4px;margin-top:8px}
@media(max-width:900px){.pets{grid-template-columns:repeat(8,minmax(0,1fr))}}
.pets button{min-height:0;height:auto;aspect-ratio:1;padding:0;border-radius:12px;background:var(--bg);font-size:22px;color:var(--ink);border:2px solid transparent;display:grid;place-items:center}
.pets button.lock{filter:grayscale(1) opacity(.35);cursor:default}
.pets button.on{border-color:var(--rose);background:var(--rose2)}
.ach{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:8px;margin-top:10px}
.ach div{display:flex;gap:10px;align-items:center;background:var(--card);border-radius:14px;padding:8px 10px;font-size:15px;line-height:1.3}
.ach div i{font-style:normal;font-size:26px}.ach div.lock{opacity:.45;filter:grayscale(1)}
.ach small{display:block;color:var(--soft);font-weight:600}
#arcCombo{position:fixed;left:16px;bottom:16px;z-index:40;background:linear-gradient(135deg,#ff6f96,#8f6ef0);color:#fff;border-radius:999px;padding:6px 16px 6px 8px;display:flex;gap:8px;align-items:center;font-family:"Baloo 2",sans-serif;box-shadow:0 6px 20px rgba(120,40,90,.35);transition:transform .2s,opacity .2s;pointer-events:none}
#arcCombo.off{opacity:0;transform:translateY(30px)}
#arcCombo .pt{font-size:30px;line-height:1;background:#ffffff33;border-radius:50%;width:42px;height:42px;display:grid;place-items:center}
#arcCombo b{font-size:26px;line-height:1}#arcCombo small{font-size:13px;opacity:.9;display:block;line-height:1}
#arcCombo.bump{animation:cbump .3s}@keyframes cbump{40%{transform:scale(1.18)}}
#arcCombo.hot{background:linear-gradient(135deg,#ff8a00,#e52e71)}
.pfloat{position:fixed;z-index:62;pointer-events:none;font:800 18px "Baloo 2",sans-serif;color:#d93a66;text-shadow:0 1px 0 #fff;animation:pfl .9s ease-out forwards;transform:translate(-50%,0)}
@keyframes pfl{to{transform:translate(-50%,-46px);opacity:0}}
.mstone{position:fixed;left:50%;top:38%;z-index:63;pointer-events:none;transform:translate(-50%,-50%);font:800 clamp(34px,7vw,64px)/1 "Baloo 2",sans-serif;color:#fff;-webkit-text-stroke:2px #d93a66;text-shadow:0 6px 0 #8f6ef0,0 10px 30px rgba(0,0,0,.25);white-space:nowrap;animation:mst 1.3s ease-out forwards;text-align:center}
.mstone small{display:block;font-size:.42em;-webkit-text-stroke:0;color:#fff;text-shadow:0 2px 0 #d93a66}
@keyframes mst{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}18%{transform:translate(-50%,-50%) scale(1.15);opacity:1}30%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-80%) scale(1);opacity:0}}
.conf{position:fixed;top:-12px;width:10px;height:14px;z-index:62;pointer-events:none;animation:cf var(--t) linear forwards}
@keyframes cf{to{transform:translate(var(--x),110vh) rotate(var(--r))}}
.eggm{position:fixed;inset:0;z-index:80;background:rgba(40,10,40,.55);display:grid;place-items:center;padding:20px}
.eggm>div{background:var(--card);border-radius:28px;padding:28px;text-align:center;max-width:360px;width:100%}
.eggm .e{font-size:110px;line-height:1.1;display:inline-block}
.eggm .e.wob{animation:wob .25s ease-in-out infinite}@keyframes wob{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
.eggm .e.rev{animation:rev .6s ease-out}@keyframes rev{0%{transform:scale(.2) rotate(-30deg)}70%{transform:scale(1.25)}100%{transform:scale(1)}}
.eggm .rar{display:inline-block;border-radius:999px;padding:2px 14px;color:#fff;font-weight:800;margin:6px 0}
.gpick button[data-cat=arcade]{background:linear-gradient(135deg,var(--card),var(--rose2))}
.newb.hot{background:linear-gradient(90deg,#ff8a00,#e52e71)}
/* canvas games */
.arc-q{min-height:56px;background:var(--lav);border-radius:18px;padding:10px 16px;margin-bottom:10px;font-size:20px;line-height:1.35;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}
.arc-q b{font-family:"Baloo 2",sans-serif;font-size:24px;color:var(--rose)}
.arc-q .arc-k{font-size:15px;font-weight:700;color:var(--soft)}
.arc-q .tr{flex-basis:100%;margin:0}
.arc-wrap{position:relative;border-radius:22px;overflow:hidden;box-shadow:0 4px 0 var(--line)}
.arc-wrap canvas{display:block;width:100%;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}
.arc-help{margin:8px 2px 0;font-size:14.5px}
.arc-end .chips{margin-top:8px}.arc-end .chips span{background:var(--lav);border-radius:14px;padding:3px 10px;font-size:15px}
/* boss */
.boss{border-radius:22px;padding:14px 16px 16px;position:relative;overflow:hidden;color:#2a1030;transition:filter .2s}
.boss.flash{animation:bflash .35s}@keyframes bflash{30%{filter:brightness(1.6) saturate(.5)}}
.boss.shk{animation:shake .35s}
.bhead{display:flex;justify-content:space-between;font-weight:800;font-size:15px}
.bfield{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:10px;margin-top:6px}
.ent{text-align:center;position:relative}
.ent .emo{font-size:clamp(64px,10vw,92px);line-height:1.15;display:inline-block;animation:bob 2.2s ease-in-out infinite}
.ent.mon .emo{font-size:clamp(84px,14vw,130px);animation-duration:1.7s}
.ent .emo.lunge{animation:lunge .4s ease}.ent.mon .emo.lunge{animation:lungeL .4s ease}
.ent .emo.ouch{animation:ouch .4s ease}
@keyframes bob{50%{transform:translateY(-8px)}}
@keyframes lunge{40%{transform:translateX(60px) scale(1.1)}}
@keyframes lungeL{40%{transform:translateX(-60px) scale(1.1)}}
@keyframes ouch{20%{transform:translateX(10px) rotate(8deg);filter:brightness(2) sepia(1) hue-rotate(-50deg) saturate(5)}60%{transform:translateX(-8px)}}
.ent .emo.dead{animation:die .8s forwards}@keyframes die{to{transform:scale(.2) rotate(200deg);opacity:0}}
.bhp{height:14px;border-radius:9px;background:#ffffff99;overflow:hidden;margin:6px auto 4px;max-width:200px;border:2px solid #ffffffcc}
.bhp i{display:block;height:100%;background:linear-gradient(90deg,#2fae86,#7fdba8);transition:width .4s}
.ent.mon .bhp i{background:linear-gradient(90deg,#d93a66,#ff8aa8)}
.ent b{font-family:"Baloo 2",sans-serif;font-size:18px}.ent span{font-size:14px;font-weight:700}
.bvs{font:800 28px "Baloo 2",sans-serif;color:#fff;text-shadow:0 2px 0 #d93a66;padding-bottom:40px}
.batk{margin-top:10px;font-size:14px;font-weight:700}
.batk .tbar2{background:#ffffff80;height:10px}.batk .tbar2 i{background:linear-gradient(90deg,#ff9f1c,#d93a66)}
.bdmg{position:absolute;font:800 30px "Baloo 2",sans-serif;pointer-events:none;animation:bdm 1s ease-out forwards;text-shadow:0 2px 0 #fff;white-space:nowrap;transform:translateX(-50%)}
.bdmg.crit{font-size:42px;color:#e0a100;-webkit-text-stroke:1px #7a4a00}
@keyframes bdm{0%{transform:translate(-50%,0) scale(.6)}20%{transform:translate(-50%,-10px) scale(1.2)}100%{transform:translate(-50%,-70px);opacity:0}}
.bbeam{position:absolute;left:20%;top:40%;font-size:60px;pointer-events:none;animation:beam .6s ease-in forwards}
@keyframes beam{to{left:72%;transform:scale(2) rotate(360deg);opacity:.2}}
.bact{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}
.bact button{min-height:44px}
.bult{position:relative;overflow:hidden}.bult i{position:absolute;left:0;top:0;bottom:0;background:#ffffff44;pointer-events:none}
.bult.ready{animation:pulse 1s infinite;background:linear-gradient(90deg,#ff8a00,#e52e71)}
.bwin{background:#ffffffd9;border-radius:18px;padding:14px;margin-top:12px;text-align:center}
`;document.head.appendChild(css);

const comboEl=document.createElement('div');comboEl.id='arcCombo';comboEl.className='off';comboEl.setAttribute('aria-live','polite');document.body.appendChild(comboEl);
const curCard=()=>document.querySelector('#v-games > .card[id^="g-"]:not([hidden])');
const inGames=()=>location.hash==='#games';
let dailyId='';
const isDaily=()=>{const c=curCard();return c&&c.id==='g-'+dailyId};
const H={combo:0,
  at(el,pt){if(pt)return pt;if(el&&el.getBoundingClientRect){const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top}}return{x:innerWidth/2,y:innerHeight/2}},
  ok(el,pt){this.combo++;P.ok++;if(this.combo>P.maxCombo)P.maxCombo=this.combo;let n=1+Math.min(4,Math.floor(this.combo/5));if(isDaily())n*=2;P.petals+=n;P.earned+=n;
    const p=this.at(el,pt);pfloat(p.x,p.y,'+'+n+' 🌸');comboDraw(true);
    if([5,10,15,20,30,40,50,75,100].includes(this.combo))milestone(this.combo);
    psave();checkAch();statsDraw()},
  bad(){if(this.combo>=5){const c=this.combo;pfloat(innerWidth/2,innerHeight*.45,L('Mất combo x','Combo lost x')+c)}this.combo=0;comboDraw()}};
function pfloat(x,y,t){const s=document.createElement('span');s.className='pfloat';s.textContent=t;s.style.left=x+'px';s.style.top=y+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),950)}
function comboDraw(bump){const c=H.combo;comboEl.className=(c>=2&&inGames()?'':'off')+(c>=10?' hot':'');comboEl.innerHTML=`<span class="pt">${P.pet||'🔥'}</span><span><b>x${c}</b><small>combo${H.combo>=5?' · 🌸×'+(1+Math.min(4,Math.floor(c/5))):''}</small></span>`;if(bump&&!RM){comboEl.classList.remove('bump');void comboEl.offsetWidth;comboEl.classList.add('bump')}}
function confetti(n){if(RM)return;const cols=['#ff7c9e','#b79bff','#ffd36b','#6fd3a8','#8fc3ff'];for(let i=0;i<n;i++){const p=document.createElement('i');p.className='conf';p.style.cssText=`left:${Math.random()*100}vw;background:${cols[i%5]};--x:${rand(-120,120)}px;--r:${rand(200,900)}deg;--t:${rand(1.4,2.6)}s;border-radius:${Math.random()<.5?'50%':'2px'}`;document.body.appendChild(p);setTimeout(()=>p.remove(),2700)}}
function milestone(c){const t=c>=30?L('Huyền thoại!','Legendary!'):c>=20?L('Không thể cản!','Unstoppable!'):c>=15?L('Siêu đỉnh!','Superb!'):c>=10?L('Bốc lửa!','On fire!'):L('Tuyệt vời!','Awesome!');
  const m=document.createElement('div');m.className='mstone';m.innerHTML=`${t}<small>combo x${c} 🔥</small>`;document.body.appendChild(m);setTimeout(()=>m.remove(),1350);confetti(c>=10?60:30);SFX.win()}
document.addEventListener('bloom:ok',e=>{const el=e.detail;if(!el||!el.closest||!el.closest('#v-games')||el.tagName==='H3')return;H.ok(el)});
document.addEventListener('bloom:bad',e=>{const el=e.detail;if(!el||!el.closest||!el.closest('#v-games'))return;H.bad()});
addEventListener('hashchange',()=>comboDraw());

function checkAch(){const got=[];ACH.forEach(a=>{if(!P.ach[a[0]]&&a[6]()){P.ach[a[0]]=today();P.petals+=20;P.earned+=20;got.push(a)}});
  if(got.length){psave();got.forEach((a,i)=>setTimeout(()=>{const m=document.createElement('div');m.className='mstone';m.style.top='30%';m.innerHTML=`${a[1]} ${L(a[2],a[3])}<small>${L('Huy hiệu mới · +20 🌸','New badge · +20 🌸')}</small>`;document.body.appendChild(m);setTimeout(()=>m.remove(),1350);SFX.win();confetti(40)},i*1500));hubDraw()}}

/* daily challenge + finished hook */
function finished(k){P.plays[k]=(P.plays[k]||0)+1;let bonus=10;
  if(k===dailyId&&!(P.daily.date===today()&&P.daily.done)){P.daily={date:today(),done:true};P.dailyCount++;bonus+=50;setTimeout(()=>{const m=document.createElement('div');m.className='mstone';m.innerHTML=`📅 ${L('Xong thử thách!','Challenge done!')}<small>+50 🌸</small>`;document.body.appendChild(m);setTimeout(()=>m.remove(),1350);confetti(50);SFX.win()},500)}
  P.petals+=bonus;P.earned+=bonus;setTimeout(()=>pfloat(innerWidth/2,innerHeight*.6,'+'+bonus+' 🌸'),300);psave();checkAch();hubDraw()}

/* hub panel */
const hub=document.createElement('div');hub.className='card arc-hub';hub.id='arcHub';
$('#gcat').before(hub);
function statsDraw(){const el=$('#hubStats');if(!el)return;const k=rankOf(P.ok),r=RANKS[k],nx=RANKS[k+1],pc=nx?Math.round((P.ok-r[0])/(nx[0]-r[0])*100):100;
  el.innerHTML=`<div class="hub-stat"><i>🌸</i><span><b>${fmtN(P.petals)}</b><small>${L('cánh hoa để ấp trứng','petals to hatch eggs')}</small></span></div>
  <div class="hub-stat"><i>${r[1]}</i><span style="flex:1"><b>${L(r[2],r[3])}</b><small>${nx?L(`${P.ok}/${nx[0]} câu đúng để lên ${nx[2]}`,`${P.ok}/${nx[0]} right answers to ${nx[3]}`):L('Hạng cao nhất!','Top rank!')}</small><span class="mini"><i style="width:${pc}%"></i></span></span></div>
  <div class="hub-stat"><i>🔥</i><span><b>${P.maxCombo}</b><small>${L('combo cao nhất','best combo')}</small></span></div>
  <div class="hub-stat"><i>🏅</i><span><b>${Object.keys(P.ach).length}/${ACH.length}</b><small>${L('huy hiệu','badges')}</small></span></div>`}
function hubDraw(){const dg=G[dailyId],done=P.daily.date===today()&&P.daily.done,btn=document.querySelector(`#gpick button[data-g="${dailyId}"]`);
  const dname=btn?btn.querySelector('b').textContent.replace(/\s*(Mới|New|Hot)\s*$/,''):dailyId,have=Object.keys(P.pets).length;
  hub.innerHTML=`<div class="hub-stats" id="hubStats"></div>
  <div class="hub-row">
   <div class="hub-box hub-daily ${done?'done':''}"><span class="big">${dg?dg.icon:'🎲'}</span><div style="flex:1;min-width:160px"><h4>📅 ${L('Thử thách hôm nay','Today’s challenge')}</h4><b>${esc(dname)}</b><div class="muted" style="font-size:14.5px">${done?L('Đã hoàn thành ✓ Quay lại vào ngày mai nhé!','Done ✓ Come back tomorrow!'):L('Cánh hoa ×2 khi chơi trò này, +50 🌸 khi xong một ván','Double petals in this game, +50 🌸 when you finish a round')}</div></div>${done?'':`<button id="hubGo">${L('Chơi ngay','Play now')}</button>`}</div>
   <div class="hub-box"><div class="row" style="justify-content:space-between"><h4 style="margin:0">🥚 ${L('Ấp trứng thú cưng','Pet eggs')} <span class="muted" style="font-size:14px">${have}/${PETS.length}</span></h4><button id="hubEgg" ${P.petals<EGG?'disabled':''}>${L('Ấp trứng','Hatch')} · ${EGG} 🌸</button></div>
   <div class="muted" style="font-size:14.5px">${L('Chạm vào thú cưng đã có để chọn làm bạn đồng hành: nó cổ vũ combo và ra trận trong Đánh boss.','Tap a pet you own to make it your buddy: it cheers your combos and fights in Boss battle.')}</div>
   <div class="pets">${PETS.map(p=>`<button data-pet="${p[0]}" class="${P.pets[p[0]]?(P.pet===p[0]?'on':''):'lock'}" title="${P.pets[p[0]]?esc(L(p[1],p[2]))+' · '+L(RAR[p[3]][0],RAR[p[3]][1]):'?'}" aria-label="${P.pets[p[0]]?esc(L(p[1],p[2])):L('Chưa có','Locked')}">${P.pets[p[0]]?p[0]:'❔'}</button>`).join('')}</div></div>
  </div>
  <details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">🏅 ${L('Bộ sưu tập huy hiệu','Badge collection')} (${Object.keys(P.ach).length}/${ACH.length})</summary><div class="ach">${ACH.map(a=>`<div class="${P.ach[a[0]]?'':'lock'}"><i>${a[1]}</i><span><b>${L(a[2],a[3])}</b><small>${L(a[4],a[5])}</small></span></div>`).join('')}</div></details>`;
  statsDraw()}
hub.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='hubGo'){const all=$('#gcat button[data-c="all"]');if(all)all.click();const b=document.querySelector(`#gpick button[data-g="${dailyId}"]`);if(b){b.click();b.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}}
  if(t.id==='hubEgg')hatch();
  if(t.dataset.pet&&P.pets[t.dataset.pet]){P.pet=P.pet===t.dataset.pet?'':t.dataset.pet;psave();hubDraw();comboDraw()}});
function hatch(){if(P.petals<EGG)return;P.petals-=EGG;const r=Math.random(),rar=r<.04?3:r<.16?2:r<.46?1:0,pet=pick(PETS.filter(p=>p[3]===rar)),dup=!!P.pets[pet[0]];
  if(dup){P.petals+=15}else P.pets[pet[0]]=1;if(!P.pet)P.pet=pet[0];psave();
  const m=document.createElement('div');m.className='eggm';m.innerHTML=`<div role="dialog" aria-modal="true"><div class="e wob">🥚</div><p class="muted">${L('Trứng đang nở…','Hatching…')}</p></div>`;document.body.appendChild(m);SFX.egg();
  setTimeout(()=>{SFX.egg()},450);setTimeout(()=>{SFX.win();confetti(rar>=2?80:35);
    m.firstChild.innerHTML=`<div class="e rev">${pet[0]}</div><h3 style="margin:4px 0">${esc(L(pet[1],pet[2]))}</h3><span class="rar" style="background:${RAR[rar][2]}">${L(RAR[rar][0],RAR[rar][1])}</span><p class="muted">${dup?L('Bạn đã có bé này rồi, nhận lại 15 🌸.','You already have this one: 15 🌸 back.'):L('Thú cưng mới đã vào bộ sưu tập!','A new pet joins your collection!')}</p><div class="row" style="justify-content:center"><button data-close>${L('Tuyệt!','Yay!')}</button>${P.petals>=EGG?`<button class="soft" data-again>${L('Ấp tiếp','Hatch again')}</button>`:''}</div>`;
    checkAch();hubDraw()},1300);
  m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b&&e.target!==m)return;if(b&&b.dataset.again!==undefined){m.remove();return hatch()}if(b||e.target===m)m.remove()})}

/* ================= helpers for games ================= */
const WORDS=VOC.filter(v=>/^[a-z][a-z-]*$/i.test(v.w)&&v.w.length>=4&&v.w.length<=12&&v.vi&&v.en&&v.vi.length<=46);
const mean=v=>L(v.vi,v.en);
function vRound(n,maxLen){const T=WORDS.filter(v=>v.w.length<=maxLen),t=pick(T),same=T.filter(v=>v.pos===t.pos),ds=[];let g=0;
  while(ds.length<n-1&&g++<300){const d=pick(same.length>30?same:T);if(d!==t&&!ds.includes(d)&&d.vi!==t.vi&&d.w!==t.w)ds.push(d)}return{t,opts:shuffle([t,...ds])}}
const KD={};addEventListener('keydown',e=>{KD[e.key]=true});addEventListener('keyup',e=>{KD[e.key]=false});addEventListener('blur',()=>{for(const k in KD)KD[k]=false});
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const FONT='"Quicksand","Nunito",system-ui,sans-serif',BFONT='"Baloo 2",system-ui,sans-serif';
function pill(c,x,y,text,o){o=o||{};c.font=`700 ${o.size||16}px ${FONT}`;const w=c.measureText(text).width+(o.pad||12)*2,h=o.h||32,ax=o.right?x-w:x-w/2;rr(c,ax,y-h/2,w,h,h/2);c.fillStyle=o.bg||'#fff';c.fill();if(o.stroke){c.lineWidth=o.lw||3;c.strokeStyle=o.stroke;c.stroke()}c.fillStyle=o.fg||'#3a1430';c.textAlign='center';c.textBaseline='middle';c.fillText(text,ax+w/2,y+1);return w}
function emoji(c,e,x,y,size,rot){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.font=`${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(e,0,0);c.restore()}
const endChips=list=>list.length?`<p class="muted" style="margin:10px 0 4px">${L('Từ bạn vừa gặp','Words from this round')}:</p><div class="chips">${list.slice(-12).map(v=>`<span><b>${esc(v.w)}</b> · ${esc(mean(v))}</span>`).join('')}</div>`:'';

function canvasBase(extra){return Object.assign({
  mount(help){const id=this.id;this.area().innerHTML=`<div class="arc-q" id="${id}Top"></div><div class="arc-wrap" id="${id}W"><canvas id="${id}C"></canvas></div><p class="muted arc-help">${help}</p>`;
    this.wrap=$('#'+id+'W');this.cv=$('#'+id+'C');this.ctx=this.cv.getContext('2d');this.W=this.H=0;this.resize();this.parts=[];this.fl=[];this.shk=0;this.time=0;
    if(window.ResizeObserver){this._ro=new ResizeObserver(()=>this.resize());this._ro.observe(this.wrap)}this.bindPointer()},
  resize(){const w=Math.round(Math.max(280,this.wrap.clientWidth||600)),h=Math.round(clamp(w*.6,380,500)),d=Math.min(2,devicePixelRatio||1);if(w===this.W&&h===this.H)return;
    const ow=this.W,oh=this.H;this.W=w;this.H=h;this.cv.width=w*d;this.cv.height=h*d;this.cv.style.height=h+'px';this.ctx.setTransform(d,0,0,d,0,0);if(ow&&this.onResize)this.onResize(w/ow,h/oh)},
  run(){cancelAnimationFrame(this.raf);let last=performance.now();const f=t=>{if(!this.on)return;const dt=Math.min(.05,(t-last)/1000);last=t;this.time+=dt;if(this.shk>0)this.shk-=dt;this.update(dt);this.stepFx(dt);const c=this.ctx;c.save();if(this.shk>0&&!RM)c.translate(rand(-7,7),rand(-7,7));this.render(c);this.drawFx(c);c.restore();this.raf=requestAnimationFrame(f)};this.raf=requestAnimationFrame(f)},
  stop(){cancelAnimationFrame(this.raf);if(this._ro){this._ro.disconnect();this._ro=null}this.timers.forEach(t=>{clearInterval(t);clearTimeout(t)});this.timers=[];this.on=false},
  top(h){const el=$('#'+this.id+'Top');if(el)el.innerHTML=h},
  pt(e){const r=this.cv.getBoundingClientRect();return{x:(e.clientX-r.left)*this.W/r.width,y:(e.clientY-r.top)*this.H/r.height}},
  scr(x,y){const r=this.cv.getBoundingClientRect();return{x:r.left+x*r.width/this.W,y:r.top+y*r.height/this.H}},
  bindPointer(){const c=this.cv;c.addEventListener('pointerdown',e=>{if(!this.on)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}this.down=true;if(this.pdown)this.pdown(this.pt(e),e)});
    c.addEventListener('pointermove',e=>{if(!this.on)return;if(this.pmove)this.pmove(this.pt(e),this.down,e)});const up=()=>{this.down=false;if(this.pup)this.pup()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up)},
  burst(x,y,col,n,sp,g){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=rand(.3,1)*(sp||220);this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.4,.9),m:1,c:Array.isArray(col)?pick(col):col,s:rand(2,5),g:g===undefined?300:g})}},
  float(x,y,t,col,size){this.fl.push({x,y,t,c:col||'#fff',s:size||18,life:1.3,m:1.3})},
  stepFx(dt){this.parts=this.parts.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;return p.life>0});this.fl=this.fl.filter(f=>{f.life-=dt;f.y-=34*dt;return f.life>0})},
  drawFx(c){this.parts.forEach(p=>{c.globalAlpha=clamp(p.life*1.6,0,1);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill()});c.globalAlpha=1;
    this.fl.forEach(f=>{c.globalAlpha=clamp(f.life/.4,0,1);c.font=`800 ${f.s}px ${BFONT}`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='rgba(30,10,40,.75)';const x=clamp(f.x,c.measureText(f.t).width/2+6,this.W-c.measureText(f.t).width/2-6);c.strokeText(f.t,x,f.y);c.fillStyle=f.c;c.fillText(f.t,x,f.y)});c.globalAlpha=1},
  banner(c,t,sub,a){if(a<=0)return;c.globalAlpha=clamp(a,0,1);c.font=`800 ${Math.min(54,this.W/9)}px ${BFONT}`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=8;c.strokeStyle='#d93a66';c.strokeText(t,this.W/2,this.H*.4);c.fillStyle='#fff';c.fillText(t,this.W/2,this.H*.4);
    if(sub){c.font=`700 18px ${FONT}`;c.lineWidth=5;c.strokeStyle='rgba(40,10,40,.8)';c.strokeText(sub,this.W/2,this.H*.4+40);c.fillStyle='#fff';c.fillText(sub,this.W/2,this.H*.4+40)}c.globalAlpha=1},
  endGame(key,score,html,xp){if(score>(P.best[key]||0)){P.best[key]=score;psave()}SFX.lose();H.bad();this.finish(html,xp)}
},extra)}

/* registration (arcade games go first in the list) */
const REG=[];
function arcReg(id,cat,icon,name,sub,desc,obj){const en=B.lang()==='en',at=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
  const b=document.createElement('button');b.dataset.g=id;b.dataset.cat=cat;b.setAttribute('aria-pressed','false');
  const nv=`${name[0]} <em class="newb hot">Hot</em>`,ne=`${name[1]} <em class='newb hot'>Hot</em>`;
  b.innerHTML=`<i aria-hidden="true">${icon}</i><b data-vi="${at(nv)}" data-en="${at(ne)}">${en?ne:nv}</b><span data-vi="${at(sub[0])}" data-en="${at(sub[1])}">${en?sub[1]:sub[0]}</span>`;REG.push(b);
  const c=document.createElement('div');c.className='card gcard';c.id='g-'+id;c.dataset.game=id;c.hidden=true;
  c.innerHTML=`<div class="row ghead"><h3 style="margin:0" data-vi="${at(name[0])}" data-en="${at(name[1])}">${en?name[1]:name[0]}</h3><div class="row" id="${id}Hud" style="gap:6px"></div></div><div id="${id}A"></div>`;
  $('#v-games').appendChild(c);G[id]=gameBase(id,Object.assign({icon,desc},obj));G[id].intro()}

/* ================= 1. WORD BLASTER ================= */
arcReg('blast','arcade','🚀',['Bắn thiên thạch chữ','Word blaster'],['Lái tàu, bắn trúng từ đúng nghĩa','Steer and blast the right word'],
['Một nghĩa hiện ở phía trên, còn thiên thạch mang chữ đang rơi xuống. Lái tàu và bắn đúng thiên thạch mang từ có nghĩa đó! Bắn nhầm, hoặc để từ đúng rơi xuống đất, bạn mất một trái tim. Bắn trúng liên tiếp để nhân điểm, nhặt ngôi sao để có thêm tim, làm chậm thời gian hoặc ra-đa chỉ đường. Mỗi 5 đợt lên một cấp và thiên thạch rơi nhanh hơn.','A meaning appears at the top while word meteors fall. Steer your ship and blast the meteor carrying the word with that meaning! Hitting a wrong one, or letting the right one land, costs a heart. Chain hits to multiply your score, and grab stars for extra hearts, slow motion or a radar. Every 5 waves you level up and the meteors fall faster.'],
canvasBase({
 start(){this.stop();this.on=true;this.mount(L('Máy tính: di chuột để lái, bấm chuột hoặc phím cách để bắn (phím ← → cũng được). Điện thoại: chạm vào chỗ muốn bắn.','Computer: move the mouse to steer, click or press Space to fire (← → work too). Phone: tap where you want to shoot.'));
  this.s={hearts:3,score:0,wave:0,level:1,streak:0,ship:this.W/2,tx:this.W/2,rocks:[],bul:[],pw:[],cool:0,slow:0,radar:0,lvlT:0,next:0,fire:0,over:0,seen:[]};
  this.stars=Array.from({length:80},()=>({x:Math.random(),y:Math.random(),z:rand(.2,1)}));this.newWave();this.run()},
 onResize(fx){const s=this.s;s.ship*=fx;s.tx*=fx;s.rocks.forEach(r=>r.x*=fx);s.pw.forEach(p=>p.x*=fx)},
 newWave(){const s=this.s;s.wave++;s.next=0;if(s.wave>1&&(s.wave-1)%5===0){s.level++;s.lvlT=2.2;SFX.power()}
  const n=this.W<560?3:4,r=vRound(n,this.W<560?10:12),base=(this.H-90)/clamp(11.5-s.level*1.2,4,11.5);s.cur=r;
  s.rocks=r.opts.map((v,i)=>({x:this.W*(i+.5)/n+rand(-10,10),y:22+rand(0,40)+(i%2)*28,v,ok:v===r.t,vy:base*rand(.88,1.12),rot:rand(-.25,.25),dead:0,radar:s.radar>0}));if(s.radar>0)s.radar--;
  this.top(`<span class="arc-k">🎯 ${L('Bắn từ có nghĩa','Blast the word meaning')}</span><b>${esc(mean(r.t))}</b>`);this.hudDraw()},
 hudDraw(){const s=this.s;this.hud(hb('❤️',s.hearts)+hb(L('Cấp','Lv'),s.level)+hb('⭐',fmtN(s.score))+(s.streak>=3?hb('✖️',1+Math.min(4,Math.floor(s.streak/3))):''))},
 key(e){if(e.key===' '||e.key==='ArrowUp'){this.s.fire=1;return true}return e.key==='ArrowLeft'||e.key==='ArrowRight'},
 pdown(p,e){const s=this.s;s.tx=clamp(p.x,24,this.W-24);s.fire=e.pointerType==='mouse'?1:.35},
 pmove(p,d,e){if(e.pointerType==='mouse'||d)this.s.tx=clamp(p.x,24,this.W-24)},
 shoot(){const s=this.s;s.bul.push({x:s.ship,y:this.H-58});s.cool=.2;SFX.laser()},
 clearRocks(){this.s.rocks.forEach(r=>{if(!r.dead){r.dead=.001;r.puff=true;this.burst(r.x,r.y,'#b9a6e8',8,120,0)}})},
 hitRock(r){const s=this.s;if(r.ok){s.streak++;const mult=1+Math.min(4,Math.floor(s.streak/3)),pts=(100+(s.level-1)*25)*mult;s.score+=pts;r.dead=.001;
    this.burst(r.x,r.y,['#ffd36b','#ff7c9e','#fff','#b79bff'],34,320,60);this.clearRocks();this.float(r.x,r.y-24,'+'+pts,'#ffd36b',26);this.float(this.W/2,this.H-110,`${r.v.w} = ${mean(r.v)}`,'#fff',17);
    SFX.boom();SFX.coin();this.shk=.12;H.ok(null,this.scr(r.x,r.y));s.seen.push(r.v);speak([{t:r.v.w,v:'airy'}],.95);
    if(Math.random()<.32)s.pw.push({x:r.x,y:r.y,k:pick(['heart','slow','radar']),t:0});s.next=.7}
   else{r.dead=.001;r.bad=true;this.loseHeart(r.x,r.y,`✗ ${r.v.w} = ${mean(r.v)}`)}this.hudDraw()},
 loseHeart(x,y,msg){const s=this.s;s.hearts--;s.streak=0;this.burst(x,y,['#ff5c7a','#ffb3c1'],22,240);this.float(x,y-20,msg,'#ffb3c1',17);this.shk=.35;SFX.hit();H.bad();this.hudDraw();if(s.hearts<=0&&!s.over)s.over=1.1},
 update(dt){const s=this.s,W=this.W,H0=this.H;if(s.over){s.over-=dt;if(s.over<=0)return this.end();}
  this.stars.forEach(t=>{t.y+=t.z*dt*.05*(s.slow>0?.4:1);if(t.y>1)t.y-=1});
  if(KD.ArrowLeft)s.tx-=560*dt;if(KD.ArrowRight)s.tx+=560*dt;s.tx=clamp(s.tx,24,W-24);s.ship+=(s.tx-s.ship)*Math.min(1,dt*16);
  s.cool-=dt;if(s.slow>0)s.slow-=dt;if(s.lvlT>0)s.lvlT-=dt;
  if(s.fire>0){s.fire-=dt;if(s.cool<=0&&Math.abs(s.tx-s.ship)<10){this.shoot();s.fire=0}}
  if(Math.random()<.6)this.parts.push({x:s.ship+rand(-4,4),y:H0-14,vx:rand(-20,20),vy:rand(80,160),life:.3,c:pick(['#ffd36b','#ff8a5c','#fff']),s:rand(2,4),g:0});
  const sf=s.slow>0?.4:1;
  s.bul=s.bul.filter(b=>{b.y-=950*dt;if(b.y<-20)return false;
    for(const r of s.rocks){if(r.dead||s.over)continue;if(Math.abs(b.x-r.x)<(r.w||80)/2+3&&Math.abs(b.y-r.y)<20){this.hitRock(r);return false}}
    for(const p of s.pw){if(!p.got&&Math.hypot(b.x-p.x,b.y-p.y)<24){this.power(p);return false}}return true});
  s.rocks.forEach(r=>{if(r.dead){r.dead+=dt;return}r.y+=r.vy*dt*sf;r.rot+=dt*.2;
    if(r.y>H0-66&&!s.over){if(r.ok){r.dead=.001;r.bad=true;this.clearRocks();this.loseHeart(r.x,r.y,L('Đáp án: ','Answer: ')+r.v.w);s.seen.push(r.v);s.next=1.1}else{r.dead=.001;r.puff=true;this.burst(r.x,H0-60,'#b9a6e8',10,140)}}});
  s.rocks=s.rocks.filter(r=>!r.dead||r.dead<.5);
  s.pw=s.pw.filter(p=>{if(p.got)return false;p.y+=110*dt;p.t+=dt;if(Math.hypot(p.x-s.ship,p.y-(H0-40))<34){this.power(p);return false}return p.y<H0+20});
  if(s.next>0){s.next-=dt;if(s.next<=0&&!s.over)this.newWave()}
  else if(!s.over&&!s.rocks.some(r=>!r.dead))this.newWave()},
 power(p){const s=this.s;p.got=true;SFX.power();this.burst(p.x,p.y,['#ffd36b','#fff'],18,200,0);
  if(p.k==='heart'){s.hearts=Math.min(5,s.hearts+1);this.float(p.x,p.y,L('+1 tim 💖','+1 heart 💖'),'#ffb3c1',20)}
  if(p.k==='slow'){s.slow=7;this.float(p.x,p.y,L('Chậm lại ⏳','Slow-mo ⏳'),'#9fe3ff',20)}
  if(p.k==='radar'){s.radar=2;s.rocks.forEach(r=>r.radar=true);this.float(p.x,p.y,L('Ra-đa 📡','Radar 📡'),'#ffd36b',20)}this.hudDraw()},
 render(c){const s=this.s,W=this.W,H0=this.H;const g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#120a2a');g.addColorStop(1,s.slow>0?'#123a5c':'#3b1f5e');c.fillStyle=g;c.fillRect(-10,-10,W+20,H0+20);
  this.stars.forEach(t=>{c.globalAlpha=.4+t.z*.6*(.7+.3*Math.sin(this.time*3+t.x*40));c.fillStyle='#fff';c.fillRect(t.x*W,t.y*H0,t.z*2.2,t.z*2.2)});c.globalAlpha=1;
  c.fillStyle='rgba(255,124,158,.18)';c.beginPath();c.ellipse(W/2,H0+W*.9-40,W*1.1,W*.9,0,0,7);c.fill();
  c.strokeStyle='rgba(255,124,158,.55)';c.setLineDash([8,8]);c.lineWidth=2;c.beginPath();c.moveTo(0,H0-66);c.lineTo(W,H0-66);c.stroke();c.setLineDash([]);
  s.rocks.forEach(r=>{c.save();const a=r.dead?clamp(1-r.dead*2,0,1):1;c.globalAlpha=a;c.translate(r.x,r.y);if(r.dead&&r.bad)c.scale(1+r.dead,1+r.dead);
    c.font=`700 16px ${FONT}`;r.w=c.measureText(r.v.w).width+34;const w=r.w,h=40;
    c.save();c.rotate(r.rot*.2);rr(c,-w/2,-h/2,w,h,18);const rg=c.createLinearGradient(0,-h/2,0,h/2);rg.addColorStop(0,r.bad?'#ff6b86':'#8a6bc0');rg.addColorStop(1,r.bad?'#a3203c':'#4a2f73');c.fillStyle=rg;c.fill();
    if(r.radar&&r.ok&&!r.dead){c.lineWidth=4;c.strokeStyle=`rgba(255,211,107,${.6+.4*Math.sin(this.time*10)})`;c.stroke()}
    c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.arc(-w/2+12,-6,4,0,7);c.arc(w/2-14,8,3,0,7);c.fill();c.restore();
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(r.v.w,0,1);
    if(!r.dead){const tg=c.createLinearGradient(0,-h/2-26,0,-h/2);tg.addColorStop(0,'rgba(183,155,255,0)');tg.addColorStop(1,'rgba(183,155,255,.35)');c.fillStyle=tg;c.fillRect(-w/2+10,-h/2-26,w-20,26)}c.restore()});
  s.pw.forEach(p=>{c.save();c.translate(p.x,p.y);c.rotate(Math.sin(p.t*4)*.3);c.fillStyle='rgba(255,211,107,.35)';c.beginPath();c.arc(0,0,22+Math.sin(p.t*8)*3,0,7);c.fill();c.restore();emoji(c,p.k==='heart'?'💖':p.k==='slow'?'⏳':'📡',p.x,p.y,24)});
  c.strokeStyle='#ff7c9e';c.lineWidth=4;c.lineCap='round';s.bul.forEach(b=>{c.shadowColor='#ff7c9e';c.shadowBlur=10;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x,b.y+16);c.stroke()});c.shadowBlur=0;
  {const x=s.ship,y=H0-40,tl=(s.tx-s.ship)*.004;c.save();c.translate(x,y);c.rotate(clamp(tl,-.35,.35));
   c.fillStyle='rgba(255,180,90,.9)';c.beginPath();c.moveTo(-7,18);c.lineTo(0,30+Math.random()*10);c.lineTo(7,18);c.fill();
   c.fillStyle='#b79bff';c.beginPath();c.moveTo(-10,6);c.lineTo(-22,20);c.lineTo(-8,18);c.fill();c.beginPath();c.moveTo(10,6);c.lineTo(22,20);c.lineTo(8,18);c.fill();
   const bg=c.createLinearGradient(-12,0,12,0);bg.addColorStop(0,'#ffd0dc');bg.addColorStop(.5,'#fff');bg.addColorStop(1,'#ff9fb8');c.fillStyle=bg;c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(14,-8,11,18);c.lineTo(-11,18);c.quadraticCurveTo(-14,-8,0,-26);c.fill();
   c.fillStyle='#d93a66';c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(8,-17,9,-12);c.lineTo(-9,-12);c.quadraticCurveTo(-8,-17,0,-26);c.fill();
   c.fillStyle='#7fd3ff';c.strokeStyle='#4a2f73';c.lineWidth=2;c.beginPath();c.arc(0,-1,5.5,0,7);c.fill();c.stroke();c.restore()}
  if(s.slow>0){c.fillStyle='rgba(120,200,255,.08)';c.fillRect(0,0,W,H0)}
  this.banner(c,L('Cấp ','Level ')+s.level,L('Thiên thạch rơi nhanh hơn!','Meteors fall faster!'),s.lvlT>0?Math.min(1,s.lvlT):0)},
 end(){const s=this.s,best=Math.max(P.best.blast||0,s.score),rec=s.score>=best&&s.score>0;
  this.endGame('blast',s.score,`<div class="arc-end"><h3>${rec?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Tàu đã hạ cánh 🚀','Your ship has landed 🚀')}</h3><p>${L('Điểm','Score')}: <b>${fmtN(s.score)}</b> · ${L('đợt','waves')}: <b>${s.wave}</b> · ${L('cấp','level')}: <b>${s.level}</b> · ${L('kỷ lục','best')}: <b>${fmtN(best)}</b></p>${endChips(s.seen)}</div>`,clamp(5+s.wave,6,25))}
}));

/* ================= 2. BEE GATES ================= */
arcReg('flap','arcade','🐝',['Ong bay qua cổng','Bee gates'],['Vỗ cánh, bay qua cổng có đáp án đúng','Flap through the gate with the right answer'],
['Chạm màn hình (hoặc bấm phím cách) để chú ong vỗ cánh. Mỗi cột tổ ong có 3 cổng mang 3 đáp án: hãy bay qua đúng cổng! Câu hỏi có cả từ vựng lẫn ngữ pháp C1. Bay nhầm cổng, đâm vào tổ ong hay chạm đất đều mất một trái tim, và cột sau sẽ tới nhanh hơn.','Tap the screen (or press Space) to make the bee flap. Each honeycomb column has 3 gates with 3 answers: fly through the right one! Questions mix C1 vocabulary and grammar. Flying through a wrong gate, bumping the hive or hitting the ground costs a heart, and each column comes a little faster.'],
canvasBase({
 start(){this.stop();this.on=true;this.mount(L('Chạm, bấm chuột hoặc phím cách để vỗ cánh. Câu hỏi ở phía trên, đáp án ghi ở cổng.','Tap, click or press Space to flap. The question is above; the answers are on the gates.'));
  this.s={hearts:3,score:0,bee:{y:this.H*.42,vy:0},pipe:null,go:false,inv:0,T:4.6,n:0,dist:0,over:0,seen:[]};
  this.clouds=Array.from({length:5},()=>({x:Math.random(),y:rand(.05,.45),s:rand(.6,1.3)}));
  this.top(`<b>🐝 ${L('Chạm để bắt đầu bay!','Tap to start flying!')}</b>`);this.hudDraw();this.run()},
 onResize(fx,fy){const s=this.s;s.bee.y*=fy;if(s.pipe){s.pipe.x*=fx;this.layoutGaps(s.pipe)}},
 hudDraw(){const s=this.s;this.hud(hb('❤️',s.hearts)+hb('🍯',s.score))},
 key(e){if(e.key===' '||e.key==='ArrowUp'){this.flap();return true}},
 pdown(){this.flap()},
 flap(){const s=this.s;if(s.over)return;if(!s.go){s.go=true;this.spawn()}s.bee.vy=-this.H*1.0;SFX.flap();this.burst(this.W*.22-10,s.bee.y+6,'#fff8',4,60,0)},
 layoutGaps(p){const gh=clamp(this.H*.2,76,104),pl=this.H-34;p.gaps.forEach((g,i)=>{g.h=gh;g.y=pl*[.19,.5,.81][i]-gh/2})},
 spawn(){const s=this.s;s.n++;let q,opts,ok;
  if(Math.random()<.68){const r=vRound(3,12);opts=r.opts.map(v=>v.w);ok=r.t.w;s.cur=r.t;q=`<span class="arc-k">🐝 ${L('Bay qua cổng có từ nghĩa là','Fly through the word meaning')}</span><b>${esc(mean(r.t))}</b>`}
  else{const g=pick(GRAM);ok=g[1][0];opts=shuffle([ok,...shuffle(g[1].slice(1)).slice(0,2)]);s.cur=null;q=`<span style="font-weight:700">${esc(g[0]).replace('___','<b>_____</b>')}</span>${tr(esc(g[4]))}`}
  const p={x:this.W+30,w:66,gaps:opts.map(t=>({t,ok:t===ok})),res:null,pick:-1};this.layoutGaps(p);s.pipe=p;this.top(q);
  if(s.n>1)s.T=Math.max(2.5,s.T*.95)},
 resolve(i){const s=this.s,p=s.pipe;p.pick=i;const g=p.gaps[i],x=this.W*.22;
  if(g&&g.ok){p.res='ok';s.score++;SFX.coin();this.burst(x,s.bee.y,['#ffd36b','#f4b62a','#fff'],24,240);this.float(x+20,s.bee.y-30,'+1 🍯','#ffd36b',24);H.ok(null,this.scr(x,s.bee.y));if(s.cur){s.seen.push(s.cur);speak([{t:s.cur.w,v:'airy'}],.95)}}
  else{p.res='bad';const right=p.gaps.find(q=>q.ok).t;if(s.cur)s.seen.push(s.cur);this.hurt(L('Đáp án: ','Answer: ')+right)}this.hudDraw()},
 hurt(msg){const s=this.s;if(s.inv>0&&!msg)return;s.hearts--;s.inv=1.3;this.shk=.3;SFX.hit();H.bad();this.burst(this.W*.22,s.bee.y,['#ff5c7a','#fff'],16,220);if(msg)this.float(this.W/2,this.H*.3,msg,'#fff',19);this.hudDraw();if(s.hearts<=0&&!s.over)s.over=1.1},
 update(dt){const s=this.s,W=this.W,H0=this.H,bx=W*.22,r=15,b=s.bee;if(s.over){s.over-=dt;if(s.over<=0)return this.end()}
  this.clouds.forEach(c=>{c.x-=dt*.02*c.s;if(c.x<-.2)c.x=1.1});
  if(!s.go){b.y=H0*.42+Math.sin(this.time*3)*10;return}
  if(s.inv>0)s.inv-=dt;
  b.vy+=H0*3.3*dt;b.y+=b.vy*dt;if(b.y<r){b.y=r;b.vy=0}
  if(b.y>H0-34-r){b.y=H0-34-r;b.vy=-H0*.9;if(!s.over)this.hurt(L('Ui da, chạm đất!','Ouch, the ground!'))}
  const p=s.pipe;if(!p)return;const sp=(W-bx)/s.T;p.x-=sp*dt;s.dist+=sp*dt;
  if(!p.res&&bx+r>p.x&&bx-r<p.x+p.w){const inside=p.gaps.findIndex(g=>b.y-r*.55>g.y&&b.y+r*.55<g.y+g.h);if(inside<0&&s.inv<=0){p.res='crash';const right=p.gaps.find(q=>q.ok).t;if(s.cur)s.seen.push(s.cur);this.hurt(L('Đụng tổ ong! Đáp án: ','Bumped the hive! Answer: ')+right)}}
  if(!p.res&&bx-r>p.x+p.w){let i=p.gaps.findIndex(g=>b.y>g.y&&b.y<g.y+g.h);if(i<0)i=p.gaps.reduce((k,g,j)=>Math.abs(g.y+g.h/2-b.y)<Math.abs(p.gaps[k].y+p.gaps[k].h/2-b.y)?j:k,0);this.resolve(i)}
  if(p.res&&p.x+p.w<bx-60&&!s.over)this.spawn()},
 render(c){const s=this.s,W=this.W,H0=this.H,bx=W*.22;const g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#bfe6ff');g.addColorStop(1,'#ffe3ee');c.fillStyle=g;c.fillRect(-10,-10,W+20,H0+20);
  c.fillStyle='#fff6c9';c.beginPath();c.arc(W-60,50,28,0,7);c.fill();
  this.clouds.forEach(k=>{c.fillStyle='rgba(255,255,255,.85)';const x=k.x*W,y=k.y*H0,z=k.s*22;c.beginPath();c.arc(x,y,z,0,7);c.arc(x+z,y-z*.4,z*1.1,0,7);c.arc(x+z*2,y,z*.9,0,7);c.fill()});
  const p=s.pipe;if(p){c.save();const segs=[];let y0=0;p.gaps.forEach(q=>{segs.push([y0,q.y]);y0=q.y+q.h});segs.push([y0,H0-34]);
   segs.forEach(([a,b2])=>{if(b2-a<2)return;rr(c,p.x,a-4,p.w,b2-a+8,10);c.fillStyle='#f4b62a';c.fill();c.lineWidth=3;c.strokeStyle='#c98a1a';c.stroke();
    c.strokeStyle='rgba(201,138,26,.5)';c.lineWidth=2;for(let y=a+10;y<b2-6;y+=18){for(let x=p.x+10;x<p.x+p.w-8;x+=20){c.beginPath();for(let k=0;k<6;k++){const an=k*Math.PI/3;c.lineTo(x+Math.cos(an)*6,y+Math.sin(an)*6)}c.closePath();c.stroke()}}});
   p.gaps.forEach((q,i)=>{const bg=!p.res?'#fff':q.ok?'#2fae86':i===p.pick?'#e0475f':'#fff';const fg=p.res&&(q.ok||i===p.pick)?'#fff':'#3a1430';
    pill(c,p.x-8,q.y+q.h/2,q.t,{right:true,bg,fg,size:16,stroke:'#c98a1a',lw:2,h:34})});c.restore()}
  c.fillStyle='#8fd18a';c.fillRect(0,H0-34,W,34);c.fillStyle='#6fbf7f';c.fillRect(0,H0-34,W,5);
  for(let i=0;i<W/40+2;i++){const x=i*40-(s.dist*1)%40;emoji(c,i%3?'🌼':'🌷',x,H0-18,16)}
  c.globalAlpha=s.inv>0&&Math.floor(this.time*12)%2?.35:1;emoji(c,'🐝',bx,s.bee.y,36,clamp(s.bee.vy/900,-.5,.7));c.globalAlpha=1;
  if(!s.go){c.font=`800 26px ${BFONT}`;c.textAlign='center';c.fillStyle='#d93a66';c.fillText(L('Chạm để bay!','Tap to fly!'),W/2,H0*.62)}}
 ,end(){const s=this.s,best=Math.max(P.best.flap||0,s.score);
  this.endGame('flap',s.score,`<div class="arc-end"><h3>${s.score>=best&&s.score>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Ong về tổ nghỉ rồi 🐝','The bee is back in the hive 🐝')}</h3><p>${L('Bay qua','Gates passed')}: <b>${s.score}</b> ${L('cổng đúng','right gates')} · ${L('kỷ lục','best')}: <b>${best}</b></p>${endChips(s.seen)}</div>`,clamp(6+s.score,6,25))}
}));

/* ================= 3. WORD NINJA ================= */
const FRUITS=[['🍉','#ff4d6d'],['🍊','#ff9f1c'],['🍎','#e63946'],['🍋','#ffd60a'],['🍑','#ffb4a2'],['🍇','#9d4edd'],['🥝','#80b918'],['🍓','#ef233c'],['🍍','#f4d35e']];
const POSN={adj:['TÍNH TỪ','ADJECTIVE','tính từ','an adjective'],verb:['ĐỘNG TỪ','VERB','động từ','a verb'],noun:['DANH TỪ','NOUN','danh từ','a noun'],adv:['TRẠNG TỪ','ADVERB','trạng từ','an adverb']};
arcReg('ninja','arcade','🥷',['Ninja chém chữ','Word ninja'],['Vuốt để chém đúng loại từ','Swipe to slice the right words'],
['Trái cây mang chữ bay lên liên tục. Mỗi vòng có một luật, ví dụ “chém mọi TÍNH TỪ” hay “chém từ đồng nghĩa với happy”. Vuốt (hoặc kéo chuột) qua trái cây để chém. Chém đúng được điểm và nối combo, chém nhầm mất một trái tim. Chém đủ 7 quả đúng là sang vòng mới, nhanh hơn!','Fruits carrying words keep flying up. Each round has a rule, like “slice every ADJECTIVE” or “slice synonyms of happy”. Swipe (or drag the mouse) across a fruit to slice it. Right slices score and build your combo; a wrong slice costs a heart. Slice 7 right fruits to reach the next, faster round!'],
canvasBase({
 start(){this.stop();this.on=true;this.mount(L('Vuốt ngón tay hoặc giữ chuột và kéo qua trái cây để chém. Chạm thẳng vào quả cũng được.','Swipe your finger, or hold and drag the mouse, across a fruit to slice it. Tapping a fruit works too.'));
  this.s={hearts:3,score:0,cut:0,round:0,rok:0,fr:[],hv:[],trail:[],spawn:1.2,ts:.8,streak:0,ban:0,over:0,seen:[],last:null};this.newRound();this.run()},
 onResize(fx,fy){this.s.fr.forEach(f=>{f.x*=fx;f.y*=fy})},
 hudDraw(){const s=this.s;this.hud(hb('❤️',s.hearts)+hb(L('Vòng','Round'),s.round)+hb('🍉',s.cut)+hb('⭐',fmtN(s.score)))},
 newRound(){const s=this.s;s.round++;s.rok=0;s.ts=Math.min(1.3,.78+s.round*.07);s.ban=2;if(s.round>1)SFX.power();
  if(s.round%3===0){const it=pick(SYN);s.rule={kind:'syn',good:it[2].map(x=>({w:x[0],vi:x[1],en:'≈ '+it[0]})),bad:it[3].map(x=>({w:x[0],vi:x[1],en:L('không đồng nghĩa','not a synonym')}))};
    s.rule.title=L(`Chém từ ĐỒNG NGHĨA với “${it[0]}”`,`Slice SYNONYMS of “${it[0]}”`);s.rule.sub=L(`(${it[1]})`,'');}
  else{const pos=['adj','verb','noun'][(s.round-1-Math.floor((s.round-1)/3))%3];const P2=POSN[pos];s.rule={kind:'pos',pos};s.rule.title=L('Chém mọi '+P2[0],'Slice every '+P2[1]);s.rule.sub=L('('+P2[1].toLowerCase()+')','')}
  this.top(`<span class="arc-k">🥷 ${L('Vòng','Round')} ${s.round}</span><b>${esc(s.rule.title)}</b> <span class="muted">${esc(s.rule.sub)}</span>`);this.hudDraw()},
 word(ok){const r=this.s.rule;if(r.kind==='syn'){const x=pick(ok?r.good:r.bad);return{w:x.w,vi:x.vi,en:x.en,ok,why:ok?'':L('không đồng nghĩa','not a synonym')}}
  let v,g=0;do{v=pick(WORDS)}while(g++<200&&((v.pos===r.pos)!==ok||v.w.length>11));return{w:v.w,vi:v.vi,en:v.en,ok:v.pos===r.pos,why:L('là ','is ')+L(POSN[v.pos][2],POSN[v.pos][3]),v}},
 launch(){const s=this.s,W=this.W,H0=this.H,n=Math.random()<.3+s.round*.04?2:1;for(let i=0;i<n;i++){const ok=Math.random()<.52,w=this.word(ok),x=rand(.14,.86)*W,f=pick(FRUITS),hmax=H0*rand(.55,.82);
   s.fr.push(Object.assign(w,{x,y:H0+40,vx:(W/2-x)*rand(.15,.45),vy:-Math.sqrt(2*H0*hmax),e:f[0],c:f[1],rot:rand(-1,1),vr:rand(-2,2),up:false}))}},
 key(){return false},
 pdown(p){const s=this.s;s.last=p;s.trail.push({x:p.x,y:p.y,t:this.time});this.test(p,p)},
 pmove(p,d){if(!d)return;const s=this.s;s.trail.push({x:p.x,y:p.y,t:this.time});if(s.last)this.test(s.last,p);s.last=p},
 pup(){this.s.last=null},
 test(a,b){const s=this.s;s.fr.forEach(f=>{if(f.dead)return;const cx=f.x,cy=f.y+4,rad=Math.max(34,(f.pw||70)/2*.85);const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;let t=l?((cx-a.x)*dx+(cy-a.y)*dy)/l:0;t=clamp(t,0,1);if(Math.hypot(a.x+dx*t-cx,a.y+dy*t-cy)<rad)this.slice(f,Math.atan2(dy,dx))})},
 slice(f,ang){const s=this.s;f.dead=true;
  if(f.ok){s.streak++;s.cut++;s.rok++;const pts=10+5*Math.min(8,s.streak-1);s.score+=pts;SFX.slash();SFX.coin();this.burst(f.x,f.y,[f.c,'#fff'],26,260);
   [-1,1].forEach(side=>s.hv.push({e:f.e,x:f.x,y:f.y,vx:f.vx+side*rand(60,120)*Math.cos((ang||0)+Math.PI/2),vy:f.vy*.3-rand(40,120),rot:f.rot,vr:side*rand(3,6),side,life:1.4}));
   this.float(f.x,f.y-40,'+'+pts,'#ffd36b',24);this.float(f.x,f.y-14,`${f.w} · ${L(f.vi,f.en)}`,'#fff',15);H.ok(null,this.scr(f.x,f.y));if(f.v)s.seen.push(f.v);
   if(s.rok>=7)this.newRound()}
  else{s.hearts--;s.streak=0;SFX.hit();this.shk=.35;H.bad();this.burst(f.x,f.y,['#ff5c7a','#333','#fff'],26,280);this.float(f.x,f.y-20,`✗ ${f.w} ${f.why}`,'#ffb3c1',17);if(s.hearts<=0&&!s.over)s.over=1.1}
  this.hudDraw()},
 update(dt){const s=this.s,H0=this.H;if(s.over){s.over-=dt;if(s.over<=0)return this.end()}if(s.ban>0)s.ban-=dt;
  const t=dt*s.ts,g=H0;if(!s.over){s.spawn-=t;if(s.spawn<=0&&s.ban<1.2){this.launch();s.spawn=rand(1,1.5)}}
  s.fr.forEach(f=>{f.x+=f.vx*t;f.y+=f.vy*t;f.vy+=g*t;f.rot+=f.vr*t*.3;if(f.vy>0)f.up=true});
  s.fr=s.fr.filter(f=>{if(f.dead)return false;if(f.up&&f.y>H0+60){if(f.ok){s.streak=0;this.float(f.x,H0-30,L('Bỏ lỡ: ','Missed: ')+f.w,'#ffd0dc',15)}return false}return true});
  s.hv=s.hv.filter(h=>{h.life-=dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.vy+=g*dt;h.rot+=h.vr*dt;return h.life>0&&h.y<H0+80});
  s.trail=s.trail.filter(p=>this.time-p.t<.16)},
 render(c){const s=this.s,W=this.W,H0=this.H;const g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#3a1846');g.addColorStop(1,'#6a2c4f');c.fillStyle=g;c.fillRect(-10,-10,W+20,H0+20);
  c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=2;for(let x=0;x<W;x+=46){c.beginPath();c.moveTo(x,0);c.lineTo(x,H0);c.stroke()}
  emoji(c,'🌸',W-40,40,30,this.time*.3);emoji(c,'🏮',40,36,30,Math.sin(this.time)*.1);
  s.hv.forEach(h=>{c.save();c.globalAlpha=clamp(h.life,0,1);c.translate(h.x,h.y);c.rotate(h.rot);c.beginPath();c.rect(h.side<0?-40:0,-40,40,80);c.clip();emoji(c,h.e,0,0,56);c.restore()});
  s.fr.forEach(f=>{c.save();c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=12;emoji(c,f.e,f.x,f.y-10,56,f.rot);c.restore();f.pw=pill(c,f.x,f.y+22,f.w,{size:15,bg:'rgba(255,255,255,.94)',h:28})});
  if(s.trail.length>1){c.lineCap='round';c.lineJoin='round';for(let i=1;i<s.trail.length;i++){const a=s.trail[i-1],b=s.trail[i],k=i/s.trail.length;c.strokeStyle=`rgba(255,${200+55*k|0},${230},${k})`;c.lineWidth=2+k*9;c.shadowColor='#ff7c9e';c.shadowBlur=14;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}c.shadowBlur=0}
  this.banner(c,L('Vòng ','Round ')+s.round,s.rule.title,s.ban>0?Math.min(1,s.ban):0)},
 end(){const s=this.s,best=Math.max(P.best.ninja||0,s.cut);
  this.endGame('ninja',s.cut,`<div class="arc-end"><h3>${s.cut>=best&&s.cut>0?L('Kỷ lục mới! 🏆','New record! 🏆'):L('Ninja nghỉ tay 🥷','The ninja takes a rest 🥷')}</h3><p>${L('Chém đúng','Right slices')}: <b>${s.cut}</b> · ${L('vòng','rounds')}: <b>${s.round}</b> · ${L('điểm','score')}: <b>${fmtN(s.score)}</b> · ${L('kỷ lục','best')}: <b>${best}</b></p>${endChips(s.seen)}</div>`,clamp(5+Math.round(s.cut/2),6,25))}
}));

/* ================= 4. BOSS BATTLE ================= */
const MONS=[
 {e:'🐌',n:['Ốc Lười Biếng','Lazy Snail'],hp:300,atk:9,iv:13,bg:'linear-gradient(160deg,#e3f9dd,#9fd89a)',q:'mix'},
 {e:'👻',n:['Ma Quên Từ','Forgetful Ghost'],hp:400,atk:11,iv:12,bg:'linear-gradient(160deg,#f0eaff,#a99be0)',q:'vocab'},
 {e:'🦇',n:['Dơi Đảo Ngữ','Inversion Bat'],hp:500,atk:13,iv:11,bg:'linear-gradient(160deg,#e6defa,#7c68b0)',q:'gram'},
 {e:'🐙',n:['Bạch Tuộc Thành Ngữ','Idiom Octopus'],hp:620,atk:15,iv:10,bg:'linear-gradient(160deg,#dcf3ff,#5aa6d6)',q:'mix'},
 {e:'🐲',n:['Rồng C1','The C1 Dragon'],hp:850,atk:19,iv:9,bg:'linear-gradient(160deg,#ffe6d1,#e0605a)',q:'all'}];
function bossQ(kind){if(kind==='all')kind=pick(['mix','vocab','gram']);
  if(kind==='gram'){const g=pick(GRAM);return pack(esc(g[0]).replace('___','<b>_____</b>'),g[4],g[1])}
  if(kind==='vocab'){const r=vRound(4,14),t=r.t,ds=r.opts.filter(v=>v!==t);return Math.random()<.5?pack(`What does “${esc(t.w)}” mean?`,`“${esc(t.w)}” nghĩa là gì?`,[t,...ds].map(v=>esc(mean(v)))):pack(`Which word means “${esc(t.en)}”?`,`Từ nào có nghĩa “${esc(t.vi)}”?`,[t,...ds].map(v=>esc(v.w)))}
  return makeQ()}
arcReg('boss','arcade','⚔️',['Đánh boss','Boss battle'],['5 ải quái vật, trả lời để ra đòn','5 monster stages, answer to attack'],
['Thú cưng của bạn lên đường đánh bại 5 quái vật, cuối cùng là Rồng C1! Mỗi câu trả lời đúng là một đòn đánh: trả lời càng nhanh đòn càng mạnh, có thể chí mạng gấp đôi. Thanh tấn công của quái vật đầy dần, và trả lời sai thì nó đánh trả ngay. Dùng bình máu 🧪 để hồi phục và tuyệt chiêu ⚡ khi thanh năng lượng đầy.','Your pet sets out to defeat 5 monsters, ending with the C1 Dragon! Each right answer is an attack: the faster you answer, the harder you hit, with a chance of a double-damage critical. The monster’s attack bar keeps filling, and a wrong answer lets it strike at once. Use potions 🧪 to heal and your ultimate ⚡ when the energy bar is full.'],
{
 start(){this.stop();this.on=true;this.s={st:0,hp:100,max:100,pot:2,ult:0,streak:0,dmg:0,ok:0,tot:0,crit:0,hero:P.pet||'🧚'};this.stage()},
 hudDraw(){const s=this.s;this.hud(hb(L('Ải','Stage'),(s.st+1)+'/5')+hb('💥',fmtN(s.dmg)))},
 stage(){const s=this.s,m=MONS[s.st];s.m=m;s.mhp=m.hp;s.atk=0;s.paused=false;this.hudDraw();
  this.area().innerHTML=`<div class="boss" id="bossS" style="background:${m.bg}"><div class="bhead"><span>${L('Ải','Stage')} ${s.st+1}/5</span><span>${s.st===4?L('👑 Trùm cuối','👑 Final boss'):''}</span></div>
   <div class="bfield"><div class="ent"><div class="emo" id="bHeroE">${s.hero}</div><div class="bhp"><i id="bHeroHp"></i></div><b>${L('Bạn','You')}</b> <span id="bHeroT"></span></div><div class="bvs">VS</div>
   <div class="ent mon"><div class="emo" id="bMonE">${m.e}</div><div class="bhp"><i id="bMonHp"></i></div><b>${esc(L(...m.n))}</b> <span id="bMonT"></span></div></div>
   <div class="batk">⏳ ${L('Quái vật sắp tấn công','Enemy attack charging')}<div class="tbar2"><i id="bAtk" style="width:0"></i></div></div></div>
   <div class="bact"><button class="soft" data-pot id="bPot"></button><button class="bult" data-ult id="bUlt"></button><span class="badge" id="bStk"></span></div><div id="bossQ"></div>`;
  this.bars();this.ask();this.every(()=>this.tick(),100)},
 bars(){const s=this.s,q=i=>document.getElementById(i);if(!q('bHeroHp'))return;q('bHeroHp').style.width=clamp(s.hp/s.max*100,0,100)+'%';q('bHeroT').textContent=Math.max(0,s.hp)+'/'+s.max;
  q('bMonHp').style.width=clamp(s.mhp/s.m.hp*100,0,100)+'%';q('bMonT').textContent=Math.max(0,s.mhp)+'/'+s.m.hp;q('bAtk').style.width=clamp(s.atk/s.m.iv*100,0,100)+'%';
  const pb=q('bPot');pb.textContent=`🧪 ${L('Bình máu','Potion')} ×${s.pot}`;pb.disabled=!s.pot||s.hp>=s.max;
  const ub=q('bUlt');ub.innerHTML=`<i style="width:${s.ult}%"></i>⚡ ${L('Tuyệt chiêu','Ultimate')} ${s.ult}%`;ub.disabled=s.ult<100;ub.classList.toggle('ready',s.ult>=100);
  q('bStk').textContent=s.streak>=2?`🔥 ${L('chuỗi','streak')} ${s.streak} · ${L('sát thương','damage')} ×${(1+.1*Math.min(10,s.streak-1)).toFixed(1)}`:L('Trả lời nhanh để ra đòn mạnh!','Answer fast for stronger hits!')},
 ask(){if(!this.on)return;const s=this.s;if(s.paused)return;this.q=bossQ(s.m.q);this.lock=false;this.qAt=Date.now();const el=$('#bossQ');if(el)el.innerHTML=qHTML(this.q)},
 tick(){const s=this.s;if(s.paused)return;s.atk+=.1;if(s.atk>=s.m.iv){s.atk=0;this.monAtk(1)}const b=$('#bAtk');if(b)b.style.width=clamp(s.atk/s.m.iv*100,0,100)+'%'},
 anim(id,cls){const e=document.getElementById(id);if(!e)return;e.classList.remove('lunge','ouch');void e.offsetWidth;e.classList.add(cls)},
 dmgFx(side,t,crit,col){const fx=$('#bossS');if(!fx)return;const d=document.createElement('span');d.className='bdmg'+(crit?' crit':'');d.textContent=t;d.style.left=(side==='mon'?75:22)+'%';d.style.top='30%';if(col)d.style.color=col;fx.appendChild(d);setTimeout(()=>d.remove(),1000)},
 shakeS(){const b=$('#bossS');if(!b||RM)return;b.classList.remove('shk','flash');void b.offsetWidth;b.classList.add('shk','flash')},
 monAtk(mult){const s=this.s;if(s.paused)return;const d=Math.round(s.m.atk*mult*rand(.9,1.15));s.hp-=d;this.anim('bMonE','lunge');setTimeout(()=>this.anim('bHeroE','ouch'),150);this.dmgFx('hero','-'+d,false,'#d93a66');this.shakeS();SFX.hit();
  if(s.hp<=0){s.hp=0;s.paused=true;const e=$('#bHeroE');if(e)e.classList.add('dead');this.later(()=>this.lose(),1100)}this.bars()},
 hitMon(d,crit,label){const s=this.s;s.mhp-=d;s.dmg+=d;this.anim('bHeroE','lunge');setTimeout(()=>this.anim('bMonE','ouch'),150);this.dmgFx('mon',(label||'')+'-'+d,crit);if(crit){SFX.crit();this.shakeS()}else SFX.slash();
  this.hudDraw();if(s.mhp<=0){s.mhp=0;s.paused=true;const e=$('#bMonE');if(e)e.classList.add('dead');this.later(()=>this.winStage(),1100)}this.bars()},
 answer(ok,sec){const s=this.s;if(s.paused)return;s.tot++;
  if(ok){s.ok++;s.streak++;let d=70+(sec<3?55:sec<6?25:0);d*=1+.1*Math.min(10,s.streak-1);const crit=Math.random()<(s.streak>=5?.3:.15);if(crit){d*=2;s.crit++}s.ult=Math.min(100,s.ult+25);this.hitMon(Math.round(d),crit,crit?L('CHÍ MẠNG! ','CRIT! '):'');this.later(()=>this.ask(),1000)}
  else{s.streak=0;this.monAtk(1.25);s.atk=0;this.later(()=>this.ask(),1500)}this.bars()},
 click(t){const s=this.s;
  if(t.dataset.pot!==undefined&&s.pot>0&&s.hp<s.max&&!s.paused){s.pot--;const h=Math.min(40,s.max-s.hp);s.hp+=h;this.dmgFx('hero','+'+h,false,'#2fae86');SFX.coin();this.bars()}
  if(t.dataset.ult!==undefined&&s.ult>=100&&!s.paused){s.ult=0;const f=$('#bossS'),bm=document.createElement('span');bm.className='bbeam';bm.textContent='✨';if(f)f.appendChild(bm);setTimeout(()=>bm.remove(),650);SFX.power();setTimeout(()=>{if(this.on)this.hitMon(240+s.st*30,true,'⚡ ')},500);this.bars()}
  if(t.dataset.next!==undefined)this.stage()},
 winStage(){const s=this.s;SFX.win();confetti(40);P.best.boss=Math.max(P.best.boss||0,s.st+1);psave();checkAch();s.st++;this.stop();this.on=true;
  if(s.st>=MONS.length)return this.victory();const heal=Math.min(30,s.max-s.hp);s.hp+=heal;s.pot++;
  const q=$('#bossQ');if(q)q.innerHTML=`<div class="bwin"><h3 style="margin:0 0 6px">🎉 ${L('Đã hạ','You defeated')} ${esc(L(...MONS[s.st-1].n))}!</h3><p style="margin:0 0 10px">+1 🧪${heal?` · ${L('hồi','healed')} ${heal} ❤️`:''} · ${L('Tiếp theo','Next up')}: ${MONS[s.st].e} <b>${esc(L(...MONS[s.st].n))}</b></p><button data-next>${L('Vào ải tiếp','Next stage')} ⚔️</button></div>`;this.bars()},
 summary(){const s=this.s;return `<p>${L('Câu đúng','Right answers')}: <b>${s.ok}/${s.tot}</b> · ${L('tổng sát thương','total damage')}: <b>${fmtN(s.dmg)}</b> · ${L('đòn chí mạng','critical hits')}: <b>${s.crit}</b></p>`},
 victory(){SFX.win();confetti(120);this.finish(`<div class="arc-end"><h3>👑 ${L('Bạn đã hạ Rồng C1!','You beat the C1 Dragon!')}</h3>${this.summary()}<p>${L('Đủ 5 ải, quá đỉnh! Thử lại để đánh nhanh hơn nhé.','All 5 stages cleared! Try again for a faster run.')}</p></div>`,25)},
 lose(){const s=this.s;SFX.lose();H.bad();this.finish(`<div class="arc-end"><h3>${L('Thua rồi… nhưng suýt nữa!','Defeated… but so close!')}</h3><p>${L('Bạn dừng ở ải','You fell at stage')} <b>${s.st+1}</b>: ${s.m.e} ${esc(L(...s.m.n))}.</p>${this.summary()}</div>`,clamp(6+s.st*4,6,25))}
});

/* ================= more review games (arcade2.js) ================= */
if(window.BLOOM_ARCADE_MORE)try{window.BLOOM_ARCADE_MORE({arcReg,canvasBase,H,P,psave,SFX,WORDS,pill,emoji,FONT,BFONT,clamp,rand,fmtN,hb,RM,confetti,ACH,REG})}catch(e){console.error('arcade2',e)}

/* ================= wire up ================= */
REG.slice().reverse().forEach(b=>$('#gpick').prepend(b));
{const tab=document.createElement('button');tab.dataset.c='arcade';tab.setAttribute('aria-pressed','false');tab.dataset.vi='🕹️ Arcade';tab.dataset.en='🕹️ Arcade';tab.textContent='🕹️ Arcade';const all=$('#gcat button[data-c="all"]');all.after(tab)}
{const p=document.querySelector('#v-games > p.muted');if(p){const nG=Object.keys(G).length,vi=nG+' trò chơi luyện từ vựng, cụm từ và ngữ pháp C1. Trong Arcade có 7 trò ôn mới dùng chính từ bạn đang học (từ đến hạn ôn, từ đã lưu, từ tuần này): đập chuột chữ, gỡ bom chính tả, ếch qua sông, leo núi sinh tồn, băng chuyền phân loại, ô chữ mini và ném bóng rổ. Mỗi câu đúng nối combo và cho cánh hoa 🌸 để ấp trứng thú cưng.',en=nG+' games for C1 vocabulary, phrases and grammar. The Arcade has 7 new review games that use the words you are learning (words due for review, saved words, this week\'s words): whack-a-word, defuse the bomb, frog crossing, survival climb, sorting belt, mini crossword and hoops. Every right answer builds your combo and earns petals 🌸 for pet eggs.';p.dataset.vi=vi;p.dataset.en=en;p.innerHTML=B.lang()==='en'?en:vi}}
for(const k in G){const g=G[k],f=g.finish;g.finish=function(html,xp){f.call(this,html,xp);finished(k)}}
{const keys=Object.keys(G);let h=0;for(const ch of today())h=(h*31+ch.charCodeAt(0))>>>0;dailyId=keys[h%keys.length]}
const first=document.querySelector('#gpick button[data-g="blast"]');if(first)first.click();
document.querySelector('.lang').addEventListener('click',()=>{hubDraw();comboDraw();const t=$('#gcat button[data-c="arcade"]');if(t)t.textContent='🕹️ Arcade'});
hubDraw();comboDraw();
window.BLOOM_ARCADE={H,P,SFX};
})();
