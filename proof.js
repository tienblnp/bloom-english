/* Bloom English: "Tự sửa lỗi bài viết" (proofreading practice), on the Viết page, without AI.
   Texts with planted errors come from proof-data.js (window.PROOF_TEXTS): B2, B2+ and C1 essays, emails, letters,
   reports, Task 1 descriptions, reviews, proposals and stories. Each error is written in the text as
   [[wrong => fix | other fix :: type :: Vietnamese explanation]] (type with * = typical Vietnamese-learner error).
   The learner taps a wrong word (taps a neighbouring word to take in the whole phrase), types the correction and
   saves it, then marks the text: each error shows as fixed, found but fixed wrongly, or missed, with its explanation;
   changes made where nothing was wrong are shown too. "Vòng nhanh" gives 10 single sentences with one error each.
   Errors not fixed go to the mistake notebook (window.BLOOM_MIST, category 'write').
   Saved in S.pf: d {textId: {b best %, l last %, n attempts, at date}}, cur {textId: {m [[from,to,text,verdict]], g graded, h hints}},
   ty {type: {n, f found, ok fixed}}, qz {textId:errorNo: 1 when fixed in a quick round}, o {lv filter, inst instant check}. */
(function(){
'use strict';
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate,shake}=B;
/* markup parser and marker */
const PF_TYPES=['tense','sva','form','art','prep','wc','col','num','struct','punct','reg','coh','spell','cap'];
function pfTok(s,sp0,err,out){const re=/(\s*)(\S+)/g;let m,first=true;
  while((m=re.exec(s))){const sp=first?(m[1].length>0||sp0):m[1].length>0;first=false;const c=m[2];
    const mm=/^([(“",;:]*)(.*?)([)”".,;:!?…]*)$/.exec(c);let parts=[];if(mm[1])parts.push(...mm[1].split(''));if(mm[2])parts.push(mm[2]);if(mm[3])parts.push(...mm[3].split(''));
    if(!mm[2]&&!mm[1])parts=[c];
    const par=/\n\s*\n/.test(m[1]);parts.forEach((p,j)=>{const t={w:p,sp:j===0?sp:false,e:err};if(j===0&&par)t.p=1;out.push(t)})}
  return out}
function pfParse(src){const toks=[],errs=[];const re=/\[\[([\s\S]*?)\]\]/g;let last=0,m,pendSp=false;
  while((m=re.exec(src))){const plain=src.slice(last,m.index);pfTok(plain,false,-1,toks);
    const spBefore=/\s$/.test(plain)||(!plain&&false);const body=m[1].split('::');if(body.length!==3)throw new Error('bad marker: '+m[0]);
    const ar=body[0].split('=>');if(ar.length!==2)throw new Error('no => in: '+m[0]);
    const wrong=ar[0].trim(),fixes=ar[1].split('|').map(x=>x.trim()).map(x=>x==='~'?'':x);let ty=body[1].trim(),vn=false;if(ty.endsWith('*')){vn=true;ty=ty.slice(0,-1)}
    const e={s:toks.length,ty,vn,x:body[2].trim(),f:fixes,w:wrong};const before=toks.length;pfTok(wrong,spBefore,errs.length,toks);
    if(toks.length>before){toks[before].sp=spBefore||(before===0?false:toks[before].sp);if(/\n\s*\n\s*$/.test(plain)&&(plain.trim()||before))toks[before].p=1}
    e.e=toks.length;errs.push(e);last=re.lastIndex}
  pfTok(src.slice(last),false,-1,toks);if(toks.length)toks[0].sp=false;return {toks,errs}}
const pfStr=a=>a.map((t,i)=>(i&&t.sp?' ':'')+t.w).join('');
const pfNorm=(s,cs)=>{s=String(s).replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').replace(/\s+([,.;:!?)…])/g,'$1').replace(/([(])\s+/g,'$1').trim();return cs?s:s.toLowerCase()};
/* Expected text of tokens [a,b) with the errors in set E replaced by one choice of fixes each. Returns all combinations. */
function pfExpect(P,a,b,E){let outs=[''];let i=a;
  while(i<b){const t=P.toks[i];const ei=t.e;if(ei>=0&&E.includes(ei)&&P.errs[ei].s===i){const er=P.errs[ei];const sp=i>a&&t.sp?' ':'';outs=outs.flatMap(o=>er.f.map(f=>o+(f?sp+f:'')));i=er.e;continue}
    const sp=i>a&&t.sp?' ':'';outs=outs.map(o=>o+sp+t.w);i++}
  return outs}
/* Text of [a,b) with the user's range [ra,rb) replaced by txt. */
function pfUser(P,a,b,ra,rb,txt){let o='';for(let i=a;i<b;i++){const t=P.toks[i],sp=i>a&&t.sp?' ':'';if(i===ra){if(txt)o+=sp+txt;i=rb-1;continue}o+=sp+t.w}return o}
/* Grade marks [{a,b,t}] (b exclusive) against the errors. */
function pfGrade(P,marks){const n=P.errs.length,res=P.errs.map(()=>({found:false,fixed:false,m:-1})),mk=marks.map(()=>({hit:false,ok:false}));
  marks.forEach((m,mi)=>{const ov=[],adj=[];P.errs.forEach((e,ei)=>{if(m.a<e.e&&e.s<m.b)ov.push(ei);else if(m.b===e.s||m.a===e.e)adj.push(ei)});
    const tryS=E=>{if(!E.length)return false;let a=m.a,b=m.b;E.forEach(ei=>{a=Math.min(a,P.errs[ei].s);b=Math.max(b,P.errs[ei].e)});const cs=E.some(ei=>P.errs[ei].ty==='cap'||P.errs[ei].ty==='punct');
      const u=pfNorm(pfUser(P,a,b,m.a,m.b,m.t),cs);return pfExpect(P,a,b,E).some(x=>pfNorm(x,cs)===u)};
    let ok=false,E=ov.slice();if(tryS(E))ok=true;else{for(const x of adj){if(tryS(ov.concat([x]))){E=ov.concat([x]);ok=true;break}}}
    if(ok){E.forEach(ei=>{res[ei].found=true;res[ei].fixed=true;res[ei].m=mi});mk[mi].hit=true;mk[mi].ok=true}
    else if(ov.length){ov.forEach(ei=>{if(!res[ei].fixed){res[ei].found=true;res[ei].m=mi}});mk[mi].hit=true}
    else{const orig=pfStr(P.toks.slice(m.a,m.b));if(pfNorm(orig,true)===pfNorm(m.t,true))mk[mi].same=true}});
  return {res,mk,found:res.filter(r=>r.found).length,fixed:res.filter(r=>r.fixed).length,n,fp:mk.filter(x=>!x.hit&&!x.same).length}}
const DATA=(window.PROOF_TEXTS||[]).slice();if(!DATA.length)return;
const host=document.getElementById('v-write');if(!host)return;
let root=document.getElementById('pfRoot');
if(!root){root=document.createElement('div');root.className='card';root.id='pfRoot';root.style.marginTop='22px';const md=document.getElementById('mdWrite');if(md&&md.parentNode===host)md.after(root);else host.appendChild(root)}

const TY={tense:['Thì động từ','Verb tense'],sva:['Hòa hợp chủ ngữ, động từ','Subject-verb agreement'],form:['Dạng từ','Word form'],art:['Mạo từ','Articles'],prep:['Giới từ','Prepositions'],
  wc:['Dùng từ','Word choice'],col:['Kết hợp từ','Collocation'],num:['Số ít, số nhiều','Singular and plural'],struct:['Cấu trúc câu','Sentence structure'],punct:['Dấu câu','Punctuation'],
  reg:['Văn phong','Register'],coh:['Liên kết, từ nối','Cohesion and linkers'],spell:['Chính tả','Spelling'],cap:['Viết hoa','Capital letters']};
const GEN={essay:['Bài luận','Essay'],email:['Email','Email'],letter:['Thư','Letter'],report:['Báo cáo','Report'],task1:['Mô tả biểu đồ (Task 1)','Task 1 report'],article:['Bài báo','Article'],review:['Bài đánh giá','Review'],proposal:['Đề xuất','Proposal'],story:['Truyện ngắn','Story']};
const LVS=['B2','B2+','C1'];
const T2=a=>Array.isArray(a)?L(a[0],a[1]||a[0]):String(a||'');
const ty=k=>T2(TY[k]||[k,k]),gen=k=>T2(GEN[k]||[k,k]);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const obj=(o,k)=>{if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k]))o[k]={};return o[k]};
function ST(){const s=B.getS();if(!s.pf||typeof s.pf!=='object'||Array.isArray(s.pf))s.pf={};const o=s.pf;['d','cur','ty','qz','o'].forEach(k=>obj(o,k));return o}
function cs(id){const c=obj(ST().cur,id);if(!Array.isArray(c.m))c.m=[];return c}
const save=()=>{try{B.save()}catch(e){}};
const byId=id=>DATA.find(x=>x.id===id);
const PC={};const parsed=id=>PC[id]||(PC[id]=pfParse(byId(id).src));
const fine=()=>{try{return matchMedia('(pointer:fine)').matches}catch(e){return false}};
const orig=(P,a,b)=>pfStr(P.toks.slice(a,b));
const words=x=>pfStr(parsed(x.id).toks).split(/\s+/).length;

