// ===== 測驗流程與介面 =====
const KEY='tw-flower-garden-v1', PASS=2, NQ=3;
const $=id=>document.getElementById(id);
const Q={id:null,qs:[],i:0,right:0,res:[],locked:false,seen:{},live:false};   // live：答題挑戰進行中
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function loadProg(){ return []; }   // 每次載入都從頭開始，不保留進度
function saveProg(){}
const bloomedCount=()=>ORDER.filter(id=>islandByPlant(id).bloom).length;

const nextId=()=>ORDER.find(id=>!islandByPlant(id).bloom)||null;
const canOpen=id=>{ const i=ORDER.indexOf(id); return i===0||islandByPlant(ORDER[i-1]).bloom; };
let toastT=0;
function toast(msg){ const t=$('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),3200); }
function quizInit(){
  for(const id of loadProg()){ const o=islandByPlant(id); if(o&&canOpen(id)) bloomIsland(o,true); }
  $('panel').addEventListener('click',onPanelClick);
  $('restart').addEventListener('click',()=>fullRestart());
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&Q.id) quizBack();
    const n=parseInt(e.key,10); if(n>=1&&n<=4&&Q.id&&$('panel').querySelector('.opt')) { const b=$('panel').querySelectorAll('.opt')[n-1]; if(b&&!b.disabled) b.click(); }
  });
  renderHud();
}

function renderHud(){
  const n=bloomedCount(), done=n===ORDER.length;
  { const sb=$('sumBtn'); if(sb) sb.hidden=!(GM.state==='play'&&bloomedCount()===ORDER.length); }
  if($('hname')){ $('hname').hidden=!GM.name; $('hnTxt').textContent=GM.name?'旅人：'+GM.name:''; }
  $('count').textContent=done?'五座小島都綻放了':'已綻放 '+n+' / '+ORDER.length;
  const nx=nextId();
  $('hudtip').textContent=done?'花園裡有蝴蝶在飛，噴水池也完全修復了。可以轉動視角慢慢看，或點小島名牌複習花的資料。':'依序前往小島，答對三題中的兩題，花園就會重新綻放，噴水池也會逐漸修復。下一座：'+FLOWERS[nx].name+'。';
  $('pips').innerHTML=ORDER.map(id=>'<span class="pip'+(islandByPlant(id).bloom?' on':'')+'" style="--c:'+FLOWERS[id].acc+'" title="'+esc(FLOWERS[id].name)+'"></span>').join('');
  for(const id of ORDER){
    const b=chipEls[id], o=islandByPlant(id); if(!b) continue;
    b.querySelector('.nm').textContent=FLOWERS[id].name;
    const open=canOpen(id);
    b.querySelector('.st').textContent=o.bloom?'已綻放':open?'待挑戰':'未解鎖';
    b.classList.toggle('lock',!open); b.classList.toggle('next',id===nx); b.setAttribute('aria-disabled',String(!open));
    b.style.setProperty('--c',FLOWERS[id].acc);
    b.setAttribute('aria-label',FLOWERS[id].name+'島，'+(o.bloom?'已綻放，查看資料':open?'尚未綻放，開始挑戰':'未解鎖，需先完成前一座島'));
  }
}

function quizOpen(id){
  if(window.GM&&GM.state!=='play') return;
  if(!canOpen(id)){ const p=ORDER[ORDER.indexOf(id)-1]; toast('先完成「'+FLOWERS[p].name+'」，才能前往這座島。'); return; }
  const o=islandByPlant(id); focusOn(o); Q.id=id;
  $('panel').hidden=false; $('panel').style.setProperty('--acc',FLOWERS[id].acc);
  document.body.classList.add('focused');
  if(o.bloom) renderInfo(); else renderIntro();
  $('panel').scrollTop=0; $('panel').focus({preventScroll:true});
}
function quizBack(){
  Q.live=false; cineBack(); Q.id=null; $('panel').hidden=true; document.body.classList.remove('focused'); renderHud();
}

