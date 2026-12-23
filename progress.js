/* Bloom English: progress charts (view #prog and a tile in today's plan).
   - Monthly level test: overall and each skill, month by month (S.lvl).
   - Words: how many words are in the review schedule and how many are well learned (next review 21+ days away),
     one point per day. Recorded from the day this file shipped (S.prog[date] = {w, m, xp}).
   - Mock exams: overall score of each full mock exam (bloom-exam P.mocks).
   - Study days per week, from the days already in S.days. */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc}=B;
const root=document.getElementById('progRoot');
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const MATURE=21;
const SK=[['overall','Tổng','Overall'],['vocab','Từ vựng','Vocabulary'],['grammar','Ngữ pháp','Grammar'],['read','Đọc','Reading'],['listen','Nghe','Listening'],['write','Viết','Writing'],['speak','Nói','Speaking']];
const COL=['var(--rose)','#7a5bd0','#2f9e8f','#d9902b','#4a86c8','#b0568c','#8a8a8a'];

/* ---------- words snapshot ---------- */
function counts(){const S=B.getS(),VOC=B.VOC||[],srs=S.srs||{};let w=0,m=0;const seen=new Set();
  (S.learned||[]).forEach(i=>{if(!VOC[i])return;const k=VOC[i].w.toLowerCase();if(seen.has(k))return;seen.add(k);w++;const c=srs[i];if(c&&(c.iv||0)>=MATURE)m++});
  (S.words||[]).forEach(x=>{if(!x||!x.w)return;const k=String(x.w).trim().toLowerCase();if(seen.has(k))return;seen.add(k);w++;const c=srs['w:'+k];if(c&&(c.iv||0)>=MATURE)m++});
  return {w,m}}
function mark(){try{const S=B.getS();if(!S)return;S.prog=S.prog&&typeof S.prog==='object'?S.prog:{};const c=counts(),d=today(),o=S.prog[d];
  if(o&&o.w===c.w&&o.m===c.m&&o.xp===S.xp)return;S.prog[d]={w:c.w,m:c.m,xp:S.xp||0};
  const ks=Object.keys(S.prog).sort();if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete S.prog[k]);B.save()}catch(e){}}