/* sentence [a,b) around token range: ends at . ! ? that is not part of an error, or at a paragraph start */
function sentOf(P,s,e){const end=i=>{const t=P.toks[i];return t&&t.e<0&&/^[.!?]$/.test(t.w)};let a=s;while(a>0&&!end(a-1)&&!P.toks[a].p)a--;let b=e;while(b<P.toks.length&&!end(b-1)&&!(P.toks[b]&&P.toks[b].p&&b>e))b++;
  while(b<P.toks.length&&P.toks[b].e<0&&/^[”")]$/.test(P.toks[b].w))b++;return [a,b]}
/* one sentence with only error ei left in it (other errors replaced by their first fix) */
function sentP(P,ei){const er0=P.errs[ei],[sa,sb]=sentOf(P,er0.s,er0.e),toks=[],errs=[];let i=sa;
  while(i<sb){const t=P.toks[i];
    if(t.e>=0&&P.errs[t.e].s===i&&t.e!==ei){const er=P.errs[t.e];if(er.f[0]){const tmp=[];pfTok(er.f[0],t.sp,-1,tmp);tmp[0].sp=t.sp;toks.push(...tmp)}i=er.e;continue}
    if(t.e===ei&&er0.s===i){const s=toks.length;for(let k=er0.s;k<er0.e;k++)toks.push(Object.assign({},P.toks[k],{e:0,p:0}));errs.push(Object.assign({},er0,{s,e:toks.length}));i=er0.e;continue}
    toks.push(Object.assign({},t,{e:-1,p:0}));i++}
  if(toks.length)toks[0].sp=false;return {toks,errs}}
function cleanStr(P){let s='',i=0;while(i<P.toks.length){const t=P.toks[i],sp=i&&t.sp?' ':'';if(t.e>=0&&P.errs[t.e].s===i){const f=P.errs[t.e].f[0];if(f)s+=sp+f;i=P.errs[t.e].e;continue}s+=sp+t.w;i++}return pfNorm(s,true)}

/* ---------- mistake notebook ---------- */
function toMist(x,P,ei,y){const M=window.BLOOM_MIST;if(!M)return;try{const sp=sentP(P,ei),er=sp.errs[0];let q='';sp.toks.forEach((t,i)=>{const s=i&&t.sp?' ':'';if(i===er.s)q+=s+'«';else q+=s;q+=t.w;if(i===er.e-1)q+='»'});q=pfNorm(q,true).replace(/« /g,'«').replace(/ »/g,'»');
  const src=['Sửa lỗi bài viết · '+x.t[0],'Proofreading · '+x.t[1]],e=[ty(er.ty)+': '+er.x,TY[er.ty]?TY[er.ty][1]+': '+er.x:er.x];
  const nr=s=>String(s).toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
  if(!er.f[0]||nr(er.f[0])===nr(er.w)){const o=[er.f[0]||L('(bỏ «'+er.w+'»)','(delete «'+er.w+'»)'),er.w],sw=Math.random()<.5;M.add({cat:'write',src,t:'mc',ins:['Chọn cách viết đúng cho phần trong «»','Choose the correct version of the part in «»'],q,o:sw?[o[1],o[0]]:o,a:sw?1:0,e,y:y==null?undefined:y})}
  else M.add({cat:'write',src,t:'gap',ins:['Sửa phần trong «» cho đúng','Correct the part in «»'],q,a:er.f.filter(Boolean),e,y:y==null?undefined:y})}catch(e){}}

/* ---------- state ---------- */
const U={view:'list',id:null,sel:null,val:'',msg:'',hint:null,clean:false,conf:0,q:null,flt:null};
const O=()=>ST().o;
function listFiltered(){const lv=O().lv||'all';return DATA.filter(x=>lv==='all'||x.lv===lv)}
function nextId(){const L2=listFiltered(),d=ST().d;const cur=L2.findIndex(x=>x.id===U.id);for(let k=1;k<=L2.length;k++){const x=L2[(cur+k)%L2.length];if(!d[x.id])return x.id}return L2[(cur+1)%L2.length].id}

/* ---------- text with tappable words ---------- */
function editorHTML(P,mi){const s=U.sel,o=orig(P,s.a,s.b),quick=U.view==='quick';
  return `<span class="pfEd" role="group" aria-label="${L('Sửa cụm đã chọn','Correct the selection')}"><span class="pfEdH">${L('Sửa','Change')} “<b>${esc(o)}</b>” ${L('thành','to')}:</span>
<input id="pfIn" value="${esc(U.val)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${L('Cách sửa','Correction')}">
<span class="pfEdB"><button data-pf="save">✓ ${quick?L('Kiểm tra','Check'):L('Lưu','Save')}</button><button class="soft" data-pf="del">✂ ${L('Xóa cụm này','Delete it')}</button>${mi!=null?`<button class="ghost" data-pf="unmark">${L('Bỏ đánh dấu','Unmark')}</button>`:''}<button class="ghost" data-pf="cancel">${L('Hủy','Cancel')}</button></span>
<span class="pfEdT muted">${mi!=null?L('Sửa lại cách viết rồi bấm Lưu.','Edit your correction and save.'):L('Muốn chọn cả cụm? Chạm thêm từ ở đầu hoặc cuối cụm.','Need the whole phrase? Tap the word at its other end.')}</span></span>`}
function heads(P){if(P._h)return P._h;const st=[0];P.toks.forEach((t,i)=>{if(t.p&&i)st.push(i)});const H={};st.forEach((a,k)=>{if(k===st.length-1)return;const b=st[k+1],seg=P.toks.slice(a,b);if(seg.length<=5&&!seg.some(t=>t.e>=0)&&!/[.!?,:;]/.test(seg[seg.length-1].w)&&/^[A-Z]/.test(seg[0].w))H[a]=1});return P._h=H}
function textHTML(P,marks,g,opt){opt=opt||{};const HD=heads(P);let h=HD[0]?'<p class="pfH">':'<p>',i=0;const n=P.toks.length,at={};marks.forEach((m,mi)=>{at[m[0]]=mi});const sel=U.sel,hint=U.hint;
  while(i<n){const t=P.toks[i];if(t.p&&i)h+=HD[i]?'</p><p class="pfH">':'</p><p>';const sp=i&&t.sp?' ':'';
    if(opt.clean){if(t.e>=0&&P.errs[t.e].s===i){const er=P.errs[t.e];h+=er.f[0]?sp+`<mark class="pfFix" title="${esc(er.w)}">${esc(er.f[0])}</mark>`:'';i=er.e;continue}h+=sp+esc(t.w);i++;continue}
    if(at[i]!=null){const mi=at[i],m=marks[mi];let cls='';
      if(g){const r=g.mk[mi];cls=r.ok?'ok':r.hit?'half':r.same?'same':'fp'}else if(m[3])cls=m[3];
      let sup='';if(g){const nums=[];g.res.forEach((r,ei)=>{if(r.m===mi)nums.push(ei+1)});sup=nums.length?`<sup class="pfN">${nums.join(',')}</sup>`:''}
      h+=sp+`<span class="pfMk ${cls}${sel&&sel.mi===mi?' pfSel':''}" data-mk="${mi}"><s>${esc(orig(P,m[0],m[1]))}</s> <ins>${m[2]?esc(m[2]):'✂'}</ins>${sup}</span>`;
      if(sel&&sel.mi===mi)h+=editorHTML(P,mi);i=m[1];continue}
    let cls='pfW';if(sel&&sel.mi==null&&i>=sel.a&&i<sel.b)cls+=' pfSel';if(hint&&i>=hint[0]&&i<hint[1])cls+=' pfHint';
    if(g&&t.e>=0&&!g.res[t.e].found)cls+=' pfMiss';
    h+=sp+`<span class="${cls}" data-t="${i}">${esc(t.w)}</span>`;
    if(g&&t.e>=0&&P.errs[t.e].e===i+1&&!g.res[t.e].found)h+=`<sup class="pfN pfNm">${t.e+1}</sup>`;
    if(sel&&sel.mi==null&&i===sel.b-1)h+=editorHTML(P);i++}
  return `<div class="pfT${opt.clean?' pfClean':''}" lang="en">${h}</p></div>`}
const score=g=>Math.max(0,Math.round((g.fixed*2+(g.found-g.fixed)-g.fp)/(2*g.n)*100));

/* ---------- views ---------- */
function tabs(){const v=U.view==='text'?'list':U.view;return `<div class="tabs pfTabs">${[['list',L('Đoạn văn','Texts')],['quick',L('Vòng nhanh 10 câu','Quick round: 10 sentences')],['stats',L('Lỗi của bạn','Your error profile')]].map(t=>`<button data-pf="view" data-v="${t[0]}" aria-pressed="${v===t[0]}">${t[1]}</button>`).join('')}</div>`}
function lvPick(){const lv=O().lv||'all';return `<div class="chips pfLv">${[['all',L('Tất cả','All')]].concat(LVS.map(x=>[x,x])).map(x=>`<button data-pf="lv" data-v="${x[0]}" class="${lv===x[0]?'on':''}" aria-pressed="${lv===x[0]}">${x[1]}</button>`).join('')}</div>`}
const TIPS=()=>`<details class="pfTips"><summary>${L('Mẹo tự soát bài trong 3 lượt đọc','Proofread in three passes')}</summary><ol>
<li>${L('<b>Động từ:</b> mỗi câu có động từ chính chưa, chia đúng thì và đúng chủ ngữ chưa (people <i>are</i>, he <i>has</i>).','<b>Verbs:</b> does every sentence have a main verb, in the right tense, agreeing with its subject?')}</li>
<li>${L('<b>Danh từ:</b> số nhiều có -s chưa, danh từ đếm được số ít có a/an/the chưa, information, advice, equipment không thêm -s.','<b>Nouns:</b> plural -s, a/an/the before singular countable nouns, no -s on information, advice, equipment.')}</li>
<li>${L('<b>Câu và liên kết:</b> không dùng although…but, because…so; hai mệnh đề không nối bằng dấu phẩy; từ nối đúng ý; văn phong trang trọng không viết tắt.','<b>Sentences and links:</b> no although…but or because…so, no comma between two full clauses, linkers with the right logic, no contractions in formal writing.')}</li></ol></details>`;
function listHTML(){const o=ST(),L2=listFiltered(),done=L2.filter(x=>o.d[x.id]).length;
  let h=`<p class="muted">${L('Đọc đoạn văn có cài sẵn lỗi, chạm vào chỗ sai, gõ cách sửa. Chấm xong sẽ thấy từng lỗi kèm giải thích ngắn. Không cần AI, làm được cả khi không có mạng.','Read a text with planted errors, tap each wrong spot and type the correction. After marking you see every error with a short explanation. No AI needed; works offline.')}</p>
  ${lvPick()}<div class="row pfTop"><button data-pf="open" data-id="${nextId()}">▶ ${L('Làm bài chưa làm tiếp theo','Next unfinished text')}</button><span class="badge">${L('Đã làm','Done')} ${done}/${L2.length}</span></div>${TIPS()}<div class="pfGrid">`;
  L2.forEach(x=>{const d=o.d[x.id],n=parsed(x.id).errs.length,c=o.cur[x.id],wip=c&&c.m&&c.m.length&&!c.g;
    h+=`<button class="pfCard${d?' done':''}" data-pf="open" data-id="${x.id}"><span class="pfCt"><b>${DATA.indexOf(x)+1}.</b> ${esc(T2(x.t))}</span><span class="muted pfCm">${x.lv} · ${esc(gen(x.g))} · ${n} ${L('lỗi','errors')}</span>${d?`<span class="pfCs">✓ ${L('cao nhất','best')} ${d.b}%</span>`:wip?`<span class="pfCs half">${L('Đang làm dở','In progress')}</span>`:''}</button>`});
  return h+'</div>'}
function resultHTML(x,P,g,c){const n=g.n,miss=n-g.found,half=g.found-g.fixed;
  let h=`<div class="pfRes" id="pfRes"><h4>${L('Kết quả','Result')}: ${score(g)}% · ${L('sửa đúng','fixed')} ${g.fixed}/${n}${half?` · ${L('tìm ra nhưng sửa chưa đúng','found, fix not right')} ${half}`:''}${miss?` · ${L('bỏ sót','missed')} ${miss}`:''}${g.fp?` · ${L('sửa nhầm chỗ đúng','changed correct text')} ${g.fp}`:''}</h4>
  <p class="muted pfKey"><span class="pfMk ok">${L('xanh','green')}</span> ${L('sửa đúng','fixed')} · <span class="pfMk half">${L('cam','orange')}</span> ${L('tìm đúng chỗ, sửa chưa đúng','right place, wrong fix')} · <span class="pfMiss">${L('gạch đỏ','red')}</span> ${L('bỏ sót','missed')} · <span class="pfMk fp">${L('xám','grey')}</span> ${L('chỗ này vốn đúng','was correct')}</p><ol class="pfList">`;
  P.errs.forEach((er,ei)=>{const r=g.res[ei],st=r.fixed?'ok':r.found?'half':'miss',m=r.m>=0?c.m[r.m]:null;
    h+=`<li class="${st}"><span class="pfTag">${r.fixed?'✓':r.found?'△':'✗'} ${esc(ty(er.ty))}${er.vn?` · <span class="pfVn">${L('lỗi hay gặp của người Việt','common for Vietnamese learners')}</span>`:''}</span><br><s>${esc(er.w)}</s> → <b>${er.f[0]?esc(er.f[0]):L('(bỏ đi)','(delete)')}</b>${er.f.length>1?` <span class="muted">(${L('hoặc','or')} ${er.f.slice(1).map(f=>f?esc(f):L('bỏ đi','delete')).join(' / ')})</span>`:''}
    ${m&&!r.fixed?`<br><span class="muted">${L('Bạn sửa','You wrote')}: “${esc(m[2]||L('(xóa)','(deleted)'))}”</span>`:''}<br>${esc(er.x)}</li>`});
  h+='</ol>';const fps=c.m.map((m,mi)=>[m,g.mk[mi]]).filter(z=>!z[1].hit&&!z[1].same);
  if(fps.length)h+=`<p><b>${L('Những chỗ này vốn đúng','These parts were already correct')}:</b></p><ul class="pfList">${fps.map(z=>`<li class="fp">“${esc(orig(P,z[0][0],z[0][1]))}” → “${esc(z[0][2]||L('(xóa)','(deleted)'))}”</li>`).join('')}</ul>`;
  return h+`<div class="row"><button class="soft" data-pf="clean">${U.clean?L('Ẩn bản đã sửa','Hide corrected text'):L('Xem bản đã sửa hoàn chỉnh','Show the corrected text')}</button><button class="ghost" data-pf="redo">↺ ${L('Làm lại bài này','Try this text again')}</button><button data-pf="open" data-id="${nextId()}">${L('Bài tiếp','Next text')} →</button></div>${U.clean?textHTML(P,[],null,{clean:true}):''}</div>`}
function textViewHTML(){const x=byId(U.id),P=parsed(x.id),c=cs(x.id),g=c.g?pfGrade(P,c.m.map(m=>({a:m[0],b:m[1],t:m[2]}))):null,o=ST(),d=o.d[x.id];
  let h=`<div class="row pfHead"><button class="ghost" data-pf="view" data-v="list">← ${L('Danh sách','All texts')}</button><span class="badge">${x.lv}</span><span class="badge">${esc(gen(x.g))}</span>${d?`<span class="muted">${L('Cao nhất','Best')} ${d.b}%</span>`:''}</div>
  <h3>${DATA.indexOf(x)+1}. ${esc(T2(x.t))}</h3>${x.task?`<p class="muted pfTask" lang="en"><i>${esc(x.task)}</i></p>`:''}`;
  if(!g)h+=`<p class="pfInfo"><b>${L('Đoạn văn có','This text has')} ${P.errs.length} ${L('lỗi','errors')}.</b> ${L('Chạm vào từ sai, gõ cách sửa rồi bấm Lưu. Lỗi thiếu từ: chạm từ ngay cạnh chỗ thiếu và gõ thêm. Lỗi thừa từ: bấm Xóa cụm này.','Tap a wrong word, type the correction and save. Missing word: tap the word next to the gap and add it. Extra word: press Delete it.')}</p>
  <div class="row pfBar2"><span class="badge" id="pfCount">${L('Đã sửa','Changed')} ${c.m.length}/${P.errs.length}</span><label class="pfInst"><input type="checkbox" data-pf="inst" ${O().inst?'checked':''}> ${L('Báo đúng sai ngay khi lưu','Check each fix as I save it')}</label></div>`;
  h+=textHTML(P,c.m,g);
  if(U.msg&&!g)h+=`<p class="pfMsg">${U.msg}</p>`;
  if(!g)h+=`<div class="row"><button data-pf="grade">${L('Chấm bài','Mark it')}</button><button class="soft" data-pf="hint">💡 ${L('Gợi ý một câu có lỗi','Hint: show a sentence with an error')}</button>${c.m.length?`<button class="ghost" data-pf="redo">↺ ${L('Xóa hết, làm lại','Clear all')}</button>`:''}</div>`;
  else h+=resultHTML(x,P,g,c);
  return h}

/* quick round: 10 sentences, one error each */
function qStart(){const lv=O().lv||'all',qz=ST().qz,pool=[],seen=[];DATA.forEach(x=>{if(lv!=='all'&&x.lv!==lv)return;parsed(x.id).errs.forEach((e,ei)=>{(qz[x.id+':'+ei]?seen:pool).push([x.id,ei])})});
  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const items=sh(pool).slice(0,10);if(items.length<10)items.push(...sh(seen).slice(0,10-items.length));U.q={items,i:0,ok:0,m:[],r:null,done:false};U.sel=null;U.msg=''}
function quickHTML(){if(!U.q)qStart();const q=U.q;let h=lvPick();
  if(q.done){const p=Math.round(q.ok/q.items.length*100);return h+`<div class="pfRes"><h4>${L('Xong vòng nhanh','Quick round done')}: ${q.ok}/${q.items.length}</h4><p>${p>=80?L('Rất tốt! Mắt soát lỗi của bạn đã khá tinh.','Great, your proofreading eye is sharp.'):p>=50?L('Khá ổn. Câu sai đã vào Sổ lỗi sai để ôn lại.','Not bad. The ones you missed are in the mistake notebook.'):L('Cứ luyện thêm nhé. Câu sai đã vào Sổ lỗi sai để ôn lại.','Keep going. The ones you missed are in the mistake notebook.')}</p><div class="row"><button data-pf="qnew">${L('Vòng mới','New round')} →</button></div></div>`}
  const it=q.items[q.i],x=byId(it[0]),P0=parsed(x.id),P=sentP(P0,it[1]),er=P.errs[0];
  h+=`<p class="muted">${L('Câu','Sentence')} ${q.i+1}/${q.items.length} · ${L('đúng','right')} ${q.ok} · ${x.lv} · ${esc(T2(x.t))}</p><p class="pfInfo">${L('Câu này có đúng một lỗi. Chạm vào chỗ sai, gõ cách sửa rồi bấm Kiểm tra.','This sentence has exactly one error. Tap it, type the correction and check.')}</p>`;
  const g=q.r?pfGrade(P,q.m.map(m=>({a:m[0],b:m[1],t:m[2]}))):null;h+=textHTML(P,q.m,g);
  if(g){const r=g.res[0];h+=`<div class="pfRes"><ul class="pfList"><li class="${r.fixed?'ok':r.found?'half':'miss'}"><span class="pfTag">${r.fixed?'✓ '+L('Đúng rồi','Correct'):r.found?'△ '+L('Đúng chỗ, sửa chưa đúng','Right place, wrong fix'):'✗ '+L('Lỗi nằm ở chỗ khác','The error was elsewhere')} · ${esc(ty(er.ty))}</span><br><s>${esc(er.w)}</s> → <b>${er.f[0]?esc(er.f[0]):L('(bỏ đi)','(delete)')}</b>${er.f.length>1?` <span class="muted">(${L('hoặc','or')} ${er.f.slice(1).map(f=>f?esc(f):L('bỏ đi','delete')).join(' / ')})</span>`:''}<br>${esc(er.x)}</li></ul><div class="row"><button data-pf="qnext">${q.i<q.items.length-1?L('Câu tiếp','Next sentence'):L('Xem kết quả','See result')} →</button></div></div>`}
  else h+=`<div class="row"><button class="ghost" data-pf="qskip">${L('Chịu, xem đáp án','Show me the answer')}</button></div>`;
  return h}
function statsHTML(){const o=ST(),t=o.ty,ks=Object.keys(TY).filter(k=>t[k]&&t[k].n);const done=Object.keys(o.d).filter(byId);
  let h=`<p class="muted">${L('Thống kê từ các bài bạn đã chấm: loại lỗi nào bạn hay bỏ sót nhất thì nên soát kỹ nhất khi tự viết.','From the texts you have marked: the error types you miss most are the ones to check hardest in your own writing.')}</p>`;
  if(!ks.length)return h+`<p>${L('Chưa có số liệu. Làm và chấm một bài trước nhé.','No data yet. Mark one text first.')}</p>`;
  const avg=done.length?Math.round(done.reduce((s,id)=>s+o.d[id].l,0)/done.length):0;
  h+=`<div class="row"><span class="badge">${L('Bài đã làm','Texts done')}: ${done.length}/${DATA.length}</span><span class="badge">${L('Điểm trung bình lần gần nhất','Average latest score')}: ${avg}%</span></div><table class="pfStat"><thead><tr><th>${L('Loại lỗi','Error type')}</th><th>${L('Sửa đúng','Fixed')}</th><th>${L('Tìm ra','Found')}</th></tr></thead><tbody>`;
  ks.sort((a,b)=>t[a].ok/t[a].n-t[b].ok/t[b].n).forEach(k=>{const r=t[k],p=Math.round(r.ok/r.n*100),f=Math.round(r.f/r.n*100);h+=`<tr><td>${esc(ty(k))}</td><td><div class="pfBarO"><i style="width:${p}%"></i></div><span class="muted">${r.ok}/${r.n} (${p}%)</span></td><td class="muted">${f}%</td></tr>`});
  const weak=ks.slice(0,2).map(ty);return h+`</tbody></table><p>${L('Nên soát kỹ nhất','Check hardest')}: <b>${weak.map(esc).join(', ')}</b>.</p>`}

function draw(focus){let h=`<h3>✍️ ${L('Tự sửa lỗi bài viết','Proofreading practice')}</h3>`;
  if(U.view==='text'&&!byId(U.id))U.view='list';
  if(U.view!=='text')h+=tabs();
  h+=U.view==='text'?textViewHTML():U.view==='quick'?quickHTML():U.view==='stats'?statsHTML():listHTML();
  root.innerHTML=h;const inp=root.querySelector('#pfIn');
  if(inp){inp.addEventListener('input',()=>{U.val=inp.value});inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();act('save')}else if(e.key==='Escape'){e.preventDefault();act('cancel')}});
    if(focus){if(fine()){inp.focus();const v=inp.value;try{inp.setSelectionRange(0,v.length)}catch(e){}}else{const ed=root.querySelector('.pfEd');if(ed&&ed.getBoundingClientRect().bottom>innerHeight-10)ed.scrollIntoView({block:'nearest',behavior:'smooth'})}}}}

