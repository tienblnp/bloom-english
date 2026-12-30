/* Bloom English service worker: keeps the site usable offline.
   The page and its files are saved per VERSION and served from the phone, so opening the site is quick.
   A new version (VERSION changes on every push) is downloaded whole in the background; version.js then reloads the page.
   Practice tests come from the network first and are saved for offline use. AI feedback (/api/) always needs the network. */
const VERSION='bloom-v102';
const YL_MEDIA=VERSION+'-yle-media';
const CORE=['/','/index.html','/young-data.js','/young-bank.js','/young-art.js','/young-learners.js','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png','/icons/icon-maskable-512.png','/icons/apple-touch-icon.png','/vocab.js','/practice.js','/web-features.js','/ai-card.js','/tts.js','/version.js','/bank-gram.js','/bank-pv.js','/bank-syn.js','/bank-idi.js','/bank-col.js','/bank-ord.js','/bank-imp.js','/readings.js','/readings-c1-a.js','/readings-c1-b.js','/readings-c1-c.js','/grammar.js','/games2.js','/arcade3.js','/arcade2.js','/arcade.js','/exam-manifest.js','/exam-place.js','/exam-ielts.js','/exam-vstep.js','/exam-cae.js','/exam-cpe.js','/exam-vocab.js','/writing-drills.js','/mistakes.js','/ai-log.js','/ai-lab.js','/work-data.js','/teach-data.js','/work.js','/talk-data.js','/talk-media.js','/talk-adv.js','/talk-art.js','/talk.js','/talk-more.js','/pron-data.js','/pron.js','/models-write.js','/models-speak.js','/models.js','/proof-data.js','/proof.js','/task1.js','/task1-data.js','/goals.js','/exams.js','/toeic-script.js','/toeic-art.js','/toeic.js','/c1-read.js','/c1-listen.js','/c1-read2.js','/c1-listen2.js','/c1-tasks.js','/level-test.js','/c1-ws.js','/c1-game.js','/c1-colloc.js','/c1-voices.js','/c1-path.js','/c1-plus.js','/daily-plan.js','/cloud.js','/dict-common.js','/c2-vocab.js','/c2-read-a.js','/c2-read-b.js','/c2-listen-a.js','/c2-listen-b.js','/c2-dict.js','/c2.js','/wordtap.js','/progress.js','/review.js','/exam-index.js','/search.js','/mock-data.js','/voice.js','/coach.js','/mock.js','/lab-data.js','/lab.js','/enhance-data.js','/enhance.js','/real-data.js','/real.js','/map-data.js','/wordmap.js','/adapt.js','/readplus.js','/files.js','/cam.js','/tools.js','/daily.js','/audio/index.js','/audio/index-path.js','/audio/index-pron.js','/audio/index-talk.js','/audio/index-new.js','/audio/index-toeic.js','/audio/index-c2.js'];
const TESTS=[];
for(const ex of ['ielts','vstep','cae'])for(let i=2;i<=24;i++)TESTS.push('/tests/'+ex+'-'+String(i).padStart(2,'0')+'.js');
for(let i=1;i<=6;i++)TESTS.push('/tests/cpe-0'+i+'.js');
for(const t of ['ielts-25','ielts-26','ielts-27','ielts-28','ielts-29','ielts-30','ielts-31','ielts-32','ielts-33','ielts-34','ielts-35','ielts-36','ielts-37','ielts-38','ielts-39','ielts-40','ielts-41','ielts-42','ielts-43','ielts-44','ielts-45','ielts-46','ielts-47','ielts-48','ielts-49','ielts-50','vstep-25','vstep-26','vstep-27','vstep-28','vstep-29','vstep-30','vstep-31','vstep-32','vstep-33','vstep-34','vstep-35','vstep-36','vstep-37','vstep-38','vstep-39','vstep-40','vstep-41','vstep-42','vstep-43','vstep-44','vstep-45','vstep-46','vstep-47','vstep-48','vstep-49','vstep-50','cae-25','cae-26','cae-27','cae-28','cae-29','cae-30','cae-31','cae-32','cae-33','cae-34','cae-35','cae-36','cae-37','cae-38','cae-39','cae-40','cae-41','cae-42','cae-43','cae-44','cae-45','cae-46','cae-47','cae-48','cae-49','cae-50'])TESTS.push('/tests/'+t+'.js');
for(let i=1;i<=3;i++)TESTS.push('/tests/toeic-'+String(i).padStart(2,'0')+'.js');

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(VERSION);
    await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==VERSION&&k!==YL_MEDIA&&!k.startsWith('bloom-fonts'))await caches.delete(k);
    await self.clients.claim();
    /* Practice tests are saved in the background, so the app is ready at once. */
    cacheTests();
  })());
});
async function cacheTests(){
  const c=await caches.open(VERSION);
  for(const u of TESTS){try{if(await c.match(u))continue;const r=await fetch(u);if(r.ok)await c.put(u,r)}catch(err){}}
}

