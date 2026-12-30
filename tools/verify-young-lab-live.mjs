import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
const base='https://bloom-english-gamma.vercel.app';
const expected=JSON.parse(fs.readFileSync('audio/young/cues.json','utf8'));
const manifest=JSON.parse(fs.readFileSync('audio/young/index.json','utf8')).files;
const hash=x=>createHash('sha256').update(x).digest('hex');
assert.equal(Object.keys(expected.files).length,200);assert.equal(Object.keys(expected.letters).length,26);
for(const [id,c] of Object.entries(expected.files)){assert.equal(c.hash,manifest[id].scriptSha256);assert(Math.abs(c.duration-manifest[id].duration)<.03);assert.equal(Object.keys(c.questions).length,5)}
const source=fs.readFileSync('audio/young/cues.json');let ready=false;
for(let i=0;i<40;i++){try{const r=await fetch(base+'/audio/young/cues.json?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)});if(r.ok&&hash(Buffer.from(await r.arrayBuffer()))===hash(source)){ready=true;break}}catch{}await delay(10000)}
assert(ready,'Expected cue index not deployed');
await Promise.all(Object.values(expected.letters).map(async l=>{const r=await fetch(base+l.file,{signal:AbortSignal.timeout(30000)});assert(r.ok,l.file);assert.equal(hash(Buffer.from(await r.arrayBuffer())),hash(fs.readFileSync('.'+l.file)),l.file)}));
console.log('PASS: 1000 cue windows and 26 letter MP3s on production match the repository.');
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});
const context=await browser.newContext({viewport:{width:390,height:844}});
const page=await context.newPage(),root=page.locator('#youngRoot');page.on('dialog',d=>d.accept());
try{
 await page.goto(base+'/#young-movers',{waitUntil:'domcontentloaded',timeout:60000});
 await root.locator('[data-action="tab"][data-value="lab"]').waitFor({timeout:60000});
 await root.locator('[data-action="tab"][data-value="lab"]').click();await root.locator('[data-action="extra-lab-mode"][data-value="letters"]').click();
 await root.locator('[data-extra="pair"]').selectOption('C S Z');const audio=root.locator('[data-action="extra-lab-play"]');await audio.waitFor({timeout:60000});const received=page.waitForResponse(r=>/\/audio\/young\/letters\/[csz]\.mp3$/.test(new URL(r.url()).pathname)&&[200,206].includes(r.status()),{timeout:30000});await audio.click();await received;
 await root.locator('[data-action="tab"][data-value="words"]').click();await root.locator('[data-action="extra-word-pick"]').first().waitFor();
 await root.locator('[data-action="tab"][data-value="progress"]').click();await root.locator('[data-action="tab"][data-value="parent"]').click();await root.locator('[data-action="extra-export"]').waitFor();
 await root.locator('[data-action="tab"][data-value="home"]').click();
 await root.locator('[data-action="start"][data-paper="listen"][data-part="1"][data-mode="practice"]').click();await root.locator('[data-answer="listen-1-0"]').fill('QA');await page.reload();
 await root.locator('[data-action="extra-resume"]').waitFor({timeout:60000});await root.locator('[data-action="extra-resume"]').first().click();assert.equal(await root.locator('[data-answer="listen-1-0"]').inputValue(),'QA');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'mobile layout horizontal overflow');
 console.log('PASS: production mobile screen opens lab, plays letter audio, shows vocabulary and parent dashboard, and restores a draft after reload.');
}finally{await context.close();await browser.close()}