/* ---------- actions ---------- */
function curP(){return U.view==='quick'?(()=>{const it=U.q.items[U.q.i];return sentP(parsed(it[0]),it[1])})():parsed(U.id)}
function curMarks(){return U.view==='quick'?U.q.m:cs(U.id).m}
function tapTok(i){const P=curP(),marks=curMarks();if(U.view==='quick'?U.q.r:cs(U.id).g)return;U.msg='';U.hint=null;const s=U.sel;
  if(s&&s.mi==null){if(s.a===i&&s.b===i+1){U.sel=null;return draw()}
    const near=i>=s.a-6&&i<s.b+6,inside=i>=s.a&&i<s.b;
    if(near&&!inside){const a=Math.min(s.a,i),b=Math.max(s.b,i+1);
      if(marks.some(m=>m[0]<b&&a<m[1]))return toast(L('Cụm này chạm vào chỗ bạn đã sửa. Chạm vào chỗ đã sửa để đổi lại.','That touches a part you already changed. Tap it to edit.'));
      const typed=U.val.trim()!==orig(P,s.a,s.b).trim();U.sel={a,b};if(!typed)U.val=orig(P,a,b);return draw(true)}}
  U.sel={a:i,b:i+1};U.val=orig(P,i,i+1);draw(true)}