const timeout=(ms)=>new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms));
async function networkFirst(req,key){
  const c=await caches.open(VERSION);
  try{
    const r=await Promise.race([fetch(req),timeout(8000)]);
    if(r&&r.ok&&r.type==='basic')c.put(key||req,r.clone());
    return r;
  }catch(err){
    const hit=await c.match(key||req,{ignoreSearch:true});
    if(hit)return hit;
    if(req.mode==='navigate'){const home=await c.match('/index.html');if(home)return home}
    throw err;
  }
}
async function saved(req,key){
  const c=await caches.open(VERSION),hit=await c.match(key);
  return hit||networkFirst(req,key);
}
async function fontCache(req){
  const c=await caches.open('bloom-fonts-v1');
  const hit=await c.match(req);
  if(hit)return hit;
  const r=await fetch(req);
  if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());
  return r;
}

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    if(url.pathname.startsWith('/api/')||url.pathname==='/sw.js')return;
    /* Only explicitly downloaded Young Learners MP3s are cached. Serve byte ranges
       from complete cached files, never mistake a partial response for a full MP3. */
    if(/^\/audio\/young\/(?:(movers|flyers)-[0-9]{2}-[1-5]|letters\/[a-z])\.mp3$/.test(url.pathname)){
      e.respondWith(yleMedia(req,url.pathname));return;
    }
    if(['/audio/young/index.json','/audio/young/cues.json','/audio/young/examiner/index.json'].includes(url.pathname)){
      e.respondWith(networkFirst(req,url.pathname));return;
    }
    if(url.pathname.startsWith('/audio/')&&!url.pathname.startsWith('/audio/index'))return;
    /* version.js?t=… asks which version is online, so it must not come from the saved copy. */
    if(url.pathname==='/version.js'&&url.search)return;
    if(req.mode==='navigate'){e.respondWith(saved(req,'/index.html'));return}
    if(CORE.includes(url.pathname)){e.respondWith(saved(req,url.pathname));return}
    e.respondWith(networkFirst(req));
    return;
  }
  if(url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com'){e.respondWith(fontCache(req))}
});


async function yleMedia(req,path){
  const cache=await caches.open(YL_MEDIA),hit=await cache.match(path);
  if(!hit)return fetch(req);
  const range=req.headers.get('range');
  if(!range)return hit;
  const data=await hit.arrayBuffer(),length=data.byteLength,m=/^bytes=(\d*)-(\d*)$/i.exec(range);
  if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
  const start=m[1]?+m[1]:Math.max(0,length-(+m[2]));
  const end=m[1]?(m[2]?Math.min(+m[2],length-1):length-1):length-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=length)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+length,'Content-Length':String(end-start+1)}});
}
self.addEventListener('message',e=>{
  const {type,level,set}=e.data||{},port=e.ports?.[0];
  if(!port||!['yl-offline-status','yl-offline-save'].includes(type))return;
  if(!['movers','flyers'].includes(level)||!Number.isInteger(set)||set<1||set>20){port.postMessage({ok:false,error:'Invalid set'});return}
  e.waitUntil((async()=>{
    try{
      const c=await caches.open(YL_MEDIA),paths=Array.from({length:5},(_,i)=>'/audio/young/'+level+'-'+String(set).padStart(2,'0')+'-'+(i+1)+'.mp3');
      let count=0;
      if(type==='yl-offline-save'){
        const core=await caches.open(VERSION);
        for(const p of ['/audio/young/index.json','/audio/young/cues.json']){
          const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error('Missing metadata');const j=await r.clone().json();if(!j.files||Object.keys(j.files).length!==200)throw Error('Incomplete metadata');await core.put(p,r)
        }
      }
      if(type==='yl-offline-save'){
        for(const letter of 'abcdefghijklmnopqrstuvwxyz'){
          const path='/audio/young/letters/'+letter+'.mp3';
          if(!await c.match(path)){const r=await fetch(path,{cache:'no-cache'});if(r.status!==200||!/audio|octet-stream/i.test(r.headers.get('content-type')||''))throw Error('Incomplete letter audio');await c.put(path,r)}
        }
      }
      for(const p of paths){let r=await c.match(p);if(!r&&type==='yl-offline-save'){
          r=await fetch(p,{cache:'no-cache'});if(r.status!==200||!/audio|octet-stream/i.test(r.headers.get('content-type')||''))throw Error('Incomplete audio');await c.put(p,r.clone());
        }
        if(r)count++;if(type==='yl-offline-save')port.postMessage({progress:count})
      }
      port.postMessage({ok:true,count});
    }catch(err){port.postMessage({ok:false,error:String(err.message||err)})}
  })());
});

/* Daily study reminder (sent by /api/remind with no payload). */
const NOTE=[
  ['Đến giờ học tiếng Anh rồi 🌸','Mở Bloom English học vài phút để giữ chuỗi ngày học nhé.'],
  ['Khu vườn đang chờ bạn 🌷','Ôn vài từ hoặc làm một bài nghe ngắn hôm nay nhé.'],
  ['Mười phút cho tiếng Anh?','Một bài ngắn hôm nay giúp bạn tiến gần C1 hơn.']
];
self.addEventListener('push',e=>{
  let t=NOTE[new Date().getDate()%NOTE.length];
  try{const d=e.data&&e.data.json();if(d&&d.title)t=[d.title,d.body||'']}catch(err){}
  e.waitUntil(self.registration.showNotification(t[0],{body:t[1],icon:'/icons/icon-192.png',badge:'/icons/icon-192.png',tag:'bloom-daily',renotify:true,data:{url:'/#home'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'/';
  e.waitUntil((async()=>{
    const all=await clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of all){if(new URL(c.url).origin===location.origin){await c.focus();try{await c.navigate(url)}catch(err){}return}}
    await clients.openWindow(url);
  })());
});
