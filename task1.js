/* Bloom English: IELTS Writing Task 1, 30 tasks with their own charts (Viết page, card before #mdWrite).
   Data: task1-data.js (window.T1_DATA, ~300 KB) loads on demand, when the card comes near the screen or the page opens at #write.
   window.T1_SRC may name another data file (tests).
   Each task: the chart drawn here as SVG/HTML for the current width, three model answers (band 5.5, 6.5, 7.5+) with a score and
   comment per criterion, a writing plan for the chart family, and self-marking without AI.
   Saved in S.t1 = {taskId: {text, pick:{ta,cc,lr,gra}, key:{index:true}, h:{'YYYY-MM-DD':band}}} (objects, so device sync merges them). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast}=B;
const T=x=>Array.isArray(x)?L(x[0],x[1]||x[0]):String(x==null?'':x);
const S=id=>{const s=B.getS();if(!s.t1||typeof s.t1!=='object'||Array.isArray(s.t1))s.t1={};let o=s.t1[id];if(!o||typeof o!=='object'||Array.isArray(o))o=s.t1[id]={};
  if(typeof o.text!=='string')o.text='';['pick','key','h'].forEach(k=>{if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k]))o[k]={}});return o};
const peek=id=>{const s=B.getS().t1;const o=s&&typeof s==='object'&&s[id];return o&&typeof o==='object'?o:null};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const wc=t=>(String(t).match(/[A-Za-z0-9’']+/g)||[]).length;
const band=n=>{const f=Math.floor(n),r=n-f;return r<.25?f:r<.75?f+.5:f+1};
const fmtB=n=>Number(n).toFixed(1);

/* ---------- families ---------- */
const FAM={line:['📈','Đường','Line'],bar:['📊','Cột','Bar'],pie:['🥧','Tròn','Pie'],table:['🧮','Bảng','Table'],map:['🗺️','Bản đồ','Map'],process:['⚙️','Quy trình','Process'],mixed:['🧩','Kết hợp','Mixed']};
const famOf=t=>{const ty=t.type==='combo'||(t.chart&&t.chart.type==='combo')?'mixed':t.type;return FAM[ty]?ty:'line'};
const famName=f=>L(FAM[f][1],FAM[f][2]);
const partTypes=c=>!c?[]:c.type==='mixed'?(c.parts||[]).flatMap(partTypes):[c.type];