function verdict(P,a,b,t){const g=pfGrade(P,[{a,b,t}]);return g.fixed?'ok':g.mk[0].hit?'half':'no'}
function commit(txt){const P=curP(),marks=curMarks(),s=U.sel;if(!s)return;const o=orig(P,s.a,s.b);
  if(pfNorm(txt,true)===pfNorm(o,true))return toast(L('Bạn chưa đổi gì. Gõ cách sửa vào ô, hoặc bấm Xóa cụm này.','Nothing changed yet. Type the correction, or press Delete it.'));
  if(U.view==='quick'){U.q.m=[[s.a,s.b,txt]];U.sel=null;const g=pfGrade(P,[{a:s.a,b:s.b,t:txt}]);U.q.r=1;qDone(g.res[0].fixed,txt);return}
  if(s.mi!=null)marks[s.mi]=[s.a,s.b,txt];else marks.push([s.a,s.b,txt]);marks.sort((x,y)=>x[0]-y[0]);
  const m=marks.find(z=>z[0]===s.a);if(O().inst){const v=verdict(P,s.a,s.b,txt);m[3]=v;U.msg=v==='ok'?'✓ '+L('Sửa đúng rồi.','Correct.'):v==='half'?'△ '+L('Đúng là chỗ này có lỗi, nhưng cách sửa chưa đúng. Chạm vào để sửa lại.','There is an error here, but the fix is not right yet. Tap it to try again.'):'✗ '+L('Chỗ này không có lỗi. Chạm vào để bỏ đánh dấu.','This part is not wrong. Tap it to unmark.')}else delete m[3];
  U.sel=null;save();draw()}
