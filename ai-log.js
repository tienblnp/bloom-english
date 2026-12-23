/* Bloom English: history of AI marking.
   Every score card is kept in localStorage 'bloom-ai-log' ({e:{id:entry}}), which syncs between devices like the rest.
   entry = {at, k:'write'|'speak', key (one per task), src:[vi,en], task, text, fb (tagged AI text), pct, lab, fx:[[wrong,right,type]]}
   Older entries keep only their scores and mistakes, so storage stays small.
   BLOOM_AILOG.add(entry)  saves, and sends the mistakes to the mistake notebook
   BLOOM_AILOG.after(key)  what changed since the last attempt at the same task (HTML)
   BLOOM_AILOG.types(days) how often each kind of mistake comes up */
(function(){
'use strict';
const B=window.BLOOM,C=window.BLOOM_CARD;if(!B||!C)return;
const {L,esc}=B,KEY='bloom-ai-log',FULL=40,MAX=400;
const read=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&o.e&&typeof o.e==='object'?o:{e:{}}}catch(e){return {e:{}}}};
const list=()=>Object.entries(read().e).map(([id,e])=>Object.assign({id},e)).sort((a,b)=>b.at-a.at);
function write(o){
  const ids=Object.keys(o.e).sort((a,b)=>o.e[b].at-o.e[a].at);
  ids.slice(MAX).forEach(id=>delete o.e[id]);
  let keep=FULL;
  for(;;){ids.slice(keep,MAX).forEach(id=>{const e=o.e[id];if(e){delete e.text;delete e.fb;delete e.task}});
    try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(err){if(!keep)return false;keep=Math.floor(keep/2)}}
}
const plain=s=>String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
const words=s=>(String(s).match(/\S+/g)||[]).length;

function add(e){
  const r=C.parse(e.fb);if(!r.overall)return null;
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),o=read();
  const fx=r.fix.filter(f=>f.a&&f.b&&plain(f.a)!==plain(f.b)).slice(0,8).map(f=>[f.a,f.b,f.type||'other']);
  o.e[id]={at:Date.now(),k:e.k,key:e.key,src:e.src,task:String(e.task||'').slice(0,400),text:String(e.text||'').slice(0,6000),fb:String(e.fb).slice(0,7000),pct:r.overall.pct,lab:r.overall.label,fx};
  write(o);
  /* Short, clear corrections come back in the mistake notebook. */
  if(window.BLOOM_MIST)r.fix.forEach(f=>{if(!f.a||!f.b||plain(f.a)===plain(f.b)||words(f.b)>9||words(f.a)>12)return;
    try{BLOOM_MIST.add({cat:'ai',src:['Chấm AI','AI marking'],t:'gap',ins:['Viết lại cho đúng','Write this correctly'],q:f.a,a:[f.b],e:[f.why||'',f.why||''],y:f.a})}catch(er){}});
  return id}
function del(id){const o=read();delete o.e[id];write(o)}

function after(key){
  const l=list().filter(e=>e.key===key),cur=l[0],prev=l[1];if(!cur)return '';
  if(!prev||!prev.fx)return `<div class="ailNext"><b>${L('Viết lại lần 2','Try a second draft')}</b><p>${L('Sửa ngay trong ô bài làm theo các lỗi ở trên rồi bấm chấm lại. Trang sẽ so sánh hai bản cho bạn.','Fix the mistakes above in your answer box, then have it marked again. The page will compare the two versions.')}</p></div>`;
  if(prev.text!=null&&plain(prev.text)===plain(cur.text||''))return `<div class="ailNext"><p>${L('Bài này giống hệt lần trước nên chưa có gì để so sánh. Điểm AI có thể lệch vài điểm giữa các lần chấm.','This is the same text as last time, so there is nothing to compare. AI scores can differ by a few points between runs.')}</p></div>`;
  const now=' '+plain(cur.text||'')+' ',still=[],fixed=[];prev.fx.forEach(f=>(now.includes(' '+plain(f[0])+' ')?still:fixed).push(f));
  const d=cur.pct!=null&&prev.pct!=null?cur.pct-prev.pct:null;
  const pc=prev.fb?C.parse(prev.fb).crit:[],cc=cur.fb?C.parse(cur.fb).crit:[];
  const rows=cc.map(c=>{const p=pc.find(x=>x.name===c.name);return p&&p.pct!=null&&c.pct!=null?[c.name,p.pct,c.pct]:null}).filter(Boolean);
  const sg=n=>(n>0?'+':'')+n,co=n=>n>0?'var(--ok)':n<0?'var(--bad)':'var(--soft)';
  return `<div class="ailNext"><b>${L('So với lần trước','Compared with last time')}</b>${d!=null?`<p>${prev.pct} → <b>${cur.pct}</b> <b style="color:${co(d)}">(${sg(d)})</b></p>`:''}
  ${rows.length?`<ul>${rows.map(r=>`<li>${esc(r[0])}: ${r[1]} → ${r[2]} <b style="color:${co(r[2]-r[1])}">(${sg(r[2]-r[1])})</b></li>`).join('')}</ul>`:''}
  ${fixed.length?`<p style="color:var(--ok)"><b>${L('Không còn trong bài','No longer in your text')}: ${fixed.length}/${prev.fx.length} ${L('lỗi cũ','earlier mistakes')}</b></p>`:''}
  ${still.length?`<p style="color:var(--bad)"><b>${L('Vẫn còn','Still there')}:</b></p><ul>${still.map(f=>`<li><del>${esc(f[0])}</del> → <b>${esc(f[1])}</b></li>`).join('')}</ul>`:''}
  <p class="muted">${L('Điểm AI là ước lượng, có thể lệch vài điểm giữa các lần chấm.','AI scores are estimates and can differ by a few points between runs.')}</p></div>`}

function types(days){const from=days?Date.now()-days*864e5:0,n={};list().forEach(e=>{if(e.at<from)return;(e.fx||[]).forEach(f=>{const t=f[2]||'other';(n[t]=n[t]||[]).push(f)})});
  return Object.entries(n).sort((a,b)=>b[1].length-a[1].length)}
const css=document.createElement('style');
css.textContent=`.ailNext{white-space:normal;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin-top:16px}.ailNext p{margin:6px 0 0}.ailNext ul{margin:4px 0 0;padding-left:20px}`;
document.head.appendChild(css);
window.BLOOM_AILOG={add,after,list,del,types};
})();
