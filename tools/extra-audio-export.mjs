// Export unique original speaking examiner prompts and the UK/US deep-listening recordings.
import fs from 'node:fs';import vm from 'node:vm';import {createHash} from 'node:crypto';
const c=vm.createContext({console});c.window=c;for(const f of ['young-data.js','young-bank.js','enhance-data.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const prompts=new Set();
for(const sets of Object.values(c.BLOOM_YLE_SETS))for(const set of sets)for(const p of set.speak){
 if(p.intro)prompts.add(p.intro);
 for(const q of p.questions){if(q.prompt)prompts.add(q.prompt);if(q.examiner)prompts.add(q.examiner)}
}
const items=[];
for(const text of prompts){
 const id=createHash('sha256').update(text).digest('hex').slice(0,20);
 items.push({kind:'examiner',id,text,accent:'en-GB',rows:[{text,voice:0,pause:.2}]});
}
for(const p of c.BLOOM_ENHANCE_DATA.listen){
 if(!['en-GB','en-US'].includes(p.accent))continue;
 items.push({kind:'applied',id:p.id,accent:p.accent,rows:p.rows.map((r,i)=>({text:r[0],voice:i%2,pause:.5}))});
}
if(new Set(items.map(x=>x.kind+':'+x.id)).size!==items.length)throw Error('Duplicate item IDs');
console.log(JSON.stringify(items));
