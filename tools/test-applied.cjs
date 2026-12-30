const assert=require('assert'),fs=require('fs'),vm=require('vm');
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ctxBase(rootId){
 const handlers={},store={},events={},state={lvl:{},count:{},c1:{},paid:{},dp:{}};
 const els={};function el(id){return els[id]||(els[id]={innerHTML:'',textContent:'',value:'',hidden:false,dataset:{},addEventListener:(t,f)=>handlers[id+':'+t]=f,querySelectorAll:()=>[],querySelector:()=>null,append(){},appendChild(){},scrollIntoView(){},classList:{add(){},toggle(){}}})}
 const ctx={console,window:null,document:{getElementById:el,createElement:()=>el('style'),head:{appendChild(){}},querySelector:()=>null,addEventListener(t,f){events['d:'+t]=f}},location:{hash:'#lab'},addEventListener(t,f){events[t]=f},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},sessionStorage:{getItem:()=>null,setItem(){}},Date,Math,JSON,Set,Map,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true};
 ctx.window=ctx;ctx.BLOOM={L:(v,e)=>v,esc:safe,toast:()=>{},celebrate:()=>{},getS:()=>state,save(){},awardOnce:()=>false,stopSpeak(){},hasDict:()=>false,dictTarget:()=>null,srsDueN:()=>2,getAi:()=>null,lang:()=> 'vi',shuffle:x=>x};
 vm.createContext(ctx);
 return {ctx,run(p){vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:p})},el,handlers,store,state,events}
}
{
 const T=ctxBase(),{ctx,state,el}=T;let goal=10;
 ctx.BLOOM_GOAL={goal:()=>goal};ctx.BLOOM_MIST={due:()=>1};ctx.C1_EXT={col:{todayLog:()=>({})},voice:{today:()=>0}};
 T.run('daily-plan.js');
 for(goal of [10,15,20,30,45,60]){
  ctx.DAY_PLAN();
  const r=Object.values(state.dp)[0],p=JSON.parse(r.p);assert.equal(p.target,goal);assert.equal(p.items.reduce((a,b)=>a+b.m,0),goal);assert(p.items.every(x=>x.m>0));assert(el('dayPlan').innerHTML.includes('Lộ trình '+goal+' phút'));
 }
 console.log('PASS: all six daily goals generate valid, correctly labelled plans');
}
{
 const T=ctxBase(),{ctx,el,handlers,store}=T;ctx.BLOOM_CARD={html:x=>safe(x),format:()=>'',parse:()=>({overall:{pct:80}}),pct:()=>80};ctx.BLOOM_AILOG={list:()=>[],add(){}};
 T.run('enhance-data.js');T.run('enhance.js');
 assert(el('enhanceRoot').innerHTML.includes('Chọn từ đúng'));
 const click=(dataset)=>handlers['enhanceRoot:click']({target:{closest:()=>({dataset})}});
 click({eChoice:'0'});assert(el('enhanceRoot').innerHTML.includes('Dùng từ trong câu'));
 click({eTab:'listen'});assert(el('enhanceRoot').innerHTML.includes('Implied meaning'));
 click({eChoice:'1'});assert(el('enhanceRoot').innerHTML.includes('Chính xác!'));assert(el('enhanceProgress').innerHTML.includes('1/1'));
 click({eAct:'transcript'});assert(el('enhanceRoot').innerHTML.includes('Lời thoại &amp; shadowing'));click({eAct:'retryChoice'});assert(!el('enhanceRoot').innerHTML.includes('Chính xác!'));
 click({eTab:'revision'});assert(el('enhanceRoot').innerHTML.includes('Bản gốc'));
 click({eTab:'debate'});assert(el('enhanceRoot').innerHTML.includes('4. Kết luận'));
 click({eTab:'teacher'});assert(el('enhanceRoot').innerHTML.includes('Classroom instructions'));
 console.log('PASS: all five applied practice tabs, answer grading, retry, transcript, history and progress');
}
{
 const T=ctxBase(),{ctx}=T;T.run('level-test.js');assert.equal(ctx.LEVEL_TEST.length,6);
 for(const f of ctx.LEVEL_TEST){for(const [list,n] of [[f.vocab,12],[f.grammar,12],[f.reading.q,6],[f.listening.q,6]]){assert.equal(list.length,n);for(const x of list){assert.equal(new Set(x.o).size,4);assert(x.a>=0&&x.a<=3)}}}
 console.log('PASS: six monthly tests with all six sections and valid option indices');
}
