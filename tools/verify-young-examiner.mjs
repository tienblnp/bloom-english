/* Verify the complete UK examiner prompt library on the production deployment. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
const base='https://bloom-english-gamma.vercel.app';
const expected=JSON.parse(execFileSync('node',['tools/extra-audio-export.mjs'],{encoding:'utf8'})).filter(x=>x.kind==='examiner');
const local=JSON.parse(fs.readFileSync('audio/young/examiner/index.json','utf8')).files;
const sha=b=>createHash('sha256').update(b).digest('hex');
assert.equal(Object.keys(local).length,expected.length);
for(const p of expected){
  assert.equal(local[p.text]?.file,'/audio/young/examiner/'+p.id+'.mp3');
  assert.equal(local[p.text]?.language,'en-GB');
  assert.equal(local[p.text]?.status,'ai');
}
let online;
for(let i=0;i<60;i++){
  try {
    const r=await fetch(base+'/audio/young/examiner/index.json?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(r.ok){
      const f=(await r.json()).files;
      if(Object.keys(f||{}).length===expected.length&&expected.every(p=>f[p.text]?.file===local[p.text].file&&f[p.text]?.language==='en-GB'&&f[p.text]?.status==='ai'&&Math.abs(f[p.text].duration-local[p.text].duration)<.01&&f[p.text].qualityRevision===local[p.text].qualityRevision)){online=f;break}
    }
  }catch(e){console.log('Waiting: '+e.message)}
  await delay(15000);
}
assert(online,'Full examiner library not available on production');
console.log('Production includes all '+expected.length+' exact examiner prompts.');
let n=0;
const queue=[...expected];
await Promise.all(Array.from({length:8},async()=>{while(queue.length){
  const p=queue.shift(),f=online[p.text],original=fs.readFileSync('.'+f.file);
  let last=null;
  for(let i=0;i<3;i++){
    try {
      const r=await fetch(base+f.file,{signal:AbortSignal.timeout(30000)});
      assert.equal(r.status,200,p.id);
      assert.match(r.headers.get('content-type')||'',/audio\/(mpeg|mp3)|application\/octet-stream/i,p.id);
      const b=Buffer.from(await r.arrayBuffer());
      assert.equal(sha(b),sha(original),p.id+' differs from source');
      execFileSync('ffmpeg',['-v','error','-xerror','-i','pipe:0','-f','null','-'],{input:b,stdio:['pipe','pipe','pipe']});
      console.log('Examiner '+(++n)+'/'+expected.length+': '+p.id);
      last=null;break;
    }catch(e){last=e;await delay(1500)}
  }
  if(last)throw last;
}}));
assert.equal(n,expected.length);
console.log('PASS: '+n+' public British examiner clips match their validated originals and decode in full.');
