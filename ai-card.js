/* Bloom English: AI score card for Writing and Speaking.
   The AI answers in short tagged lines (OVERALL|..., CRIT|..., FIX|...), which stream well and are easy to keep as text.
   BLOOM_CARD.format(opts)  the part of the prompt that asks for those lines
   BLOOM_CARD.html(text)    the score card; text without tags (older feedback) is shown as it is
   BLOOM_CARD.pct(text)     overall score 0-100, or null
   BLOOM_CARD.plain(text)   readable text for downloads and printing */
(function(){
'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const en=()=>!!(window.BLOOM&&BLOOM.lang&&BLOOM.lang()==='en');
const L=(v,e)=>en()?e:v;
/* Kinds of mistake the AI may label, so repeated ones can be counted. */
const TYPES={agreement:['Hòa hợp chủ ngữ và động từ','Subject-verb agreement'],tense:['Thì của động từ','Verb tense'],verbform:['Dạng động từ','Verb form'],article:['Mạo từ a, an, the','Articles'],plural:['Số ít, số nhiều','Singular and plural'],preposition:['Giới từ','Prepositions'],wordform:['Dạng từ (danh, động, tính, trạng)','Word form'],wordchoice:['Chọn từ','Word choice'],collocation:['Kết hợp từ','Collocation'],wordorder:['Trật tự từ','Word order'],sentence:['Cấu trúc câu','Sentence structure'],linking:['Liên kết ý','Linking'],register:['Giọng văn','Register'],spelling:['Chính tả, dấu câu','Spelling and punctuation'],other:['Khác','Other']};
const TAG=/^[\s*#\-•\d.]*(OVERALL|POINT|CRIT|GOOD|FIX|UP|BETTER|NEXT)\**\s*\|\s*(.*)$/;
const num=s=>{const m=/\d+(?:[.,]\d+)?/.exec(s||'');return m?Math.max(0,Math.min(100,Math.round(parseFloat(m[0].replace(',','.'))))):null};

function parse(text){
  const r={overall:null,point:[],crit:[],good:[],fix:[],up:[],better:'',next:[],n:0};let last='';
  for(const line of String(text||'').split(/\r?\n/)){
    const m=TAG.exec(line);
    if(!m){if(last==='BETTER'&&line.trim())r.better+='\n'+line.trim();continue}
    const p=m[2].split('|').map(x=>x.trim().replace(/^\*\*|\*\*$/g,''));last=m[1];r.n++;
    if(last==='OVERALL')r.overall={label:p[0]||'',pct:num(p[1]),why:p.slice(2).join(' | ')};
    else if(last==='CRIT')r.crit.push({name:p[0]||'',score:p[1]||'',pct:num(p[2]),why:p.slice(3).join(' | ')});
    else if(last==='GOOD')r.good.push(p.join(' | '));
    else if(last==='POINT')r.point.push({t:p[0]||'',s:/^y/i.test(p[1]||'')?2:/^p/i.test(p[1]||'')?1:0});
    else if(last==='FIX'){const ty=p.length>3?p[p.length-1].toLowerCase().replace(/[^a-z]/g,''):'',ok=Object.hasOwn(TYPES,ty);r.fix.push({a:p[0]||'',b:p[1]||'',why:p.slice(2,ok?-1:undefined).join(' | '),type:ok?ty:''})}
    else if(last==='UP')r.up.push({a:p[0]||'',b:p[1]||'',why:p.slice(2).join(' | ')});
    else if(last==='BETTER')r.better=p.join(' | ');
    else r.next.push(p.join(' | '));
  }
  return r;
}

const col=p=>p==null?'var(--lav2)':p>=78?'var(--ok)':p>=60?'var(--lav2)':p>=40?'var(--rose)':'var(--bad)';
const bar=p=>p==null?'':`<div class="aicBar"><i style="width:${p}%;background:${col(p)}"></i></div>`;
function html(text){
  const r=parse(text);
  if(!r.n)return `<div class="aicRaw">${esc(text||'')}</div>`;
  let h='<div class="aic">';
  if(r.overall)h+=`<div class="aicTop"><b class="aicLv" style="color:${col(r.overall.pct)}">${esc(r.overall.label)}</b>${r.overall.pct!=null?`<span class="badge">${r.overall.pct}/100</span>`:''}<p>${esc(r.overall.why)}</p></div>`;
  if(r.crit.length)h+=`<h4>${L('Điểm từng tiêu chí','Score by criterion')}</h4>`+r.crit.map(c=>`<div class="aicCrit"><div><b>${esc(c.name)}</b><b>${esc(c.score)}</b></div>${bar(c.pct)}<p>${esc(c.why)}</p></div>`).join('');
  if(r.point.length)h+=`<h4>${L('Các ý chính của bài nghe','Main points of the recording')}</h4><ul class="aicPt">${r.point.map(x=>`<li>${x.s===2?'✅':x.s===1?'🟡':'❌'} ${esc(x.t)}</li>`).join('')}</ul>`;
  if(r.good.length)h+=`<h4>${L('Điểm mạnh','Strengths')}</h4><ul>${r.good.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  if(r.fix.length)h+=`<h4>${L('Lỗi cần sửa','Mistakes to fix')}</h4>`+r.fix.map(x=>`<div class="aicFix"><p><del>${esc(x.a)}</del></p>${x.b?`<p><ins>${esc(x.b)}</ins></p>`:''}${x.type&&x.type!=='other'?`<span class="badge">${esc(L(...TYPES[x.type]))}</span> `:''}${x.why?`<small>${esc(x.why)}</small>`:''}</div>`).join('');
  if(r.up.length)h+=`<h4>${L('Nâng từ vựng lên C1','C1 vocabulary upgrades')}</h4><ul>${r.up.map(x=>`<li>${esc(x.a)} → <b>${esc(x.b)}</b>${x.why?` <small>(${esc(x.why)})</small>`:''}</li>`).join('')}</ul>`;
  if(r.better)h+=`<h4>${L('Đoạn viết lại ở mức C1','Rewritten at C1 level')}</h4><div class="aicBetter">${esc(r.better)}</div><button type="button" class="soft aicSay" data-aicsay="${esc(r.better)}">🔊 ${L('Nghe đoạn này','Listen')}</button>`;
  if(r.next.length)h+=`<h4>${L('Việc cần làm tiếp','What to do next')}</h4><ul>${r.next.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  return h+'</div>';
}
function plain(text){
  const r=parse(text);if(!r.n)return String(text||'');const o=[];
  if(r.overall)o.push(r.overall.label+(r.overall.pct!=null?' ('+r.overall.pct+'/100)':'')+': '+r.overall.why);
  r.crit.forEach(c=>o.push('- '+c.name+': '+c.score+'. '+c.why));
  if(r.good.length)o.push('',L('Điểm mạnh','Strengths'),...r.good.map(x=>'- '+x));
  if(r.fix.length)o.push('',L('Lỗi cần sửa','Mistakes to fix'),...r.fix.map(x=>'- '+x.a+' → '+x.b+(x.why?' ('+x.why+')':'')));
  if(r.up.length)o.push('',L('Nâng từ vựng lên C1','C1 vocabulary upgrades'),...r.up.map(x=>'- '+x.a+' → '+x.b+(x.why?' ('+x.why+')':'')));
  if(r.better)o.push('',L('Đoạn viết lại ở mức C1','Rewritten at C1 level'),r.better);
  if(r.next.length)o.push('',L('Việc cần làm tiếp','What to do next'),...r.next.map(x=>'- '+x));
  return o.join('\n').trim();
}
/* o: {vi, speak, crit:[names], label, score} - label: what the overall result looks like, score: the scale of each criterion */
function format(o){
  const lang=o.vi?'Vietnamese':'English',scale='below B2 0-39, B2 40-59, B2+ 60-77, C1 78-92, C2 93-100';
  return `Judge only what is in the answer. Do not inflate the score, and never invent mistakes: quote the learner's exact words in every FIX line. If the answer is off-topic, far too short or copied from the task, say so and score it low.${o.speak?' This is a speech recognition transcript: ignore punctuation, capital letters and likely recognition errors, and do not judge pronunciation, because you cannot hear it.':''}
Reply only with the lines below, one item per line, fields separated by |, no markdown, no other text. Never use | inside a field. Write explanations in ${lang}; keep quotes, corrections and rewritten text in English.
OVERALL|${o.label||'<B1, B2, B2+, C1 or C2>'}|<0-100 on this scale: ${scale}>|<main reason, one sentence>
CRIT|<criterion>|${o.score||'<score>/10'}|<the same score as 0-100>|<short reason>   (one line for each of: ${o.crit.join(', ')})${o.points?`\nPOINT|<a main point of the recording, in ${lang}>|<yes, partly or no: is it in the learner's summary?>   (4 to 6 lines)`:''}
GOOD|<strength>   (2 lines)
FIX|<exact words from the answer>|<corrected version of exactly those words>|<why, short>|<one of: ${Object.keys(TYPES).join(', ')}>   (the 3 to 6 most important mistakes, fewer if there are fewer; keep each quote as short as possible)
UP|<word or phrase used>|<C1 alternative>|<${o.vi?'nghĩa tiếng Việt':'when to use it'}>   (3 to 5 lines)
BETTER|<the learner's weakest passage rewritten at C1 level, 2 to 4 sentences on one line, keeping their ideas>
NEXT|<one specific thing to practise>   (1 or 2 lines)`;
}
const css=document.createElement('style');
css.textContent=`.aic,.aicRaw{overflow-wrap:anywhere}.aic{white-space:normal}.aicRaw{white-space:pre-wrap}.aic p{margin:4px 0 0}.aic h4{margin:18px 0 6px;font-size:17px}.aic ul{margin:0;padding-left:20px}.aic li{margin:4px 0}.aic small{color:var(--soft);font-size:14.5px}
.aicTop{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}.aicTop p{flex-basis:100%}.aicLv{font-size:28px;line-height:1.2}
.aicCrit{margin-top:10px}.aicCrit>div:first-child{display:flex;justify-content:space-between;gap:12px}.aicCrit p{font-size:15.5px}.aicBar{height:8px;border-radius:8px;background:var(--card);overflow:hidden;margin-top:4px}.aicBar i{display:block;height:100%;border-radius:8px}
.aicFix,.aicBetter{background:var(--card);border-radius:12px;padding:10px 14px;margin-top:8px}.aicFix p{margin:0 0 2px}.aicFix del{color:var(--bad)}.aicFix ins{color:var(--ok);text-decoration:none;font-weight:700}.aicBetter{white-space:pre-line}.aicSay{margin-top:8px}.aicFix .badge{font-size:13px;padding:2px 10px}.aic .aicPt{list-style:none;padding-left:0}`;
document.head.appendChild(css);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-aicsay]');if(b&&window.BLOOM&&BLOOM.speak)BLOOM.speak([{t:b.dataset.aicsay,v:'airy'}])});
window.BLOOM_CARD={TYPES,format,html,plain,parse,pct:t=>{const o=parse(t).overall;return o?o.pct:null}};
})();
