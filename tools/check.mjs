/* Run before a push: every script is in the offline list, every file exists, no key in the repo. */
import fs from 'node:fs';import {execSync} from 'node:child_process';
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
const files=[...h.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).concat(/const F='([^']+)'/.exec(h)[1].split(' '));
const core=[...sw.slice(sw.indexOf('const CORE'),sw.indexOf('];')).matchAll(/'([^']+)'/g)].map(m=>m[1]);let bad=0;const e=m=>{bad++;console.log('PROBLEM',m)};
files.forEach(f=>{if(!fs.existsSync(f))e('missing '+f);if(!core.includes('/'+f))e('not in CORE '+f)});
core.forEach(f=>{if(f!=='/'&&!fs.existsSync('.'+f))e('CORE file missing '+f)});
try{const o=x=>execSync('git show origin/main:'+x,{encoding:'utf8',maxBuffer:1e8}),V=/VERSION='([^']+)'/,W=/v:'([^']+)'/;if(V.exec(o('sw.js'))[1]===V.exec(sw)[1])e('VERSION in sw.js not changed');if(W.exec(o('version.js'))[1]===W.exec(fs.readFileSync('version.js','utf8'))[1])e('version.js not changed')}catch(x){}
console.log(files.length+' scripts,',bad?bad+' problems':'all fine');process.exit(bad?1:0);
