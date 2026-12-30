import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
const rootDir=process.cwd(),baseFiles=JSON.parse(await fs.readFile('audio/young/index.json','utf8')).files;
const cues=JSON.parse(await fs.readFile('audio/young/cues.json','utf8'));
assert.equal(Object.keys(cues.files).length,200);assert.equal(Object.keys(cues.letters).length,26);
for(const [id,c] of Object.entries(cues.files)){assert.equal(c.hash,baseFiles[id].scriptSha256);assert.equal(c.duration,baseFiles[id].duration);assert.equal(Object.keys(c.questions).length,5);for(const q of Object.values(c.questions)){assert(q[0]>=0&&q[1]>q[0]&&q[1]<c.duration);assert(q[2].length>10)}}
const html='<!doctype html><meta charset="utf-8"><style>body{font:16px Arial} button{padding:8px;margin:3px} .card{padding:10px;border:1px solid #ddd} :root{--card:white;--line:#ddd;--ink:#222;--lav:#f4edff;--soft:#666;--lav2:#a9c} </style><div id="youngRoot"></div><script>window.BLOOM={L:(vi,en)=>vi,lang:()=>"vi",toast:t=>window.__toast=t};window.BLOOM_TTS={stop(){},play:async()=>"end"};navigator.serviceWorker.register("/sw.js");</script><script src="/young-data.js"></script><script src="/young-bank.js"></script><script src="/young-art.js"></script><script src="/young-learners.js"></script>';
const server=http.createServer(async(req,res)=>{
 try{const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/__yle_test'||p==='/index.html'||p==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return}
 const fp=path.join(rootDir,p);let bytes;try{bytes=await fs.readFile(fp)}catch{if(p.startsWith('/audio/young/')&&p.endsWith('.mp3')){res.writeHead(404);res.end();return}bytes=Buffer.from('')}
 const mime=p.endsWith('.mp3')?'audio/mpeg':p.endsWith('.json')?'application/json':p.endsWith('.js')?'text/javascript':p.endsWith('.html')?'text/html':'application/octet-stream';
 const rg=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
 if(rg&&bytes.length){const a=+rg[1],b=rg[2]?Math.min(+rg[2],bytes.length-1):bytes.length-1;if(a>=bytes.length){res.writeHead(416);res.end();return}res.writeHead(206,{'Content-Type':mime,'Content-Range':`bytes ${a}-${b}/${bytes.length}`,'Content-Length':b-a+1,'Accept-Ranges':'bytes'});res.end(bytes.subarray(a,b+1));return}
 res.writeHead(200,{'Content-Type':mime,'Content-Length':bytes.length,'Accept-Ranges':'bytes'});res.end(bytes);
 }catch(e){res.writeHead(500);res.end(String(e))}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,permissions:['microphone']});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
