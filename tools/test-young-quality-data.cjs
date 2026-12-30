const assert=require('assert/strict'),{execFileSync}=require('child_process');
const parts=JSON.parse(execFileSync('node',['tools/young-audio-export.mjs'],{encoding:'utf8'}));
assert.equal(parts.length,200);
let spellings=0,examples=0;
for(const p of parts){
 const a=p.rows,idx=a.findIndex(r=>r.repeatStart);
 assert(idx>2 && idx<a.length-3,p.id+' repeat marker');
 assert.equal(a.filter(r=>r.repeatStart).length,1,p.id);
 assert.equal(a[0].voice,2,p.id+' narrator');assert(a[0].pause>=6,p.id);
 assert(a.slice(0,idx).some(r=>r.text==='Here is an example.'),p.id);
 assert.equal(a.slice(idx).filter(r=>r.voice===2&&/^Number (one|two|three|four|five)\./.test(r.text)).length,5,p.id);
 assert.equal(a.slice(idx).filter(r=>r.pause>=5).length,5,p.id);
 assert(new Set(a.map(r=>r.voice)).size===3,p.id);
 if(p.part===4){assert(a.slice(0,idx).some(r=>/it is a cat/i.test(r.text)),p.id);examples++}
 for(const r of a)if(/(?<![A-Za-z0-9])(?:[A-Z](?:[ ,.-]+[A-Z]){1,})(?![A-Za-z])/.test(r.text))spellings++;
}
assert.equal(examples,40);
assert(spellings>=100);
console.log('PASS: 200 narrated parts, 40 spoken Part 4 examples, '+spellings+' spelling sequences, 5 numbered questions and defined repeat positions in every Part.');
