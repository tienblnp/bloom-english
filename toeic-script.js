/* Bloom English · TOEIC Listening & Reading: shared helpers with no page code, so the browser and the
   audio script (tools/toeic-audio.mjs) build exactly the same spoken lines.
   A test file (tests/toeic-NN.js) calls TOEIC_ADD(n,{p1..p7}); TOEIC_NORM turns it into 200 numbered questions.
   Voices: the recorded audio has 4 speaker slots (tts.js): 0 US woman, 1 US man, 2 UK woman, 3 UK man.
   Slot 1 is also the narrator who reads directions, introductions and questions. */
(function(G){
const NAR=1;
const COUNT={1:6,2:25,3:39,4:30,5:30,6:16,7:54};
const FIRST={1:1,2:7,3:32,4:71,5:101,6:131,7:147};
const DIR={
 1:['Part 1.','Directions: For each question in this part, you will hear four statements about a picture.','When you hear the statements, you must select the one statement that best describes what you see in the picture.','The statements will be spoken only one time.'],
 2:['Part 2.','Directions: You will hear a question or statement and three responses spoken in English.','They will be spoken only one time.','Select the best response to the question or statement.'],
 3:['Part 3.','Directions: You will hear some conversations between two or more people.','You will be asked to answer three questions about what the speakers say in each conversation.','The conversations will be spoken only one time.'],
 4:['Part 4.','Directions: You will hear some talks given by a single speaker.','You will be asked to answer three questions about what the speaker says in each talk.','The talks will be spoken only one time.']};
const LET=['A','B','C','D'];
/* Part 3: who speaks with which slot. Conversations alternate the accents; a second woman or man takes the other slot. */
function p3Slots(i){const w=i%2?2:0,m=i%2?1:3;return {W:w,M:m,W2:w===0?2:0,M2:m===1?3:1}}
const P1S=[0,3,2,1],P2S=[[0,3],[1,2],[2,1],[3,0],[0,1],[3,2]],P4S=[0,3,2,1,2,0,3,1,0,2];
/* Answers are written with the key in any place; a fixed shuffle per question spreads them over A-D.
   Options that are positions ([1]..[4]), prices, numbers or times keep their order. */
function seed(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
function shuf(o,a,key){if(o.every(x=>/^[\[$\d]/.test(x)))return a;let h=seed(key);const idx=o.map((_,i)=>i);
  for(let i=idx.length-1;i>0;i--){h=(Math.imul(h,1103515245)+12345)>>>0;const j=(h>>>8)%(i+1);[idx[i],idx[j]]=[idx[j],idx[i]]}
  const c=o.slice();idx.forEach((k,i)=>{o[i]=c[k]});return idx.indexOf(a)}
function mix(T,tn){if(T._mixed)return;T._mixed=1;let k=0;const f=(q,oi,ai)=>{q[ai]=shuf(q[oi],q[ai],tn+':'+(k++))};
  (T.p1||[]).forEach(it=>f(it,1,2));(T.p2||[]).forEach(it=>f(it,1,2));
  ['p3','p4','p7'].forEach(p=>(T[p]||[]).forEach(it=>it.q.forEach(q=>f(q,1,2))));
  (T.p5||[]).forEach(it=>f(it,1,2));(T.p6||[]).forEach(it=>it.q.forEach(q=>f(q,0,1)))}
function norm(T,tn){/* -> {p:{1:[items]..}, qs:[200 questions]} */
  mix(T,tn||0);const qs=[],out={p:{}};let n=1;
  const add=(o)=>{o.n=n++;qs.push(o);return o.n};
  (T.p1||[]).forEach((it,i)=>{add({p:1,it:i,o:it[1],a:it[2],x:it[3]})});
  (T.p2||[]).forEach((it,i)=>{add({p:2,it:i,q:it[0],o:it[1],a:it[2],x:it[3]})});
  ['p3','p4'].forEach(k=>(T[k]||[]).forEach((it,i)=>{it.q.forEach(q=>add({p:+k[1],it:i,q:q[0],o:q[1],a:q[2],x:q[3],gq:/^Look at the graphic/.test(q[0])}))}));
  (T.p5||[]).forEach((it,i)=>add({p:5,it:i,q:it[0],o:it[1],a:it[2],x:it[3]}));
  (T.p6||[]).forEach((it,i)=>it.q.forEach((q,j)=>add({p:6,it:i,g:j+1,o:q[0],a:q[1],x:q[2]})));
  (T.p7||[]).forEach((it,i)=>it.q.forEach(q=>add({p:7,it:i,q:q[0],o:q[1],a:q[2],x:q[3]})));
  for(let p=1;p<=7;p++)out.p[p]=T['p'+p]||[];
  /* first question number of every set */
  qs.forEach(q=>{const it=out.p[q.p][q.it];if(it&&!Array.isArray(it)&&!it._n)it._n=q.n});
  out.qs=qs;out.ok=qs.length===200&&Object.keys(COUNT).every(p=>qs.filter(q=>q.p===+p).length===COUNT[p]);
  return out}
/* The lines of one listening item, as played in practice: [{t,who}] */
function itemLines(p,it,i){
  if(p===1){const s=P1S[i%4];return it[1].map((o,j)=>({t:LET[j]+'. '+o,who:s}))}
  if(p===2){const [a,b]=P2S[i%P2S.length];return [{t:it[0],who:a}].concat(it[1].map((o,j)=>({t:LET[j]+'. '+o,who:b})))}
  if(p===3){const sl=p3Slots(i);return it.c.map(l=>({t:l[1],who:sl[l[0]]}))}
  if(p===4){const s=P4S[i%P4S.length];return it.c.map(t=>({t,who:s}))}
  return []}
function intro(p,it,n){const a=n,b=n+it.q.length-1,three=p===3&&it.c.some(l=>/2$/.test(l[0]));
  return `Questions ${a} through ${b} refer to the following ${p===3?(three?'conversation with three speakers':'conversation'):(it.k||'talk')}`+(it.g?' and '+(it.gk||'table')+'.':'.')}
/* The whole listening section as segments for the timed mock: [{p,it,n (question number or 0),lines,wait}] */
function script(N){const segs=[];
  for(const p of [1,2,3,4]){segs.push({p,it:-1,n:0,lines:DIR[p].map(t=>({t,who:NAR})),wait:1,dir:1});
    N.p[p].forEach((it,i)=>{const qn=N.qs.filter(q=>q.p===p&&q.it===i);
      if(p===1){segs.push({p,it:i,n:qn[0].n,lines:[{t:'Number '+qn[0].n+'.',who:NAR}].concat(itemLines(1,it,i)),wait:5})}
      else if(p===2){segs.push({p,it:i,n:qn[0].n,lines:[{t:'Number '+qn[0].n+'.',who:NAR}].concat(itemLines(2,it,i)),wait:5})}
      else{segs.push({p,it:i,n:0,lines:[{t:intro(p,it,qn[0].n),who:NAR}].concat(itemLines(p,it,i)),wait:1});
        qn.forEach(q=>segs.push({p,it:i,n:q.n,lines:[{t:'Question '+q.n+'.',who:NAR},{t:q.q,who:NAR}],wait:q.gq?12:8}))}})}
  return segs}
/* Scaled scores (estimate). Raw 0-100 per section -> 5-495, in steps of 5. */
const LT=[[0,5],[6,5],[10,30],[20,90],[30,145],[40,200],[50,255],[60,310],[70,365],[80,415],[90,465],[94,490],[96,495],[100,495]];
const RT=[[0,5],[6,5],[10,20],[20,70],[30,120],[40,170],[50,225],[60,280],[70,335],[80,390],[90,440],[95,470],[98,495],[100,495]];
function lerp(T,x){for(let i=1;i<T.length;i++)if(x<=T[i][0]){const [a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(x-a)/(c-a||1)}return T[T.length-1][1]}
const r5=v=>Math.max(5,Math.min(495,Math.round(v/5)*5));
/* Part practice with fewer questions: scale the raw score to 100 first. */
function scaled(sec,raw,of){const x=of?raw*100/of:raw;return r5(lerp(sec==='L'?LT:RT,x))}
/* ETS CEFR minimum scores (Listening / Reading), used only as a rough guide. */
function cefr(sec,s){const T=sec==='L'?[[490,'C1'],[400,'B2'],[275,'B1'],[110,'A2'],[60,'A1']]:[[455,'C1'],[385,'B2'],[275,'B1'],[115,'A2'],[60,'A1']];for(const [m,l] of T)if(s>=m)return l;return '< A1'}
function cefrTotal(t){return t>=945?'C1':t>=785?'B2':t>=550?'B1':t>=225?'A2':t>=120?'A1':'< A1'}
G.TOEIC_LIB={NAR,COUNT,FIRST,DIR,LET,norm,itemLines,script,intro,scaled,cefr,cefrTotal,p3Slots};
G.TOEIC_TESTS=G.TOEIC_TESTS||[];
G.TOEIC_ADD=(n,t)=>{G.TOEIC_TESTS[n-1]=t;if(G.TOEIC_ON_ADD)try{G.TOEIC_ON_ADD(n)}catch(e){}};
})(typeof window!=='undefined'?window:globalThis);
