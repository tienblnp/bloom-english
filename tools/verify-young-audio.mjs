/* End-to-end check of the public Vercel deployment. No learner data or credentials. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';

const base = 'https://bloom-english-gamma.vercel.app';
const parts = JSON.parse(execFileSync('node',['tools/young-audio-export.mjs'],{encoding:'utf8'}));
const files = JSON.parse(fs.readFileSync('audio/young/index.json', 'utf8')).files;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal(Object.keys(files).length,200,'The repository must contain all 200 recordings');
for (const p of parts) {
  const f=files[p.id];
  assert.equal(f?.file,'/audio/young/'+p.id+'.mp3',p.id);
  assert.equal(f.status,'ai',p.id);
  assert.equal(f.language,'en-GB',p.id);
  assert.equal(f.qualityRevision,3,p.id);
  assert(f.repeatFrom>0&&f.repeatFrom<f.duration,p.id+' second-pass cue');
  assert.equal(f.scriptSha256,p.hash,p.id);
}
let online;
for(let attempt=0;attempt<60;attempt++) {
  try {
    const res=await fetch(base+'/audio/young/index.json?t='+Date.now(),{signal:AbortSignal.timeout(15000),cache:'no-store'});
    if(res.ok){
      const j=await res.json();
      if(j.version===3 && Object.keys(j.files||{}).length===200 &&
        parts.every(p=>j.files[p.id]?.scriptSha256===p.hash && j.files[p.id]?.status==='ai' && j.files[p.id]?.file===files[p.id].file && j.files[p.id].qualityRevision===3 && Math.abs(j.files[p.id].repeatFrom-files[p.id].repeatFrom)<.01 && Math.abs(j.files[p.id].duration-files[p.id].duration)<.01)){
        online=j.files;break;
      }
    }
  } catch(e) { console.log('Waiting: '+e.message); }
  console.log('Waiting for all 200 recordings on production ('+(attempt+1)+'/60)');
  await delay(15000);
}
assert(online,'A complete validated audio manifest did not reach production within 15 minutes');
console.log('Production manifest: 100 Movers + 100 Flyers, all script hashes match.');

let completed=0;
async function verifyAudio(p) {
  const f=online[p.id], url=base+f.file;
  const local=fs.readFileSync('.'+f.file);
  let last;
  for(let tries=0;tries<3;tries++) {
    try {
      const r=await fetch(url,{signal:AbortSignal.timeout(45000)});
      assert.equal(r.status,200,p.id);
      assert.match(r.headers.get('content-type')||'', /audio\/(mpeg|mp3)|application\/octet-stream/i,p.id);
      const bytes=Buffer.from(await r.arrayBuffer());
      assert.equal(bytes.length,local.length,p.id+' bytes');
      assert.equal(hash(bytes),hash(local),p.id+' public file differs from source');
      // Decode every recording from beginning to end, including frames after startup.
      execFileSync('ffmpeg',['-v','error','-xerror','-i','pipe:0','-f','null','-'],{input:bytes,stdio:['pipe','pipe','pipe']});
      console.log('HTTP + full MP3 decode '+(++completed)+'/200: '+p.id+' ('+f.duration+'s)');
      return;
    } catch(e) { last=e; await delay(2000); }
  }
  throw last;
}
if(!process.argv.includes('--ui-only')){
  const queue=[...parts];
  await Promise.all(Array.from({length:6},async()=>{while(queue.length)await verifyAudio(queue.shift())}));
  console.log('PASS: every public file matches its validated original and decodes in full.');
}
if(process.argv.includes('--http-only')) process.exit(0);
const {chromium}=await import('playwright');
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});
let played=0;
async function playGroup(level,start,end){
  const context=await browser.newContext({viewport:{width:1050,height:800}});
  const page=await context.newPage();
  // Record actual HTML media instances, only in this isolated QA browser.
  await page.addInitScript(()=>{const Native=window.Audio;window.__ylePlayed=[];window.Audio=function(...args){const a=new Native(...args);const play=a.play.bind(a);a.play=function(){if(a.src.includes('/audio/young/'))window.__ylePlayed.push({a,offset:a.currentTime});return play()};return a};window.Audio.prototype=Native.prototype});
  page.on('dialog',d=>d.accept()); // Isolated test context: discard only unsubmitted synthetic attempts.
  try {
    await page.goto(base+'/#young-'+level,{waitUntil:'domcontentloaded',timeout:60000});
    const root=page.locator('#youngRoot');
    const chooser=root.locator('select[data-set]');
    await root.locator('.yl-audio-coverage').waitFor({timeout:60000});
    await page.waitForFunction(()=>document.querySelector('#youngRoot .yl-audio-coverage')?.textContent?.includes('100/100'),{},{timeout:60000});
    for(let set=start;set<=end;set++){
      await chooser.selectOption(String(set));
      assert.equal(await root.locator('.yl-part[data-paper="listen"] .yl-rec-label').count(),5,level+' set '+set);
      await root.locator('[data-action="start"][data-paper="listen"][data-mode="mock"]').click();
      for(let part=1;part<=5;part++){
        const id=level+'-'+String(set).padStart(2,'0')+'-'+part;
        if(part!==1)await root.locator('.yl-parttabs [data-action="part"][data-index="'+(part-1)+'"]').click();
        assert.match(await root.locator('.yl-audio').innerText(),/MP3/,id);
        const received=page.waitForResponse(r => new URL(r.url()).pathname===online[id].file && [200,206].includes(r.status()),{timeout:25000});
        await root.locator('[data-action="audio"]').click();
        await received;
        await page.waitForFunction(()=>{
          const s=document.querySelector('#youngRoot [data-audioprogress]')?.textContent||'';
          const m=/^(\d+):(\d+) \/ (\d+):(\d+)$/.exec(s);
          return !!m && (+m[1]*60 + +m[2])>=1 && (+m[3]*60 + +m[4])>0;
        },{},{timeout:25000});
        if(set===start && part===1){
          // Finish the first play in the QA browser by seeking near its end.
          // The production player must automatically start the question-only repeat.
          const previous=await page.evaluate(()=>window.__ylePlayed.length);
          await page.evaluate(()=>{const a=window.__ylePlayed.at(-1).a;a.currentTime=Math.max(0,a.duration-.4)});
          await page.waitForFunction(n=>window.__ylePlayed.length===n+1,previous,{timeout:15000});
          const repeated=await page.evaluate(()=>{const p=window.__ylePlayed;return {same:p.at(-1).a===p.at(-2).a,offset:p.at(-1).offset}});
          assert(repeated.same,id+' media reuse');
          assert(Math.abs(repeated.offset-online[id].repeatFrom)<.5,id+' second-pass cue');
          await page.evaluate(()=>{const a=window.__ylePlayed.at(-1).a;a.currentTime=Math.max(0,a.duration-.4)});
          await page.waitForFunction(()=>document.querySelector('#youngRoot [data-action="audio"]')?.disabled && document.querySelector('#youngRoot [data-action="stop"]')?.disabled,{},{timeout:15000});
          assert(await root.locator('[data-action="audio"]').isDisabled(),id+' two-play limit');
        }else await root.locator('[data-action="stop"]').click();
        console.log('UI playback '+(++played)+'/200: '+id);
      }
      await root.locator('[data-action="home"]').click();
    }
  }finally {await context.close();}
}
try{
  await Promise.all([playGroup('movers',1,10),playGroup('movers',11,20),playGroup('flyers',1,10),playGroup('flyers',11,20)]);
  assert.equal(played,200);
  console.log('PASS: all 200 Part play buttons loaded their matching MP3 and advanced the playback clock.');
}finally{await browser.close();}
