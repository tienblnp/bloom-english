/* Bloom English: pictures for the everyday conversations (#talk), drawn in code for this site.
   TALK_ART.svg(id, names) returns one 640x320 scene: a background, two people and the things they talk about.
   Each person is a <g class="tkP" data-p="0|1">, so the page can show who is speaking. */
(function(){
'use strict';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=(x,y,w,h,f,r,o)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r?` rx="${r}"`:''}${o?' '+o:''}/>`;
const C=(x,y,r,f,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o?' '+o:''}/>`;
const E=(x,y,a,b,f,o)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${o?' '+o:''}/>`;
const P=(d,f,o)=>`<path d="${d}" fill="${f||'none'}"${o?' '+o:''}/>`;
const S=(d,c,w,o)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o?' '+o:''}/>`;
const T=(x,y,t,s,f,o)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="'Baloo 2',Quicksand,sans-serif" font-weight="700"${o?' '+o:''}>${esc(t)}</text>`;
const N='#0b1f52',B='#09318d',K='#f091cc',W='#fff';

/* ---------- people ---------- */
const SK=['#ffdcc2','#f3c19d','#d99a6c','#a96b43','#7a4a2d'];
/* o: s skin 0-4, h hair style, hc hair colour, t top colour, k collar/detail, a arm pose, g glasses, b beard, cap, apron, coat */
function person(i,cx,o){
  const d=i?-1:1,sk=SK[o.s],sh='rgba(11,31,82,.13)',hc=o.hc,y=o.y||0;/* d: which way the person looks */
  const f=x=>cx+d*x;let g='';
  const HB={/* hair behind the head */
    long:()=>P(`M${cx-37} ${122+y}C${cx-42} ${78+y} ${cx+42} ${78+y} ${cx+37} ${122+y}L${cx+41} ${188+y}Q${cx} ${204+y} ${cx-41} ${188+y}Z`,hc),
    bob:()=>P(`M${cx-37} ${120+y}C${cx-42} ${76+y} ${cx+42} ${76+y} ${cx+37} ${120+y}L${cx+38} ${153+y}Q${cx} ${164+y} ${cx-38} ${153+y}Z`,hc),
    bun:()=>C(cx-d*6,80+y,16,hc)+P(`M${cx-34} ${118+y}C${cx-38} ${78+y} ${cx+38} ${78+y} ${cx+34} ${118+y}Z`,hc),
    pony:()=>P(`M${f(-24)} ${104+y}C${f(-64)} ${104+y} ${f(-58)} ${158+y} ${f(-44)} ${180+y}C${f(-40)} ${154+y} ${f(-32)} ${140+y} ${f(-20)} ${130+y}Z`,hc),
    curly:()=>[[-34,122],[-37,104],[-26,88],[-8,80],[12,80],[28,89],[37,105],[34,123],[-36,138],[36,138]].map(p=>C(cx+p[0],p[1]+y,15,hc)).join('')};
  const HF={/* fringe */
    long:()=>P(`M${cx-33} ${120+y}C${cx-38} ${76+y} ${cx+38} ${76+y} ${cx+33} ${120+y}C${f(26)} ${106+y} ${f(8)} ${102+y} ${f(-8)} ${98+y}C${f(-14)} ${108+y} ${f(-24)} ${110+y} ${f(-31)} ${120+y}Z`,hc),
    short:()=>P(`M${cx-31} ${118+y}C${cx-38} ${76+y} ${f(8)} ${72+y} ${f(24)} ${84+y}C${f(36)} ${90+y} ${f(34)} ${106+y} ${f(31)} ${117+y}C${f(27)} ${104+y} ${f(18)} ${100+y} ${f(4)} ${102+y}C${f(-12)} ${104+y} ${f(-25)} ${104+y} ${f(-27)} ${118+y}Z`.replace(`M${cx-31}`,`M${f(-31)}`).replace(`C${cx-38}`,`C${f(-38)}`),hc),
    grey:()=>P(`M${f(-32)} ${122+y}C${f(-38)} ${100+y} ${f(-30)} ${92+y} ${f(-22)} ${90+y}C${f(-26)} ${104+y} ${f(-26)} ${112+y} ${f(-28)} ${124+y}Z`,hc)+P(`M${f(30)} ${120+y}C${f(35)} ${104+y} ${f(30)} ${96+y} ${f(24)} ${92+y}C${f(27)} ${104+y} ${f(27)} ${112+y} ${f(28)} ${122+y}Z`,hc),
    spike:()=>P(`M${cx-31} ${116+y}L${cx-33} ${94+y}L${cx-20} ${97+y}L${cx-14} ${78+y}L${cx-2} ${91+y}L${cx+10} ${75+y}L${cx+16} ${92+y}L${cx+31} ${88+y}L${cx+31} ${116+y}Q${cx+20} ${102+y} ${cx} ${103+y}Q${cx-20} ${102+y} ${cx-31} ${116+y}Z`,hc)};
  HF.bob=HF.bun=HF.pony=HF.long;HF.curly=()=>[[-22,98],[-6,92],[10,92],[24,99]].map(p=>C(cx+p[0],p[1]+y,11,hc)).join('');
  if(HB[o.h])g+=HB[o.h]();
  /* body */
  g+=P(`M${cx-56} 330C${cx-60} ${206+y} ${cx-46} ${184+y} ${cx-16} ${176+y}L${cx+16} ${176+y}C${cx+46} ${184+y} ${cx+60} ${206+y} ${cx+56} 330Z`,o.t);
  if(o.stripe)g+=[212,232,252].map(v=>S(`M${cx-50} ${v+y}H${cx+50}`,o.stripe,5,'opacity=".75"')).join('');
  g+=P(`M${cx-11} ${146+y}H${cx+11}V${174+y}Q${cx} ${188+y} ${cx-11} ${174+y}Z`,sk)+P(`M${cx-11} ${150+y}Q${cx} ${164+y} ${cx+11} ${150+y}V${158+y}Q${cx} ${170+y} ${cx-11} ${158+y}Z`,sh);
  if(o.k==='shirt')g+=P(`M${cx-18} ${175+y}L${cx} ${196+y}L${cx-13} ${204+y}Z`,W)+P(`M${cx+18} ${175+y}L${cx} ${196+y}L${cx+13} ${204+y}Z`,W)+(o.tie?P(`M${cx-5} ${194+y}H${cx+5}L${cx+8} ${240+y}L${cx} ${250+y}L${cx-8} ${240+y}Z`,o.tie):'');
  else if(o.k==='coat')g+=P(`M${cx-18} ${175+y}L${cx} ${214+y}L${cx+18} ${175+y}Z`,o.in||'#cfe0ff')+S(`M${cx} ${214+y}V330`,'rgba(11,31,82,.18)',2.5)+P(`M${cx-20} ${174+y}L${cx-30} ${202+y}L${cx-2} ${216+y}Z`,W,'opacity=".9"')+P(`M${cx+20} ${174+y}L${cx+30} ${202+y}L${cx+2} ${216+y}Z`,W,'opacity=".9"');
  else if(o.k==='scarf')g+=P(`M${cx-24} ${170+y}Q${cx} ${190+y} ${cx+24} ${170+y}L${cx+26} ${184+y}Q${cx} ${204+y} ${cx-26} ${184+y}Z`,o.kc||K)+R(f(8)-7,186+y,15,44,o.kc||K,5);
  else g+=S(`M${cx-15} ${177+y}Q${cx} ${193+y} ${cx+15} ${177+y}`,'rgba(255,255,255,.55)',4);
  if(o.apron)g+=P(`M${cx-26} ${216+y}H${cx+26}L${cx+36} 330H${cx-36}Z`,o.apron)+S(`M${cx-24} ${216+y}L${cx-15} ${180+y}M${cx+24} ${216+y}L${cx+15} ${180+y}`,o.apron,5);
  if(o.badge)g+=R(f(24)-9,212+y,18,12,W,2);
  /* head */
  g+=E(cx-31,124+y,6,8,sk)+E(cx+31,124+y,6,8,sk)+P(`M${cx-31} ${112+y}C${cx-31} ${82+y} ${cx+31} ${82+y} ${cx+31} ${112+y}C${cx+32} ${142+y} ${cx+16} ${156+y} ${cx} ${156+y}C${cx-16} ${156+y} ${cx-32} ${142+y} ${cx-31} ${112+y}Z`,sk);
  if(o.b)g+=P(`M${cx-30} ${122+y}C${cx-31} ${146+y} ${cx-16} ${162+y} ${cx} ${162+y}C${cx+16} ${162+y} ${cx+31} ${146+y} ${cx+30} ${122+y}C${cx+24} ${136+y} ${cx+12} ${134+y} ${cx} ${134+y}C${cx-12} ${134+y} ${cx-24} ${136+y} ${cx-30} ${122+y}Z`,hc);
  if(HF[o.h])g+=HF[o.h]();
  /* face, turned slightly towards the other person */
  const ex=f(5);
  g+=E(ex-11,119+y,3.1,4.1,N)+E(ex+11,119+y,3.1,4.1,N)+C(ex-10,117.5+y,1.1,W)+C(ex+12,117.5+y,1.1,W);
  const m=o.m||'smile';
  g+=m==='sad'?S(`M${ex-16} ${109+y}L${ex-7} ${106+y}M${ex+16} ${109+y}L${ex+7} ${106+y}`,o.h==='grey'?'#8b93a8':hc,2.6):S(`M${ex-17} ${109+y}Q${ex-11} ${104.5+y} ${ex-6} ${108+y}M${ex+6} ${108+y}Q${ex+11} ${104.5+y} ${ex+17} ${109+y}`,o.h==='grey'?'#8b93a8':hc,2.6);
  g+=S(`M${f(8)} ${124+y}q${d*4} 4 ${-d} 5`,'rgba(11,31,82,.28)',2)+E(ex-17,131+y,5.5,3.4,'#f27a9b','opacity=".35"')+E(ex+17,131+y,5.5,3.4,'#f27a9b','opacity=".35"');
  g+=`<g class="tkM">${m==='sad'?S(`M${ex-6} ${143+y}Q${ex} ${138+y} ${ex+6} ${143+y}`,'#8c2743',2.6):m==='big'?P(`M${ex-9} ${136+y}H${ex+9}Q${ex+7} ${148+y} ${ex} ${148+y}Q${ex-7} ${148+y} ${ex-9} ${136+y}Z`,'#8c2743')+R(ex-7,136+y,14,3.5,W,1.5):S(`M${ex-7} ${138+y}Q${ex} ${145+y} ${ex+7} ${138+y}`,'#8c2743',2.6)}</g>`;
  if(o.g)g+=`<g fill="none" stroke="${N}" stroke-width="2.4"><circle cx="${ex-11}" cy="${119+y}" r="8.6"/><circle cx="${ex+11}" cy="${119+y}" r="8.6"/><path d="M${ex-2.4} ${118+y}h4.8"/></g>`;
  if(o.cap)g+=P(`M${cx-33} ${104+y}C${cx-34} ${74+y} ${cx+34} ${74+y} ${cx+33} ${104+y}Z`,o.cap)+P(`M${f(-4)} ${98+y}H${f(46)}Q${f(46)} ${108+y} ${f(30)} ${107+y}H${f(-4)}Z`,o.cap)+R(cx-33,97+y,66,8,'rgba(11,31,82,.22)',2);
  /* near arm: shoulder, elbow, hand */
  const A={down:null,wave:[[44,204],[70,196],[74,150]],hold:[[40,212],[52,254],[84,236]],point:[[42,206],[70,220],[100,192]],phone:[[-42,206],[-62,190],[-35,134]],chest:[[40,212],[50,252],[8,244]],chin:[[42,214],[46,258],[12,164]],high:[[42,204],[72,180],[88,132]]}[o.a||'down'];
  if(A){const q=A.map(p=>[f(p[0]),p[1]+y]);g+=S(`M${q[0]}L${q[1]}L${q[2]}`,'rgba(11,31,82,.16)',25)+S(`M${q[0]}L${q[1]}L${q[2]}`,o.t,21)+S(`M${q[1][0]+(q[2][0]-q[1][0])*.72} ${q[1][1]+(q[2][1]-q[1][1])*.72}L${q[2]}`,sk,13)+C(q[2][0],q[2][1],10,sk);
    if(o.hold)g+=`<g transform="translate(${q[2][0]} ${q[2][1]})">${o.hold}</g>`}
  /* speech bubble, shown while this person talks */
  const bx=f(40),by=62+y;
  const bub=`<g class="tkB"><path d="M${bx-26} ${by-17}h52a14 14 0 0 1 14 14v4a14 14 0 0 1-14 14h${d>0?-40:-6}l${d>0?-14:6} 12l${d>0?2:-1} -12h${d>0?0:-11}a14 14 0 0 1-14-14v-4a14 14 0 0 1 14-14z" fill="#fff" stroke="${B}" stroke-width="2.5"/>${[-14,0,14].map(v=>C(bx+v,by-1,4,B)).join('')}</g>`;
  return `<g class="tkP" data-p="${i}">${g}${bub}</g>`}

/* ---------- things ---------- */
const cup=(c='#fff',s=B)=>P('M-13 -16H13L10 12Q0 17 -10 12Z',c,`stroke="${s}" stroke-width="2"`)+R(-15,-20,30,6,s,3);
const phone=R(-8,-16,16,30,N,4)+R(-6,-13,12,22,'#8fd3ff',2);
const bag=(c,x=0,y=0)=>`<g transform="translate(${x} ${y})">${S('M-12 -4Q-12 -24 0 -24Q12 -24 12 -4','#7a5a3a',4)}${P('M-24 -6H24L20 36H-20Z',c)}</g>`;
const plant=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${S('M0 0C-4 -30 -30 -34 -34 -54M0 0C2 -34 6 -52 0 -72M0 0C6 -28 30 -30 34 -50','#2f8a5b',5)}${E(-32,-54,13,8,'#4fb37f','transform="rotate(40 -32 -54)"')}${E(0,-74,8,14,'#3f9f6e')}${E(33,-52,13,8,'#4fb37f','transform="rotate(-40 33 -52)"')}${E(-18,-32,12,7,'#3f9f6e','transform="rotate(30 -18 -32)"')}${E(20,-30,12,7,'#3f9f6e','transform="rotate(-30 20 -30)"')}${P('M-20 0H20L15 32H-15Z','#e58a5b')}</g>`;
const lamp=(x,h,c=K)=>S(`M${x} 0V${h}`,N,2.5)+P(`M${x-22} ${h+22}Q${x-20} ${h} ${x} ${h}Q${x+20} ${h} ${x+22} ${h+22}Z`,c)+E(x,h+23,12,5,'#fff3b8');
const win=(x,y,w,h,sky='#bfe3ff',ex='')=>R(x-6,y-6,w+12,h+12,W,6)+R(x,y,w,h,sky,3)+ex+R(x+w/2-2.5,y,5,h,W)+R(x,y+h/2-2.5,w,5,W);
const cloud=(x,y,s=1,f=W)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><circle r="14"/><circle cx="17" cy="-7" r="17"/><circle cx="36" r="13"/><rect x="-2" y="0" width="40" height="13" rx="6"/></g>`;
const tree=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${R(-6,-46,12,48,'#8a6242',3)}${C(0,-74,34,'#5bbd86')}${C(-22,-56,22,'#4fb37f')}${C(22,-54,23,'#6cc995')}</g>`;
const house=(x,y,w,h,c,r='#c4314f')=>R(x,y,w,h,c)+P(`M${x-8} ${y}L${x+w/2} ${y-30}L${x+w+8} ${y}Z`,r)+[.18,.6].map(v=>R(x+w*v,y+16,w*.22,24,'#fff6cf',2)).join('')+R(x+w*.4,y+h-38,w*.2,38,N,2);
const counter=(y,c='#c98f63',top='#e7bd92')=>R(0,y,640,330-y,c)+R(0,y,640,12,top)+[80,200,320,440,560].map(x=>R(x-46,y+24,92,60,'rgba(11,31,82,.07)',6)).join('');
const floor=(y,c)=>R(0,y,640,330-y,c);
const sign=(x,y,t,w=110,c=B)=>R(x-w/2,y,w,30,c,8)+T(x,y+21,t,17,W);
const shelf=(x,y,w,items)=>R(x,y,w,7,'#b27b50',2)+items.map((c,i)=>R(x+8+i*((w-12)/items.length),y-22-(i%3)*5,(w-12)/items.length-6,22+(i%3)*5,c,3)).join('');
const suitcase=(x,y,c)=>S(`M${x-9} ${y}V${y-26}H${x+9}V${y}`,N,4)+R(x-24,y,48,62,c,8)+[-12,0,12].map(v=>S(`M${x+v} ${y+10}V${y+52}`,'rgba(255,255,255,.45)',3)).join('')+C(x-15,y+65,5,N)+C(x+15,y+65,5,N);
const box=(x,y,w,h)=>R(x,y,w,h,'#dba872',3)+R(x+w/2-6,y,12,h,'#c48d56')+R(x,y,w,8,'#c9955f');
const flowers=[[-12,-22,K],[2,-30,'#ffd166'],[14,-20,'#ff8fa3'],[-2,-16,'#fff']].map(([x,y,c])=>S(`M0 6L${x} ${y}`,'#2f8a5b',3)+[0,72,144,216,288].map(a=>C(x+6*Math.cos(a*Math.PI/180),y+6*Math.sin(a*Math.PI/180),5,c)).join('')+C(x,y,4,'#f2a541')).join('')+P('M-14 2H14L6 30H-6Z','#cfe0ff');

/* ---------- scenes: bg behind the people, fg in front, a/b the two people ---------- */
const SC={
lift:{bg:R(0,0,640,330,'#e6edfb')+R(120,20,400,310,'#b9c7e6',6)+R(134,34,182,296,'#d9e2f5')+R(324,34,182,296,'#d9e2f5')+R(316,34,8,296,'#9fb1d8')+R(285,2,70,26,N,6)+T(320,21,'▲ 7',17,'#ffd166')+R(546,130,40,86,W,8)+[0,1,2].map(i=>C(566,150+i*24,8,i===1?K:'#d3def3')).join('')+plant(60,298,.9),
  a:{s:0,h:'bob',hc:'#b5533c',t:'#f091cc',a:'hold',hold:bag('#fff3d6',0,18)+P('M-14 -2Q-16 -18 -6 -22L0 -4Z','#4fb37f')+E(8,-4,8,8,'#ff8fa3'),m:'big'},b:{s:1,h:'short',hc:'#1d1a26',t:'#2f8a5b',a:'wave'}},
party:{bg:R(0,0,640,330,'#3a2a63')+Array.from({length:13},(_,i)=>P(`M${i*52} ${14+(i%2)*7}h34l-17 28z`,['#f091cc','#ffd166','#8fd3ff','#7fdba8'][i%4])).join('')+S('M0 14Q320 34 640 14',W,2)+[[70,110,'#f091cc'],[104,86,'#8fd3ff'],[560,96,'#ffd166'],[594,124,'#7fdba8']].map(([x,y,c])=>E(x,y,19,24,c)+S(`M${x} ${y+24}q6 30 -4 70`,'rgba(255,255,255,.5)',2)).join('')+C(320,80,30,'#dfe7ff')+S('M320 0V50',W,2)+[[300,70],[320,62],[338,78],[312,92],[330,94]].map(([x,y])=>R(x-5,y-5,10,10,'#a9bcf5',2)).join('')+E(320,330,260,60,'#54408a'),
  a:{s:3,h:'curly',hc:'#241914',t:'#ffd166',a:'hold',hold:cup('#ff8fa3','#fff'),m:'big'},b:{s:1,h:'long',hc:'#15121c',t:'#8fd3ff',a:'hold',hold:cup('#7fdba8','#fff')}},
plans:{bg:R(0,0,640,330,'#cfeaff')+C(560,56,28,'#ffd166')+cloud(90,54,1.1)+cloud(330,40,.8)+P('M0 226Q160 200 320 222T640 214V330H0Z','#a9dcb9')+P('M0 262Q200 236 420 262T640 256V330H0Z','#8fd3ff')+tree(54,240,1)+tree(600,236,.9)+[[250,'#f091cc'],[336,'#09318d']].map(([x,c])=>R(x,172,74,64,W)+Array.from({length:5},(_,i)=>P(`M${x-6+i*17} 150h17v22a8.500 8.500 0 0 1-17 0z`,i%2?W:c)).join('')+R(x+8,200,58,10,'#e7bd92')+C(x+22,196,6,'#ff8f5a')+C(x+40,196,6,'#ffd166')+C(x+55,196,6,'#4fb37f')).join(''),
  a:{s:1,h:'pony',hc:'#7a3f1d',t:'#c4314f',a:'point'},b:{s:0,h:'spike',hc:'#d8a24a',t:'#3f66cc',a:'chin'}},
cancel:{bg:R(0,0,320,330,'#ffe9d6')+R(320,0,320,330,'#dfe7ff')+R(316,0,8,330,W)+win(60,40,86,78,'#33406e',C(126,58,10,'#fff3b8'))+R(200,196,120,20,'#b27b50',4)+R(210,170,90,30,'#8fd3ff',10)+C(232,166,14,SK[0])+P('M217 164Q220 146 236 150Q248 152 246 166Q238 158 217 164Z','#7a3f1d')+R(214,184,100,30,'#f091cc',10)+C(226,171,3,'#f27a9b')+win(492,40,86,78,'#33406e',C(516,62,2,W)+C(546,54,2,W))+lamp(400,54,'#ffd166')+plant(612,296,.8),
  a:{s:0,h:'short',hc:'#7a3f1d',t:'#2f8a5b',a:'phone',hold:phone,m:'sad',b:1},b:{s:3,h:'curly',hc:'#241914',t:'#f091cc',a:'phone',hold:phone}},
news:{bg:R(0,0,640,330,'#fbdff0')+win(250,40,140,100,'#bfe3ff',cloud(280,80,.8))+Array.from({length:34},(_,i)=>R((i*97)%640,(i*53)%200,8,12,['#09318d','#ffd166','#7fdba8','#c4314f','#fff'][i%5],2,`transform="rotate(${i*37} ${(i*97)%640} ${(i*53)%200})"`)).join('')+floor(280,'#f3c7e0')+plant(48,284,1)+plant(596,284,1),
  a:{s:1,h:'long',hc:'#15121c',t:'#09318d',a:'high',m:'big'},b:{s:2,h:'short',hc:'#241914',t:'#ffd166',a:'high',m:'big'}},
comfort:{bg:R(0,0,640,330,'#dbe8fb')+win(252,34,136,96,'#9fb4d9',Array.from({length:12},(_,i)=>S(`M${262+i*11} ${44+(i%4)*18}l-4 12`,W,2,'opacity=".8"')).join(''))+R(60,206,520,130,'#7f9be0',34)+R(90,170,460,90,'#96afee',30)+R(296,176,48,48,'#f091cc',10,'transform="rotate(12 320 200)"')+lamp(52,70,'#ffd166'),
  a:{s:3,h:'bun',hc:'#241914',t:'#f091cc',a:'hold'},b:{s:0,h:'short',hc:'#b5533c',t:'#4d5f8c',a:'chin',m:'sad'}},
invite:{bg:R(0,0,640,330,'#ffeeda')+R(240,20,160,310,'#c4704a',6)+R(254,34,132,296,'#7a3f1d')+R(254,34,132,296,'#ffd98f')+lamp(320,40,'#c4314f')+R(270,196,100,12,'#8a6242',4)+E(296,190,18,6,W)+E(344,190,18,6,W)+P('M288 188Q296 168 304 188Z','#ff8f5a')+S('M296 164q-6 -8 0 -16q6 -8 0 -16',W,3,'opacity=".8"')+sign(120,54,'12',46,N)+plant(60,298,1.1)+plant(586,298,1.1),
  a:{s:0,h:'long',hc:'#d8a24a',t:'#2f8a5b',a:'wave',apron:'#fff',m:'big'},b:{s:1,h:'short',hc:'#15121c',t:'#3f66cc',a:'hold',hold:flowers}},
cafe:{bg:R(0,0,640,330,'#ffe9d6')+R(210,26,220,96,'#0b1f52',10)+T(320,54,'MENU',20,'#ffd166')+['Flat white  3.40','Oat milk  +0.40','Carrot cake  3.40'].map((t,i)=>T(320,76+i*18,t,14,W)).join('')+lamp(70,40)+lamp(150,60,'#ffd166')+lamp(500,60,'#ffd166')+lamp(580,40)+shelf(30,166,110,['#f091cc','#fff','#8fd3ff','#fff'])+shelf(500,166,110,['#fff','#ffd166','#fff','#7fdba8']),
  fg:counter(262)+R(268,206,104,56,'#8d9bb8',8)+R(280,216,36,20,'#cfe0ff',4)+C(340,226,8,'#c4314f')+C(358,226,8,'#ffd166')+R(296,240,12,16,W,2)+`<g transform="translate(440 250)">${E(0,10,40,6,W)}${P('M-22 6L22 6L14 -16L-20 -12Z','#e58a5b')}${R(-20,-18,38,6,W,3)}</g>`,
  a:{s:2,h:'bun',hc:'#5b2d1a',t:'#fff',apron:'#2f8a5b',a:'hold',hold:cup(),y:-26,m:'big'},b:{s:1,h:'short',hc:'#15121c',t:'#f091cc',a:'point',y:-26}},
dinner:{bg:R(0,0,640,330,'#5a2340')+win(240,30,160,100,'#1b2a5c',[[262,52],[300,44],[352,58],[380,50]].map(([x,y])=>C(x,y,2,W)).join('')+R(256,96,24,34,'#33406e')+R(300,84,30,46,'#33406e')+R(346,100,30,30,'#33406e'))+lamp(90,50,'#ffd166')+lamp(550,50,'#ffd166')+R(0,150,640,6,'#7d3a5c'),
  fg:E(400,312,210,34,'#fff')+E(400,308,196,28,'#f6f0ff')+E(400,300,40,11,W,'stroke="#d3def3" stroke-width="3"')+R(330,250,10,46,'#fff6cf',2)+P('M335 236q7 8 0 14q-7 -6 0 -14z','#ffb347')+P('M403 262h22l-3 18q-8 8 -16 0z','#8fd3ff')+S('M414 284V300M405 301h18','#8fd3ff',3),
  a:{s:2,h:'short',hc:'#1d1a26',t:'#0b1f52',k:'shirt',tie:'#c4314f',a:'hold',hold:R(-13,-16,26,32,W,3)+[-8,-1,6].map(v=>S(`M-8 ${v}H8`,'#9fb1d8',2)).join('')},b:{s:1,h:'long',hc:'#241914',t:'#f091cc',a:'chin'}},
complain:{bg:R(0,0,640,330,'#fff3d6')+[60,180,460,580].map(x=>R(x-34,40,68,84,W,6)+R(x-28,46,56,72,['#8fd3ff','#7fdba8','#f091cc','#ffd166'][[60,180,460,580].indexOf(x)],3)).join('')+R(0,160,640,170,'#f2d6a2')+R(0,156,640,8,'#d9b16f'),
  fg:E(210,314,220,32,'#c98f63')+E(210,308,216,28,'#e0aa7b')+E(250,298,54,14,W)+E(250,294,40,9,'#f2a541')+[[236,291],[252,296],[266,290]].map(([x,y])=>E(x,y,7,4,'#8a5a2b')).join('')+T(322,268,'?',44,'#c4314f'),
  a:{s:0,h:'grey',hc:'#c9cfdd',t:'#3f66cc',a:'point',g:1},b:{s:3,h:'pony',hc:'#241914',t:'#0b1f52',k:'shirt',a:'chest'}},
clothes:{bg:R(0,0,640,330,'#f6e6ff')+S('M30 66H250M390 66H610','#8d9bb8',6)+[[60,'#f091cc'],[112,'#8fd3ff'],[164,'#ffd166'],[216,'#7fdba8'],[424,'#c4314f'],[476,'#09318d'],[528,'#f2a541'],[580,'#b79cf0']].map(([x,c])=>S(`M${x} 66v8l-20 12h40l-20 -12`,'#8d9bb8',3)+P(`M${x-22} 86L${x-34} 112L${x-22} 118V158H${x+22}V118L${x+34} 112L${x+22} 86Q${x} 98 ${x-22} 86Z`,c)).join('')+sign(320,30,'SALE −30%',130,'#c4314f')+floor(286,'#e3cdf5'),
  a:{s:2,h:'bob',hc:'#5b2d1a',t:'#0b1f52',badge:1,a:'point'},b:{s:1,h:'short',hc:'#15121c',t:'#2f8a5b',k:'coat',in:'#fff',a:'chest'}},
return:{bg:R(0,0,640,330,'#dfeffc')+sign(320,24,'RETURNS',130)+shelf(40,130,150,['#8fd3ff','#0b1f52','#f091cc','#8d9bb8'])+shelf(450,130,150,['#ffd166','#8d9bb8','#7fdba8','#0b1f52'])+shelf(40,196,150,['#8d9bb8','#ffd166','#0b1f52','#7fdba8'])+shelf(450,196,150,['#f091cc','#0b1f52','#8d9bb8','#8fd3ff']),
  fg:counter(266,'#3f66cc','#7f9be0')+S('M286 254V236A34 34 0 0 1 354 236V254',N,8)+R(276,238,20,30,'#c4314f',8)+R(344,238,20,30,'#c4314f',8)+S('M376 226l10 -8M380 240h13M376 254l9 7','#c4314f',3),
  a:{s:0,h:'long',hc:'#b5533c',t:'#ffd166',a:'hold',hold:phone,y:-22},b:{s:3,h:'short',hc:'#241914',t:'#0b1f52',badge:1,a:'point',y:-22}},
market:{bg:R(0,0,640,330,'#cfeaff')+C(70,50,24,'#ffd166')+cloud(480,36,.8)+house(20,150,90,100,'#ffd9b0')+house(540,140,90,110,'#f6c1dd','#09318d')+R(150,90,8,190,'#8a6242')+R(482,90,8,190,'#8a6242')+Array.from({length:9},(_,i)=>P(`M${140+i*40} 60h40v40a20 20 0 0 1-40 0z`,i%2?W:'#c4314f')).join('')+floor(270,'#e9d3a6'),
  fg:R(196,252,248,78,'#b27b50',4)+R(188,244,264,14,'#d9a673',4)+[[226,'#3f66cc'],[278,'#2f8a5b'],[330,'#f091cc'],[382,'#ffd166'],[420,'#c4314f']].map(([x,c],i)=>P(`M${x-21} 224H${x+21}Q${x+17} 246 ${x} 246Q${x-17} 246 ${x-21} 224Z`,c)+E(x,224,21,5,'rgba(11,31,82,.25)')).join(''),
  a:{s:2,h:'grey',hc:'#c9cfdd',t:'#f2a541',cap:'#8a6242',b:1,a:'point'},b:{s:0,h:'bob',hc:'#d8a24a',t:'#fff',stripe:'#3f66cc',a:'chin'}},
airport:{bg:R(0,0,640,330,'#dbe8fb')+R(0,20,640,120,'#bfe3ff')+cloud(80,70,1)+cloud(520,60,1.1)+`<g transform="translate(320 84) rotate(-8)">${E(0,0,70,13,W)}${P('M-8 0L-34 34H-18L18 2Z','#9fb1d8')}${P('M-62 -4L-78 -30H-62L-44 -6Z',B)}${[-20,-4,12,28].map(v=>C(v,-3,3,'#3f66cc')).join('')}</g>`+[0,160,320,480,634].map(x=>R(x,20,7,120,W)).join('')+R(200,152,240,34,N,6)+T(320,175,'SYDNEY  10:40  GATE 16',15,'#ffd166'),
  fg:counter(268,'#7f9be0','#cfe0ff')+R(250,222,64,44,N,4)+R(255,227,54,32,'#8fd3ff',2)+suitcase(584,238,'#c4314f'),
  a:{s:1,h:'bun',hc:'#15121c',t:'#09318d',k:'scarf',kc:'#c4314f',a:'hold',hold:R(-20,-9,40,18,W,3)+R(6,-9,3,18,B)+S('M-14 -2H0M-14 4H-4','#9fb1d8',2),y:-20},b:{s:1,h:'short',hc:'#1d1a26',t:'#2f8a5b',a:'hold',hold:R(-11,-15,22,30,'#2f5d46',3)+C(0,-2,5,'#ffd166'),y:-20}},
border:{bg:R(0,0,640,330,'#e4eaf7')+sign(320,22,'PASSPORT CONTROL',210)+T(356,92,'Welcome to Canada',17,'#c4314f')+win(312,108,76,50,'#bfe3ff')+S('M0 200H640','#b9c7e6',4)+floor(284,'#cdd8ee'),
  fg:R(0,264,250,66,'#3f66cc')+R(0,256,262,14,'#7f9be0',4)+S('M262 250V60','#cfe0ff',5,'opacity=".9"')+R(262,60,5,196,'#fff','','opacity=".5"')+suitcase(590,240,'#f2a541'),
  a:{s:3,h:'short',hc:'#241914',t:'#0b1f52',k:'shirt',tie:'#3f66cc',cap:'#0b1f52',a:'hold',hold:R(-15,-10,30,20,'#7a2140',3)+C(0,0,4,'#ffd166'),y:-14},b:{s:1,h:'long',hc:'#15121c',t:'#f091cc',a:'wave',y:-6}},
hotel:{bg:R(0,0,640,330,'#fde8d2')+R(236,24,168,132,'#b27b50',8)+Array.from({length:15},(_,i)=>R(250+(i%5)*29,38+Math.floor(i/5)*38,22,28,'#7a4f30',3)+(i%4?S(`M${261+(i%5)*29} ${46+Math.floor(i/5)*38}v10`,'#ffd166',4):'')).join('')+T(320,184,'HARBOUR HOTEL',20,B)+T(320,206,'★ ★ ★ ★',15,'#f2a541')+win(530,40,90,80,'#bfe3ff',P('M530 92Q552 84 575 92T620 92V120H530Z','#3f66cc'))+win(20,40,90,80,'#bfe3ff',P('M20 92Q42 84 65 92T110 92V120H20Z','#3f66cc')),
  fg:counter(266,'#8a5a3c','#d9a673')+P('M344 262a20 17 0 0 1 40 0z','#ffd166')+C(364,243,3.500,'#c98f1f')+R(338,260,52,6,N,3)+plant(250,240,.55)+suitcase(596,236,'#2f8a5b'),
  a:{s:2,h:'bun',hc:'#1d1a26',t:'#c4314f',k:'shirt',badge:1,a:'hold',hold:R(-9,-6,30,17,W,3)+C(-3,2,3,'#c98f1f'),y:-20},b:{s:0,h:'spike',hc:'#7a3f1d',t:'#4d5f8c',b:1,a:'chest',y:-20}},
directions:{bg:R(0,0,640,330,'#cfeaff')+cloud(110,46,1)+cloud(480,52,.8)+house(0,130,90,120,'#ffd9b0')+R(250,96,150,150,'#f3ead6')+P('M240 96L325 56L410 96Z','#dccfae')+[266,296,342,372].map(x=>R(x,112,12,120,W)).join('')+T(325,90,'MUSEUM',14,N)+R(540,110,100,140,'#dfe7ff')+T(590,140,'BANK',18,B)+R(0,246,640,90,'#9aa7c2')+[30,130,230,330,430,530].map(x=>R(x,284,54,7,W,2)).join('')+R(462,120,7,130,N)+R(451,96,29,66,N,8)+C(465.500,108,7,'#c4314f')+C(465.500,128,7,'#ffd166')+C(465.500,148,7,'#4fb37f')+tree(140,250,.9),
  a:{s:0,h:'pony',hc:'#d8a24a',t:'#c4314f',a:'hold',hold:P('M-26 -18L-9 -12L9 -18L26 -12V16L9 10L-9 16L-26 10Z',W,`stroke="${B}" stroke-width="1.5"`)+S('M-18 4Q-4 -14 4 0T20 -4','#c4314f',2.5)},b:{s:2,h:'short',hc:'#241914',t:'#2f8a5b',a:'point',g:1}},
taxi:{bg:R(0,0,640,330,'#1b2a5c')+[[20,60,90],[120,90,60],[196,40,76],[290,80,70],[372,50,86],[472,86,64],[548,44,92]].map(([x,y,w])=>R(x,y,w,200,'#2c3f7d')+Array.from({length:8},(_,i)=>R(x+10+(i%2)*(w/2-4),y+14+Math.floor(i/2)*26,12,14,(i*7+x)%3?'#ffd98f':'#40539a',2)).join('')).join('')+C(580,30,15,'#fff3b8')+R(0,236,640,100,'#3b4666'),
  fg:P('M14 330V250Q18 232 44 230H596Q622 232 626 250V330Z','#ffc93c')+R(14,262,612,14,N)+Array.from({length:30},(_,i)=>R(18+i*20.500,i%2?262:269,10,7,'#ffc93c')).join('')+R(312,232,8,98,'#d99b00'),
  top:P('M70 236L108 62Q114 44 136 44H504Q526 44 532 62L570 236','none',`stroke="#ffc93c" stroke-width="15"`)+R(270,14,100,30,'#fff3b8',8,`stroke="#ffc93c" stroke-width="4"`)+T(320,36,'TAXI',20,N),
  a:{s:4,h:'short',hc:'#15121c',t:'#3f66cc',cap:'#4d5f8c',a:'point',y:-8,m:'big'},b:{s:0,h:'long',hc:'#b5533c',t:'#7a2f8f',k:'scarf',kc:'#ffd166',a:'chest',y:-8}},
train:{bg:R(0,0,640,330,'#e6edfb')+R(150,20,340,74,N,8)+T(320,44,'DEPARTURES',15,'#ffd166')+T(320,64,'09:42  York (via Leeds)   Plat. 1',13,W)+T(320,83,'10:15  York (direct)   Plat. 3',13,'#7fdba8')+R(0,150,640,96,'#c4314f')+R(0,166,640,40,W)+[20,120,220,320,420,520].map(x=>R(x,170,80,32,'#8fd3ff',6)).join('')+R(0,236,640,10,N)+floor(246,'#cdb89a')+R(0,246,640,8,'#ffd166'),
  fg:R(330,262,310,70,'#3f66cc')+R(320,254,320,14,'#cfe0ff',4),
  a:{s:3,h:'short',hc:'#241914',t:'#f2a541',a:'hold',hold:R(-15,-10,30,20,'#8fd3ff',3)+R(-15,-5,30,5,N),g:1},b:{s:1,h:'bob',hc:'#5b2d1a',t:'#0b1f52',k:'shirt',a:'hold',hold:R(-19,-9,38,18,'#ffe1b0',3)+S('M-12 -2H8M-12 4H0','#c98f1f',2),y:-14}},
doctor:{bg:R(0,0,640,330,'#e0f4ee')+R(222,36,92,122,W,6)+T(268,66,'E',26,N)+T(268,90,'F P',18,N)+T(268,110,'T O Z',14,N)+T(268,128,'L P E D',11,N)+T(268,144,'P E C F D',9,N)+R(340,46,80,80,W,8)+R(373,58,14,56,'#c4314f',3)+R(352,79,56,14,'#c4314f',3)+win(30,40,80,70,'#bfe3ff',cloud(44,72,.6))+win(540,40,80,70,'#bfe3ff')+floor(280,'#c3e6da'),
  fg:R(230,282,180,50,'#b9c7e6',6)+R(220,274,200,12,W,4)+E(268,268,20,6,'#ffd166')+R(330,250,14,26,'#2f8a5b',3)+R(328,246,18,6,W,2),
  a:{s:1,h:'bob',hc:'#1d1a26',t:'#fff',k:'coat',in:'#8fd3ff',g:1,a:'hold',hold:R(-14,-18,28,36,'#b27b50',3)+R(-11,-13,22,28,W,2)+S('M-7 -6H7M-7 0H7M-7 6H2','#9fb1d8',2)},b:{s:1,h:'short',hc:'#15121c',t:'#7f9be0',k:'scarf',kc:'#c4314f',a:'chest',m:'sad'}},
pharmacy:{bg:R(0,0,640,330,'#eafaf2')+R(274,20,92,92,'#2f8a5b',14)+R(310,34,20,64,W,3)+R(288,56,64,20,W,3)+[84,142,200].map((y,j)=>shelf(24,y,200,['#8fd3ff','#fff','#f091cc','#ffd166','#7fdba8','#fff'].slice(j).concat(['#3f66cc','#fff'].slice(0,j)))+shelf(416,y,200,['#ffd166','#7fdba8','#fff','#c4314f','#8fd3ff','#fff'].slice(j).concat(['#f091cc','#fff'].slice(0,j)))).join(''),
  fg:counter(268,'#7fc7a2','#d8f3e5')+R(286,236,44,32,W,3,'stroke="#2f8a5b" stroke-width="2"')+R(286,244,44,9,'#3f66cc')+P('M352 268V240h16v28z','#cfe0ff')+R(356,226,8,14,'#3f66cc',2)+[[250,120],[262,146]].map(()=>'').join(''),
  a:{s:0,h:'curly',hc:'#b5533c',t:'#ffd166',a:'chin',m:'sad',y:-22},b:{s:3,h:'short',hc:'#241914',t:'#fff',k:'coat',in:'#7fdba8',a:'point',y:-22}},
flat:{bg:R(0,0,640,330,'#fff6e0')+win(210,30,220,120,'#bfe3ff',C(386,62,18,'#ffd166')+R(222,104,36,46,'#9fb1d8')+R(268,88,30,62,'#b9c7e6')+R(330,110,40,40,'#9fb1d8'))+P('M210 156H430L520 330H150Z','#fff3b8','opacity=".8"')+floor(284,'#e0b98c')+box(20,236,64,50)+box(34,192,46,44)+`<g transform="translate(560 40)">${S('M-30 8H14L34 -4V24L14 12','#c98f1f',6)}${S('M-14 8v14h20v-14','#c98f1f',4)}${T(-34,-6,'♪',24,B)}${T(48,0,'♫',22,'#c4314f')}</g>`,
  a:{s:0,h:'short',hc:'#d8a24a',t:'#0b1f52',k:'shirt',tie:'#f091cc',a:'high',hold:S('M0 0V-6',N,3)+C(0,-14,8,'#ffd166')+C(0,-14,3,'#c98f1f')+R(-2,-6,4,18,'#ffd166')},b:{s:1,h:'long',hc:'#15121c',t:'#2f8a5b',a:'chin'}},
phone:{bg:R(0,0,640,330,'#e8e4ff')+sign(320,22,'MOBILE',110,'#7a2f8f')+[[70,90],[130,90],[190,90],[450,90],[510,90],[570,90]].map(([x,y],i)=>R(x-18,y,36,66,N,7)+R(x-14,y+6,28,50,['#8fd3ff','#f091cc','#7fdba8','#ffd166','#b79cf0','#ff8fa3'][i],3)).join('')+R(40,166,180,7,'#9c8be0',2)+R(420,166,180,7,'#9c8be0',2),
  fg:counter(268,'#8a78d8','#d6cdfb')+P('M286 230H326L340 244V268H286Z',W,`stroke="${B}" stroke-width="2.5"`)+R(296,242,22,18,'#ffd166',3)+S('M296 251h22M307 242v18','#c98f1f',2)+[12,20,28,36].map((h,i)=>R(362+i*11,268-h,7,h,'#2f8a5b',2)).join(''),
  a:{s:2,h:'spike',hc:'#15121c',t:'#c4314f',a:'hold',hold:phone,y:-22},b:{s:3,h:'pony',hc:'#241914',t:'#fff',badge:1,stripe:'#b79cf0',a:'point',y:-22}},
lost:{bg:R(0,0,640,330,'#e9eef8')+sign(320,20,'LOST PROPERTY',170)+[92,160,226].map((y,j)=>R(420,y,200,7,'#b27b50',2)).join('')+S('M446 90V40q0 -8 8 -8t8 8','#c4314f',5)+P('M470 90a22 20 0 0 1 44 0z','#3f66cc')+R(464,86,56,5,'#0b1f52',2)+R(540,56,34,36,'#ffd166',4)+S('M550 56q7 -14 14 0','#c98f1f',3)+E(446,154,18,6,'#f091cc')+R(490,128,48,32,'#8d9bb8',4)+C(580,148,12,'#ff8f5a')+shelf(24,130,150,['#8d9bb8','#b9c7e6','#8d9bb8','#b9c7e6']),
  fg:counter(268)+`<g transform="translate(320 222)">${S('M-14 -34Q0 -52 14 -34','#1f5f42',6)}${R(-34,-36,68,82,'#2f8a5b',18)}${R(-24,2,48,34,'#24704a',9)}${S('M-24 -8H24','#bfe3d0',3)}${S('M24 -8V6','#8a5a2b',2.5)}${C(24,16,9,'#b27b50')}${C(17,9,4,'#b27b50')}${C(31,9,4,'#b27b50')}${C(21,15,1.5,N)}${C(27,15,1.5,N)}</g>`,
  a:{s:0,h:'pony',hc:'#7a3f1d',t:'#f091cc',a:'hold',m:'big',y:-22},b:{s:2,h:'grey',hc:'#c9cfdd',t:'#0b1f52',k:'shirt',badge:1,g:1,a:'point',y:-22}}
};
function svg(id,names,label){const s=SC[id];if(!s)return '';
  return `<svg class="tkArt" viewBox="0 0 640 320" role="img" aria-label="${esc(label||'')}" xmlns="http://www.w3.org/2000/svg"><g>${s.bg}</g>${s.top||''}${person(0,150,s.a)}${person(1,490,s.b)}<g>${s.fg||''}</g>${[[150,0],[490,1]].map(([x,i])=>{const w=Math.max(58,names[i].length*9.5+24);return R(x-w/2,288,w,25,W,12.5,`stroke="${B}" stroke-width="1.5"`)+T(x,306,names[i],15.5,B)}).join('')}</svg>`}
window.TALK_ART={svg,ids:Object.keys(SC)};
})();
