// Verify all 200 assets against the latest scripts before replacing the public manifest.
import { readFileSync,writeFileSync,readdirSync,copyFileSync,statSync,mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const parts=JSON.parse(execFileSync("node",["tools/young-audio-export.mjs"],{encoding:"utf8"}));
const expected=new Map(parts.map(p=>[p.id,p]));
const root=process.argv[2]||"rendered-yle";
const manifests=new Map();
for(const dir of readdirSync(root,{withFileTypes:true}).filter(p=>p.isDirectory())){
  const folder=join(root,dir.name);
  const manifest=JSON.parse(readFileSync(join(folder,"manifest.json"),"utf8"));
  for(const [id,row] of Object.entries(manifest)){
    if(manifests.has(id)||!expected.has(id)||row.scriptSha256!==expected.get(id).hash||row.language!=="en-GB"||row.qualityRevision!==3||!Number.isFinite(row.repeatFrom)||row.repeatFrom<=0||row.repeatFrom>=row.duration)throw Error("Mismatched or duplicate audio: "+id);
    const file=join(folder,id+".mp3");
    if(statSync(file).size<15000||!Number.isFinite(row.duration)||row.duration<15)throw Error("Bad audio "+id);
    const probe=JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-show_format","-of","json",file],{encoding:"utf8"}));
    if(probe.streams[0]?.codec_name!=="mp3"||Math.abs(Number(probe.format.duration)-row.duration)>.3)throw Error("MP3 validation failed "+id);
    manifests.set(id,{file,row});
  }
}
if(manifests.size!==expected.size)throw Error("Incomplete: "+manifests.size+"/"+expected.size);
mkdirSync("audio/young",{recursive:true});
const files={};
for(const id of [...expected.keys()].sort()){
  const {file,row}=manifests.get(id);
  copyFileSync(file,join("audio/young",id+".mp3"));
  files[id]=row;
}
writeFileSync("audio/young/index.json",JSON.stringify({version:3,files},null,2)+"\n");
const time=new Date(Date.now()+7*3600000).toISOString().slice(0,16).replace("T"," ");
const version=readFileSync("version.js","utf8").replace(/v:'[^']+'/,"v:'"+time+"'").replace(/note:'[^']*'/,"note:'Movers & Flyers · audio Anh-Anh, ví dụ và hai lượt nghe'");
writeFileSync("version.js",version);
const sw=readFileSync("sw.js","utf8").replace(/const VERSION='bloom-v(\d+)'/,(_,i)=>"const VERSION='bloom-v"+(+i+1)+"'");
writeFileSync("sw.js",sw);
console.log("Validated and published "+Object.keys(files).length+" matching AI MP3s.");
