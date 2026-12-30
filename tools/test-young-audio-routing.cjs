// Regression test: all 200 paths, automatic repeat, seek, stop, refund, fallback, and unlimited practice.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const data=JSON.parse(execFileSync('node',['tools/young-audio-export.mjs'],{encoding:'utf8'}));
const files=Object.fromEntries(data.map(p=>[p.id,{file:'/audio/young/'+p.id+'.mp3',status:'ai',language:'en-GB',scriptSha256:p.hash,duration:100,repeatFrom:25,qualityRevision:3}]));
const played=[],device=[],notes=[],handlers={},docHandlers={},storage={},location={hash:'#young'};
let failAt=-1,hold=false,held=null;
const root={innerHTML:'',addEventListener(t,fn){handlers[t]=fn},querySelectorAll(){return []},querySelector(){return null},scrollIntoView(){}};
const document={getElementById:id=>id==='youngRoot'?root:null,querySelector(){return null},head:{append(){}},createElement(){return{}},addEventListener(t,fn){docHandlers[t]=fn}};
const ctx={console,document,location,history:{replaceState(_,__,h){location.hash=h}},confirm:()=>true,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},setTimeout,clearTimeout,setInterval:()=>0,Date,Math,fetch:async url=>({ok:true,json:async()=>url.includes('/examiner/')?{files:{}}:{version:3,files}}),Audio:class{constructor(){this.paused=true;this.duration=100;this.currentTime=0;}play(){played.push({url:this.src,offset:this.currentTime,player:this,rate:this.playbackRate});if(played.length===failAt){failAt=-1;return Promise.reject(Error('network error'))}this.paused=false;const finish=()=>{this.onplaying?.();this.currentTime=100;this.ontimeupdate?.();this.onended?.()};if(hold){held=finish;this.onplaying?.()}else queueMicrotask(finish);return Promise.resolve()}pause(){this.paused=true}}};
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
       assert(!root.innerHTML.includes('Xem lời thoại để luyện lại'));
       click('audio');await tick();
       const expected='/audio/young/'+level+'-'+String(set).padStart(2,'0')+'-'+part+'.mp3';
       assert.equal(played.at(-2).url,expected);assert.equal(played.at(-1).url,expected);
       assert.equal(played.at(-2).offset,0);assert.equal(played.at(-1).offset,25);
       assert.equal(played.at(-2).player,played.at(-1).player,'replay reuses the media element');
       assert(root.innerHTML.includes('Đã nghe 2/2 lần'));
       const n=played.length;click('audio');await tick();assert.equal(played.length,n,'two-pass limit');
     }
     click('home');
   }
 }
 assert.equal(played.length,400);assert.equal(new Set(played.map(x=>x.url)).size,200);assert.equal(device.length,0);
 // First and second network errors refund only the failed play.
 click('level',{value:'movers'});choose(1);click('start',{paper:'listen',part:'0',mode:'mock'});
 failAt=played.length+1;click('audio');await tick();
 assert(root.innerHTML.includes('Đã nghe 0/2 lần'));assert(root.innerHTML.includes('Nghe bằng giọng thiết bị'));
 failAt=played.length+2;click('audio');await tick();
 assert(root.innerHTML.includes('Đã nghe 1/2 lần'));assert(root.innerHTML.includes('Nghe bằng giọng thiết bị'));
 click('audio-fallback');await tick();assert.equal(device.length,1);assert(device[0][0].repeatStart);assert(root.innerHTML.includes('Đã nghe 2/2 lần'));
 // Explicit stop cancels the queued repeat and lets the child finish the remaining permitted pass.
 click('home');click('start',{paper:'listen',part:'0',mode:'mock'});
 hold=true;const n=played.length;click('audio');await tick();click('stop');hold=false;held?.();await tick();
 assert.equal(played.length,n+1);assert(root.innerHTML.includes('Đã nghe 1/2 lần'));click('audio');await tick();assert.equal(played.length,n+2);
 // Practice plays only once per click, can repeat, exposes transcript and retains slow speed.
 click('home');click('start',{paper:'listen',part:'1',mode:'practice'});
 assert(root.innerHTML.includes('Xem lời thoại để luyện lại'));
 handlers.change({target:{dataset:{audio:'speed'},value:'slow'}});
 const m=played.length;click('audio');await tick();click('audio');await tick();
 assert.equal(played.length,m+2);assert.equal(played.at(-1).rate,.85);assert.equal(played.at(-1).offset,0);
 console.log('PASS: 200 distinct MP3 routes; 400 automatic plays; second-pass cue/seek, cancellation, error refunds, fallback, practice transcript and slow mode.');
})().catch(e=>{console.error(e);process.exitCode=1});
