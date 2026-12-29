/* Original canvas illustrations for Young Learners. No external/official exam artwork.
   Scene layers use vector-like painted shapes; picture items retain readable pictograms on all devices. */
(function(){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const encoded=x=>esc(JSON.stringify(x)),pick=(a,i)=>a[i%a.length];
const layouts=[[.14,.43],[.38,.42],[.64,.43],[.85,.49],[.18,.78],[.43,.79],[.70,.79],[.88,.78]];
const palettes={park:['#b8e7ff','#e1f4cd','#c5df9e'],garden:['#c1e8ff','#dff3cc','#c1dfa7'],farm:['#bae4ff','#f4e4b6','#d2e8a7'],zoo:['#c2e8fd','#d7edba','#b9d791'],sports:['#bde7fd','#c4e9c0','#9ed5a1'],beach:['#b6e3fb','#f8e8b6','#f1d7a0'],mountain:['#c3e8fd','#c7dfc7','#bed1bd'],camp:['#b8deec','#cde4be','#a6cd9f'],winter:['#d4eaf9','#f0f7fc','#dfedf4'],market:['#caeafe','#f5e8d4','#e7d5b8'],city:['#c1e3f9','#e9e3d7','#d8d3c8'],school:['#fff3d6','#f0e8d4','#dfd4c2'],library:['#fff1d6','#f3e8d5','#dfd1bd'],museum:['#e5f0f5','#f1eee6','#ddd8cf'],art:['#fdf0e2','#ede7dc','#d8d4c7'],music:['#e7ddf6','#eee5ef','#d9cde2'],kitchen:['#e8f1ea','#f1ead8','#dbd9c8'],station:['#dbe8f1','#e8e6df','#cfced0']};
const indoor=new Set(['school','library','museum','art','music','kitchen','station']);
function rect(c,x,y,w,h,fill,stroke='#4e6373',r=0,line=2){
 c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function oval(c,x,y,rx,ry,fill,stroke='#4e6373',line=2){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function path(c,pts,fill,stroke='#4e6373',line=2,close=true){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.lineJoin='round';c.lineCap='round';c.stroke()}
}
function line(c,x1,y1,x2,y2,col='#4e6373',w=2){path(c,[[x1,y1],[x2,y2]],null,col,w,false)}
function label(c,t,x,y,size=16,fill='#18314a',align='center'){c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px system-ui,sans-serif';c.fillText(t,x,y)}
function shadow(c,x,y,w,h){oval(c,x,y,w,h,'rgba(44,66,55,0.13)',null)}
function sun(c,x,y){oval(c,x,y,22,22,'#ffd463','#f5bc4c');for(let i=0;i<8;i++){const a=i*Math.PI/4;line(c,x+Math.cos(a)*29,y+Math.sin(a)*29,x+Math.cos(a)*40,y+Math.sin(a)*40,'#efb543',3)}}
function cloud(c,x,y,k=1){oval(c,x,y,31*k,10*k,'#fff',null);oval(c,x-19*k,y-5*k,19*k,13*k,'#fff',null);oval(c,x+10*k,y-9*k,22*k,18*k,'#fff',null)}
function tree(c,x,y,size=1){rect(c,x-7*size,y-50*size,14*size,53*size,'#a6764c','#90623d',3);oval(c,x,y-74*size,37*size,35*size,'#83c581','#609963');oval(c,x-26*size,y-60*size,24*size,24*size,'#9bd18a','#609963');oval(c,x+26*size,y-60*size,25*size,25*size,'#79b96e','#609963')}
function bench(c,x,y,s=1){rect(c,x-47*s,y-30*s,94*s,18*s,'#e9b781','#805b49',4*s);rect(c,x-47*s,y-6*s,94*s,9*s,'#b77d50','#805b49',3*s);for(const z of [-38,38]){line(c,x+z*s,y+3*s,x+z*s,y+21*s,'#805b49',5*s);line(c,x+z*s,y-28*s,x+z*s,y-6*s,'#805b49',3*s)}}
function fence(c,y,w){for(let x=0;x<w;x+=32){path(c,[[x+3,y+40],[x+3,y],[x+10,y-9],[x+17,y],[x+17,y+40]],'#fff9e7','#b6ab91',1)}rect(c,0,y+6,w,6,'#f6eed9','#b6ab91',0,1);rect(c,0,y+27,w,6,'#f6eed9','#b6ab91',0,1)}
function table(c,x,y,w=90){rect(c,x-w/2,y,w,10,'#c79365','#76553f',4);line(c,x-w/2+9,y+10,x-w/2+9,y+43,'#76553f',5);line(c,x+w/2-9,y+10,x+w/2-9,y+43,'#76553f',5)}
function windowBox(c,x,y,w=100,h=70){rect(c,x,y,w,h,'#f8e9c8','#8f9caf',7);rect(c,x+7,y+7,w-14,h-14,'#b8e3f9','#83b1c7',3);line(c,x+w/2,y+7,x+w/2,y+h-7,'#f9f4e1',4);line(c,x+7,y+h/2,x+w-7,y+h/2,'#f9f4e1',4);cloud(c,x+w*.3,y+h*.3,.35)}
function books(c,x,y,n=5,s=1){for(let i=0;i<n;i++){let h=(18+(i*9)%22)*s;rect(c,x+i*12*s,y-h,10*s,h,pick(['#ec9e83','#8fc7a6','#f4c868','#91b8df','#beaadf'],i),'#78808e',1,1)}}
function poster(c,x,y,w,h,icon){rect(c,x,y,w,h,'#faf2dc','#ab9b7a',5);label(c,icon,x+w/2,y+h/2,h*.55)}
function marketStall(c,x,y,w=145,h=80){rect(c,x+10,y+30,w-20,h-15,'#e5bd91','#9c754b',5);for(let i=0;i<6;i++)rect(c,x+i*w/6,y,w/6,25,i%2?'#fff4cf':'#ec967f',null,4);path(c,[[x,y+25],[x+w,y+25],[x+w-7,y+32],[x+7,y+32]],'#fbe6c3','#b88a72',1);rect(c,x+16,y+42,w-32,24,'#f9e6bf','#9c754b',3)}
function landscape(c,theme,w,h){
 const pal=palettes[theme]||palettes.park,H=h*.47;
 let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,pal[0]);g.addColorStop(1,indoor.has(theme)?'#fff8ee':'#f1fbff');c.fillStyle=g;c.fillRect(0,0,w,H);c.fillStyle=pal[1];c.fillRect(0,H,w,h-H);
 c.save();c.globalAlpha=.7;for(let i=0;i<9;i++){const y=H+(h-H)*i/8;line(c,0,y,w,y,pal[2],1)}c.restore();
 if(indoor.has(theme)){
   windowBox(c,w*.07,h*.08,w*.19,h*.24);windowBox(c,w*.74,h*.08,w*.19,h*.24);
   rect(c,0,H-5,w,9,'#c6bbad',null);path(c,[[w*.38,H],[w*.65,H],[w*.79,h],[w*.2,h]],'#e9dfc8',null);
   if(theme==='library'){[.32,.53].forEach(v=>{let x=w*v,y=h*.09;rect(c,x,y,w*.17,h*.34,'#d6b68e','#9b7b59',5);for(let j=1;j<4;j++){let yy=y+h*.08*j;books(c,x+5,yy,7,.9);line(c,x,yy,x+w*.17,yy,'#a17d52',3)}})}
   else if(theme==='school'){rect(c,w*.33,h*.07,w*.32,h*.23,'#83b5a3','#598d7a',7);label(c,'ABC · 123',w*.49,h*.18,h*.065,'#fff');table(c,w*.48,H+7,w*.27)}
   else if(theme==='museum'){poster(c,w*.39,h*.07,w*.22,h*.24,'🏛️');rect(c,w*.35,H-13,w*.30,15,'#b2b4bc','#8e9198',4)}
   else if(theme==='art'){poster(c,w*.38,h*.08,w*.20,h*.25,'🎨');line(c,w*.43,h*.31,w*.36,H+15,'#9d7650',5);line(c,w*.54,h*.31,w*.61,H+15,'#9d7650',5)}
   else if(theme==='music'){rect(c,w*.29,h*.24,w*.42,h*.20,'#d4bddc','#997eaa',5);path(c,[[w*.29,0],[w*.37,h*.19],[w*.29,h*.34]],'#cf91a5','#ab7288',2);path(c,[[w*.71,0],[w*.63,h*.19],[w*.71,h*.34]],'#cf91a5','#ab7288',2);label(c,'♪  ♫',w*.50,h*.20,h*.12,'#8267a2')}
   else if(theme==='kitchen'){rect(c,w*.3,h*.16,w*.4,h*.25,'#dbede4','#a6b9ad',4);for(let i=0;i<4;i++){rect(c,w*.31+i*w*.097,h*.18,w*.086,h*.20,'#fdfbdf','#a6b9ad',4)}line(c,w*.29,h*.17,w*.71,h*.17,'#a1a9a4',5)}
   else if(theme==='station'){rect(c,w*.35,h*.10,w*.3,h*.18,'#88aaca','#6182a5',7);label(c,'🚆',w*.5,h*.18,h*.14);line(c,0,H+8,w,H+8,'#9b9ea0',6)}
 }else{
   cloud(c,w*.15,h*.12,1);cloud(c,w*.55,h*.11,.8);sun(c,w*.88,h*.13);
   if(['mountain','camp'].includes(theme)){path(c,[[0,H],[w*.2,h*.07],[w*.36,H],[w*.55,h*.04],[w*.78,H],[w,h*.14],[w,H]],'#9dbcc3','#83a8b2',2);path(c,[[w*.44,h*.19],[w*.55,h*.04],[w*.65,h*.18],[w*.55,h*.14]],'#f6fbff',null)}
   else if(theme==='beach'){c.fillStyle='#8fd2e9';c.fillRect(0,h*.32,w,h*.18);for(let i=0;i<5;i++)line(c,w*.13*i,h*.40,w*.13*i+60,h*.40,'#e3f9ff',3)}
   else if(['city','market','winter'].includes(theme)){for(let i=0;i<5;i++){let x=w*i/5+10,ww=w/5-20,hh=h*(.19+.045*(i%3));rect(c,x,H-hh,ww,hh,pick(['#f0d0c3','#d9e0f0','#f3e2a9','#cee0cb'],i),'#adab9d',6);for(let j=0;j<2;j++)windowBox(c,x+9+j*(ww/2),H-hh+13,ww*.36,h*.095)}if(theme==='market'){marketStall(c,w*.30,H-65,w*.19,65);marketStall(c,w*.54,H-65,w*.19,65)}}
   else {tree(c,w*.07,H+5,.82);tree(c,w*.94,H+10,.9);if(theme==='farm'||theme==='zoo')fence(c,H-14,w);else{tree(c,w*.24,H-4,.43);tree(c,w*.72,H-5,.45)}}
   if(theme==='camp'){path(c,[[w*.37,H],[w*.50,h*.24],[w*.63,H]],'#f6d394','#b78374',3);path(c,[[w*.45,H],[w*.5,h*.33],[w*.55,H]],'#b87766','#a56f60',2)}
   if(!['beach','sports','winter'].includes(theme))path(c,[[w*.42,H],[w*.53,H],[w*.81,h],[w*.19,h]],'#ecd8b7',null);
   if(theme==='sports'){rect(c,w*.30,H-8,w*.40,h*.4,'#a4d6a9','#fff',8,3);line(c,w*.5,H,w*.5,h*.82,'#fff',3);oval(c,w*.5,h*.65,40,40,null,'#fff',3)}
   if(['garden','park','farm'].includes(theme)){for(let i=0;i<14;i++){let x=(i*93+20)%w,y=H+16+(i%3)*11;oval(c,x,y,4,4,pick(['#f7afcf','#f7d36f','#aa96d7','#fff'],i),null)}}
 }
}
const skin=['#f5ceb2','#b57d5d','#dba37f','#f7d4bc','#95694e','#e6b991','#c8946e'];
function drawProp(c,prop,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k);let done=true;
 switch(prop){
 case '🎈':oval(c,0,-23,12,17,'#f57899','#a74e78',1.5);path(c,[[-3,-7],[3,-7],[5,-3],[-5,-3]],'#f57899','#a74e78',1);c.beginPath();c.moveTo(0,-3);c.quadraticCurveTo(12,8,-5,20);c.strokeStyle='#77838e';c.lineWidth=1.5;c.stroke();break;
 case '📖':case '📕':case '📘':path(c,[[-19,-10],[0,-5],[19,-10],[19,15],[0,20],[-19,15]],'#fff7d9','#786358',2);line(c,0,-5,0,20,'#b98d67',1.4);for(let z of [-6,1,8]){line(c,-15,z,-4,z+3,'#a88b75',1);line(c,4,z+3,15,z,'#a88b75',1)}break;
 case '⚽':oval(c,0,0,15,15,'#fbfbf8','#606773',2);path(c,[[0,-6],[6,-2],[4,5],[-4,5],[-6,-2]],'#40505c','#40505c',1);for(let i=0;i<5;i++){const a=i*Math.PI*2/5-.9;line(c,Math.cos(a)*6,Math.sin(a)*6,Math.cos(a)*14,Math.sin(a)*14,'#40505c',1.7)}break;
 case '🪁':path(c,[[0,-23],[17,-10],[0,12],[-17,-10]],'#efbe54','#886944',1.5);path(c,[[0,-23],[17,-10],[0,12]],'#7bc6e0','#697f91',1);line(c,-17,-10,17,-10,'#886944',1.2);line(c,0,-23,0,12,'#886944',1.2);c.beginPath();c.moveTo(0,12);c.quadraticCurveTo(-19,22,8,31);c.strokeStyle='#775a62';c.stroke();break;
 case '📷':rect(c,-19,-10,38,24,'#445568','#273944',4);rect(c,-10,-15,15,7,'#d3dce2','#374b58',2);oval(c,1,2,10,10,'#8eb8d2','#253e53',2);oval(c,1,2,5,5,'#344e62',null);rect(c,9,-7,7,5,'#ede0b0',null,1);break;
 case '🎸':oval(c,-9,7,12,15,'#dca466','#996947',1.5);oval(c,0,1,10,9,'#dca466','#996947',1.5);oval(c,-3,4,4,4,'#5a473d',null);path(c,[[-2,-1],[1,3],[22,-25],[19,-28]],'#b97f4c','#774d3c',1);line(c,-10,11,21,-26,'#704e3f',.8);break;
 case '🚲':oval(c,-22,9,18,18,null,'#53606b',3);oval(c,25,9,18,18,null,'#53606b',3);path(c,[[-22,9],[-4,-14],[9,9],[-22,9],[3,9],[25,9],[15,-17],[-4,-14]],null,'#e0787f',3,false);line(c,-10,-14,0,-14,'#53606b',4);line(c,15,-17,15,-25,'#53606b',3);line(c,15,-25,24,-25,'#53606b',3);break;
 case '🍎':apple(c,0,0,1);break;
 case '🗺️':path(c,[[-19,-12],[-5,-7],[6,-12],[19,-7],[19,15],[6,10],[-5,15],[-19,10]],'#fff3cb','#97845f',1.5);path(c,[[-13,3],[-3,-1],[2,6],[11,1],[15,5]],null,'#8eb987',3,false);break;
 case '🎒':rect(c,-16,-15,32,32,'#e88673','#9e574a',6,2);rect(c,-11,3,22,10,'#f2b39a','#9e574a',3,1.3);oval(c,0,-17,7,4,null,'#9e574a',2);break;
 default:done=false;label(c,prop,0,0,32);
 }
 c.restore();return done
}
function person(c,x,y,s=1,shirt='#4e85c6',i=0,prop='',female=i%3===2){
 c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,47,31,7);
 // shoes, trousers, shirt, arms, hair, face
 const trousers=pick(['#465d79','#6b727c','#455a72','#725e81','#436d70'],i);line(c,-9,19,-13+(i%3-1)*4,43,trousers,9);line(c,9,19,14+(i%3-1)*4,43,trousers,9);oval(c,-17,46,12,5,'#644d4a','#55413e',1);oval(c,19,46,12,5,'#644d4a','#55413e',1);
 const face=skin[i%skin.length];line(c,-19,-9,-32,15,face,8);line(c,19,-9,29,14,face,8);
 path(c,[[-20,-20],[20,-20],[24,19],[-24,19]],shirt,'#40596e',2);
 if(i%3===0)rect(c,-15,3,30,8,'rgba(255,255,255,.35)',null,2);else if(i%3===1)rect(c,-1,-8,9,9,'rgba(255,255,255,.35)',null,2);else line(c,-11,1,12,1,'rgba(255,255,255,.6)',3);
 const hair=pick(['#574133','#3d373d','#a5673b','#63463b','#392e33'],i);if(female){oval(c,-14,-27,9,20,hair,null);oval(c,13,-27,9,20,hair,null)}oval(c,0,-38,18,20,face,'#796051',1.6);
 c.beginPath();c.arc(0,-42,19,Math.PI,Math.PI*2);c.lineTo(19,-36);c.quadraticCurveTo(5,-51,-18,-37);c.closePath();c.fillStyle=pick(['#574133','#3d373d','#a5673b','#63463b','#392e33'],i);c.fill();
 oval(c,-6,-38,1.7,2,'#343c44',null);oval(c,6,-38,1.7,2,'#343c44',null);
 c.beginPath();c.arc(0,-33,5,0.15,Math.PI-.15);c.strokeStyle='#8a5956';c.lineWidth=1.3;c.stroke();
 if(prop){if(prop==='🚲')drawProp(c,prop,28,28,.75);else if(prop==='⚽')drawProp(c,prop,33,39,.95);else if(prop==='🎈'||prop==='🪁')drawProp(c,prop,36,-6,.95);else drawProp(c,prop,33,12,.85)}
 c.restore()
}
function apple(c,x,y,s=1){oval(c,x-7*s,y,9*s,11*s,'#ec7470','#af5652',1.5);oval(c,x+6*s,y,9*s,11*s,'#e95e63','#af5652',1.5);line(c,x,y-8*s,x+1*s,y-15*s,'#795336',2*s);oval(c,x+6*s,y-13*s,6*s,3*s,'#82b46c',null)}
function animal(c,name,x,y,s=1){const em={dog:'🐕',cat:'🐈',rabbit:'🐇',duck:'🦆',fish:'🐟'}[name]||'🐾';shadow(c,x,y+21*s,25*s,5*s);label(c,em,x,y,54*s)}
function drawScene(canvas,p){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height;
 landscape(c,p.theme||'park',w,h);
 // A stable foreground seating/table area so all objective descriptions are visible.
 tree(c,w*.11,h*.67,.65);bench(c,w*.20,h*.76,1.1);
 animal(c,p.animal||'dog',w*.15,h*.84,1);
 person(c,w*.42,h*.62,1.2,p.shirtHex||'#d34e55',2,'📖');
 person(c,w*.73,h*.61,1.23,'#3e81c5',1,p.actionIcon||'⚽');
 table(c,w*.48,h*.82,w*.23);
 for(let i=0;i<(p.count||2);i++)apple(c,w*.40+i*w*.05,h*.82-13,.8);
 person(c,w*.87,h*.78,.9,'#9562bd',4,'🚲',true);
 if(p.label)label(c,p.label,w*.50,h*.052,16,'#29465b');
}
function drawPeople(canvas,p){
 const c=canvas.getContext('2d');if(!c)return;
 const w=canvas.width,h=canvas.height;landscape(c,p.theme||'park',w,h);
 for(let i=0;i<p.people.length;i++){
  const [letter,icon,prop,shirt,place]=p.people[i];const [px,py]=layouts[i],x=px*w,y=py*h;
  // small environmental anchor improves location recognition.
  if(/bench|seat/.test(place))bench(c,x-35,y+27,.75);
  if(/table|desk|stall|shop/.test(place))table(c,x-39,y+20,70);
  if(/tree|garden|flowers/.test(place))tree(c,x-39,y+35,.48);
  if(/gate|entrance/.test(place)){rect(c,x-56,y-38,8,76,'#b58d6e','#8c705d',2);rect(c,x+38,y-38,8,76,'#b58d6e','#8c705d',2);for(let a=-43;a<37;a+=16)line(c,x+a,y-22,x+a,y+31,'#8d9c92',2);line(c,x-50,y-22,x+42,y-22,'#8d9c92',3)}
  if(/stage|music/.test(place)){rect(c,x-52,y+38,104,12,'#bca2d1','#8d7b9e',3)}
  if(/grass|path|hill/.test(place)){oval(c,x,y+43,52,10,/hill|grass/.test(place)?'#b2d69b':'#e0c7a2',null)}
  if(/wall/.test(place)){for(let a=0;a<3;a++){rect(c,x-51,y+4+a*10,104,9,'#caad9d','#ac9381',1,1)}}
  if(/stall|shop/.test(place)){marketStall(c,x-57,y-31,102,45)}

  person(c,x,y,1.06,shirt,i,prop,/👧|👩/u.test(icon));
  oval(c,x-42,y-38,16,16,'#fff6dd','#82724d',2);label(c,letter,x-42,y-38,18);
  rect(c,x-48,y+52,96,21,'#fff9ec','#c2b7a1',6,1);label(c,place,x,y+63,12,'#27394d');
 }
}
function drawBackdrop(canvas,theme){
 const c=canvas.getContext('2d');if(c)landscape(c,theme,canvas.width,canvas.height)
}
function frame(canvas,p){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height;
 landscape(c,p.theme||'park',w,h);
 const icons=p.icons||'',size=p.sequence?Math.min(54,w*.16):Math.min(72,w*.30);
 if(p.sequence){person(c,w*.16,h*.66,.62,'#df8faa',1);person(c,w*.82,h*.70,.62,'#5facbe',3)}
 // emoji groups contain joined emoji and are rendered as a single pictorial event.
 rect(c,w*.20,h*.37,w*.60,h*.44,'rgba(255,255,255,.76)','#98b0bb',12,1.5);
 label(c,icons,w*.50,h*.59,size);
}
function sceneHTML(theme,people){
 return '<div class="yl-artscene"><canvas data-yle-art="people" data-payload="'+encoded({theme,people})+'" width="960" height="510" role="img" aria-label="Illustrated scene with labelled people"></canvas>'+people.map(([l,,,_,place],i)=>{const [x,y]=layouts[i];return '<button class="yl-art-hit" data-action="person" data-value="'+esc(l)+'" style="left:'+(x*100)+'%;top:'+(y*100)+'%" aria-label="Person '+esc(l)+', '+esc(place)+'">'+esc(l)+'</button>'}).join('')+'</div>';
}
function pictureHTML(spec,which){return '<canvas class="yl-fullpicture" data-yle-art="picture" data-payload="'+encoded(spec)+'" width="640" height="375" role="img" aria-label="Picture '+esc(which||'')+'"></canvas>'}
function photoHTML(icon,labelText,theme,sequence=false){return '<canvas class="yl-pictocanvas'+(sequence?' yl-storycanvas':'')+'" width="'+(sequence?320:210)+'" height="'+(sequence?208:150)+'" data-yle-art="frame" data-payload="'+encoded({theme,icons:icon,sequence})+'" role="img" aria-label="'+esc(labelText||'picture')+'">'+esc(icon)+'</canvas>'}
function colorBackdrop(theme){return '<canvas class="yl-colourback" data-yle-art="backdrop" data-payload="'+encoded(theme||'park')+'" width="960" height="480" aria-hidden="true"></canvas>'}
function render(root){root.querySelectorAll('canvas[data-yle-art]').forEach(canvas=>{let p;try{p=JSON.parse(canvas.dataset.payload)}catch(e){return}if(canvas.dataset.yleArt==='people')drawPeople(canvas,p);if(canvas.dataset.yleArt==='picture')drawScene(canvas,p);if(canvas.dataset.yleArt==='frame')frame(canvas,p);if(canvas.dataset.yleArt==='backdrop')drawBackdrop(canvas,p)})}
window.BLOOM_YLE_ART={sceneHTML,pictureHTML,photoHTML,colorBackdrop,render};
})();
