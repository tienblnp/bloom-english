/* Bloom English · TOEIC Part 1 pictures, drawn here (original flat illustrations, no photos).
   TOEIC_ART(name) returns an SVG string; every scene in tests/toeic-NN.js p1 names one of these. */
(function(){
const W=400,H=260,FL=228;
const C={sk:['#f2c9a5','#d9a27a','#a8714e','#f7d9bd'],hr:['#3a2a20','#1d1d1d','#8a5a2b','#c9a15b','#6b6b6b'],wall:'#eef2f8',wall2:'#f8f1e7',floor:'#d9cbb8',floor2:'#c7d3c0',wood:'#b98a5e',wood2:'#8d6440',metal:'#9aa6b2',dark:'#3d4756',glass:'#bfe0f2',green:'#5fa36b',green2:'#86c08f',sky:'#cfe8f7',paper:'#ffffff',box:'#d3a46a',box2:'#b9874c',red:'#d9534f',blue:'#4a86c8',navy:'#2f4a73',teal:'#2f9e8f',yel:'#f2c14e',org:'#e8873a',pink:'#e58fb0',purple:'#8a6cc9',gray:'#c9ced6'};
const r=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const rr=(x,y,w,h,rx,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
const ci=(x,y,rad,f,o='')=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${o}/>`;
const el=(x,y,rx,ry,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const ln=(x1,y1,x2,y2,c,w,o='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const pg=(pts,f,o='')=>`<polygon points="${pts}" fill="${f}" ${o}/>`;
const pa=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const rad=a=>a*Math.PI/180;
/* angle: 0 = straight down, 90 = to the right, -90 = to the left, 180 = up */
const pt=(x,y,len,a)=>[x+len*Math.sin(rad(a)),y+len*Math.cos(rad(a))];
/* A person standing (or sitting) with feet at (x,y). o: sh shirt, pa trousers, sk skin, hr hair, hs hair style,
   s scale, la/ra arms [upper,fore] angles, legs 'stand'|'walk'|'sit'|'kneel', face 1 (right) or -1 (left) for sitting. */
function person(x,y,o={}){const s=o.s||1,sk=o.sk||C.sk[0],hr=o.hr||C.hr[0],sh=o.sh||C.blue,pn=o.pa||C.navy,face=o.face||1;
  let g=`<g transform="translate(${x},${y}) scale(${s})">`;
  const hipY=o.legs==='sit'?-(o.seatH||44):o.legs==='kneel'?-36:-70,top=hipY-56,shY=top+6;
  /* legs */
  if(o.legs==='sit'){g+=ln(-8,hipY,-8+34*face,hipY,pn,12)+ln(8,hipY,8+30*face,hipY,pn,12)+ln(-8+34*face,hipY,-8+34*face,0,pn,11)+ln(8+30*face,hipY,8+30*face,0,pn,11)+el(-8+34*face+6*face,0,9,4,C.dark)+el(8+30*face+6*face,0,9,4,C.dark)}
  else if(o.legs==='kneel'){g+=ln(-7,hipY,-7,-4,pn,12)+ln(-7,-4,-30*face,-4,pn,11)+ln(8,hipY,22*face,hipY+6,pn,12)+ln(22*face,hipY+6,22*face,0,pn,11)+el(24*face,0,9,4,C.dark)}
  else{const sp=o.legs==='walk'?14:0;const [a1,b1]=pt(-7,hipY,70,sp),[a2,b2]=pt(7,hipY,70,-sp);g+=ln(-7,hipY,a1,b1-2,pn,12)+ln(7,hipY,a2,b2-2,pn,12)+el(a1+3,b1-2,9,4,C.dark)+el(a2+3,b2-2,9,4,C.dark)}
  /* torso */
  g+=rr(-18,top,36,hipY-top+6,12,sh);
  if(o.vest)g+=rr(-18,top,36,hipY-top+6,12,o.vest,'opacity=".9"')+r(-18,top+30,36,4,'#f4f4f4');
  if(o.apron)g+=rr(-14,top+14,28,hipY-top-6,6,o.apron);
  if(o.tie)g+=pg(`-3,${top+2} 3,${top+2} 4,${top+30} 0,${top+36} -4,${top+30}`,o.tie);
  /* arms */
  const arm=(sx,ang,fore,hand)=>{const [ex,ey]=pt(sx,shY,30,ang),[hx,hy]=pt(ex,ey,28,fore);return ln(sx,shY,ex,ey,sh,10)+ln(ex,ey,hx,hy,sh,9)+ci(hx,hy,5.5,sk)+(hand?hand(hx,hy):'')};
  const la=o.la||[-8,-4],ra=o.ra||[8,4];
  g+=arm(-15,la[0],la[1],o.lh)+arm(15,ra[0],ra[1],o.rh);
  /* head */
  const hy=top-16;g+=r(-5,top-6,10,8,sk)+ci(0,hy,14,sk);
  const hs=o.hs||'short';
  if(hs==='short')g+=pa(`M-14 ${hy-1} Q-14 ${hy-16} 0 ${hy-16} Q14 ${hy-16} 14 ${hy-1} Q8 ${hy-9} -14 ${hy-1}Z`,hr);
  else if(hs==='long')g+=pa(`M-15 ${hy+14} L-15 ${hy-2} Q-15 ${hy-17} 0 ${hy-17} Q15 ${hy-17} 15 ${hy-2} L15 ${hy+14} L10 ${hy+14} L10 ${hy-4} Q0 ${hy-12} -10 ${hy-4} L-10 ${hy+14}Z`,hr);
  else if(hs==='bun')g+=ci(0,hy-17,7,hr)+pa(`M-14 ${hy} Q-14 ${hy-16} 0 ${hy-16} Q14 ${hy-16} 14 ${hy} Q6 ${hy-10} -14 ${hy}Z`,hr);
  else if(hs==='helmet')g+=pa(`M-17 ${hy-3} Q-16 ${hy-22} 0 ${hy-22} Q16 ${hy-22} 17 ${hy-3}Z`,C.yel)+r(-19,hy-5,38,4,'#d9a92e');
  else if(hs==='cap')g+=pa(`M-14 ${hy-3} Q-14 ${hy-18} 0 ${hy-18} Q14 ${hy-18} 14 ${hy-3}Z`,o.capc||C.red)+r(0,hy-6,20,4,o.capc||C.red);
  else if(hs==='chef')g+=r(-11,hy-30,22,18,'#fff','stroke="#ddd"')+el(0,hy-30,14,8,'#fff','stroke="#ddd"');
  if(o.glasses)g+=`<g fill="none" stroke="${C.dark}" stroke-width="1.6"><circle cx="-5" cy="${hy+1}" r="4"/><circle cx="6" cy="${hy+1}" r="4"/><line x1="-1" y1="${hy+1}" x2="2" y2="${hy+1}"/></g>`;
  else g+=ci(-5,hy+1,1.6,C.dark)+ci(5,hy+1,1.6,C.dark);
  g+=pa(`M-4 ${hy+7} Q0 ${hy+10} 4 ${hy+7}`,'none',`stroke="${C.dark}" stroke-width="1.4" stroke-linecap="round"`);
  return g+'</g>'}
const plant=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})">${pg('-14,0 14,0 10,-22 -10,-22','#c97a4e')}${el(-8,-34,9,16,C.green,'transform="rotate(-25 -8 -34)"')}${el(8,-34,9,16,C.green2,'transform="rotate(25 8 -34)"')}${el(0,-42,8,18,C.green)}</g>`;
const tree=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})">${r(-7,-70,14,70,C.wood2)}${ci(0,-95,38,C.green)}${ci(-28,-78,24,C.green2)}${ci(28,-80,26,C.green2)}</g>`;
const win=(x,y,w,h)=>rr(x,y,w,h,4,C.glass,`stroke="#fff" stroke-width="6"`)+ln(x+w/2,y,x+w/2,y+h,'#fff',4)+ln(x,y+h/2,x+w,y+h/2,'#fff',4);
const room=(wall=C.wall,floor=C.floor)=>r(0,0,W,FL,wall)+r(0,FL,W,H-FL,floor)+ln(0,FL,W,FL,'#b8a993',2);
const out=(ground=C.floor2)=>r(0,0,W,H,C.sky)+r(0,FL-10,W,H-FL+10,ground);
const boxS=(x,y,w,h)=>r(x,y,w,h,C.box,'stroke="#9c6f3c" stroke-width="1.5"')+r(x+w/2-4,y,8,h,'#e8c48f',"opacity='.7'");
const chair=(x,y,c=C.blue,face=1)=>`<g transform="translate(${x},${y})">${r(-14,-44,28,6,c)}${r(face>0?-14:10,-80,4,40,c)}${ln(-12,-38,-12,0,C.dark,3)}${ln(12,-38,12,0,C.dark,3)}</g>`;
const S={
/* ---- Test 1 ---- */
ladder:()=>room()+win(250,40,110,80)+`<g>${ln(150,FL,180,70,C.metal,6)+ln(200,FL,180,70,C.metal,6)}${[0,1,2,3,4].map(i=>ln(153+i*6,FL-30-i*30,197-i*6,FL-30-i*30,C.metal,4)).join('')}</g>`+r(160,6,60,8,'#cfd6de')+el(190,20,22,8,'#f7f0c0')+person(190,FL-58,{sh:C.org,pa:C.navy,hs:'short',ra:[160,170],la:[-20,10]})+r(28,FL-60,70,60,C.wood)+r(28,FL-64,70,6,C.wood2)+r(40,FL-80,18,16,C.red)+r(62,FL-76,22,12,C.gray),
desk:()=>room(C.wall2)+win(40,40,90,70)+r(150,FL-80,200,10,C.wood)+r(160,FL-70,10,70,C.wood2)+r(330,FL-70,10,70,C.wood2)+pg(`235,${FL-82} 285,${FL-82} 290,${FL-86} 230,${FL-86}`,C.dark)+pg(`236,${FL-86} 284,${FL-86} 280,${FL-120} 240,${FL-120}`,'#5b6676')+r(244,FL-116,32,26,C.glass)+r(300,FL-96,14,16,C.paper,'stroke="#999"')+plant(330,FL-80,.7)+chair(205,FL,C.navy,1)+person(205,FL,{legs:'sit',seatH:44,face:1,sh:C.pink,pa:C.navy,hs:'long',hr:C.hr[2],la:[60,95],ra:[60,95],glasses:true}),
chairs:()=>room()+win(150,30,100,70)+win(270,30,100,70)+[0,1,2,3,4,5].map(i=>chair(70,FL-i*10,C.red,1)).join('')+[0,1,2,3,4].map(i=>chair(130,FL-i*10,C.blue,1)).join('')+r(300,FL-80,10,80,C.wood2)+pg(`230,${FL} 238,${FL} 300,${FL-110} 292,${FL-110}`,C.wood)+pg(`250,${FL} 258,${FL} 320,${FL-110} 312,${FL-110}`,C.wood),
bike:()=>out('#d5d0c8')+r(0,40,W,FL-50,'#f2e3d0')+win(40,70,70,60)+win(290,70,80,60)+r(150,60,90,FL-70,'#7a4d2e')+r(165,120,60,8,'#fff')+ln(10,FL-40,390,FL-40,C.dark,4)+[30,90,150,210,270,330,390].map(x=>ln(x,FL-40,x,FL-2,C.dark,4)).join('')+`<g fill="none" stroke="${C.dark}" stroke-width="5">${'<circle cx="130" cy="'+(FL-14)+'" r="28"/><circle cx="226" cy="'+(FL-14)+'" r="28"/>'}</g>${pg(`130,${FL-14} 168,${FL-56} 214,${FL-56} 226,${FL-14} 178,${FL-14}`,'none',`stroke="${C.teal}" stroke-width="6" stroke-linejoin="round"`)}${ln(168,FL-56,162,FL-70,C.dark,5)+ln(154,FL-72,170,FL-70,C.dark,5)+ln(214,FL-56,218,FL-74,C.dark,5)+ln(208,FL-76,228,FL-76,C.dark,5)}`+r(300,FL-46,60,6,C.metal)+ln(330,FL-40,330,FL,C.metal,4)+chair(290,FL,C.gray,1)+chair(370,FL,C.gray,-1),
cart:()=>room('#e8edf2','#cfd5dc')+[0,1].map(k=>`<g transform="translate(${k?260:20},0)">${r(0,40,120,6,C.metal)+r(0,100,120,6,C.metal)+r(0,160,120,6,C.metal)+r(0,40,5,FL-40,C.dark)+r(115,40,5,FL-40,C.dark)}${boxS(8,10,40,30)+boxS(55,14,50,26)+boxS(10,70,46,30)+boxS(62,76,40,24)+boxS(8,132,50,28)+boxS(66,136,44,24)}</g>`).join('')+r(160,FL-34,90,8,C.dark)+ci(170,FL-8,8,C.dark)+ci(240,FL-8,8,C.dark)+ln(165,FL-30,165,FL-16,C.dark,3)+ln(245,FL-30,245,FL-16,C.dark,3)+boxS(165,FL-76,40,42)+boxS(205,FL-66,40,32)+boxS(175,FL-104,34,28)+ln(250,FL-34,262,FL-86,C.dark,4)+person(290,FL,{legs:'walk',sh:C.teal,vest:C.org,pa:C.navy,hs:'cap',capc:C.blue,la:[-60,-80],ra:[-50,-80],face:-1}),
present:()=>room()+rr(40,40,160,100,6,'#fff','stroke="#cfd6de" stroke-width="4"')+[0,1,2,3].map(i=>r(62+i*34,120-[30,50,40,70][i],22,[30,50,40,70][i],[C.blue,C.teal,C.org,C.red][i])).join('')+ln(55,122,190,122,C.dark,2)+person(235,FL,{sh:'#fff',pa:C.dark,tie:C.red,hs:'short',hr:C.hr[1],la:[-150,-120],ra:[10,0],sk:C.sk[2]})+r(270,FL-56,120,8,C.wood)+r(275,FL-48,6,48,C.wood2)+r(380,FL-48,6,48,C.wood2)+chair(300,FL,C.navy,-1)+person(300,FL,{legs:'sit',face:-1,sh:C.purple,pa:C.navy,hs:'bun',hr:C.hr[0],la:[-40,-60],ra:[-30,-60]})+chair(360,FL,C.navy,-1)+person(360,FL,{legs:'sit',face:-1,sh:C.yel,pa:C.navy,hs:'long',hr:C.hr[3],la:[-40,-60],ra:[-30,-60],sk:C.sk[3]}),
/* ---- Test 2 ---- */
water:()=>out()+r(0,FL-60,W,8,'#e4d3b8')+[20,60,100,140,180,220,260,300,340,380].map(x=>r(x,FL-74,10,70,'#e4d3b8')).join('')+[80,130,300,350].map((x,i)=>plant(x,FL+8,1.1)).join('')+ci(300,FL-60,6,C.pink)+ci(350,FL-62,6,C.yel)+person(210,FL+8,{sh:C.green,pa:C.navy,hs:'long',hr:C.hr[0],ra:[60,100],la:[-10,10],sk:C.sk[1]})+`<g transform="translate(262,${FL-58})">${rr(0,0,34,26,6,C.blue)}${ln(34,6,56,-6,C.blue,5)}${ln(-2,4,-6,-8,C.blue,4)}</g>`+`<g stroke="#7fc3e8" stroke-width="2">${[0,1,2,3].map(i=>`<line x1="${318+i*4}" y1="${FL-60+i*3}" x2="${316+i*6}" y2="${FL-20}"/>`).join('')}</g>`,
cafe:()=>room('#f5ece1','#c8a882')+r(0,FL-90,W,10,C.wood2)+r(0,FL-80,W,80,C.wood)+r(20,30,360,8,C.wood2)+[0,1,2,3,4,5,6].map(i=>`<g transform="translate(${40+i*30},10)">${rr(0,0,18,20,4,i%2?'#fff':C.teal)}</g>`).join('')+person(200,FL,{sh:C.dark,apron:'#6b4a2f',pa:C.dark,hs:'short',hr:C.hr[1],la:[-100,-120],ra:[30,-20]})+`<g transform="translate(104,80) rotate(-25 15 17)">${pa('M0 0 L30 0 L26 34 L4 34Z',C.metal)}${pa('M30 6 Q42 10 30 22','none',`stroke="${C.metal}" stroke-width="4"`)}${pg('0,0 -10,-4 0,8',C.metal)}</g>`+ln(92,92,94,124,'#6b3e1f',4)+pa(`M80 ${FL-112} L106 ${FL-112} L102 ${FL-90} L84 ${FL-90}Z`,'#fff','stroke="#ccc"')+[280,310,340].map(x=>pa(`M${x} ${FL-110} L${x+20} ${FL-110} L${x+17} ${FL-90} L${x+3} ${FL-90}Z`,'#fff','stroke="#ccc"')).join(''),
dock:()=>r(0,0,W,H,C.sky)+r(0,120,W,H-120,'#6fb3d9')+pa('M0 120 Q100 110 200 120 T400 118 L400 130 L0 130Z','#5aa2cc')+r(0,150,W,18,C.wood)+[20,80,140,200,260,320,380].map(x=>r(x-5,150,10,60,C.wood2)).join('')+[[70,186,C.red],[190,190,'#fff'],[310,186,C.yel]].map(([x,y,c])=>`<g>${pa(`M${x-50} ${y} L${x+50} ${y} L${x+38} ${y+24} L${x-38} ${y+24}Z`,c,'stroke="#555" stroke-width="1.5"')}${r(x-16,y-18,30,18,'#fff','stroke="#777"')}${ln(x+40,y+2,x+46,168,'#8b7b65',2)}</g>`).join('')+pa('M260 80 L300 40 L340 80Z','#e9eef3')+r(270,80,60,40,'#e9eef3'),
library:()=>room(C.wall2)+[0,1].map(k=>`<g transform="translate(${k?220:40},20)">${r(0,0,140,FL-20,C.wood2)}${[0,1,2,3].map(j=>r(6,8+j*50,128,40,'#f5ead8')).join('')}${[0,1,2,3].map(j=>Array.from({length:12},(_,i)=>r(10+i*10,14+j*50+(i%3),8,34-(i%3),[C.red,C.blue,C.teal,C.yel,C.purple,C.org][(i+j+k)%6])).join('')).join('')}</g>`).join('')+person(215,FL,{sh:C.teal,pa:C.dark,hs:'bun',hr:C.hr[1],ra:[140,160],la:[-10,0],sk:C.sk[2]})+r(238,FL-178,9,30,C.red,'transform="rotate(12 242 '+(FL-163)+')"'),
copier:()=>room('#e9eef3','#cfd5dc')+win(30,40,90,70)+rr(180,FL-110,110,110,6,'#dfe4ea','stroke="#9aa6b2" stroke-width="2"')+r(176,FL-118,118,10,'#c4ccd5')+r(190,FL-80,90,10,'#b5bec9')+r(250,FL-104,30,8,C.teal)+r(290,FL-60,30,6,'#fff','stroke="#bbb"')+r(196,FL-50,80,30,'#c4ccd5')+person(150,FL,{sh:C.blue,pa:C.dark,tie:C.navy,hs:'short',hr:C.hr[0],ra:[60,80],la:[-10,0],glasses:true})+`<g transform="translate(196,${FL-66}) rotate(-8)">${r(0,0,46,8,'#fff','stroke="#bbb"')}${r(2,-4,46,8,'#fff','stroke="#bbb"')}</g>`,
luggage:()=>room('#eef1f5','#d6dbe1')+rr(40,24,320,60,8,C.dark)+[0,1,2].map(i=>r(56,36+i*16,170,8,C.yel,'opacity=".85"')+r(240,36+i*16,100,8,'#8fd1a0','opacity=".85"')).join('')+r(0,FL-60,30,60,'#b9c3ce')+r(370,FL-60,30,60,'#b9c3ce')+person(190,FL,{legs:'walk',sh:C.red,pa:C.navy,hs:'long',hr:C.hr[3],sk:C.sk[3],la:[-75,-75],ra:[10,0]})+ln(120,FL-70,140,FL-28,C.dark,3)+rr(90,FL-56,48,52,6,C.purple)+ci(98,FL-2,4,C.dark)+ci(130,FL-2,4,C.dark),
/* ---- Test 3 ---- */
window:()=>room()+win(150,30,170,150)+person(130,FL,{sh:C.green,pa:C.navy,hs:'short',hr:C.hr[2],ra:[150,140],la:[-10,0]})+rr(178,52,16,12,3,C.yel)+`<g stroke="#ffffffcc" stroke-width="3" fill="none"><path d="M200 60 q20 10 40 0"/><path d="M200 74 q20 10 40 0"/></g>`+r(40,FL-30,40,30,C.blue)+r(40,FL-34,40,6,C.navy)+r(340,FL-90,40,90,C.wood),
checkout:()=>room('#eef2f8','#d6cdbd')+r(150,FL-80,140,80,C.wood)+r(146,FL-86,148,8,C.wood2)+rr(240,FL-128,40,42,4,C.dark)+r(244,FL-124,32,22,C.glass)+person(120,FL,{sh:C.org,pa:C.navy,hs:'long',hr:C.hr[0],ra:[70,90],la:[-10,0]})+person(320,FL,{sh:C.teal,apron:C.green,pa:C.dark,hs:'cap',capc:C.green,la:[-70,-90],ra:[10,0],sk:C.sk[1]})+`<g transform="translate(186,${FL-150})">${pa('M0 20 L50 20 L46 70 L4 70Z','#f0e0c8','stroke="#c9a77c" stroke-width="2"')}${pa('M14 20 Q25 -2 36 20','none','stroke="#c9a77c" stroke-width="3"')}${ci(20,10,7,C.green2)}${r(30,6,10,16,C.red)}</g>`,
bench:()=>out()+pa(`M0 ${FL+10} Q200 ${FL-30} 400 ${FL+10} L400 ${FL+40} L0 ${FL+40}Z`,'#e4d3b8')+tree(150,FL-4,1.2)+`<g>${r(110,FL-34,110,8,C.wood)+r(110,FL-54,110,8,C.wood)+r(116,FL-26,6,26,C.dark)+r(208,FL-26,6,26,C.dark)}</g>`+ln(320,FL,320,FL-150,C.dark,5)+el(320,FL-150,14,8,C.dark)+el(320,FL-142,10,6,'#ffe9a0')+tree(360,FL+4,.7)+r(250,FL-30,26,30,C.green,'rx="4"'),
kitchen:()=>room('#f0f3f6','#c9ced6')+r(0,FL-80,W,80,'#dfe4ea')+r(0,FL-86,W,8,'#a9b4bf')+[30,100,170,240,310].map(x=>r(x,40,60,50,'#fff','stroke="#cfd6de" stroke-width="3"')).join('')+person(200,FL,{sh:'#fff',pa:C.dark,hs:'chef',hr:C.hr[1],la:[40,80],ra:[30,60],sk:C.sk[2]})+r(170,FL-92,90,8,C.wood)+[0,1,2,3].map(i=>ci(186+i*12,FL-96,5,C.org)).join('')+ci(240,FL-98,9,C.green)+`<g transform="translate(226,${FL-124}) rotate(30)">${r(0,0,6,24,'#d8dde3','stroke="#888"')}${r(-1,24,8,12,C.dark)}</g>`+r(300,FL-120,40,34,C.metal,'rx="4"')+ln(296,FL-112,344,FL-112,C.dark,3),
blueprint:()=>out('#d9d0c1')+[0,1,2,3].map(i=>r(260,30+i*44,120,6,C.metal)).join('')+r(262,30,6,FL-30,C.metal)+r(372,30,6,FL-30,C.metal)+r(30,FL-60,90,60,'#c9c1b3')+person(150,FL,{sh:C.navy,vest:C.org,pa:C.dark,hs:'helmet',la:[-10,0],ra:[60,90]})+person(240,FL,{sh:C.blue,vest:C.yel,pa:C.dark,hs:'helmet',ra:[10,0],la:[-60,-90],sk:C.sk[2]})+`<g transform="translate(168,${FL-110})">${r(0,0,54,36,'#5b8fd1','stroke="#fff" stroke-width="1.5"')}${ln(6,8,48,8,'#fff',1)+ln(6,18,30,18,'#fff',1)+r(32,14,14,14,'none','stroke="#fff"')}</g>`,
parking:()=>out('#9aa2ab')+r(0,FL-120,W,10,'#ccc')+[0,1,2,3,4].map(i=>ln(20+i*90,FL-40,20+i*90,H,'#fff',3)).join('')+[[65,C.red],[155,C.blue],[245,'#e9e9e9'],[335,C.teal]].map(([x,c])=>`<g>${rr(x-36,FL-34,72,30,8,c,'stroke="#555"')}${pa(`M${x-22} ${FL-34} L${x-14} ${FL-56} L${x+14} ${FL-56} L${x+22} ${FL-34}Z`,c,'stroke="#555"')}${pa(`M${x-16} ${FL-36} L${x-11} ${FL-52} L${x+11} ${FL-52} L${x+16} ${FL-36}Z`,C.glass)}${ci(x-22,FL-4,8,C.dark)+ci(x+22,FL-4,8,C.dark)}</g>`).join('')+tree(30,FL-120,.6)+tree(380,FL-120,.6)
};
window.TOEIC_ART=name=>{const f=S[name];return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Picture" xmlns="http://www.w3.org/2000/svg" class="tcPic"><rect width="${W}" height="${H}" fill="#fff"/>${f?f():`<text x="20" y="40">${name}</text>`}</svg>`};
window.TOEIC_SCENES=Object.keys(S);
})();
