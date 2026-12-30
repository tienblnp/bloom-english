// Export the exact original YLE scripts; no AI rewriting of answers.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";
const context = vm.createContext({console});
context.window = context;
for (const file of ["young-data.js","young-bank.js"]) vm.runInContext(readFileSync(file,"utf8"),context,{filename:file});
const result=[];
for (const level of ["movers","flyers"]) {
  const sets=context.BLOOM_YLE_SETS[level];
  if(sets.length!==20) throw Error("Expected 20 sets: "+level);
  for (const set of sets) {
    if (set.listen.length!==5) throw Error("Expected five Listening parts");
    for (const [index,part] of set.listen.entries()) {
      const rows=part.audio.map((r,i)=>{
        if(typeof r.t!=="string" || !r.t.trim() || ![0,1,2].includes(r.who)||!Number.isFinite(r.pause)) throw Error("Invalid audio script: "+level+" "+set.id+" "+index);
        return {text:r.t.trim(),voice:r.who,pause:r.pause/1000,...(r.repeatStart?{repeatStart:true}:{})};
      });
      if(rows.filter(r=>r.repeatStart).length!==1)throw Error("Missing repeat position");
      const id=level+"-"+String(set.id).padStart(2,"0")+"-"+(index+1);
      const hash=createHash("sha256").update(JSON.stringify(part.audio)).digest("hex");
      result.push({id,level,set:set.id,part:index+1,hash,rows});
    }
  }
}
if(result.length!==200||new Set(result.map(x=>x.id)).size!==200)throw Error("Expected exactly 200 distinct parts");
console.log(JSON.stringify(result));
