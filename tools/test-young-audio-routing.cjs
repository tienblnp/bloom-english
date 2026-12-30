// Regression test of 200 exact paths, mock limits, retry and explicit device fallback.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const data=JSON.parse(execFileSync('node',['tools/young-audio-export.mjs'],{encoding:'utf8'}));
const files=Object.fromEntries(data.map(p=>[p.id,{file:'/audio/young/'+p.id+'.mp3',status:'ai',language:'en-GB',scriptSha256:p.hash,duration:80}]));
const played=[],device=[],notes=[],handlers={},docHandlers={},storage={},location={hash:'#young'};
let fail=false;
const root={innerHTML:'',addEventListener(t,fn){handlers[t]=fn},querySelectorAll(){return []},querySelector(){return null},scrollIntoView(){}};
const document={getElementById:id=>id==='youngRoot'?root:null,querySelector(){return null},head:{append(){}},createElement(){return{}},addEventListener(t,fn){docHandlers[t]=fn}};
const ctx={console,document,location,history:{replaceState(_,__,h){location.hash=h}},confirm:()=>true,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},setTimeout,clearTimeout,setInterval:()=>0,Date,Math,fetch:async url=>({ok:true,json:async()=>url.includes('/examiner/')?{files:{}}:{version:2,files}}),Audio:class{constructor(){this.paused=true;this.duration=80;this.currentTime=0;}play(){played.push(this.src);if(fail){fail=false;return Promise.reject(Error('network error'))}this.paused=false;queueMicrotask(()=>{this.onplaying?.();this.currentTime=80;this.ontimeupdate?.();this.onended?.()});return Promise.resolve()}pause(){this.paused=true}}};
ctx.window=ctx;
ctx.BLOOM={L:(v,e)=>v,lang:()=> 'vi',toast:t=>notes.push(t)};
ctx.BLOOM_TTS={stop(){},play:async rows=>{device.push(rows);return 'end'}};
vm.createContext(ctx);
for(const name of ['young-data.js','young-bank.js','young-art.js','young-learners.js'])vm.runInContext(fs.readFileSync(name,'utf8'),ctx);
const click=(action,extra={})=>handlers.click({target:{closest:()=>({dataset:{action,...extra}})}});
const choose=n=>handlers.change({target:{dataset:{set:''},value:String(n)}});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 await tick();assert(root.innerHTML.includes('100/100'));
 for(const level of ['movers','flyers']){
   click('level',{value:level});
   for(let set=1;set<=20;set++){
     choose(set);assert(root.innerHTML.includes('5/5 MP3'));
     click('start',{paper:'listen',part:'0',mode:'mock'});
     for(let part=1;part<=5;part++){
       if(part!==1)click('part',{index:String(part-1)});
       assert(root.innerHTML.includes('Audio AI Anh-Anh ghi sẵn (MP3)'));
       click('audio');await tick();
       assert.equal(played.at(-1),'/audio/young/'+level+'-'+String(set).padStart(2,'0')+'-'+part+'.mp3');
       assert(root.innerHTML.includes('Đã nghe 1/2 lần'));
     }
     click('home');
   }
 }
 assert.equal(played.length,200);assert.equal(new Set(played).size,200);assert.equal(device.length,0);
 // Failed transfer must not consume an attempt. Explicit fallback uses device speech only on request.
 click('level',{value:'movers'});choose(1);click('start',{paper:'listen',part:'0',mode:'mock'});
 fail=true;click('audio');await tick();
 assert(root.innerHTML.includes('Đã nghe 0/2 lần'));assert(root.innerHTML.includes('Nghe bằng giọng thiết bị'));
 click('audio-fallback');await tick();assert.equal(device.length,1);assert(root.innerHTML.includes('Đã nghe 1/2 lần'));
 click('audio');await tick();assert(root.innerHTML.includes('Đã nghe 2/2 lần'));const n=played.length;
 click('audio');await tick();assert.equal(played.length,n);
 console.log('PASS: 200 unique exact MP3 routes; no automatic device fallback; failed download refunds mock play; explicit backup and two-play limit work.');
})().catch(e=>{console.error(e);process.exitCode=1});