const backBtn='<button class="back" data-act="back" type="button">回到全島</button>';
const topBtns=backBtn+'<button class="back" data-act="book" type="button">花朵圖鑑</button>';   // 挑戰之間才有：開始前、看結果時
function head(F){ return '<div class="top">'+topBtns+'</div><h2>'+esc(F.name)+'</h2><p class="sci">'+esc(F.sci)+'</p>'; }
function factsHtml(F){ return '<dl class="facts">'+F.facts.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'; }

function renderIntro(){
  const F=FLOWERS[Q.id];
  $('panel').innerHTML=head(F)+'<p class="lead">'+esc(F.tag)+'。這座小島的草地枯黃，還沒有花。</p>'+
    '<p>回答 '+NQ+' 道關於「'+esc(F.name)+'」的題目，答對 '+PASS+' 題以上，花園就會重新綻放。</p>'+
    '<button class="primary" data-act="start" type="button">開始挑戰</button>';
}
function renderInfo(){
  const F=FLOWERS[Q.id];
  $('panel').innerHTML=head(F)+'<p class="lead">'+esc(F.tag)+'。花園已經綻放，蝴蝶在花間飛舞。</p>'+factsHtml(F)+
    '<p class="src">'+esc(SOURCES)+'</p>';
}

function startQuiz(){
  const F=FLOWERS[Q.id], seen=Q.seen[Q.id]||(Q.seen[Q.id]=[]);
  let pool=F.qs.map((_,i)=>i).filter(i=>!seen.includes(i));
  if(pool.length<NQ){ Q.seen[Q.id]=[]; pool=F.qs.map((_,i)=>i); }
  const pick=shuf(pool).slice(0,NQ); Q.seen[Q.id].push(...pick);
  Q.qs=pick.map(i=>{ const q=F.qs[i]; return {qid:i,q:q.q,why:q.why,opts:shuf(q.opts.map((t,k)=>({t,ok:k===0})))}; });
  Q.i=0; Q.right=0; Q.res=[]; Q.locked=false; Q.live=true; renderQ();
}
function pips(){ return '<div class="qpips" aria-hidden="true">'+Q.qs.map((_,i)=>'<span class="qp '+(Q.res[i]===true?'ok':Q.res[i]===false?'bad':i===Q.i?'cur':'')+'"></span>').join('')+'</div>'; }
function renderQ(){
  const F=FLOWERS[Q.id], q=Q.qs[Q.i];
  $('panel').innerHTML='<div class="top">'+backBtn+'<span class="qn">第 '+(Q.i+1)+' 題 / 共 '+Q.qs.length+' 題</span></div>'+pips()+
    '<p class="who">'+esc(F.name)+'島</p><h3 class="q">'+esc(q.q)+'</h3>'+
    '<div class="opts" role="group" aria-label="選項">'+q.opts.map((o,k)=>'<button class="opt" type="button" data-act="ans" data-k="'+k+'"><span class="n">'+(k+1)+'</span><span>'+esc(o.t)+'</span></button>').join('')+'</div>'+
    '<div id="fb" class="fb" aria-live="polite"></div>';
}
function answer(k){
  if(Q.locked) return; Q.locked=true;
  const q=Q.qs[Q.i], ok=q.opts[k].ok; Q.res[Q.i]=ok; if(ok) Q.right++;
  GM.st.ans++; if(ok) GM.st.right++;
  const btns=$('panel').querySelectorAll('.opt');
  btns.forEach((b,i)=>{ b.disabled=true; if(q.opts[i].ok) b.classList.add('ok'); else if(i===k) b.classList.add('bad'); else b.classList.add('rest'); });
  if(typeof Music!=='undefined') Music.sfx(ok?'ok':'bad');
  const last=Q.i===Q.qs.length-1, got=ok?awardCoins(Q.id,q.qid):0;
  $('fb').innerHTML='<p class="verdict '+(ok?'ok':'bad')+'">'+(ok?(got?'答對了，獲得 '+got+' 花幣':'答對了（這題的花幣已領過）'):'答錯了，正確答案是「'+esc(q.opts.find(o=>o.ok).t)+'」')+'</p><p>'+esc(q.why)+'</p>'+
    '<button class="primary" data-act="next" type="button">'+(last?'看結果':'下一題')+'</button>';
  $('panel').querySelector('.qpips').innerHTML=Q.qs.map((_,i)=>'<span class="qp '+(Q.res[i]===true?'ok':Q.res[i]===false?'bad':i===Q.i?'cur':'')+'"></span>').join('');
  $('fb').querySelector('.primary').focus({preventScroll:false});
}
function next(){ Q.i++; Q.locked=false; if(Q.i<Q.qs.length) renderQ(); else renderResult(); }

function renderResult(){
  Q.live=false;
  const F=FLOWERS[Q.id], o=islandByPlant(Q.id), pass=Q.right>=PASS;
  const is=GM.st.isl[Q.id]||(GM.st.isl[Q.id]={tries:0,best:0}); is.tries++; is.best=Math.max(is.best,Q.right);
  if(pass){
    GM.fails[Q.id]=0; bloomIsland(o); saveProg(); renderHud();
    const done=bloomedCount()===ORDER.length; if(done&&!GM.st.tEnd) GM.st.tEnd=Date.now();
    $('panel').innerHTML='<div class="top">'+topBtns+'</div><p class="score">答對 '+Q.right+' / '+Q.qs.length+'</p><h2>'+esc(F.name)+'島綻放了</h2>'+
      '<p class="lead">草地重新翠綠，花朵一朵一朵打開，蝴蝶也飛來了。</p>'+factsHtml(F)+
      '<p class="unlock">回到全島，主島的噴水池會修復到第 '+(ORDER.indexOf(Q.id)+1)+' 層，草地也會多綠一圈。'+(done?'噴水池完全修復後，瀑布會開始流動，蝴蝶與小鳥也會飛來。':'下一座是「'+esc(FLOWERS[nextId()].name)+'」。')+'</p>'+
      (done?'<p class="all">五座小島都綻放了。可以回到全島，從高處看整座花園。</p>':'')+
      (done?'<button class="primary" data-act="sum" type="button">查看旅程結算</button><button class="ghost" data-act="back" type="button">回到全島</button>':'<button class="primary" data-act="back" type="button">回到全島</button>')+'<p class="src">'+esc(SOURCES)+'</p>';
  }else{
    const nf=GM.fails[Q.id]=(GM.fails[Q.id]||0)+1, left=MAXFAIL-nf;
    if(left<=0){ gameOver(F); return; }
    $('panel').innerHTML='<div class="top">'+topBtns+'</div><p class="score bad">答對 '+Q.right+' / '+Q.qs.length+'</p><h2>差一點，花還沒開</h2>'+
      '<p class="lead">需要答對 '+PASS+' 題以上。再試一次會換一組題目。</p>'+
      '<p class="chance">這座島還有 <b>'+left+'</b> 次機會'+(left===1?'，這是最後一次了。':'。')+'</p>'+
      '<button class="primary" data-act="start" type="button">再試一次</button>';
  }
  $('panel').scrollTop=0; $('panel').focus({preventScroll:true});
}

function onPanelClick(e){
  const b=e.target.closest('[data-act]'); if(!b) return;
  const a=b.dataset.act;
  if(a==='back') quizBack(); else if(a==='start') startQuiz(); else if(a==='ans') answer(+b.dataset.k); else if(a==='next') next(); else if(a==='book') openBook(); else if(a==='sum'){ quizBack(); showSummary(); }
}