window.BLOOM_LINE=(...a)=>line(...a);
/* ---------- small SVG line chart ---------- */
function niceMax(v){if(v<=5)return 5;const p=Math.pow(10,Math.floor(Math.log10(v))),n=v/p;return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p}
function line(cats,series,opt){opt=opt||{};const W=640,H=opt.h||260,pl=46,pr=14,pt=16,pb=40,all=series.flatMap(s=>s.v).filter(v=>v!=null);
  const min=opt.min||0,span0=Math.max(1,...all)-min,step=opt.step||[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000].find(x=>span0/x<=5)||Math.ceil(span0/5),max=opt.max||min+Math.max(1,Math.ceil(span0/step))*step,nt=opt.max?([5,4,6,3,7,10,9].find(n=>((max-min)/n)%1===0)||4):Math.max(1,Math.round((max-min)/step)),n=cats.length,cw=(W-pl-pr)/Math.max(1,n-1),y=v=>pt+(H-pt-pb)*(1-(v-min)/(max-min)),x=i=>n===1?pl+(W-pl-pr)/2:pl+i*cw;
  let g='';for(let k=0;k<=nt;k++){const v=min+(max-min)*k/nt,yy=y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--line)"/><text x="${pl-8}" y="${yy+5}" text-anchor="end" font-size="13" fill="var(--soft)">${Math.round(v*10)/10}${opt.unit||''}</text>`}
  const every=Math.max(1,Math.ceil(n/(opt.maxLabels||8)));cats.forEach((c,i)=>{if(i%every===0||i===n-1)g+=`<text x="${x(i)}" y="${H-12}" text-anchor="middle" font-size="13" fill="var(--soft)">${esc(c)}</text>`});
  series.forEach(s=>{let d='',pts='';s.v.forEach((v,i)=>{if(v==null)return;d+=(d?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pts+=`<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${n>40?2:4}" fill="${s.c}"><title>${esc(s.name)} · ${esc(cats[i])}: ${v}${opt.unit||''}</title></circle>`});
    g+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w||3}" stroke-linejoin="round" stroke-linecap="round" ${s.dash?'stroke-dasharray="6 5"':''}/>${pts}`});
  return `<svg class="pgSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label||'')}">${g}</svg>`}
function bars(cats,vals,opt){const W=640,H=200,pl=30,pr=10,pt=14,pb=36,max=opt.max||niceMax(Math.max(1,...vals)),n=cats.length,cw=(W-pl-pr)/n,bw=Math.min(34,cw*.6);let g='';
  for(let k=0;k<=opt.max;k+=opt.step||1){const yy=pt+(H-pt-pb)*(1-k/max);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--line)"/><text x="${pl-6}" y="${yy+5}" text-anchor="end" font-size="12" fill="var(--soft)">${k}</text>`}
  vals.forEach((v,i)=>{const h=(H-pt-pb)*v/max,xx=pl+i*cw+(cw-bw)/2;g+=`<rect x="${xx}" y="${H-pb-h}" width="${bw}" height="${h}" rx="5" fill="var(--rose)"><title>${esc(cats[i])}: ${v}</title></rect>`;if(i%2===0||n<=8)g+=`<text x="${xx+bw/2}" y="${H-14}" text-anchor="middle" font-size="12" fill="var(--soft)">${esc(cats[i])}</text>`});
  return `<svg class="pgSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label||'')}">${g}</svg>`}
const legend=series=>`<div class="pgLeg">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.name)}</span>`).join('')}</div>`;

/* ---------- sections ---------- */
const U={sk:{overall:1,read:1,listen:1}};
const monthLbl=k=>{const [y,m]=k.split('-');return L('Th','')+(B.lang()==='en'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m-1]:+m)+'/'+y.slice(2)};
const dayLbl=k=>{const [y,m,d]=k.split('-');return +d+'/'+ +m};
function lvlHTML(){const S=B.getS(),lv=S.lvl||{},ks=Object.keys(lv).filter(k=>lv[k]&&lv[k].sc).sort();
  let h=`<div class="card pgCard"><h3>${L('Bài kiểm tra tháng','Monthly level test')}</h3>`;
  if(!ks.length)return h+`<p class="muted">${L('Chưa có kết quả. Làm bài kiểm tra tháng ở mục Lên C1 để có điểm đầu tiên; mỗi tháng thêm một điểm trên biểu đồ.','No results yet. Take the monthly test in Lên C1 to get your first point; each month adds one more.')}</p><a href="#c1" data-jump="c1test"><button class="soft">${L('Làm bài kiểm tra tháng','Take the monthly test')}</button></a></div>`;
  const chips=`<div class="tabs pgChips">${SK.map(([k,v,e])=>`<button data-pgsk="${k}" aria-pressed="${!!U.sk[k]}">${L(v,e)}</button>`).join('')}</div>`;
  const series=SK.map(([k,v,e],i)=>({k,name:L(v,e),c:COL[i],w:k==='overall'?4:2.5,v:ks.map(m=>{const r=lv[m];const x=k==='overall'?r.overall:r.sc[k];return x==null?null:Math.round(x)})})).filter(s=>U.sk[s.k]);
  const last=lv[ks[ks.length-1]],prev=ks.length>1?lv[ks[ks.length-2]]:null,diff=prev&&last.overall!=null&&prev.overall!=null?Math.round(last.overall-prev.overall):null;
  h+=`<p class="pgBig"><b>${Math.round(last.overall||0)}%</b> ${L('lần gần nhất','latest')}${diff!=null?` <span class="${diff>=0?'pgUp':'pgDown'}">${diff>=0?'▲ +':'▼ '}${diff} ${L('điểm so với tháng trước','points on last month')}</span>`:''}</p>${chips}`;
  h+=series.length?line(ks.map(monthLbl),series,{max:100,unit:'%',label:L('Điểm kiểm tra tháng','Monthly test scores')})+legend(series):`<p class="muted">${L('Chọn ít nhất một kỹ năng.','Pick at least one skill.')}</p>`;
  h+=`<p class="muted pgNote">${L('Mốc C1 của bài kiểm tra: từ 78% trở lên. B2+: 60–77%.','C1 on this test: 78% and above. B2+: 60–77%.')}</p>`;
  return h+'</div>'}
function wordsHTML(){mark();const S=B.getS(),p=S.prog||{},ks=Object.keys(p).sort(),c=counts();
  let h=`<div class="card pgCard"><h3>${L('Từ vựng','Vocabulary')}</h3><div class="pgNums"><div><b>${c.w}</b><span>${L('từ đang ôn','words in review')}</span></div><div><b>${c.m}</b><span>${L('từ đã thuộc','words learned well')}</span></div></div>`;
  if(ks.length<2)h+=`<p class="muted">${L('Biểu đồ bắt đầu ghi từ hôm nay, mỗi ngày bạn mở app là thêm một điểm. Vài ngày nữa bạn sẽ thấy đường đi lên.','The chart starts today; every day you open the app adds a point. In a few days you will see the line.')}</p>`;
  const show=ks.slice(-90);
  if(ks.length)h+=line(show.map(dayLbl),[{name:L('Từ đang ôn','In review'),c:'var(--rose)',v:show.map(k=>p[k].w)},{name:L('Từ đã thuộc','Learned well'),c:'#2f9e8f',v:show.map(k=>p[k].m)}],{label:L('Số từ theo ngày','Words by day'),maxLabels:7})+legend([{name:L('Từ đang ôn','In review'),c:'var(--rose)'},{name:L('Từ đã thuộc','Learned well'),c:'#2f9e8f'}]);
  h+=`<p class="muted pgNote">${L(`"Đã thuộc" là từ mà lần ôn tiếp theo cách ${MATURE} ngày trở lên, tức là bạn đã nhớ đúng nhiều lần liên tiếp.`,`"Learned well" means the next review is ${MATURE}+ days away, after several correct reviews in a row.`)}</p>`;
  return h+'</div>'}
function mocksHTML(){let P={};try{P=JSON.parse(localStorage.getItem('bloom-exam')||'{}')||{}}catch(e){}const ms=(P.mocks||[]).slice().sort((a,b)=>a.d-b.d);
  let h=`<div class="card pgCard"><h3>${L('Thi thử','Mock exams')}</h3>`;
  if(!ms.length)return h+`<p class="muted">${L('Chưa có bài thi thử nào. Làm một bài ở Luyện thi, mục Thi thử, để có điểm đầu tiên.','No mock exams yet. Take one in Luyện thi, Mock test, to get your first point.')}</p><a href="#exam"><button class="soft" data-pgmock="1">${L('Mở Luyện thi','Open exam practice')}</button></a></div>`;
  const NAME={ielts:['IELTS',9],vstep:['VSTEP',10],cae:['Cambridge C1',210]};
  Object.keys(NAME).forEach(ex=>{const l=ms.filter(x=>x.ex===ex&&x.o!=null);if(!l.length)return;const [nm,max]=NAME[ex];
    h+=`<h4>${nm}</h4>`+line(l.map(x=>{const d=new Date(x.d);return dayLbl(ymd(d))}),[{name:nm,c:'var(--rose)',v:l.map(x=>x.o)}],{max,min:ex==='cae'?140:0,label:nm})+`<p class="muted pgNote">${L('Lần gần nhất','Latest')}: <b>${l[l.length-1].o}</b>${l[l.length-1].c?'':' '+L('(chưa tính phần Viết)','(Writing not marked)')} · ${l.length} ${L('lần thi','attempts')}</p>`});
  return h+'</div>'}
function daysHTML(){const S=B.getS(),days=S.days||{},now=new Date(),cats=[],vals=[];
  for(let w=11;w>=0;w--){let n=0;const start=new Date(now);start.setDate(now.getDate()-now.getDay()-7*w+1);if(now.getDay()===0)start.setDate(start.getDate()-7);
    for(let i=0;i<7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const o=days[ymd(d)];if(o&&Object.keys(o).length)n++}cats.push(start.getDate()+'/'+(start.getMonth()+1));vals.push(n)}
  return `<div class="card pgCard"><h3>${L('Số ngày học mỗi tuần','Study days per week')}</h3>${bars(cats,vals,{max:7,step:1,label:L('Số ngày học mỗi tuần','Study days per week')})}<p class="muted pgNote">${L('12 tuần gần nhất, tính từ thứ Hai.','The last 12 weeks, starting on Monday.')}</p></div>`}
function render(){if(!root)return;root.innerHTML=`<div class="grid2 pgGrid">${lvlHTML()}${wordsHTML()}${mocksHTML()}${daysHTML()}</div>`}
if(root)root.addEventListener('click',e=>{const b=e.target.closest('[data-pgsk]');if(b){const k=b.dataset.pgsk;U.sk[k]=!U.sk[k];render();return}});
const VIEW_ON=()=>!!root&&location.hash==='#prog';
addEventListener('hashchange',()=>{if(VIEW_ON())render()});
/* a tile in today's plan */
window.PROG_PLAN=()=>{const c=counts();return `<a href="#prog"><span class="tick">📈</span><b>${L('Biểu đồ tiến bộ','Progress charts')}</b><span class="muted">${L(c.m+' từ đã thuộc · '+c.w+' từ đang ôn',c.m+' learned well · '+c.w+' in review')}</span></a>`};
window.BLOOM_HIST={mark,counts,render};
setTimeout(mark,1500);setInterval(mark,60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')mark()});
if(VIEW_ON())render();
})();