await page.addInitScript(()=>{if(!localStorage.getItem('qa-initialised')){localStorage.setItem('qa-initialised','yes');localStorage.setItem('bloom-adult-test','preserve-me');localStorage.setItem('bloom-young-learners-v1',JSON.stringify({vocab:{movers:['apple']},history:[],mistakes:{}}))}const Native=window.Audio;window.__played=[];window.Audio=function(...args){const a=new Native(...args),play=a.play.bind(a);a.play=function(){window.__played.push(a);return play()};return a};window.Audio.prototype=Native.prototype});
const R=page.locator('#youngRoot'),button=(action,filters='')=>R.locator('[data-action="'+action+'"]'+filters).first(),click=(a,f='')=>button(a,f).click(),state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom-young-learners-v1')||'{}'));
async function open(){await page.goto(origin+'/__yle_test#young',{waitUntil:'domcontentloaded'});await R.locator('.yl-audio-coverage').waitFor();await page.waitForFunction(()=>document.querySelector('.yl-audio-coverage')?.textContent.includes('100/100'))}
try{
 await open();
 await click('start','[data-paper="listen"][data-part="1"][data-mode="practice"]');await R.locator('[data-answer="listen-1-0"]').fill('wrongname');
 await page.reload();await R.locator('[data-action="extra-resume"]').waitFor();await click('extra-resume');assert.equal(await R.locator('[data-answer="listen-1-0"]').inputValue(),'wrongname');await click('finish');
 await R.locator('.yl-review-item').first().locator('details').last().locator('summary').click();await click('extra-question');await page.waitForFunction(()=>window.__played.at(-1)?.currentTime>30);
 const clip=cues.files['movers-01-2'].questions['0'];await page.evaluate(end=>{window.__played.at(-1).currentTime=end+.08},clip[1]);await page.waitForFunction(()=>window.__played.at(-1)?.paused);
 assert((await state()).history.length===1);assert(Object.keys((await state()).mistakes).length===5);
 await click('home');await click('tab','[data-value="lab"]');await click('extra-lab-mode','[data-value="letters"]');await R.locator('[data-extra="pair"]').selectOption('C S Z');await click('extra-lab-play');await page.waitForFunction(()=>/letters\/[csz]\.mp3/.test(window.__played.at(-1)?.src||''));
 const letter=await page.evaluate(()=>window.__played.at(-1).src.match(/([a-z])\.mp3$/)[1]);await R.locator('[data-extra="lab-answer"]').fill(letter);await click('extra-lab-check');assert.match(await R.locator('[role="status"]').innerText(),/Chính xác/);
 await click('extra-lab-mode','[data-value="names"]');await click('extra-lab-play');await page.waitForFunction(()=>/movers-\d+-2\.mp3/.test(window.__played.at(-1)?.src||''));await click('extra-stop');
 await click('extra-lab-mode','[data-value="numbers"]');await R.locator('[data-action="extra-lab-play"]').waitFor();
 await click('tab','[data-value="words"]');const prompt=await R.locator('.yl-study-card h2').innerText();const meaning=await page.evaluate(w=>window.BLOOM_YLE_SETS.movers.flatMap(s=>s.vocab).find(x=>x[0]===w)[2],prompt);
 await R.locator('[data-action="extra-word-pick"]').filter({hasText:meaning}).first().click();assert(Object.values((await state()).wordReview).some(x=>x.stage===1&&x.due>Date.now()));
 await click('tab','[data-value="home"]');await click('start','[data-paper="speak"][data-part="0"][data-mode="practice"]');await click('extra-record');await R.locator('[data-action="extra-record"]').filter({hasText:'Dừng ghi âm'}).waitFor();await page.waitForTimeout(800);await click('extra-record');await R.locator('audio[src^="blob:"]').waitFor();await click('finish');await R.locator('audio[src^="blob:"]').first().waitFor();
 await click('home');await click('level','[data-value="flyers"]');await click('start','[data-paper="read"][data-part="6"][data-mode="practice"]');await R.locator('textarea[data-answer]').first().fill('i went to libary');await click('extra-writing');assert.match(await R.locator('[role="status"]').innerText(),/libary.*library/s);await click('finish');await click('home');
 await click('tab','[data-value="progress"]');await click('tab','[data-value="parent"]');await click('extra-period','[data-index="30"]');assert.match(await R.innerText(),/Tiến bộ so với kỳ trước/);
 const exported=page.waitForEvent('download');await click('extra-export');const download=await exported,save=JSON.parse(await fs.readFile(await download.path(),'utf8'));assert.equal(save.format,'bloom-young-backup');assert(save.data.vocab.movers.includes('apple'));
 save.data.vocab.movers.push('banana');await R.locator('[data-extra="import"]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});await page.waitForFunction(()=>JSON.parse(localStorage.getItem('bloom-young-learners-v1')).vocab.movers.includes('banana'));
 assert.equal(await page.evaluate(()=>localStorage.getItem('bloom-adult-test')),'preserve-me');
 await click('tab','[data-value="home"]');await click('start','[data-paper="listen"][data-mode="mock"]');assert.equal(await R.locator('details.yl-transcript').count(),0);assert.match(await R.innerText(),/hai lượt nghe mỗi Part/);await click('home');
 await click('level','[data-value="movers"]');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await click('extra-offline');await page.waitForFunction(()=>document.querySelector('[data-offline-status]')?.textContent==='5/5'&&!document.querySelector('[data-action="extra-offline"]')?.disabled,{},{timeout:120000});
 await context.setOffline(true);const range=await page.evaluate(async()=>{const r=await fetch('/audio/young/movers-01-2.mp3',{headers:{Range:'bytes=100-199'}});return {status:r.status,length:(await r.arrayBuffer()).byteLength,header:r.headers.get('Content-Range')}});assert.equal(range.status,206);assert.equal(range.length,100);assert.match(range.header,/bytes 100-199\//);
 const letterOffline=await page.evaluate(async()=>{const r=await fetch('/audio/young/letters/z.mp3');return r.status});assert.equal(letterOffline,200);
 await context.setOffline(false);assert.deepEqual(errors,[]);console.log('PASS: 1000 exact audio cues; 26 letters; draft reload; correct question replay; spelling/number lab; vocabulary scheduling; microphone recording/review; writing tips; parent report; backup merge; preserved adult storage; mock guard; offline range + alphabet playback.');
}finally{await context.close();await browser.close();server.close()}