function qDone(ok,txt){const q=U.q,it=q.items[q.i],x=byId(it[0]),P0=parsed(x.id);if(ok){q.ok++;ST().qz[it[0]+':'+it[1]]=1;celebrate(root.querySelector('.pfT'))}else{toMist(x,P0,it[1],txt);shake(root.querySelector('.pfT'))}
  const t=obj(ST().ty,P0.errs[it[1]].ty);t.n=(t.n||0)+1;t.f=(t.f||0)+(q.m.length&&pfGrade(curP(),q.m.map(m=>({a:m[0],b:m[1],t:m[2]}))).res[0].found?1:0);t.ok=(t.ok||0)+(ok?1:0);save();draw();
  const r=root.querySelector('.pfRes');if(r)r.scrollIntoView({block:'nearest',behavior:'smooth'})}
function grade(){const x=byId(U.id),P=parsed(x.id),c=cs(x.id);
  if(c.m.length<P.errs.length&&U.conf!==1){U.conf=1;return toast(L('Bạn mới sửa '+c.m.length+'/'+P.errs.length+' chỗ. Bấm Chấm bài lần nữa để chấm luôn.','You have changed '+c.m.length+' of '+P.errs.length+'. Press Mark it again to mark anyway.'))}
  U.conf=0;U.sel=null;U.hint=null;U.msg='';U.clean=false;const g=pfGrade(P,c.m.map(m=>({a:m[0],b:m[1],t:m[2]}))),p=score(g),o=ST();c.g=1;
  const d=obj(o.d,x.id);d.b=Math.max(d.b||0,p);d.l=p;d.n=(d.n||0)+1;d.at=today();
  P.errs.forEach((er,ei)=>{const r=g.res[ei],t=obj(o.ty,er.ty);t.n=(t.n||0)+1;t.f=(t.f||0)+(r.found?1:0);t.ok=(t.ok||0)+(r.fixed?1:0);if(!r.fixed)toMist(x,P,ei,r.m>=0?c.m[r.m][2]:null)});
  save();draw();const res=root.querySelector('#pfRes');if(res){res.scrollIntoView({block:'start',behavior:'smooth'});p>=60?celebrate(res):shake(res)}
  if(p>=50)B.awardOnce('proof-'+x.id,8+Math.round(p/10),'write')}
