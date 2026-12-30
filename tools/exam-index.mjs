/* Builds exam-index.js (titles of every practice test, for the site search). Run: node tools/exam-index.mjs */
import fs from 'node:fs';import vm from 'node:vm';
const w={EXAM_DATA:{}};const c=vm.createContext({window:w});const out=[];
const take=(k,n,t)=>{for(const p of ['reading','listening','uoe','writing','speaking'])(t[p]||[]).forEach((x,i)=>{const s=x.title||x.t||'';const g=p==='uoe'?x.title:s;if(g&&!/^(Part|Task|Phần|Bài)\s*\d+$/i.test(g))out.push([k,n,p,i,String(Array.isArray(g)?g[0]:g).slice(0,90)])})};
w.EXAM_ADD=(k,n,t)=>take(k,n,t);
/* cpe keeps every test in tests/cpe-NN.js (its tests array is empty), so the loop below indexes test 1 too */
for(const k of ['ielts','vstep','cae','cpe']){vm.runInContext(fs.readFileSync('exam-'+k+'.js','utf8'),c);const m=w.EXAM_DATA[k],t1=m.tests?m.tests[0]:m;if(t1)take(k,1,t1)}
for(const f of fs.readdirSync('tests').sort().filter(f=>/^(ielts|vstep|cae|cpe)-/.test(f)))vm.runInContext(fs.readFileSync('tests/'+f,'utf8'),c);
const out2=out.filter(x=>x[2]!=='writing');
const P=['reading','listening','uoe','writing','speaking'];
fs.writeFileSync('exam-index.js','/* Made by tools/exam-index.mjs: [exam, test, part (0 reading, 1 listening, 2 use of English, 3 writing, 4 speaking), task, title] */\nwindow.EXAM_INDEX='+JSON.stringify(out2.map(x=>[x[0],x[1],P.indexOf(x[2]),x[3],x[4]]))+';\n');
console.log(out.length,P.map(p=>p+' '+out.filter(x=>x[2]===p).length),out.filter((_,i)=>i%97===0).slice(0,20));