/* ================= chart renderer: pure functions returning HTML/SVG strings for width W ================= */
const PAL=['#e0527e','#5b7cf0','#22a58f','#e39b2d','#9b6bd6','#4fb3e8','#8a9a3c','#c9709f','#3f8fa8','#b0843a','#7f8ad6','#5e9e62'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const isN=v=>typeof v==='number'&&isFinite(v);
const f1=v=>Math.round(v*10)/10;
const fmt=v=>{if(!isN(v))return String(v==null?'–':v);const x=Number(v.toFixed(6));return Math.abs(x)>=1000&&(Number.isInteger(x)||Math.abs(x)>=10000)?x.toLocaleString('en-US'):String(x)};
const uv=(v,u)=>{u=String(u||'');const n=fmt(v);if(!u)return n;if(u==='%')return n+'%';const m=u.match(/^([$£€¥])\s*(.*)$/);if(m)return m[1]+n+(m[2]?' '+m[2]:'');return n+' '+u};
const tw=(s,fs)=>String(s).length*fs*.58;
const lum=c=>{const n=parseInt(c.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)};
const onC=c=>{const l=lum(c);return 1.05/(l+.05)>=(l+.05)/.068?'#fff':'#1b2440'};
let UID=0;
function wrap(s,maxCh,maxLines){const w=String(s).split(/\s+/).filter(Boolean),out=[];let cur='';
  w.forEach(x=>{if(!cur)cur=x;else if((cur+' '+x).length<=maxCh)cur+=' '+x;else{out.push(cur);cur=x}});if(cur)out.push(cur);
  if(out.length>maxLines){const head=out.slice(0,maxLines-1);let last=out.slice(maxLines-1).join(' ');if(last.length>maxCh+2)last=last.slice(0,maxCh)+'…';return head.concat(last)}return out}
const tx=(x,y,s,a)=>`<text x="${f1(x)}" y="${f1(y)}"${a?' '+a:''}>${esc(s)}</text>`;
function scale(vals,o,zero){o=o||{};vals=vals.filter(isN);if(!vals.length)vals=[0,1];
  let lo=Math.min(...vals),hi=Math.max(...vals);const dlo=lo,dhi=hi;
  if(isN(o.min))lo=Math.min(o.min,dlo);else if(zero||(lo>=0&&lo<hi*.45))lo=Math.min(0,lo);
  if(isN(o.max))hi=Math.max(o.max,dhi);
  let st=isN(o.step)&&o.step>0?o.step:0;
  if(!st){const raw=(hi-lo)/5||Math.abs(hi)||1,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;st=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p}
  if(!(isN(o.min)&&o.min<=dlo))lo=Math.floor(lo/st+1e-9)*st;
  if(!(isN(o.max)&&o.max>=dhi))hi=Math.ceil(hi/st-1e-9)*st;if(hi<=lo)hi=lo+st;
  const ticks=[];for(let v=lo,i=0;v<=hi+st*1e-6&&i<40;v+=st,i++)ticks.push(Number(v.toFixed(6)));
  return {min:lo,max:hi,step:st,ticks}}
const svgOpen=(W,H,label)=>`<svg class="t1Svg" viewBox="0 0 ${Math.round(W)} ${Math.round(H)}" width="${Math.round(W)}" height="${Math.round(H)}" role="img" aria-label="${esc(label)}" font-size="12.5">`;
function yAxis(sc,Y,x0,x1,side){let g='';sc.ticks.forEach(t=>{const y=Y(t);g+=`<line class="gr" x1="${f1(x0)}" x2="${f1(x1)}" y1="${f1(y)}" y2="${f1(y)}"/>`;
  g+=side==='r'?tx(x1+7,y+4.5,fmt(t),'class="ax"'):tx(x0-7,y+4.5,fmt(t),'class="ax" text-anchor="end"')});return g}
function thin(cats,step,fs){const lw=Math.max(...cats.map(c=>tw(c,fs)));let k=1;while(k<cats.length&&step*k<lw+8)k++;return k}
const tipAttr=s=>`data-tip="${esc(s)}"`;
function legend(items){return items.length?`<ul class="t1Leg">${items.map(x=>`<li><i class="${x.k||''}" style="${x.k==='ln'||x.k==='dash'?'border-top-color':'background'}:${x.c}"></i>${esc(x.n)}</li>`).join('')}</ul>`:''}
const unitTxt=u=>u?'('+u+')':'';

/* ---- line ---- */
function lineSVG(c,W){const cats=(c.cats||[]).map(String),SR=c.series||[],n=cats.length;if(!n||!SR.length)return '';
  const H=Math.round(clamp(W*.62,250,380)),sc=scale(SR.flatMap(s=>s.v||[]),c,false);
  const ml=Math.ceil(Math.max(...sc.ticks.map(t=>tw(fmt(t),12.5))))+14,mr=Math.max(16,Math.ceil(tw(cats[n-1],12.5)/2)-6),mt=30,mb=34,pw=W-ml-mr,ph=H-mt-mb,pad=n>1?Math.min(14,pw/(n*2)):0;
  const X=i=>n===1?ml+pw/2:ml+pad+i*(pw-2*pad)/(n-1),Y=v=>mt+ph-(v-sc.min)/(sc.max-sc.min)*ph;
  const df=isN(c.dashFrom)&&c.dashFrom>0&&c.dashFrom<n-1?c.dashFrom:0;
  let g=yAxis(sc,Y,ml,W-mr);
  if(df){const x0=X(df);g+=`<rect x="${f1(x0)}" y="${mt}" width="${f1(W-mr-x0)}" height="${ph}" class="t1Proj"/>`+tx((x0+W-mr)/2,mt+15,L('dự báo','projected'),'class="ax" text-anchor="middle" font-style="italic"')}
  g+=`<line class="axl" x1="${ml}" x2="${W-mr}" y1="${f1(Y(sc.min))}" y2="${f1(Y(sc.min))}"/>`+tx(2,16,unitTxt(c.unit),'class="ax"');
  const k=thin(cats,n>1?(pw-2*pad)/(n-1):pw,12.5);
  cats.forEach((x,i)=>{if(i%k===0)g+=tx(X(i),H-mb+20,x,`class="ax" text-anchor="middle"${df&&i>df?' font-style="italic"':''}`)});
  const path=(s,idx)=>{let d='',pen=false;idx.forEach(i=>{const v=(s.v||[])[i];if(!isN(v)){pen=false;return}d+=(pen?'L':'M')+f1(X(i))+','+f1(Y(v));pen=true});return d};
  const all=cats.map((_,i)=>i);
  SR.forEach((s,si)=>{const col=PAL[si%PAL.length];
    const solid=path(s,df?all.slice(0,df+1):all),dash=df?path(s,all.slice(df)):'';
    if(solid)g+=`<path d="${solid}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    if(dash)g+=`<path d="${dash}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round" stroke-linecap="round"/>`});
  SR.forEach((s,si)=>{const col=PAL[si%PAL.length];(s.v||[]).forEach((v,i)=>{if(!isN(v))return;const tip=(s.n?s.n+', ':'')+cats[i]+': '+uv(v,c.unit)+(df&&i>df?' ('+L('dự báo','projected')+')':'');
    g+=`<g class="t1Pt" ${tipAttr(tip)}><title>${esc(tip)}</title><circle cx="${f1(X(i))}" cy="${f1(Y(v))}" r="11" fill="transparent"/><circle cx="${f1(X(i))}" cy="${f1(Y(v))}" r="4" ${df&&i>df?`style="fill:var(--card)" stroke="${col}" stroke-width="2.2"`:`fill="${col}"`}/></g>`})});
  const lg=SR.map((s,si)=>({n:s.n||'',c:PAL[si%PAL.length],k:'ln'})).filter(x=>x.n);if(df)lg.push({n:L('nét đứt = dự báo','dashed = projected'),c:'var(--soft)',k:'dash'});
  return svgOpen(W,H,(c.title||'')+'. '+L('Biểu đồ đường','Line graph')+', '+SR.map(s=>s.n).join(', ')+', '+cats[0]+'–'+cats[n-1])+g+'</svg>'+legend(lg)}

/* ---- vertical bars (grouped or stacked) ---- */
function barVSVG(c,W){const cats=(c.cats||[]).map(String),SR=c.series||[],n=cats.length,ns=SR.length;if(!n||!ns)return '';const st=!!c.stacked;
  const sums=cats.map((_,i)=>SR.reduce((a,s)=>a+(isN((s.v||[])[i])&&s.v[i]>0?s.v[i]:0),0));
  const sc=scale(st?sums:SR.flatMap(s=>s.v||[]),c,true);
  const ml=Math.ceil(Math.max(...sc.ticks.map(t=>tw(fmt(t),12.5))))+14,mr=12,pw=W-ml-mr,gw=pw/n;
  const maxCh=Math.max(4,Math.floor((gw-6)/(13*.58))),lab=cats.map(x=>wrap(x,maxCh,2)),nl=Math.max(...lab.map(x=>x.length));
  const inner=gw*(st?.6:.8),bw=st?Math.min(inner,72):Math.min(inner/ns,48);
  const showV=!st&&ns<=3&&SR.every(s=>(s.v||[]).every(v=>!isN(v)||tw(fmt(v),12)<=bw+8));
  const mt=showV?34:30,mb=14+nl*16,H=Math.round(clamp(W*.6,260,390)),ph=H-mt-mb;
  const Y=v=>mt+ph-(v-sc.min)/(sc.max-sc.min)*ph,y0=Y(Math.max(sc.min,0));
  let g=yAxis(sc,Y,ml,W-mr)+tx(2,16,unitTxt(c.unit),'class="ax"');
  cats.forEach((cat,i)=>{const gx=ml+i*gw;let acc=0;
    SR.forEach((s,si)=>{const v=(s.v||[])[i];if(!isN(v))return;const col=PAL[si%PAL.length],tip=(s.n?s.n+', ':'')+cat+': '+uv(v,c.unit);
      if(st){const ya=Y(acc+Math.max(v,0)),yb=Y(acc);acc+=Math.max(v,0);const x=gx+(gw-bw)/2,h=yb-ya,lbl=c.unit==='%'?fmt(v)+'%':fmt(v);
        g+=`<g ${tipAttr(tip)}><title>${esc(tip)}</title><rect x="${f1(x)}" y="${f1(ya)}" width="${f1(bw)}" height="${f1(Math.max(h,0))}" fill="${col}"/>`+(h>=18&&tw(lbl,12)<=bw-4?tx(x+bw/2,ya+h/2+4.5,lbl,`text-anchor="middle" font-size="12" font-weight="700" style="fill:${onC(col)}"`):'')+'</g>'}
      else{const x=gx+(gw-bw*ns)/2+si*bw,yv=Y(v),top=Math.min(yv,y0),h=Math.abs(y0-yv);
        g+=`<g ${tipAttr(tip)}><title>${esc(tip)}</title><rect x="${f1(x+1)}" y="${f1(top)}" width="${f1(bw-2)}" height="${f1(Math.max(h,.5))}" rx="3" fill="${col}"/></g>`+(showV?tx(x+bw/2,v>=0?top-5:top+h+14,fmt(v),'text-anchor="middle" font-size="12" font-weight="600"'):'')}});
    const lfs=Math.max(9,Math.min(13,13*(gw-3)/Math.max(...lab[i].map(z=>tw(z,13))))).toFixed(1);lab[i].forEach((ln,j)=>{g+=tx(gx+gw/2,H-mb+18+j*16,ln,`class="ax" text-anchor="middle" font-size="${lfs}"`)})});
  g+=`<line class="axl" x1="${ml}" x2="${W-mr}" y1="${f1(y0)}" y2="${f1(y0)}"/>`;
  const lg=SR.map((s,si)=>({n:s.n||'',c:PAL[si%PAL.length]})).filter(x=>x.n);
  return svgOpen(W,H,(c.title||'')+'. '+(st?L('Biểu đồ cột chồng','Stacked bar chart'):L('Biểu đồ cột','Bar chart'))+', '+cats.join(', '))+g+'</svg>'+(ns>1||st?legend(lg):'')}

/* ---- horizontal bars ---- */
function barHSVG(c,W){const cats=(c.cats||[]).map(String),SR=c.series||[],n=cats.length,ns=SR.length;if(!n||!ns)return '';const st=!!c.stacked;
  const sums=cats.map((_,i)=>SR.reduce((a,s)=>a+(isN((s.v||[])[i])&&s.v[i]>0?s.v[i]:0),0));
  const sc=scale(st?sums:SR.flatMap(s=>s.v||[]),c,true),FS=13;
  const cap=Math.max(6,Math.floor(W*.44/(FS*.58))),need=Math.max(...cats.map(x=>{let m=6;while(m<cap&&wrap(x,m,9).length>2)m++;return m})),maxCh=Math.min(cap,Math.max(need,Math.floor(W*.22/(FS*.58)))),labMax=W*.44,lab=cats.map(x=>wrap(x,maxCh,2));
  const labW=Math.min(labMax,Math.max(...lab.flat().map(x=>tw(x,FS))));
  const showV=!st&&ns<=3,vw=showV?Math.max(...SR.flatMap(s=>(s.v||[]).filter(isN).map(v=>tw(fmt(v),12)))):0;
  const ml=Math.ceil(labW)+12,mr=Math.max(16,Math.ceil(vw)+10,tw(fmt(sc.max),12.5)/2+4),pw=W-ml-mr;
  const bh=st?24:ns===1?22:ns===2?17:13,rowH=Math.max((st?1:ns)*bh+14,Math.max(...lab.map(x=>x.length))*16+10),mt=30,mb=30,H=mt+n*rowH+mb;
  const X=v=>ml+(v-sc.min)/(sc.max-sc.min)*pw,x0=X(Math.max(sc.min,0));
  let g=tx(2,16,unitTxt(c.unit),'class="ax"');
  sc.ticks.forEach(t=>{const x=X(t);g+=`<line class="gr" x1="${f1(x)}" x2="${f1(x)}" y1="${mt-4}" y2="${H-mb}"/>`+tx(x,H-mb+18,fmt(t),'class="ax" text-anchor="middle"')});
  cats.forEach((cat,i)=>{const ry=mt+i*rowH,blk=(st?1:ns)*bh,by=ry+(rowH-blk)/2;let acc=0;
    lab[i].forEach((ln,j,a)=>{g+=tx(ml-10,ry+rowH/2+5+(j-(a.length-1)/2)*16,ln,`text-anchor="end" font-size="${FS}" font-weight="600"`)});
    SR.forEach((s,si)=>{const v=(s.v||[])[i];if(!isN(v))return;const col=PAL[si%PAL.length],tip=(s.n?s.n+', ':'')+cat+': '+uv(v,c.unit);
      if(st){const xa=X(acc),xb=X(acc+Math.max(v,0));acc+=Math.max(v,0);const w=xb-xa,lbl=c.unit==='%'?fmt(v)+'%':fmt(v);
        g+=`<g ${tipAttr(tip)}><title>${esc(tip)}</title><rect x="${f1(xa)}" y="${f1(by)}" width="${f1(Math.max(w,0))}" height="${bh}" fill="${col}"/>`+(tw(lbl,12)<=w-6?tx(xa+w/2,by+bh/2+4.5,lbl,`text-anchor="middle" font-size="12" font-weight="700" style="fill:${onC(col)}"`):'')+'</g>'}
      else{const y=by+si*bh,xv=X(v),left=Math.min(xv,x0),w=Math.abs(xv-x0);
        g+=`<g ${tipAttr(tip)}><title>${esc(tip)}</title><rect x="${f1(left)}" y="${f1(y+1)}" width="${f1(Math.max(w,.5))}" height="${bh-2}" rx="3" fill="${col}"/></g>`+(showV?tx(v>=0?left+w+5:left-5,y+bh/2+4.5,fmt(v),`font-size="12" font-weight="600"${v<0?' text-anchor="end"':''}`):'')}})});
  g+=`<line class="axl" x1="${f1(x0)}" x2="${f1(x0)}" y1="${mt-4}" y2="${H-mb}"/>`;
  const lg=SR.map((s,si)=>({n:s.n||'',c:PAL[si%PAL.length]})).filter(x=>x.n);
  return svgOpen(W,H,(c.title||'')+'. '+L('Biểu đồ cột ngang','Horizontal bar chart')+', '+cats.join(', '))+g+'</svg>'+(ns>1||st?legend(lg):'')}

/* ---- combo: bars on the left axis, lines on the right axis ---- */
function comboSVG(c,W){const cats=(c.cats||[]).map(String),BR=c.bars||[],LN=c.lines||[],n=cats.length;if(!n)return '';
  const bc=BR.map((_,i)=>PAL[[1,2,5,6][i%4]]),lc=LN.map((_,i)=>PAL[[0,3,4,7][i%4]]);
  const scL=scale(BR.flatMap(s=>s.v||[]),{min:c.min,max:c.max,step:c.step},true),scR=scale(LN.flatMap(s=>s.v||[]),{min:c.min2,max:c.max2,step:c.step2},false);
  const ml=Math.ceil(Math.max(...scL.ticks.map(t=>tw(fmt(t),12.5))))+14,mr=Math.ceil(Math.max(...scR.ticks.map(t=>tw(fmt(t),12.5))))+14,mt=30,mb=34;
  const H=Math.round(clamp(W*.62,260,390)),pw=W-ml-mr,ph=H-mt-mb,gw=pw/n;
  const YL=v=>mt+ph-(v-scL.min)/(scL.max-scL.min)*ph,YR=v=>mt+ph-(v-scR.min)/(scR.max-scR.min)*ph,XC=i=>ml+(i+.5)*gw;
  let g=yAxis(scL,YL,ml,W-mr);scR.ticks.forEach(t=>{g+=tx(W-mr+7,YR(t)+4.5,fmt(t),'class="ax"')});
  g+=tx(2,16,unitTxt(c.unit),'class="ax"')+tx(W-2,16,unitTxt(c.unit2),'class="ax" text-anchor="end"');
  const nb=Math.max(1,BR.length),bw=Math.min(gw*.72/nb,40),y0=YL(Math.max(scL.min,0));
  cats.forEach((cat,i)=>{BR.forEach((s,si)=>{const v=(s.v||[])[i];if(!isN(v))return;const x=XC(i)-bw*nb/2+si*bw,yv=YL(v),tip=(s.n?s.n+', ':'')+cat+': '+uv(v,c.unit);
    g+=`<g ${tipAttr(tip)}><title>${esc(tip)}</title><rect x="${f1(x+1)}" y="${f1(Math.min(yv,y0))}" width="${f1(bw-2)}" height="${f1(Math.max(Math.abs(y0-yv),.5))}" rx="3" fill="${bc[si]}" opacity=".85"/></g>`})});
  const k=thin(cats,gw,12.5);cats.forEach((x,i)=>{if(i%k===0)g+=tx(XC(i),H-mb+20,x,'class="ax" text-anchor="middle"')});
  g+=`<line class="axl" x1="${ml}" x2="${W-mr}" y1="${f1(y0)}" y2="${f1(y0)}"/>`;
  LN.forEach((s,si)=>{let d='',pen=false;(s.v||[]).forEach((v,i)=>{if(!isN(v)){pen=false;return}d+=(pen?'L':'M')+f1(XC(i))+','+f1(YR(v));pen=true});
    g+=`<path d="${d}" fill="none" stroke="${lc[si]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`});
  LN.forEach((s,si)=>(s.v||[]).forEach((v,i)=>{if(!isN(v))return;const tip=(s.n?s.n+', ':'')+cats[i]+': '+uv(v,c.unit2);
    g+=`<g class="t1Pt" ${tipAttr(tip)}><title>${esc(tip)}</title><circle cx="${f1(XC(i))}" cy="${f1(YR(v))}" r="11" fill="transparent"/><circle cx="${f1(XC(i))}" cy="${f1(YR(v))}" r="4" fill="${lc[si]}" style="stroke:var(--card)" stroke-width="1.5"/></g>`}));
  const lg=BR.map((s,i)=>({n:(s.n||'')+' · '+L('cột, trục trái','bars, left axis')+(c.unit?' ('+c.unit+')':''),c:bc[i]})).concat(LN.map((s,i)=>({n:(s.n||'')+' · '+L('đường, trục phải','line, right axis')+(c.unit2?' ('+c.unit2+')':''),c:lc[i],k:'ln'})));
  return svgOpen(W,H,(c.title||'')+'. '+L('Biểu đồ kết hợp cột và đường','Combined bar and line chart'))+g+'</svg>'+legend(lg)}

/* ---- pies ---- */
function pieHTML(c,W){const P=(c.pies||[]).filter(p=>p&&Array.isArray(p.parts));if(!P.length)return '';
  const names=[];P.forEach(p=>p.parts.forEach(x=>{if(!names.includes(x[0]))names.push(x[0])}));
  const col=nm=>PAL[names.indexOf(nm)%PAL.length];
  const key=p=>p.parts.map(x=>x[0]).slice().sort().join('|'),shared=P.every(p=>key(p)===key(P[0]));
  const gap=14;let k=P.length,Sz=0;
  while(k>=1){Sz=Math.min(300,(W-gap*(k-1))/k);if(Sz>=145||k===1)break;k--}
  Sz=Math.floor(Math.min(Sz,W));const cx=Sz/2,cy=Sz/2;
  const R0=Sz/2-30,inside=(v,tot)=>{const lr=c.donut?R0*.78:R0*.64;return v>=6&&v/tot*Math.PI*2*lr>=tw(fmt(v)+'%',12.5)+6};
  const anyOut=P.some(p=>{const tot=p.parts.reduce((s,x)=>s+(+x[1]||0),0)||100;return p.parts.some(x=>+x[1]>0&&!inside(+x[1],tot))});
  const R=anyOut?R0:Sz/2-6,ri=c.donut?R*.56:0;
  const pt=(a,r)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
  const one=p=>{let a=-Math.PI/2,g='';const tot=p.parts.reduce((s,x)=>s+(+x[1]||0),0)||100,out=[];
    p.parts.forEach(x=>{const v=+x[1]||0,ang=v/tot*Math.PI*2,a1=a+ang,cl=col(x[0]),tip=(p.label?p.label+', ':'')+x[0]+': '+fmt(v)+'%';
      let d;if(ang>=Math.PI*2-1e-6)d=ri?`M${cx-R},${cy}a${R},${R} 0 1,0 ${2*R},0a${R},${R} 0 1,0 ${-2*R},0M${cx-ri},${cy}a${ri},${ri} 0 1,1 ${2*ri},0a${ri},${ri} 0 1,1 ${-2*ri},0`:`M${cx-R},${cy}a${R},${R} 0 1,0 ${2*R},0a${R},${R} 0 1,0 ${-2*R},0`;
      else{const lg=ang>Math.PI?1:0,[x0,y0]=pt(a,R),[x1,y1]=pt(a1,R);
        if(ri){const [x2,y2]=pt(a1,ri),[x3,y3]=pt(a,ri);d=`M${f1(x0)},${f1(y0)}A${R},${R} 0 ${lg} 1 ${f1(x1)},${f1(y1)}L${f1(x2)},${f1(y2)}A${ri},${ri} 0 ${lg} 0 ${f1(x3)},${f1(y3)}Z`}
        else d=`M${cx},${cy}L${f1(x0)},${f1(y0)}A${R},${R} 0 ${lg} 1 ${f1(x1)},${f1(y1)}Z`}
      g+=`<g ${tipAttr(tip)}><title>${esc(tip)}</title><path d="${d}" fill="${cl}" class="t1Slice" fill-rule="evenodd"/></g>`;
      const mid=a+ang/2,lr=ri?(R+ri)/2:R*.64,lbl=fmt(v)+'%',arc=ang*lr;
      if(v>=6&&arc>=tw(lbl,12.5)+6&&inside(v,tot)){const [lx,ly]=pt(mid,lr);g+=tx(lx,ly+4.5,lbl,`text-anchor="middle" font-weight="700" pointer-events="none" style="fill:${onC(cl)}"`)}
      else if(v>0)out.push({mid,lbl,right:Math.cos(mid)>=0,y:cy+(R+15)*Math.sin(mid)+4});
      a=a1});
    [true,false].forEach(side=>{const o=out.filter(x=>x.right===side).sort((p,q)=>p.y-q.y);
      for(let i=1;i<o.length;i++)if(o[i].y<o[i-1].y+15)o[i].y=o[i-1].y+15;
      for(let i=o.length-1;i>=0;i--){const lim=i===o.length-1?Sz-6:o[i+1].y-15;if(o[i].y>lim)o[i].y=lim}
      o.forEach(x=>{if(x.y<12)x.y=12;const [ax,ay]=pt(x.mid,R+1),[bx,by]=pt(x.mid,R+9),lw=tw(x.lbl,12.5);let ex=bx+(side?3:-3);ex=side?Math.min(ex,Sz-lw*1.12-6):Math.max(ex,lw*1.12+6);
        g+=`<polyline points="${f1(ax)},${f1(ay)} ${f1(bx)},${f1(by)} ${f1(ex)},${f1(x.y-4)}" fill="none" class="t1Lead"/>`+tx(ex+(side?2:-2),x.y,x.lbl,`font-weight="700"${side?'':' text-anchor="end"'}`)})});
    return `<div class="t1Pie" style="width:${Sz}px">${svgOpen(Sz,Sz,(p.label||'')+': '+p.parts.map(x=>x[0]+' '+x[1]+'%').join(', '))}${g}</svg><b>${esc(p.label||'')}</b>${shared?'':legend(p.parts.map(x=>({n:x[0],c:col(x[0])})))}</div>`};
  return `<div class="t1Pies">${P.map(one).join('')}</div>`+(shared?legend(P[0].parts.map(x=>({n:x[0],c:col(x[0])}))):'')}

/* ---- table ---- */
const numCell=s=>/^[($£€¥+\-−–~≈]*\s?\d[\d.,]*\s?(%|[kmb]n?|m|bn)?\)?$/i.test(String(s).trim());
function tableHTML(c){const hd=c.head||[],rows=c.rows||[];
  return `<div class="t1Tbl"><table><thead><tr>${hd.map((h,i)=>`<th${i&&rows.every(r=>numCell(r[i]))?' class="n"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>i?`<td${numCell(x)?' class="n"':''}>${esc(x)}</td>`:`<th scope="row">${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`+(c.note?`<p class="t1Note">${esc(c.note)}</p>`:'')}

/* ---- maps ---- */
const MK={building:'#c9b2ff',house:'#f4c7a1',shop:'#ffd3de',green:'#a9dcb0',tree:'#5fb06a',water:'#9ccbe8',road:'#cfc6bc',path:'#b8a58c',rail:'#55505e',car:'#e5dccf',sport:'#b7e3c4',farm:'#e8e0a8',sand:'#f3e3b0',other:'#dddddd'};
const NEWC='#d22d6a',MTXT='#24304d';
function mapSVG(m,dispW,cap){const mw=+m.w||400,mh=+m.h||280,s=dispW/mw,H=Math.round(mh*s),id='t1m'+(++UID);
  const P=str=>String(str||'').trim().split(/\s+/).map(p=>p.split(',').map(Number)).filter(p=>p.length===2&&isN(p[0])&&isN(p[1])).map(([x,y])=>[x*s,y*s]);
  const ps=a=>a.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
  const label=(lb,x,y,rot,mw)=>{if(!lb)return '';const w=String(lb).split(/\s+/);let ln=[];for(let i=0;i<w.length;i+=2)ln.push(w.slice(i,i+2).join(' '));
    if(mw&&Math.max(...ln.map(t=>tw(t,11.5)))>mw)ln=w;let fs=11.5;if(mw){const lw=Math.max(...ln.map(t=>tw(t,11.5)));if(lw>mw)fs=Math.max(8.5,11.5*mw/lw)}const lh=fs+1.5;
    const y0=y-(ln.length-1)*lh/2+fs*.35;return `<text x="${f1(x)}" y="${f1(y0)}" text-anchor="middle" font-size="${f1(fs)}" font-weight="700" class="t1ML"${rot?` transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"`:''}>${ln.map((t,i)=>`<tspan x="${f1(x)}" dy="${i?f1(lh):0}">${esc(t)}</tspan>`).join('')}</text>`};
  let g=`<defs><pattern id="${id}f" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" fill="${MK.farm}"/><line x1="0" y1="0" x2="0" y2="7" stroke="#c9bd6c" stroke-width="2.6"/></pattern>
    <pattern id="${id}s" patternUnits="userSpaceOnUse" width="6" height="6"><rect width="6" height="6" fill="${MK.sand}"/><circle cx="2" cy="2" r=".9" fill="#d2b96e"/></pattern></defs>
    <rect width="${dispW}" height="${H}" rx="10" class="t1Gnd"/>`,labels='';
  const fill=k=>k==='farm'?`url(#${id}f)`:k==='sand'?`url(#${id}s)`:(MK[k]||MK.other);
  const nw=it=>it.new?` stroke="${NEWC}" stroke-width="2" stroke-dasharray="5 3"`:' stroke="rgba(36,48,77,.35)" stroke-width="1"';
  (m.items||[]).forEach(it=>{const k=MK[it.k]?it.k:'other',lb=it.label;
    if(it.pts&&['road','path','rail'].includes(k)){const a=P(it.pts);if(a.length<2)return;const w=(+it.width||(k==='road'?14:k==='rail'?8:4))*s;
      if(k==='road')g+=`<polyline points="${ps(a)}" fill="none" stroke="${MK.road}" stroke-width="${f1(Math.max(w,6))}" stroke-linejoin="round"/><polyline points="${ps(a)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-dasharray="8 7"/>`;
      else if(k==='path')g+=`<polyline points="${ps(a)}" fill="none" stroke="${MK.path}" stroke-width="${f1(clamp(w,2.5,6))}" stroke-dasharray="6 4" stroke-linecap="round"/>`;
      else g+=`<polyline points="${ps(a)}" fill="none" stroke="${MK.rail}" stroke-width="${f1(clamp(w*1.3,8,14))}" stroke-dasharray="2 7"/><polyline points="${ps(a)}" fill="none" stroke="${MK.rail}" stroke-width="3"/>`;
      if(it.new)g+=`<polyline points="${ps(a)}" fill="none" stroke="${NEWC}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
      if(lb){let best=0,bi=0;for(let i=1;i<a.length;i++){const d=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);if(d>best){best=d;bi=i}}
        const [p0,p1]=[a[bi-1],a[bi]];let ang=Math.atan2(p1[1]-p0[1],p1[0]-p0[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;
        const lx=isN(it.lx)?it.lx*s:(p0[0]+p1[0])/2,ly=isN(it.ly)?it.ly*s:(p0[1]+p1[1])/2;labels+=label(lb,lx,ly,Math.abs(ang)>2?ang:0)}
      return}
    if(it.pts){const a=P(it.pts);if(a.length<3)return;g+=`<polygon points="${ps(a)}" fill="${fill(k)}"${nw(it)}/>`;
      const cx=a.reduce((t,p)=>t+p[0],0)/a.length,cy=a.reduce((t,p)=>t+p[1],0)/a.length;labels+=label(lb,isN(it.lx)?it.lx*s:cx,isN(it.ly)?it.ly*s:cy);return}
    if(isN(it.r)){const x=it.x*s,y=it.y*s,r=Math.max(it.r*s,3);
      g+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill(k)}"${it.new?nw(it):k==='tree'?' stroke="#3d7f47" stroke-width="1.5"':nw(it)}/>`;
      labels+=label(lb,isN(it.lx)?it.lx*s:x,isN(it.ly)?it.ly*s:(k==='tree'?y+r+10:y));return}
    if(isN(it.x)&&isN(it.w)){const x=it.x*s,y=it.y*s,w=it.w*s,h=it.h*s;
      g+=`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="${fill(k)}"${nw(it)}/>`;
      if(k==='sport'&&w>16&&h>16)g+=`<rect x="${f1(x+4)}" y="${f1(y+4)}" width="${f1(w-8)}" height="${f1(h-8)}" fill="none" stroke="#fff" stroke-width="1.5"/>`+(w>=h?`<line x1="${f1(x+w/2)}" x2="${f1(x+w/2)}" y1="${f1(y+4)}" y2="${f1(y+h-4)}" stroke="#fff" stroke-width="1.5"/>`:`<line y1="${f1(y+h/2)}" y2="${f1(y+h/2)}" x1="${f1(x+4)}" x2="${f1(x+w-4)}" stroke="#fff" stroke-width="1.5"/>`);
      let lx=isN(it.lx)?it.lx*s:x+w/2,ly=isN(it.ly)?it.ly*s:y+h/2;
      if(k==='car'&&w>=18&&h>=18&&(!lb||h>=34)){const ps2=Math.min(15,w-6,h-6),px=x+w/2-ps2/2,py=lb?y+4:y+h/2-ps2/2;g+=`<rect x="${f1(px)}" y="${f1(py)}" width="${f1(ps2)}" height="${f1(ps2)}" rx="3" fill="#5b7cf0"/><text x="${f1(px+ps2/2)}" y="${f1(py+ps2/2+4)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">P</text>`;if(lb&&!isN(it.ly))ly=y+4+ps2+(h-ps2-4)/2}
      labels+=label(lb,lx,ly,0,isN(it.lx)?0:w-4)}});
  if(m.north){const x=dispW-16,y=8;labels+=`<g aria-hidden="true"><rect x="${x-11}" y="${y-4}" width="22" height="38" rx="7" fill="#fff" fill-opacity=".85"/><polygon points="${x},${y} ${x+6},${y+16} ${x},${y+12} ${x-6},${y+16}" fill="${MTXT}"/><text x="${x}" y="${y+29}" text-anchor="middle" font-size="12" font-weight="800" fill="${MTXT}">N</text></g>`}
  return svgOpen(dispW,H,cap)+g+labels+'</svg>'}
function mapHTML(c,W){const M=c.maps||[];if(!M.length)return '';const side=M.length>1&&(W-14)/2>=330,dw=Math.floor(side?(W-14)/2:W);
  const anyNew=M.some(m=>(m.items||[]).some(it=>it.new));
  return `<div class="t1Maps${side?' side':''}">${M.map(m=>`<div class="t1Map"><b>${esc(m.label||'')}</b>${mapSVG(m,dw,(c.title||'')+', '+(m.label||'')+': '+(m.items||[]).map(it=>it.label).filter(Boolean).join(', '))}</div>`).join('')}</div>`
    +(anyNew?`<ul class="t1Leg"><li><i class="t1NewK"></i>${L('viền đứt màu hồng = mới có','pink dashed outline = new')}</li></ul>`:'')}

/* ---- process ---- */
function procHTML(c,W){const st=c.steps||[];if(!st.length)return '';const grid=W>=560,cols=W>=680&&st.length>6?4:3;
  const box=(s,i)=>`<div class="t1Step"><span class="t1No">${i+1}</span><span class="t1Ic" aria-hidden="true">${esc(s.ic||'•')}</span><span class="t1St">${esc(s.t||'')}</span>${s.d?`<small>${esc(s.d)}</small>`:''}</div>`;
  let h='';
  if(!grid)h=`<ol class="t1Flow col">${st.map((s,i)=>`<li>${box(s,i)}</li>${i<st.length-1?'<li class="t1Ar" aria-hidden="true">↓</li>':''}`).join('')}</ol>`;
  else{let cells='';st.forEach((s,i)=>{const r=Math.floor(i/cols),p=i%cols,cc=r%2?cols-1-p:p;cells+=`<li style="grid-row:${r*2+1};grid-column:${cc*2+1}">${box(s,i)}</li>`;
      if(i<st.length-1){const r2=Math.floor((i+1)/cols);if(r2===r){const c2=r%2?cols-2-p:p+1;cells+=`<li class="t1Ar" aria-hidden="true" style="grid-row:${r*2+1};grid-column:${Math.min(cc,c2)*2+2}">${r%2?'←':'→'}</li>`}
        else cells+=`<li class="t1Ar" aria-hidden="true" style="grid-row:${r*2+2};grid-column:${cc*2+1}">↓</li>`}});
    h=`<ol class="t1Flow grid" style="grid-template-columns:${Array.from({length:cols},()=>'minmax(0,1fr)').join(' 28px ')}">${cells}</ol>`}
  if(c.cycle)h+=`<p class="t1Cyc">↻ ${L('quay lại bước 1: chu kỳ lặp lại','back to step 1: the cycle repeats')}</p>`;
  return h}

/* ---- entry point ---- */
function chartHTML(c,W){if(!c)return '';
  if(c.type==='mixed')return `<div class="t1Mix">${(c.parts||[]).map(p=>chartHTML(p,W)).join('')}</div>`;
  const f={line:lineSVG,bar:c.horiz?barHSVG:barVSVG,combo:comboSVG,pie:pieHTML,table:tableHTML,map:mapHTML,process:procHTML}[c.type];let inner='';
  try{inner=f?f(c,W):''}catch(e){inner='';try{console.warn('task1 chart',e)}catch(er){}}
  if(!inner)inner=`<p class="muted">${L('Không vẽ được biểu đồ này.','This chart could not be drawn.')}</p>`;
  return `<figure class="t1Fig t1F-${esc(c.type)}"><figcaption>${c.type==='process'&&c.cycle?'<span aria-hidden="true">🔄 </span>':''}${esc(c.title||'')}</figcaption>${inner}</figure>`}
function dataTable(c){if(!c)return '';
  if(c.type==='mixed')return (c.parts||[]).map(dataTable).join('');
  const t=(hd,rows,cap)=>`<div class="t1Tbl"><table>${cap?`<caption>${esc(cap)}</caption>`:''}<thead><tr>${hd.map((h,i)=>`<th${i?' class="n"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>i?`<td class="n">${esc(x)}</td>`:`<th scope="row">${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const u=x=>x?' ('+x+')':'';
  if(c.type==='line'||c.type==='bar')return t([''].concat((c.series||[]).map(s=>(s.n||'')+u(c.unit))),(c.cats||[]).map((x,i)=>[x].concat((c.series||[]).map(s=>fmt((s.v||[])[i])))),c.title);
  if(c.type==='combo'){const all=(c.bars||[]).map(s=>[s,c.unit]).concat((c.lines||[]).map(s=>[s,c.unit2]));return t([''].concat(all.map(([s,un])=>(s.n||'')+u(un))),(c.cats||[]).map((x,i)=>[x].concat(all.map(([s])=>fmt((s.v||[])[i])))),c.title)}
  if(c.type==='pie'){const P=c.pies||[],names=[];P.forEach(p=>(p.parts||[]).forEach(x=>{if(!names.includes(x[0]))names.push(x[0])}));
    return t([''].concat(P.map(p=>(p.label||'')+' (%)')),names.map(nm=>[nm].concat(P.map(p=>{const f=(p.parts||[]).find(x=>x[0]===nm);return f?fmt(f[1]):'–'}))),c.title)}
  return ''}

/* ================= writing plans per family (our own wording) ================= */
const BASE=(intro,ov,b1,b2)=>[[`<b>Mở bài</b> (1 câu): ${intro[0]}`,`<b>Introduction</b> (1 sentence): ${intro[1]}`],[`<b>Tổng quan</b> (2 câu, không số liệu): ${ov[0]}`,`<b>Overview</b> (2 sentences, no figures): ${ov[1]}`],[`<b>Thân bài 1</b>: ${b1[0]}`,`<b>Body 1</b>: ${b1[1]}`],[`<b>Thân bài 2</b>: ${b2[0]}`,`<b>Body 2</b>: ${b2[1]}`]];
const PLAN={
 line:{plan:BASE(['diễn đạt lại đề: <i>shows → illustrates</i>, <i>the percentage of → the proportion of</i>, <i>between 2000 and 2025 → over a 25-year period</i>.','paraphrase the prompt: <i>shows → illustrates</i>, <i>the percentage of → the proportion of</i>, <i>between 2000 and 2025 → over a 25-year period</i>.'],
   ['xu hướng chung (tăng, giảm, dao động) và đường nào cao nhất hoặc thay đổi nhiều nhất.','the general trend (up, down, fluctuating) and which line was highest or changed most.'],
   ['nhóm các đường có xu hướng giống nhau; nêu điểm đầu, điểm cuối, đỉnh hoặc đáy kèm năm.','group lines with similar trends; give the start, the end and any peak or low with its year.'],
   ['các đường còn lại, chỗ hai đường cắt nhau (<i>overtook</i>) và so sánh ở cuối giai đoạn.','the remaining lines, any crossing point (<i>overtook</i>) and a comparison at the end.']),
  tense:['Quá khứ đơn cho các năm đã qua (<i>rose, fell</i>); hiện tại đơn cho câu mở bài (<i>The graph shows</i>); phần dự báo dùng <i>is expected to, is projected to, will</i>.','Past simple for past years (<i>rose, fell</i>); present simple for the opening sentence (<i>The graph shows</i>); projections take <i>is expected to, is projected to, will</i>.'],
  ph:[['rose steadily from X to Y','tăng đều từ X lên Y'],['fell sharply to','giảm mạnh xuống'],['reached a peak of X in 2015','đạt đỉnh X vào năm 2015'],['hit a low of','chạm mức thấp nhất là'],['levelled off at around','chững lại ở khoảng'],['fluctuated between X and Y','dao động trong khoảng X đến Y'],['overtook','vượt qua'],['remained the highest throughout the period','luôn cao nhất suốt giai đoạn'],['is projected to reach','được dự báo sẽ đạt'],['more than doubled','tăng hơn gấp đôi']],
  mis:[['"increase from 20% at 2010": năm đi với <i>in</i>, viết "from 20% in 2010".','"increase from 20% at 2010": years take <i>in</i>, so "from 20% in 2010".'],['Kể từng năm một như danh sách; người chấm muốn thấy xu hướng và điểm nổi bật, không phải mọi con số.','Listing every year; examiners want trends and highlights, not every figure.'],['Nhầm <i>the number of</i> (danh từ đếm được: tourists) với <i>the amount of</i> (không đếm được: water).','Mixing up <i>the number of</i> (countable: tourists) and <i>the amount of</i> (uncountable: water).']]},
 bar:{plan:BASE(['diễn đạt lại đề, nói rõ nhóm được so sánh và thời gian (nếu có).','paraphrase the prompt, naming the groups compared and the time (if any).'],
   ['hạng mục cao nhất và thấp nhất; nếu có hai năm, thay đổi lớn nhất giữa hai năm.','the highest and lowest categories; with two years, the biggest change between them.'],
   ['nhóm các cột cao hoặc các hạng mục tăng; so sánh bằng số cụ thể.','the tall bars or the categories that rose, compared with exact figures.'],
   ['các cột thấp, hạng mục giảm hoặc ngoại lệ.','the short bars, the categories that fell, or the exception.']),
  tense:['Quá khứ đơn nếu biểu đồ có năm đã qua; hiện tại đơn nếu không có mốc thời gian (<i>Men in Arland spend…</i>).','Past simple when the chart shows past years; present simple when there is no time (<i>Men in Arland spend…</i>).'],
  ph:[['the highest figure was for','số liệu cao nhất thuộc về'],['by far the largest','lớn nhất, bỏ xa phần còn lại'],['compared with','so với'],['whereas / while','trong khi đó'],['twice as many X as Y','số X nhiều gấp đôi Y'],['slightly fewer than','ít hơn một chút so với'],['X and Y respectively','lần lượt là X và Y'],['the gap between A and B widened','khoảng cách giữa A và B nới rộng'],['ranked second','đứng thứ hai'],['a similar proportion','một tỉ lệ tương tự']],
  mis:[['So sánh sai: "more higher" → "higher"; "twice more than" → "twice as many as".','Wrong comparisons: "more higher" → "higher"; "twice more than" → "twice as many as".'],['Tả từng cột theo thứ tự trên hình thay vì nhóm các cột giống nhau.','Describing bars in the order they appear instead of grouping similar ones.'],['Quên đơn vị: viết "34" thay vì "34 minutes" hoặc "34%".','Dropping the unit: "34" instead of "34 minutes" or "34%".']]},
 pie:{plan:BASE(['<i>The pie charts compare the proportion of… in 1985 and 2025.</i>','<i>The pie charts compare the proportion of… in 1985 and 2025.</i>'],
   ['phần lớn nhất ở mỗi biểu đồ và thay đổi nổi bật nhất giữa các biểu đồ.','the largest share in each chart and the most striking change between charts.'],
   ['các phần lớn hoặc các phần tăng; dùng phân số (<i>just over a quarter</i>).','the big segments or those that grew; use fractions (<i>just over a quarter</i>).'],
   ['các phần nhỏ hoặc các phần giảm; gộp các phần rất nhỏ vào một câu.','the small segments or those that shrank; group the tiny ones in one sentence.']),
  tense:['Quá khứ đơn cho năm đã qua (<i>accounted for</i>); hiện tại đơn khi không có thời gian; tương lai cho dự báo.','Past simple for past years (<i>accounted for</i>); present simple when there is no time; future forms for projections.'],
  ph:[['accounted for','chiếm'],['made up','tạo nên, chiếm'],['the largest share','phần lớn nhất'],['just over a quarter','hơn một phần tư một chút'],['nearly half','gần một nửa'],['a fifth','một phần năm'],['the remaining X%','X% còn lại'],['compared with','so với'],['in contrast','ngược lại'],['respectively','lần lượt']],
  mis:[['"30 percentage": với con số dùng <i>30 percent</i> hoặc <i>30%</i>; <i>percentage</i> đi với <i>the</i>: <i>the percentage of</i>.','"30 percentage": with a number write <i>30 percent</i> or <i>30%</i>; <i>percentage</i> goes with <i>the</i>: <i>the percentage of</i>.'],['Nói "increased by 5%" khi tỉ lệ đi từ 10% lên 15%; đúng là tăng 5 điểm phần trăm (<i>rose from 10% to 15%</i>).','Saying "increased by 5%" when a share went from 10% to 15%; it rose by 5 percentage points (<i>rose from 10% to 15%</i>).'],['Tả từng biểu đồ riêng mà không so sánh giữa chúng.','Describing each pie separately without comparing them.']]},
 table:{plan:BASE(['diễn đạt lại đề, nêu các hàng/cột chính của bảng.','paraphrase the prompt, naming the main rows and columns.'],
   ['hàng cao nhất, thấp nhất và xu hướng chung giữa các cột.','the highest and lowest rows and the general pattern across columns.'],
   ['chọn số tiêu biểu cho nhóm thứ nhất (ví dụ các nước tăng).','key figures for the first group (for example the countries that rose).'],
   ['nhóm thứ hai (giảm hoặc ổn định) và ngoại lệ; không chép hết bảng.','the second group (falling or stable) and any exception; do not copy the whole table.']),
  tense:['Theo mốc thời gian trong bảng: quá khứ cho năm đã qua, hiện tại khi không có thời gian.','Follow the times in the table: past for past years, present when there is no time.'],
  ph:[['the figure for X was','số liệu của X là'],['topped the table','đứng đầu bảng'],['at the other end of the scale','ở phía ngược lại'],['ranged from X to Y','dao động từ X đến Y'],['by comparison','khi so sánh'],['the most significant change','thay đổi đáng kể nhất'],['roughly double','gần gấp đôi'],['followed by','tiếp theo là'],['a similar figure','một con số tương tự'],['while','trong khi']],
  mis:[['Chép gần hết số trong bảng; bài thành danh sách và mất điểm Hoàn thành yêu cầu đề.','Copying almost every figure; the answer becomes a list and loses Task achievement marks.'],['Bỏ tổng quan vì bảng không có "đường"; vẫn phải nêu hàng cao nhất, thấp nhất, xu hướng chung.','Skipping the overview because a table has no "lines"; still state the highest, lowest and overall pattern.'],['Sai giới từ: <i>in Arland</i> (nơi), <i>in 2025</i> (năm), <i>by 2025</i> (tới năm).','Wrong prepositions: <i>in Arland</i> (place), <i>in 2025</i> (year), <i>by 2025</i> (up to that year).']]},
 map:{plan:BASE(['<i>The maps illustrate the changes to… between 2000 and today.</i>','<i>The maps illustrate the changes to… between 2000 and today.</i>'],
   ['2 đến 3 thay đổi lớn nhất (đô thị hóa hơn, mất cây xanh, có đường mới) và những gì giữ nguyên.','the 2–3 biggest changes (more built-up, fewer trees, new roads) and what stayed the same.'],
   ['thay đổi ở một khu vực, nói rõ hướng (<i>in the north, to the west of</i>).','the changes in one area, with directions (<i>in the north, to the west of</i>).'],
   ['khu vực còn lại và các đặc điểm không đổi.','the other area and the features that did not change.']),
  tense:['Bị động quá khứ (<i>was built, were demolished</i>); với <i>today/now</i> dùng hiện tại hoàn thành bị động (<i>has been replaced</i>); hiện tại đơn để nói vị trí (<i>is located</i>).','Past passive (<i>was built, were demolished</i>); with <i>today/now</i> use present perfect passive (<i>has been replaced</i>); present simple for locations (<i>is located</i>).'],
  ph:[['was replaced by','được thay bằng'],['was demolished to make way for','bị phá bỏ để nhường chỗ cho'],['was converted into','được chuyển thành'],['was extended','được mở rộng'],['was relocated to','được dời tới'],['a new X was constructed','một X mới được xây'],['remained unchanged','giữ nguyên'],['to the north of','ở phía bắc của'],['opposite / next to','đối diện / bên cạnh'],['the area was transformed','khu vực đã thay đổi hoàn toàn']],
  mis:[['Thiếu <i>be</i> trong bị động: "The trees cut down" → "The trees were cut down".','Missing <i>be</i> in the passive: "The trees cut down" → "The trees were cut down".'],['Không nêu hướng hay vị trí, người đọc không biết thay đổi ở đâu.','Giving no direction or position, so the reader cannot tell where the change is.'],['Tả hai bản đồ riêng rẽ thay vì nói cái gì đã thay đổi.','Describing each map separately instead of saying what changed.']]},
 process:{plan:BASE(['<i>The diagram illustrates how… is produced / the stages in…</i>','<i>The diagram illustrates how… is produced / the stages in…</i>'],
   ['có bao nhiêu bước, bắt đầu và kết thúc ở đâu; là quy trình nối tiếp hay chu kỳ lặp lại.','how many stages, where it begins and ends; whether it is linear or a repeating cycle.'],
   ['nửa đầu các bước, theo đúng thứ tự.','the first half of the stages, in order.'],
   ['nửa sau các bước đến sản phẩm cuối (hoặc quay lại bước 1).','the second half up to the final product (or back to stage 1).']),
  tense:['Hiện tại đơn; bị động cho quy trình sản xuất (<i>is collected, are heated</i>); chủ động cho chu kỳ tự nhiên (<i>the larvae hatch</i>).','Present simple; passive for man-made processes (<i>is collected, are heated</i>); active for natural cycles (<i>the larvae hatch</i>).'],
  ph:[['The process begins with','Quy trình bắt đầu với'],['Once X is…, it is…','Khi X đã được…, nó được…'],['After that / Next','Sau đó / Tiếp theo'],['Following this','Tiếp nối bước này'],['Subsequently','Sau đó (trang trọng)'],['At the next stage','Ở giai đoạn tiếp theo'],['is then transported to','sau đó được chuyển tới'],['In the final stage','Ở bước cuối cùng'],['the cycle then repeats','chu kỳ lại lặp lại'],['consists of X distinct stages','gồm X giai đoạn riêng biệt']],
  mis:[['Thiếu <i>is/are</i>: "The paper collected" → "The paper is collected".','Missing <i>is/are</i>: "The paper collected" → "The paper is collected".'],['Câu nào cũng bắt đầu bằng "Then"; hãy đổi: <i>after that, once…, following this</i>.','Starting every sentence with "Then"; vary it: <i>after that, once…, following this</i>.'],['Thêm ý kiến hoặc giải thích không có trên hình.','Adding opinions or explanations that are not in the diagram.']]},
 mixed:{plan:BASE(['diễn đạt lại cả hai biểu đồ trong 1 đến 2 câu.','paraphrase both charts in one or two sentences.'],
   ['một ý chính cho mỗi biểu đồ; nối hai ý nếu chúng liên quan.','one main point from each chart; link them if they are related.'],
   ['biểu đồ thứ nhất với số liệu chọn lọc.','the first chart with selected figures.'],
   ['biểu đồ thứ hai; hai đoạn thân bài dài gần bằng nhau.','the second chart; keep the two body paragraphs about the same length.']),
  tense:['Theo từng biểu đồ: quá khứ cho năm đã qua, hiện tại khi không có thời gian, bị động cho quy trình hoặc bản đồ.','Chart by chart: past for past years, present when there is no time, passive for a process or map.'],
  ph:[['The bar chart illustrates…, while the pie chart shows…','Biểu đồ cột cho thấy…, còn biểu đồ tròn cho thấy…'],['As for','Còn về'],['Turning to','Chuyển sang'],['In terms of','Xét về'],['peaked at','đạt đỉnh ở'],['in the same period','trong cùng giai đoạn'],['accounted for','chiếm'],['the remaining','phần còn lại'],['in comparison','khi so sánh'],['on the left axis / right axis','theo trục trái / trục phải']],
  mis:[['Chỉ viết về một biểu đồ; phải viết cả hai.','Writing about only one chart; both must be covered.'],['Nối hai biểu đồ bằng nguyên nhân (<i>because</i>); Task 1 chỉ báo cáo số liệu.','Linking the charts with causes (<i>because</i>); Task 1 only reports data.'],['Đọc nhầm trục: biểu đồ kết hợp có hai trục với hai đơn vị khác nhau.','Misreading the axes: a combined chart has two axes with different units.']]}};

/* ================= self-marking descriptors for Task 1 (our own short wording) ================= */
const CRIT={
 ta:[['Hoàn thành yêu cầu đề (Task achievement)','Task achievement'],{5:['Kể lại chi tiết một cách máy móc; không có tổng quan rõ; số liệu có thể thiếu hoặc sai.','Recounts detail mechanically with no clear overview; figures may be missing or wrong.'],6:['Có tổng quan và chọn được thông tin phù hợp, nhưng có chi tiết thừa, thiếu hoặc chưa chính xác.','Has an overview with suitable information, but some details are irrelevant, missing or inaccurate.'],7:['Tổng quan rõ về xu hướng hoặc khác biệt chính; các đặc điểm chính được nêu với số liệu chính xác.','A clear overview of the main trends or differences; key features are covered with accurate figures.'],8:['Đáp ứng đầy đủ đề; đặc điểm chính được chọn lọc khéo và minh họa bằng số liệu chính xác.','Fully meets the task; key features are well selected and illustrated with accurate figures.']}],
 cc:[['Mạch lạc và liên kết','Coherence and cohesion'],{5:['Có sắp xếp nhưng khó theo dõi; từ nối máy móc (Firstly, Secondly) hoặc sai; liệt kê số không nhóm.','Some organisation but hard to follow; mechanical or faulty linkers (Firstly, Secondly); figures listed without grouping.'],6:['Sắp xếp mạch lạc, có nhóm số liệu; từ nối đúng phần lớn nhưng đôi khi máy móc hoặc lặp (then, and).','Coherent, with some grouping of data; linkers mostly right but sometimes mechanical or repeated (then, and).'],7:['Số liệu nhóm hợp lý theo đoạn; liên kết đa dạng (while, by contrast, the former), đôi khi hơi nhiều.','Data grouped logically by paragraph; a range of cohesive devices (while, by contrast, the former), sometimes overused.'],8:['Trình tự tự nhiên, dễ theo dõi; liên kết tinh tế; chia đoạn khéo.','Natural sequencing that is easy to follow; subtle cohesion; skilful paragraphing.']}],
 lr:[['Từ vựng','Lexical resource'],{5:['Vốn từ hạn chế, lặp "increase/decrease"; lỗi chính tả hoặc cấu tạo từ đôi khi gây khó hiểu.','Limited vocabulary repeating "increase/decrease"; spelling or word-form errors sometimes confuse.'],6:['Đủ từ cho xu hướng và so sánh; có thử từ ít phổ biến (plummet, plateau) nhưng còn sai collocation.','Enough words for trends and comparisons; tries less common ones (plummet, plateau) with some collocation errors.'],7:['Dùng linh hoạt từ chỉ xu hướng và mức độ (a marginal rise, roughly a third); ít lỗi.','Flexible trend and degree language (a marginal rise, roughly a third); few errors.'],8:['Từ vựng rộng và chính xác (accounted for, overtook, more than tripled); hiếm khi sai.','Wide, precise vocabulary (accounted for, overtook, more than tripled); rare errors.']}],
 gra:[['Ngữ pháp','Grammatical range and accuracy'],{5:['Chủ yếu câu đơn; câu phức (which, while) hay sai; nhiều lỗi thì, số nhiều, giới từ (at 2010).','Mostly simple sentences; complex ones (which, while) often go wrong; many tense, plural and preposition errors (at 2010).'],6:['Kết hợp câu đơn và câu phức; có lỗi thì, mạo từ nhưng ít khi gây khó hiểu.','A mix of simple and complex sentences; tense and article errors rarely block meaning.'],7:['Nhiều cấu trúc phức (mệnh đề quan hệ, bị động, phân từ: rising to…); phần lớn câu không lỗi.','A variety of complex structures (relative clauses, passives, participles: rising to…); most sentences error-free.'],8:['Cấu trúc đa dạng, linh hoạt; gần như không có lỗi.','A wide range of structures used flexibly; almost error-free.']}]};
const CR=['ta','cc','lr','gra'];

/* ================= text checks (no AI needed) ================= */
const RX=a=>a.map(([n,re])=>[n,new RegExp('\\b(?:'+re+')\\b','i')]);
const W_TREND=RX([['rose','rose|rise[sn]?|rising'],['increased','increase[sd]?|increasing'],['grew','grew|grow[sn]?|growing'],['climbed','climb(?:ed|s|ing)?'],['fell','fell|fall(?:s|en|ing)?'],['declined','decline[sd]?|declining'],['dropped','drop(?:ped|s|ping)?'],['decreased','decrease[sd]?|decreasing'],['peaked','peak(?:ed|s|ing)?'],['plateaued','plateau(?:ed|s|ing)?'],['levelled off','level(?:l?ed|l?ing|s)\\s+off'],['fluctuated','fluctuat(?:e|ed|es|ing)'],['remained stable','remain(?:ed|s|ing)?\\s+(?:stable|steady|constant|unchanged)'],['doubled','doubl(?:e|ed|es|ing)'],['tripled','tripl(?:e|ed|es|ing)'],['halved','halv(?:e|ed|es|ing)'],['overtook','overt(?:ook|ake|akes|aken|aking)'],['surpassed','surpass(?:ed|es|ing)?']]);
const W_COMP=RX([['whereas','whereas'],['while','while'],['compared with','compared\\s+(?:with|to)'],['in contrast','in\\s+contrast'],['by contrast','by\\s+contrast'],['the largest','the\\s+largest'],['the smallest','the\\s+smallest'],['twice','twice'],['half','half'],['respectively','respectively'],['accounted for','account(?:s|ed|ing)?\\s+for'],['made up','made\\s+up|make[s]?\\s+up|making\\s+up'],['proportion','proportions?'],['share','shares?']]);
const W_MAP=RX([['was built','was\\s+built'],['were built','were\\s+built'],['was replaced','(?:was|were|has\\s+been|have\\s+been)\\s+replaced'],['was demolished','(?:was|were|has\\s+been|have\\s+been)\\s+(?:demolished|knocked\\s+down|pulled\\s+down)'],['was converted','(?:was|were|has\\s+been|have\\s+been)\\s+converted'],['was extended','(?:was|were|has\\s+been|have\\s+been)\\s+extended'],['was relocated','(?:was|were|has\\s+been|have\\s+been)\\s+(?:relocated|moved)'],['has been','has\\s+been|have\\s+been'],['now','now'],['construction','construction|constructed'],['removed','removed'],['added','added']]);
const W_SEQ=RX([['first','first(?:ly)?'],['then','then'],['next','next'],['after that','after\\s+that|afterwards'],['once','once'],['following this','following\\s+(?:this|that)'],['subsequently','subsequently'],['finally','finally'],['before','before'],['after','after']]);
const PASS=/\b(?:is|are)\s+(?:\w+ly\s+|then\s+|first\s+|next\s+|now\s+)?(?:\w+ed|built|made|put|sent|kept|left|cut|set|sold|held|fed|ground|brought|taken|given|known|grown|spun|laid|shown|drawn|frozen|chosen|thrown|blown|sewn|woven|spread|split|shaken|broken|eaten|hidden|torn|bound|wound|found|bought|caught|dug|hung|shut|beaten|written|driven|done|seen|got|gotten)\b/gi;
const words=s=>(String(s).toLowerCase().match(/[a-z0-9]+/g)||[]);
function copied(prompt,text){const first=String(prompt||'').split(/\n/)[0].split(/(?<=[.!?])\s/)[0],pw=words(first),tw2=' '+words(text).join(' ')+' ';
  for(let i=0;i+7<=pw.length;i++){const g=pw.slice(i,i+7).join(' ');if(tw2.includes(' '+g+' '))return g}return ''}
function check(t,x){const f=famOf(x),types=partTypes(x.chart),cyc=types.includes('process')&&(x.chart.cycle||(x.chart.parts||[]).some(p=>p.cycle));
  const n=wc(t),paras=t.split(/\n\s*\n/).filter(y=>y.trim()).length,low=t.toLowerCase();
  const isProc=f==='process',ovRe=/\b(overall|in general|it is clear that|the most striking|in summary|at a glance)\b/i;
  const ov=ovRe.test(t)||(isProc&&/\b(stages?|steps?)\b/i.test(t));
  const nums=(t.match(/\d+(?:[.,]\d+)*/g)||[]).length;
  const opRe=isProc?/\b(i think|in my opinion|i believe)\b/i:/\b(i think|in my opinion|i believe|because|due to|this is because)\b/i,op=(low.match(opRe)||[])[0]||'';
  const cp=copied(x.prompt,t);
  const lists=[];const add=(nm,ls)=>{if(!lists.some(z=>z[0][0]===nm[0]))lists.push([nm,ls])};
  types.forEach(ty=>{if(['line','bar','combo'].includes(ty))add(['Từ chỉ xu hướng','Trend words'],W_TREND);if(['pie','table','bar'].includes(ty))add(['Từ so sánh','Comparison words'],W_COMP);
    if(ty==='map')add(['Từ chỉ thay đổi','Change words'],W_MAP);if(ty==='process')add(['Từ chỉ trình tự','Sequence words'],W_SEQ)});
  const found=lists.map(([nm,ls])=>[nm,ls.filter(([,re])=>re.test(t)).map(z=>z[0]),ls]);
  const pass=types.includes('process')?(t.match(PASS)||[]).length:-1;
  return {n,paras,ov,nums,skipNums:isProc||f==='map',op,cp,found,pass,cyc,isProc}}
function checkHTML(c){if(!c.n)return `<p class="muted">${L('Bắt đầu viết, các mục kiểm tra sẽ hiện ở đây.','Start writing and the checks will appear here.')}</p>`;
  const li=(ok,txt)=>`<li class="${ok?'ok':'no'}">${ok?'✓':'•'} ${txt}</li>`;
  let h=li(c.n>=150,L('Số từ','Words')+': <b>'+c.n+'</b> / 150'+(c.n<150?' · '+L('bài dưới 150 từ bị trừ điểm','answers under 150 words lose marks'):''))
   +li(c.paras>=3,L('Số đoạn','Paragraphs')+': <b>'+c.paras+'</b>'+(c.paras<3?' · '+L('nên có mở bài, tổng quan và 2 đoạn thân bài (cách nhau một dòng trống)','aim for an introduction, an overview and 2 body paragraphs (a blank line between them)'):''))
   +li(c.ov,c.ov?L('Có câu tổng quan','Overview found'):L('Chưa thấy câu tổng quan','No overview yet')+' · '+(c.isProc?L('thử "Overall, there are … stages…"','try "Overall, there are … stages…"'):L('thử "Overall, …" hoặc "It is clear that …"','try "Overall, …" or "It is clear that …"')));
  if(!c.skipNums)h+=li(c.nums>=4,L('Số liệu được dẫn','Figures quoted')+': <b>'+c.nums+'</b>'+(c.nums<4?' · '+L('nên dẫn ít nhất 4 số liệu','quote at least 4 figures'):''));
  h+=li(!c.op,c.op?L('Có ý kiến hoặc nguyên nhân','Opinion or cause found')+': "'+esc(c.op)+'" · '+L('Task 1 chỉ báo cáo số liệu, không giải thích','Task 1 reports data only, no explanations'):L('Không có ý kiến cá nhân hay nguyên nhân','No opinions or causes'));
  h+=li(!c.cp,c.cp?L('Mở bài chép từ đề','Introduction copied from the prompt')+': "'+esc(c.cp)+'…" · '+L('hãy diễn đạt lại bằng từ của bạn','paraphrase it in your own words'):L('Mở bài không chép nguyên câu đề','Introduction is not copied from the prompt'));
  c.found.forEach(([nm,got,ls])=>{h+=li(got.length>=3,T(nm)+' ('+got.length+'): '+(got.length?esc(got.join(', ')):L('chưa có','none yet'))+(got.length<3?' · '+L('thử','try')+': '+esc(ls.filter(z=>!got.includes(z[0])).slice(0,4).map(z=>z[0]).join(', ')):''))});
  if(c.pass>=0)h+=li(c.pass>=4,L('Câu bị động (is/are + V3)','Passives (is/are + past participle)')+': <b>'+c.pass+'</b>'+(c.pass<4?' · '+(c.cyc?L('chu kỳ tự nhiên có thể dùng chủ động, nhưng vài câu bị động vẫn tốt','a natural cycle may use active verbs, but a few passives still help'):L('quy trình sản xuất nên dùng ít nhất 4 câu bị động','a man-made process needs at least 4 passives')):''));
  return `<ul class="md-chk">${h}</ul>`}

/* ================= styles ================= */
const css=document.createElement('style');css.textContent=`
#t1Root{scroll-margin-top:76px}
.t1Chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}.t1Chips button{min-height:40px;padding:0 14px;font-size:15.5px}
.t1Chips button span{opacity:.75;font-weight:600;margin-left:4px}
.md-grid>button .t1Ty{font-size:14px;color:var(--soft)}
.t1Two{display:grid;gap:8px}
@media(min-width:1000px){.t1Two{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:24px;align-items:start}
 .t1L{position:sticky;top:76px;max-height:calc(100vh - 88px);overflow:auto;scrollbar-width:thin;padding-right:4px}}
.t1Fig{margin:12px 0 6px;position:relative;color:var(--ink)}
.t1Fig>figcaption{font-weight:700;font-size:16px;line-height:1.35;margin:0 0 6px}
.t1Svg{display:block;max-width:100%;height:auto;overflow:visible;font-family:inherit}
.t1Svg text{fill:currentColor}.t1Svg text.ax{fill:var(--soft)}
.t1Svg .gr{stroke:currentColor;stroke-opacity:.13;stroke-width:1}.t1Svg .axl{stroke:currentColor;stroke-opacity:.5;stroke-width:1.2}
.t1Svg .t1Proj{fill:currentColor;fill-opacity:.05}
.t1Svg .t1Slice{stroke:var(--card);stroke-width:2}.t1Svg .t1Lead{stroke:currentColor;stroke-opacity:.6;stroke-width:1.2}
.t1Svg [data-tip]{cursor:pointer}
.t1Leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14.5px;line-height:1.4;margin:8px 0 0;padding:0;list-style:none}
.t1Leg li{display:flex;align-items:center;gap:7px}.t1Leg i{width:14px;height:14px;border-radius:4px;flex:none}
.t1Leg i.ln{width:22px;height:0;border-radius:0;border-top:4px solid;background:none!important}.t1Leg i.dash{width:22px;height:0;border-radius:0;border-top:3px dashed;background:none!important}
.t1Leg i.t1NewK{width:22px;height:12px;border:2px dashed ${NEWC};border-radius:3px;background:#f4c7a1}
.t1Pies{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}.t1Pie{display:flex;flex-direction:column;align-items:center;max-width:100%}
.t1Pie>b{font-size:16px;margin-top:2px}.t1Pie .t1Leg{justify-content:center;margin-top:4px}
.t1Tbl{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:4px 0;border-radius:14px;border:1px solid var(--line)}
.t1Tbl table{border-collapse:collapse;width:100%;font-size:15.5px;line-height:1.4}
.t1Tbl caption{text-align:left;font-weight:700;padding:8px 12px 2px;font-size:14.5px;color:var(--soft)}
.t1Tbl th,.t1Tbl td{padding:8px 12px;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap}.t1Tbl tr:last-child>*{border-bottom:0}
.t1Tbl thead th{background:var(--lav);font-weight:700}.t1Tbl tbody th{font-weight:700}.t1Tbl .n{text-align:right;font-variant-numeric:tabular-nums}
.t1Tbl tbody tr:nth-child(even){background:var(--bg)}
.t1Note{font-size:14px;color:var(--soft);margin:6px 0 0}
.t1Maps{display:grid;gap:14px}.t1Maps.side{grid-template-columns:1fr 1fr}.t1Map>b{display:block;font-size:16px;margin-bottom:4px}
.t1Map .t1Gnd{fill:light-dark(#f6f3ec,#e3e6ee)}.t1Map svg text.t1ML{fill:${MTXT};paint-order:stroke;stroke:#fff;stroke-opacity:.85;stroke-width:3px;stroke-linejoin:round}
.t1Flow{list-style:none;margin:6px 0 0;padding:0}.t1Flow.col{display:grid;gap:2px;justify-items:stretch}
.t1Flow.grid{display:grid;align-items:stretch;row-gap:2px}
.t1Flow .t1Ar{display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;color:var(--rose);line-height:1;min-height:26px}
.t1Step{height:100%;display:grid;grid-template-columns:auto auto minmax(0,1fr);column-gap:10px;align-items:center;background:var(--bg);border:2px solid var(--line);border-radius:16px;padding:8px 12px;font-size:15.5px;line-height:1.3}
.t1Step .t1No{grid-row:1/3;display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:var(--rose);color:var(--on);font-weight:800;font-size:14px}
.t1Step .t1Ic{grid-row:1/3;font-size:24px;line-height:1}.t1Step .t1St:last-child{grid-row:1/3}.t1Step .t1St{font-weight:700}.t1Step small{grid-column:3;color:var(--soft);font-size:14px}
.t1Flow.grid .t1Step{grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto auto;align-content:start;row-gap:4px}
.t1Flow.grid .t1Step .t1No{grid-row:1;width:28px;height:28px;font-size:13.5px}.t1Flow.grid .t1Step .t1Ic{grid-row:1;grid-column:2;text-align:right}
.t1Flow.grid .t1Step .t1St,.t1Flow.grid .t1Step small{grid-column:1/3}
.t1Cyc{margin:8px 0 0;font-weight:700;color:var(--rose);text-align:center;font-size:16px}
.t1Mix>.t1Fig+.t1Fig{margin-top:22px;padding-top:14px;border-top:1px dashed var(--line)}
.t1Data{margin:10px 0 4px}.t1Data summary{cursor:pointer;font-weight:700;color:var(--rose);font-size:16px;min-height:40px;display:flex;align-items:center}
.t1Data .t1Tbl+.t1Tbl{margin-top:10px}
.t1Tip{position:fixed;z-index:79;max-width:min(300px,90vw);background:var(--ink);color:var(--bg);padding:6px 12px;border-radius:12px;font-size:15px;line-height:1.35;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.2)}.t1Tip[hidden]{display:none}
.t1Plan ol{padding-left:22px;margin:6px 0}.t1Plan li{margin:5px 0}.t1Plan h4{margin:16px 0 4px;font-size:18px}
.t1Ph{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:6px;margin:6px 0;padding:0;list-style:none}
.t1Ph li{background:var(--bg);border-radius:12px;padding:6px 12px;line-height:1.35}.t1Ph b{display:block}.t1Ph span{color:var(--soft);font-size:15px}
.t1Timer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}.t1Timer b{font-family:"Baloo 2",sans-serif;font-size:28px;min-width:3.2em;line-height:1}
.t1Timer button{min-height:40px;padding:0 14px;font-size:15.5px}.t1Timer b.up{color:var(--bad)}
.t1Keys{display:grid;gap:6px;margin:6px 0 10px}.t1Keys label{display:flex;gap:10px;align-items:flex-start;background:var(--bg);border-radius:12px;padding:8px 12px;cursor:pointer}.t1Keys input{width:auto;margin-top:6px}
.t1Warn{background:var(--rose2);border-radius:14px;padding:8px 12px;margin:8px 0;font-size:16px}
.t1Load{display:flex;gap:10px;align-items:center;flex-wrap:wrap;color:var(--soft);font-weight:600}
`;document.head.appendChild(css);

/* ================= the card ================= */
const host=document.getElementById('mdWrite');if(!host)return;
const root=document.createElement('div');root.className='card';root.id='t1Root';root.style.marginTop='22px';host.parentNode.insertBefore(root,host);
const U={id:null,tab:0,fam:'all',st:'idle',W:0};
const DATA=()=>(Array.isArray(window.T1_DATA)?window.T1_DATA:[]).filter(x=>x&&x.id&&x.chart);
const findT=()=>DATA().find(x=>x.id===U.id);
const para=t=>String(t).split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
const lastMark=id=>{const o=peek(id);if(!o||!o.h||typeof o.h!=='object')return null;const e=Object.entries(o.h).filter(([,b])=>isN(+b)).sort();return e.length?+e[e.length-1][1]:null};

/* data loading on demand */
function load(){if(U.st==='loading'||U.st==='done')return;if(Array.isArray(window.T1_DATA)&&window.T1_DATA.length){U.st='done';return draw()}
  U.st='loading';draw();const e=document.createElement('script');e.src=window.T1_SRC||'task1-data.js';e.async=true;
  e.onload=()=>{U.st=Array.isArray(window.T1_DATA)?'done':'error';draw()};e.onerror=()=>{U.st='error';e.remove();draw()};document.body.appendChild(e)}
if(Array.isArray(window.T1_DATA)&&window.T1_DATA.length)U.st='done';
else if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();load()}},{rootMargin:'400px'});io.observe(root)}
else load();

/* timer */
const TM={id:null,left:1200,iv:0};
const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function tmShow(){const b=root.querySelector('#t1Clock');if(b){b.textContent=mmss(TM.left);b.classList.toggle('up',TM.left<=0)}const g=root.querySelector('[data-t1tm="go"]');if(g)g.textContent=TM.iv?'⏸ '+L('Tạm dừng','Pause'):'▶ '+L(TM.left<1200&&TM.left>0?'Tiếp tục':'Bắt đầu 20 phút',TM.left<1200&&TM.left>0?'Resume':'Start 20 minutes')}
function tmStop(){clearInterval(TM.iv);TM.iv=0}
function tmGo(){if(TM.iv){tmStop();return tmShow()}if(TM.left<=0)TM.left=1200;TM.iv=setInterval(()=>{TM.left--;if(TM.left<=0){TM.left=0;tmStop();toast(L('Hết 20 phút! Đọc lại bài và kiểm tra số liệu nhé.','20 minutes are up! Read your answer again and check the figures.'))}tmShow()},1000);tmShow()}
function tmReset(){tmStop();TM.left=1200;tmShow()}

/* views */
function head(t){return `<div class="row" style="justify-content:space-between;gap:8px"><h3 style="font-size:24px;margin:0">📊 ${L('IELTS Writing Task 1 · 30 đề có biểu đồ','IELTS Writing Task 1 · 30 charted tasks')}</h3>${t?`<button class="ghost" data-t1back>← ${L('Tất cả đề','All tasks')}</button>`:''}</div>
  <p class="muted">${L('Mỗi đề có biểu đồ riêng, ba bài mẫu ở band 5.5, 6.5 và 7.5 trở lên kèm điểm và nhận xét từng tiêu chí, dàn ý cho từng dạng biểu đồ, và phần tự chấm không cần AI.','Each task has its own chart, three model answers at band 5.5, 6.5 and 7.5+ with a score and comment per criterion, a writing plan for the chart type, and self-marking without AI.')}</p>`}
function listHTML(){const D=DATA();if(!D.length)return `<p class="muted">${L('Chưa có đề nào.','No tasks yet.')}</p>`;
  const cnt={};D.forEach(t=>{const f=famOf(t);cnt[f]=(cnt[f]||0)+1});
  const shown=D.filter(t=>U.fam==='all'||famOf(t)===U.fam);
  return `<div class="t1Chips" role="group" aria-label="${L('Lọc theo dạng biểu đồ','Filter by chart type')}"><button class="${U.fam==='all'?'':'ghost'}" data-t1fam="all" aria-pressed="${U.fam==='all'}">${L('Tất cả','All')}<span>${D.length}</span></button>${Object.keys(FAM).filter(f=>cnt[f]).map(f=>`<button class="${U.fam===f?'':'ghost'}" data-t1fam="${f}" aria-pressed="${U.fam===f}">${FAM[f][0]} ${famName(f)}<span>${cnt[f]}</span></button>`).join('')}<button class="soft" data-t1rand>🎲 ${L('Đề ngẫu nhiên','Random task')}</button></div>
  <div class="md-grid">${shown.map(t=>{const m=lastMark(t.id),f=famOf(t);return `<button data-t1t="${esc(t.id)}"><span class="t1Ty"><span aria-hidden="true">${FAM[f][0]}</span> ${esc(famName(f))}</span><b>${esc(T(t.t))}</b>${m!=null?`<span class="md-my">✓ ${L('Bạn tự chấm','Your self-mark')}: ${fmtB(m)}</span>`:''}</button>`}).join('')}</div>`}
function taskHTML(t){const f=famOf(t),dt=['map','process'].includes(t.chart.type)?'':dataTable(t.chart);
  return `<span class="badge">${FAM[f][0]} ${esc(famName(f))}</span><h3 style="font-size:24px;margin-top:8px">${esc(T(t.t))}</h3>
  <div class="t1Two"><div class="t1L"><div class="md-prompt">${esc(t.prompt||'')}</div><p class="muted" style="margin:0">${esc(t.pv||'')}</p>
    <div id="t1Chart"></div>${dt?`<details class="t1Data"><summary>${L('Xem số liệu dạng bảng','See the data as a table')}</summary>${dt}</details>`:''}</div>
  <div class="t1R" id="t1Pane">${paneHTML(t)}</div></div>`}
function paneHTML(t){const v=t.v||[],tabs=v.map((x,k)=>`<button class="${U.tab===k?'':'ghost'}" data-t1tab="${k}" aria-pressed="${U.tab===k}">Band ${esc(x.band)} · ${esc(x.cefr)}</button>`).join('')
    +`<button class="${U.tab==='plan'?'':'ghost'}" data-t1tab="plan" aria-pressed="${U.tab==='plan'}">📝 ${L('Cách viết dạng này','How to write this type')}</button><button class="${U.tab==='mine'?'':'ghost'}" data-t1tab="mine" aria-pressed="${U.tab==='mine'}">✍️ ${L('Bài của bạn và tự chấm','Your answer and self-mark')}</button>`;
  return `<div class="md-bands" role="group">${tabs}</div>`+(U.tab==='plan'?planHTML(t):U.tab==='mine'?mineHTML(t):modelHTML(t,v[U.tab]||v[0]))}
function modelHTML(t,v){if(!v)return '';const k=t.v.indexOf(v);
  return `<div class="md-text tapText">${para(v.text||'')}</div><p class="muted" style="margin:6px 0 0">${wc(v.text||'')} ${L('từ','words')}</p>
  <div class="md-crit">${CR.map(c=>{const x=v.c&&v.c[c];return x?`<div><b class="sc">${fmtB(x[0])}</b><span><b>${esc(T(CRIT[c][0]))}</b><br>${esc(L(x[1],x[2]))}</span></div>`:''}).join('')}</div>
  <h4 style="margin:14px 0 0">${k<t.v.length-1?L('Để lên band tiếp theo','To reach the next band'):L('Vì sao bài này đạt band cao','Why this scores high')}</h4><ul class="md-up">${(v.up||[]).map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul>`}
function planHTML(t){const f=famOf(t),p=PLAN[f]||PLAN.line;
  return `<div class="t1Plan"><h4 style="margin-top:4px">${FAM[f][0]} ${L('Dàn ý 4 đoạn cho dạng ','A 4-paragraph plan for ')}${esc(famName(f).toLowerCase())}</h4><ol>${p.plan.map(x=>`<li>${L(x[0],x[1])}</li>`).join('')}</ol>
  <h4>⏱ ${L('Dùng thì nào','Which tense')}</h4><p style="margin:0">${L(p.tense[0],p.tense[1])}</p>
  <h4>💬 ${L('Cụm từ hữu ích','Useful phrases')}</h4><ul class="t1Ph">${p.ph.map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul>
  <h4>⚠️ ${L('3 lỗi người Việt hay mắc','3 common mistakes Vietnamese learners make')}</h4><ul class="md-up">${p.mis.map(x=>`<li>${L(x[0],x[1])}</li>`).join('')}</ul>
  <h4>🎯 ${L('Những ý bài tốt phải có','What a good answer must include')}</h4><ul class="md-up">${(t.key||[]).map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul></div>`}
function estimate(o){return CR.every(k=>o.pick[k])?band(CR.reduce((a,k)=>a+ +o.pick[k],0)/CR.length):null}
function mineHTML(t){const o=S(t.id),est=estimate(o),keys=t.key||[],ticked=keys.filter((_,i)=>o.key[i]).length,low=keys.length&&ticked<keys.length/2&&wc(o.text)>=60;
  if(TM.id!==t.id){tmStop();TM.id=t.id;TM.left=1200}
  let h=`<div class="t1Timer"><b id="t1Clock" aria-live="off">${mmss(TM.left)}</b><button class="soft" data-t1tm="go"></button><button class="ghost" data-t1tm="reset">↺ ${L('Đặt lại','Reset')}</button><span class="muted">${L('Task 1 nên viết trong khoảng 20 phút (không bắt buộc).','Task 1 should take about 20 minutes (optional).')}</span></div>
  <p class="muted">${L('Viết bài của bạn (hoặc dán bài đã viết). Bài được lưu tự động.','Write your answer (or paste one). It saves automatically.')}</p>
  <textarea id="t1Txt" rows="12" placeholder="${L('Viết ở đây…','Write here…')}">${esc(o.text)}</textarea><div id="t1Chk">${checkHTML(check(o.text,t))}</div>`;
  if(keys.length)h+=`<h3 style="font-size:20px;margin-top:16px">${L('Bài của mình đã nhắc tới…','My answer mentions…')}</h3><div class="t1Keys">${keys.map((k,i)=>`<label><input type="checkbox" data-t1key="${i}" ${o.key[i]?'checked':''}><span>${esc(T(k))}</span></label>`).join('')}</div>`;
  h+=`<h3 style="font-size:20px;margin-top:16px">${L('Tự chấm theo 4 tiêu chí','Mark yourself on 4 criteria')}</h3><p class="muted" style="margin-top:-4px">${L('Với mỗi tiêu chí, chọn dòng mô tả đúng nhất bài của bạn. So với bài mẫu nếu phân vân.','For each criterion, pick the line that best describes your answer. Compare with the models if unsure.')}</p>`;
  if(low)h+=`<p class="t1Warn">💡 ${L('Bạn mới tích dưới một nửa số ý chính ở trên, nên điểm Hoàn thành yêu cầu đề nhiều khả năng chỉ tối đa 6.','You ticked fewer than half of the key features above, so Task achievement is probably 6 at most.')}</p>`;
  CR.forEach(k=>{h+=`<b>${esc(T(CRIT[k][0]))}</b><div class="md-pick">${[5,6,7,8].map(b=>`<label class="${+o.pick[k]===b?'on':''}"><input type="radio" name="t1-${k}" value="${b}" data-t1pick="${k}" ${+o.pick[k]===b?'checked':''}><b>${b}</b><span>${esc(L(...CRIT[k][1][b]))}</span></label>`).join('')}</div>`});
  h+=`<div class="md-est">${est!=null?`<b>${fmtB(est)}</b><span>${L('Band ước tính của bạn','Your estimated band')}${est>=7?' · C1':est>=5.5?' · B2':''}</span><button class="soft" data-t1save>${L('Lưu kết quả hôm nay','Save today\'s result')}</button>`:`<span>${L('Chọn đủ 4 tiêu chí để xem band ước tính.','Pick all 4 criteria to see your estimated band.')}</span>`}</div>`;
  const hist=Object.entries(o.h).filter(([,b])=>isN(+b)).sort();if(hist.length)h+=`<p class="muted" style="margin-top:8px">${L('Các lần tự chấm','Your self-marks')}: ${hist.slice(-6).map(([d,b])=>esc(d.split('-').reverse().slice(0,2).join('/'))+' → '+fmtB(b)).join(' · ')}</p>`;
  return h}

/* chart sizing for the current width */
const measure=()=>{const el=root.querySelector('#t1Chart');const w=el?el.clientWidth:0;return w?clamp(Math.floor(w),320,720):0};
function drawChart(force){const el=root.querySelector('#t1Chart'),t=findT();if(!el||!t)return;const w=measure();
  if(!force&&(!w||Math.abs(w-U.W)<=40))return;U.W=w;el.innerHTML=chartHTML(t.chart,w||560)}
function bindPane(){const ta=root.querySelector('#t1Txt');if(ta)ta.oninput=()=>{const o=S(U.id);o.text=ta.value;clearTimeout(ta._t);ta._t=setTimeout(()=>{B.save();const c=root.querySelector('#t1Chk');const t=findT();if(c&&t)c.innerHTML=checkHTML(check(o.text,t))},500)};tmShow()}
function drawPane(){const p=root.querySelector('#t1Pane'),t=findT();if(!p||!t)return draw();p.innerHTML=paneHTML(t);bindPane()}
function draw(){const t=U.id&&U.st==='done'&&findT();hideTip();
  let body;if(U.st==='done')body=t?taskHTML(t):listHTML();
  else if(U.st==='error')body=`<div class="t1Load">${L('Chưa tải được đề. Bạn kiểm tra mạng rồi thử lại nhé.','The tasks did not load. Check your connection and try again.')} <button class="soft" data-t1retry>↻ ${L('Thử lại','Try again')}</button></div>`;
  else body=`<p class="t1Load">${U.st==='loading'?L('Đang tải đề…','Loading tasks…'):''}</p>`;
  root.innerHTML=head(t)+body;
  if(t){U.W=0;drawChart(true);bindPane()}}

/* tap tooltips on chart points (titles are there too, for mouse users) */
const tip=document.createElement('div');tip.className='t1Tip';tip.hidden=true;document.body.appendChild(tip);
function hideTip(){tip.hidden=true}
addEventListener('scroll',hideTip,{passive:true});

root.addEventListener('click',e=>{const pt=e.target.closest('[data-tip]');
  if(pt&&root.contains(pt)){tip.textContent=pt.getAttribute('data-tip');tip.hidden=false;const r=pt.getBoundingClientRect(),tw3=tip.offsetWidth;
    tip.style.left=clamp(r.left+r.width/2-tw3/2,8,innerWidth-tw3-8)+'px';tip.style.top=Math.max(8,r.top-tip.offsetHeight-8)+'px';return}
  hideTip();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.t1retry!==undefined){U.st='idle';return load()}
  if(d.t1fam){U.fam=d.t1fam;return draw()}
  if(d.t1rand!==undefined){const D=DATA().filter(t=>(U.fam==='all'||famOf(t)===U.fam)&&t.id!==U.id);if(!D.length)return;U.id=D[Math.floor(Math.random()*D.length)].id;U.tab=0;draw();return root.scrollIntoView({block:'start'})}
  if(d.t1t){U.id=d.t1t;U.tab=0;draw();return root.scrollIntoView({block:'start'})}
  if(d.t1back!==undefined){U.id=null;tmStop();draw();return root.scrollIntoView({block:'start'})}
  if(d.t1tab){U.tab=d.t1tab==='plan'||d.t1tab==='mine'?d.t1tab:+d.t1tab;return drawPane()}
  if(d.t1tm==='go')return tmGo();if(d.t1tm==='reset')return tmReset();
  if(d.t1save!==undefined){const o=S(U.id),est=estimate(o);if(est==null)return;o.h[today()]=est;B.save();B.awardOnce('t1-'+U.id,10,'write');return drawPane()}});
root.addEventListener('change',e=>{const r=e.target.closest('[data-t1pick]');if(r){const o=S(U.id);o.pick[r.dataset.t1pick]=+r.value;B.save();return drawPane()}
  const k=e.target.closest('[data-t1key]');if(k){const o=S(U.id);o.key[k.dataset.t1key]=!!k.checked;B.save();return drawPane()}});

let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{hideTip();drawChart(false)},200)});
addEventListener('hashchange',()=>{if(location.hash==='#write'){load();setTimeout(()=>drawChart(false),60)}});
if(location.hash==='#write')load();
const lang=document.querySelector('.lang');if(lang)lang.addEventListener('click',()=>setTimeout(draw,0));
draw();
})();