function hint(){const P=parsed(U.id),c=cs(U.id),ms=c.m.map(m=>({a:m[0],b:m[1],t:m[2]})),g=pfGrade(P,ms);const left=P.errs.map((e,i)=>i).filter(i=>!g.res[i].found&&!(c.m.some(m=>m[3]==='ok'&&m[0]<P.errs[i].e&&P.errs[i].s<m[1])));
  if(!left.length)return toast(L('Bạn đã đánh dấu đúng chỗ tất cả các lỗi. Kiểm tra lại cách sửa rồi chấm bài nhé.','You have marked every error. Check your fixes, then mark it.'));
  const ei=left[Math.floor(Math.random()*left.length)];U.hint=sentOf(P,P.errs[ei].s,P.errs[ei].e);c.h=(c.h||0)+1;U.sel=null;U.msg='💡 '+L('Câu tô vàng còn ít nhất một lỗi bạn chưa sửa đúng.','The highlighted sentence still has at least one error you have not fixed.');save();draw();
  const el=root.querySelector('.pfHint');if(el)el.scrollIntoView({block:'center',behavior:'smooth'})}
function act(a,b){
  if(a==='save'){const inp=root.querySelector('#pfIn');return commit((inp?inp.value:U.val).trim())}
  if(a==='del')return commit('');
  if(a==='cancel'){U.sel=null;return draw()}
  if(a==='unmark'){const marks=curMarks();if(U.sel&&U.sel.mi!=null)marks.splice(U.sel.mi,1);U.sel=null;U.msg='';save();return draw()}
  if(a==='view'){U.view=b.dataset.v;U.sel=null;U.msg='';U.hint=null;draw();return}
  if(a==='lv'){O().lv=b.dataset.v;save();if(U.view==='quick')qStart();return draw()}
  if(a==='open'){U.view='text';U.id=b.dataset.id;U.sel=null;U.msg='';U.hint=null;U.clean=false;U.conf=0;draw();root.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(a==='grade')return grade();
  if(a==='hint')return hint();
  if(a==='redo'){const c=cs(U.id);c.m=[];c.g=0;c.h=0;U.sel=null;U.msg='';U.hint=null;U.clean=false;save();draw();return}
  if(a==='clean'){U.clean=!U.clean;draw();return}
  if(a==='qnext'){const q=U.q;q.i++;q.m=[];q.r=null;U.sel=null;if(q.i>=q.items.length){q.done=true;if(q.ok>=6)B.awardOnce('proof-quick',5+q.ok,'write')}draw();root.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(a==='qskip'){U.sel=null;U.q.r=1;U.q.m=[];qDone(false,'');return}
  if(a==='qnew'){qStart();draw();return}}
root.addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(b&&b.tagName!=='INPUT'){e.preventDefault();return act(b.dataset.pf,b)}
  const t=e.target.closest('[data-t]');if(t&&root.contains(t)){return tapTok(+t.dataset.t)}
  const mk=e.target.closest('[data-mk]');if(mk){const marks=curMarks(),mi=+mk.dataset.mk,m=marks[mi];if(!m||(U.view==='quick'?U.q.r:cs(U.id).g))return;U.sel={a:m[0],b:m[1],mi};U.val=m[2];U.msg='';draw(true)}});
