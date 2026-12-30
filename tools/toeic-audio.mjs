/* TOEIC listening audio: lists every sentence the TOEIC page can play (practice and mock) with its tts.js key.
   node tools/toeic-audio.mjs list > /tmp/toeic-jobs.json   (only sentences that have no recorded file yet)
   node tools/toeic-audio.mjs index                         (writes audio/index-toeic.js from the files on disk)
   The MP3s themselves are made by tools/toeic-audio.py (Kokoro, Apache-2.0). */
import fs from 'node:fs';
globalThis.window=globalThis;
eval(fs.readFileSync('toeic-script.js','utf8'));
for(const f of fs.readdirSync('tests').filter(f=>/^toeic-\d+\.js$/.test(f)).sort())eval(fs.readFileSync('tests/'+f,'utf8'));
/* the same splitting and naming as tts.js */
function sentences(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return [];const out=[];
  (t.match(/[^.!?]+[.!?]+["'”’)]*\s*|[^.!?]+$/g)||[t]).forEach(x=>{x=x.trim();if(!x)return;
    while(x.length>220){let k=x.lastIndexOf(',',200);if(k<60)k=x.lastIndexOf(' ',200);if(k<20)k=200;out.push(x.slice(0,k+1).trim());x=x.slice(k+1).trim()}
    if(x)out.push(x)});return out}
function hashKey(s){let h1=0x811c9dc5,h2=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=(Math.imul(h2,33)+c)>>>0}return ('000000'+h1.toString(36)).slice(-7)+('000000'+h2.toString(36)).slice(-7)}
const key=(slot,s)=>hashKey((slot%4)+'|'+s);
const all=new Map();
const addLines=lines=>lines.forEach(l=>sentences(l.t).forEach(s=>{const k=key(l.who,s);if(!all.has(k))all.set(k,{k,slot:l.who%4,t:s})}));
TOEIC_TESTS.forEach((T,i)=>{if(!T)return;const N=TOEIC_LIB.norm(T,i+1);
  LIB_SEG(N);for(const p of [1,2,3,4])N.p[p].forEach((it,j)=>addLines(TOEIC_LIB.itemLines(p,it,j)))});
function LIB_SEG(N){TOEIC_LIB.script(N).forEach(sg=>addLines(sg.lines))}
const mode=process.argv[2]||'list';
const file=k=>'audio/'+k.slice(0,2)+'/'+k+'.mp3';
if(mode==='list'){const jobs=[...all.values()].filter(j=>!fs.existsSync(file(j.k)));console.error(all.size+' sentences, '+jobs.length+' to record');process.stdout.write(JSON.stringify(jobs))}
else{const have=[...all.keys()].filter(k=>fs.existsSync(file(k))).sort();
  fs.writeFileSync('audio/index-toeic.js','/* Recorded sentences for TOEIC Listening (tests/toeic-NN.js), made with Kokoro (Apache-2.0).\n   Added to the main list from audio/index.js. Built by tools/toeic-audio.mjs; do not edit by hand. */\nwindow.BLOOM_AUDIO_KEYS=(window.BLOOM_AUDIO_KEYS||"")+" '+have.join(' ')+'";\n');
  console.log(have.length+' of '+all.size+' sentences recorded')}