root.addEventListener('change',e=>{if(e.target.matches('input[data-pf="inst"]')){O().inst=e.target.checked;save()}});

const css=document.createElement('style');css.textContent=`
#pfRoot .pfTabs{gap:6px;margin-bottom:12px}#pfRoot .pfTabs button{height:auto;min-height:38px;padding:4px 14px;font-size:15px;white-space:normal}
#pfRoot .pfLv{margin:0 0 12px}#pfRoot .pfLv button.on{background:var(--rose);color:var(--on)}
#pfRoot .pfTop{gap:10px;align-items:center;margin-bottom:10px}#pfRoot .pfTop button{height:auto;white-space:normal}
#pfRoot .pfTips{margin:4px 0 14px}#pfRoot .pfTips summary{cursor:pointer;font-weight:700}#pfRoot .pfTips li{margin:6px 0}
#pfRoot .pfGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:10px}
#pfRoot .pfCard{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;height:auto;min-height:64px;padding:10px 14px;border-radius:16px;background:var(--lav);color:var(--ink);font-weight:600;font-size:16px;white-space:normal}
#pfRoot .pfCard.done{box-shadow:inset 0 0 0 2px var(--ok)}#pfRoot .pfCm{font-size:14px;font-weight:500}#pfRoot .pfCs{font-size:14px;color:var(--ok);font-weight:700}#pfRoot .pfCs.half{color:#c97a00}
#pfRoot .pfHead{gap:8px;align-items:center}#pfRoot .pfHead button{min-height:38px;padding:0 14px}
#pfRoot .pfBar2{gap:12px;align-items:center;margin:4px 0 10px}#pfRoot .pfInst{display:flex;gap:6px;align-items:center;font-size:15px;cursor:pointer}#pfRoot .pfInst input{width:20px;height:20px;min-height:0;margin:0}
#pfRoot .pfT{font-size:18px;line-height:2.1;user-select:none;-webkit-user-select:none;overflow-wrap:break-word;margin:6px 0 12px;padding:12px 14px;border-radius:16px;box-shadow:0 0 0 1px var(--line)}
#pfRoot .pfT p{margin:0 0 10px}#pfRoot .pfT p.pfH{font-weight:800;margin:4px 0 0}#pfRoot .pfT p:last-child{margin:0}
#pfRoot .pfW{cursor:pointer;border-radius:6px;padding:3px 1px;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
@media (hover:hover){#pfRoot .pfW:hover{background:var(--lav)}}
#pfRoot .pfSel,#pfRoot .pfW.pfSel{background:var(--rose2);box-shadow:0 0 0 2px var(--lav2)}
#pfRoot .pfHint{background:rgba(255,206,84,.38)}
#pfRoot .pfMk{cursor:pointer;background:var(--lav);border-radius:6px;padding:3px 5px;box-shadow:inset 0 -2px 0 var(--lav2);-webkit-tap-highlight-color:transparent}
#pfRoot .pfMk s{opacity:.6}#pfRoot .pfMk ins{text-decoration:none;font-weight:700;color:var(--lav2)}
#pfRoot .pfMk.ok{box-shadow:inset 0 -3px 0 var(--ok)}#pfRoot .pfMk.ok ins{color:var(--ok)}
#pfRoot .pfMk.half{box-shadow:inset 0 -3px 0 #e39200}#pfRoot .pfMk.half ins{color:#c97a00}
#pfRoot .pfMk.no,#pfRoot .pfMk.fp{box-shadow:inset 0 -3px 0 var(--soft);opacity:.85}#pfRoot .pfMk.no ins,#pfRoot .pfMk.fp ins{color:var(--soft)}
#pfRoot .pfMiss{text-decoration:underline wavy var(--bad);text-decoration-thickness:2px;text-underline-offset:4px;color:var(--bad)}
#pfRoot sup.pfN{font-size:11px;font-weight:800;color:var(--soft);margin-left:2px}#pfRoot sup.pfNm{color:var(--bad)}
#pfRoot .pfEd{display:block;margin:8px 0 10px;padding:12px;border-radius:16px;background:var(--lav);line-height:1.45;user-select:text;-webkit-user-select:text;font-size:16px}
#pfRoot .pfEd input{display:block;width:100%;box-sizing:border-box;font-size:18px;margin:8px 0;min-height:46px}
#pfRoot .pfEdB{display:flex;flex-wrap:wrap;gap:8px}#pfRoot .pfEdB button{min-height:42px;padding:0 16px}#pfRoot .pfEdT{display:block;margin-top:6px;font-size:14px}
#pfRoot .pfMsg{font-weight:600}
#pfRoot .pfRes{margin-top:14px}#pfRoot .pfRes h4{margin:0 0 6px}#pfRoot .pfKey{font-size:14px;line-height:2}
#pfRoot .pfList{padding-left:22px}#pfRoot .pfList li{margin:0 0 12px;line-height:1.5}#pfRoot .pfList li.ok .pfTag{color:var(--ok)}#pfRoot .pfList li.half .pfTag{color:#c97a00}#pfRoot .pfList li.miss .pfTag{color:var(--bad)}#pfRoot .pfList li.fp{color:var(--soft)}
#pfRoot .pfTag{font-weight:700;font-size:15px}#pfRoot .pfVn{font-weight:600}
#pfRoot .pfClean{user-select:text;-webkit-user-select:text}#pfRoot mark.pfFix{background:rgba(47,138,91,.18);color:inherit;border-radius:4px;padding:1px 3px}
#pfRoot .pfStat{width:100%;border-collapse:collapse;margin:10px 0}#pfRoot .pfStat td,#pfRoot .pfStat th{padding:6px 4px;text-align:left;border-bottom:1px solid var(--line);vertical-align:middle}
#pfRoot .pfBarO{height:10px;border-radius:6px;background:var(--lav);overflow:hidden;min-width:80px}#pfRoot .pfBarO i{display:block;height:100%;background:var(--lav2)}
`;document.head.appendChild(css);
draw();
const lg=document.querySelector('.lang');if(lg)lg.addEventListener('click',()=>setTimeout(()=>draw(),0));
window.PROOF_OPEN=id=>{U.view=id?'text':'list';if(id)U.id=id;draw();root.scrollIntoView({block:'start'})};
})();
